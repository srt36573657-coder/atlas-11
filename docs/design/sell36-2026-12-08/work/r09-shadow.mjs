// r09 그림자 분석 — 손절 선(산 값 −L)에 처음 닿은 때를 적고 팔지 않고 끝까지 지켜봄(train 5만 번)
// 판 값 대비 그날 장 끝 · 40장날 장 끝 · 그 뒤 가장 낮은 값 → 손절이 흔들림에 팔리나 진짜 무너짐에 팔리나
import {load, run} from '../engine.mjs';
load();
const L = +(process.argv[2] ?? 0.078); const REC = [];
const rule = {meta: {id: 'shadow'},
  init(c) { c.st.R = {sig: c.sig, hit: null, closeHit: null, v40: null, lowAfter: Infinity, prevAtHit: null, openAtHit: null, mk: null}; REC.push(c.st.R); },
  see(c, o) {
    const R = c.st.R, b = c.buy;
    if (o.j === 0) c.st.open = o.v;
    if (R.hit == null && o.v <= b * (1 - L)) { R.hit = [o.d, o.j, o.v / b]; R.prevAtHit = o.prev / b; R.openAtHit = c.st.open / b; R.mk = c.mkt[c.mkt.length - 1]; }
    else if (R.hit) R.lowAfter = Math.min(R.lowAfter, o.v / b);
    if (R.hit && o.d === R.hit[0] && o.j === 7) R.closeHit = o.v / b;
    if (o.d === 40 && o.j === 7) R.v40 = o.v / b;
    return null;
  }};
run({rule, n: 50000, seed: 20261208, split: 'train'});
const H = REC.filter(r => r.hit), P = x => (x * 100).toFixed(2), avg = (a, f) => a.reduce((s, x) => s + f(x), 0) / Math.max(1, a.length);
console.log(`L ${L}: 닿은 길 ${H.length}/${REC.length} (${P(H.length / REC.length)}%)`);
console.log(' 판 값 고른', P(avg(H, r => r.hit[2] - 1)), '· 그날 장 끝 고른', P(avg(H, r => r.closeHit - 1)), '· 40장날 고른', P(avg(H, r => r.v40 - 1)), '· 그 뒤 가장 낮은 고른', P(avg(H, r => r.lowAfter - 1)));
for (const j of [0, 1, 2, 3, 4, 5, 6, 7]) { const A = H.filter(r => r.hit[1] === j); console.log(` 때 ${j}: ${A.length} 판 ${P(avg(A, r => r.hit[2] - 1))} 그날 끝 ${P(avg(A, r => r.closeHit - 1))} 40날 ${P(avg(A, r => r.v40 - 1))} | 그날 끝이 선 위로 돌아온 몫 ${P(avg(A, r => r.closeHit > 1 - L ? 1 : 0))}`); }
const db = [[1, 3], [4, 10], [11, 20], [21, 30], [31, 40]];
for (const [a, z] of db) { const A = H.filter(r => r.hit[0] >= a && r.hit[0] <= z); console.log(` 날 ${a}-${z}: ${A.length} 판 ${P(avg(A, r => r.hit[2] - 1))} 40날 ${P(avg(A, r => r.v40 - 1))} 40날−판 ${P(avg(A, r => r.v40 - r.hit[2]))} 40날이 −15% 아래 몫 ${P(avg(A, r => r.v40 < 0.85 ? 1 : 0))}`); }
const sg = REC.map(r => r.sig).sort((a, b) => a - b), cut = [0.2, 0.4, 0.6, 0.8].map(t => sg[Math.floor(t * sg.length)]);
for (let k = 0; k < 5; k++) { const A = H.filter(r => cut.filter(c => r.sig > c).length === k); console.log(` sig 칸${k}: ${A.length} 판 ${P(avg(A, r => r.hit[2] - 1))} 40날 ${P(avg(A, r => r.v40 - 1))} 40날−판 ${P(avg(A, r => r.v40 - r.hit[2]))}`); }
// 그날 시장이 어제 크게 내렸나
for (const [a, z] of [[-1, -0.02], [-0.02, 0], [0, 1]]) { const A = H.filter(r => r.mk > a && r.mk <= z); console.log(` 어제 시장 ${a}~${z}: ${A.length} 40날−판 ${P(avg(A, r => r.v40 - r.hit[2]))}`); }
// 어제 장 끝에서 얼마나 무너지며 닿았나(하루 안 무너짐 크기)
for (const [a, z] of [[0, 0.02], [0.02, 0.04], [0.04, 0.07], [0.07, 1]]) { const A = H.filter(r => { const x = 1 - r.hit[2] / r.prevAtHit; return x > a && x <= z; }); console.log(` 어제 끝 대비 무너짐 ${a}~${z}: ${A.length} 판 ${P(avg(A, r => r.hit[2] - 1))} 그날 끝 ${P(avg(A, r => r.closeHit - 1))} 40날−판 ${P(avg(A, r => r.v40 - r.hit[2]))}`); }
