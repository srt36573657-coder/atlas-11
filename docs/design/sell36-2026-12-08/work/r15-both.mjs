// r15 두 길 견줌 — 같은 꼴을 train 길 둘(씨앗 20261208 · 777)에서 재어 나란히 적음(작은 차이가 잡음인지 보려고 · test 는 안 봄)
// 쓰는 법: node work/r15-both.mjs '<JSON 배열>' | @파일
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
import {mk} from './r15-lab.mjs';
import {loadCache, evalRule} from './r15-fast.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const arg = process.argv[2]; const list = JSON.parse(arg.startsWith('@') ? fs.readFileSync(arg.slice(1), 'utf8') : arg);
const pc = x => (x * 100).toFixed(2).padStart(6);
const KS = [loadCache(path.join(HERE, 'r15-cache-train-50000')), loadCache(path.join(HERE, 'r15-cache-train-50000-s777'))];
console.log(''.padEnd(36), '씨앗 20261208: mean  cvar5   days  |  씨앗 777: mean  cvar5   days  | 둘 고른 mean');
for (const q of list) {
  const {label, ...p} = q; const r = KS.map(K => { const x = evalRule(mk(p), K); delete x.rs; return x; });
  const ok = r.map(x => (x.cvar5 >= -0.105 ? ' ' : '!')).join('');
  console.log(ok, (label ?? JSON.stringify(p)).padEnd(33), '        ', pc(r[0].mean), pc(r[0].cvar5), String(r[0].days).padStart(6), ' |        ', pc(r[1].mean), pc(r[1].cvar5), String(r[1].days).padStart(6), ' | ', pc((r[0].mean + r[1].mean) / 2));
}
