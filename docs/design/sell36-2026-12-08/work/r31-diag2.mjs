// r31 살핌 2 — 바닥선만 둔 법(P0)에서 첫날 갈래마다 고른 몫 · 가장 나쁜 5프로에 누가 들어가나(train 5만 번)
import {buildCache, simulate, line} from './r31-cache.mjs';
const K = buildCache(20261208, 50000, 'train');
const {n, CL, SIG} = K;
const r1 = new Float64Array(n); for (let i = 0; i < n; i++) r1[i] = CL[i * 41 + 1] / CL[i * 41] - 1;
const P0 = L => ({init(c) {}, see(c, o) { return o.v <= c.buy * (1 - L) ? {why: 'c'} : null; }});
for (const L of [0.06, 0.07, 0.075, 0.08, 0.085, 0.09, 0.10]) { const s = simulate(P0(L), K); console.log('P0 L', L, line(s.st)); }
// L=0.078 에서 첫날 갈래별 고른 몫 vs 첫날 장 끝에 팔았을 때
const s = simulate(P0(0.078), K, true);
const so = Float64Array.from(s.rs).sort(), thr = so[Math.floor(n * 0.05) - 1];
console.log('\nP0 0.078', line(s.st), 'worst5 경계', (thr * 100).toFixed(2));
const E = [-1, -0.06, -0.05, -0.04, -0.03, -0.02, -0.01, 0, 0.01, 0.02, 0.03, 0.05, 0.08, 0.12, 0.2, 9];
console.log('갈래 · 몫 · P0 고른 몫 · 첫날 장 끝 팔기(−0.25) · 가장 나쁜 5프로에 든 몫 · 그 갈래가 나쁜 5프로에서 차지하는 몫');
for (let b = 0; b < E.length - 1; b++) { let c = 0, sv = 0, sc = 0, w5 = 0; for (let i = 0; i < n; i++) { if (!(r1[i] >= E[b] && r1[i] < E[b + 1])) continue; c++; sv += s.rs[i]; sc += r1[i] - 0.0025; if (s.rs[i] <= thr) w5++; }
  console.log(`[${(E[b] * 100).toFixed(0)},${(E[b + 1] * 100).toFixed(0)}) ${(c / n * 100).toFixed(1)}% | P0 ${(sv / c * 100).toFixed(2)} | sell@c1 ${(sc / c * 100).toFixed(2)} | inW5 ${(w5 / c * 100).toFixed(1)}% | shareW5 ${(w5 / (n * 0.05) * 100).toFixed(1)}%`); }
// 가장 나쁜 5프로는 며칠째 · 어떤 까닭으로
const byK = new Map(); for (let i = 0; i < n; i++) if (s.rs[i] <= thr) { const k = s.kArr[i]; byK.set(k, (byK.get(k) ?? 0) + 1); }
console.log('worst5 판 날', JSON.stringify([...byK.entries()].sort((a, b) => a[0] - b[0])));
// 흔들림(σ) 갈래별 나쁜 5프로 몫
const SE = [0, 0.015, 0.02, 0.025, 0.03, 0.035, 0.04, 0.05, 0.06, 1];
for (let b = 0; b < SE.length - 1; b++) { let c = 0, w5 = 0, sv = 0; for (let i = 0; i < n; i++) { if (!(SIG[i] >= SE[b] && SIG[i] < SE[b + 1])) continue; c++; sv += s.rs[i]; if (s.rs[i] <= thr) w5++; } console.log(`σ[${SE[b]},${SE[b + 1]}) ${(c / n * 100).toFixed(1)}% P0 ${(sv / c * 100).toFixed(2)} inW5 ${(w5 / c * 100).toFixed(1)}%`); }
