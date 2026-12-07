// r20 실험실 돌리개 — node work/r20-lab.mjs '<JSON 배열 [{tag, p}]>' [n=50000] [split=train]
// 늘 seed 20261208 · 한 줄씩: tag · mean · cvar5 · win · days · med · p5 · 판 까닭
import {load, run} from '../engine.mjs';
import {make} from './r20-make.mjs';
const [js, n = '50000', split = 'train'] = process.argv.slice(2);
const list = JSON.parse(js);
load();
const P = x => (x * 100).toFixed(3);
for (const {tag, p} of list) {
  const m = run({rule: make(p), n: +n, seed: 20261208, split})[split];
  const ok = m.cvar5 >= -0.105 ? 'OK ' : 'XX ';
  console.log(ok + String(tag).padEnd(34), 'mean', P(m.mean).padStart(6), 'cvar5', P(m.cvar5).padStart(7), 'win', P(m.win), 'days', m.days.toFixed(2).padStart(5), 'med', P(m.med).padStart(6), 'p5', P(m.p5).padStart(6), JSON.stringify(m.why));
}
