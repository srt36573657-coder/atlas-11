// r05 살펴보기(train 만) — 들고만 있는 길을 기록해 ① 흔들림 σ 나눔 ② σ 묶음마다 40날 몫 ③ 「kσ 떨어진 뒤」 남은 날 몫을 잰다
import {load, run} from '../engine.mjs';
load();
const recs = []; let cur = null;
const rec = {meta: {id: 'probe'}, init(c) { cur = {sig: c.sig, n: c.n, buy: c.buy, cl: [], lo: []}; recs.push(cur); },
  see(c, o) { if (o.j === 7) { cur.cl.push(o.v); cur.lo.push(o.dayLo); } return null; }};
run({rule: rec, n: 50000, seed: 20261208, split: 'train'});
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(p * (s.length - 1))]; };
const sigs = recs.map(r => r.sig);
console.log('paths', recs.length, 'sig p05/25/50/75/95', [0.05, 0.25, 0.5, 0.75, 0.95].map(p => (q(sigs, p) * 100).toFixed(2)).join(' / '));
const ns = {}; for (const r of recs) ns[r.n] = (ns[r.n] ?? 0) + 1; console.log('n dist', JSON.stringify(ns));
// σ 다섯 묶음마다 — 40날 들고 있을 때 몫 · 정한 날 몫 · 40날 가장 낮았던 곳(장 끝)
const qs = [0, 0.2, 0.4, 0.6, 0.8, 1].map(p => q(sigs, p));
for (let b = 0; b < 5; b++) {
  const g = recs.filter(r => r.sig >= qs[b] && (b === 4 ? r.sig <= qs[5] : r.sig < qs[b + 1]));
  const r40 = g.map(r => r.cl[39] / r.buy - 1), mdd = g.map(r => Math.min(...r.cl) / r.buy - 1);
  const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
  const s5 = [...r40].sort((x, y) => x - y), cv = mean(s5.slice(0, Math.max(1, Math.floor(s5.length * 0.05))));
  console.log(`sig ${(qs[b] * 100).toFixed(2)}-${(qs[b + 1] * 100).toFixed(2)}  n ${g.length}  r40 mean ${(mean(r40) * 100).toFixed(2)} med ${(q(r40, 0.5) * 100).toFixed(2)} cvar5 ${(cv * 100).toFixed(2)}  minClose med ${(q(mdd, 0.5) * 100).toFixed(2)}  per-sig mean ${(mean(r40) / mean(g.map(r => r.sig))).toFixed(2)}`);
}
// 「장 끝 값이 산 값보다 kσ×f(d) 아래로 처음 내려간 날」 뒤 남은 날까지의 몫 (지금 팔면 놓치는 몫) — 몫이 작을수록(음수) 손절이 낫다
const mean = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : NaN;
for (const tm of ['flat', 'sqrt']) for (const k of [1, 1.5, 2, 3, 4]) {
  const fut = [], hitDay = []; let hit = 0;
  for (const r of recs) {
    for (let d = 1; d <= 39; d++) {
      const dep = k * r.sig * (tm === 'sqrt' ? Math.sqrt(d) : 1);
      if (Math.log(r.cl[d - 1] / r.buy) <= -dep) { hit++; hitDay.push(d); fut.push(r.cl[39] / r.cl[d - 1] - 1); break; }
    }
  }
  // 같은 날 들고 있는 모든 길의 남은 날 몫(견줄 값)
  const base = []; for (const r of recs) for (const d of hitDay.slice(0, 0)) base.push(0);
  let bs = 0, bn = 0; const hd = {}; for (const d of hitDay) hd[d] = (hd[d] ?? 0) + 1;
  for (const [d, w] of Object.entries(hd)) { const m = mean(recs.map(r => r.cl[39] / r.cl[+d - 1] - 1)); bs += m * w; bn += w; }
  console.log(`${tm.padEnd(4)} k ${String(k).padEnd(3)} hit ${(hit / recs.length * 100).toFixed(1)}%  medDay ${q(hitDay, 0.5)}  future after hit ${(mean(fut) * 100).toFixed(2)}  vs all-paths same day ${(bs / bn * 100).toFixed(2)}`);
}
