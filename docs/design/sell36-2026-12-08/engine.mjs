// 파는 법 서른여섯(주문 1208-0247) — 굴려 보기 엔진(모두 같은 엔진 · 같은 씨앗이면 같은 길 · 파는 법만 다름)
//   한 번 = 오르던 회사 산 날 하나(지난 진짜 값 · 산 값 = 그날 마지막 값) → 그 뒤 40장날 진짜 마지막 값 + 장 중 꼴(9시 · 10시 1분 ~ 3시 1분 · 장 끝)을 아무 수로 지음
//   파는 법(rules/*.mjs)은 때마다 값을 보고 팔지(몇 몫) 정함 · 40장날 장 끝까지 안 팔면 그때 팖 · 늘고 준 몫 = 판 값 ÷ 산 값 − 1 − 사고파는 값 0.25프로
//   쓰는 법: import {load, run} from './engine.mjs'; load(); const m = run({rule, n: 1e6, seed: 20261208, split: 'all'})
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
let D = null, C = null, POOL = null, SIG = null;
export const HMS = Object.freeze(['09:00', '10:01', '11:01', '12:01', '13:01', '14:01', '15:01', '15:30']);
const TAU = [0, 61 / 390, 121 / 390, 181 / 390, 241 / 390, 301 / 390, 361 / 390, 1];
export function load(f = path.join(HERE, 'data.json')) {
  if (D) return D;
  D = JSON.parse(fs.readFileSync(f, 'utf8'));
  C = D.close.map(a => Float64Array.from(a, v => (v > 0 ? v : NaN)));
  POOL = {train: D.ep.train, test: D.ep.test, all: [...D.ep.train.map(e => [...e, 0]), ...D.ep.test.map(e => [...e, 1])]};
  POOL.train = POOL.train.map(e => [...e, 0]); POOL.test = POOL.test.map(e => [...e, 1]);
  SIG = new Map();
  return D;
}
const sigOf = (ci, t) => { const k = ci * 100000 + t; let s = SIG.get(k); if (s != null) return s; const a = C[ci]; let m = 0, q = 0, n = 0;
  for (let j = t - 59; j <= t; j++) { const x = Math.log(a[j] / a[j - 1]); if (Number.isFinite(x)) { m += x; q += x * x; n++; } }
  s = n > 10 ? Math.max(0.005, Math.sqrt(Math.max(0, q / n - (m / n) ** 2))) : 0.02; SIG.set(k, s); return s; };
