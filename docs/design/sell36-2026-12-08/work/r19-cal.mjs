// r19 같은 위험에서 견주기 — 꼴마다 손절선 L 을 찾아 train cvar5 가 목표(기본 −10.40프로)에 닿게 한 뒤 mean 을 견준다
//   쓰는 법: node work/r19-cal.mjs '<variants json>' [target=-0.104] [n=50000] [tag]
//   variants = [{name, p, key?='L', lo?, hi?}] · key 는 찾을 값 이름(기본 L · 넓을수록 cvar 가 나빠지는 값)
import {load, run} from '../engine.mjs';
import {mk} from './r19-lab.mjs';
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const [vj, tg = '-0.104', n = '50000', tag = ''] = process.argv.slice(2);
const vs = JSON.parse(vj), target = +tg; load();
const P = x => (x * 100).toFixed(2);
const ev = p => run({rule: mk(p), n: +n, seed: 20261208, split: 'train'}).train;
for (const v of vs) {
  const key = v.key ?? 'L'; let lo = v.lo ?? 0.04, hi = v.hi ?? 0.14;
  let best = null;
  for (let it = 0; it < 9; it++) {
    const mid = (lo + hi) / 2, x = ev({...v.p, [key]: mid});
    if (x.cvar5 >= target) { best = {val: mid, x}; lo = mid; } else hi = mid;
  }
  if (!best) { console.log(v.name.padEnd(34), '목표에 못 닿음'); continue; }
  const x = best.x;
  const line = `${v.name.padEnd(34)} ${key}=${best.val.toFixed(4)} mean ${P(x.mean).padStart(6)} med ${P(x.med).padStart(6)} win ${P(x.win)} days ${x.days.toFixed(2).padStart(5)} p5 ${P(x.p5)} cvar5 ${P(x.cvar5)} ${JSON.stringify(x.why)}`;
  console.log(line);
  fs.appendFileSync(path.join(HERE, 'r19-log.jsonl'), JSON.stringify({tag, cal: true, target, name: v.name, p: {...v.p, [key]: best.val}, n: +n, split: 'train', seed: 20261208, mean: x.mean, med: x.med, win: x.win, days: x.days, perDay: x.perDay, p5: x.p5, cvar5: x.cvar5, why: x.why}) + '\n');
}
