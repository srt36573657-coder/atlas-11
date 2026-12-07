// 판 훑기 4 — 손절의 때: 장 끝 얕은 선 + 장 중 깊은 선 · 하루 무너짐 · 장 중에 건드리면 반만
import {mk} from './r09-mk.mjs';
export const runs = [];
const base = {stop: 0.078, preTrail: null, preDate: null, remTrail: null, remDate: null};
runs.push({label: '바탕 손절7.8(장 중) · 40장날', p: base});
for (const [s, dp] of [[0.06, 0.10], [0.06, 0.12], [0.07, 0.10], [0.07, 0.12], [0.05, 0.10], [0.065, 0.11]])
  runs.push({label: `장 끝 ${s} + 장 중 깊은 ${dp}`, p: {...base, stop: s, stopJ: 'close', deep: dp}});
for (const [s, dd] of [[0.07, 0.06], [0.07, 0.08], [0.06, 0.08], [0.07, 0.10]])
  runs.push({label: `장 끝 ${s} + 하루 무너짐 ${dd}`, p: {...base, stop: s, stopJ: 'close', dayDrop: dd}});
for (const [s, h] of [[0.07, 0.5], [0.075, 0.5], [0.07, 0.33]])
  runs.push({label: `손절 ${s}: 장 중 ${h} 몫 · 장 끝 나머지`, p: {...base, stop: s, stopJ: 'close', halfStop: h}});
