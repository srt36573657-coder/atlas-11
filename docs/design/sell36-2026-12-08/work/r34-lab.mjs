// r34 실험 도구 — 규칙 파일 하나를 엔진 run()으로 한 번 재고(train 5만 번 · 씨앗 20261208),
//   까닭(why)별 몫 · 날도 함께 보여 줌. 규칙에는 손대지 않고 겉을 감싸서 판 기록만 모음(앞날 값 안 봄).
//   쓰는 법: node work/r34-lab.mjs <rules 파일> [n=50000] [split=train] [seed=20261208]
import {load, run} from '../engine.mjs';
import path from 'node:path'; import {pathToFileURL} from 'node:url';
const [f, n = '50000', split = 'train', seed = '20261208'] = process.argv.slice(2);
const rule = await import(pathToFileURL(path.resolve(f)).href);
let cur = null; const T = [];
const W = {
  meta: rule.meta,
  init(c) { if (cur) T.push(cur); cur = {buy: c.buy, s: [], last: 0, lastD: 0, lastJ: 0}; rule.init?.(c); },
  see(c, o) {
    cur.last = o.v; cur.lastD = o.d; cur.lastJ = o.j;
    const s = rule.see(c, o);
    if (s) { const fr = Math.min(c.held, s.frac > 0 ? s.frac : 1); cur.s.push([fr, o.v, s.why ?? '?', o.d, o.j]); }
    return s;
  },
};
load(); const t0 = Date.now(); const m = run({rule: W, n: +n, seed: +seed, split}); if (cur) T.push(cur);
const p = x => (x * 100).toFixed(3);
const x = m[split === 'all' ? 'all' : split];
console.log(path.basename(f), split, 'mean', p(x.mean), 'cvar5', p(x.cvar5), 'win', p(x.win), 'days', x.days, 'med', p(x.med), 'p5', p(x.p5), 'perDay', p(x.perDay), 'ms', Date.now() - t0);
// 까닭별(첫 판 까닭 기준) 몫
const G = new Map(); let chk = 0;
for (const t of T) {
  let got = 0, sold = 0; for (const [fr, v] of t.s) { got += fr * v; sold += fr; }
  const rem = Math.max(0, 1 - sold); got += rem * t.last; const r = got / t.buy - 1 - 0.0025; chk += r;
  const k = t.s.length ? t.s[0][2] + '@' + (t.s[0][4] === 0 ? '9' : t.s[0][4] === 7 ? 'C' : 'M') : 'H';
  const g = G.get(k) ?? {n: 0, r: 0, d: 0}; g.n++; g.r += r; g.d += t.s.length ? t.s[0][3] : 40; G.set(k, g);
}
console.log('check mean', p(chk / T.length), 'trades', T.length);
for (const [k, g] of [...G.entries()].sort((a, b) => b[1].n - a[1].n)) console.log('  ', k.padEnd(8), 'n', String(g.n).padStart(6), 'share', p(g.n / T.length).padStart(7), 'mean r', p(g.r / g.n).padStart(8), 'contrib', p(g.r / T.length).padStart(8), 'day', (g.d / g.n).toFixed(2));
