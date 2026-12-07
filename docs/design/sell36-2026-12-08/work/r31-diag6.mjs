// r31 살핌 6 — D 일째 장 끝에 남은 것을 다 팔면 어떤가(지금 꼴 그대로 D 일까지 간 뒤) · σ × rD 칸 · dU = U(D일 팔기) − U(지금)
import {buildCache, simulate} from './r31-cache.mjs';
import {make} from './r31-lab.mjs';
const K = buildCache(20261208, 50000, 'train');
const {n, CL, SIG} = K;
const P = JSON.parse(process.argv[2]); const D = +(process.argv[3] ?? 2), kap = +(process.argv[4] ?? 3.4);
const base = make(P);
const s0 = simulate(base, K, true);
const over = {init: base.init, see(c, o) { if (o.d === D && o.j === 7) { const r = base.see(c, o); return r && !(r.frac > 0) ? r : {why: 'X'}; } return base.see(c, o); }};
const s1 = simulate(over, K, true);
const so = Float64Array.from(s0.rs).sort(), q = so[Math.floor(n * 0.05) - 1];
const U = r => r - kap * Math.max(0, q - r);
console.log('D', D, 'base mean', (s0.st.mean * 100).toFixed(2), 'cvar', (s0.st.cvar5 * 100).toFixed(2), '| sell-all@D mean', (s1.st.mean * 100).toFixed(2), 'cvar', (s1.st.cvar5 * 100).toFixed(2), 'q', (q * 100).toFixed(2));
const SE = [0, 0.02, 0.03, 0.04, 0.05, 0.06, 1], RE = [-1, -0.08, -0.06, -0.045, -0.03, -0.015, 0, 0.015, 0.03, 0.05, 0.08, 0.12, 9];
let hdr = 'σ\\rD'.padEnd(10); for (let b = 0; b < RE.length - 1; b++) hdr += `[${(RE[b] * 100).toFixed(1)},${(RE[b + 1] * 100).toFixed(1)})`.padEnd(22); console.log(hdr);
for (let a = 0; a < SE.length - 1; a++) {
  let row = `σ${(SE[a] * 100).toFixed(0)}-${(SE[a + 1] * 100).toFixed(0)}`.padEnd(10);
  for (let b = 0; b < RE.length - 1; b++) { let c = 0, du = 0, dm = 0, w = 0;
    for (let i = 0; i < n; i++) { if (s1.rs[i] === s0.rs[i] && s1.whyArr[i] !== 'X') continue; const rD = CL[i * 41 + D] / CL[i * 41] - 1; if (!(SIG[i] >= SE[a] && SIG[i] < SE[a + 1] && rD >= RE[b] && rD < RE[b + 1])) continue; c++; du += U(s1.rs[i]) - U(s0.rs[i]); dm += s1.rs[i] - s0.rs[i]; if (s0.rs[i] <= q) w++; }
    row += (c < 40 ? `n${c}` : `n${c} ${(dm / c * 100).toFixed(1)} w${(w / c * 100).toFixed(0)} ${(du / c * 100).toFixed(2)}`).padEnd(22); }
  console.log(row);
}
console.log('칸 = 남아 있던 수 · 고른 몫 차(팔기 − 지금) · 지금 꼴 나쁜 5프로 든 몫 · dU(+면 D일 장 끝 팔기가 나음)');
