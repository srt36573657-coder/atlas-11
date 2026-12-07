// r30 실험대 — 단 하나 = 설정 하나 · train 5만 번 · seed 20261208 (단마다 한 번만 돌림)
// 쓰는 법: node work/r30-lab.mjs <단> '<설정 JSON>' [n=50000] [seed=20261208] [split=train]
//   곁 셈: 같은 한 번 굴림 안에서 길마다 흔들림(sig)과 늘고 준 몫을 적어 흔들림 다섯 칸으로 나눠 보여 준다(따로 더 돌리지 않음)
import {load, run} from '../engine.mjs';
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
import {makeRule} from './r30-rule.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const [step, cfg, n = '50000', seed = '20261208', split = 'train'] = process.argv.slice(2);
const P = JSON.parse(cfg);
const D = load(); const H = D.H, COST = D.cost;
const inner = makeRule(P), REC = []; let cur = null;
const rule = {meta: inner.meta,
  init(c) { cur = {sig: c.sig, n: c.n, buy: c.buy, got: 0, held: 1, why: 'H', k: H}; REC.push(cur); inner.init(c); },
  see(c, o) {
    const s = inner.see(c, o);
    if (s) { const f = Math.min(cur.held, s.frac > 0 ? s.frac : 1); cur.got += f * o.v; cur.held -= f; cur.why = s.why; cur.k = o.d; }
    if (o.d === H && o.j === 7 && cur.held > 1e-9) { cur.got += cur.held * o.v; cur.held = 0; }
    return s;
  }};
const t0 = Date.now();
const m = run({rule, n: +n, seed: +seed, split});
const x = m[split === 'all' ? 'all' : split];
const p = v => (v * 100).toFixed(2);
const line = {step, P, n: +n, seed: +seed, split, mean: x.mean, cvar5: x.cvar5, win: x.win, days: x.days, med: x.med, p5: x.p5, perDay: x.perDay, why: x.why, ms: Date.now() - t0};
// 곁 셈 — 흔들림 다섯 칸
for (const r of REC) r.r = r.got / r.buy - 1 - COST;
const all = REC.map(r => r.r).sort((a, b) => a - b), k5 = Math.floor(all.length * 0.05), thr = all[k5 - 1];
const sigs = REC.map(r => r.sig).sort((a, b) => a - b), q = [0.2, 0.4, 0.6, 0.8].map(f => sigs[Math.floor(f * sigs.length)]);
const bin = s => q.filter(t => s >= t).length;
const B = [0, 1, 2, 3, 4].map(() => ({c: 0, s: 0, tail: 0, ts: 0, sig: 0}));
for (const r of REC) { const b = B[bin(r.sig)]; b.c++; b.s += r.r; b.sig += r.sig; if (r.r <= thr) { b.tail++; b.ts += r.r; } }
const diag = B.map((b, i) => `σ칸${i + 1}(σ${p(b.sig / b.c)}) mean ${p(b.s / b.c)} 꼬리몫 ${p(b.tail / k5)} 꼬리평균 ${b.tail ? p(b.ts / b.tail) : '-'}`).join(' | ');
line.diag = {q, bins: B.map(b => ({c: b.c, mean: b.s / b.c, tailShare: b.tail / k5, tailMean: b.tail ? b.ts / b.tail : null, sig: b.sig / b.c}))};
fs.appendFileSync(path.join(HERE, 'r30-log.jsonl'), JSON.stringify(line) + '\n');
console.log(`단 ${step} | mean ${p(x.mean)} cvar5 ${p(x.cvar5)} win ${p(x.win)} days ${x.days} med ${p(x.med)} p5 ${p(x.p5)} perDay ${p(x.perDay)} | ${JSON.stringify(x.why)} | ${line.ms}ms`);
console.log('  곁셈 ' + diag + ` | 내 셈 mean ${p(all.reduce((s, v) => s + v, 0) / all.length)} cvar5 ${p(all.slice(0, k5).reduce((s, v) => s + v, 0) / k5)}`);
