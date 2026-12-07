// r07 — 가장 나쁜 5프로가 어디서 오는지 뜯어보기
//   엔진 run() 을 그대로 부르고, 파는 법을 감싸 「판 때 · 값」만 적는다(자료 파일 · 엔진 속은 안 봄)
// 쓰는 법: node work/r07-anal.mjs '<lab params JSON>' [n=50000] [split=train]
import {load, run} from '../engine.mjs';
import {make} from './r07-lab.mjs';
const [pj, n = '50000', split = 'train'] = process.argv.slice(2);
load();
const base = make(JSON.parse(pj));
const rows = []; let cur = null;
const rule = {meta: base.meta,
  init(c) { base.init(c); cur = {sig: c.sig, n: c.n, ex: null, last: null, maxPk: 0}; rows.push(cur); },
  see(c, o) { const s = base.see(c, o); const pk = c.peak / c.buy - 1; if (pk > cur.maxPk) cur.maxPk = pk;
    cur.last = {d: o.d, j: o.j, v: o.v / c.buy - 1, why: 'H', arm: c.st.arm};
    if (s) cur.ex = {d: o.d, j: o.j, v: o.v / c.buy - 1, why: s.why, arm: c.st.arm, gap: o.j === 0 ? o.v / o.prev - 1 : null};
    return s; }};
run({rule, n: +n, seed: 20261208, split});
for (const x of rows) { const e = x.ex ?? x.last; x.e = e; x.r = e.v - 0.0025; x.why = e.why; x.k = e.d; }
rows.sort((a, b) => a.r - b.r);
const k5 = Math.floor(rows.length * 0.05), worst = rows.slice(0, k5), thr = rows[k5].r;
const avg = (a, f) => a.length ? a.reduce((s, x) => s + f(x), 0) / a.length : NaN;
const P = x => (x * 100).toFixed(2);
console.log('n', rows.length, 'mean', P(avg(rows, x => x.r)), 'cvar5', P(avg(worst, x => x.r)), 'p5', P(thr));
const cnt = (a, f) => { const m = new Map(); for (const x of a) { const k = f(x); m.set(k, (m.get(k) ?? 0) + 1); } return [...m.entries()].sort((x, y) => (x[0] > y[0] ? 1 : -1)); };
console.log('worst why', JSON.stringify(cnt(worst, x => x.why)));
console.log('worst j(0=9시)', JSON.stringify(cnt(worst, x => x.e.j)));
const db = k => (k <= 2 ? 'a1-2' : k <= 5 ? 'b3-5' : k <= 10 ? 'c6-10' : k <= 20 ? 'd11-20' : 'e21-40');
console.log('worst day', JSON.stringify(cnt(worst, x => db(x.k))));
console.log('all   day(c)', JSON.stringify(cnt(rows.filter(x => x.why === 'c'), x => db(x.k))));
const sq = [0.015, 0.02, 0.025, 0.03, 0.035, 0.04, 0.05, 9];
const sb = s => sq.find(q => s <= q);
for (const q of sq) { const a = rows.filter(x => sb(x.sig) === q); if (!a.length) continue; const w = a.filter(x => x.r < thr).length, cs = a.filter(x => x.why === 'c');
  console.log('sig<=' + q, 'n', a.length, 'mean', P(avg(a, x => x.r)), 'stop%', (cs.length / a.length * 100).toFixed(1), 'inWorst%', (w / a.length * 100).toFixed(1), 'avgStopR', P(avg(cs, x => x.r)), 'days', avg(a, x => x.k).toFixed(1)); }
// 손절 나간 것 가운데 9시(틈) · 장 중
const cs = rows.filter(x => x.why === 'c');
console.log('stop exits at 9시', cs.filter(x => x.e.j === 0).length, 'avgR', P(avg(cs.filter(x => x.e.j === 0), x => x.r)), '/ intraday', cs.filter(x => x.e.j > 0).length, 'avgR', P(avg(cs.filter(x => x.e.j > 0), x => x.r)));
