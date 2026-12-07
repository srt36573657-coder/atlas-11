// r02 σ 칸마다 견주기 — 들고 있기(b3)와 손절 7.8프로가 σ(산 날 앞 60날 흔들림) 칸마다 어떻게 다른가
import {load, one} from '../engine.mjs';
const D = load(); const pool = D.ep.train.map(e => [...e, 0]);
const sb = s => s < 0.02 ? 'a<2' : s < 0.025 ? 'b2-2.5' : s < 0.03 ? 'c2.5-3' : s < 0.035 ? 'd3-3.5' : s < 0.04 ? 'e3.5-4' : s < 0.05 ? 'f4-5' : 'g5+';
const rules = {
  hold: {init(c) { c.st.b = sb(c.sig); }, see(c, o) { return null; }},
  cut78: {init(c) {}, see(c, o) { return o.v <= c.buy * 0.922 ? {why: 'c'} : null; }},
};
const N = 50000;
const B = {}; // 칸 → {n, hold, cut, holdDays, cutDays, cutWorst}
for (let i = 0; i < N; i++) {
  let s = null; const rh = {init(c) { s = c.sig; }, see: () => null};
  const x = one(rh, 20261208, i, pool); const y = one(rules.cut78, 20261208, i, pool);
  const k = sb(s); const b = (B[k] ??= {n: 0, hold: 0, cut: 0, cd: 0, rs: []}); b.n++; b.hold += x.r; b.cut += y.r; b.cd += y.days; b.rs.push(y.r);
}
for (const [k, b] of Object.entries(B).sort()) { b.rs.sort((p, q) => p - q); const k5 = Math.max(1, Math.floor(b.n * 0.05)); let cv = 0; for (let i = 0; i < k5; i++) cv += b.rs[i];
  console.log(k.padEnd(8), 'n', String(b.n).padStart(6), 'hold mean', (b.hold / b.n * 100).toFixed(2).padStart(6), 'cut7.8 mean', (b.cut / b.n * 100).toFixed(2).padStart(6), 'days', (b.cd / b.n).toFixed(1), 'cvar5 in bucket', (cv / k5 * 100).toFixed(2)); }
