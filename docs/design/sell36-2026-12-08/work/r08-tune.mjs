// r08 맞추기 — 꼴마다 첫 손절 s0 를 반으로 나눠 찾기로 움직여 train cvar5 를 목표(기본 −10.47프로)에 맞춘 뒤 평균을 본다
// 쓰는 법: node work/r08-tune.mjs '<JSON 배열: 꼴 여럿(s0 는 무시)>' [목표 cvar=-0.1047] [lo=0.05] [hi=0.12]
import {load, run} from '../engine.mjs';
import {make} from './r08-lab.mjs';
const cfgs = JSON.parse(process.argv[2]);
const target = +(process.argv[3] ?? -0.1047), LO = +(process.argv[4] ?? 0.05), HI = +(process.argv[5] ?? 0.12);
load();
const p = x => (x * 100).toFixed(2);
const ev = P => run({rule: make(P), n: 50000, seed: 20261208, split: 'train'}).train;
for (const base of cfgs) {
  let lo = LO, hi = HI, best = null;
  for (let it = 0; it < 9; it++) {
    const s0 = (lo + hi) / 2, m = ev({...base, s0});
    if (m.cvar5 >= target) { lo = s0; if (!best || m.mean > best.m.mean || true) best = {s0, m}; } else hi = s0;
  }
  if (!best) { console.log('못 맞춤', JSON.stringify(base)); continue; }
  const m = best.m;
  console.log(`s0 ${best.s0.toFixed(4)} mean ${p(m.mean)} cvar5 ${p(m.cvar5)} win ${p(m.win)} days ${m.days.toFixed(2)} med ${p(m.med)} p5 ${p(m.p5)} | ${JSON.stringify(base)}`);
}
