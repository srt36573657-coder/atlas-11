// r17 진단 — 팔지 않고 40장날 지켜보며 본 값만 적어 두었다가, 길이 끝난 뒤 「갭이 난 날 뒤에 값이 어떻게 갔나」를 센다
// (파는 법이 아니라 엔진 꼴을 이해하려는 셈 · 앞날 값은 길이 끝난 뒤에만 씀)
import {load, run} from '../engine.mjs';
const bins = [-99, -3, -2, -1.5, -1, -0.5, 0, 0.5, 1, 99]; // 갭 ÷ σ
const pctBins = [-99, -0.05, -0.04, -0.03, -0.02, -0.01, 0, 0.01, 99]; // 갭 프로
const mk = () => bins.slice(1).map(() => ({n: 0, oc: 0, o1: 0, o5: 0, o10: 0, oc2: 0, c5: 0}));
const B = mk(), BP = pctBins.slice(1).map(() => ({n: 0, oc: 0, o1: 0, o5: 0, o10: 0}));
let days = 0, sigSum = 0;
const rule = {
  meta: {id: 'diag'},
  init(c) { c.st.O = []; c.st.T1 = []; c.st.P = []; c.st.C = []; sigSum += c.sig; },
  see(c, o) {
    if (o.j === 0) { c.st.O[o.d] = o.v; c.st.P[o.d] = o.prev; }
    if (o.j === 1) c.st.T1[o.d] = o.v;
    if (o.j === 7) {
      c.st.C[o.d] = o.v;
      if (o.d === 40) {
        const {O, T1, P, C} = c.st;
        for (let d = 1; d <= 40; d++) {
          const G = Math.log(O[d] / P[d]), z = G / c.sig; days++;
          let k = 0; while (z >= bins[k + 1]) k++; const b = B[Math.min(k, B.length - 1)];
          b.n++; b.oc += Math.log(C[d] / O[d]); b.o1 += Math.log(T1[d] / O[d]);
          if (d + 5 <= 40) { b.o5 += Math.log(C[d + 5] / O[d]); b.c5 += Math.log(C[d + 5] / C[d]); }
          if (d + 10 <= 40) b.o10 += Math.log(C[d + 10] / O[d]);
          let q = 0; while (G >= pctBins[q + 1]) q++; const bp = BP[Math.min(q, BP.length - 1)];
          bp.n++; bp.oc += Math.log(C[d] / O[d]); bp.o1 += Math.log(T1[d] / O[d]);
          if (d + 5 <= 40) bp.o5 += Math.log(C[d + 5] / O[d]);
          if (d + 10 <= 40) bp.o10 += Math.log(C[d + 10] / O[d]);
        }
      }
    }
    return null;
  },
};
load();
run({rule, n: 50000, seed: 20261208, split: 'train'});
const f = x => (x * 100).toFixed(3);
console.log('평균 σ', f(sigSum / 50000), '날 수', days);
console.log('갭/σ 칸 | 몫% | 9시→장끝 | 9시→10시 | 9시→5날뒤 장끝 | 9시→10날뒤 | 장끝→5날뒤');
B.forEach((b, i) => console.log(`[${bins[i]},${bins[i + 1]})`, f(b.n / days), f(b.oc / b.n), f(b.o1 / b.n), f(b.o5 / b.n), f(b.o10 / b.n), f(b.c5 / b.n)));
console.log('갭 프로 칸 | 몫% | 9시→장끝 | 9시→10시 | 9시→5날뒤 | 9시→10날뒤');
BP.forEach((b, i) => console.log(`[${pctBins[i]},${pctBins[i + 1]})`, f(b.n / days), f(b.oc / b.n), f(b.o1 / b.n), f(b.o5 / b.n), f(b.o10 / b.n)));
