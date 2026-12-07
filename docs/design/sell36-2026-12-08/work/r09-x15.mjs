// 판 훑기 15 — 마지막 날 튀어오를 때 팔기 좁히기
import {mk} from './r09-mk.mjs';
export const runs = [];
const base = {stop: 9, preTrail: null, preDate: null, remTrail: null, remDate: null};
const G = {l1: 0.045, l2: 0.135, b1: -0.5, b2: -0.5, pw: 1, step: 0.05};
for (const [from, k] of [[39, 0], [39, 0.15], [38, 0.3], [37, 0.3], [38, 0.2]])
  runs.push({label: `${from}날부터 어제보다 ${k}sig 오르면 모두`, p: {...base, glide: G, spike: {from, k, f: 1}}});
