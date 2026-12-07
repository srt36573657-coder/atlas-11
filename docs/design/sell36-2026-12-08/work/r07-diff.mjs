// r07 — 두 꼴을 같은 길(같은 씨앗)에 굴려 한 번마다 늘고 준 몫을 견줌: 본전으로 판 길이 그 뒤 어떻게 됐나
// 쓰는 법: node work/r07-diff.mjs '<A params>' '<B params>' [n=50000] [split=train]
import {load, run} from '../engine.mjs';
import {make} from './r07-lab.mjs';
const [pa, pb, n = '50000', split = 'train'] = process.argv.slice(2);
load();
function trace(p) {
  const base = make(JSON.parse(p)); const rows = []; let cur = null;
  const rule = {meta: base.meta,
    init(c) { base.init(c); cur = {sig: c.sig, n: c.n, ex: null, last: null}; rows.push(cur); },
    see(c, o) { const s = base.see(c, o); cur.last = {d: o.d, j: o.j, v: o.v / c.buy - 1, why: 'H'};
      if (s && !cur.ex) cur.ex = {d: o.d, j: o.j, v: o.v / c.buy - 1, why: s.why, armD: c.st.armD, pk: c.peak / c.buy - 1};
      return s; }};
  run({rule, n: +n, seed: 20261208, split});
  for (const x of rows) { const e = x.ex ?? x.last; x.r = e.v - 0.0025; x.why = e.why; x.k = e.d; x.e = e; }
  return rows;
}
const A = trace(pa), B = trace(pb);
const P = x => (x * 100).toFixed(3);
const avg = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : NaN;
console.log('A mean', P(avg(A.map(x => x.r))), 'B mean', P(avg(B.map(x => x.r))));
// A 가 판 까닭마다: 몇 번 · A 고른 r · B 고른 r · 차이 합(전체 평균에 주는 몫)
const g = new Map();
for (let i = 0; i < A.length; i++) { const k = A[i].why; const z = g.get(k) ?? {n: 0, ra: 0, rb: 0}; z.n++; z.ra += A[i].r; z.rb += B[i].r; g.set(k, z); }
for (const [k, z] of g) console.log('A why', k, 'n', z.n, 'A r', P(z.ra / z.n), 'B r', P(z.rb / z.n), 'contrib(A−B)/N', P((z.ra - z.rb) / A.length));
// 본전(b)으로 판 것만: 흔들림 칸 · 켠 날 칸 · 판 날 칸마다 차이
const sq = (process.env.SQ ? JSON.parse(process.env.SQ) : [0.02, 0.03, 0.04, 9]), sb = s => sq.find(q => s <= q);
const db = k => (k <= 5 ? 'a1-5' : k <= 10 ? 'b6-10' : k <= 20 ? 'c11-20' : 'd21-40');
for (const [name, f] of [['sig', x => sb(x.sig)], ['exitDay', x => db(x.k)], ['armDay', x => db(x.e.armD ?? 0)]]) {
  const m = new Map();
  for (let i = 0; i < A.length; i++) { if (A[i].why !== 'b') continue; const k = f(A[i]); const z = m.get(k) ?? {n: 0, d: 0}; z.n++; z.d += A[i].r - B[i].r; m.set(k, z); }
  console.log('BE exits by', name, JSON.stringify([...m.entries()].sort().map(([k, z]) => [k, z.n, P(z.d / z.n)])));
}
// 꼬리: A 와 B 의 나쁜 5프로
const tail = rs => { const s = Float64Array.from(rs).sort(); const k = Math.floor(s.length * 0.05); let c = 0; for (let i = 0; i < k; i++) c += s[i]; return c / k; };
console.log('cvar5 A', P(tail(A.map(x => x.r))), 'B', P(tail(B.map(x => x.r))));
