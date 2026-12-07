// r20 꼬리 뜯어보기(train 만 · 엔진으로만) — node work/r20-tail.mjs '<JSON p>'
// 가장 나쁜 5프로 길이 언제(며칠째 · 몇 시) · 어떤 회사(σ)에서 나왔는지, 넘어 미끄러진 몫은 얼마인지
import {load, run} from '../engine.mjs';
import {make, widthAt} from './r20-make.mjs';
load();
const p = JSON.parse(process.argv[2]);
const base = make(p), got = [];
const rule = {meta: base.meta, init(c) { base.init(c); c.st.ex = null; got.push(c); },
  see(c, o) { const s = base.see(c, o); if (s && (s.frac == null || s.frac >= c.held - 1e-9)) c.st.ex = {d: o.d, j: o.j, v: o.v, why: s.why, line: c.buy * (1 - widthAt(p, c, o.d))}; return s; }};
run({rule, n: 50000, seed: 20261208, split: 'train'});
const rows = got.map(c => { const ex = c.st.ex ?? {d: 40, j: 8, v: c.closes[40], why: 'H', line: NaN}; return {r: ex.v / c.buy - 1 - 0.0025, d: ex.d, j: ex.j, sig: c.sig, why: ex.why, slip: (ex.line - ex.v) / c.buy}; });
rows.sort((a, b) => a.r - b.r);
const k = Math.floor(rows.length * 0.05), T = rows.slice(0, k);
const P = x => (x * 100).toFixed(2);
console.log('꼬리 5% 고른 값', P(T.reduce((s, x) => s + x.r, 0) / k), ' 꼬리 끝(p5)', P(rows[k].r));
const cnt = (arr, f) => { const m = new Map(); for (const x of arr) { const key = f(x); m.set(key, (m.get(key) ?? 0) + 1); } return [...m.entries()].sort((a, b) => (a[0] > b[0] ? 1 : -1)).map(([a, b]) => `${a}:${(b / arr.length * 100).toFixed(1)}`).join(' '); };
const dB = x => x.d <= 2 ? 'a1-2' : x.d <= 5 ? 'b3-5' : x.d <= 10 ? 'c6-10' : x.d <= 20 ? 'd11-20' : 'e21-40';
const sB = x => x.sig < 0.02 ? 's<2' : x.sig < 0.03 ? 's2-3' : x.sig < 0.04 ? 's3-4' : x.sig < 0.05 ? 's4-5' : 's5+';
console.log('꼬리 판 날:', cnt(T, dB)); console.log('모두 판 날:', cnt(rows.filter(x => x.why !== 'H'), dB));
console.log('꼬리 판 때(j):', cnt(T, x => 'j' + x.j)); console.log('모두 판 때(j):', cnt(rows.filter(x => x.why !== 'H'), x => 'j' + x.j));
console.log('꼬리 σ:', cnt(T, sB)); console.log('모두 σ:', cnt(rows, sB));
const sl = T.filter(x => Number.isFinite(x.slip)); console.log('꼬리 넘어 미끄러짐 고른 값', P(sl.reduce((s, x) => s + x.slip, 0) / sl.length));
for (const j of [0, 1, 2, 3, 4, 5, 6, 7]) { const a = rows.filter(x => x.j === j && x.why === 's'); if (a.length) console.log(` j${j} 손절 ${a.length} 고른 미끄러짐 ${P(a.reduce((s, x) => s + x.slip, 0) / a.length)} 고른 r ${P(a.reduce((s, x) => s + x.r, 0) / a.length)}`); }
