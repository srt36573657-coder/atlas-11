// 판 훑기 3 — 손절 폭을 흔들림에 맞추기(나눔 없음) · 흔들림 큰 회사 먼저 덜기
import {mk} from './r09-mk.mjs';
export const runs = [];
const base = {stop: 0.078, preTrail: null, preDate: null, remTrail: null, remDate: null};
runs.push({label: '바탕 손절7.8 · 40장날', p: base});
for (const [s, B] of [[0.08, -1], [0.085, -1], [0.08, -0.5], [0.08, 0.5], [0.075, 0.5], [0.07, 1], [0.065, 1], [0.06, 1.5]])
  runs.push({label: `손절 ${s} + ${B}·(sig−3%)`, p: {...base, stop: s, stopB: B}});
for (const [s0, fm] of [[0.03, 1], [0.035, 1], [0.04, 1], [0.03, 0.5], [0.025, 0.5]])
  runs.push({label: `먼저 덜기 s0 ${s0} 최대 ${fm} · 손절7.8`, p: {...base, early: {s0, fmax: fm}}});
for (const [s0, fm, s] of [[0.03, 1, 0.09], [0.03, 1, 0.10], [0.035, 1, 0.09], [0.03, 0.5, 0.09]])
  runs.push({label: `먼저 덜기 s0 ${s0} 최대 ${fm} · 손절${s * 100}`, p: {...base, stop: s, early: {s0, fmax: fm}}});
