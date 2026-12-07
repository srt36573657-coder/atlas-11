// r18 — 꼬리 들여다보기(파는 법 겉에 기록 칸만 씌움 · 엔진 · 자료는 안 건드림)
//   쓰는 법: node work/r18-probe.mjs '<JSON 한 개: lab 값>' [n=50000] [split=train] [seed=20261208]
import {load, run} from '../engine.mjs';
import {make} from './r18-lab.mjs';

const [cfg, n = '50000', split = 'train', seed = '20261208'] = process.argv.slice(2);
load();
const P = JSON.parse(cfg); delete P.label;
const base = make(P);
const recs = []; let cur = null;
const rule = {
  meta: base.meta,
  init(c) { base.init(c); cur = {buy: c.buy, n: c.n, sig: c.sig, got: 0, held: 1, why: null, d: 0, dayR: 0, lastClose: c.buy, parts: []}; recs.push(cur); },
  see(c, o) {
    const s = base.see(c, o);
    if (s) { const f = Math.min(cur.held, s.frac > 0 ? s.frac : 1); cur.got += f * o.v; cur.held -= f; cur.why = s.why; cur.d = o.d; cur.dayR = o.v / o.prev - 1; cur.parts.push([s.why, f, o.d, o.j]); }
    if (o.j === 7) { cur.lastClose = o.v; if (o.d === 40 && cur.held > 1e-9) { cur.got += cur.held * o.v; cur.held = 0; cur.why = cur.why ?? 'H'; cur.d = 40; cur.dayR = o.v / o.prev - 1; } }
    return s;
  },
};
const m = run({rule, n: +n, seed: +seed, split});
// run 은 split 안의 길만 돌린다(train 이면 모두 train)
for (const r of recs) r.r = r.got / r.buy - 1 - 0.0025;
const rs = recs.map(r => r.r).sort((a, b) => a - b);
const k5 = Math.floor(rs.length * 0.05), cut = rs[k5 - 1];
const tail = recs.filter(r => r.r <= cut).slice(0, k5);
const by = {}; for (const r of tail) { const w = r.parts.map(p => p[0]).join('+') || 'H'; by[w] = by[w] ?? {k: 0, s: 0, dayR: 0, sig: 0}; by[w].k++; by[w].s += r.r; by[w].dayR += r.dayR; by[w].sig += r.sig; }
const pc = x => (x * 100).toFixed(2);
console.log('engine', JSON.stringify({mean: m[split].mean, cvar5: m[split].cvar5}), 'mine', JSON.stringify({mean: rs.reduce((a, b) => a + b, 0) / rs.length, cvar5: rs.slice(0, k5).reduce((a, b) => a + b, 0) / k5}));
console.log('worst 5% =', tail.length, 'cut', pc(cut));
for (const [w, x] of Object.entries(by).sort((a, b) => b[1].k - a[1].k)) console.log(w.padEnd(10), 'k', x.k, 'avg r', pc(x.s / x.k), 'avg day move on sell day', pc(x.dayR / x.k), 'avg sig', pc(x.sig / x.k));
// 꼬리 안 판 날 나눔
const dd = {}; for (const r of tail) dd[r.d] = (dd[r.d] ?? 0) + 1; console.log('tail sell day', JSON.stringify(dd));
// σ 무리별 꼬리 몫
const sg = [0, 0.02, 0.03, 0.04, 0.05, 1]; for (let i = 0; i < sg.length - 1; i++) { const all = recs.filter(r => r.sig >= sg[i] && r.sig < sg[i + 1]); const t = tail.filter(r => r.sig >= sg[i] && r.sig < sg[i + 1]); const mu = all.reduce((a, b) => a + b.r, 0) / Math.max(1, all.length); console.log(`sig ${sg[i]}-${sg[i + 1]}`, 'paths', all.length, 'tail', t.length, 'mean', pc(mu)); }
