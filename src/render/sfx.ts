// Tiny synth so the game has feedback without shipping audio files.
import type { AudioCtxLike } from '../platform/types';

const NOTES: Record<string, [number, number, number][]> = {
  // [frequency Hz, start s, length s]
  tap: [[660, 0, 0.05]],
  start: [[523, 0, 0.07], [784, 0.07, 0.09]],
  win: [[659, 0, 0.08], [880, 0.08, 0.08], [1175, 0.16, 0.14]],
  lose: [[330, 0, 0.12], [247, 0.12, 0.2]],
  over: [[523, 0, 0.12], [392, 0.12, 0.12], [262, 0.24, 0.3]],
  key0: [[523, 0, 0.18]], key1: [[659, 0, 0.18]], key2: [[784, 0, 0.18]], key3: [[988, 0, 0.18]],
};

export function play(ctx: AudioCtxLike | null, name: string, muted: boolean) {
  if (!ctx || muted) return;
  const seq = NOTES[name];
  if (!seq) return;
  try {
    for (const [f, at, len] of seq) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = name === 'lose' || name === 'over' ? 'triangle' : 'square';
      o.frequency.value = f;
      const t0 = ctx.currentTime + at;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.08, t0 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + len);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(t0);
      o.stop(t0 + len + 0.02);
    }
  } catch { /* audio is optional */ }
}
