// r02 갈래 지도 2 — σ 따라 손절 폭 바꾸기: 손절 = a − b × σ(따라가는 손절 없이 먼저 바닥 모양만)
import {load} from '../engine.mjs'; import {evalOne, line} from './r02-lab.mjs';
load();
for (const b of [0.3, 0.5, 0.7, 1.0, 1.4]) for (const a of [0.085, 0.09, 0.095, 0.10, 0.105, 0.11]) {
  const r = evalOne({label: `cutLin a${(a*100).toFixed(1)} b${b}`, cutLin: [a, b], cutMin: 0.03, cutMax: 0.20});
  if (r.cvar5 > -0.112 && r.cvar5 < -0.098) console.log(line(r));
}
