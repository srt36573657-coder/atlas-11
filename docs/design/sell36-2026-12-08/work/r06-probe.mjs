// r06 들여다보기 — 한 길마다 σ · 판 까닭 · 늘고 준 몫을 모아 가장 나쁜 5프로가 어디서 오는지 본다(train 만)
//   쓰는 법: node work/r06-probe.mjs '<설정 JSON>' [n=50000]
import {load, one} from '../engine.mjs';
import {make} from './r06-lab.mjs';
const [js = '{}', n = '50000'] = process.argv.slice(2);
const D = load();
const pool = D.ep.train.map(e => [...e, 0]);
const base = make(JSON.parse(js));
let cur = null;
const rule = {meta: base.meta, init(c) { cur = c; base.init(c); }, see: base.see};
const N = +n, rows = [];
for (let i = 0; i < N; i++) { const x = one(rule, 20261208, i, pool, D.H); rows.push({r: x.r, why: x.why, days: x.days, k: x.k, sig: cur.sig, n: cur.n}); }
const so = rows.map(x => x.r).sort((a, b) => a - b), cut = so[Math.floor(N * 0.05) - 1];
const f = v => (v * 100).toFixed(2);
const mean = a => a.reduce((s, x) => s + x, 0) / Math.max(1, a.length);
console.log('cut(5%)', f(cut), 'mean', f(mean(so)));
const sb = [0, 0.015, 0.02, 0.025, 0.03, 0.035, 0.04, 0.05, 1];
console.log('σ 칸 | 몫 | 고른 r | 날 | 나쁜5%에 든 수 | 그 고른 r | 판 까닭');
for (let b = 0; b < sb.length - 1; b++) {
  const g = rows.filter(x => x.sig >= sb[b] && x.sig < sb[b + 1]); if (!g.length) continue;
  const w = g.filter(x => x.r <= cut); const wh = {}; for (const x of g) wh[x.why] = (wh[x.why] ?? 0) + 1;
  console.log(`${f(sb[b])}~${f(sb[b + 1])} | ${f(g.length / N)} | ${f(mean(g.map(x => x.r)))} | ${mean(g.map(x => x.days)).toFixed(1)} | ${w.length} | ${f(mean(w.map(x => x.r)))} | ${JSON.stringify(wh)}`);
}
const wr = rows.filter(x => x.r <= cut); const wy = {}, wk = {}; for (const x of wr) { wy[x.why] = (wy[x.why] ?? 0) + 1; wk[x.k] = (wk[x.k] ?? 0) + 1; }
console.log('나쁜5% 까닭', JSON.stringify(wy));
console.log('나쁜5% 판 날', JSON.stringify(wk));
// 판 날별 고른 r(판 까닭별)
const byK = {}; for (const x of rows) { const key = x.why + '@' + (x.k <= 5 ? x.k : x.k <= 10 ? '6-10' : x.k <= 20 ? '11-20' : x.k <= 39 ? '21-39' : '40'); (byK[key] ??= []).push(x.r); }
console.log(Object.entries(byK).sort().map(([k, a]) => `${k}:${a.length}/${f(mean(a))}`).join('  '));
