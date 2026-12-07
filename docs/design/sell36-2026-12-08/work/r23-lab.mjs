// r23 한 단 = 엔진 run() 한 번(train 5만 번 · seed 20261208) · 쓰는 법: node work/r23-lab.mjs <단> '<바꾼 것>' '<P json>'
// 엔진 셈 그대로 + 덧셈(까닭별 고른 몫 · 가장 나쁜 5프로가 어디서 왔나) — 파는 법이 본 값만 적는다
import {load, run} from '../engine.mjs';
import {make} from './r23-rule.mjs';
import fs from 'node:fs';
const [step, label, pj] = process.argv.slice(2);
const P = JSON.parse(pj);
load();
const inner = make(P), N = 50000, H = 40, COST = 0.0025;
const R = new Float64Array(N), W = new Array(N), NS = new Uint8Array(N), DY = new Float32Array(N);
let i = -1, got = 0, held = 1, why = null, buy = 0, dsum = 0;
const fin = () => { if (i >= 0) { R[i] = got / buy - 1 - COST; W[i] = why ?? 'H'; DY[i] = dsum; } };
const rule = {
  meta: inner.meta,
  init(c) { fin(); i++; got = 0; held = 1; why = null; buy = c.buy; dsum = 0; inner.init(c); },
  see(c, o) {
    const s = inner.see(c, o);
    if (s) { const f = Math.min(held, s.frac > 0 ? s.frac : 1); got += f * o.v; dsum += f * o.d; held -= f; why = s.why ?? why; }
    if (o.d === H && o.j === 7 && held > 1e-9) { got += held * o.v; dsum += held * H; held = 0; why = why ?? 'H'; }
    NS[i] = c.st.nSp ?? 0;
    return s;
  },
};
const t0 = Date.now();
const m = run({rule, n: N, seed: 20261208, split: 'train'});
fin();
const s = m.train, p = x => (x * 100).toFixed(2);
// 확인: 내 셈 = 엔진 셈
let my = 0; for (let k = 0; k < N; k++) my += R[k]; my /= N;
// 까닭별
const by = {}; for (let k = 0; k < N; k++) { const w = W[k]; (by[w] ??= [0, 0, 0]); by[w][0]++; by[w][1] += R[k]; by[w][2] += DY[k]; }
const byS = Object.entries(by).sort((a, b) => b[1][0] - a[1][0]).map(([w, [n, a, dd]]) => `${w}:${(n / N * 100).toFixed(1)}%/${p(a / n)}/${(dd / n).toFixed(1)}d`).join(' ');
// 가장 나쁜 5프로
const idx = Array.from({length: N}, (_, k) => k).sort((a, b) => R[a] - R[b]); const k5 = Math.floor(N * 0.05);
const wb = {}; for (let q = 0; q < k5; q++) { const w = W[idx[q]]; (wb[w] ??= [0, 0]); wb[w][0]++; wb[w][1] += R[idx[q]]; }
const wbS = Object.entries(wb).sort((a, b) => b[1][0] - a[1][0]).map(([w, [n, a]]) => `${w}:${n}/${p(a / n)}`).join(' ');
let sp = 0; for (let k = 0; k < N; k++) if (NS[k]) sp++;
const line = `단${step} | ${label} | mean ${p(s.mean)} cvar5 ${p(s.cvar5)} win ${p(s.win)} days ${s.days} | med ${p(s.med)} p5 ${p(s.p5)} perDay ${p(s.perDay)} | 까닭(몫/고른/날) ${byS} | 나쁜5%(${k5}) ${wbS} | 큰오름 본 몫 ${(sp / N * 100).toFixed(1)}% | 확인 ${p(my)} | ${Date.now() - t0}ms`;
console.log(line);
fs.appendFileSync(new URL('./r23-log.jsonl', import.meta.url), JSON.stringify({step: +step, label, P, train: s, by, wb, spikeShare: sp / N, check: my}) + '\n');
