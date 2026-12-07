// r31 견줌 — 두 꼴 A · B 를 같은 길에서: σ × 첫날 r1 칸마다 고른 몫 차(A − B) · dU(A − B, U = r − κ·(q_B − r)+)
import {buildCache, simulate} from './r31-cache.mjs';
import {make} from './r31-lab.mjs';
const K = buildCache(20261208, 50000, 'train');
const {n, CL, SIG} = K;
const A = JSON.parse(process.argv[2]), B = JSON.parse(process.argv[3]), kap = +(process.argv[4] ?? 3.4);
const sa = simulate(make(A), K, true), sb = simulate(make(B), K, true);
const so = Float64Array.from(sb.rs).sort(), q = so[Math.floor(n * 0.05) - 1];
const U = r => r - kap * Math.max(0, q - r);
const p = v => (v * 100).toFixed(2);
console.log('A mean', p(sa.st.mean), 'cvar', p(sa.st.cvar5), '| B mean', p(sb.st.mean), 'cvar', p(sb.st.cvar5), '| q_B', p(q));
const SE = [0, 0.02, 0.03, 0.04, 0.05, 0.06, 1], RE = [-1, -0.08, -0.06, -0.045, -0.03, -0.015, 0, 0.015, 0.03, 0.05, 0.08, 0.12, 9];
let hdr = 'σ\\r1'.padEnd(10); for (let b = 0; b < RE.length - 1; b++) hdr += `[${(RE[b] * 100).toFixed(1)},${(RE[b + 1] * 100).toFixed(1)})`.padEnd(19); console.log(hdr);
let tot = 0;
for (let a = 0; a < SE.length - 1; a++) {
  let row = `σ${(SE[a] * 100).toFixed(0)}-${(SE[a + 1] * 100).toFixed(0)}`.padEnd(10);
  for (let b = 0; b < RE.length - 1; b++) { let c = 0, ch = 0, du = 0, dm = 0;
    for (let i = 0; i < n; i++) { const r1 = CL[i * 41 + 1] / CL[i * 41] - 1; if (!(SIG[i] >= SE[a] && SIG[i] < SE[a + 1] && r1 >= RE[b] && r1 < RE[b + 1])) continue; c++; if (sa.rs[i] !== sb.rs[i]) ch++; du += U(sa.rs[i]) - U(sb.rs[i]); dm += sa.rs[i] - sb.rs[i]; }
    tot += du; row += (ch < 20 ? `·` : `${ch} ${(dm / c * 100).toFixed(1)} ${(du / c * 100).toFixed(2)}`).padEnd(19); }
  console.log(row);
}
console.log('칸 = 달라진 수 · 고른 몫 차(A−B) · dU(A−B) · 모두 dU 합/n', (tot / n * 100).toFixed(3));
