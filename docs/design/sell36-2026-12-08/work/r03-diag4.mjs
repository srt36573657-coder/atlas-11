// r03 들여다보기 4 — 장 중 그때까지 9시부터 내린 폭이 크면 그날 장 끝 · 다음 날 장 끝까지 더 내리나(train 만 · 결과 셈만)
// 쓰는 법: node work/r03-diag4.mjs [n=30000]
import {load, run} from '../engine.mjs';
const n = +(process.argv[2] ?? 30000);
const bins = [-1, -0.08, -0.05, -0.03, -0.015, 0.015, 0.03, 0.05, 0.08, 9];
const A = {}; // key j:bin → [sum close/v-1, sum nextclose/v-1, count, sum σ-units]
const rule = {meta: {id: 'd4'}, init(c) { c.st.open = 0; c.st.pend = []; },
  see(c, o) {
    const st = c.st;
    if (o.j === 0) { st.open = o.v; for (const q of st.pend) { /* 어제 장 중 셈 → 오늘 9시엔 다음 날 장 끝이 아직 */ } }
    if (o.j === 7) {
      // 오늘 장 중 셈들의 장 끝 몫 채우기 · 어제 셈들의 다음 날 장 끝 몫 채우기
      for (const q of st.pend) { if (q.day === o.d) { q.cl = o.v; } else if (q.day === o.d - 1 && q.nx == null) { q.nx = o.v; const a = A[q.k] ??= [0, 0, 0, 0]; a[0] += q.cl / q.v - 1; a[1] += q.nx / q.v - 1; a[2]++; } }
      st.pend = st.pend.filter(q => q.day === o.d);
    } else if (o.j >= 1) {
      const x = o.v / st.open - 1, b = bins.findIndex((lo, i) => x >= lo && x < bins[i + 1]);
      st.pend.push({day: o.d, v: o.v, k: `${o.j}:${b}`});
    }
    return null;
  }};
load(); run({rule, n, seed: 20261208, split: 'train'});
console.log('9시부터 그때까지 오른 폭 칸 → [그날 장 끝까지 더 · 다음 날 장 끝까지 더] 평균 % (셈 수)');
console.log('때   ' + bins.slice(0, -1).map((x, i) => `${(x * 100).toFixed(1)}~${bins[i + 1] > 1 ? '' : (bins[i + 1] * 100).toFixed(1)}`.padStart(19)).join(''));
for (let j = 1; j <= 6; j++) {
  let line = `j${j}  `;
  for (let b = 0; b < bins.length - 1; b++) { const a = A[`${j}:${b}`]; line += (a ? `${(a[0] / a[2] * 100).toFixed(2)}|${(a[1] / a[2] * 100).toFixed(2)}(${a[2] > 9999 ? (a[2] / 1000).toFixed(0) + 'k' : a[2]})` : '-').padStart(19); }
  console.log(line);
}
