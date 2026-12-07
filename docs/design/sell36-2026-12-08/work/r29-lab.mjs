// r29 연습 — 한 번 굴리기(엔진 그대로) · 쓰는 법: node work/r29-lab.mjs <이름> '<P json>' [n=50000] [split=train] [seed=20261208]
import {load, run} from '../engine.mjs';
import {make} from './r29-lad.mjs';
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const [label, pj, n = '50000', split = 'train', seed = '20261208'] = process.argv.slice(2);
const P = JSON.parse(pj);
load(); const t0 = Date.now();
const m = run({rule: make(P), n: +n, seed: +seed, split});
const x = m[split === 'all' ? 'all' : split];
const p = v => (v * 100).toFixed(2);
console.log(label, split, seed, 'n', x.n, 'mean', p(x.mean), 'med', p(x.med), 'win', p(x.win), 'days', x.days, 'perDay', p(x.perDay), 'p5', p(x.p5), 'cvar5', p(x.cvar5), 'ms', Date.now() - t0);
fs.appendFileSync(path.join(HERE, 'r29-log.jsonl'), JSON.stringify({label, split, seed: +seed, n: +n, P, m: {mean: x.mean, med: x.med, win: x.win, days: x.days, perDay: x.perDay, p5: x.p5, cvar5: x.cvar5}, t: new Date().toISOString()}) + '\n');
