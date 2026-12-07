// r06 들여다보기 2 — 바닥선에 닿은 때(9시 · 낮 · 장 끝)별로 넘어간 깊이와 가장 나쁜 5프로 몫(train 만)
import {load, one} from '../engine.mjs';
import {make} from './r06-lab.mjs';
const [js = '{}', n = '50000'] = process.argv.slice(2);
const D = load(); const pool = D.ep.train.map(e => [...e, 0]);
const base = make(JSON.parse(js)); let cur = null, lastJ = -1, lastD = 0, prevC = 0;
const rule = {meta: base.meta, init(c) { cur = c; lastJ = -1; base.init(c); }, see(c, o) { const s = base.see(c, o); if (s) { lastJ = o.j; lastD = o.d; prevC = o.prev; } return s; }};
const N = +n, rows = [];
for (let i = 0; i < N; i++) { const x = one(rule, 20261208, i, pool, D.H); rows.push({r: x.r, why: x.why, j: lastJ, d: x.k, sig: cur.sig, prevGap: prevC / cur.buy - 1}); }
const so = rows.map(x => x.r).sort((a, b) => a - b), cut = so[Math.floor(N * 0.05) - 1];
const f = v => (v * 100).toFixed(2), mean = a => a.reduce((s, x) => s + x, 0) / Math.max(1, a.length);
console.log('cut', f(cut));
for (let j = 0; j < 8; j++) { const g = rows.filter(x => x.why === 'f' && x.j === j); const w = g.filter(x => x.r <= cut); console.log('j', j, 'n', g.length, 'mean r', f(mean(g.map(x => x.r))), 'worst5 in', w.length, 'their mean', f(mean(w.map(x => x.r)))); }
// 바닥선에 닿기 전날 장 끝이 산 값보다 얼마나 아래였나(9시에 닿은 것)
const g0 = rows.filter(x => x.why === 'f' && x.j === 0); const bk = [-1, -0.075, -0.07, -0.065, -0.06, -0.05, -0.04, 0, 1];
for (let b = 0; b < bk.length - 1; b++) { const g = g0.filter(x => x.prevGap >= bk[b] && x.prevGap < bk[b + 1]); if (g.length) console.log('9시 닿음 · 어제 장 끝', f(bk[b]), '~', f(bk[b + 1]), 'n', g.length, 'mean', f(mean(g.map(x => x.r))), 'worst', g.filter(x => x.r <= cut).length); }
