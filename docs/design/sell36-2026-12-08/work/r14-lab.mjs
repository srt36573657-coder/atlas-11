// r14 실험대 — 평균선 아래로 마감하면 팔기 · 값 묶음(JSON 배열)을 받아 train 5만 번씩(seed 20261208) 차례로 잰다
// 쓰는 법: node work/r14-lab.mjs '[{"k":5},{"k":10,"m":0.01}]' [n=50000] [split=train] [seed=20261208]
//          node work/r14-lab.mjs tune '<값 묶음 하나>' <바꿀 칸 이름> <아래> <위> [cvar 잣대 -0.105]  — 그 칸을 cvar5 가 잣대에 닿게 맞춤(반 가르기)
import {load, run} from '../engine.mjs';

export const DEF = {
  k: 5, type: 'sma', m: 0, msig: 0,     // 평균선 길이 · 꼴(sma|ema) · 여유 폭(값 비율) · 여유 폭(σ 배수)
  exec: 'close',                        // close = 장 끝 그 값에 팖 · open = 다음 날 9시 · h6 = 3시 1분 값을 장 끝 대신 보고 그때 팖
  confirm: 1, minD: 1,                  // 몇 번 이어 아래로 끝나야 파나 · 며칠째부터 평균선을 보나
  off: 0,                               // 1 = 평균선 안 씀(손절 · 날만)
  stop: 0, stopB: 0, stopFloor: 0.02,   // 한 시간 손절선: 산 값 × (1 − (stop − stopB × σ)) · 가장 좁은 폭
  stopC: 0, stopCma: 0,                 // 장 끝 손절선(그때 팖) · 1 = 장 끝이 평균선 아래일 때만
  dayN: 'none', nAdd: 0,                // none · at(정한 날 9시 팖) · arm(정한 날부터 평균선 봄)
  maxD: 99,                             // 이날 9시엔 팖(99 = 엔진 끝 40장날 장 끝)
  slope: 0,                             // 1 = 평균선이 어제보다 내려갔을 때만
  gateUp: null, gateDn: null,           // 가장 높았던 값이 이만큼 오른 뒤에만 · 장 끝이 산 값 × (1+gateDn) 아래일 때만 평균선을 봄
  gateLo: null,                         // 장 끝이 산 값 × (1+gateLo) 위일 때만 평균선을 봄(깊이 진 것은 손절에 맡김)
  kLoss: 0,                             // 장 끝이 산 값 아래일 때 쓸 평균선 길이(0 = 같음)
  kGrow: 0,                             // 평균선 길이 = k + kGrow × (며칠째 − 1)  (들고 있을수록 느슨하게)
  lineMax: 0,                           // 1 = 선이 내려가지 않게(지금까지 가장 높았던 선)
  frac: 1, k3: 0,                       // 평균선에서 팔 몫 · 남은 몫은 k3 평균선(0 = 손절 · 끝날까지)
  mktK: 0,                              // 시장 거르기: 시장 mktK날 오름 합이 0 아래일 때만 평균선을 봄(0 = 안 봄)
  mktN: 0, mktLo: -9, mktHi: 9,         // 시장 mktN날 오름 합이 mktLo 아래(크게 빠짐)거나 mktHi 위면 평균선을 안 봄
  sMin: 0, sMax: 9,                     // 산 날 흔들림(σ)이 이 사이인 회사만 평균선을 봄
  dropMax: 9,                           // 오늘 하루 이만큼 넘게 빠진 날(장 끝 ÷ 어제 장 끝 − 1 < −dropMax)엔 평균선을 안 봄(크게 빠진 다음 날 되오름)
  pkGate: 9,                            // 산 뒤 가장 높았던 값이 이만큼 넘게 오른 적 있으면 평균선을 안 봄
  kLo: 0, mLo: 0,                       // 덜 흔들리는 회사(σ < sMin)에 따로 쓸 평균선 길이 · 여유 폭(0 = 안 씀)
  stopHi: 0,                            // 잘 흔들리는 회사(σ ≥ sMin)에 따로 쓸 한 시간 손절 폭(0 = 같음)
  ruMin: 0,                             // 산 날 앞 20날 오름(산 값 ÷ 20날 앞 값 − 1)이 이만큼 넘는 회사만 평균선을 봄(0 = 안 봄)
  gapX: 0,                              // 평균선은 장 끝이 한 시간 손절선 위 gapX 안쪽일 때만 봄(손절선 가까이 내려온 것만)
};

function maSMA(s, k, today) { let sum = today, cnt = 1; for (let i = s.length - 1; i >= 0 && cnt < k; i--) { sum += s[i]; cnt++; } return sum / cnt; }

