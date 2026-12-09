import { describe, it, expect } from 'vitest';
import { makeRng, dayKey, dayNumber, hashString } from '../src/core/rng';
import { newRun, tick, dailyOrder, endlessOrder, dailyModifier, speedFor, score, canRevive, revive, DAILY_LENGTH, CUE_SECONDS, VERDICT_SECONDS } from '../src/core/run';
import { MICROS, MICRO_IDS } from '../src/core/micros';
import { IDIOMS } from '../src/core/idioms';
import { MESSAGES, pickLocale } from '../src/core/i18n';
import { LOCALES, emptyInput } from '../src/core/types';
import { grid } from '../src/core/share';
import { parseProgress, streak } from '../src/core/progress';
import { judgePie } from '../src/core/micros/pie';

const step = (run: ReturnType<typeof newRun>, seconds: number) => {
  const ev: string[] = [];
  for (let t = 0; t < seconds; t += 1 / 60) ev.push(...tick(run, 1 / 60, emptyInput(), MICROS));
  return ev;
};

describe('rng and days', () => {
  it('is deterministic per seed', () => {
    const a = makeRng(42), b = makeRng(42);
    expect([a.next(), a.next(), a.int(1, 6)]).toEqual([b.next(), b.next(), b.int(1, 6)]);
  });
  it('flips the day at midnight Beijing time', () => {
    expect(dayKey(Date.parse('2026-12-08T15:59:00Z'))).toBe('2026-12-08');
    expect(dayKey(Date.parse('2026-12-08T16:00:00Z'))).toBe('2026-12-09');
  });
  it('numbers the launch day 1', () => {
    expect(dayNumber('2026-12-08')).toBe(1);
    expect(dayNumber('2027-01-01')).toBe(25);
  });
});

describe('daily run', () => {
  it('gives everyone the same 10 distinct idioms per day and changes the next day', () => {
    const a = dailyOrder(MICRO_IDS, '2026-12-10');
    expect(a).toEqual(dailyOrder(MICRO_IDS, '2026-12-10'));
    expect(new Set(a).size).toBe(DAILY_LENGTH);
    expect(a).not.toEqual(dailyOrder(MICRO_IDS, '2026-12-11'));
  });
  it('keeps launch day plain and uses every modifier over a month', () => {
    expect(dailyModifier('2026-12-08')).toBe('none');
    const seen = new Set<string>();
    for (let d = 9; d <= 31; d++) seen.add(dailyModifier(`2026-12-${String(d).padStart(2, '0')}`));
    expect(seen).toEqual(new Set(['none', 'mirror', 'fast', 'flip']));
  });
  it('speeds up every 4 rounds, with fast days one step ahead', () => {
    expect(speedFor(0)).toBe(1);
    expect(speedFor(4)).toBeCloseTo(1.12);
    expect(speedFor(0, 'fast')).toBeCloseTo(1.12);
    expect(speedFor(100)).toBe(1.8);
  });
  it('ends after three misses when the player does nothing', () => {
    const run = newRun('daily', dailyOrder(MICRO_IDS, '2026-12-10').filter((id) => !MICROS[id].survive), 1);
    const ev = step(run, 60);
    expect(ev).toContain('over');
    expect(run.phase).toBe('over');
    expect(run.lives).toBe(0);
    expect(run.played.filter((p) => !p.won)).toHaveLength(3);
  });
  it('a full idle daily stays under two minutes', () => {
    const run = newRun('daily', dailyOrder(MICRO_IDS, '2026-12-10'), 1);
    let t = 0;
    while (run.phase !== 'over' && t < 300) { tick(run, 1 / 60, emptyInput(), MICROS); t += 1 / 60; }
    const worst = DAILY_LENGTH * (CUE_SECONDS + VERDICT_SECONDS + Math.max(...MICRO_IDS.map((id) => MICROS[id].seconds)));
    expect(t).toBeLessThan(worst);
    expect(worst).toBeLessThan(120);
  });
});

describe('endless run', () => {
  it('never repeats an idiom back to back', () => {
    const o = endlessOrder(MICRO_IDS, 9, 200);
    for (let i = 1; i < o.length; i++) expect(o[i]).not.toBe(o[i - 1]);
  });
  it('can repeat a single game without hanging', () => {
    expect(endlessOrder(['needle'], 3, 5)).toEqual(['needle', 'needle', 'needle', 'needle', 'needle']);
    const run = newRun('endless', ['needle'], 3);
    step(run, 30);
    expect(run.order.length).toBeGreaterThan(1);
  });
  it('allows exactly one revive', () => {
    const run = newRun('endless', endlessOrder(MICRO_IDS, 5).filter((id) => !MICROS[id].survive), 5);
    step(run, 60);
    expect(canRevive(run)).toBe(true);
    revive(run);
    expect(run.lives).toBe(1);
    expect(run.phase).toBe('cue');
    step(run, 30);
    expect(run.phase).toBe('over');
    expect(canRevive(run)).toBe(false);
  });
  it('daily runs cannot be revived', () => {
    const run = newRun('daily', dailyOrder(MICRO_IDS, '2026-12-10').filter((id) => !MICROS[id].survive), 1);
    step(run, 60);
    expect(canRevive(run)).toBe(false);
    expect(score(run)).toBe(0);
  });
});

