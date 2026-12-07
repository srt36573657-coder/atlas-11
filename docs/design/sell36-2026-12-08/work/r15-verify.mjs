// r15 대조 — 같은 꼴을 엔진(run)과 빠른 견줌(evalRule)으로 재서 소수 여섯 자리까지 같은지 본다
import {load} from '../engine.mjs';
import {measure, mk} from './r15-lab.mjs';
import {loadCache, evalRule} from './r15-fast.mjs';
const cfgs = [
  {nd: 'open'},
  {nd: 'open', L: 0.12, tr: 0.05},
  {m: 3, when: 'open', L: 0.08, sfrac: 0.5},
  {m: 2, mx: 'excess', mStart: 'past', L: 0.09, eps: 0.005, nd: 'loss', nk: 2},
  {wk: 3, ww: 5, when: 'h6', L: 0.1, dL: 0.002, Lmin: 0.06, tr: 0.15, act: 0.1, D: 30},
];
load(); const K = loadCache();
let bad = 0;
for (const p of cfgs) {
  const a = measure(p), b = evalRule(mk(p), K);
  const same = ['mean', 'cvar5', 'win', 'days', 'med', 'p5'].every(k => a[k] === b[k]) && JSON.stringify(a.why) === JSON.stringify(b.why);
  if (!same) bad++;
  console.log(same ? 'SAME' : 'DIFF', JSON.stringify(p), '\n  engine', a.mean, a.cvar5, a.win, a.days, JSON.stringify(a.why), '\n  fast  ', b.mean, b.cvar5, b.win, b.days, JSON.stringify(b.why));
}
console.log('diff count', bad);
