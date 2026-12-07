// r02 꼬리 뜯어보기 — 손절 7프로 + 40장날 들고 있기에서 가장 나쁜 5프로가 어디서 오나(σ 칸 · 판 때 j · 며칠째)
import {load, one} from '../engine.mjs';
const D = load();
const pool = D.ep.train.map(e => [...e, 0]);
const cut = +(process.argv[2] ?? 0.07);
const rule = {init(c) {}, see(c, o) { if (o.v <= c.buy * (1 - cut)) { const sb = c.sig < 0.02 ? 'a<2' : c.sig < 0.03 ? 'b2-3' : c.sig < 0.04 ? 'c3-4' : c.sig < 0.05 ? 'd4-5' : 'e5+'; return {why: `c|${o.j}|${sb}|${o.d <= 3 ? 'd1-3' : o.d <= 10 ? 'd4-10' : 'd11+'}`}; } return null; }};
const N = 50000, out = [];
for (let i = 0; i < N; i++) { const x = one(rule, 20261208, i, pool); out.push(x); }
out.sort((a, b) => a.r - b.r);
const k5 = Math.floor(N * 0.05), worst = out.slice(0, k5);
const cnt = (arr, f) => { const m = {}; for (const x of arr) { const k = f(x); m[k] = (m[k] ?? 0) + 1; } return Object.fromEntries(Object.entries(m).sort()); };
console.log('cvar5', (worst.reduce((s, x) => s + x.r, 0) / k5 * 100).toFixed(2), 'worst r', (worst[0].r * 100).toFixed(1), 'p5', (out[k5].r * 100).toFixed(2));
console.log('worst5 by j', JSON.stringify(cnt(worst, x => x.why.split('|')[1] ?? 'H')));
console.log('all stops by j', JSON.stringify(cnt(out.filter(x => x.why[0] === 'c'), x => x.why.split('|')[1])));
console.log('worst5 by sig', JSON.stringify(cnt(worst, x => x.why.split('|')[2] ?? 'H')));
console.log('all by sig', JSON.stringify(cnt(out.filter(x => x.why[0] === 'c'), x => x.why.split('|')[2])));
console.log('worst5 by day', JSON.stringify(cnt(worst, x => x.why.split('|')[3] ?? 'H')));
// 고른 넘침(손절선 아래로 얼마나 더 갔나) σ 칸마다
const ov = {}; for (const x of out) { if (x.why[0] !== 'c') continue; const sb = x.why.split('|')[2]; (ov[sb] ??= []).push(-(x.r + 0.0025) - cut); }
for (const [k, a] of Object.entries(ov).sort()) { a.sort((p, q) => p - q); console.log('overshoot', k, 'n', a.length, 'mean', (a.reduce((s, v) => s + v, 0) / a.length * 100).toFixed(2), 'p90', (a[Math.floor(a.length * 0.9)] * 100).toFixed(2), 'p99', (a[Math.floor(a.length * 0.99)] * 100).toFixed(2)); }
