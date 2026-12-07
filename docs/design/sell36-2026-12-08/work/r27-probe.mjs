// r27 살펴보기(공식 단 아님) — 맞추기 길 위에서 단순한 손절 꼴 몇 가지를 재어 「값이 어디서 나오나」를 본다
//   몫마다 문턱 함수 L(d, j, sig) — 번 몫(로그)이 L 이하이면 그 몫을 판다
import * as dp from './r27-dp.mjs';
const set = dp.loadSet('work/r27-fit.bin'); const {G, F, N} = set, T = 320;
const idx = dp.allIdx(N);
export function evalPol(trs) { // trs = [{w, L: (d, j, sig, i) => number}]
  const rs = new Float64Array(N), ds = new Float64Array(N);
  for (let i = 0; i < N; i++) {
    const sig = F[i * 8]; let r = 0, dd = 0;
    for (const t of trs) { let k = 0; for (; k < T - 1; k++) { const d = (k >> 3) + 1, j = k & 7; if (G[i * T + k] <= t.L(d, j, sig, i)) break; } r += t.w * (Math.exp(G[i * T + k]) - 1 - dp.COST); dd += t.w * ((k >> 3) + 1); }
    rs[i] = r; ds[i] = dd;
  }
  return dp.stats(rs, ds);
}
const show = (name, m) => console.log(name.padEnd(44), dp.line(m));
const what = process.argv[2] ?? 'fixed';
if (what === 'fixed') for (const L of [-0.06, -0.07, -0.075, -0.08, -0.085, -0.09, -0.10]) show(`고정 ${L}`, evalPol([{w: 1, L: () => L}]));
if (what === 'open') for (const L of [-0.075, -0.08]) for (const dO of [0, 0.01, 0.02, 0.04, 1]) show(`고정 ${L} · 9시 ${dO} 더 너그럽게`, evalPol([{w: 1, L: (d, j) => j === 0 ? L - dO : L}]));
if (what === 'z') for (const a of [1.5, 2, 2.5, 3]) for (const c of [0.03, 0.05]) show(`L=−(${c}+${a}σ)`, evalPol([{w: 1, L: (d, j, s) => -(c + a * s)}]));
if (what === 'tr2') for (const L1 of [-0.05, -0.06, -0.07]) for (const L2 of [-0.09, -0.10, -0.12]) show(`두 몫 ${L1} · ${L2}`, evalPol([{w: 0.5, L: () => L1}, {w: 0.5, L: () => L2}]));
if (what === 'tr3') for (const [a, b, c] of [[-0.05, -0.08, -0.11], [-0.06, -0.08, -0.10], [-0.05, -0.075, -0.12], [-0.06, -0.09, -0.12], [-0.04, -0.08, -0.12]]) show(`세 몫 ${a} · ${b} · ${c}`, evalPol([{w: 1 / 3, L: () => a}, {w: 1 / 3, L: () => b}, {w: 1 / 3, L: () => c}]));
if (what === 'time') for (const [a, b] of [[-0.06, -0.09], [-0.09, -0.06], [-0.07, -0.085], [-0.085, -0.07]]) show(`날 따라 ${a} → ${b}`, evalPol([{w: 1, L: d => a + (b - a) * (d - 1) / 39}]));
if (what === 'slope') for (const [hi, lo] of [[-0.04, -0.12], [-0.05, -0.11], [-0.05, -0.13], [-0.06, -0.12], [-0.03, -0.13]]) { const M = 10, trs = []; for (let m = 0; m < M; m++) { const L = hi + (lo - hi) * (m + 0.5) / M; trs.push({w: 1 / M, L: () => L}); } show(`비탈 ${hi} ~ ${lo} (열 몫)`, evalPol(trs)); }
