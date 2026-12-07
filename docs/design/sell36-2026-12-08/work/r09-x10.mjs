// 판 훑기 10 — 미끄럼 손절의 띠 넓이 · 흔들림 기울기(시작 · 끝 따로)
import {mk} from './r09-mk.mjs';
export const runs = [];
const base = {stop: 9, preTrail: null, preDate: null, remTrail: null, remDate: null};
for (const [l1, l2, b1, b2] of [[0.04, 0.13, -0.5, -0.5], [0.03, 0.14, -0.5, -0.5], [0.05, 0.14, -0.5, -0.5], [0.04, 0.15, -0.5, -0.5],
  [0.05, 0.12, -1, -1], [0.05, 0.12, -1, 0], [0.05, 0.12, 0, -1], [0.05, 0.12, -1, -2], [0.05, 0.12, -0.5, -1.5]])
  runs.push({label: `미끄럼 ${l1}→${l2} b ${b1}/${b2}`, p: {...base, glide: {l1, l2, b1, b2, pw: 1, step: 0.05}}});
