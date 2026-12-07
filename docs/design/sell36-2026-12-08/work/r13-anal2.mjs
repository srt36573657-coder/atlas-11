// r13 분석 둘 — 정한 날 9시에 파는 법이 볼 수 있는 값 다섯(꼭대기에서 내린 폭 · 흔들림 · 정한 날 · 시작 값 틈 · 산 뒤 시장)으로 나눠 넘긴 덕을 잰다
// 쓰는 법: node work/r13-anal2.mjs '<기본 설정 JSON>' [n=50000] [split=train] [seed=20261208]
import {load, run} from '../engine.mjs';
import {make} from './r13-lab.mjs';
const [js = '{}', n = '50000', split = 'train', seed = '20261208'] = process.argv.slice(2);
const base = JSON.parse(js);
load();
function rec(cfg) {
  const inner = make(cfg); const out = []; let cur = null;
  const rule = {meta: inner.meta,
    init(c) { if (cur) out.push(cur); cur = {got: 0, held: 1, buy: c.buy, f: null}; inner.init(c); },
    see(c, o) {
      if (o.d === c.n && o.j === 0 && cur.f == null && c.held > 1e-9) {
        let mk = 0; for (let i = 1; i < c.mkt.length; i++) mk += c.mkt[i];
        cur.f = {r0: o.v / c.buy - 1, dd: o.v / Math.max(c.peak, o.v) - 1, sig: c.sig, n: c.n, gap: o.v / o.prev - 1, mkt: mk, run: c.peak / c.buy - 1};
      }
      const s = inner.see(c, o);
      if (s) { const f = Math.min(c.held, s.frac > 0 ? s.frac : 1); cur.got += f * o.v; cur.held = c.held - f; }
      if (o.d === 40 && o.j === 7) cur.last = o.v;
      return s;
    }};
  run({rule, n: +n, seed: +seed, split});
  out.push(cur);
  return out.map(x => ({r: (x.got + (x.held > 1e-9 ? x.held * (x.last ?? NaN) : 0)) / x.buy - 1 - 0.0025, f: x.f}));
}
const A = rec({...base, m: -1}), B = rec({...base, m: 10});
const feats = {
  dd: [-1, -0.10, -0.07, -0.05, -0.03, -0.015, 0.0001],
  sig: [0, 0.02, 0.025, 0.03, 0.035, 0.04, 0.05, 1],
  n: [0, 3.5, 4.5, 5.5, 6.5, 7.5, 9.5],
  gap: [-1, -0.02, -0.01, -0.003, 0.003, 0.01, 0.02, 1],
  mkt: [-1, -0.03, -0.01, 0, 0.01, 0.03, 1],
  run: [-0.001, 0.02, 0.05, 0.08, 0.12, 0.2, 9],
};
for (const [k, bins] of Object.entries(feats)) {
  const agg = bins.slice(0, -1).map((lo, i) => ({lo, hi: bins[i + 1], cnt: 0, g: 0}));
  for (let i = 0; i < A.length; i++) { const f = A[i].f; if (!f) continue; const x = f[k]; const b = agg.find(q => x >= q.lo && x < q.hi); if (b) { b.cnt++; b.g += A[i].r - B[i].r; } }
  console.log(k.padEnd(4), agg.map(b => `[${b.lo},${b.hi}) n${b.cnt} g${(b.g / Math.max(1, b.cnt) * 100).toFixed(2)}`).join(' | '));
}
