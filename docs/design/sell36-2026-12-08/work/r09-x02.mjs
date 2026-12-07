// 판 훑기 2 — 손절 + 40장날 바탕에 이익 먼저 팔기(얼마 · 몇 몫) · 손절을 장 끝에만 볼 때
import {mk} from './r09-mk.mjs';
export const runs = [];
const base = {stop: 0.07, preTrail: null, preDate: null, remTrail: null, remDate: null};
runs.push({label: '바탕 손절7 · 40장날', p: base});
runs.push({label: '바탕 손절7(장 끝만) · 40장날', p: {...base, stopJ: 'close'}});
runs.push({label: '바탕 손절6(장 끝만) · 40장날', p: {...base, stop: 0.06, stopJ: 'close'}});
for (const g of [0.03, 0.05, 0.08, 0.12, 0.20]) for (const f of [0.5, 1])
  runs.push({label: `손절7 · +${g * 100}% 에 ${f} 몫`, p: {...base, tiers: [{g, f}]}});
