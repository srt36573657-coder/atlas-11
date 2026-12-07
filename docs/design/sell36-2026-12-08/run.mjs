// 쓰는 법: node run.mjs <rules/파일.mjs> [n=1000000] [split=all] [seed=20261208] [out.json]
import {load, run} from './engine.mjs';
import path from 'node:path'; import fs from 'node:fs'; import {pathToFileURL} from 'node:url';
const [f, n = '1000000', split = 'all', seed = '20261208', out] = process.argv.slice(2);
const rule = await import(pathToFileURL(path.resolve(f)).href);
load(); const t0 = Date.now(); const m = run({rule, n: +n, seed: +seed, split}); m.ms = Date.now() - t0; m.file = path.basename(f);
const s = JSON.stringify(m); if (out) fs.writeFileSync(out, s + '\n');
const p = x => x == null ? '-' : (x * 100).toFixed(2);
for (const k of ['all', 'train', 'test']) { const x = m[k]; if (x) console.log(k.padEnd(5), 'n', x.n, 'mean', p(x.mean), 'med', p(x.med), 'win', p(x.win), 'days', x.days, 'perDay', p(x.perDay), 'p5', p(x.p5), 'cvar5', p(x.cvar5), JSON.stringify(x.why)); }
console.log('ms', m.ms);
