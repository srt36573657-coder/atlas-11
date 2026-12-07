// r32 일꾼 실험대 — 「새 높은 값이 안 나온 날 수」 갈래
// 한 번 부르면 train 5만 번 한 번(씨앗 20261208)만 돈다 · 결과는 work/r32-log.jsonl 에 한 줄 덧붙임
// 쓰는 법: node work/r32-lab.mjs <단 번호> '<바꾼 것>' '<P json>' [n=50000] [seed=20261208] [split=train]
import {load, run} from '../engine.mjs';
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));

// P — 갈래의 손잡이
//  m        : 새 높은 값이 안 나온 날 수(이만큼 되면 판다)
//  hi       : 'close' 장 끝 값으로만 높은 값을 셈 · 'intra' 때마다 값(9시~장 끝 모두)으로 셈
//  sell     : 'close' 그날 장 끝에 판다 · 'open' 다음 날 9시에 판다
//  eps      : 새 높은 값으로 칠 문턱(높은 값 × (1+eps) 이상이면 새 높은 값 · 음수면 가까이만 가도 침)
//  stop     : 손절선(산 값 × stop) · 0 이면 없음
//  stopMode : 'hour' 때마다 · 'close' 장 끝에 보고 장 끝에 · 'nextopen' 장 끝에 보고 다음 날 9시
//  nMode    : 'ignore' 정한 날 안 봄 · 'gate' 정한 날 앞에는 날 수 규칙을 쉼 · 'date' 정한 날 9시에 판다
//             'dateK' 정한 날 9시에 — 최근 nk 날 안에 새 높은 값이 없으면 판다(있으면 계속)
//  mWin/mLose/wx : 이익(높은 값이 산 값 × (1+wx) 이상)이면 mWin · 아니면 mLose (둘 다 있으면 m 대신)
//  be/beAt  : 높은 값이 산 값 × (1+beAt) 에 닿으면 손절선을 산 값 × (1+be) 로 올림
//  firstK   : 산 뒤 첫 firstK 날 안에 한 번도 산 값 위로 장 끝이 못 가면 판다(0 = 안 씀)
//  maxD     : 이 날 장 끝에 다 판다(40 = 엔진 끝날)
export function make(P) {
  const p = {m: 3, hi: 'close', sell: 'close', eps: 0, stop: 0, stopMode: 'hour', nMode: 'ignore', nk: 2, mWin: 0, mLose: 0, wx: 0,
    be: null, beAt: 0, firstK: 0, maxD: 40, sigK: 0, sigFloor: 0, sigCap: 1, half: null, ...P};
  return {
    meta: {id: 'r32x', name: 'lab', idea: '', params: p},
    init(c) {
      const s = c.st; s.hi = c.buy; s.L = 0; s.due = null; s.sl = 0; s.half = false;
      if (p.past) { const a = c.past, w = Math.min(a.length, p.past); for (let k = a.length - w; k < a.length; k++) if (a[k] > s.hi) { s.hi = a[k]; s.L = k - (a.length - 1); } }
      if (p.sigK > 0) { const w = Math.min(p.sigCap, Math.max(p.sigFloor, p.sigK * c.sig)); s.sl = c.buy * (1 - w); }
      else if (p.stop > 0) s.sl = c.buy * p.stop;
      s.up = false; // 장 끝이 산 값 위로 간 적
    },
    see(c, o) {
      const s = c.st, d = o.d;
      if (o.j === 0 && s.due) { const w = s.due; s.due = null; return {why: w}; }
      if (p.nMode === 'date' && o.j === 0 && d >= c.n) return {why: 'd'};
      if (p.nMode === 'dateK' && o.j === 0 && d === c.n && d - s.L >= p.nk) return {why: 'd'};
      if (s.sl && p.stopMode === 'hour' && o.v <= s.sl && !(p.skip9 && o.j === 0)) return {why: 'c'};
      if (p.stopC && o.j === 7 && o.v <= c.buy * p.stopC) return {why: 'k'};
      if (p.hi === 'intra' && o.v >= s.hi * (1 + p.eps)) s.L = d;
      if (p.hi === 'intra' && o.v > s.hi) s.hi = o.v;
      if (p.ddHour && o.j !== 7 && p.hi === 'close' && p.mWin && s.hi > c.buy && d - s.L >= p.mWin && o.v <= s.hi * (1 - p.dd)) return {why: 'm'};
      if (p.tier2 && o.j === 7 && s.hi > c.buy && d - s.L >= p.tier2[0] && o.v <= s.hi * (1 - p.tier2[1]) && !(o.v > s.hi)) return {why: 'n'};
      if (o.j !== 7) return null;
      // 장 끝
      if (p.hi === 'close' && o.v >= s.hi * (1 + p.eps)) s.L = d;
      if (p.hi === 'close' && o.v > s.hi) s.hi = o.v;
      if (o.v > c.buy) s.up = true;
      if (p.be != null && s.hi >= c.buy * (1 + p.beAt)) s.sl = Math.max(s.sl, c.buy * (1 + p.be));
      if (s.sl && p.stopMode !== 'hour' && o.v <= s.sl) { if (p.stopMode === 'close') return {why: 'c'}; s.due = 'c'; return null; }
      if (d >= p.maxD) return {why: 'x'};
      if (p.firstK && d >= p.firstK && !s.up) { if (p.sell === 'close') return {why: 'f'}; s.due = 'f'; return null; }
      if (p.nMode === 'gate' && d < c.n) return null;
      const m = p.mWin || p.mLose ? (s.hi > c.buy * (1 + p.wx) ? p.mWin : p.mLose) : p.m;
      const dd = p.ddK ? p.ddK * c.sig : (p.ddL != null && !(s.hi > c.buy * (1 + p.wx)) ? p.ddL : p.dd);
      if (m && d - s.L >= m && (!dd || o.v <= s.hi * (1 - dd))) {
        if (p.half && !s.half) { s.half = true; if (p.sell === 'close') return {why: 'h', frac: p.half}; s.due = 'h'; return null; }
        if (p.sell === 'close') return {why: 'm'}; s.due = 'm'; return null;
      }
      return null;
    },
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [step, what, pj, n = '50000', seed = '20261208', split = 'train'] = process.argv.slice(2);
  const P = JSON.parse(pj || '{}'); const rule = make(P);
  load(); const t0 = Date.now(); const m = run({rule, n: +n, seed: +seed, split}); const x = m[split];
  const pc = v => (v * 100).toFixed(2);
  const rec = {step: +step, what, P, n: +n, seed: +seed, split, mean: x.mean, cvar5: x.cvar5, win: x.win, days: x.days, perDay: x.perDay, med: x.med, p5: x.p5, sd: x.sd, why: x.why, ms: Date.now() - t0};
  fs.appendFileSync(path.join(HERE, 'r32-log.jsonl'), JSON.stringify(rec) + '\n');
  console.log(`단${step} | ${what} | mean ${pc(x.mean)} cvar5 ${pc(x.cvar5)} win ${pc(x.win)} days ${x.days} perDay ${pc(x.perDay)} med ${pc(x.med)} p5 ${pc(x.p5)} | ${JSON.stringify(x.why)} | ${rec.ms}ms`);
}
