// r25 실험대 — 빨라지는 손절(파라볼릭 꼴) · 한 단 = 5만 번 한 번
// 쓰는 법: node work/r25-lab.mjs <단> '<바꾼 것>' '<params JSON>' [seed=20261208] [n=50000] [split=train]
import {load, run} from '../engine.mjs';
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const [stepArg, what, pj, seedArg = '20261208', nArg = '50000', split = 'train'] = process.argv.slice(2);
const DEF = {
  s0: 0.08,      // 처음 손절선 = 산 값 × (1 − s0)
  sK: 0,         // > 0 이면 처음 손절 거리 = sK × sig (s0 과 함께면 둘 중 작은 거리 · s0Max 로 막음)
  s0Max: 0.2,
  af0: 0.02, step: 0.02, afMax: 0.2,   // 시작 가속 · 더하는 몫 · 가장 큰 가속
  ep: 'close',   // 'close' = 장 끝 값 가장 높은 것 · 'peak' = 장 중 포함 가장 높은 값
  chk: 'hour',   // 'hour' = 한 시간마다 손절선 봄 · 'close' = 장 끝에만
  floor: 0,      // > 0 이면 한 시간마다 보는 바닥선 = 산 값 × (1 − floor) (chk 와 따로)
  cap: 0,        // 1 = 손절선이 지난 두 장 끝 값보다 높아지지 않게
  useN: 0,       // 0 = 정한 날 안 봄 · 1 = 정한 날 9시 팖 · 2 = 정한 날부터 손절선 움직임 · 3 = 정한 날 9시에 산 값 밑이면 팖
  maxD: 40,      // 이날 장 끝에 팖(40 = 엔진 끝날)
  gate: 0,       // > 0 이면 장 끝 값이 산 값 × (1+gate) 를 넘은 뒤부터 손절선 움직임
  upEach: 'day', // 'day' = 하루 한 번 손절선 올림
  afTime: 0,     // 새 높은 값 없어도 하루마다 가속에 더하는 몫
  minGap: 0,     // > 0 이면 손절선이 장 끝 값 × (1 − minGap) 위로 못 감(값에 너무 붙지 않게)
  conf: 0,       // 1 = 바닥선은 거푸 두 번(앞 때도 아래) 일 때만 팖 · 장 끝은 바로
  fK: 0,         // > 0 이면 바닥 거리 = min(floor, fK × sig) · fMin 아래로는 안 좁힘
  fMin: 0,
  fA: 0,         // > 0 이면 바닥 거리 = fA − fB × sig (흔들림 큰 회사일수록 좁게) · fMin ~ floor 사이
  fB: 0,
  hours: '',     // 바닥선을 보는 때 목록(예 '0,3,6,7') · 비면 모든 때
  sOff: -1,      // ≥ 0 이면 처음 손절 거리 = 바닥 거리 − sOff (장 끝 손절선을 바닥보다 sOff 위에)
  reinit: 0,     // 1 = 문이 열리는 날 손절선을 산 뒤 가장 낮았던 장 끝 값(산 값 포함)으로 올림
  vol: 'sig',    // 'sig' = 60날 흔들림 · 'r20' = 요즘 20날 · 'mix' = 둘 가운데
};
const P = {...DEF, ...(pj ? JSON.parse(pj) : {})};
const HRS = P.hours ? new Set(String(P.hours).split(',').map(Number)) : null;
// 단마다 보는 곁 셈(팔 때 값으로 갈래별 고른 몫)
const acc = new Map(); const ALL = []; let curSig = 0;
const add = (k, r, d) => { let a = acc.get(k); if (!a) acc.set(k, a = {n: 0, s: 0, d: 0}); a.n++; a.s += r; a.d += d; ALL.push([r, curSig, k === 'f' ? 1 : 0, d]); };
const COST = 0.0025;
const rule = {
  meta: {id: 'r25lab', params: P},
  init(c) {
    curSig = c.sig;
    let vs = c.sig;
    if (P.vol === 'r20' || P.vol === 'mix' || P.vol === 'r10') {
      const W = P.vol === 'r10' ? 10 : 20;
      let m = 0, q = 0, k = 0; const a = c.past;
      for (let i = a.length - W; i < a.length; i++) { const x = Math.log(a[i] / a[i - 1]); if (Number.isFinite(x)) { m += x; q += x * x; k++; } }
      const s20 = k > W / 2 ? Math.sqrt(Math.max(0, q / k - (m / k) ** 2)) : c.sig;
      vs = P.vol === 'mix' ? (c.sig + s20) / 2 : s20;
    }
    let fd = P.floor;
    if (P.fK > 0) fd = Math.max(P.fMin, Math.min(P.floor, P.fK * vs));
    if (P.fA > 0) fd = Math.max(P.fMin, Math.min(P.floor, P.fA - P.fB * vs));
    c.st.fl = fd > 0 ? c.buy * (1 - fd) : 0; c.st.below = false;
    let dist = P.s0;
    if (P.sK > 0) dist = Math.min(P.s0 > 0 ? P.s0 : 9, P.sK * c.sig);
    if (P.sOff >= 0) dist = fd - P.sOff;
    dist = Math.min(dist, P.s0Max);
    c.st.sar = c.buy * (1 - dist); c.st.ep = c.buy; c.st.af = P.af0; c.st.mc = c.buy; c.st.on = !(P.useN === 2 || P.gate > 0);
    c.st.c1 = c.buy; c.st.c2 = c.past[c.past.length - 2] ?? c.buy;
  },
  see(c, o) {
    const s = c.st, sell = (why) => { const r = o.v / c.buy - 1 - COST; add(why, r, o.d); return {why}; };
    if (P.useN === 1 && o.d >= c.n && o.j === 0) return sell('n');
    if (P.useN === 3 && o.d >= c.n && o.j === 0 && o.v < c.buy) return sell('n');
    if (s.fl > 0) {
      const lookF = !HRS || HRS.has(o.j);
      const under = o.v <= s.fl;
      if (lookF && under && (o.j === 7 || !P.conf || s.below)) return sell('f');
      if (lookF) s.below = under;
    }
    const look = P.chk === 'hour' || (P.chk === 'close' && o.j === 7);
    if (look && o.v <= s.sar) return sell(s.sar >= c.buy ? 's+' : 's-');
    if (o.j === 7) {
      if (o.d >= P.maxD) return sell('m');
      // 하루 끝 — 손절선 올림
      const hi = P.ep === 'peak' ? Math.max(c.peak, o.dayHi) : o.v;
      if (o.v > s.mc) s.mc = o.v;
      if (!s.on && P.useN === 2 && o.d >= c.n) s.on = true;
      if (!s.on && P.gate > 0 && o.v >= c.buy * (1 + P.gate)) { s.on = true; if (P.reinit) s.sar = Math.max(s.sar, s.mn ?? c.buy); }
      if (o.v < (s.mn ?? c.buy)) s.mn = o.v; else if (s.mn == null) s.mn = c.buy;
      if (s.on) {
        if (hi > s.ep) { s.ep = hi; s.af = Math.min(P.afMax, s.af + P.step); }
        if (P.afTime > 0) s.af = Math.min(P.afMax, s.af + P.afTime);
        let nx = s.sar + s.af * (s.ep - s.sar);
        if (P.cap === 1) nx = Math.min(nx, Math.max(s.sar, Math.min(o.v, s.c1)));
        if (P.minGap > 0) nx = Math.min(nx, Math.max(s.sar, o.v * (1 - P.minGap)));
        s.sar = Math.max(s.sar, nx);
      } else if (hi > s.ep) s.ep = hi;
      s.c2 = s.c1; s.c1 = o.v;
      if (o.d === 40) { add('H', o.v / c.buy - 1 - COST, 40); }
    }
    return null;
  },
};
load(); const t0 = Date.now(); const m = run({rule, n: +nArg, seed: +seedArg, split}); const ms = Date.now() - t0;
const x = m[split === 'all' ? 'all' : split]; const p = v => (v * 100).toFixed(2);
const side = Object.fromEntries([...acc.entries()].sort((a, b) => b[1].n - a[1].n).map(([k, a]) => [k, {share: +(a.n / x.n * 100).toFixed(1), mean: +(a.s / a.n * 100).toFixed(2), days: +(a.d / a.n).toFixed(1)}]));
const line = {step: +stepArg, what, seed: +seedArg, n: +nArg, split, mean: x.mean, cvar5: x.cvar5, win: x.win, days: x.days, med: x.med, p5: x.p5, perDay: x.perDay, ok: x.cvar5 >= -0.105, P, side, ms};
console.log(`단 ${stepArg} | ${what} | mean ${p(x.mean)} cvar5 ${p(x.cvar5)} win ${p(x.win)} days ${x.days} med ${p(x.med)} p5 ${p(x.p5)} perDay ${p(x.perDay)} | 잣대 ${line.ok ? '지킴' : '못지킴'} | ${ms}ms`);
console.log('   갈래', JSON.stringify(side));
// 흔들림 다섯 칸 — 칸마다 몇 번 · 고른 몫 · 바닥 닿은 몫 · 가장 나쁜 5프로에 든 몫 · 그 고른 몫
if (ALL.length === x.n) {
  const rs = ALL.map(a => a[0]).sort((a, b) => a - b), cut = rs[Math.max(0, Math.floor(rs.length * 0.05) - 1)];
  const sg = ALL.map(a => a[1]).sort((a, b) => a - b), q = [0.2, 0.4, 0.6, 0.8].map(f => sg[Math.floor(sg.length * f)]);
  const B = [0, 1, 2, 3, 4].map(() => ({n: 0, s: 0, f: 0, w: 0, ws: 0, d: 0, lo: 9, hi: 0}));
  for (const [r, sgm, f, d] of ALL) { const b = B[q.filter(v => sgm >= v).length]; b.n++; b.s += r; b.f += f; b.d += d; b.lo = Math.min(b.lo, sgm); b.hi = Math.max(b.hi, sgm); if (r <= cut) { b.w++; b.ws += r; } }
  const tail = B.reduce((s, b) => s + b.w, 0);
  console.log('   흔들림칸', B.map(b => `[σ ${(b.lo * 100).toFixed(1)}~${(b.hi * 100).toFixed(1)} mean ${p(b.s / b.n)} 바닥 ${p(b.f / b.n)} days ${(b.d / b.n).toFixed(1)} 꼬리몫 ${p(b.w / tail)} 꼬리평균 ${b.w ? p(b.ws / b.w) : '-'}]`).join(' '));
  line.sigB = B.map(b => ({lo: b.lo, hi: b.hi, n: b.n, mean: b.s / b.n, floor: b.f / b.n, days: b.d / b.n, tailShare: b.w / tail, tailMean: b.w ? b.ws / b.w : null}));
} else console.log('   (곁 셈 수가 맞지 않음', ALL.length, x.n, ')');
fs.appendFileSync(path.join(HERE, 'r25-log.jsonl'), JSON.stringify(line) + '\n');
