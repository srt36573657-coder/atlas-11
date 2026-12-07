// r03 들여다보기 3 — 40장날 들고 있을 때, d 날 장 끝에 산 값에서 몇 프로 자리(또는 가장 높은 장 끝에서 몇 프로 아래)였던 셈이 남은 날에 얼마를 더 벌었나(train 만 · 결과 셈만)
// 쓰는 법: node work/r03-diag3.mjs [n=50000]
import {load, run} from '../engine.mjs';
const n = +(process.argv[2] ?? 50000), rec = [];
const rule = {meta: {id: 'diag3'}, init(c) { c.st.cl = [c.buy]; c.st.sig = c.sig; rec.push(c.st); }, see(c, o) { if (o.j === 7) c.st.cl.push(o.v); return null; }};
load(); run({rule, n, seed: 20261208, split: 'train'});
const dB = [[1, 3], [4, 7], [8, 14], [15, 24], [25, 34], [35, 39]];
const xB = [-1, -0.15, -0.10, -0.07, -0.04, 0, 0.05, 0.10, 0.20, 9];
const tab = (name, f) => {
  console.log(`\n${name} → 40날 장 끝까지 남은 늘고 준 몫 평균(%) [셈 수]`);
  console.log('날 \\ 자리   ' + xB.slice(0, -1).map((x, i) => `${(x * 100).toFixed(0)}~${xB[i + 1] > 1 ? '' : (xB[i + 1] * 100).toFixed(0)}`.padStart(13)).join(''));
  for (const [a, b] of dB) {
    const cells = xB.slice(0, -1).map(() => [0, 0]);
    for (const s of rec) { const cl = s.cl; if (cl.length < 41) continue; for (let d = a; d <= b; d++) { const x = f(cl, d); const k = xB.findIndex((lo, i) => x >= lo && x < xB[i + 1]); if (k >= 0 && k < cells.length) { cells[k][0] += cl[40] / cl[d] - 1; cells[k][1]++; } } }
    console.log(`${String(a).padStart(2)}~${String(b).padEnd(2)}       ` + cells.map(([s, m]) => (m ? `${(s / m * 100).toFixed(2)}[${m > 9999 ? (m / 1000).toFixed(0) + 'k' : m}]` : '-').padStart(13)).join(''));
  }
};
tab('산 값에서 자리(장 끝)', (cl, d) => cl[d] / cl[0] - 1);
tab('가장 높은 장 끝에서 내린 자리', (cl, d) => { let pk = cl[0]; for (let i = 1; i <= d; i++) if (cl[i] > pk) pk = cl[i]; return cl[d] / pk - 1; });
let m = [0, 0, 0, 0, 0, 0]; const ds = [1, 5, 10, 20, 30, 40];
for (const s of rec) ds.forEach((d, i) => { m[i] += s.cl[d] / s.cl[0] - 1; });
console.log('\n산 뒤 d 날 장 끝 평균 오름(%): ' + ds.map((d, i) => `d${d} ${(m[i] / rec.length * 100).toFixed(2)}`).join(' · '));
