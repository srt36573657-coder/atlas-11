// r03 들여다보기 — 한 꼴을 돌리며 산 셈마다 (σ · 늘고 준 몫 · 판 까닭 · 선 밑으로 미끄러진 폭)을 적어 σ 다섯 칸으로 나눠 본다(train 만 · 판단에 앞날 값 안 씀 · 결과 셈만)
// 쓰는 법: node work/r03-diag.mjs '<JSON 값 하나>' [n=50000]
import {load, run} from '../engine.mjs';
import {mk} from './r03-lab.mjs';
const p = JSON.parse(process.argv[2]), n = +(process.argv[3] ?? 50000);
const base = mk(p), rec = [];
const rule = {meta: base.meta,
  init(c) { base.init(c); c.st._r = {sig: c.sig, buy: c.buy, got: 0, why: 'H', over: 0, d: 40}; rec.push(c.st._r); },
  see(c, o) {
    const s = base.see(c, o), R = c.st._r;
    if (s) {
      const f = Math.min(c.held, s.frac > 0 ? s.frac : 1);
      R.got += f * o.v; R.why = s.why; R.d = o.d;
      if (s.why === 'c') R.over = c.st.L / c.buy - o.v / c.buy;
      if (o.d === 40 && o.j === 7 && c.held - f > 1e-9) R.got += (c.held - f) * o.v;
    } else if (o.d === 40 && o.j === 7) R.got += c.held * o.v;
    return s;
  }};
load(); const m = run({rule, n, seed: 20261208, split: 'train'}).train;
for (const R of rec) R.r = R.got / R.buy - 1 - 0.0025;
const rs = rec.map(R => R.r).sort((a, b) => a - b), k5 = Math.floor(rs.length * 0.05), cut = rs[k5 - 1];
const sigs = rec.map(R => R.sig).sort((a, b) => a - b), q = k => sigs[Math.min(sigs.length - 1, Math.floor(sigs.length * k))];
console.log('engine mean', (m.mean * 100).toFixed(2), 'cvar5', (m.cvar5 * 100).toFixed(2), '| mine mean', (rs.reduce((s, x) => s + x, 0) / rs.length * 100).toFixed(2), 'cvar5', (rs.slice(0, k5).reduce((s, x) => s + x, 0) / k5 * 100).toFixed(2), '| 5% cut', (cut * 100).toFixed(2));
console.log('σ 칸(하루 흔들림 %)     n   mean    med  P(손절) 손절미끄럼 꼴찌5%몫 +20%넘는몫 손절된 셈의 꼴찌5%');
const qs = [0, 0.2, 0.4, 0.6, 0.8, 1];
for (let k = 0; k < 5; k++) {
  const lo = q(qs[k]), hi = k === 4 ? 9 : q(qs[k + 1]), g = rec.filter(R => R.sig >= lo && R.sig < hi);
  const st = g.filter(R => R.why === 'c'), mean = g.reduce((s, R) => s + R.r, 0) / g.length, md = g.map(R => R.r).sort((a, b) => a - b)[g.length >> 1];
  const tail = g.filter(R => R.r <= cut).length, big = g.filter(R => R.r >= 0.2).length;
  console.log(`${(lo * 100).toFixed(2)}~${hi > 1 ? ' max' : (hi * 100).toFixed(2)}  ${String(g.length).padStart(6)} ${(mean * 100).toFixed(2).padStart(6)} ${(md * 100).toFixed(2).padStart(6)} ${(st.length / g.length * 100).toFixed(1).padStart(6)}% ${(st.reduce((s, R) => s + R.over, 0) / Math.max(1, st.length) * 100).toFixed(2).padStart(7)}% ${(tail / k5 * 100).toFixed(1).padStart(7)}% ${(big / g.length * 100).toFixed(1).padStart(7)}%`);
}
const byD = {}; for (const R of rec) if (R.r <= cut) { const b = R.why === 'c' ? 'stop' : R.why; byD[b] = (byD[b] ?? 0) + 1; }
console.log('꼴찌 5% 까닭:', JSON.stringify(byD));
