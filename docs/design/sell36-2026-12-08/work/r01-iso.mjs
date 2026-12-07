// r01 같은 꼬리에서 견주기 — 꼴마다 선 L 을 반씩 나눠 찾아(train 5만 번 · seed 20261208) cvar5 가 목표(기본 −10.45프로)에 닿게 한 뒤 mean 을 견준다
//   쓰는 법: node work/r01-iso.mjs [target=-0.1045]
import {load, run} from '../engine.mjs';
import {mk} from './r01-lab.mjs';
import fs from 'node:fs';
const target = +(process.argv[2] ?? -0.1045);
const shapes = [
  ['한 선(한 시간마다)', L => ({cut: L, nUse: 'none'})],
  ['장 끝 선(L−0.6) + 한 시간 선(L)', L => ({cut: L - 0.006, chk: 'c', dis: L, nUse: 'none'})],
  ['9시만 좁게(L−1.3) + 한 시간 선(L)', L => ({cut: L, line9: L - 0.013, nUse: 'none'})],
  ['한 선 + 정한 날 −4프로 밑이면', L => ({cut: L, nUse: 'lose', nTh: -0.04})],
  ['한 선 + 정한 날 뒤 1.5 넓게', L => ({cut: L, cut2: L + 0.015, nUse: 'none'})],
  ['(갈래 밖) 두 선 반씩 L±1', L => ({nUse: 'none', ladder: [[L - 0.01, 0.5], [L + 0.01, 0.5]]})],
];
load();
const p = x => (x * 100).toFixed(2);
for (const [name, f] of shapes) {
  let lo = 0.05, hi = 0.11, best = null;
  for (let it = 0; it < 9; it++) {
    const L = (lo + hi) / 2, x = run({rule: mk(f(L)), n: 50000, seed: 20261208, split: 'train'}).train;
    if (x.cvar5 >= target) { lo = L; best = {L, ...x}; } else hi = L;
  }
  const row = {iso: name, target, L: best?.L, mean: best?.mean, cvar5: best?.cvar5, win: best?.win, days: best?.days};
  fs.appendFileSync(new URL('./r01-log.jsonl', import.meta.url), JSON.stringify(row) + '\n');
  console.log(name.padEnd(30), 'L', p(best.L), 'mean', p(best.mean), 'cvar5', p(best.cvar5), 'win', p(best.win), 'days', best.days);
}
