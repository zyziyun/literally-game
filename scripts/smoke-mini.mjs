// Run each mini-game bundle in a VM with a fake wx/tt API: boot, draw frames, tap the daily button, play a few seconds.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
let failed = false;
for (const [g, dir] of [['wx', 'build/wechat'], ['tt', 'build/douyin']]) {
  const calls = { fill: 0, text: 0, strings: new Set() }; const touch = {}; const store = {}; let frames = [];
  const ctx = new Proxy({}, { get: (t, k) => k === 'measureText' ? (s) => ({ width: String(s).length * 11 }) : k === 'fillText' ? (str) => { calls.text++; calls.strings.add(String(str)); } : k === 'fill' ? () => calls.fill++ : k in t ? t[k] : () => {}, set: (t, k, v) => { t[k] = v; return true; } });
  const api = {
    createCanvas: () => ({ width: 0, height: 0, getContext: () => ctx }),
    getWindowInfo: () => ({ windowWidth: 375, windowHeight: 812, pixelRatio: 2, language: 'zh_CN' }),
    getSystemInfoSync: () => ({ windowWidth: 375, windowHeight: 812, pixelRatio: 2, language: 'zh_CN' }),
    getStorageSync: (k) => store[k] ?? '', setStorageSync: (k, v) => { store[k] = v; },
    getLaunchOptionsSync: () => ({ query: {} }),
    onTouchStart: (cb) => (touch.down = cb), onTouchMove: (cb) => (touch.move = cb), onTouchEnd: (cb) => (touch.up = cb), onTouchCancel: () => {},
    showShareMenu: () => {}, onShareAppMessage: () => {}, onShareTimeline: () => {}, shareAppMessage: () => {},
    createWebAudioContext: () => null, vibrateShort: () => {},
    getPerformance: () => ({ now: () => t }),
  };
  let t = 0;
  const sandbox = { [g]: api, console, requestAnimationFrame: (cb) => frames.push(cb), Date, Math, setTimeout: () => 0, clearTimeout: () => {} };
  try {
    vm.runInNewContext(readFileSync(`${dir}/game.js`, 'utf8'), sandbox);
    const step = (n) => { for (let i = 0; i < n; i++) { t += 16; const f = frames; frames = []; f.forEach((cb) => cb(t)); } };
    step(10);
    const before = calls.text;
    // Daily button on a 375-wide portrait menu sits around y 500.
    const tp = (x, y) => ({ touches: [{ clientX: x, clientY: y }], changedTouches: [{ clientX: x, clientY: y }] });
    touch.down(tp(187, 495)); step(2); touch.up(tp(187, 495)); step(900);
    // A finished round shows one of the two verdict stamps, so the tap really started the daily.
    const verdict = ['成了', '差一点'].some((w) => [...calls.strings].some((x) => x.includes(w)));
    const ok = before > 0 && calls.fill > 0 && verdict;
    if (!verdict) console.log([...calls.strings].slice(0, 40).join(' / '));
    console.log(`${g}: frames ok, text draws ${calls.text}, fills ${calls.fill}, storage keys ${Object.keys(store).join(',') || 'none'} -> ${ok ? 'PASS' : 'FAIL'}`);
    if (!ok) failed = true;
  } catch (e) { console.log(`${g}: FAIL`, e); failed = true; }
}
process.exit(failed ? 1 : 0);
