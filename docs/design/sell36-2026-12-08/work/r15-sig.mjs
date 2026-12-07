// r15 흔들림 칸 살펴보기 — σ 칸마다 40장날 들고 있기 · 손절 7.8 의 평균, 가장 나쁜 5프로 속 몫
import {mk} from './r15-lab.mjs';
import {loadCache, evalRule} from './r15-fast.mjs';
const K = loadCache(); const N = K.head.N;
const bin = s => (s < 0.02 ? 0 : s < 0.025 ? 1 : s < 0.03 ? 2 : s < 0.035 ? 3 : s < 0.045 ? 4 : s < 0.06 ? 5 : 6), names = ['<2.0', '2.0~2.5', '2.5~3.0', '3.0~3.5', '3.5~4.5', '4.5~6', '6+'];
const rules = {hold: {}, L78: {L: 0.078}, L78m6: {L: 0.078, m: 6}, Lsig: {Lsig: [0.11, -1, 0.03, 0.15], m: 6}};
const res = {}; for (const [k, p] of Object.entries(rules)) res[k] = evalRule(mk(p), K).rs;
const cut = Float64Array.from(res.L78).sort()[Math.floor(N * 0.05) - 1];
const agg = names.map(() => ({n: 0, hold: 0, L78: 0, L78m6: 0, Lsig: 0, tail: 0}));
for (let i = 0; i < N; i++) { const a = agg[bin(K.sig[i])]; a.n++; for (const k of Object.keys(rules)) a[k] += res[k][i]; if (res.L78[i] <= cut) a.tail++; }
console.log('σ칸     몫%   40날mean  L7.8mean  L7.8+m6  Lsig+m6  꼬리5%속몫');
agg.forEach((a, b) => console.log(names[b].padEnd(8), (a.n / N * 100).toFixed(1).padStart(5), ...['hold', 'L78', 'L78m6', 'Lsig'].map(k => (a[k] / a.n * 100).toFixed(2).padStart(9)), (a.tail / (N * 0.05) * 100).toFixed(1).padStart(8) + '%'));
