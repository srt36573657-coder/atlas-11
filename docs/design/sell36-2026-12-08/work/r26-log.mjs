// r26 — 단 기록 한 줄 덧붙이기(엔진 5만 번 train 결과 json 을 읽음)
//   쓰는 법: node work/r26-log.mjs <단 번호> <emit> "<바꾼 것>" <남김|버림> "<까닭>"
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const [no, emit, change, keep, why] = process.argv.slice(2);
const m = JSON.parse(fs.readFileSync(path.join(HERE, `r26-${emit}.res.json`), 'utf8')).train;
const p = x => +(x * 100).toFixed(2);
const line = {단: +no, emit, 바꾼것: change, mean: p(m.mean), cvar5: p(m.cvar5), win: p(m.win), days: +m.days.toFixed(2), med: p(m.med), p5: p(m.p5), 남김: keep, 까닭: why};
fs.appendFileSync(path.join(HERE, 'r26-steps.jsonl'), JSON.stringify(line) + '\n');
console.log(JSON.stringify(line));
