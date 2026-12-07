// r26 — 여러 설정을 한 번에(받아 적은 길만 · 엔진 안 부름): 길을 한 번 읽고 설정마다 표 만들기 → 셈
//   쓰는 법: node work/r26-scan.mjs @work/r26-scan-xx.json   (json = {base:{P..}, iters, fit, hold, list:[{P 바꿀 것}, ...]})
import * as L from './r26-lib.mjs';
import fs from 'node:fs';
let a = process.argv[2]; if (a.startsWith('@')) a = fs.readFileSync(a.slice(1), 'utf8');
const cfg = JSON.parse(a);
const fitS = L.loadSet(...(cfg.fit ?? [1048576, 100000])), holdS = L.loadSet(...(cfg.hold ?? [2097152, 60000]));
for (const ch of cfg.list) {
  const P = {th: 0, minP: 200, jm: 0, ...cfg.base, ...ch};
  const preF = L.prep(fitS, P), preH = L.prep(holdS, P);
  const tag = JSON.stringify(ch);
  if (P.lsm) { const fr = P.lsm === 2 ? L.fitLSMx(fitS, P, preF) : L.fitLSM(fitS, P, preF), tab = fr.tab; if (fr.inSample != null) console.log('inSample F mean', (fr.inSample * 100).toFixed(3)); const mf = L.evalTab(fitS, P, preF, tab), mh = L.evalTab(holdS, P, preH, tab); let neg = 0, unk = 0; for (const x of tab) { if (!Number.isFinite(x)) unk++; else if (x < P.th) neg++; } console.log(tag, 'LSM 칸', tab.length, '파는칸', neg, '모름', unk, '| fit', L.fmt(mf), '| hold', L.fmt(mh)); continue; }
  if (!cfg.iters) { const mh = L.evalTab(holdS, P, preH, null), mf = L.evalTab(fitS, P, preF, null); console.log(tag, '| fit', L.fmt(mf), '| hold', L.fmt(mh)); continue; }
  let tab = null, best = null;
  for (let it = 0; it < cfg.iters; it++) {
    tab = L.fitOnce(fitS, P, preF, tab).tab;
    const mf = L.evalTab(fitS, P, preF, tab), mh = L.evalTab(holdS, P, preH, tab);
    console.log(tag, 'it' + it, '| fit', L.fmt(mf), '| hold', L.fmt(mh));
  }
}
