// r26 — train 안에서 「때로 나눈 맞춤 시험」: 앞쪽 날로 표를 만들어 뒤쪽 날에서 재고, 거꾸로도 잼(사이 40날은 뺌)
//   표가 지난 때를 외웠는지(칸이 너무 많은지) 보는 데 씀 · test 는 안 봄
//   쓰는 법: node work/r26-cv.mjs @work/r26-cv-xx.json  (json = {base:{P}, list:[{바꿀 것}], gap:40})
import * as L from './r26-lib.mjs'; import {dateOrder} from './r26-dates.mjs';
import fs from 'node:fs';
let a = process.argv[2]; if (a.startsWith('@')) a = fs.readFileSync(a.slice(1), 'utf8');
const cfg = JSON.parse(a), gap = cfg.gap ?? 40;
const S = L.loadSet([[1048576, 100000], [3145728, 100000], [4194304, 100000], [2097152, 60000]]), {date, nDates} = dateOrder(S), T = 320;
const sub = keep => { const idx = []; for (let p = 0; p < S.N; p++) if (keep(date[p])) idx.push(p); const n = idx.length, V = new Float32Array(n * T), SG = new Float32Array(n), NN = new Uint8Array(n), MK = new Float32Array(n * 40);
  idx.forEach((p, i) => { V.set(S.V.subarray(p * T, p * T + T), i * T); SG[i] = S.SG[p]; NN[i] = S.NN[p]; MK.set(S.MK.subarray(p * 40, p * 40 + 40), i * 40); }); return {N: n, V, SG, NN, MK}; };
const h = Math.floor(nDates / 2);
const folds = [{name: '앞→뒤', fit: sub(d => d < h), ev: sub(d => d >= h + gap)}, {name: '뒤→앞', fit: sub(d => d >= h), ev: sub(d => d < h - gap)}];
console.log('dates', nDates, 'folds', folds.map(f => `${f.name} fit ${f.fit.N} ev ${f.ev.N}`).join(' | '));
for (const ch0 of cfg.list) {
  const {label, ...ch} = ch0; const P = {th: 0, minP: 300, jm: 0, inner: 3, rw: 0, ...cfg.base, ...ch}; if (P.rc == null) P.rc = P.stop;
  const out = [];
  for (const f of folds) {
    const preF = L.prepR(f.fit, P), preE = L.prepR(f.ev, P);
    const tab = P.noTab ? null : L.fitLSMR(f.fit, P, preF).tab, m = L.evalTabR(f.ev, P, preE, tab);
    out.push(m);
  }
  const avg = k => (out[0][k] + out[1][k]) / 2;
  console.log((label ?? JSON.stringify(ch)).padEnd(40), out.map((m, i) => `${folds[i].name} ${(m.mean * 100).toFixed(2)}/${(m.cvar5 * 100).toFixed(2)}`).join('  '), `| 평균 ${(avg('mean') * 100).toFixed(2)} / ${(avg('cvar5') * 100).toFixed(2)}`);
}
