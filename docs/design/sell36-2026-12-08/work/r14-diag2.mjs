// r14 살펴보기 2 — 손절만 쓰는 법(한 시간 손절 L)을 따라가며, 장 끝마다 '지금 장 끝에 팔면' 과 '그대로 두면(손절 · 40장날)' 의 차이(산 값 기준)를 처지별로 잰다
// 차이 < 0 인 처지가 있으면 그곳에서 장 끝에 파는 것이 고른 몫을 키운다 (train 만 · 셈만)
import {load, run} from '../engine.mjs';
const L = +(process.argv[3] || 0.0782);
const KS = [5, 10, 20, 40, 60];
const REC = [];
const rule = {
  meta: {id: 'diag2'},
  init(c) { c.st.s = c.past.slice(); c.st.rows = []; },
  see(c, o) {
    const st = c.st;
    if (o.v <= c.buy * (1 - L)) { for (const r of st.rows) { r.cont = (o.v - r.px) / r.buy; REC.push(r); } return {why: 'c'}; }
    if (o.j !== 7) return null;
    const s = st.s, px = o.v; s.push(px);
    if (o.d === 40) { for (const r of st.rows) { r.cont = (px - r.px) / r.buy; REC.push(r); } return null; }
    const ma = KS.map(k => { let q = 0; for (let i = s.length - k; i < s.length; i++) q += s[i]; return q / k; });
    const ma20y = (() => { let q = 0; for (let i = s.length - 21; i < s.length - 1; i++) q += s[i]; return q / 20; })();
    let m5 = 0; for (let i = Math.max(0, c.mkt.length - 5); i < c.mkt.length; i++) m5 += c.mkt[i];
    st.rows.push({d: o.d, px, ma, ma20y, buy: c.buy, hi: Math.max(c.peak, px), sig: c.sig, m5, dayLo: o.dayLo, prev: o.prev});
    return null;
  },
};
load();
run({rule, n: +(process.argv[2] || 50000), seed: 20261208, split: 'train'});
const f = x => (x * 100).toFixed(2);
function table(title, key, edges, filt = () => true) {
  console.log('\n## ' + title);
  const B = edges.slice(0, -1).map(() => ({n: 0, s: 0}));
  for (const r of REC) { if (!filt(r)) continue; const x = key(r); for (let b = 0; b < edges.length - 1; b++) if (x >= edges[b] && x < edges[b + 1]) { B[b].n++; B[b].s += r.cont; break; } }
  B.forEach((b, i) => console.log(`[${edges[i]}, ${edges[i + 1]})`.padEnd(18), 'n', String(b.n).padStart(7), 'cont mean', b.n ? f(b.s / b.n).padStart(7) : '-'));
}
const E = [-1, -0.10, -0.05, -0.03, -0.02, -0.01, 0, 0.01, 0.02, 0.03, 0.05, 0.10, 0.2, 9];
console.log('L', L, 'rows', REC.length);
table('by day', r => r.d, [1, 2, 4, 6, 10, 15, 20, 30, 40]);
table('gain close/buy-1', r => r.px / r.buy - 1, [-1, -0.07, -0.06, -0.05, -0.04, -0.03, -0.02, -0.01, 0, 0.02, 0.05, 0.1, 0.2, 9]);
for (let i = 0; i < KS.length; i++) table(`close/MA${KS[i]}-1`, r => r.px / r.ma[i] - 1, E);
table('drawdown close/hi-1', r => r.px / r.hi - 1, [-1, -0.2, -0.15, -0.10, -0.07, -0.05, -0.03, -0.01, 0.0001]);
table('MA20 slope', r => r.ma[2] / r.ma20y - 1, [-1, -0.01, -0.005, -0.002, 0, 0.002, 0.005, 0.01, 9]);
table('gain<-3%: by close/MA10', r => r.px / r.ma[1] - 1, E, r => r.px / r.buy - 1 < -0.03);
table('gain in [-3%,+5%): by close/MA10', r => r.px / r.ma[1] - 1, E, r => r.px / r.buy - 1 >= -0.03 && r.px / r.buy - 1 < 0.05);
table('gain>=5%: by close/MA10', r => r.px / r.ma[1] - 1, E, r => r.px / r.buy - 1 >= 0.05);
table('gain>=5%: by close/MA20', r => r.px / r.ma[2] - 1, E, r => r.px / r.buy - 1 >= 0.05);
table('gain>=10%: by drawdown', r => r.px / r.hi - 1, [-1, -0.2, -0.15, -0.10, -0.07, -0.05, -0.03, -0.01, 0.0001], r => r.px / r.buy - 1 >= 0.10);
table('day>=20: by close/MA20', r => r.px / r.ma[2] - 1, E, r => r.d >= 20);
table('market 5d', r => r.m5, [-1, -0.05, -0.03, -0.01, 0, 0.01, 0.03, 0.05, 9]);
table('today close vs dayLo (close/dayLo-1)', r => r.px / r.dayLo - 1, [0, 0.0001, 0.005, 0.01, 0.02, 0.04, 9]);
table('today return close/prev-1', r => r.px / r.prev - 1, [-1, -0.1, -0.05, -0.03, -0.01, 0, 0.01, 0.03, 0.05, 0.1, 9]);
const g = r => r.px / r.buy - 1, d10 = r => r.px / r.ma[1] - 1, d5 = r => r.px / r.ma[0] - 1, d20 = r => r.px / r.ma[2] - 1;
const GE = [-1, -0.07, -0.05, -0.03, -0.02, -0.01, 0, 0.01, 0.02, 0.03, 0.05, 0.08, 0.12, 0.2, 9];
table('JOINT close/MA10<-3%: by gain', g, GE, r => d10(r) < -0.03);
table('JOINT close/MA10 in [-3%,0): by gain', g, GE, r => d10(r) >= -0.03 && d10(r) < 0);
table('JOINT close/MA5<-3%: by gain', g, GE, r => d5(r) < -0.03);
table('JOINT close/MA20<-3%: by gain', g, GE, r => d20(r) < -0.03);
table('JOINT gain[-3,5) & MA10<-3%: by market 5d', r => r.m5, [-1, -0.05, -0.03, -0.01, 0, 0.01, 0.03, 9], r => g(r) >= -0.03 && g(r) < 0.05 && d10(r) < -0.03);
table('JOINT gain[-3,5) & MA10<-3%: by day', r => r.d, [1, 2, 4, 6, 10, 15, 20, 30, 40], r => g(r) >= -0.03 && g(r) < 0.05 && d10(r) < -0.03);
table('JOINT gain[-3,5) & MA10<-3%: by sigma', r => r.sig, [0, 0.015, 0.02, 0.025, 0.03, 0.04, 0.05, 1], r => g(r) >= -0.03 && g(r) < 0.05 && d10(r) < -0.03);
table('JOINT gain[-3,5) & MA10<-3%: by drawdown', r => r.px / r.hi - 1, [-1, -0.2, -0.15, -0.10, -0.07, -0.05, -0.03, 0.0001], r => g(r) >= -0.03 && g(r) < 0.05 && d10(r) < -0.03);
table('JOINT gain[-3,5) & MA10<-3%: by today ret', r => r.px / r.prev - 1, [-1, -0.1, -0.05, -0.03, -0.01, 0, 0.01, 9], r => g(r) >= -0.03 && g(r) < 0.05 && d10(r) < -0.03);
table('JOINT drawdown<-7%: by gain', g, GE, r => r.px / r.hi - 1 < -0.07);
