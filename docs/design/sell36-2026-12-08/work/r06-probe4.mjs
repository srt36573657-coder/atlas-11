// r06 들여다보기 4 — 「한때 +aσ 까지 갔다가 산 값 + mσ 아래로 돌아온 첫 장 끝」(되돌림) 뒤의 앞으로 오름(바닥선 법으로 이어 갔을 때)
//   그리고 「높은 값에서 kσ 내려온 첫 장 끝」(샹들리에 첫 닿음) 뒤의 앞으로 오름 — train 만
import {load, one} from '../engine.mjs';
import {make} from './r06-lab.mjs';
const [js = '{"k":100,"fA":0.105,"fB":0.8,"fLo":0.03,"fHi":0.12}', n = '50000'] = process.argv.slice(2);
const D = load(); const pool = D.ep.train.map(e => [...e, 0]);
const base = make(JSON.parse(js)); let recs = [];
const rule = {meta: base.meta, init(c) { recs = []; base.init(c); }, see(c, o) { const s = base.see(c, o); if (!s && o.j === 7) recs.push([o.d, o.v, Math.max(c.st.pkC, o.v), c.buy, c.sig]); return s; }};
const A = [2, 3, 4, 6, 8], M = [-1, 0, 1, 2], K = [2, 3, 4, 5, 6, 8];
const rt = new Map(), ch = new Map(), N = +n;
const add = (mp, key, fwd) => { let a = mp.get(key); if (!a) mp.set(key, a = [0, 0]); a[0]++; a[1] += fwd; };
for (let i = 0; i < N; i++) {
  const x = one(rule, 20261208, i, pool, D.H); if (!recs.length) continue; const exitV = recs[0][3] * (1 + x.r + D.cost);
  for (const a of A) for (const m of M) { if (m >= a) continue; let pk = 0; for (const [d, v, p, buy, sig] of recs) { if (d >= 40) break; if ((p / buy - 1) >= a * sig && (v / buy - 1) <= m * sig) { add(rt, `a${a} m${m}`, exitV / v - 1); break; } } }
  for (const k of K) for (const g of [0, 3, 6]) { for (const [d, v, p, buy, sig] of recs) { if (d >= 40) break; if ((p / buy - 1) >= g * sig && v <= p * (1 - k * sig)) { add(ch, `k${k} act${g}`, exitV / v - 1); break; } } }
}
const f = v => (v * 100).toFixed(3);
console.log('되돌림(첫 장 끝) — 수 · 앞으로 오름 · 팔면 고른 몫 바뀜(5만 번 고른 값)');
for (const [k, a] of rt) console.log(k.padEnd(10), String(a[0]).padStart(6), f(a[1] / a[0]).padStart(8), f(-a[1] / N).padStart(8));
console.log('샹들리에 첫 닿음(장 끝)');
for (const [k, a] of ch) console.log(k.padEnd(10), String(a[0]).padStart(6), f(a[1] / a[0]).padStart(8), f(-a[1] / N).padStart(8));
