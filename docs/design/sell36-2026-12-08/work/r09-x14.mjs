// 판 훑기 14 — 산 뒤 흔들림으로 sig 고쳐 쓰기 · 마지막 날 튀어오를 때 값 고르기
import {mk} from './r09-mk.mjs';
export const runs = [];
const base = {stop: 9, preTrail: null, preDate: null, remTrail: null, remDate: null};
const G = {l1: 0.045, l2: 0.135, b1: -0.5, b2: -0.5, pw: 1, step: 0.05};
for (const w of [1, 3]) runs.push({label: `sig 고쳐 쓰기 무게 ${w}`, p: {...base, glide: G, sigUpd: w}});
for (const [from, k] of [[38, 0.5], [39, 0.3], [39, 0.8], [38, 1]])
  runs.push({label: `${from}날부터 어제보다 ${k}sig 오르면 모두`, p: {...base, glide: G, spike: {from, k, f: 1}}});
