// r26 — 표 칸마다 값과 흔들림(표준오차) 보기: 지금 법(손절만 또는 tabFile 의 표)으로 「칸에 처음 들어온 때」 더 들고 가면 얻는 몫
//   쓰는 법: node work/r26-se.mjs '<json {P, fit, all?}>'
import * as L from './r26-lib.mjs';
import fs from 'node:fs';
let a = process.argv[2]; if (a.startsWith('@')) a = fs.readFileSync(a.slice(1), 'utf8');
const cfg = JSON.parse(a), P = {th: 0, minP: 200, jm: 0, ...cfg.P};
const S = L.loadSet(...(cfg.fit ?? [1048576, 100000])), pre = L.prep(S, P), {N, V} = S, {cell, stopF} = pre, T = 320, C = L.nCells(P);
const tab0 = cfg.tabFile ? Float64Array.from(JSON.parse(fs.readFileSync(cfg.tabFile, 'utf8')).tab, x => (x == null ? NaN : x)) : null;
const s1 = new Float64Array(C), s2 = new Float64Array(C), n = new Float64Array(C), last = new Int32Array(C).fill(-1), sell = new Uint8Array(T), nU = new Float64Array(T);
for (let p = 0; p < N; p++) {
  const b = p * T; let tau = T - 1;
  for (let t = 0; t < T - 1; t++) { const x = tab0 ? tab0[cell[b + t]] : NaN; const s = stopF[b + t] || x < P.th ? 1 : 0; sell[t] = s; if (s && tau === T - 1) tau = t; }
  let uN = V[b + T - 1]; for (let t = T - 2; t >= 0; t--) { nU[t] = uN; if (sell[t]) uN = V[b + t]; }
  const lim = cfg.all ? T - 2 : Math.min(tau, T - 2);
  for (let t = 0; t <= lim; t++) { if (stopF[b + t]) continue; const k = cell[b + t]; if (last[k] === p) continue; last[k] = p; const x = nU[t] - V[b + t]; s1[k] += x; s2[k] += x * x; n[k]++; }
}
const G = P.gE.length + 1, K = P.kE.length + 1, J = [1, 2, 3, 8][P.jm], SS = P.sE ? P.sE.length + 1 : 1;
const gl = i => (i === 0 ? '<' + P.gE[0] : i === G - 1 ? '>=' + P.gE[G - 2] : P.gE[i - 1] + '~'), kl = i => (i === 0 ? '0~' + P.kE[0] : i === K - 1 ? '<' + P.kE[K - 2] : P.kE[i - 1] + '~');
for (let di = 0; di < P.dE.length; di++) for (let ji = 0; ji < J; ji++) for (let si = 0; si < SS; si++) {
  console.log(`\n== 날 <=${P.dE[di]}${J > 1 ? ' 때' + ji : ''}${SS > 1 ? ' 흔들림' + si : ''}   (값% · t값 / 길수)`);
  console.log('g\\dd'.padEnd(9) + Array.from({length: K}, (_, k) => kl(k).padStart(20)).join(''));
  for (let gi = 0; gi < G; gi++) {
    let row = gl(gi).padEnd(9);
    for (let ki = 0; ki < K; ki++) {
      const c = (((di * G + gi) * K + ki) * J + ji) * SS + si, m = s1[c] / n[c], sd = Math.sqrt(Math.max(0, s2[c] / n[c] - m * m)), tv = m / (sd / Math.sqrt(n[c]));
      row += n[c] >= 100 ? ((m * 100).toFixed(2) + ' ' + tv.toFixed(1)).padStart(13) + ('/' + n[c]).padStart(7) : '.'.padStart(13) + ('/' + n[c]).padStart(7);
    }
    console.log(row);
  }
}
