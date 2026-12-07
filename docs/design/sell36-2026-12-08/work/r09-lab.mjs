// r09 나눠 팔기 — 실험 작업대(train 5만 번 · seed 20261208) · 엔진은 그대로 불러 쓰기만 함
// 쓰는 법: node work/r09-lab.mjs <실험 파일.mjs>   (실험 파일은 export const runs = [{label, p}] 꼴)
import {load, run} from '../engine.mjs';
import path from 'node:path'; import {pathToFileURL} from 'node:url';

import {mk} from './r09-mk.mjs';
export {mk};

const pc = x => (x * 100).toFixed(2).padStart(6);
export function ev(rule, label = '', n = 50000, split = 'train') {
  const m = run({rule, n, seed: 20261208, split}); const x = m[split] ?? m.all;
  const line = `${label.padEnd(44)} mean ${pc(x.mean)} cvar5 ${pc(x.cvar5)} win ${pc(x.win)} days ${x.days.toFixed(2).padStart(5)} med ${pc(x.med)} p5 ${pc(x.p5)} perDay ${pc(x.perDay)} ${x.cvar5 >= -0.105 ? 'OK' : '--'} ${JSON.stringify(x.why)}`;
  console.log(line); return x;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  load();
  const f = process.argv[2]; const X = await import(pathToFileURL(path.resolve(f)).href);
  for (const r of X.runs) ev(r.rule ?? mk(r.p), r.label);
}
