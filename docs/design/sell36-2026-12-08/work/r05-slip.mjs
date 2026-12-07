// r05 살펴보기(train 만) — 손절로 판 값이 손절선보다 얼마나 낮았나(미끄러짐) · 가장 나쁜 5프로는 어디서 왔나
import {load, run} from '../engine.mjs';
import {makeRule} from './r05-lab.mjs';
load();
const p = JSON.parse(process.argv[2] ?? '{"add":0.10,"k":-0.5,"flo":0.03}');
const base = makeRule(p); const rows = []; let cur = null;
const rule = {meta: base.meta, init(c) { base.init(c); cur = {sig: c.sig, j: -1, d: 0, slip: 0, r: 0, prevGap: 0}; rows.push(cur); },
  see(c, o) { const s = base.see(c, o); if (s) { const f = Math.min(c.held, s.frac > 0 ? s.frac : 1); if (f >= c.held - 1e-9) { cur.j = o.j; cur.d = o.d; cur.fill = Math.log(o.v / c.buy); cur.prevLv = o.j === 0 ? Math.log(o.prev / c.buy) : null; } } return s; }};
const m = run({rule, n: 50000, seed: 20261208, split: 'train'});
console.log('mean', (m.train.mean * 100).toFixed(2), 'cvar5', (m.train.cvar5 * 100).toFixed(2));
// 같은 순서로 다시 돌려 r 을 얻기 어려우니, fill 로 가장 나쁜 5프로를 근사(손절 판 것 중 fill 가장 낮은 것)
const sold = rows.filter(r => r.j >= 0); const q = (a, x) => { const s = [...a].sort((u, v) => u - v); return s[Math.floor(x * (s.length - 1))]; };
const fills = sold.map(r => r.fill).sort((a, b) => a - b); const k5 = Math.floor(rows.length * 0.05);
const thr = fills[k5]; const worst = sold.filter(r => r.fill <= thr);
console.log('sold', sold.length, 'worst5% fill thr', (Math.expm1(thr) * 100).toFixed(2));
const byJ = {}; for (const r of worst) byJ[r.j] = (byJ[r.j] ?? 0) + 1; console.log('worst5% by j (0=9시,7=장끝)', JSON.stringify(byJ));
const allJ = {}; for (const r of sold) allJ[r.j] = (allJ[r.j] ?? 0) + 1; console.log('all stops by j', JSON.stringify(allJ));
const sq = [0, 0.2, 0.4, 0.6, 0.8, 1].map(x => q(rows.map(r => r.sig), x));
for (let b = 0; b < 5; b++) { const g = rows.filter(r => r.sig >= sq[b] && (b === 4 || r.sig < sq[b + 1])); const gw = g.filter(r => r.j >= 0 && r.fill <= thr); const gs = g.filter(r => r.j >= 0);
  console.log(`sig ${(sq[b] * 100).toFixed(2)}-${(sq[b + 1] * 100).toFixed(2)}: stopped ${(gs.length / g.length * 100).toFixed(1)}%  in worst5% ${gw.length}  med fill ${(Math.expm1(q(gs.map(r => r.fill), 0.5)) * 100).toFixed(2)}  p10 fill ${(Math.expm1(q(gs.map(r => r.fill), 0.1)) * 100).toFixed(2)}`); }
const gapW = worst.filter(r => r.j === 0); if (gapW.length) console.log('worst via 9시: prev close level med', (Math.expm1(q(gapW.map(r => r.prevLv), 0.5)) * 100).toFixed(2), 'fill med', (Math.expm1(q(gapW.map(r => r.fill), 0.5)) * 100).toFixed(2));
const dd = {}; for (const r of worst) { const b = r.d <= 3 ? '1-3' : r.d <= 10 ? '4-10' : r.d <= 20 ? '11-20' : '21-40'; dd[b] = (dd[b] ?? 0) + 1; } console.log('worst5% by day', JSON.stringify(dd));
