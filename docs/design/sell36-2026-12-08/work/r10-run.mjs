// r10 한 번에 여러 꼴 재기 — node work/r10-run.mjs '<JSON 배열>' [n=50000] [split=train] [seed=20261208]
//   또는 node work/r10-run.mjs @파일.json ...
import {load, run} from '../engine.mjs';
import {make} from './r10-lab.mjs';
import fs from 'node:fs';
let [arg, n = '50000', split = 'train', seed = '20261208'] = process.argv.slice(2);
const list = JSON.parse(arg.startsWith('@') ? fs.readFileSync(arg.slice(1), 'utf8') : arg);
load();
const p = x => (x * 100).toFixed(2).padStart(6);
for (const v of list) {
  const t0 = Date.now();
  const m = run({rule: make(v), n: +n, seed: +seed, split});
  const x = m[split === 'all' ? 'all' : split];
  const ok = x.cvar5 >= -0.105 ? 'OK ' : '-- ';
  const w = Object.entries(x.why).map(([k, c]) => k + ':' + (c / x.n * 100).toFixed(0)).join(' ');
  console.log(ok + 'mean' + p(x.mean) + ' cvar5' + p(x.cvar5) + ' win' + p(x.win) + ' days' + x.days.toFixed(2).padStart(6) + ' med' + p(x.med) + ' p5' + p(x.p5) + ' perDay' + p(x.perDay) + '  ' + w + '  ' + JSON.stringify(v) + '  ' + (Date.now() - t0) + 'ms');
}
