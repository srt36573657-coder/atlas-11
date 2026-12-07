// r31 살핌 5 — 지금 꼴(단 12)에서 σ × 첫날 r1 칸마다: 고른 몫 · 첫날 장 끝에 팔면 · 가장 나쁜 5프로에 든 몫 · 꼬리 값(U = r − κ·(q − r)+)
import {buildCache, simulate} from './r31-cache.mjs';
import {make} from './r31-lab.mjs';
const K = buildCache(20261208, 50000, 'train');
const {n, CL, SIG} = K;
const P = JSON.parse(process.argv[2] ?? '{"L":0.088,"ramp":{"lo":0.3,"hi":1.7},"wx":null,"nAct":["hold"]}');
const s = simulate(make(P), K, true);
const so = Float64Array.from(s.rs).sort(), q = so[Math.floor(n * 0.05) - 1], kap = +(process.argv[3] ?? 3.4);
console.log('policy', JSON.stringify(P), 'mean', (s.st.mean * 100).toFixed(2), 'cvar', (s.st.cvar5 * 100).toFixed(2), 'q', (q * 100).toFixed(2), 'κ', kap);
const U = r => r - kap * Math.max(0, q - r);
const SE = [0, 0.02, 0.03, 0.04, 0.05, 0.06, 1], RE = [-1, -0.06, -0.045, -0.03, -0.015, 0, 0.015, 0.03, 0.05, 0.08, 9];
let hdr = 'σ\\r1'.padEnd(12); for (let b = 0; b < RE.length - 1; b++) hdr += `[${(RE[b] * 100).toFixed(1)},${(RE[b + 1] * 100).toFixed(1)})`.padEnd(30); console.log(hdr);
for (let a = 0; a < SE.length - 1; a++) {
  let row = `σ${(SE[a] * 100).toFixed(0)}-${(SE[a + 1] * 100).toFixed(0)}`.padEnd(12);
  for (let b = 0; b < RE.length - 1; b++) { let c = 0, sv = 0, sc = 0, uv = 0, uc = 0, w5 = 0;
    for (let i = 0; i < n; i++) { const r1 = CL[i * 41 + 1] / CL[i * 41] - 1; if (!(SIG[i] >= SE[a] && SIG[i] < SE[a + 1] && r1 >= RE[b] && r1 < RE[b + 1])) continue; c++; sv += s.rs[i]; sc += r1 - 0.0025; uv += U(s.rs[i]); uc += U(r1 - 0.0025); if (s.rs[i] <= q) w5++; }
    row += (c < 30 ? `n${c}` : `n${c} ${(sv / c * 100).toFixed(1)}/${(sc / c * 100).toFixed(1)} w${(w5 / c * 100).toFixed(0)} dU${((uc - uv) / c * 100).toFixed(2)}`).padEnd(30); }
  console.log(row);
}
console.log('칸 = 수 · 지금 꼴 고른 몫/첫날 장 끝 팔기 · 나쁜 5프로 든 몫 · dU(팔기 − 지금, +면 팔기가 나음)');
