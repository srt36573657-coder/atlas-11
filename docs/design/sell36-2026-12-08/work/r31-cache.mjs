// r31 살핌 도구 — 엔진으로 길을 한 번 지어 기억해 두고(파는 법과 길은 따로라 같은 씨앗이면 같은 길) · 엔진과 똑같은 차례로 파는 법을 다시 굴린다
import {load, run} from '../engine.mjs';
export const HMS = ['09:00', '10:01', '11:01', '12:01', '13:01', '14:01', '15:01', '15:30'];
const H = 40, J = 8, COST = 0.0025;
export function buildCache(seed = 20261208, n = 50000, split = 'train') {
  load();
  const V = new Float32Array(n * H * J), MK = new Float32Array(n * (H + 1)), BUY = new Float64Array(n), N = new Int8Array(n), SIG = new Float32Array(n), PAST = new Float32Array(n * 60), CL = new Float64Array(n * (H + 1));
  let i = -1;
  const rec = {meta: {id: 'rec'}, init(c) { i++; BUY[i] = c.buy; N[i] = c.n; SIG[i] = c.sig; for (let k = 0; k < 60; k++) PAST[i * 60 + k] = c.past[k]; CL[i * (H + 1)] = c.buy; },
    see(c, o) { V[(i * H + (o.d - 1)) * J + o.j] = o.v / c.buy; if (o.j === 7) CL[i * (H + 1) + o.d] = o.v; if (o.d === H && o.j === 7) for (let k = 0; k < H; k++) MK[i * (H + 1) + k] = c.mkt[k]; return null; }};
  const m = run({rule: rec, n, seed, split});
  return {n, V, MK, BUY, N, SIG, PAST, CL, check: m};
}
// 엔진 one() 과 같은 차례(값은 산 값 대비로 기억했으니 v = buy × V)
export function simulate(rule, K, keep = false) {
  const {n, V, MK, BUY, N, SIG, PAST, CL} = K;
  const rs = new Float64Array(n), ds = new Float64Array(n), ws = new Map(), whyArr = keep ? new Array(n) : null, kArr = keep ? new Int8Array(n) : null;
  const o = {d: 0, j: 0, hm: '', v: 0, dayHi: 0, dayLo: 0, prev: 0};
  for (let i = 0; i < n; i++) {
    const buy = BUY[i];
    const c = {buy, n: N[i], sig: SIG[i], past: Array.from(PAST.subarray(i * 60, i * 60 + 60)), closes: [buy], mkt: [0], peak: buy, low: buy, held: 1, d: 0, st: {}};
    rule.init?.(c);
    let got = 0, days = 0, why = null, kLast = 0;
    for (let d = 1; d <= H; d++) {
      const pc = CL[i * (H + 1) + d - 1], cl = CL[i * (H + 1) + d];
      c.d = d; o.d = d; o.prev = pc;
      for (let j = 0; j < J; j++) {
        const v = j === 7 ? cl : buy * V[(i * H + d - 1) * J + j];
        o.j = j; o.hm = HMS[j]; o.v = v; o.dayHi = j ? Math.max(o.dayHi, v) : v; o.dayLo = j ? Math.min(o.dayLo, v) : v;
        if (c.held > 1e-9) { const s = rule.see(c, o); if (s) { const f = Math.min(c.held, s.frac > 0 ? s.frac : 1); got += f * v; days += f * d; c.held -= f; why = s.why ?? why; kLast = d; } }
        if (v > c.peak) c.peak = v; if (v < c.low) c.low = v;
      }
      c.closes.push(cl); c.mkt.push(MK[i * (H + 1) + d]);
      if (c.held <= 1e-9) break;
      if (d === H) { got += c.held * cl; days += c.held * H; c.held = 0; why = why ?? 'H'; kLast = H; }
    }
    rs[i] = got / buy - 1 - COST; ds[i] = days; const w = why ?? 'H'; ws.set(w, (ws.get(w) ?? 0) + 1); if (keep) { whyArr[i] = w; kArr[i] = kLast; }
  }
  return {rs, ds, ws, st: stats(rs, ds, ws), whyArr, kArr};
}
const pct = (a, q) => a[Math.min(a.length - 1, Math.max(0, Math.floor(q * (a.length - 1))))];
export function stats(rs, ds, ws) {
  const n = rs.length; let s = 0, q = 0, win = 0, sd = 0; for (let i = 0; i < n; i++) { s += rs[i]; q += rs[i] * rs[i]; if (rs[i] > 0) win++; sd += ds[i]; }
  const so = Float64Array.from(rs).sort(), k5 = Math.max(1, Math.floor(n * 0.05)); let cv = 0; for (let i = 0; i < k5; i++) cv += so[i];
  const mean = s / n, r6 = x => Math.round(x * 1e6) / 1e6;
  return {n, mean: r6(mean), med: r6(pct(so, 0.5)), win: r6(win / n), days: Math.round(sd / n * 1000) / 1000, perDay: r6(s / sd), p5: r6(pct(so, 0.05)), cvar5: r6(cv / k5), why: ws ? Object.fromEntries([...ws.entries()].sort((a, b) => b[1] - a[1])) : null};
}
export const line = (st) => { const p = x => (x * 100).toFixed(2); return `mean ${p(st.mean)} med ${p(st.med)} win ${p(st.win)} days ${st.days} perDay ${p(st.perDay)} p5 ${p(st.p5)} cvar5 ${p(st.cvar5)} ${JSON.stringify(st.why)}`; };
