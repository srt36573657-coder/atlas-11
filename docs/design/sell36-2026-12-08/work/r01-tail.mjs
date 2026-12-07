// r01 꼬리 뜯어보기 — 파는 법을 겉에서 감싸 「판 때(j) · 며칠째 · 판 값 ÷ 산 값 · σ」만 적는다(파는 법이 본 값만 · 자료 파일 · 엔진 속은 안 봄)
//   쓰는 법: node work/r01-tail.mjs '<lab 값 JSON 하나>' [n=50000] [split=train]
import {load, run} from '../engine.mjs';
import {mk} from './r01-lab.mjs';
const [js, n = '50000', split = 'train'] = process.argv.slice(2);
const base = mk(JSON.parse(js)); const recs = []; let cur = null;
const rule = {meta: base.meta,
  init(c) { cur = {sig: c.sig, buy: c.buy, got: 0, held: 1, exits: []}; recs.push(cur); base.init(c); },
  see(c, o) {
    const s = base.see(c, o);
    if (s) { const f = Math.min(cur.held, s.frac > 0 ? s.frac : 1); cur.got += f * o.v; cur.held -= f; cur.exits.push({j: o.j, d: o.d, x: o.v / c.buy - 1, f, why: s.why, line: base.meta.params.cut}); }
    else if (o.d === 40 && o.j === 7) { cur.got += cur.held * o.v; cur.exits.push({j: 7, d: 40, x: o.v / c.buy - 1, f: cur.held, why: 'H'}); cur.held = 0; }
    return s;
  }};
load(); const m = run({rule, n: +n, seed: 20261208, split});
for (const r of recs) r.r = r.got / r.buy - 1 - 0.0025;
const rs = recs.map(r => r.r).sort((a, b) => a - b), k5 = Math.floor(recs.length * 0.05), cut5 = rs[k5 - 1];
const worst = recs.filter(r => r.r <= cut5).slice(0, k5);
const p = x => (x * 100).toFixed(2);
console.log('check mean', p(m[split].mean), 'mine', p(rs.reduce((s, x) => s + x, 0) / rs.length), 'cvar5', p(m[split].cvar5), 'mine', p(worst.reduce((s, r) => s + r.r, 0) / worst.length));
const sigs = recs.map(r => r.sig).sort((a, b) => a - b), q = [0.2, 0.4, 0.6, 0.8].map(t => sigs[Math.floor(t * sigs.length)]);
const bucket = s => q.filter(x => s > x).length;
const tab = (arr, key) => { const t = {}; for (const r of arr) { const k = key(r); t[k] = (t[k] ?? 0) + 1; } return t; };
const lastJ = r => { const e = r.exits.filter(e => e.why !== 'H'); return e.length ? 'j' + e[e.length - 1].j : 'H'; };
console.log('worst5 by exit slot', JSON.stringify(tab(worst, lastJ)), ' all stop-outs by slot', JSON.stringify(tab(recs.filter(r => lastJ(r) !== 'H'), lastJ)));
console.log('worst5 by sig quintile', JSON.stringify(tab(worst, r => 'q' + bucket(r.sig))), ' sig cuts', q.map(x => p(x)).join(' '));
const byQ = [0, 1, 2, 3, 4].map(b => { const a = recs.filter(r => bucket(r.sig) === b); const mean = a.reduce((s, r) => s + r.r, 0) / a.length; const so = a.map(r => r.r).sort((x, y) => x - y); const kk = Math.max(1, Math.floor(a.length * 0.05)); return `q${b} n${a.length} mean ${p(mean)} cvar5 ${p(so.slice(0, kk).reduce((s, x) => s + x, 0) / kk)} stop ${p(a.filter(r => lastJ(r) !== 'H').length / a.length)}`; });
console.log(byQ.join('\n'));
// 손절로 판 셈의 미끄러짐(선 밑으로) — 때마다
const L = JSON.parse(js).cut ?? 0;
const slip = {}; for (const r of recs) for (const e of r.exits) if (e.why === 'c') { const k = 'j' + e.j; (slip[k] ??= []).push(-(e.x + L)); }
for (const [k, a] of Object.entries(slip).sort()) { a.sort((x, y) => x - y); console.log('slip', k, 'n', a.length, 'mean', p(a.reduce((s, x) => s + x, 0) / a.length), 'p90', p(a[Math.floor(a.length * 0.9)]), 'p99', p(a[Math.floor(a.length * 0.99)])); }
const dd = tab(worst, r => { const e = r.exits[r.exits.length - 1]; return e.d <= 1 ? 'd1' : e.d <= 3 ? 'd2-3' : e.d <= 10 ? 'd4-10' : 'd11+'; });
console.log('worst5 by exit day', JSON.stringify(dd));
