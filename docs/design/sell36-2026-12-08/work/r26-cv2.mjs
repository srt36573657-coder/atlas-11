// r26 — 때로 나눈 맞춤 시험 2: 표를 「앞쪽 날의 만들 길」로 만들고 → ① 같은 날의 따로 둔 길(같은 때) ② 뒤쪽 날의 길(다른 때)에서 잰다 · 거꾸로도
//   쓰는 법: node work/r26-cv2.mjs @work/r26-cv-xx.json
import * as L from './r26-lib.mjs'; import {dateOrder} from './r26-dates.mjs';
import fs from 'node:fs';
let a = process.argv[2]; if (a.startsWith('@')) a = fs.readFileSync(a.slice(1), 'utf8');
const cfg = JSON.parse(a), gap = cfg.gap ?? 40;
const S = L.loadSet([[1048576, 100000], [3145728, 100000], [4194304, 100000], [2097152, 60000]]), {date, nDates} = dateOrder(S), T = 320, NF = 300000;
const sub = keep => { const idx = []; for (let p = 0; p < S.N; p++) if (keep(p, date[p])) idx.push(p); const n = idx.length, V = new Float32Array(n * T), SG = new Float32Array(n), NN = new Uint8Array(n), MK = new Float32Array(n * 40);
  idx.forEach((p, i) => { V.set(S.V.subarray(p * T, p * T + T), i * T); SG[i] = S.SG[p]; NN[i] = S.NN[p]; MK.set(S.MK.subarray(p * 40, p * 40 + 40), i * 40); }); return {N: n, V, SG, NN, MK}; };
const h = Math.floor(nDates / 2);
const folds = [
  {name: '앞', fit: sub((p, d) => p < NF && d < h), same: sub((p, d) => p >= NF && d < h), other: sub((p, d) => d >= h + gap)},
  {name: '뒤', fit: sub((p, d) => p < NF && d >= h), same: sub((p, d) => p >= NF && d >= h), other: sub((p, d) => d < h - gap)},
];
console.log('dates', nDates, folds.map(f => `${f.name}: fit ${f.fit.N} same ${f.same.N} other ${f.other.N}`).join(' | '));
const f2 = m => `${(m.mean * 100).toFixed(2)}/${(m.cvar5 * 100).toFixed(2)}`;
for (const ch0 of cfg.list) {
  const {label, ...ch} = ch0; const P = {th: 0, minP: 300, jm: 0, inner: 3, rw: 0, ...cfg.base, ...ch}; if (P.rc == null) P.rc = P.stop;
  const r = [];
  for (const f of folds) {
    const preF = L.prepR(f.fit, P), tab = P.noTab ? null : L.fitLSMR(f.fit, P, preF).tab;
    const ms = L.evalTabR(f.same, P, L.prepR(f.same, P), tab), mo = L.evalTabR(f.other, P, L.prepR(f.other, P), tab);
    r.push([ms, mo]);
  }
  const av = (i, k) => (r[0][i][k] + r[1][i][k]) / 2 * 100;
  console.log((label ?? JSON.stringify(ch)).padEnd(34), `같은때 앞 ${f2(r[0][0])} 뒤 ${f2(r[1][0])} 평균 ${av(0, 'mean').toFixed(2)}/${av(0, 'cvar5').toFixed(2)}`, `| 다른때 앞→뒤 ${f2(r[0][1])} 뒤→앞 ${f2(r[1][1])} 평균 ${av(1, 'mean').toFixed(2)}/${av(1, 'cvar5').toFixed(2)}`);
}
