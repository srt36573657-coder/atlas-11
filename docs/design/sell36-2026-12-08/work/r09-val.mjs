// r09 굳히기 전 검증 — train 만(test 안 봄) · 큰 수 · 씨앗 둘로 cvar5 여유 재기
import {load, run} from '../engine.mjs';
import {mk} from './r09-mk.mjs';
load();
const base = {stop: 9, preTrail: null, preDate: null, remTrail: null, remDate: null, spike: {from: 39, k: 0.3, f: 1}};
const C = [['A 0.045→0.135', {l1: 0.045, l2: 0.135}], ['B 0.045→0.13', {l1: 0.045, l2: 0.13}], ['C 0.04→0.13', {l1: 0.04, l2: 0.13}]];
const n = +(process.argv[2] ?? 300000), seeds = (process.argv[3] ?? '20261208,7').split(',').map(Number);
const pc = x => (x * 100).toFixed(2);
for (const [name, g] of C) for (const seed of seeds) {
  const m = run({rule: mk({...base, glide: {b1: -0.5, b2: -0.5, pw: 1, step: 0.05, ...g}}), n, seed, split: 'train'}).train;
  console.log(name.padEnd(16), 'seed', String(seed).padEnd(9), 'n', n, 'mean', pc(m.mean), 'cvar5', pc(m.cvar5), 'win', pc(m.win), 'days', m.days, 'p5', pc(m.p5));
}
