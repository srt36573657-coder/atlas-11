// r26 — 단 하나 만들기: 표를 train 길(씨앗 1048576 · 10만)로 만들고 → 규칙 파일 work/r26-<emit>.mjs 로 굳힘
//   쓰는 법: node work/r26-step.mjs @work/r26-cfg-<emit>.json
//   설정: {emit, method: 'none'|'pi'|'lsm'|'lsmx'|'lsmr', iters, P:{...}, name, idea, note, smooth?}
//   (단의 진짜 잼은 따로: node run.mjs work/r26-<emit>.mjs 50000 train)
import * as L from './r26-lib.mjs';
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath, pathToFileURL} from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
let a = process.argv[2]; if (a.startsWith('@')) a = fs.readFileSync(a.slice(1), 'utf8');
const cfg = JSON.parse(a), method = cfg.method ?? 'lsmr';
const P = {th: 0, minP: 300, jm: 0, inner: 3, rw: 0, ...cfg.P}; if (P.rc == null) P.rc = P.stop; if (P.stop == null) P.stop = P.rc;
const ld = x => (Array.isArray(x[0]) ? L.loadSet(x) : L.loadSet(...x));
const fitS = ld(cfg.fit ?? [1048576, 100000]), holdS = ld(cfg.hold ?? [2097152, 60000]);
let tab, mf, mh;
if (method === 'lsmr' || method === 'none' || method === 'cons') {
  if (method === 'cons') { const {dateOrder} = await import('./r26-dates.mjs'); const r = dateOrder(fitS); fitS.D = r.date; fitS.nD = r.nDates; }
  const preF = L.prepR(fitS, P), preH = L.prepR(holdS, P);
  tab = method === 'none' ? new Float64Array(L.nCells(P)).fill(NaN) : method === 'cons' ? L.fitCons(fitS, P, cfg.parts ?? 2).tab : L.fitLSMR(fitS, P, preF).tab;
  if (cfg.post) tab = post(tab, cfg.post);
  mf = L.evalTabR(fitS, P, preF, tab); mh = L.evalTabR(holdS, P, preH, tab);
} else {
  const preF = L.prep(fitS, P), preH = L.prep(holdS, P);
  if (method === 'pi') { tab = null; for (let i = 0; i < (cfg.iters ?? 1); i++) tab = L.fitOnce(fitS, P, preF, tab).tab; }
  else if (method === 'lsm') tab = L.fitLSM(fitS, P, preF).tab;
  else if (method === 'lsmx') tab = L.fitLSMx(fitS, P, preF).tab;
  if (cfg.post) tab = post(tab, cfg.post);
  mf = L.evalTab(fitS, P, preF, tab); mh = L.evalTab(holdS, P, preH, tab);
}
let neg = 0, unk = 0; for (const x of tab) { if (!Number.isFinite(x)) unk++; else if (x < P.th) neg++; }
console.log(cfg.emit, method, '칸', tab.length, '파는칸', neg, '모름', unk);
console.log('  fit ', L.fmt(mf)); console.log('  hold', L.fmt(mh));
const meta = {id: 'r26', name: cfg.name ?? '남은 기대값 표', idea: cfg.idea ?? '칸마다 더 들고 갈 때 기대 오름을 적어 두고, 0 아래 칸에 닿으면 판다', params: {...P, method}};
const out = path.join(HERE, `r26-${cfg.emit}.mjs`); fs.writeFileSync(out, L.ruleSourceR(P, tab, meta, cfg.note ?? ''));
fs.writeFileSync(path.join(HERE, `r26-${cfg.emit}.tab.json`), JSON.stringify({P, method, tab: Array.from(tab, x => (Number.isFinite(x) ? x : null)), fit: mf, hold: mh}));
const rule = await import(pathToFileURL(out).href + '?t=' + Date.now()); const mr = L.evalRule(holdS, rule);
console.log('  rule', L.fmt(mr), (fs.statSync(out).size / 1024).toFixed(1) + 'KB');

// 표 다듬기(뒤처리) — {fill:'dd'|'day'} 모르는 칸을 이웃 칸 평균으로 · {shrink:n0} 길 수가 적은 칸을 0(들고 감) 쪽으로 · {dayAvg:k} 앞뒤 k 날 고르기
function post(tab, o) {
  const G = P.gE.length + 1, K = P.kE.length + 1, J = [1, 2, 3, 8][P.jm], S = P.sE ? P.sE.length + 1 : 1, D = P.dE.length, per = G * K * J * S, t2 = Float64Array.from(tab);
  if (o.dayAvg) for (let di = 0; di < D; di++) for (let r = 0; r < per; r++) { let s = 0, n = 0; for (let e = Math.max(0, di - o.dayAvg); e <= Math.min(D - 1, di + o.dayAvg); e++) { const x = tab[e * per + r]; if (Number.isFinite(x)) { s += x; n++; } } t2[di * per + r] = Number.isFinite(tab[di * per + r]) && n ? s / n : tab[di * per + r]; }
  return t2;
}
