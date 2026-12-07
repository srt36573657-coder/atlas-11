// r26 — 굳힌 표(tab.json) 들여다보기: node work/r26-view.mjs work/r26-s09.tab.json [날들 쉼표] [흔들림 칸들 쉼표]
import fs from 'node:fs';
const [f, ds = '1,2,3,5,10,20,30,39', ss] = process.argv.slice(2);
const {P, tab} = JSON.parse(fs.readFileSync(f, 'utf8'));
const G = P.gE.length + 1, K = P.kE.length + 1, J = [1, 2, 3, 8][P.jm], S = P.sE ? P.sE.length + 1 : 1;
const gl = i => (i === 0 ? '<' + P.gE[0] : i === G - 1 ? '>=' + P.gE[G - 2] : P.gE[i - 1] + '~'), kl = i => (i === 0 ? '0~' + P.kE[0] : i === K - 1 ? '<' + P.kE[K - 2] : P.kE[i - 1] + '~');
const sl = i => (!P.sE ? '' : i === 0 ? 'σ<' + P.sE[0] : i === S - 1 ? 'σ>=' + P.sE[S - 2] : 'σ' + P.sE[i - 1] + '~');
const sList = ss ? ss.split(',').map(Number) : Array.from({length: S}, (_, i) => i);
for (const d of ds.split(',').map(Number)) {
  let di = 0; while (di < P.dE.length - 1 && d > P.dE[di]) di++;
  for (let ji = 0; ji < J; ji++) {
    console.log(`\n== ${d}일째(칸 ${di})${J > 1 ? ' 때' + ji : ''}  값% (행 = 번 몫 · 열 = 흔들림별 [내려온 몫 칸들])`);
    console.log(''.padEnd(9) + sList.map(si => sl(si).padEnd(K * 7 + 2)).join(''));
    for (let gi = 0; gi < G; gi++) {
      let row = gl(gi).padEnd(9);
      for (const si of sList) { for (let ki = 0; ki < K; ki++) { const x = tab[(((di * G + gi) * K + ki) * J + ji) * S + si]; row += (x == null ? '.' : (x * 100).toFixed(1)).padStart(7); } row += '  '; }
      console.log(row);
    }
  }
}
console.log('\n내려온 몫 칸:', Array.from({length: K}, (_, k) => kl(k)).join(' | '));
