// r15 꼬리 살펴보기 — 손절 L · 40장날 바탕 법에서 가장 나쁜 5프로가 어떤 판 때(9시 틈 · 장 중 · 장 끝 · 40날)로 이뤄지나 · 그때 잇달아 내린 날 수
import {loadCache} from './r15-fast.mjs';
const L = +(process.argv[2] ?? 0.078);
const K = loadCache(); const {N, H} = K.head; const out = [];
for (let i = 0; i < N; i++) {
  const buy = K.buy[i], stop = buy * (1 - L); let ed = H, ej = 7, ev = K.V[(i * H + H - 1) * 8 + 7], s = 0, sAt = 0, prev = buy;
  outer: for (let d = 1; d <= H; d++) { for (let j = 0; j < 8; j++) { const v = K.V[(i * H + d - 1) * 8 + j]; if (v <= stop) { ed = d; ej = j; ev = v; sAt = s; break outer; } } const cl = K.V[(i * H + d - 1) * 8 + 7]; s = cl < prev ? s + 1 : 0; prev = cl; }
  out.push({r: ev / buy - 1 - 0.0025, ed, ej, sAt, sig: K.sig[i]});
}
out.sort((a, b) => a.r - b.r); const k5 = Math.floor(N * 0.05), w = out.slice(0, k5);
const cnt = f => { const m = new Map(); for (const x of w) { const k = f(x); m.set(k, (m.get(k) ?? 0) + 1); } return [...m.entries()].sort((a, b) => (a[0] > b[0] ? 1 : -1)).map(([k, v]) => `${k}:${(v / k5 * 100).toFixed(1)}%`).join(' '); };
console.log('L', L, 'cvar5', (w.reduce((s, x) => s + x.r, 0) / k5 * 100).toFixed(2), 'worst-5% cutoff', (w[k5 - 1].r * 100).toFixed(2));
console.log('판 때 j(0=9시 틈,7=장끝):', cnt(x => x.ej));
console.log('판 날 칸:', cnt(x => (x.ed <= 3 ? 'd01-03' : x.ed <= 10 ? 'd04-10' : x.ed <= 20 ? 'd11-20' : 'd21-40')));
console.log('그 앞 잇달아 내린 날 수:', cnt(x => Math.min(x.sAt, 5)));
console.log('하루 흔들림 σ 칸:', cnt(x => (x.sig < 0.025 ? 'σ<2.5' : x.sig < 0.035 ? 'σ2.5~3.5' : x.sig < 0.05 ? 'σ3.5~5' : 'σ5+')));
const all = out; const cntA = f => { const m = new Map(); for (const x of all) { const k = f(x); m.set(k, (m.get(k) ?? 0) + 1); } return [...m.entries()].sort((a, b) => (a[0] > b[0] ? 1 : -1)).map(([k, v]) => `${k}:${(v / N * 100).toFixed(1)}%`).join(' '); };
console.log('(모두) σ 칸:', cntA(x => (x.sig < 0.025 ? 'σ<2.5' : x.sig < 0.035 ? 'σ2.5~3.5' : x.sig < 0.05 ? 'σ3.5~5' : 'σ5+')));
console.log('(모두) 손절 판 때 j:', cntA(x => (x.r < -L ? x.ej : 'none')));
