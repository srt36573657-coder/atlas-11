// 다른 회사 묶음으로 굴리기 — node run2.mjs <rules/파일.mjs> <data 파일> [n=1000000] [split=all] [seed=20261208] [out.json]
import {load, run} from './engine.mjs';
import path from 'node:path'; import fs from 'node:fs'; import {pathToFileURL} from 'node:url';
const [f, df, n = '1000000', split = 'all', seed = '20261208', out] = process.argv.slice(2);
const rule = await import(pathToFileURL(path.resolve(f)).href);
load(path.resolve(df)); const t0 = Date.now(); const m = run({rule, n: +n, seed: +seed, split}); m.ms = Date.now() - t0; m.file = path.basename(f); m.data = path.basename(df);
if (out) fs.writeFileSync(out, JSON.stringify(m) + '\n');
const p = x => x == null ? '-' : (x * 100).toFixed(2);
for (const k of ['all', 'train', 'test']) { const x = m[k]; if (x) console.log(k.padEnd(5), 'n', x.n, 'mean', p(x.mean), 'win', p(x.win), 'days', x.days, 'cvar5', p(x.cvar5)); }
