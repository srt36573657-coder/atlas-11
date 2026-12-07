// r33 한 단 돌리기: node work/r33-step.mjs <단> '<바꾼 것>' '<P json>' [n=50000] [split=train] [seed=20261208]
//   엔진은 그대로 씀(engine.mjs 의 run) · 기록은 work/r33-log.jsonl 에 한 줄씩 덧붙임
import {load, run} from '../engine.mjs';
import {make} from './r33-lab.mjs';
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const [step, desc, pj, n = '50000', split = 'train', seed = '20261208'] = process.argv.slice(2);
const P = JSON.parse(pj || '{}');
const rule = make(P);
load(); const t0 = Date.now(); const m = run({rule, n: +n, seed: +seed, split}); const ms = Date.now() - t0;
const x = m[split];
const p = v => (v * 100).toFixed(2);
const line = {step, desc, P, n: +n, split, seed: +seed, mean: x.mean, med: x.med, win: x.win, days: x.days, perDay: x.perDay, p5: x.p5, cvar5: x.cvar5, why: x.why, ms};
fs.appendFileSync(path.join(HERE, 'r33-log.jsonl'), JSON.stringify(line) + '\n');
const ok = x.cvar5 >= -0.105 ? 'OK' : 'NO';
console.log(`단 ${step} | ${desc} | mean ${p(x.mean)} | cvar5 ${p(x.cvar5)} ${ok} | win ${p(x.win)} | days ${x.days} | med ${p(x.med)} | p5 ${p(x.p5)} | perDay ${p(x.perDay)} | why ${JSON.stringify(x.why)} | ${ms}ms`);
