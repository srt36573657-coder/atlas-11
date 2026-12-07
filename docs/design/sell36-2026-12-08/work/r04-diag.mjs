// r04 들여다보기 — 꼴 하나를 굴리며 길마다 σ · 판 때 · 늘고 준 몫을 파는 법이 보는 값만으로 적어, 가장 나쁜 5프로가 어디서 오는지 본다
// 쓰는 법: node work/r04-diag.mjs '<꼴 JSON>' [n=50000]
import {load, run} from '../engine.mjs';
import {mk} from './r04-lab.mjs';
const [cfg, n = '50000'] = process.argv.slice(2);
const P = JSON.parse(cfg), base = mk(P), rec = [];
let cur = null;
const rule = {
  meta: base.meta,
  init(c) { base.init(c); cur = {sig: c.sig, n: c.n, got: 0, held: 1, d: 0, why: null, j: 0}; rec.push(cur); },
  see(c, o) {
    const s = base.see(c, o);
    if (s) { const f = Math.min(cur.held, s.frac > 0 ? s.frac : 1); cur.got += f * o.v / c.buy; cur.held -= f; cur.d = o.d; cur.j = o.j; cur.why = s.why; }
    if (o.d === 40 && o.j === 7 && cur.held > 1e-9) { cur.got += cur.held * o.v / c.buy; cur.held = 0; cur.d = 40; cur.why = cur.why ?? 'H'; }
    return s;
  },
};
load();
const m = run({rule, n: +n, seed: 20261208, split: 'train'});
for (const x of rec) x.r = x.got - 1 - 0.0025;
const rs = rec.map(x => x.r).sort((a, b) => a - b), k5 = Math.floor(rec.length * 0.05), cut = rs[k5 - 1];
console.log('engine mean', m.train.mean, 'cvar5', m.train.cvar5, '| mine mean', (rs.reduce((s, x) => s + x, 0) / rs.length).toFixed(6), 'cvar5', (rs.slice(0, k5).reduce((s, x) => s + x, 0) / k5).toFixed(6), 'cut', cut.toFixed(4));
// σ 나눔별: 몫 · 고른 몫 · 가장 나쁜 5프로에 든 몫
const qs = [0, 0.02, 0.025, 0.03, 0.035, 0.04, 0.05, 0.06, 1];
for (let i = 0; i + 1 < qs.length; i++) {
  const g = rec.filter(x => x.sig >= qs[i] && x.sig < qs[i + 1]); if (!g.length) continue;
  const w = g.filter(x => x.r <= cut).length, st = g.filter(x => x.why === 'c').length;
  console.log(`σ ${(qs[i] * 100).toFixed(1)}~${(qs[i + 1] * 100).toFixed(1)}\tshare ${(g.length / rec.length * 100).toFixed(1)}\tmean ${(g.reduce((s, x) => s + x.r, 0) / g.length * 100).toFixed(2)}\tstop ${(st / g.length * 100).toFixed(1)}\tin-worst5 ${(w / k5 * 100).toFixed(1)}\tworst-rate ${(w / g.length * 100).toFixed(1)}`);
}
// 판 날 나눔(손절된 것)
const byD = {}; for (const x of rec) if (x.why === 'c') { const b = x.d <= 2 ? '1-2' : x.d <= 5 ? '3-5' : x.d <= 10 ? '6-10' : x.d <= 20 ? '11-20' : '21-40'; byD[b] = (byD[b] ?? 0) + 1; }
console.log('stop days', JSON.stringify(byD));
const byJ = {}; for (const x of rec) if (x.r <= cut) byJ[x.j] = (byJ[x.j] ?? 0) + 1; console.log('worst5 by time j', JSON.stringify(byJ));
