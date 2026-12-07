// 판 훑기 7 — 날짜 따라 손절 폭 · 시장 무너진 다음 날 손절 넓히기
import {mk} from './r09-mk.mjs';
export const runs = [];
const base = {stop: 0.078, preTrail: null, preDate: null, remTrail: null, remDate: null};
for (const [l0, l1] of [[0.07, 0.10], [0.065, 0.11], [0.09, 0.065], [0.075, 0.09], [0.07, 0.12]])
  runs.push({label: `손절 1날 ${l0} → 40날 ${l1}`, p: {...base, stopT: {d0: 1, l0, d1: 40, l1}}});
for (const [m, w] of [[-0.02, 0.03], [-0.02, 0.06], [-0.015, 0.04], [-0.03, 0.1]])
  runs.push({label: `어제 시장 ${m * 100}% 아래면 손절 +${w * 100}%`, p: {...base, mktWiden: {m, w}}});
