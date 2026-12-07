// r06 씨앗 바꿔 보기(train 만 · 굳히기 전 흔들림 확인) — 단 기록에는 넣지 않음
import {load, run} from '../engine.mjs';
import {make} from './r06-lab.mjs';
const P = JSON.parse(process.argv[2]); const seeds = (process.argv[3] ?? '1,2').split(',').map(Number); const n = +(process.argv[4] ?? 50000);
load(); const f = v => (v * 100).toFixed(3);
for (const sd of seeds) { const m = run({rule: make(P), n, seed: sd, split: 'train'}).train; console.log('seed', sd, 'n', n, 'mean', f(m.mean), 'cvar5', f(m.cvar5), 'win', f(m.win), 'days', m.days); }
