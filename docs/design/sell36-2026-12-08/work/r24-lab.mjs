// r24 한 단 재기: node work/r24-lab.mjs '<단 이름>' '<P JSON>' [n=50000] [split=train] [seed=20261208]
//   한 번에 한 꼴만 돌린다(컴퓨터가 작음) · 기록은 work/r24-log.jsonl 에 한 줄씩 덧붙인다
import {load, run} from '../engine.mjs';
import {make} from './r24-rule.mjs';
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const [label, pj, n = '50000', split = 'train', seed = '20261208'] = process.argv.slice(2);
const P = JSON.parse(pj);
load(); const t0 = Date.now();
const m = run({rule: make(P), n: +n, seed: +seed, split});
const x = m[split === 'all' ? 'all' : split];
const p = v => (v * 100).toFixed(2);
const line = {label, P, n: +n, split, seed: +seed, mean: x.mean, cvar5: x.cvar5, win: x.win, days: x.days, perDay: x.perDay, med: x.med, p5: x.p5, why: x.why, ms: Date.now() - t0};
fs.appendFileSync(path.join(HERE, 'r24-log.jsonl'), JSON.stringify(line) + '\n');
console.log(label, '| mean', p(x.mean), 'cvar5', p(x.cvar5), 'win', p(x.win), 'days', x.days, 'perDay', p(x.perDay), 'med', p(x.med), 'p5', p(x.p5), '|', JSON.stringify(x.why), '|', (Date.now() - t0) + 'ms', x.cvar5 >= -0.105 ? 'OK' : 'X');
