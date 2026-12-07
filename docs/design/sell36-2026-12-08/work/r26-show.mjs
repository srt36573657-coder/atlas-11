// r26 — 표 들여다보기: 며칠째 칸마다 (번 몫 줄 × 고점에서 내려온 몫 칸) 값(프로)과 길 수
//   쓰는 법: node work/r26-show.mjs '<json {P, iters, fit}>'
import * as L from './r26-lib.mjs';
import fs from 'node:fs';
let a = process.argv[2]; if (a.startsWith('@')) a = fs.readFileSync(a.slice(1), 'utf8');
const cfg = JSON.parse(a), P = {th: 0, minP: 200, jm: 0, ...cfg.P};
const S = L.loadSet(...(cfg.fit ?? [1048576, 100000])), pre = L.prep(S, P);
let tab = null, f = null; for (let it = 0; it < (cfg.iters ?? 1); it++) { f = L.fitOnce(S, P, pre, tab); tab = f.tab; }
const G = P.gE.length + 1, K = P.kE.length + 1, J = P.jm === 0 ? 1 : P.jm === 1 ? 2 : 3, SS = P.sE ? P.sE.length + 1 : 1;
const gl = i => (i === 0 ? '<' + P.gE[0] : i === G - 1 ? '>=' + P.gE[G - 2] : P.gE[i - 1] + '~'), kl = i => (i === 0 ? '0~' + P.kE[0] : i === K - 1 ? '<' + P.kE[K - 2] : P.kE[i - 1] + '~');
for (let di = 0; di < P.dE.length; di++) for (let ji = 0; ji < J; ji++) for (let si = 0; si < SS; si++) {
  console.log(`\n== 날 <=${P.dE[di]}${J > 1 ? ' 때' + ji : ''}${SS > 1 ? ' 흔들림' + si : ''}   (값% / 길수)`);
  console.log('g\\dd'.padEnd(9) + Array.from({length: K}, (_, k) => kl(k).padStart(14)).join(''));
  for (let gi = 0; gi < G; gi++) {
    let row = gl(gi).padEnd(9);
    for (let ki = 0; ki < K; ki++) { const c = (((di * G + gi) * K + ki) * J + ji) * SS + si, x = f.tab[c]; row += (Number.isFinite(x) ? (x * 100).toFixed(2) : '  .  ').padStart(8) + ('/' + f.pc[c]).padStart(6); }
    console.log(row);
  }
}
