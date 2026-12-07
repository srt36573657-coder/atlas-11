// r26 — 때로 나눈 맞춤 시험 4: train 날을 넷으로 나눠, 하나를 빼고(앞뒤 40날 띄움) 나머지로 표를 만들어 뺀 쪽에서 잰다
//   쓰는 법: node work/r26-cv4.mjs @work/r26-cv-xx.json
import * as L from './r26-lib.mjs'; import {dateOrder} from './r26-dates.mjs';
import fs from 'node:fs';
let a = process.argv[2]; if (a.startsWith('@')) a = fs.readFileSync(a.slice(1), 'utf8');
const cfg = JSON.parse(a), gap = cfg.gap ?? 40, KF = cfg.k ?? 4;
const S = L.loadSet([[1048576, 100000], [3145728, 100000], [4194304, 100000], [2097152, 60000]]), {date, nDates} = dateOrder(S), T = 320, NF = 300000;
const sub = keep => { const idx = []; for (let p = 0; p < S.N; p++) if (keep(p, date[p])) idx.push(p); const n = idx.length, V = new Float32Array(n * T), SG = new Float32Array(n), NN = new Uint8Array(n), MK = new Float32Array(n * 40);
  const D = new Int32Array(n); idx.forEach((p, i) => { V.set(S.V.subarray(p * T, p * T + T), i * T); SG[i] = S.SG[p]; NN[i] = S.NN[p]; MK.set(S.MK.subarray(p * 40, p * 40 + 40), i * 40); D[i] = date[p]; }); return {N: n, V, SG, NN, MK, D, nD: nDates}; };
const cut = i => Math.round(i * nDates / KF), f2 = m => `${(m.mean * 100).toFixed(2)}/${(m.cvar5 * 100).toFixed(2)}`;
const folds = []; for (let i = 0; i < KF; i++) { const lo = cut(i), hi = cut(i + 1); folds.push({lo, hi, fit: null, ev: null}); }
for (const ch0 of cfg.list) {
  const {label, ...ch} = ch0; const P = {th: 0, minP: 300, jm: 0, inner: 3, rw: 0, ...cfg.base, ...ch}; if (P.rc == null) P.rc = P.stop;
  const rs = []; let sm = 0, sc = 0, nn = 0;
  for (const f of folds) {
    const fit = sub((p, d) => p < NF && (d < f.lo - gap || d >= f.hi + gap)), ev = sub((p, d) => d >= f.lo && d < f.hi);
    const tab = P.noTab ? null : P.cons ? L.fitCons(fit, P, P.cons).tab : L.fitLSMR(fit, P, L.prepR(fit, P)).tab, m = L.evalTabR(ev, P, L.prepR(ev, P), tab);
    rs.push(m); sm += m.mean * ev.N; sc += m.cvar5 * ev.N; nn += ev.N;
  }
  console.log((label ?? JSON.stringify(ch)).padEnd(30), rs.map((m, i) => `${i + 1}쪽 ${f2(m)}`).join('  '), `| 고른 ${(sm / nn * 100).toFixed(2)}/${(sc / nn * 100).toFixed(2)}`);
}
