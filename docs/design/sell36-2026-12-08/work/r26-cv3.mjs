// r26 — 때로 나눈 맞춤 시험 3: 손으로 정한 칸(사는 칸 = NaN, 파는 칸 = −1)도 함께 견줌 · 같은때/다른때
//   list 의 한 줄: {label, P 바꿀 것..., man:{gMin, ddMax, dMin, dMax, sMin, sMax}}  (man 이 있으면 표를 만들지 않고 그 칸에서만 판다)
import * as L from './r26-lib.mjs'; import {dateOrder} from './r26-dates.mjs';
import fs from 'node:fs';
let a = process.argv[2]; if (a.startsWith('@')) a = fs.readFileSync(a.slice(1), 'utf8');
const cfg = JSON.parse(a), gap = cfg.gap ?? 40;
const S = L.loadSet([[1048576, 100000], [3145728, 100000], [4194304, 100000], [2097152, 60000]]), {date, nDates} = dateOrder(S), T = 320, NF = 300000;
const sub = keep => { const idx = []; for (let p = 0; p < S.N; p++) if (keep(p, date[p])) idx.push(p); const n = idx.length, V = new Float32Array(n * T), SG = new Float32Array(n), NN = new Uint8Array(n), MK = new Float32Array(n * 40);
  const D = new Int32Array(n); idx.forEach((p, i) => { V.set(S.V.subarray(p * T, p * T + T), i * T); SG[i] = S.SG[p]; NN[i] = S.NN[p]; MK.set(S.MK.subarray(p * 40, p * 40 + 40), i * 40); D[i] = date[p]; }); return {N: n, V, SG, NN, MK, D, nD: nDates}; };
const h = Math.floor(nDates / 2);
const folds = [
  {name: '앞', fit: sub((p, d) => p < NF && d < h), same: sub((p, d) => p >= NF && d < h), other: sub((p, d) => d >= h + gap)},
  {name: '뒤', fit: sub((p, d) => p < NF && d >= h), same: sub((p, d) => p >= NF && d >= h), other: sub((p, d) => d < h - gap)},
];
// 손으로 정한 표: 칸 가운데(번 몫 · 내려온 몫 · 날 · 흔들림의 칸 가운데 값)가 조건에 들면 −1
function manTab(P, m) {
  const G = P.gE.length + 1, K = P.kE.length + 1, J = [1, 2, 3, 8][P.jm], SS = P.sE ? P.sE.length + 1 : 1, tab = new Float64Array(L.nCells(P)).fill(NaN);
  const lo = (E, i) => (i === 0 ? -Infinity : E[i - 1]);
  for (let di = 0; di < P.dE.length; di++) { const d1 = P.dE[di], d0 = di === 0 ? 1 : P.dE[di - 1] + 1;
    for (let gi = 0; gi < G; gi++) for (let ki = 0; ki < K; ki++) for (let ji = 0; ji < J; ji++) for (let si = 0; si < SS; si++) {
      const gLo = lo(P.gE, gi), kHi = ki === 0 ? 0 : P.kE[ki - 1], sLo = P.sE ? lo(P.sE, si) : 0;
      const ok = gLo >= (m.gMin ?? -Infinity) && kHi <= (m.ddMax ?? 0) && d0 >= (m.dMin ?? 1) && d1 <= (m.dMax ?? 40) && sLo >= (m.sMin ?? -Infinity);
      if (ok) tab[(((di * G + gi) * K + ki) * J + ji) * SS + si] = -1;
    } }
  return tab;
}
const f2 = m => `${(m.mean * 100).toFixed(2)}/${(m.cvar5 * 100).toFixed(2)}`;
for (const ch0 of cfg.list) {
  const {label, man, ...ch} = ch0; const P = {th: 0, minP: 300, jm: 0, inner: 3, rw: 0, ...cfg.base, ...ch}; if (P.rc == null) P.rc = P.stop;
  const r = [];
  for (const f of folds) {
    const preF = L.prepR(f.fit, P), tab = P.noTab ? null : man ? manTab(P, man) : L.fitLSMR(f.fit, P, preF).tab;
    r.push([L.evalTabR(f.same, P, L.prepR(f.same, P), tab), L.evalTabR(f.other, P, L.prepR(f.other, P), tab)]);
  }
  const av = (i, k) => (r[0][i][k] + r[1][i][k]) / 2 * 100;
  console.log((label ?? JSON.stringify(ch)).padEnd(34), `같은때 ${f2(r[0][0])} ${f2(r[1][0])} 평균 ${av(0, 'mean').toFixed(2)}/${av(0, 'cvar5').toFixed(2)}`, `| 다른때 ${f2(r[0][1])} ${f2(r[1][1])} 평균 ${av(1, 'mean').toFixed(2)}/${av(1, 'cvar5').toFixed(2)}`);
}
