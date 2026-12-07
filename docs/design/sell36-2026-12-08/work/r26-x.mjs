// r26 — 한 번 해 보기: 표 만들기(fit 길) → 법 셈(fit 길 · 따로 둔 길) → (원하면) 규칙 파일 굳히기
//   쓰는 법: node work/r26-x.mjs '<json 설정>'   또는  node work/r26-x.mjs @work/r26-cfg-xx.json
//   설정: {P, iters, fit:[seed,n], hold:[seed,n], pick:'best'|번호, emit:'s05', name, idea, note, check:true}
import * as L from './r26-lib.mjs';
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath, pathToFileURL} from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
let a = process.argv[2]; if (a.startsWith('@')) a = fs.readFileSync(a.slice(1), 'utf8');
const cfg = JSON.parse(a), P = {th: 0, minP: 200, jm: 0, ...cfg.P};
const fitS = L.loadSet(...(cfg.fit ?? [1048576, 100000])), holdS = L.loadSet(...(cfg.hold ?? [2097152, 60000]));
const preF = L.prep(fitS, P), preH = L.prep(holdS, P);
console.log('cells', L.nCells(P), 'P', JSON.stringify(P));
const m0f = L.evalTab(fitS, P, preF, null), m0h = L.evalTab(holdS, P, preH, null);
console.log('it- (손절만)  fit', L.fmt(m0f)); console.log('             hold', L.fmt(m0h));
const iters = cfg.iters ?? 3, res = [];
let tab = cfg.tab0 ? Float64Array.from(cfg.tab0) : null;
for (let it = 0; it < iters; it++) {
  const f = L.fitOnce(fitS, P, preF, tab); tab = f.tab;
  const mf = L.evalTab(fitS, P, preF, tab), mh = L.evalTab(holdS, P, preH, tab);
  let unk = 0, neg = 0; for (const x of tab) { if (!Number.isFinite(x)) unk++; else if (x < P.th) neg++; }
  res.push({it, tab, mf, mh});
  console.log(`it${it} 칸 ${tab.length} 모름 ${unk} 파는칸 ${neg} fit`, L.fmt(mf)); console.log('             hold', L.fmt(mh));
}
if (cfg.emit) {
  let pick = cfg.pick ?? 'best';
  if (pick === 'best') { const ok = res.filter(r => r.mh.cvar5 >= -0.105); pick = (ok.length ? ok : res).reduce((x, y) => (y.mh.mean > x.mh.mean ? y : x)).it; }
  const r = res[pick], meta = {id: 'r26', name: cfg.name ?? '남은 기대값 표', idea: cfg.idea ?? '칸마다 더 들고 갈 때 기대 오름을 적어 두고, 0 아래 칸에 닿으면 판다', params: {...P, iter: pick}};
  const out = path.join(HERE, `r26-${cfg.emit}.mjs`); fs.writeFileSync(out, L.ruleSource(P, r.tab, meta, cfg.note ?? ''));
  fs.writeFileSync(path.join(HERE, `r26-${cfg.emit}.tab.json`), JSON.stringify({P, it: pick, tab: Array.from(r.tab, x => (Number.isFinite(x) ? x : null))}));
  console.log('emit', out, 'it', pick);
  if (cfg.check !== false) { const rule = await import(pathToFileURL(out).href + '?t=' + Date.now()); const mr = L.evalRule(holdS, rule); console.log('check rule on hold', L.fmt(mr)); }
}
