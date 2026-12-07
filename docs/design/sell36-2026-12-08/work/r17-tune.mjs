// r17 같은 꼬리 견줌 — 꼴(설정) 하나마다 손절 값 하나(key)를 반으로 쪼개 찾아 train cvar5 가 과녁(target)에 닿게 맞춘 뒤 mean 을 견준다
// 쓰는 법: node work/r17-tune.mjs '<JSON 배열: 설정 여럿>' key lo hi [target=-0.1035] [n=50000]
import {load, run} from '../engine.mjs';
import {make} from './r17-lab.mjs';
const [cfgJ, key = 'stop', lo0 = '0.05', hi0 = '0.12', tgt = '-0.1035', nn = '50000'] = process.argv.slice(2);
const cfgs = JSON.parse(cfgJ), target = +tgt, n = +nn;
load();
const p = x => (x * 100).toFixed(3);
const ev = cfg => run({rule: make(cfg), n, seed: 20261208, split: 'train'}).train;
for (const cfg of cfgs) {
  let lo = +lo0, hi = +hi0, best = null;
  // 넓을수록(key 클수록) 꼬리가 나빠진다고 보고 반으로 쪼갬 — cvar5 ≥ target 인 가장 넓은 값
  for (let it = 0; it < 9; it++) {
    const mid = Math.round((lo + hi) / 2 * 10000) / 10000, x = ev({...cfg, [key]: mid});
    if (x.cvar5 >= target) { lo = mid; if (!best || mid > best.v) best = {v: mid, x}; } else hi = mid;
    if (hi - lo < 0.0006) break;
  }
  if (!best) { console.log(JSON.stringify(cfg), key, '과녁에 못 닿음(lo 에서도 꼬리 나쁨)'); continue; }
  const x = best.x;
  console.log([JSON.stringify(cfg), key, best.v, 'mean', p(x.mean), 'cvar5', p(x.cvar5), 'win', p(x.win), 'days', x.days.toFixed(2), 'med', p(x.med), 'p5', p(x.p5), JSON.stringify(x.why)].join(' '));
}
