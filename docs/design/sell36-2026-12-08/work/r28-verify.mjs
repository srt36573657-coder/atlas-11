// r28 옮겨 적기 검사 — rules/r28.mjs 와 실험 틀 36단 꼴이 같은 길에서 같은 셈을 내는지(3천 번)
import {load, run} from '../engine.mjs';
import {make} from './r28-make.mjs';
import * as fin from '../rules/r28.mjs';
load();
const P36 = {Lmode: 'lin', A: 0.100, B: -0.45, Lmin: 0.04, Lmax: 0.13, R: 2, after: 'trail', T: 2, Tmode: 'L', trailAt: 'close', trailSig: 0.04, day: 'none', split: 0.25, sfrac: 0.5};
const a = run({rule: make(P36), n: 3000, seed: 20261208, split: 'train'}).train;
const b = run({rule: fin, n: 3000, seed: 20261208, split: 'train'}).train;
const keys = ['mean', 'med', 'win', 'days', 'p5', 'cvar5', 'min', 'max'];
let ok = true; for (const k of keys) if (a[k] !== b[k]) { ok = false; console.log('다름', k, a[k], b[k]); }
console.log(ok ? '같음' : '다름', JSON.stringify(a.why), JSON.stringify(b.why));
