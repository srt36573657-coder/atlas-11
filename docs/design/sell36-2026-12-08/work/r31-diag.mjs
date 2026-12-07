// r31 살핌 1 — 첫날 · 둘째 날 장 끝 꼴에 따라 그 뒤 길이 다른가(train 5만 번 · seed 20261208)
import {buildCache, simulate, line} from './r31-cache.mjs';
import * as b2 from '../rules/b2-live.mjs';
const t0 = Date.now();
const K = buildCache(20261208, 50000, 'train');
console.log('cache ms', Date.now() - t0, 'rec check', K.check.train.n);
const s2 = simulate(b2, K); console.log('b2 offline', line(s2.st));
const {n, V, CL, SIG, N} = K, H = 40;
const cl = (i, d) => CL[i * 41 + d] / CL[i * 41];
// 첫날 장 끝 오름 r1 · 둘째 날 r2(산 값 대비)
const r1 = new Float64Array(n), r2 = new Float64Array(n), z1 = new Float64Array(n);
for (let i = 0; i < n; i++) { r1[i] = cl(i, 1) - 1; r2[i] = cl(i, 2) - 1; z1[i] = Math.log(cl(i, 1)) / SIG[i]; }
const qs = a => { const s = Float64Array.from(a).sort(); return [0.01, 0.05, 0.1, 0.25, 0.5, 0.75, 0.9, 0.95, 0.99].map(q => (s[Math.floor(q * (s.length - 1))] * 100).toFixed(2)).join(' '); };
console.log('r1 q', qs(r1)); console.log('r2 q', qs(r2)); console.log('z1 q(σ)', (() => { const s = Float64Array.from(z1).sort(); return [0.05, 0.25, 0.5, 0.75, 0.95].map(q => s[Math.floor(q * (s.length - 1))].toFixed(2)).join(' '); })());
console.log('sig q', qs(SIG));
// 갈래별: 그 뒤 몫(1일 장 끝 → k일 장 끝), 바닥 깊이
function table(key, edges, label) {
  console.log(`\n== ${label} 갈래 · 수 · 그 뒤 몫(1일 끝→5/10/20/40일 끝, 프로) · 40일 끝 산 값 대비 · 2~40일 가장 낮은 값이 산 값 −8/−12프로 밑 몫`);
  for (let b = 0; b < edges.length - 1; b++) {
    let cnt = 0, s5 = 0, s10 = 0, s20 = 0, s40 = 0, a40 = 0, h8 = 0, h12 = 0, base = 0;
    for (let i = 0; i < n; i++) { const x = key[i]; if (!(x >= edges[b] && x < edges[b + 1])) continue; cnt++;
      const c1 = cl(i, 1); s5 += cl(i, 5) / c1 - 1; s10 += cl(i, 10) / c1 - 1; s20 += cl(i, 20) / c1 - 1; s40 += cl(i, 40) / c1 - 1; a40 += cl(i, 40) - 1;
      let lo = 9; for (let d = 2; d <= H; d++) for (let j = 0; j < 8; j++) { const v = V[(i * H + d - 1) * 8 + j]; if (v < lo) lo = v; } if (lo <= 0.92) h8++; if (lo <= 0.88) h12++; }
    const p = x => (x / cnt * 100).toFixed(2);
    console.log(`[${(edges[b] * 100).toFixed(1)},${(edges[b + 1] * 100).toFixed(1)}) n ${cnt} (${(cnt / n * 100).toFixed(1)}%) | 5d ${p(s5)} 10d ${p(s10)} 20d ${p(s20)} 40d ${p(s40)} | from buy 40d ${p(a40)} | lo≤-8 ${p(h8)} lo≤-12 ${p(h12)}`);
  }
}
const E1 = [-1, -0.08, -0.05, -0.03, -0.02, -0.01, 0, 0.01, 0.02, 0.03, 0.05, 0.08, 0.15, 9];
table(r1, E1, '첫날 장 끝 r1');
table(r2, [-1, -0.10, -0.06, -0.04, -0.02, 0, 0.02, 0.04, 0.06, 0.10, 0.2, 9], '둘째 날 장 끝 r2');
table(z1, [-99, -2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2, 99].map(x => x / 100 * 100), '첫날 z(σ 단위)'.replace('', ''));
