// r08 진단 — 손절(첫 손절선)으로 판 거래가 어느 때(j) · 얼마나 미끄러졌나(손절선 아래로) · 흔들림(σ)별로 본다 (train 5만 번 · 같은 씨앗)
import {load, run} from '../engine.mjs';
const s0 = +(process.argv[2] ?? 0.078);
const ev = []; let cur = null;
const rule = {
  meta: {id: 'diag'},
  init(c) { cur = {sig: c.sig, n: c.n, last: c.buy, buy: c.buy, maxUp: 0}; ev.push(cur); },
  see(c, o) {
    cur.last = o.v; cur.maxUp = Math.max(cur.maxUp, o.v / c.buy - 1);
    if (o.v <= c.buy * (1 - s0)) { cur.stop = true; cur.j = o.j; cur.d = o.d; cur.x = o.v / c.buy - 1; cur.slip = (1 - s0) - o.v / c.buy; cur.prevGap = o.prev / c.buy - 1; return {why: 'c'}; }
    return null;
  },
};
load();
const m = run({rule, n: 50000, seed: 20261208, split: 'train'}).train;
const r = ev.map(e => (e.stop ? e.x : e.last / e.buy - 1) - 0.0025);
const idx = r.map((x, i) => i).sort((a, b) => r[a] - r[b]);
const k5 = Math.floor(ev.length * 0.05), worst = idx.slice(0, k5);
const p = x => (x * 100).toFixed(2);
console.log('mean', p(m.mean), 'cvar5', p(m.cvar5), 'check cvar', p(worst.reduce((s, i) => s + r[i], 0) / k5));
const byJ = {}; for (const i of worst) { const j = ev[i].j; byJ[j] = (byJ[j] ?? 0) + 1; }
console.log('worst5 by j (0=9시 · 7=장끝):', JSON.stringify(byJ));
const allStopJ = {}; for (const e of ev) if (e.stop) allStopJ[e.j] = (allStopJ[e.j] ?? 0) + 1;
console.log('all stops by j:', JSON.stringify(allStopJ));
// σ 다섯 묶음
const sigs = ev.map(e => e.sig).slice().sort((a, b) => a - b), q = f => sigs[Math.floor(f * (sigs.length - 1))];
const cuts = [q(0.2), q(0.4), q(0.6), q(0.8)];
console.log('sigma quintile cuts', cuts.map(p).join(' '));
for (let b = 0; b < 5; b++) {
  const lo = b ? cuts[b - 1] : -1, hi = b < 4 ? cuts[b] : 9;
  const ids = ev.map((e, i) => i).filter(i => ev[i].sig > lo && ev[i].sig <= hi);
  const mean = ids.reduce((s, i) => s + r[i], 0) / ids.length;
  const stops = ids.filter(i => ev[i].stop).length;
  const inWorst = worst.filter(i => ev[i].sig > lo && ev[i].sig <= hi).length;
  const slip = ids.filter(i => ev[i].stop).reduce((s, i) => s + ev[i].slip, 0) / Math.max(1, stops);
  console.log(`σ묶음${b + 1} n ${ids.length} mean ${p(mean)} stops ${p(stops / ids.length)} slipAvg ${p(slip)} inWorst5 ${inWorst}`);
}
// 정한 날 n 별
for (let n = 3; n <= 9; n++) { const ids = ev.map((e, i) => i).filter(i => ev[i].n === n); if (!ids.length) continue; console.log('n', n, 'cnt', ids.length, 'mean', p(ids.reduce((s, i) => s + r[i], 0) / ids.length)); }
// 가장 높이 오른 만큼 별 마지막 늘고 준 몫(손절 안 된 것과 된 것)
const bands = [0, 0.05, 0.1, 0.15, 0.2, 0.3, 0.5, 9];
for (let b = 0; b < bands.length - 1; b++) {
  const ids = ev.map((e, i) => i).filter(i => ev[i].maxUp >= bands[b] && ev[i].maxUp < bands[b + 1]);
  if (!ids.length) continue;
  console.log(`가장 높이 +${p(bands[b])}~${p(bands[b + 1])} n ${ids.length} mean ${p(ids.reduce((s, i) => s + r[i], 0) / ids.length)} stopped ${p(ids.filter(i => ev[i].stop).length / ids.length)}`);
}
