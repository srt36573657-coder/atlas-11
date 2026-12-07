// r09 분석기 — 한 꼴을 train 5만 번 굴리며 길마다 기록(파는 법이 본 값만) → 가장 나쁜 5프로 · 늘고 준 몫이 어디서 오나
// 쓰는 법: node work/r09-anat.mjs '<p JSON>'
import {load, run} from '../engine.mjs';
import {mk} from './r09-mk.mjs';
load();
const p = JSON.parse(process.argv[2] ?? '{}');
const base = mk(p); const REC = [];
const rule = {meta: base.meta,
  init(c) { base.init(c); c.st.R = {sig: c.sig, n: c.n, got: 0, ev: [], pkMax: 1, firstD: null, gapAt: null, mom: c.past[59] / c.past[39] - 1, m60: c.past[59] / c.past[0] - 1}; REC.push(c.st.R); },
  see(c, o) {
    const R = c.st.R; const s = base.see(c, o);
    if (o.d === 40 && o.j === 7 && !s) { R.got += c.held * o.v / c.buy; R.ev.push(['H', o.d, o.j, c.held, o.v / c.buy - 1]); }
    if (s) { const f = Math.min(c.held, s.frac > 0 ? s.frac : 1); R.got += f * o.v / c.buy; R.ev.push([s.why, o.d, o.j, f, o.v / c.buy - 1, c.peak / c.buy - 1]); }
    return s;
  }};
const m = run({rule, n: 50000, seed: 20261208, split: 'train'});
for (const R of REC) R.r = R.got - 1 - 0.0025;
const S = [...REC].sort((a, b) => a.r - b.r); const k5 = Math.floor(S.length * 0.05), W = S.slice(0, k5);
const avg = (a, f) => a.reduce((s, x) => s + f(x), 0) / a.length; const q = (a, f, t) => { const v = a.map(f).sort((x, y) => x - y); return v[Math.floor(t * (v.length - 1))]; };
console.log('engine mean', m.train.mean, 'cvar5', m.train.cvar5, '| mine mean', avg(REC, x => x.r).toFixed(6), 'cvar5', avg(W, x => x.r).toFixed(6));
const P = x => (x * 100).toFixed(2);
console.log('모두: sig 고른', P(avg(REC, x => x.sig)), '· 나쁜5: sig 고른', P(avg(W, x => x.sig)), 'sig 가운데', P(q(W, x => x.sig, 0.5)), '모두 sig 가운데', P(q(REC, x => x.sig, 0.5)));
const why = {}; for (const R of W) { const e = R.ev[R.ev.length - 1]; why[e[0] + '@j' + e[2]] = (why[e[0] + '@j' + e[2]] ?? 0) + 1; } console.log('나쁜5 마지막 판 까닭@때', JSON.stringify(why));
const dd = {}; for (const R of W) { const e = R.ev[R.ev.length - 1]; const b = e[1] <= 1 ? '1' : e[1] <= 3 ? '2-3' : e[1] <= 7 ? '4-7' : e[1] <= 15 ? '8-15' : e[1] <= 30 ? '16-30' : '31-40'; dd[b] = (dd[b] ?? 0) + 1; } console.log('나쁜5 판 날', JSON.stringify(dd));
console.log('나쁜5 판 값(산 값 대비) 고른', P(avg(W, x => x.ev[x.ev.length - 1][4])), '· 그 앞 가장 높았던 몫 고른', P(avg(W, x => x.ev[x.ev.length - 1][5] ?? 0)));
// sig 다섯 칸으로 나눠 — 칸마다 mean · 나쁜5 몫 · 손절 몫
const sg = S.map(x => x.sig).sort((a, b) => a - b), cut = [0.2, 0.4, 0.6, 0.8].map(t => sg[Math.floor(t * sg.length)]);
const bin = s => cut.filter(c => s > c).length; const B = [0, 1, 2, 3, 4].map(() => ({n: 0, r: 0, w5: 0, c: 0}));
const thr = S[k5 - 1].r; for (const R of REC) { const b = B[bin(R.sig)]; b.n++; b.r += R.r; if (R.r <= thr) b.w5++; if (R.ev.some(e => e[0] === 'c')) b.c++; }
console.log('sig 칸(아래→위) 경계', cut.map(P).join(' / '));
B.forEach((b, i) => console.log(` 칸${i}: n ${b.n} mean ${P(b.r / b.n)} 나쁜5 몫 ${P(b.w5 / k5)} 손절 몫 ${P(b.c / b.n)}`));
// n 칸
const N = {}; for (const R of REC) { const k = R.n; N[k] ??= {n: 0, r: 0}; N[k].n++; N[k].r += R.r; } console.log('n 별 mean', Object.entries(N).map(([k, v]) => k + ':' + P(v.r / v.n)).join(' '));
// 앞 20일 오름 칸
const mm = S.map(x => x.mom).sort((a, b) => a - b), mc = [0.25, 0.5, 0.75].map(t => mm[Math.floor(t * mm.length)]);
const M = [0, 1, 2, 3].map(() => ({n: 0, r: 0, w5: 0})); for (const R of REC) { const b = M[mc.filter(c => R.mom > c).length]; b.n++; b.r += R.r; if (R.r <= thr) b.w5++; }
console.log('20일 오름 칸 경계', mc.map(P).join(' / ')); M.forEach((b, i) => console.log(` 칸${i}: mean ${P(b.r / b.n)} 나쁜5 몫 ${P(b.w5 / k5)}`));