export function make(P = {}) {
  const p = {...DEF, ...P};
  const aE = 2 / (p.k + 1);
  function init(c) {
    const st = c.st; st.s = c.past.slice(); st.cnt = 0; st.due = null; st.lineHi = -Infinity; st.sold1 = false; st.pd = 0;
    if (p.type === 'ema') { let e = st.s[0]; for (let i = 1; i < st.s.length; i++) e = aE * st.s[i] + (1 - aE) * e; st.ema = e; }
    st.maY = p.type === 'ema' ? st.ema : maSMA(st.s.slice(0, -1), p.k, st.s[st.s.length - 1]);
  }
  function push(st, v, d, ma) { if (st.pd === d) return; st.pd = d; if (p.type === 'ema') st.ema = ma; st.maY = ma; st.s.push(v); }
  function see(c, o) {
    const st = c.st, d = o.d, j = o.j;
    if (j === 0) {
      if (st.due) { const w = st.due; st.due = null; return {why: w, frac: st.dueFrac}; }
      if (d >= p.maxD) return {why: 'x'};
      if (p.dayN === 'at' && d >= c.n + p.nAdd) return {why: 'd'};
    }
    let sl = 0;
    if (p.stop > 0) { sl = p.stopHi > 0 && c.sig >= p.sMin ? p.stopHi : Math.max(p.stopFloor, p.stop - p.stopB * c.sig); if (o.v <= c.buy * (1 - sl)) return {why: 'c'}; }
    const jj = p.exec === 'h6' ? 6 : 7;
    if (j !== jj && j !== 7) return null;
    const px = o.v;
    const maK = p.type === 'ema' ? aE * px + (1 - aE) * st.ema : maSMA(st.s, p.k, px);
    if (j === jj && !p.off) {
      const lo = p.kLo > 0 && c.sig < p.sMin;
      const k = lo ? p.kLo : p.kLoss && px < c.buy ? p.kLoss : (p.kGrow ? Math.round(p.k + p.kGrow * (d - 1)) : p.k);
      const ma = k === p.k ? maK : maSMA(st.s, k, px);
      let line = ma * (1 - (lo ? p.mLo : p.m) - p.msig * c.sig);
      if (p.lineMax) { if (line > st.lineHi) st.lineHi = line; line = st.lineHi; }
      const below = px < line && (!p.slope || maK < st.maY);
      st.cnt = below ? st.cnt + 1 : 0;
      let active = d >= p.minD;
      if (p.dayN === 'arm' && d < c.n + p.nAdd) active = false;
      if (p.gateUp != null && c.peak / c.buy - 1 < p.gateUp && px / c.buy - 1 < p.gateUp) active = false;
      if (p.gateDn != null && px / c.buy - 1 >= p.gateDn) active = false;
      if (p.gateLo != null && px / c.buy - 1 < p.gateLo) active = false;
      if (p.mktK) { let q = 0; for (let i = Math.max(0, c.mkt.length - p.mktK); i < c.mkt.length; i++) q += c.mkt[i]; if (q >= 0) active = false; }
      if (p.mktN) { let q = 0; for (let i = Math.max(0, c.mkt.length - p.mktN); i < c.mkt.length; i++) q += c.mkt[i]; if (q < p.mktLo || q > p.mktHi) active = false; }
      if ((c.sig < p.sMin && !lo) || c.sig >= p.sMax) active = false;
      if (px / o.prev - 1 < -p.dropMax) active = false;
      if (p.ruMin && c.past[59] / c.past[39] - 1 < p.ruMin) active = false;
      if (c.peak / c.buy - 1 >= p.pkGate) active = false;
      if (p.gapX > 0) active = active && sl > 0 && px <= c.buy * (1 - sl + p.gapX);
      let sell = null, f = 1;
      if (active && st.cnt >= p.confirm) {
        if (p.frac < 1) { if (!st.sold1) { sell = 'm'; f = p.frac; st.sold1 = true; } }
        else sell = 'm';
      }
      if (!sell && p.k3 && st.sold1 && j === 7 && px < maSMA(st.s, p.k3, px)) sell = 'm3';
      if (!sell && p.stopC > 0 && j === 7 && px <= c.buy * (1 - p.stopC) && (!p.stopCma || px < ma)) sell = 'cc';
      if (sell) {
        if (p.exec === 'open') { st.due = sell; st.dueFrac = f; }
        else { if (j === 7) push(st, px, d, maK); return {why: sell, frac: f}; }
      }
    } else if (j === 7 && p.stopC > 0 && px <= c.buy * (1 - p.stopC)) { push(st, px, d, maK); return {why: 'cc'}; }
    if (j === 7) push(st, px, d, maK);
    return null;
  }
  return {meta: {id: 'r14x', name: 'lab', idea: '', params: p}, init, see};
}

const f2 = x => (x * 100).toFixed(2);
export function measure(P, n = 50000, split = 'train', seed = 20261208) { const m = run({rule: make(P), n, seed, split}); return m[split]; }
export function line(P, x, ms) { return `${JSON.stringify(P)} | mean ${f2(x.mean)} cvar5 ${f2(x.cvar5)} win ${f2(x.win)} days ${x.days} med ${f2(x.med)} p5 ${f2(x.p5)} perDay ${f2(x.perDay)} ${JSON.stringify(x.why)}${ms != null ? ' ' + ms + 'ms' : ''}`; }

const isMain = process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop());
if (isMain) {
  load();
  if (process.argv[2] === 'tune') {
    // 칸 하나를 반 가르기로 맞춰 cvar5 가 잣대(−0.105) 바로 위에 오게 — 넓힐수록 cvar5 가 나빠지는 칸(손절 폭 등)
    const base = JSON.parse(process.argv[3]), key = process.argv[4]; let lo = +process.argv[5], hi = +process.argv[6]; const tgt = +(process.argv[7] || -0.105);
    const its = +(process.argv[8] || 6); let best = null;
    for (let it = 0; it < its; it++) {
      const mid = Math.round((lo + hi) / 2 * 10000) / 10000; const P = {...base, [key]: mid}; const t0 = Date.now(); const x = measure(P);
      console.log('  try', line(P, x, Date.now() - t0));
      if (x.cvar5 >= tgt) { lo = mid; if (!best || x.mean > best.x.mean) best = {P, x}; } else hi = mid;
    }
    console.log('BEST', best ? line(best.P, best.x) : 'none');
  } else {
    const sets = JSON.parse(process.argv[2] || '[{}]');
    const n = +(process.argv[3] || 50000), split = process.argv[4] || 'train', seed = +(process.argv[5] || 20261208);
    for (const P of sets) { const t0 = Date.now(); const x = measure(P, n, split, seed); console.log(line(P, x, Date.now() - t0)); }
  }
}
