// 판 훑기 5 — 계단 손절 · 늦은 날 이익 먼저 팔기 · 마지막 날들 튀어오르면 팔기
import {mk} from './r09-mk.mjs';
export const runs = [];
const base = {stop: 0.078, preTrail: null, preDate: null, remTrail: null, remDate: null};
runs.push({label: '바탕 손절7.8 · 40장날', p: base});
for (const L of [[[0.06, 0.5], [0.10, 0.5]], [[0.065, 0.5], [0.095, 0.5]], [[0.06, 0.34], [0.08, 0.33], [0.10, 0.33]], [[0.07, 0.5], [0.09, 0.5]], [[0.05, 0.3], [0.09, 0.7]]])
  runs.push({label: '계단 ' + L.map(x => x[0] * 100 + '%:' + x[1]).join(' '), p: {...base, stop: 9, ladder: L.map(([l, f]) => ({l, f}))}});
for (const [from, g, f] of [[25, 0.10, 0.5], [30, 0.10, 0.5], [30, 0.20, 0.5], [35, 0.10, 0.5], [30, 0.05, 1]])
  runs.push({label: `${from}날부터 +${g * 100}% 에 ${f} 몫`, p: {...base, tpFrom: from, tiers: [{g, f}]}});
for (const [from, k, f] of [[36, 1, 1], [36, 1.5, 1], [38, 1, 1], [33, 1.5, 0.5], [30, 2, 0.5], [39, 0.5, 1]])
  runs.push({label: `${from}날부터 어제보다 ${k}sig 오르면 ${f} 몫`, p: {...base, spike: {from, k, f}}});
