// r02 같은 꼬리에서 견주기 — 꼴마다 손절 시작 값(lad.start 또는 cut 또는 cutLin[0])을 옮겨 train cvar5 를 목표(−10.40)에 맞춘 뒤 mean 을 본다
//   node work/r02-front.mjs <목록.json> [목표=-0.104] [seeds=20261208]
import fs from 'node:fs'; import {load, run} from '../engine.mjs'; import {makeRule} from './r02-lab.mjs';
load();
const list = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')); const target = +(process.argv[3] ?? -0.104); const seeds = (process.argv[4] ?? '20261208').split(',').map(Number);
const f = x => (x * 100).toFixed(2).padStart(6);
const withShift = (p, s) => { const q = structuredClone(p); if (q.lad) q.lad.start += s; else if (q.cutLin) q.cutLin[0] += s; else q.cut += s; return q; };
const ev = (p, seed) => run({rule: makeRule(p), n: 50000, seed, split: 'train'}).train;
for (const p of list) {
  const out = [];
  for (const seed of seeds) {
    let lo = -0.03, hi = 0.03, best = null;
    // cvar5 는 손절이 넓을수록(시작 값이 클수록) 나빠진다 → 목표에 닿는 가장 넓은 값을 반 갈라 찾기
    for (let it = 0; it < 7; it++) { const mid = (lo + hi) / 2; const r = ev(withShift(p, mid), seed); if (r.cvar5 >= target) { best = {s: mid, r}; lo = mid; } else hi = mid; }
    out.push(best ? `seed ${seed} shift ${(best.s * 100).toFixed(2)} mean ${f(best.r.mean)} cvar5 ${f(best.r.cvar5)} win ${f(best.r.win)} days ${best.r.days}` : `seed ${seed} none`);
  }
  console.log((p.label ?? '').padEnd(36), out.join(' | '));
}
