// r15 살펴보기(팔지 않음) — 장 끝 값이 s일 잇달아 내린 뒤, 앞으로 h날 동안 값이 산 값 대비 얼마나 움직였나(train 만)
// 쓰는 법: node work/r15-probe.mjs [n=50000]
import {load, run} from '../engine.mjs';
const N = +(process.argv[2] ?? 50000);
const HS = [1, 3, 5, 10, 20, 99]; // 99 = 40날 끝까지
const SMAX = 7;
// acc[s][h] = [합, 제곱합, 셈] — 앞으로 움직인 몫 (P_{d+h} - P_d) / buy
const mkAcc = () => Array.from({length: SMAX + 1}, () => HS.map(() => [0, 0, 0]));
const A = {all: mkAcc(), below: mkAcc(), above: mkAcc()};
const SUM = {all: mkAcc(), below: mkAcc(), above: mkAcc()}; // s 대신 '잇달아 내린 폭 합' 칸(0~1%,1~3,3~5,5~8,8~12,12+ → 칸 0..5) — 칸 번호를 s 자리에 씀
const sumBin = x => (x < 0.01 ? 0 : x < 0.03 ? 1 : x < 0.05 ? 2 : x < 0.08 ? 3 : x < 0.12 ? 4 : 5);
const rule = {
  meta: {id: 'probe'},
  init(c) { c.st.cl = [c.buy]; },
  see(c, o) {
    if (o.j !== 7) return null;
    const cl = c.st.cl; cl.push(o.v);
    if (o.d === 40) {
      // 하루하루 잇달아 내린 날 수 s 와 내린 폭 합(산 값 대비)
      let s = 0, dsum = 0;
      for (let d = 1; d < cl.length - 1; d++) {
        if (cl[d] < cl[d - 1]) { s++; dsum += (cl[d - 1] - cl[d]) / c.buy; } else { s = 0; dsum = 0; }
        const k = Math.min(s, SMAX), side = cl[d] < c.buy ? 'below' : 'above', b = sumBin(dsum);
        HS.forEach((h, hi) => {
          const e = Math.min(cl.length - 1, h === 99 ? cl.length - 1 : d + h), f = (cl[e] - cl[d]) / c.buy;
          for (const g of ['all', side]) { const x = A[g][k][hi]; x[0] += f; x[1] += f * f; x[2]++; const y = SUM[g][s ? b : 0][hi]; if (s) { y[0] += f; y[1] += f * f; y[2]++; } }
        });
      }
    }
    return null;
  },
};
load(); run({rule, n: N, seed: 20261208, split: 'train'});
const show = (T, label, rowName) => {
  console.log('\n== ' + label + ' — 칸마다: 앞으로 h날 고른 움직임(프로, 산 값 대비) [셈]');
  console.log(rowName.padEnd(6) + HS.map(h => ('h=' + (h === 99 ? '끝' : h)).padStart(14)).join(''));
  T.forEach((row, s) => { if (!row[0][2]) return; console.log(String(s).padEnd(6) + row.map(([a, , n]) => ((a / n * 100).toFixed(3) + ' [' + (n >= 1000 ? Math.round(n / 1000) + 'k' : n) + ']').padStart(14)).join('')); });
};
for (const g of ['all', 'below', 'above']) show(A[g], '잇달아 내린 날 수 s · ' + g, 's');
for (const g of ['all', 'below', 'above']) show(SUM[g], '잇달아 내린 폭 합 칸(0:<1% 1:1~3 2:3~5 3:5~8 4:8~12 5:12+) · ' + g, 'bin');
