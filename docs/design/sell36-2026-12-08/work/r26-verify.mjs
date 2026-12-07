// r26 — 받아 적은 길 위 빠른 셈이 엔진과 같은지 견줌(한 번만)
import * as L from './r26-lib.mjs';
import {run} from '../engine.mjs';
import * as b2 from '../rules/b2-live.mjs';
import * as b0 from '../rules/b0-date.mjs';
const S = L.loadSet(2097152, 60000);
for (const [nm, rule] of [['b2', b2], ['b0', b0]]) {
  const f = L.evalRule(S, rule), e = run({rule, n: 60000, seed: 2097152, split: 'train'}).train;
  console.log(nm, 'fast', L.fmt(f)); console.log(nm, 'eng ', `mean ${(e.mean * 100).toFixed(2)} cvar5 ${(e.cvar5 * 100).toFixed(2)} win ${(e.win * 100).toFixed(1)} days ${e.days.toFixed(2)} med ${(e.med * 100).toFixed(2)} p5 ${(e.p5 * 100).toFixed(2)}`, JSON.stringify(e.why), 'exact mean', e.mean, f.mean);
}