// 씨앗 → 한 번마다 따로 도는 아무 수(mulberry32) · 같은 씨앗 · 같은 차례면 늘 같은 수
const mix = (a, b) => { let h = (a ^ 0x9E3779B9) >>> 0; h = Math.imul(h ^ (b + 0x7F4A7C15), 0x85EBCA6B) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0xC2B2AE35) >>> 0; return (h ^ (h >>> 16)) >>> 0; };
const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** 한 번 굴리기 — i 번째 길(씨앗 seed) · rule = {meta, init(c), see(c, o)} → {r, days, why, k(판 때 날), split} */
export function one(rule, seed, i, pool, H = D.H) {
  const u = rng(mix(seed, i)); let spare = null;
  const nrm = () => { if (spare != null) { const z = spare; spare = null; return z; } let a = 0, b = 0; while (a <= 1e-12) a = u(); b = u(); const r = Math.sqrt(-2 * Math.log(a)); spare = r * Math.sin(2 * Math.PI * b); return r * Math.cos(2 * Math.PI * b); };
  const [ci, t, sp] = pool[Math.floor(u() * pool.length)];
  let w = u() * D.nDist.reduce((s, x) => s + x[1], 0), n = D.nDist[D.nDist.length - 1][0]; for (const [k, x] of D.nDist) { if (w < x) { n = k; break; } w -= x; }
  const a = C[ci], buy = a[t], sig = sigOf(ci, t), {a: ga, gs, sb} = D.calib;
  const c = {buy, n, sig, past: Array.from(a.subarray(t - 59, t + 1)), closes: [buy], mkt: [0], peak: buy, low: buy, held: 1, d: 0, st: {}};
  rule.init?.(c);
  let got = 0, days = 0, why = null, kLast = 0;
  const o = {d: 0, j: 0, hm: '', v: 0, dayHi: 0, dayLo: 0, prev: 0};
  for (let d = 1; d <= H; d++) {
    const pc = a[t + d - 1], cl = a[t + d], R = Math.log(cl / pc), xo = Math.log(pc) + ga * R + gs * sig * nrm(), xc = Math.log(cl);
    c.d = d; o.d = d; o.prev = pc; let x = xo, tp = 0;
    for (let j = 0; j < 8; j++) {
      if (j > 0 && j < 7) { const tj = TAU[j], m = x + (tj - tp) / (1 - tp) * (xc - x), v = sb * sig * Math.sqrt((tj - tp) * (1 - tj) / (1 - tp)); x = m + v * nrm(); tp = tj; }
      else if (j === 7) { x = xc; tp = 1; } else { x = xo; tp = 0; }
      const v = j === 7 ? cl : Math.exp(x);
      o.j = j; o.hm = HMS[j]; o.v = v; o.dayHi = j ? Math.max(o.dayHi, v) : v; o.dayLo = j ? Math.min(o.dayLo, v) : v;
      if (c.held > 1e-9) {
        const s = rule.see(c, o);
        if (s) { const f = Math.min(c.held, s.frac > 0 ? s.frac : 1); got += f * v; days += f * d; c.held -= f; why = s.why ?? why; kLast = d; }
      }
      if (v > c.peak) c.peak = v; if (v < c.low) c.low = v;
    }
    c.closes.push(cl); c.mkt.push(D.mkt[t + d]);
    if (c.held <= 1e-9) break;
    if (d === H) { got += c.held * cl; days += c.held * H; c.held = 0; why = why ?? 'H'; kLast = H; }
  }
  return {r: got / buy - 1 - D.cost, days, why: why ?? 'H', k: kLast, sp};
}
const pct = (a, q) => a[Math.min(a.length - 1, Math.max(0, Math.floor(q * (a.length - 1))))];
function stats(rs, ds, ws) {
  const n = rs.length; if (!n) return null; let s = 0, q = 0, win = 0, sd = 0; for (let i = 0; i < n; i++) { s += rs[i]; q += rs[i] * rs[i]; if (rs[i] > 0) win++; sd += ds[i]; }
  const so = Float64Array.from(rs).sort(), k5 = Math.max(1, Math.floor(n * 0.05)); let cv = 0; for (let i = 0; i < k5; i++) cv += so[i];
  const mean = s / n, r6 = x => Math.round(x * 1e6) / 1e6;
  return {n, mean: r6(mean), med: r6(pct(so, 0.5)), sd: r6(Math.sqrt(Math.max(0, q / n - mean * mean))), win: r6(win / n), days: Math.round(sd / n * 1000) / 1000, perDay: r6(s / sd),
    p5: r6(pct(so, 0.05)), cvar5: r6(cv / k5), p95: r6(pct(so, 0.95)), min: r6(so[0]), max: r6(so[n - 1]), why: Object.fromEntries([...ws.entries()].sort((a, b) => b[1] - a[1]))};
}
/** 여러 번 굴리기 — n 번 · split = all | train(2025-07-01 앞 산 날) | test(뒤) → {all, train, test} 셈 */
export function run({rule, n = 1e6, seed = 20261208, split = 'all', H} = {}) {
  load(); const pool = POOL[split]; if (!pool?.length) throw new Error('split ' + split);
  const R = [[], []], Dd = [[], []], W = [new Map(), new Map()], Ra = new Float64Array(n), Da = new Float64Array(n), Wa = new Map();
  for (let i = 0; i < n; i++) { const x = one(rule, seed, i, pool, H ?? D.H); Ra[i] = x.r; Da[i] = x.days; R[x.sp].push(x.r); Dd[x.sp].push(x.days); W[x.sp].set(x.why, (W[x.sp].get(x.why) ?? 0) + 1); Wa.set(x.why, (Wa.get(x.why) ?? 0) + 1); }
  return {rule: rule.meta ?? null, n, seed, split, all: stats(Ra, Da, Wa), train: stats(R[0], Dd[0], W[0]), test: stats(R[1], Dd[1], W[1])};
}
