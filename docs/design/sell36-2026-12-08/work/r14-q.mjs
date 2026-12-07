// r14 짧게 재기 — 값 묶음마다 train 5만 번 · 소수 넷째 자리까지
import {load} from '../engine.mjs'; import {measure} from './r14-lab.mjs';
load(); const f = x => (x * 100).toFixed(4);
for (const P of JSON.parse(process.argv[2])) { const x = measure(P, +(process.argv[3] || 50000)); console.log(JSON.stringify(P), 'mean', f(x.mean), 'cvar5', f(x.cvar5), 'win', f(x.win), 'days', x.days, 'perDay', f(x.perDay)); }