describe('content', () => {
  it('has one idiom entry per microgame, complete in all four languages', () => {
    expect(IDIOMS.map((i) => i.id).sort()).toEqual([...MICRO_IDS].sort());
    for (const idm of IDIOMS) {
      expect(idm.chengyu.length).toBeGreaterThanOrEqual(4);
      expect(idm.pinyin).toMatch(/[a-zǎàáāěèéēǐìíīǒòóōǔùúūǚǜ ]+/);
      expect(idm.zh.phrase).toBe(idm.chengyu);
      for (const l of LOCALES) for (const k of ['phrase', 'cue', 'say', 'meaning', 'note'] as const) expect(idm[l][k].trim(), `${idm.id}.${l}.${k}`).not.toBe('');
    }
  });
  it('keeps cues short enough to read in the 1.4 s cue card', () => {
    for (const idm of IDIOMS) for (const l of LOCALES) expect(idm[l].cue.length, `${idm.id}.${l}`).toBeLessThanOrEqual(l === 'zh' ? 12 : 34);
  });
  it('has no em dashes in user-facing copy', () => {
    const all = JSON.stringify(IDIOMS) + JSON.stringify(Object.values(MESSAGES).map((m) => Object.values(m).filter((v) => typeof v === 'string')));
    expect(all).not.toMatch(/—|--/);
  });
  it('has every UI message in every locale', () => {
    const keys = Object.keys(MESSAGES.en).sort();
    for (const l of LOCALES) expect(Object.keys(MESSAGES[l]).sort()).toEqual(keys);
  });
});

describe('locale choice', () => {
  it('prefers the channel hint, then saved choice, then device, then English', () => {
    expect(pickLocale('zh', 'fr', ['es-ES'])).toBe('zh');
    expect(pickLocale(null, 'fr', ['es-ES'])).toBe('fr');
    expect(pickLocale(null, null, ['es-MX', 'en'])).toBe('es');
    expect(pickLocale(null, null, ['de-DE'])).toBe('en');
    expect(pickLocale('xx', null, [])).toBe('en');
  });
});

describe('share and progress', () => {
  it('builds a spoiler-free grid padded to the run length', () => {
    expect(grid([{ id: 'a', won: true, ms: 1 }, { id: 'b', won: false, ms: 1 }], 4)).toBe('🟩🟥⬜⬜');
  });
  it('survives corrupt saves', () => {
    expect(parseProgress('{oops').seen).toEqual([]);
    expect(parseProgress(JSON.stringify({ seen: ['needle', 3], bestEndless: '7' }))).toMatchObject({ seen: ['needle'], bestEndless: 7 });
  });
  it('counts the streak back from today or yesterday', () => {
    const p = parseProgress(JSON.stringify({ daily: { '2026-12-08': { score: 1, grid: '' }, '2026-12-09': { score: 2, grid: '' } } }));
    expect(streak(p, '2026-12-09')).toBe(2);
    expect(streak(p, '2026-12-10')).toBe(2);
    expect(streak(p, '2026-12-11')).toBe(0);
  });
  it('hashes strings stably', () => {
    expect(hashString('daily:2026-12-08')).toBe(hashString('daily:2026-12-08'));
  });
});

describe('pie judge', () => {
  const circle = (r: number, n = 40, squash = 1) => Array.from({ length: n + 1 }, (_, i) => ({ x: 360 + Math.cos((i / n) * 6.283) * r, y: 470 + Math.sin((i / n) * 6.283) * r * squash }));
  it('accepts a round closed stroke and rejects a squashed or open one', () => {
    expect(judgePie(circle(150)).roundness).toBeGreaterThan(0.95);
    expect(judgePie(circle(150, 40, 0.4)).roundness).toBeLessThan(0.78);
    expect(judgePie(circle(150).slice(0, 20)).coverage).toBeLessThan(0.85);
  });
});

import { dailyPool, MICRO_IDS as ALL_IDS } from '../src/core/micros';
describe('daily pool', () => {
  it('keeps launch day on the original 24 and adds new games from 2026-12-09', () => {
    expect(dailyPool('2026-12-08')).toHaveLength(24);
    expect(dailyPool('2026-12-09')).toHaveLength(ALL_IDS.length);
    expect(ALL_IDS.length).toBe(32);
  });
});
