// r26 — 비탈 손절 + 날 칸 거꾸로 귀납 표: 여러 설정을 한 번에(받아 적은 train 길만 · 엔진 안 부름)
//   쓰는 법: node work/r26-scanr.mjs @work/r26-sr-xx.json   (json = {base:{P..}, fit, hold, list:[{P 바꿀 것, emit?:'s07'}], noTab?:true})
//   emit 이 있으면 work/r26-<emit>.mjs 규칙 파일을 쓰고, 따로 둔 길에서 그 파일을 엔진처럼 굴려 같은지 본다
import * as L from './r26-lib.mjs';
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath, pathToFileURL} from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
let a = process.argv[2]; if (a.startsWith('@')) a = fs.readFileSync(a.slice(1), 'utf8');
const cfg = JSON.parse(a);
const ld = x => (Array.isArray(x[0]) ? L.loadSet(x) : L.loadSet(...x));
const fitS = ld(cfg.fit ?? [1048576, 100000]), holdS = ld(cfg.hold ?? [2097152, 60000]);
for (const ch0 of cfg.list) {
  const {emit, name, idea, note, ...ch} = ch0;
  const P = {th: 0, minP: 300, jm: 0, inner: 3, rw: 0, ...cfg.base, ...ch}; if (P.rc == null) P.rc = P.stop;
  const preF = L.prepR(fitS, P), preH = L.prepR(holdS, P), tag = JSON.stringify(ch);
  if (cfg.noTab || P.noTab) { console.log(tag, '손절만 | fit', L.fmt(L.evalTabR(fitS, P, preF, null)), '| hold', L.fmt(L.evalTabR(holdS, P, preH, null))); continue; }
  const fr = L.fitLSMR(fitS, P, preF), tab = fr.tab;
  let neg = 0, unk = 0; for (const x of tab) { if (!Number.isFinite(x)) unk++; else if (x < P.th) neg++; }
  const mf = L.evalTabR(fitS, P, preF, tab), mh = L.evalTabR(holdS, P, preH, tab);
  console.log(tag, '칸', tab.length, '파는칸', neg, '모름', unk, '| fit', L.fmt(mf), '| hold', L.fmt(mh));
  if (emit) {
    const meta = {id: 'r26', name: name ?? '남은 기대값 표', idea: idea ?? '칸마다 더 들고 갈 때 기대 오름을 적어 두고, 0 아래 칸에 닿으면 판다', params: P};
    const out = path.join(HERE, `r26-${emit}.mjs`); fs.writeFileSync(out, L.ruleSourceR(P, tab, meta, note ?? ''));
    fs.writeFileSync(path.join(HERE, `r26-${emit}.tab.json`), JSON.stringify({P, tab: Array.from(tab, x => (Number.isFinite(x) ? x : null)), fit: mf, hold: mh}));
    const rule = await import(pathToFileURL(out).href + '?t=' + Date.now()); const mr = L.evalRule(holdS, rule);
    console.log('  emit', path.basename(out), (fs.statSync(out).size / 1024).toFixed(1) + 'KB', '| 규칙 파일로 hold', L.fmt(mr));
  }
}
