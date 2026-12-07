// r26 — 모르는 칸(null)에 얼마나 자주 들어가나 · 들어간 길의 결과
import * as L from './r26-lib.mjs';
import fs from 'node:fs';
const {P, tab: t0} = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), tab = Float64Array.from(t0, x => (x == null ? NaN : x));
const S = L.loadSet(2097152, 60000), pre = L.prepR(S, P), {N, V} = S, {cell, hk} = pre, T = 320;
let paths = 0, visits = 0, alive = 0; const firstUnkDay = new Array(41).fill(0);
for (let p = 0; p < N; p++) { const b = p * T; let h = 1, hit = false;
  for (let t = 0; t < T - 1; t++) { const k = hk[b + t]; if (k < h) h = k; if (h <= 1e-9) break; alive++; const x = tab[cell[b + t]]; if (!Number.isFinite(x)) { visits++; if (!hit) { hit = true; paths++; firstUnkDay[1 + (t >> 3)]++; } } else if (x < P.th) break; } }
console.log('paths touching unknown', paths, (paths / N * 100).toFixed(1) + '%', 'unknown visits', visits, 'of alive slots', alive, (visits / alive * 100).toFixed(2) + '%');
console.log('first unknown day hist', firstUnkDay.map((x, i) => x ? i + ':' + x : '').filter(Boolean).join(' '));
