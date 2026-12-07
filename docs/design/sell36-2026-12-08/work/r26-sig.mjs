// r26 — 흔들림(σ)별로 손절만 법의 결과 보기
import * as L from './r26-lib.mjs';
const S = L.loadSet(1048576, 100000), {N, V, SG} = S, T = 320;
const qs = Array.from(SG).sort((a, b) => a - b); console.log('sig quantiles', [0.05, 0.1, 0.25, 0.5, 0.75, 0.9, 0.95, 0.99].map(q => qs[Math.floor(q * N)].toFixed(4)).join(' '));
const stop = 0.075, bins = [0, 0.02, 0.025, 0.03, 0.035, 0.04, 0.05, 0.06, 1];
const rs = bins.slice(1).map(() => []);
for (let p = 0; p < N; p++) { const b = p * T; let tau = T - 1; for (let t = 0; t < T - 1; t++) if (V[b + t] - 1 <= -stop) { tau = t; break; } const r = V[b + tau] - 1 - 0.0025; let k = 0; while (SG[p] >= bins[k + 1]) k++; rs[k].push(r); }
const all = []; for (const a of rs) all.push(...a); all.sort((a, b) => a - b); const cut = all[Math.floor(0.05 * all.length)];
for (let k = 0; k < rs.length; k++) { const a = rs[k].sort((x, y) => x - y), n = a.length; if (!n) continue; const m = a.reduce((s, x) => s + x, 0) / n, wt = a.filter(x => x <= cut).length; const hold = [];
  console.log(`sig ${bins[k]}~${bins[k + 1]} n ${n} (${(n / N * 100).toFixed(1)}%) mean ${(m * 100).toFixed(2)} med ${(a[n >> 1] * 100).toFixed(2)} p5 ${(a[Math.floor(n * 0.05)] * 100).toFixed(2)} 꼬리5%안 ${wt} (${(wt / n * 100).toFixed(1)}%)`); }
// 손절 없이 40날 들고 있을 때 σ별 평균
for (let k = 0; k < bins.length - 1; k++) { let s = 0, n = 0; for (let p = 0; p < N; p++) if (SG[p] >= bins[k] && SG[p] < bins[k + 1]) { s += V[p * T + 319] - 1 - 0.0025; n++; } if (n) console.log(`hold40 sig ${bins[k]}~${bins[k + 1]} mean ${(s / n * 100).toFixed(2)}`); }
