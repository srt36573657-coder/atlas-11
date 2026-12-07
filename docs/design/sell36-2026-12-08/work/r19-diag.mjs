// r19 들여다보기 — 한 꼴의 가장 나쁜 5프로가 어디서 오는지(흔들림 σ 다섯 칸 · 판 날 · 까닭) 나눠 본다
//   쓰는 법: node work/r19-diag.mjs '<p json>' [n=50000] [split=train]
import {load, run} from '../engine.mjs';
import {mk} from './r19-lab.mjs';
const [pj, n = '50000', split = 'train'] = process.argv.slice(2);
const p = JSON.parse(pj); load();
const rule = mk(p, 'diag'); const E = []; let cur = null;
const fin = () => { if (!cur) return; const last = cur.c.closes[cur.c.closes.length - 1]; const got = cur.got + Math.max(0, cur.held) * last; E.push({r: got / cur.c.buy - 1 - 0.0025, sig: cur.c.sig, k: cur.k || 40, why: cur.why || 'H', n: cur.c.n, pk: cur.pk / cur.c.buy - 1}); cur = null; };
const w = {meta: rule.meta, init(c) { fin(); cur = {c, got: 0, held: 1, k: 0, why: null, pk: c.buy}; rule.init(c); },
  see(c, o) { cur.pk = Math.max(cur.pk, c.peak); const s = rule.see(c, o); if (s) { const f = Math.min(cur.held, s.frac > 0 ? s.frac : 1); cur.got += f * o.v; cur.held -= f; cur.k = o.d; cur.why = s.why; } return s; }};
run({rule: w, n: +n, seed: 20261208, split}); fin();
const P = x => (x * 100).toFixed(2);
const so = [...E].sort((a, b) => a.r - b.r); const k5 = Math.floor(E.length * 0.05); const worst = so.slice(0, k5);
const sigs = E.map(e => e.sig).sort((a, b) => a - b); const q = [0.2, 0.4, 0.6, 0.8].map(t => sigs[Math.floor(t * sigs.length)]);
const qb = s => q.findIndex(x => s < x) < 0 ? 4 : q.findIndex(x => s < x);
console.log('σ 다섯 칸 경계', q.map(x => P(x)).join(' / '));
for (let b = 0; b < 5; b++) {
  const all = E.filter(e => qb(e.sig) === b), wb = worst.filter(e => qb(e.sig) === b);
  const m = all.reduce((s, e) => s + e.r, 0) / all.length, dd = all.reduce((s, e) => s + e.k, 0) / all.length;
  const sorted = all.map(e => e.r).sort((a, b) => a - b), c5 = sorted.slice(0, Math.max(1, Math.floor(sorted.length * 0.05)));
  console.log(`σ칸 ${b} n ${all.length} mean ${P(m)} days ${dd.toFixed(1)} 칸안cvar5 ${P(c5.reduce((s, x) => s + x, 0) / c5.length)} · 전체 나쁜5% 안 ${wb.length}(${P(wb.length / k5)}%) 그 평균 ${wb.length ? P(wb.reduce((s, e) => s + e.r, 0) / wb.length) : '-'}`);
}
const byDay = {}; for (const e of worst) { const b = e.k <= 1 ? '1' : e.k <= 3 ? '2-3' : e.k <= 7 ? '4-7' : e.k <= 15 ? '8-15' : e.k <= 30 ? '16-30' : '31-40'; byDay[b] = (byDay[b] ?? 0) + 1; }
console.log('나쁜 5% 판 날', JSON.stringify(byDay));
const byWhy = {}; for (const e of worst) byWhy[e.why] = (byWhy[e.why] ?? 0) + 1; console.log('나쁜 5% 까닭', JSON.stringify(byWhy));
const pkb = {}; for (const e of worst) { const b = e.pk < 0.02 ? '<2%' : e.pk < 0.05 ? '2-5%' : e.pk < 0.1 ? '5-10%' : '10%+'; pkb[b] = (pkb[b] ?? 0) + 1; } console.log('나쁜 5% 산 뒤 가장 오른 몫', JSON.stringify(pkb));
console.log('cvar5', P(worst.reduce((s, e) => s + e.r, 0) / k5), 'mean', P(E.reduce((s, e) => s + e.r, 0) / E.length));
