// r02 꼬리 뜯어보기 2 — 손절 7.8프로에서 가장 나쁜 5프로가 팔기 앞에 얼마나 올랐었나(가장 높았던 값 ÷ 산 값)
import {load, one} from '../engine.mjs';
const D = load(); const pool = D.ep.train.map(e => [...e, 0]);
const cut = +(process.argv[2] ?? 0.078);
const gb = g => g < 0.02 ? 'g<2' : g < 0.05 ? 'g2-5' : g < 0.10 ? 'g5-10' : g < 0.15 ? 'g10-15' : g < 0.25 ? 'g15-25' : 'g25+';
const rule = {init(c) {}, see(c, o) { if (o.v <= c.buy * (1 - cut)) return {why: `c|${gb(c.peak / c.buy - 1)}|${o.d}`}; return null; }};
const N = 50000, out = [];
for (let i = 0; i < N; i++) out.push(one(rule, 20261208, i, pool));
const stops = out.filter(x => x.why[0] === 'c');
out.sort((a, b) => a.r - b.r); const k5 = Math.floor(N * 0.05), worst = out.slice(0, k5);
const cnt = (arr, f) => { const m = {}; for (const x of arr) { const k = f(x); m[k] = (m[k] ?? 0) + 1; } return Object.fromEntries(Object.entries(m).sort()); };
console.log('cvar5', (worst.reduce((s, x) => s + x.r, 0) / k5 * 100).toFixed(2));
console.log('worst5 by peak gain', JSON.stringify(cnt(worst, x => x.why.split('|')[1] ?? 'H')));
console.log('all stops by peak gain', JSON.stringify(cnt(stops, x => x.why.split('|')[1])));
const mr = {}; for (const x of stops) { const k = x.why.split('|')[1]; (mr[k] ??= []).push(x.r); }
for (const [k, a] of Object.entries(mr).sort()) console.log(k, 'mean r of stops', (a.reduce((s, v) => s + v, 0) / a.length * 100).toFixed(2));
