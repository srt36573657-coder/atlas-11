// r18 — 두 꼴의 train 평균 · 꼬리를 소수 넷째 자리까지(단 32 와 단 36 견줌)
import {load, run} from '../engine.mjs';
import {make} from './r18-lab.mjs';
import {STEPS} from './r18-steps.mjs';
load();
for (const k of [32, 36]) { const s = STEPS.find(x => x[0] === k); const m = run({rule: make(JSON.parse(JSON.stringify(s[2]))), n: 50000, seed: 20261208, split: 'train'}).train; console.log(k, 'mean', (m.mean * 100).toFixed(4), 'cvar5', (m.cvar5 * 100).toFixed(4)); }
