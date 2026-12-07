// r14 살펴보기 — train 길에서 '장 끝이 평균선 아래' 같은 처지마다, 그때 팔지 않고 40장날까지 들고 있으면 늘고 준 몫(산 값 기준)이 얼마였나
// 파는 법이 아니라 처지마다 고른 값을 재는 셈(test 는 안 봄)
import {load, run} from '../engine.mjs';
const KS = [3, 5, 10, 20, 40, 60];
const REC = [];
const rule = {
  meta: {id: 'diag'},
  init(c) { c.st.s = c.past.slice(); c.st.rows = []; c.st.hi = c.buy; },
  see(c, o) {
    if (o.j !== 7) return null;
    const s = c.st.s, px = o.v; s.push(px);
    const ma = KS.map(k => { let q = 0; for (let i = s.length - k; i < s.length; i++) q += s[i]; return q / k; });
    const maY = KS.map(k => { let q = 0; for (let i = s.length - 1 - k; i < s.length - 1; i++) q += s[i]; return q / k; });
    c.st.hi = Math.max(c.st.hi, px);
    // 시장 20날 오름(로그 합)
    let m5 = 0; for (let i = Math.max(0, c.mkt.length - 5); i < c.mkt.length; i++) m5 += c.mkt[i];
    c.st.rows.push({d: o.d, px, ma, maY, buy: c.buy, hi: c.st.hi, sig: c.sig, m5, n: c.n});
    if (o.d === 40) { for (const r of c.st.rows) { r.rem = (px - r.px) / r.buy; REC.push(r); } }
    return null;
  },
};
load();
run({rule, n: +(process.argv[2] || 20000), seed: 20261208, split: 'train'});
const f = x => (x * 100).toFixed(2);
function table(title, key, edges, filt = () => true) {
  console.log('\n## ' + title);
  const B = edges.slice(0, -1).map(() => ({n: 0, s: 0, rd: 0, s5: 0}));
  for (const r of REC) { if (!filt(r)) continue; const x = key(r); for (let b = 0; b < edges.length - 1; b++) if (x >= edges[b] && x < edges[b + 1]) { B[b].n++; B[b].s += r.rem; B[b].rd += 40 - r.d; break; } }
  B.forEach((b, i) => console.log(`[${edges[i]}, ${edges[i + 1]})`.padEnd(18), 'n', String(b.n).padStart(7), 'hold-to-40 mean', f(b.s / b.n).padStart(7), 'per rem day', (b.s / b.rd * 100).toFixed(3)));
}
const E = [-1, -0.10, -0.05, -0.03, -0.02, -0.01, 0, 0.01, 0.02, 0.03, 0.05, 0.10, 0.2, 9];
console.log('rows', REC.length);
table('all rows by day', r => r.d, [1, 2, 4, 6, 10, 15, 20, 30, 40]);
for (let i = 0; i < KS.length; i++) table(`close/MA${KS[i]}-1 (days 1-39)`, r => r.px / r.ma[i] - 1, E, r => r.d < 40);
table('gain close/buy-1', r => r.px / r.buy - 1, E, r => r.d < 40);
table('drawdown close/hi-1', r => r.px / r.hi - 1, [-1, -0.2, -0.15, -0.10, -0.07, -0.05, -0.03, -0.01, 0.0001], r => r.d < 40);
table('MA20 slope (ma/maY-1)', r => r.ma[3] / r.maY[3] - 1, [-1, -0.01, -0.005, -0.002, 0, 0.002, 0.005, 0.01, 9], r => r.d < 40);
table('market 5-day sum', r => r.m5, [-1, -0.05, -0.03, -0.01, 0, 0.01, 0.03, 0.05, 9], r => r.d < 40);
table('below MA10 & gain<0: by gain', r => r.px / r.buy - 1, E, r => r.d < 40 && r.px < r.ma[2]);
table('below MA10: by drawdown', r => r.px / r.hi - 1, [-1, -0.2, -0.15, -0.10, -0.07, -0.05, -0.03, -0.01, 0.0001], r => r.d < 40 && r.px < r.ma[2]);
table('sigma', r => r.sig, [0, 0.015, 0.02, 0.025, 0.03, 0.035, 0.04, 0.05, 1], r => r.d < 40);
