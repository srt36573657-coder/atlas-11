// r15 실험 틀 — 「잇달아 내린 날 수」 파는 법을 여러 꼴로 만들어 train 5만 번(seed 20261208)으로 잰다
// 쓰는 법: node work/r15-lab.mjs '<JSON 배열 [{label, ...값}]>' [n=50000] [split=train] [log.jsonl]
//          node work/r15-lab.mjs @work/파일.json ...
import {load, run} from '../engine.mjs';
import fs from 'node:fs';

// 파는 법 만들기 — 값(p) 설명
//  m      잇달아 내린 장 끝 수(0 = 끔)            eps   「내렸다」로 칠 하루 폭(0 = 조금이라도 내리면)
//  x      잇달아 내린 폭 합(산 값 대비, 0 = 끔)    xm    'sum' 날마다 내린 폭 합 · 'start' 내리기 시작 앞 장 끝 대비
//  side   'any' | 'below'(산 값 아래일 때만) | 'above'(산 값 위일 때만) — 잇달아 내림 판단에 씀
//  when   'close' 그날 장 끝에 팖 · 'open' 다음 날 9시 · 'h6' 3시 1분 값으로 미리 판단해 그때 팖
//  sfrac  잇달아 내림으로 팔 몫(1 = 다)           win   k/w: 최근 w날 가운데 k날 내림(0 = 끔, 잇달아 대신)
//  L      손절선(산 값 아래 몫, 0 = 끔) · Lj 'all' 때마다 · 'close' 장 끝만
//  nd     정한 날: 'off' | 'open'(정한 날 9시 팖) | 'loss'(정한 날 9시에 산 값 아래면 팖) | 'gain'
//  nk     정한 날에 더할 날(정한 날 + nk)
//  D      가장 오래 들고 있을 날(그날 9시 팖 · 40 = 끝까지)  Dj 'open' | 'close'
//  tr     오른 뒤 가장 높은 값에서 내린 몫(0 = 끔) · act 켜질 오름(산 값 대비)
//  dL     날마다 손절선이 좁아지는 몫(하루당, 0 = 끔) — L - dL·(d-1), 바닥 Lmin
//  mStart 'buy' 산 뒤부터 셈 · 'past' 산 앞 날도 셈
//  mx     'raw' 회사 값 · 'excess' 시장 뺀 값(하루 늦게 · 다음 날 9시 판단)
//  minD   잇달아 내림을 이 날부터만 봄(1 = 늘)    maxS  잇달아 내림을 이 날까지만 봄(40 = 늘)
//  xs     폭 조건에 필요한 가장 적은 잇달아 내린 날 수(1 = 하루라도)   xk    폭 문턱을 흔들림 σ 배로(x 대신 xk × σ)
//  Lsig   [a, b, lo, hi] → 손절선 = a + b × σ (lo ~ hi 사이)   Lc  장 끝에만 보는 손절선(장 끝 값으로 팖)   L0  9시에만 쓰는 손절선
export function mk(p0 = {}) {
  const p = {m: 0, eps: 0, x: 0, xm: 'sum', side: 'any', when: 'close', sfrac: 1, wk: 0, ww: 0, L: 0, Lj: 'all', nd: 'off', nk: 0, D: 40, Dj: 'open', tr: 0, act: 0,
    dL: 0, Lmin: 0, mStart: 'buy', mx: 'raw', minD: 1, maxS: 40, gainM: 0, xs: 1, xk: 0, Lsig: null, Lc: 0, L0: 0, ...p0};
  const meta = {id: 'r15lab', name: 'lab', idea: '', params: p};
  function init(c) {
    const st = c.st; st.s = 0; st.sum = 0; st.base = c.buy; st.due = null; st.sold = 0; st.hist = [];
    if (p.mStart === 'past') { const a = c.past; for (let i = a.length - 1; i > 0; i--) { if (a[i] < a[i - 1] * (1 - p.eps)) st.s++; else break; } if (st.s) st.base = a[a.length - 1 - st.s]; }
    st.L = p.Lsig ? Math.min(p.Lsig[3], Math.max(p.Lsig[2], p.Lsig[0] + p.Lsig[1] * c.sig)) : p.L;
    st.xT = p.xk ? p.xk * c.sig : p.x;
  }
  //  Lst [sK, Lalt] 어제까지 잇달아 내린 날이 sK 넘으면 손절선을 Lalt 로   Lmax 넓어지는 손절선(dL < 0)의 끝
  const stopLv = (c, d) => { const L0 = c.st.L; if (!L0) return 0; let L = L0 - (p.dL ? p.dL * (d - 1) : 0); if (p.dL > 0) L = Math.max(L, p.Lmin); if (p.dL < 0 && p.Lmax) L = Math.min(L, p.Lmax);
    if (p.Lst && c.st.s >= p.Lst[0]) L = p.Lst[1]; return L; };
  function sideOk(c, v) { return p.side === 'any' || (p.side === 'below' ? v < c.buy : v >= c.buy); }
  function trig(c, v, s, sum, startDrop, hist) {
    if (c.d < p.minD || c.d > p.maxS) return null;
    if (!sideOk(c, v)) return null;
    if (p.wk) { let k = 0; for (let i = Math.max(0, hist.length - p.ww); i < hist.length; i++) k += hist[i]; if (hist.length >= p.ww && k >= p.wk) return 'w'; return null; }
    const mNeed = p.gainM && v >= c.buy ? p.gainM : p.m;
    if (mNeed && s >= mNeed) return 's';
    if (c.st.xT && s >= p.xs && (p.xm === 'sum' ? sum : startDrop) >= c.st.xT) return 'x';
    return null;
  }
  function see(c, o) {
    const st = c.st, d = o.d;
    // 1) 9시 판단(정한 날 · 가장 오래 · 미뤄 둔 팖)
    if (o.j === 0) {
      if (st.due) { const w = st.due; st.due = null; return {why: w, frac: st.dueFrac ?? 1}; }
      if (p.D < 40 && d >= p.D && p.Dj === 'open') return {why: 'D'};
      if (p.Dsig && c.sig >= p.Dsig[0] && d >= p.Dsig[1]) return {why: 'D'};
      const nn = c.n + p.nk;
      // nd2 [σ아래끝, 'loss'|'open'] — σ 가 아래끝 ~ ndSig 사이인 회사에 쓰는 둘째 층 정한 날
      if (p.nd2 && p.ndSig && c.sig >= p.nd2[0] && c.sig < p.ndSig && d >= nn && !st.nd2Done) {
        if (p.nd2[1] === 'open') return {why: 'd2'};
        st.nd2Done = true; if (o.v < c.buy) return {why: 'd2'};
      }
      if (p.nd !== 'off' && d >= nn && !st.ndDone && (!p.ndSig || c.sig >= p.ndSig)) {
        if (p.nd === 'open') return {why: 'd'};
        if (p.nd === 'loss') { st.ndDone = true; if (o.v < c.buy) return {why: 'd'}; }
        if (p.nd === 'gain') { st.ndDone = true; if (o.v >= c.buy) return {why: 'd'}; }
      }
      if (p.mx === 'excess' && d >= 2) {
        // 어제(d-1) 회사 오름 - 시장 오름
        const k = c.closes.length - 1, rs = Math.log(c.closes[k] / c.closes[k - 1]), rm = c.mkt[k];
        if (rs - rm < -p.eps) { st.s++; st.sum += (c.closes[k - 1] - c.closes[k]) / c.buy; st.hist.push(1); } else { st.s = 0; st.sum = 0; st.base = c.closes[k]; st.hist.push(0); }
        const w = trig(c, o.v, st.s, st.sum, (st.base - c.closes[k]) / st.base, st.hist);
        if (w) return {why: w, frac: p.sfrac};
      }
    }
    // 2) 손절선 · 오른 뒤 내림
    const L = stopLv(c, d), Lh = o.j === 0 && p.L0 ? p.L0 : L;
    if (Lh && (p.Lj === 'all' || o.j === 7) && o.v <= c.buy * (1 - Lh)) return {why: 'c'};
    if (p.Lc && o.j === 7 && o.v <= c.buy * (1 - p.Lc)) return {why: 'k'};
    if (p.tr && c.peak >= c.buy * (1 + p.act) && c.peak > c.buy && o.v <= c.peak * (1 - p.tr)) return {why: 't'};
    if (p.mx === 'raw') {
      // 3) 3시 1분 미리 판단
      if (p.when === 'h6' && o.j === 6) {
        const dn = o.v < o.prev * (1 - p.eps);
        const s = dn ? st.s + 1 : 0, sum = dn ? st.sum + (o.prev - o.v) / c.buy : 0, base = dn ? st.base : o.prev;
        const w = trig(c, o.v, s, sum, (base - o.v) / base, dn ? [...st.hist, 1] : [...st.hist, 0]);
        if (w) return {why: w, frac: p.sfrac};
      }
      // 4) 장 끝: 잇달아 내린 날 셈
      if (o.j === 7) {
        const dn = o.v < o.prev * (1 - p.eps);
        if (dn) { st.s++; st.sum += (o.prev - o.v) / c.buy; st.hist.push(1); } else { st.s = 0; st.sum = 0; st.base = o.v; st.hist.push(0); }
        if (p.when !== 'h6') {
          const w = trig(c, o.v, st.s, st.sum, (st.base - o.v) / st.base, st.hist);
          if (w) { if (p.when === 'close') return {why: w, frac: p.sfrac}; st.due = w; st.dueFrac = p.sfrac; }
        }
        if (p.D < 40 && d >= p.D && p.Dj === 'close') return {why: 'D'};
      }
    }
    return null;
  }
  return {meta, init, see};
}

