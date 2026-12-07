// r17 진단 2 — 갭/σ 를 잘게 나눠 몇 번 · 그날 9시→장끝 · 9시→10시 · 9시→40날째 장끝(남은 길) 을 센다(팔지 않음 · 길 끝난 뒤에만 셈)
import {load, run} from '../engine.mjs';
const bins = [-99, -2, -1.6, -1.4, -1.2, -1.1, -1.0, -0.9, -0.8, -0.6, 0, 99];
const B = bins.slice(1).map(() => ({n: 0, oc: 0, o1: 0, oH: 0, oH2: 0, worst: 0}));
const rule = {
  meta: {id: 'diag2'},
  init(c) { c.st.O = []; c.st.T1 = []; c.st.P = []; c.st.C = []; },
  see(c, o) {
    if (o.j === 0) { c.st.O[o.d] = o.v; c.st.P[o.d] = o.prev; }
    if (o.j === 1) c.st.T1[o.d] = o.v;
    if (o.j === 7) { c.st.C[o.d] = o.v; if (o.d === 40) { const {O, T1, P, C} = c.st;
      for (let d = 1; d <= 40; d++) { const z = Math.log(O[d] / P[d]) / c.sig; let k = 0; while (z >= bins[k + 1]) k++; const b = B[Math.min(k, B.length - 1)];
        b.n++; b.oc += Math.log(C[d] / O[d]); b.o1 += Math.log(T1[d] / O[d]); const h = Math.log(C[40] / O[d]); b.oH += h; b.oH2 += h * h; if (h < -0.15) b.worst++; } } }
    return null;
  },
};
load(); run({rule, n: 50000, seed: 20261208, split: 'train'});
const f = x => (x * 100).toFixed(2);
console.log('갭/σ 칸 | 날 수 | 9시→장끝 | 9시→10시 | 9시→40날째 | 그 흔들림 | 40날째 −15% 아래 몫');
B.forEach((b, i) => console.log(`[${bins[i]},${bins[i + 1]})`, b.n, f(b.oc / b.n), f(b.o1 / b.n), f(b.oH / b.n), f(Math.sqrt(b.oH2 / b.n - (b.oH / b.n) ** 2)), f(b.worst / b.n)));
