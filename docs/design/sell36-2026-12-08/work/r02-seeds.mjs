// r02 씨앗 흔들림 — 같은 꼴을 다른 씨앗으로 train 5만 번씩 재어 차이가 씨앗 탓인지 본다(기준 꼴 대비 차이)
//   node work/r02-seeds.mjs <목록.json> [seeds=1,2,3,4] [n=50000] — 목록 첫 꼴이 기준
import fs from 'node:fs'; import {load, run} from '../engine.mjs'; import {makeRule} from './r02-lab.mjs';
load();
const list = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')); const seeds = (process.argv[3] ?? '1,2,3,4').split(',').map(Number); const n = +(process.argv[4] ?? 50000);
const f = x => (x * 100).toFixed(2).padStart(6);
const res = list.map(p => seeds.map(s => run({rule: makeRule(p), n, seed: s, split: 'train'}).train));
list.forEach((p, k) => {
  const dm = res[k].map((x, i) => x.mean - res[0][i].mean), dc = res[k].map((x, i) => x.cvar5 - res[0][i].cvar5);
  const avg = a => a.reduce((s, v) => s + v, 0) / a.length;
  console.log((p.label ?? '').padEnd(40), 'mean', res[k].map(x => f(x.mean)).join(''), '| cvar5', res[k].map(x => f(x.cvar5)).join(''), '| dMean', f(avg(dm)), 'dCvar', f(avg(dc)));
});
