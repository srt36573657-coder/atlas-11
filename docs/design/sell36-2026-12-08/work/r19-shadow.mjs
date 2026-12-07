// r19 그림자 장부 — 한 번 굴릴 때 여러 꼴을 같은 길 위에서 함께 잰다(엔진은 그대로 · 엔진에는 「안 판다」만 알리고 꼴마다 따로 장부를 적음)
//   엔진의 셈(판 값 · 몫 · 날 · 40장날 장 끝 강제 팔기 · 사고파는 값 0.25프로 · 통계)과 똑같이 셈 — 처음에 b2·멈춤선 7프로로 엔진 값과 맞는지 확인함
//   쓰는 법(모듈): import {shadow} from './r19-shadow.mjs'; shadow([{name, p}], {n, split, seed})
//   쓰는 법(줄): node work/r19-shadow.mjs '<variants json>' [ref=0] [n=50000] [split=train] [tag] [cal target(선택, 예 -0.104)]
import {load, run} from '../engine.mjs';
import {mk} from './r19-lab.mjs';
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const COST = 0.0025;
const pct = (a, q) => a[Math.min(a.length - 1, Math.max(0, Math.floor(q * (a.length - 1))))];
export function stats(rs, ds, ws) {   // engine.mjs 의 stats 와 같은 셈
  const n = rs.length; let s = 0, q = 0, win = 0, sd = 0; for (let i = 0; i < n; i++) { s += rs[i]; q += rs[i] * rs[i]; if (rs[i] > 0) win++; sd += ds[i]; }
  const so = Float64Array.from(rs).sort(), k5 = Math.max(1, Math.floor(n * 0.05)); let cv = 0; for (let i = 0; i < k5; i++) cv += so[i];
  const mean = s / n, r6 = x => Math.round(x * 1e6) / 1e6;
  return {n, mean: r6(mean), med: r6(pct(so, 0.5)), sd: r6(Math.sqrt(Math.max(0, q / n - mean * mean))), win: r6(win / n), days: Math.round(sd / n * 1000) / 1000, perDay: r6(s / sd),
    p5: r6(pct(so, 0.05)), cvar5: r6(cv / k5), p95: r6(pct(so, 0.95)), min: r6(so[0]), max: r6(so[n - 1]), why: Object.fromEntries([...ws.entries()].sort((a, b) => b[1] - a[1]))};
}
export function shadow(vs, {n = 50000, split = 'train', seed = 20261208} = {}) {
  load();
  const K = vs.length, rules = vs.map(v => mk(v.p, v.name));
  const R = vs.map(() => new Float64Array(n)), Dd = vs.map(() => new Float64Array(n)), W = vs.map(() => new Map());
  let i = -1, books = null, cref = null;
  const fin = () => {
    if (!books) return;
    const last = cref.closes[cref.closes.length - 1], Hd = cref.closes.length - 1;
    for (let k = 0; k < K; k++) { const b = books[k]; let got = b.got, days = b.days, why = b.why;
      if (b.held > 1e-9) { got += b.held * last; days += b.held * Hd; why = why ?? 'H'; }
      R[k][i] = got / cref.buy - 1 - COST; Dd[k][i] = days; const w = why ?? 'H'; W[k].set(w, (W[k].get(w) ?? 0) + 1); }
  };
  const wrap = {meta: {id: 'r19shadow'},
    init(c) { fin(); i++; cref = c; books = rules.map(r => { const st = {}; c.st = st; r.init(c); return {st, got: 0, days: 0, held: 1, why: null}; }); },
    see(c, o) { for (let k = 0; k < K; k++) { const b = books[k]; if (b.held <= 1e-9) continue; c.st = b.st; const s = rules[k].see(c, o);
      if (s) { const f = Math.min(b.held, s.frac > 0 ? s.frac : 1); b.got += f * o.v; b.days += f * o.d; b.held -= f; b.why = s.why ?? b.why; } } return null; }};
  run({rule: wrap, n, seed, split}); fin();
  return vs.map((v, k) => ({v, x: stats(R[k], Dd[k], W[k]), R: R[k], D: Dd[k]}));
}
const P = x => (x * 100).toFixed(2);
export function show(out, refI = 0, tag = '', n = 50000, split = 'train') {
  const ref = refI >= 0 ? out[refI].R : null; const lines = [];
  for (const {v, x, R} of out) {
    let dm = '';
    if (ref && R !== ref) { let s = 0, q = 0; for (let k = 0; k < R.length; k++) { const e = R[k] - ref[k]; s += e; q += e * e; } const mu = s / R.length, se = Math.sqrt(Math.max(0, q / R.length - mu * mu) / R.length); dm = P(mu) + '±' + P(se); }
    const line = `${v.name.padEnd(36)} mean ${P(x.mean).padStart(6)} med ${P(x.med).padStart(6)} win ${P(x.win)} days ${x.days.toFixed(2).padStart(5)} perDay ${P(x.perDay)} p5 ${P(x.p5)} cvar5 ${P(x.cvar5)} ${x.cvar5 >= -0.105 ? 'OK' : 'XX'} d ${dm || 'ref'} ${JSON.stringify(x.why)}`;
    console.log(line); lines.push(line);
    fs.appendFileSync(path.join(HERE, 'r19-log.jsonl'), JSON.stringify({tag, name: v.name, p: v.p, n, split, seed: 20261208, mean: x.mean, med: x.med, win: x.win, days: x.days, perDay: x.perDay, p5: x.p5, cvar5: x.cvar5, why: x.why, dm}) + '\n');
  }
  return lines;
}
// 같은 위험 견줌: 꼴마다 L 여러 값을 함께 굴려 cvar5 = 목표 가 되는 곳의 mean 을 줄 사이(직선)로 읽는다
export function calRead(out, groups, target) {
  const res = [];
  for (const g of groups) {
    const pts = g.idx.map(k => ({L: out[k].v.p[g.key ?? 'L'], cv: out[k].x.cvar5, m: out[k].x.mean, d: out[k].x.days})).sort((a, b) => a.L - b.L);
    let r = null;
    for (let t = 0; t + 1 < pts.length; t++) { const a = pts[t], b = pts[t + 1]; if ((a.cv - target) * (b.cv - target) <= 0 && a.cv !== b.cv) { const f = (target - a.cv) / (b.cv - a.cv); r = {L: a.L + f * (b.L - a.L), m: a.m + f * (b.m - a.m), d: a.d + f * (b.d - a.d)}; break; } }
    const ok = pts.filter(p => p.cv >= target).sort((a, b) => b.m - a.m)[0];
    res.push({name: g.name, at: r, bestOK: ok, pts});
    console.log(`${g.name.padEnd(36)} 목표 ${P(target)} 에서: ${r ? `L≈${(r.L * 100).toFixed(2)}% mean≈${P(r.m)} days≈${r.d.toFixed(1)}` : '못 닿음'} · 잣대 안 가장 좋은 점 ${ok ? `L ${(ok.L * 100).toFixed(2)} mean ${P(ok.m)} cvar ${P(ok.cv)}` : '-'}`);
  }
  return res;
}
const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const [vj, refI = '0', n = '50000', split = 'train', tag = ''] = process.argv.slice(2);
  const vs = JSON.parse(vj.startsWith('@') ? fs.readFileSync(vj.slice(1), 'utf8') : vj);
  const t0 = Date.now(); const out = shadow(vs, {n: +n, split}); show(out, +refI, tag, +n, split); console.log('ms', Date.now() - t0);
}
