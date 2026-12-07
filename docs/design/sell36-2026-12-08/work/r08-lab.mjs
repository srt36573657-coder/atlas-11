// r08 단계식 이익 잠금 — 실험 틀(train 5만 번 · seed 20261208 · 여러 꼴을 한 node 안에서 차례로 잰다)
// 쓰는 법: node work/r08-lab.mjs '<JSON 배열: 꼴 여럿>' [n=50000] [split=train] [seed=20261208]
// 꼴 P 의 칸
//   첫 손절: s0(산 값 아래 몇 프로) · sp(흔들림 지수: s0×(σ/2.9프로)^sp) · sa(흔들림 덧셈: s0 − sa×(σ−2.9프로)) · smin · smax
//            s0chk: 'all'(때마다) · 'close'(장 끝에만) · 'two'(장 중엔 깊은 선 s0×kin · 장 끝엔 s0)
//   계단: steps([[닿을 오름, 잠글 오름]…]) 또는 first · h(계단 높이) · w(잠금 폭) / lock:'frac' k(잠글 몫)
//         lp(계단을 흔들림에 비례) · trig: 'v'(장 중 값) | 'close'(장 끝 값) · chk: 'all' | 'close' (잠금 바닥을 언제 보나)
//   날: tmode 'always' | 'nolock' | 'loss'(tmin) · tday('n' · 'n2' · 숫자) · tonce(그날 한 번만) · T(며칠째 아침 다 팖)
import {load, run} from '../engine.mjs';
import path from 'node:path'; import {pathToFileURL} from 'node:url';

export function stepsOf(P) {
  if (P.steps) return P.steps;
  const out = []; if (!P.h) return out;
  const first = P.first ?? P.h;
  for (let k = 0; k < 80; k++) {
    const g = first + k * P.h; if (g > 4) break;
    let L;
    if (P.lock === 'frac') L = g * P.k;
    else L = g - P.w;
    if (k === 0 && P.L1 != null) L = P.L1;
    out.push([g, L]);
  }
  return out;
}

const SIGMED = 0.029;
export function make(P) {
  const S0 = stepsOf(P);
  return {
    meta: {id: 'r08-lab', params: P},
    init(c) {
      const st = c.st, z = c.sig / SIGMED;
      let s0 = P.s0 ?? null;
      if (s0 != null && P.sp != null) s0 = Math.min(P.smax ?? 0.2, Math.max(P.smin ?? 0.03, P.s0 * Math.pow(z, P.sp)));
      if (s0 != null && P.sa != null) s0 = Math.min(P.smax ?? 0.2, Math.max(P.smin ?? 0.03, P.s0 - P.sa * (c.sig - SIGMED)));
      st.s0 = s0; st.mult = 1;
      st.stop = s0 == null ? -Infinity : c.buy * (1 - s0);                 // 첫 손절 값(장 끝 · 또는 때마다)
      st.deep = s0 == null ? -Infinity : c.buy * (1 - s0 * (P.kin ?? 1));   // 장 중 깊은 손절 값('two')
      const m = P.lp != null ? Math.pow(z, P.lp) : 1;
      st.S = m === 1 ? S0 : S0.map(([g, L]) => [g * m, g * m - (g - L) * m]);
      st.f = -Infinity; st.k = 0; st.hi = c.buy; st.due = null;
    },
    see(c, o) {
      const st = c.st;
      if (o.j === 0 && st.due) return {why: st.due};
      // 날
      if (P.tmode && o.j === 0) {
        const D = P.tday == null || P.tday === 'n' ? c.n : P.tday === 'n2' ? c.n * 2 : P.tday;
        if (P.tonce ? o.d === D : o.d >= D) {
          if (P.tmode === 'always') return {why: 'd'};
          if (P.tmode === 'nolock' && st.k === 0) return {why: 'd'};
          if (P.tmode === 'loss' && o.v < c.buy * (1 + (P.tmin ?? 0))) return {why: 'd'};
        }
      }
      if (P.T && o.d >= P.T && o.j === 0) return {why: 'T'};
      // 계단 올리기
      const trig = P.trig === 'close' ? (o.j === 7 ? o.v : -Infinity) : o.v;
      if (trig > st.hi) st.hi = trig;
      const S = st.S;
      while (st.k < S.length && st.hi >= c.buy * (1 + S[st.k][0])) { const L = c.buy * (1 + S[st.k][1]); if (L > st.f) st.f = L; st.k++; }
      // 이어 따라가기(trail q): 첫 계단에 닿은 뒤엔 가장 높은 값 × (1 − q) 도 바닥으로
      if (P.trail && st.k > 0) { const t = st.hi * (1 - P.trail); if (t > st.f) st.f = t; }
      // 잠금 바닥(계단에 닿은 뒤)
      if (st.k > 0 && st.f > st.stop) {
        const chk = P.chk ?? 'all';
        if ((chk === 'all' || o.j === 7) && o.v <= st.f) {
          if (P.lfrac && P.lfrac < 1 && !st.half) {   // 반만 팔고 나머지는 한 계단 아래 잠금으로
            st.half = true; const k = st.k; st.f = k >= 2 ? c.buy * (1 + S[k - 2][1]) : -Infinity;
            return {why: 'P' + k, frac: c.held * P.lfrac};
          }
          return {why: 'L' + st.k};
        }
        if (chk === 'close' && o.j < 7 && o.v <= Math.max(st.stop, st.deep)) return {why: 'c'}; // 장 중엔 첫 손절만
        return null;
      }
      // 첫 손절 — 날 계단(ds: [[며칠째부터, 손절 몫 배수]…]) 이 있으면 그날부터 손절선을 s0×배수로 바꿈
      if (P.ds) {
        let mult = 1; for (const [dd, mm] of P.ds) if (o.d >= dd) mult = mm;
        if (mult !== st.mult) { st.mult = mult; st.stop = c.buy * (1 - st.s0 * mult); }
      }
      const sc = P.s0chk ?? 'all';
      if (sc === 'all' && o.v <= st.stop) return {why: 'c'};
      if (sc === 'close' && o.j === 7 && o.v <= st.stop) return {why: 'c'};
      if (sc === 'two') { if (o.j === 7 ? o.v <= st.stop : o.v <= st.deep) return {why: o.j === 7 ? 'c' : 'ci'}; }
      return null;
    },
  };
}

if (import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const cfgs = JSON.parse(process.argv[2]);
  const n = +(process.argv[3] ?? 50000), split = process.argv[4] ?? 'train', seed = +(process.argv[5] ?? 20261208);
  load();
  const p = x => (x * 100).toFixed(2);
  for (const P of cfgs) {
    const m = run({rule: make(P), n, seed, split})[split === 'all' ? 'all' : split];
    const why = Object.entries(m.why); const top = why.filter(([k]) => !/^L\d/.test(k)); const L = why.filter(([k]) => /^L\d/.test(k)).reduce((s, [, v]) => s + v, 0);
    console.log(`mean ${p(m.mean)} cvar5 ${p(m.cvar5)} win ${p(m.win)} days ${m.days.toFixed(2)} med ${p(m.med)} p5 ${p(m.p5)} | ${JSON.stringify(P)} | ${top.map(([k, v]) => k + ':' + v).join(' ')} L:${L}`);
  }
}