const pc = x => (x * 100).toFixed(2);
export function measure(p, n = 50000, split = 'train', seed = 20261208) {
  const m = run({rule: mk(p), n, seed, split}); const x = m[split === 'all' ? 'all' : split];
  return {mean: x.mean, cvar5: x.cvar5, win: x.win, days: x.days, med: x.med, p5: x.p5, perDay: x.perDay, why: x.why};
}
export function line(label, r) {
  const ok = r.cvar5 >= -0.105 ? ' ' : '!';
  return `${ok} ${label.padEnd(34)} mean ${pc(r.mean).padStart(6)}  cvar5 ${pc(r.cvar5).padStart(7)}  win ${pc(r.win).padStart(6)}  days ${String(r.days).padStart(6)}  med ${pc(r.med).padStart(6)}  p5 ${pc(r.p5).padStart(7)}  ${JSON.stringify(r.why)}`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [arg, n = '50000', split = 'train', logf] = process.argv.slice(2);
  const list = JSON.parse(arg.startsWith('@') ? fs.readFileSync(arg.slice(1), 'utf8') : arg);
  load();
  for (const q of list) {
    const {label, ...p} = q; const t0 = Date.now(); const r = measure(p, +n, split);
    console.log(line(label ?? JSON.stringify(p), r) + `  ${Date.now() - t0}ms`);
    if (logf) fs.appendFileSync(logf, JSON.stringify({label, p, n: +n, split, ...r}) + '\n');
  }
}
