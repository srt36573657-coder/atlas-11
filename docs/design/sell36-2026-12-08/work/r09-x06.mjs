// 판 훑기 6 — 오른 뒤 손절 끌어올리기 · 넓은 떨어짐(크게 오른 뒤에만)
import {mk} from './r09-mk.mjs';
export const runs = [];
const base = {stop: 0.078, preTrail: null, preDate: null, remTrail: null, remDate: null};
for (const [g, l] of [[0.10, 0], [0.15, 0], [0.10, -0.04], [0.20, 0.05], [0.07, -0.04]])
  runs.push({label: `+${g * 100}% 넘으면 손절을 ${l * 100}% 로`, p: {...base, ratchet: {g, l}}});
for (const [tr, act] of [[0.15, 0.10], [0.20, 0.15], [0.12, 0.10], [0.25, 0.2]])
  runs.push({label: `+${act * 100}% 넘은 뒤 높은 값에서 ${tr * 100}% 떨어지면`, p: {...base, preTrail: tr, preTrailAct: act}});
