// r14 단 기록기 — 단 하나를 train 5만 번(seed 20261208)으로 재고 work/r14-steps.jsonl 에 한 줄 덧붙임
// 쓰는 법: node work/r14-step.mjs '<{"s":1,"what":"바꾼 것","P":{...}}>' [더 많은 단 ...]
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
import {load} from '../engine.mjs';
import {measure, line} from './r14-lab.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), LOG = path.join(HERE, 'r14-steps.jsonl');
load();
for (const a of process.argv.slice(2)) {
  const S = JSON.parse(a); const t0 = Date.now(); const x = measure(S.P);
  const row = {s: S.s, what: S.what, P: S.P, mean: x.mean, cvar5: x.cvar5, win: x.win, days: x.days, med: x.med, p5: x.p5, perDay: x.perDay, why: x.why, ms: Date.now() - t0};
  fs.appendFileSync(LOG, JSON.stringify(row) + '\n');
  console.log('단', S.s, S.what, '|', line(S.P, x, row.ms));
}
