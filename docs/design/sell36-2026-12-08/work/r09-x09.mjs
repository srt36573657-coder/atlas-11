// 판 훑기 9 — 틀 다시 쓴 뒤 맞춤 확인 + 미끄럼 손절
import {mk} from './r09-mk.mjs';
export const runs = [];
const base = {stop: 9, preTrail: null, preDate: null, remTrail: null, remDate: null};
runs.push({label: 'b2 재현', p: {}});
runs.push({label: '계단 6.5/10 반반(앞 +1.33 −10.44)', p: {...base, ladder: [{l: 0.065, f: 0.5}, {l: 0.10, f: 0.5}]}});
for (const [l1, l2, b1, b2, pw] of [[0.06, 0.11, 0, 0, 1], [0.06, 0.11, -0.5, -0.5, 1], [0.065, 0.115, -0.5, -0.5, 1], [0.05, 0.12, -0.5, -0.5, 1], [0.06, 0.11, -0.5, -0.5, 0.7], [0.06, 0.11, -0.5, -0.5, 1.5], [0.07, 0.11, -0.5, -0.5, 1]])
  runs.push({label: `미끄럼 ${l1}→${l2} b ${b1}/${b2} 굽이 ${pw}`, p: {...base, glide: {l1, l2, b1, b2, pw, step: 0.05}}});
