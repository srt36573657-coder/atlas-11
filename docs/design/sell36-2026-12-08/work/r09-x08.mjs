// 판 훑기 8 — 겹치기: 계단 손절(흔들림 맞춤) + 흔들림 큰 회사 먼저 덜기
import {mk} from './r09-mk.mjs';
export const runs = [];
const base = {stop: 9, preTrail: null, preDate: null, remTrail: null, remDate: null};
const lad = (a, b2, lb = 0, f = 0.5) => [{l: a, f, lb}, {l: b2, f: 1 - f, lb}];
runs.push({label: '계단 6.5/10 반반', p: {...base, ladder: lad(0.065, 0.10)}});
runs.push({label: '계단 6.5/10 반반 · lb −0.5', p: {...base, ladder: lad(0.065, 0.10, -0.5)}});
runs.push({label: '계단 7/10.5 반반 · lb −0.5', p: {...base, ladder: lad(0.07, 0.105, -0.5)}});
runs.push({label: '계단 7/10.5 반반 · lb −1', p: {...base, ladder: lad(0.07, 0.105, -1)}});
runs.push({label: '계단 6.5/10 · 먼저 덜기 0.03', p: {...base, ladder: lad(0.065, 0.10), early: {s0: 0.03, fmax: 1}}});
runs.push({label: '계단 7.5/11 · 먼저 덜기 0.03', p: {...base, ladder: lad(0.075, 0.11), early: {s0: 0.03, fmax: 1}}});
runs.push({label: '계단 7.5/11 lb−0.5 · 먼저 덜기 0.03', p: {...base, ladder: lad(0.075, 0.11, -0.5), early: {s0: 0.03, fmax: 1}}});
runs.push({label: '계단 8/12 lb−0.5 · 먼저 덜기 0.025', p: {...base, ladder: lad(0.08, 0.12, -0.5), early: {s0: 0.025, fmax: 1}}});
runs.push({label: '계단 9/13 · 먼저 덜기 0.02', p: {...base, ladder: lad(0.09, 0.13), early: {s0: 0.02, fmax: 1}}});
