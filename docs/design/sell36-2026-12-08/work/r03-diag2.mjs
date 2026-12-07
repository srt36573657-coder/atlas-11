// r03 들여다보기 2 — 손절로 판 셈이 어느 때(9시 · 장 중 · 장 끝) 선 밑으로 얼마나 미끄러졌나 · 꼴찌 5% 가 어디서 나오나(train 만 · 결과 셈만)
// 쓰는 법: node work/r03-diag2.mjs '<JSON 값 하나>' [n=50000]
import {load, run} from '../engine.mjs';
import {mk} from './r03-lab.mjs';
const p = JSON.parse(process.argv[2]), n = +(process.argv[3] ?? 50000);
const base = mk(p), rec = [];
const rule = {meta: base.meta,
  init(c) { base.init(c); c.st._r = {sig: c.sig, buy: c.buy, got: 0, why: 'H', over: 0, j: -1, d: 40, dayDrop: 0, prevGap: 0, lastV: c.buy, open: 0}; rec.push(c.st._r); },
  see(c, o) {
    const R = c.st._r; if (o.j === 0) R.open = o.v;
    const s = base.see(c, o);
    if (s) {
      const f = Math.min(c.held, s.frac > 0 ? s.frac : 1);
      R.got += f * o.v; R.why = s.why; R.d = o.d;
      if (s.why === 'c') { R.over = (c.st.L - o.v) / c.buy; R.j = o.j; R.dayDrop = o.j ? o.v / R.open - 1 : o.v / o.prev - 1; R.prevGap = (R.lastV - c.st.L) / c.buy; }
      if (o.d === 40 && o.j === 7 && c.held - f > 1e-9) R.got += (c.held - f) * o.v;
    } else if (o.d === 40 && o.j === 7) R.got += c.held * o.v;
    R.lastV = o.v; return s;
  }};
load(); const m = run({rule, n, seed: 20261208, split: 'train'}).train;
for (const R of rec) R.r = R.got / R.buy - 1 - 0.0025;
const rs = rec.map(R => R.r).sort((a, b) => a - b), k5 = Math.floor(rs.length * 0.05), cut = rs[k5 - 1];
console.log('mean', (m.mean * 100).toFixed(2), 'cvar5', (m.cvar5 * 100).toFixed(2), '5% cut', (cut * 100).toFixed(2));
const st = rec.filter(R => R.why === 'c'), tl = st.filter(R => R.r <= cut);
const pc = (a, f) => (a.reduce((s, R) => s + f(R), 0) / Math.max(1, a.length) * 100).toFixed(2);
console.log('손절된 셈', st.length, '· 그 가운데 꼴찌5%', tl.length);
console.log('때 j |  손절 n  미끄럼 | 꼴찌 n  미끄럼  그날 내린 폭  바로 앞 때 선 위 거리');
for (let j = 0; j < 8; j++) {
  const a = st.filter(R => R.j === j), b = tl.filter(R => R.j === j);
  console.log(`  ${j}  | ${String(a.length).padStart(6)} ${pc(a, R => R.over).padStart(6)}% | ${String(b.length).padStart(5)} ${pc(b, R => R.over).padStart(6)}% ${pc(b, R => R.dayDrop).padStart(8)}% ${pc(b, R => R.prevGap).padStart(8)}%`);
}
// 미끄럼 크기별 — 그날 그때까지 내린 폭이 큰가
const bins = [[-1, -0.06], [-0.06, -0.04], [-0.04, -0.02], [-0.02, 0], [0, 1]];
console.log('그날(9시부터 · 9시면 어제 장 끝부터) 내린 폭 | 손절 n  미끄럼 평균 | 꼴찌5% 안 몫');
for (const [lo, hi] of bins) { const a = st.filter(R => R.dayDrop >= lo && R.dayDrop < hi); console.log(`  ${(lo * 100).toFixed(0)}~${(hi * 100).toFixed(0)}%  ${String(a.length).padStart(6)} ${pc(a, R => R.over).padStart(6)}%  ${(a.filter(R => R.r <= cut).length / k5 * 100).toFixed(1)}%`); }
