// 판 훑기 13 — 미끄럼 위에: 조각은 늦은 때만 · 오를 때 먼저 팔기 · 마지막 날 튀어오를 때
import {mk} from './r09-mk.mjs';
export const runs = [];
const base = {stop: 9, preTrail: null, preDate: null, remTrail: null, remDate: null};
const G = {l1: 0.045, l2: 0.135, b1: -0.5, b2: -0.5, pw: 1, step: 0.05};
for (const jMin of [4, 7]) runs.push({label: `조각은 때 ${jMin} 부터`, p: {...base, glide: {...G, jMin}}});
for (const T of [[{g: 0.15, f: 0.2}], [{g: 0.30, f: 0.2}], [{g: 0.50, f: 0.3}], [{g: 0.30, f: 0.2}, {g: 0.6, f: 0.2}]])
  runs.push({label: '오를 때 ' + T.map(t => `+${t.g * 100}%:${t.f}`).join(' '), p: {...base, glide: G, tiers: T}});
for (const [from, k] of [[39, 0.5], [40, 0.3], [40, 0]])
  runs.push({label: `${from}날부터 어제보다 ${k}sig 오르면 모두`, p: {...base, glide: G, spike: {from, k, f: 1}}});
