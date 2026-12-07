// r23 1단 — 재는 자: 아무것도 안 팔고(=b3) 40장날 길을 보며 「크게 오른 날 다음」 값이 어떻게 가는지 잰다(그림자 사건 분석)
// 엔진 run() 한 번(train 5만 번 · seed 20261208) · 파는 법이 보는 값(9시 · 장 끝 · 날 최저)만 적는다
import {load, run} from '../engine.mjs';
load();
const N = 50000, H = 40;
const C = new Float32Array(N * (H + 1)), O = new Float32Array(N * (H + 1)), LO = new Float32Array(N * (H + 1)), MK = new Float32Array(N * (H + 1));
const NN = new Uint8Array(N), SG = new Float32Array(N);
let i = -1;
const rule = {
  meta: {id: 'r23-diag'},
  init(c) { i++; C[i * (H + 1)] = c.buy; NN[i] = c.n; SG[i] = c.sig; },
  see(c, o) {
    const b = i * (H + 1) + o.d;
    if (o.j === 0) O[b] = o.v;
    if (o.j === 7) { C[b] = o.v; LO[b] = o.dayLo; if (o.d === H) for (let d = 0; d < c.mkt.length; d++) MK[i * (H + 1) + d] = c.mkt[d]; }
    return null;
  },
};
const t0 = Date.now();
const m = run({rule, n: N, seed: 20261208, split: 'train'});
const s = m.train, p = x => (x * 100).toFixed(2);
console.log('STEP1 hold40  mean', p(s.mean), 'med', p(s.med), 'win', p(s.win), 'days', s.days, 'p5', p(s.p5), 'cvar5', p(s.cvar5), 'ms', Date.now() - t0, 'trades', i + 1);
const cost = 0.0025;
const g = (k, d) => k * (H + 1) + d;
// 1) 날마다 고른 길(산 값 대비 장 끝) — 들고 있을수록 얼마나 느나
const path = [];
for (const d of [1, 2, 3, 5, 7, 9, 12, 15, 20, 25, 30, 40]) { let a = 0; for (let k = 0; k < N; k++) a += C[g(k, d)] / C[g(k, 0)] - 1; path.push(`${d}:${p(a / N)}`); }
console.log('path(장끝/산값-1 고른):', path.join(' '));
// 2) 크게 오른 날 d(장 끝/어제 장 끝) 뒤 — 다음 날 9시에 팔기 기준 앞으로 h날 몫(9시→d+h 장 끝) · 견줄 것 = 모든 날 같은 셈
const H1 = [0, 1, 2, 4, 9, 19]; // 0 = 다음 날 9시 → 다음 날 장 끝
function ev(test, label) {
  const acc = H1.map(() => [0, 0]), all = H1.map(() => [0, 0]); let ne = 0, gapA = 0, sameA = 0, nxtC = 0;
  for (let k = 0; k < N; k++) for (let d = 1; d <= H - 1; d++) {
    const r = C[g(k, d)] / C[g(k, d - 1)] - 1, o1 = O[g(k, d + 1)];
    const hit = test(r, k, d);
    for (let q = 0; q < H1.length; q++) { const e = d + 1 + H1[q]; if (e > H) continue; const f = Math.log(C[g(k, e)] / o1); all[q][0] += f; all[q][1]++; if (hit) { acc[q][0] += f; acc[q][1]++; } }
    if (hit) { ne++; gapA += Math.log(o1 / C[g(k, d)]); nxtC += Math.log(C[g(k, d + 1)] / C[g(k, d)]); }
  }
  const out = H1.map((h, q) => `+${h + 1}:${p(acc[q][0] / acc[q][1])}(${p(acc[q][0] / acc[q][1] - all[q][0] / all[q][1])})`);
  console.log(label.padEnd(16), 'n', String(ne).padStart(6), '9시갭', p(gapA / ne), '장끝→다음장끝', p(nxtC / ne), '| 9시→', out.join(' '));
}
ev(() => true, 'all-days');
for (const x of [0.03, 0.05, 0.07, 0.10, 0.15, 0.20, 0.25]) ev(r => r >= x, `pct>=${x}`);
for (const kk of [1.5, 2, 2.5, 3, 4, 5]) ev((r, k) => Math.log(1 + r) >= kk * SG[k], `sig>=${kk}`);
for (const x of [-0.05, -0.10]) ev(r => r <= x, `pct<=${x}`);
// 3) 크게 오른 날의 앞뒤 사정: 산 뒤 몇째 날 · 그때까지 번 몫 · 시장보다 얼마나 더
for (const [lo, hi] of [[1, 3], [4, 9], [10, 39]]) ev((r, k, d) => r >= 0.07 && d >= lo && d <= hi, `pct7 d${lo}-${hi}`);
for (const [lo, hi] of [[-1, 0], [0, 0.1], [0.1, 0.2], [0.2, 9]]) ev((r, k, d) => { const cg = C[g(k, d)] / C[g(k, 0)] - 1; return r >= 0.07 && cg > lo && cg <= hi; }, `pct7 cum${lo}..${hi}`);
for (const [lo, hi] of [[-1, 0.04], [0.04, 0.07], [0.07, 9]]) ev((r, k, d) => { const xs = Math.log(1 + r) - MK[g(k, d)]; return r >= 0.07 && xs > lo && xs <= hi; }, `pct7 xs${lo}..${hi}`);
// 4) 내려간 깊이 — 산 값 대비 날 최저가 처음 -L 에 닿는 몫(정한 날 n 안 · 40날 안)
const dd = [];
for (const L of [0.05, 0.06, 0.07, 0.08, 0.09, 0.10, 0.12, 0.15]) {
  let a40 = 0, an = 0;
  for (let k = 0; k < N; k++) { let hitn = 0, hit = 0; for (let d = 1; d <= H; d++) { if (LO[g(k, d)] <= C[g(k, 0)] * (1 - L)) { hit = 1; if (d <= NN[k]) hitn = 1; break; } } a40 += hit; an += hitn; }
  dd.push(`L${L}: n안 ${p(an / N)} 40안 ${p(a40 / N)}`);
}
console.log('닿는 몫:', dd.join(' | '));
// 5) 정한 날 n 뒤로 더 들고 있으면(9시 기준) 고른 몫
const ext = [];
for (const m2 of [0, 2, 5, 10, 20, 39]) { let a = 0; for (let k = 0; k < N; k++) { const d = Math.min(H, NN[k] + m2); a += O[g(k, d)] / C[g(k, 0)] - 1 - cost; } ext.push(`n+${m2}:${p(a / N)}`); }
console.log('정한 날 + m 날 9시에 팔면(손절 없음):', ext.join(' '));
// 6) 시그마 나눔
const sq = Array.from(SG).sort((a, b) => a - b); console.log('sig 나눔 p10/p50/p90', p(sq[Math.floor(N * 0.1)]), p(sq[Math.floor(N * 0.5)]), p(sq[Math.floor(N * 0.9)]));
