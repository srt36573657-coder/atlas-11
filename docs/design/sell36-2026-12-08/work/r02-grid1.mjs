// r02 갈래 지도 1 — 손절 7프로 + 따라가는 손절(켜는 오름 act × 내림 폭 drop)
import {load} from '../engine.mjs'; import {evalOne, line} from './r02-lab.mjs';
load();
const acts = [0.05, 0.10, 0.15, 0.20], drops = [0.05, 0.08, 0.12, 0.16, 0.20];
for (const act of acts) for (const drop of drops) console.log(line(evalOne({label: `cut7 act${act*100} drop${drop*100}`, cut: 0.07, act, drop})));
