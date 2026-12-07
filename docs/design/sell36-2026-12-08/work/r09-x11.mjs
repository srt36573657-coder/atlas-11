// 판 훑기 11 — 미끄럼(0.045→0.135 b −0.5) 위에: 떨어짐 미끄럼 · 한 걸음 크기 · 9시 빼기
import {mk} from './r09-mk.mjs';
export const runs = [];
const base = {stop: 9, preTrail: null, preDate: null, remTrail: null, remDate: null};
const G = {l1: 0.045, l2: 0.135, b1: -0.5, b2: -0.5, pw: 1, step: 0.05};
runs.push({label: '미끄럼 0.045→0.135', p: {...base, glide: G}});
for (const [pa, t1, t2, tk] of [[0.10, 0.10, 0.25, 0], [0.10, 0.12, 0.30, 0.3], [0.15, 0.15, 0.30, 0], [0.05, 0.10, 0.20, 0.5]])
  runs.push({label: `+ 떨어짐 미끄럼 +${pa * 100}% 뒤 ${t1}→${t2} 남김 ${tk}`, p: {...base, glide: {...G, pa, t1, t2, tk}}});
for (const step of [0.02, 0.1, 0.2])
  runs.push({label: `한 걸음 ${step}`, p: {...base, glide: {...G, step}}});
runs.push({label: '9시엔 나눠 팔지 않음', p: {...base, glide: {...G, jMin: 1}}});
