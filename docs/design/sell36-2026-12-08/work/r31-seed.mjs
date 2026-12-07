// r31 다른 씨앗으로 다시 재기 — node work/r31-seed.mjs '<값 JSON>' [n=200000] [seed=1048576] [split=train]
import {load, run} from '../engine.mjs';
import {make} from './r31-lab.mjs';
const [js, n = '200000', seed = '1048576', split = 'train'] = process.argv.slice(2);
load(); const t0 = Date.now(); const m = run({rule: make(JSON.parse(js)), n: +n, seed: +seed, split});
const p = v => (v * 100).toFixed(3);
for (const k of ['all', 'train', 'test']) { const x = m[k]; if (x) console.log(k, 'n', x.n, 'mean', p(x.mean), 'cvar5', p(x.cvar5), 'win', p(x.win), 'days', x.days, 'p5', p(x.p5)); }
console.log('ms', Date.now() - t0);
