// r08 가르기 — 마지막 후보를 네 자리까지 재고, rules/r08.mjs 가 틀과 같은 숫자를 내는지 본다(train 5만 번 · 같은 씨앗)
import {load, run} from '../engine.mjs';
import {make} from './r08-lab.mjs';
import * as R08 from '../rules/r08.mjs';
load();
const p = x => (x * 100).toFixed(4);
const HI = []; for (let i = 0; i <= 16; i++) { const g = Math.round((0.8 + 0.2 * i) * 10) / 10; HI.push([g, Math.round((g - 0.2) * 10) / 10]); }
const cands = JSON.parse(process.argv[2] ?? '[]').map(P => (P.be ? {...P, steps: [[P.be, 0], ...HI]} : P));
for (const P of cands) { const m = run({rule: make(P), n: 50000, seed: 20261208, split: 'train'}).train; console.log(`lab   mean ${p(m.mean)} cvar5 ${p(m.cvar5)} win ${p(m.win)} days ${m.days} | ${JSON.stringify({...P, steps: P.steps ? 'be+HI' : undefined})}`); }
const m = run({rule: R08, n: 50000, seed: 20261208, split: 'train'}).train;
console.log(`rules/r08.mjs mean ${p(m.mean)} cvar5 ${p(m.cvar5)} win ${p(m.win)} days ${m.days} med ${p(m.med)} p5 ${p(m.p5)} why ${JSON.stringify(m.why)}`);
