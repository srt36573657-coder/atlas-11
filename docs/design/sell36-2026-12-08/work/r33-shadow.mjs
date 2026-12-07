// r33 그림자 격자: 엔진 길을 한 번(5만 번)만 지으면서 여러 파는 법을 나란히 굴린다
//   바탕 법은 「안 팔고 40장날 들기」(엔진이 늘 40날 끝까지 때마다 부름) → 각 법은 제 몫(held) · 판 돈을 따로 셈
//   같은 길 · 같은 때 값이라 엔진에 따로 넣어 돌린 값과 똑같다(엔진의 아무 수는 파는 법과 상관없이 길마다 정해짐)
//   쓰는 법: node work/r33-shadow.mjs <단> '<설명>' <법들.json> [n=50000] [split=train] [seed=20261208]
import {load, run} from '../engine.mjs';
import {make} from './r33-lab.mjs';
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const [step, desc, vf, n = '50000', split = 'train', seed = '20261208'] = process.argv.slice(2);
const VS = JSON.parse(fs.readFileSync(vf, 'utf8')); // [{name, P}]
const COST = 0.0025, H = 40;
const rules = VS.map(v => make(v.P));
const out = VS.map(() => ({r: [], d: [], why: new Map()}));
let cur = null;
const fin = () => { if (!cur) return; for (let k = 0; k < cur.length; k++) { const s = cur[k]; out[k].r.push(s.got / s.buy - 1 - COST); out[k].d.push(s.days); out[k].why.set(s.why, (out[k].why.get(s.why) ?? 0) + 1); } cur = null; };
const wrap = {
  meta: {id: 'shadow'},
  init(c) { fin(); cur = rules.map(R => { const cv = Object.create(c); cv.st = {}; cv.held = 1; R.init(cv); return {cv, got: 0, days: 0, buy: c.buy, why: 'H', done: false}; }); },
  see(c, o) {
    for (let k = 0; k < cur.length; k++) {
      const s = cur[k]; if (s.done) continue;
      const cv = s.cv, x = rules[k].see(cv, o);
      if (x) { const f = Math.min(cv.held, x.frac > 0 ? x.frac : 1); s.got += f * o.v; s.days += f * o.d; cv.held -= f; s.why = x.why ?? s.why; if (cv.held <= 1e-9) s.done = true; }
      if (!s.done && o.d === H && o.j === 7) { s.got += cv.held * o.v; s.days += cv.held * H; cv.held = 0; s.done = true; }
    }
    return null;
  },
};
load(); const t0 = Date.now(); const base = run({rule: wrap, n: +n, seed: +seed, split}); fin(); const ms = Date.now() - t0;
const pct = (a, q) => a[Math.min(a.length - 1, Math.max(0, Math.floor(q * (a.length - 1))))];
function stats(rs, ds) { const N = rs.length; let s = 0, w = 0, sd = 0; for (let i = 0; i < N; i++) { s += rs[i]; if (rs[i] > 0) w++; sd += ds[i]; } const so = Float64Array.from(rs).sort(); const k5 = Math.max(1, Math.floor(N * 0.05)); let cv = 0; for (let i = 0; i < k5; i++) cv += so[i];
  return {n: N, mean: s / N, med: pct(so, 0.5), win: w / N, days: sd / N, perDay: s / sd, p5: pct(so, 0.05), cvar5: cv / k5}; }
const p = v => (v * 100).toFixed(2);
const res = VS.map((v, k) => ({name: v.name, P: v.P, ...stats(out[k].r, out[k].d), why: Object.fromEntries([...out[k].why.entries()].sort((a, b) => b[1] - a[1]))}));
const b3 = base[split];
console.log(`단 ${step} | ${desc} | 바탕(40날 들기) mean ${p(b3.mean)} cvar5 ${p(b3.cvar5)} | ${ms}ms`);
for (const x of [...res].sort((a, b) => b.mean - a.mean)) console.log(`${x.cvar5 >= -0.105 ? 'OK' : 'NO'} ${x.name.padEnd(34)} mean ${p(x.mean).padStart(6)} cvar5 ${p(x.cvar5).padStart(7)} win ${p(x.win)} days ${x.days.toFixed(2)} med ${p(x.med)} p5 ${p(x.p5)} ${JSON.stringify(x.why)}`);
fs.appendFileSync(path.join(HERE, 'r33-shadow-log.jsonl'), JSON.stringify({step, desc, n: +n, split, seed: +seed, ms, res}) + '\n');
