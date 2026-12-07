// r17 씨앗 바꿔 보기 — 굳힌 법(rules/r17.mjs)을 train 5만 번씩 여러 씨앗으로 돌려 cvar5 가 얼마나 흔들리는지 본다(고르는 데는 안 씀)
import {load, run} from '../engine.mjs';
import * as rule from '../rules/r17.mjs';
const seeds = (process.argv[2] ?? '20261208,1,2,3').split(',').map(Number), n = +(process.argv[3] ?? 50000);
load(); const p = x => (x * 100).toFixed(3);
for (const s of seeds) { const x = run({rule, n, seed: s, split: 'train'}).train; console.log('seed', s, 'mean', p(x.mean), 'cvar5', p(x.cvar5), 'win', p(x.win), 'days', x.days.toFixed(2), JSON.stringify(x.why)); }
