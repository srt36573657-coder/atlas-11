// r13 분석 — 같은 길에서 「정한 날에 판다」와 「넘긴다」를 짝지어, 정한 날 9시 오름 몫(구간)마다 넘긴 덕(늘고 준 몫의 차)을 잰다
// 파는 법이 그때 본 값만 적는다(앞날 값 안 봄) · 늘고 준 몫은 파는 법이 스스로 판 값으로 셈(엔진 셈과 같은 식)
// 쓰는 법: node work/r13-anal.mjs '<기본 설정 JSON>' [n=50000] [split=train] [seed=20261208]
import {load, run} from '../engine.mjs';
import {make} from './r13-lab.mjs';
const [js = '{}', n = '50000', split = 'train', seed = '20261208'] = process.argv.slice(2);
const base = JSON.parse(js);
load();
function rec(cfg) {
  const inner = make(cfg); const out = []; let cur = null;
  const rule = {meta: inner.meta,
    init(c) { if (cur) out.push(cur); cur = {got: 0, held: 1, buy: c.buy, r0: null, n: c.n, sig: c.sig, live: true}; inner.init(c); },
    see(c, o) {
      if (o.d === c.n && o.j === 0 && cur.r0 == null) cur.r0 = c.held > 1e-9 ? o.v / c.buy - 1 : NaN; // 정한 날 9시(이미 다 팔렸으면 NaN)
      const s = inner.see(c, o);
      if (s) { const f = Math.min(c.held, s.frac > 0 ? s.frac : 1); cur.got += f * o.v; cur.held = c.held - f; }
      if (o.d === 40 && o.j === 7) cur.last = o.v;
      return s;
    }};
  run({rule, n: +n, seed: +seed, split});
  out.push(cur);
  return out.map(x => ({r: (x.got + (x.held > 1e-9 ? x.held * (x.last ?? NaN) : 0)) / x.buy - 1 - 0.0025, r0: x.r0, sig: x.sig, n: x.n}));
}
const A = rec({...base, m: -1});   // 모두 넘김
const B = rec({...base, m: 10});   // 정한 날에 모두 팖
const bins = (process.env.BINS ? JSON.parse(process.env.BINS) : [-1, -0.08, -0.07, -0.06, -0.05, -0.04, -0.03, -0.02, -0.01, 0, 0.01, 0.02, 0.04, 0.06, 0.1, 0.2, 9]);
const agg = bins.slice(0, -1).map((lo, k) => ({lo, hi: bins[k + 1], cnt: 0, gA: 0, gB: 0}));
let stopped = 0;
for (let i = 0; i < A.length; i++) {
  const r0 = A[i].r0; if (!Number.isFinite(r0)) { stopped++; continue; }
  const b = agg.find(x => r0 >= x.lo && r0 < x.hi); b.cnt++; b.gA += A[i].r; b.gB += B[i].r;
}
const mean = X => X.reduce((s, x) => s + x.r, 0) / X.length;
console.log('paths', A.length, 'all-sold-before-n', stopped, 'meanExtendAll', (mean(A) * 100).toFixed(3), 'meanSellAtN', (mean(B) * 100).toFixed(3));
for (const b of agg) if (b.cnt) console.log(`[${(b.lo * 100).toFixed(0).padStart(4)}%, ${(b.hi * 100).toFixed(0).padStart(4)}%) n ${String(b.cnt).padStart(6)} share ${(b.cnt / A.length * 100).toFixed(1).padStart(5)}%  extend ${(b.gA / b.cnt * 100).toFixed(2).padStart(6)}  sellAtN ${(b.gB / b.cnt * 100).toFixed(2).padStart(6)}  gain ${((b.gA - b.gB) / b.cnt * 100).toFixed(2).padStart(6)}  gainShare ${((b.gA - b.gB) / A.length * 100).toFixed(3)}`);
