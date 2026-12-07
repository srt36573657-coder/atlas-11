// r02 묶음 돌리기 — JSON 파일의 꼴 목록을 차례로 잰다(한 node 안에서) · node work/r02-batch.mjs <목록.json> [n] [split]
import fs from 'node:fs'; import {load} from '../engine.mjs'; import {evalOne, line} from './r02-lab.mjs';
load();
const list = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const n = +(process.argv[3] ?? 50000), split = process.argv[4] ?? 'train';
for (const p of list) { const r = evalOne(p, n, split); console.log(line(r)); }
