// 판 훑기 12 — 미끄럼 기울기를 흔들림 3프로 위 · 아래 따로 · 흔들림 큰 회사 먼저 덜기 겹치기
import {mk} from './r09-mk.mjs';
export const runs = [];
const base = {stop: 9, preTrail: null, preDate: null, remTrail: null, remDate: null};
const G = {l1: 0.045, l2: 0.135, b1: -0.5, b2: -0.5, pw: 1, step: 0.05};
runs.push({label: '미끄럼 0.045→0.135 b −0.5', p: {...base, glide: G}});
for (const [bl, bh] of [[0, -1], [-0.25, -1], [0, -1.5], [-0.5, -1], [0, -0.5], [-0.5, -1.5]])
  runs.push({label: `기울기 아래 ${bl} · 위 ${bh}`, p: {...base, glide: {...G, b1: bl, b2: bl, b1h: bh, b2h: bh}}});
for (const [l1, l2, s0] of [[0.05, 0.14, 0.04], [0.05, 0.145, 0.05]])
  runs.push({label: `미끄럼 ${l1}→${l2} + 먼저 덜기 s0 ${s0}`, p: {...base, glide: {...G, l1, l2}, early: {s0, fmax: 1}}});
