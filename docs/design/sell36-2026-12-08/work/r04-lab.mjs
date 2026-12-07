// r04 실험대 — 이익 실현선 + 손절선(브래킷) 꼴을 값만 바꿔 굴려 본다(엔진은 그대로 · 파는 법은 앞날 값을 안 봄)
// 쓰는 법: node work/r04-lab.mjs '<JSON 배열: 꼴 값들>' [n=50000] [split=train] [seed=20261208]
import {load, run} from '../engine.mjs';

const DEF = {
  sl: 0.12, slK: null, slMin: 0, slMax: 1, slEnd: null, slVarD: 20,   // 손절선(산 값 아래 몇 프로) · σ 배수 · 시간에 따라 바뀜
  tp: 0.12, tpK: null, tpMin: 0, tpMax: 9, tpEnd: null, tpVarD: 20,   // 이익 실현선
  at: 'all', tpAt: null,                                               // 언제 볼지: all | close | open | oc | hours(10시~장 끝)
  slNext: false,                                                       // 손절선 넘은 걸 장 끝에 보고 다음 날 9시에 팔기
  exit: 'n', exitAdd: 0, exitDay: 40, exitJ: 0,                        // 정한 날: n(꾀 날 + 더함) | fix(며칠째) | none(40장날)
  exitKeep: null, exit2Add: 0, exit2: 'none',                          // 정한 날에 이만큼 넘게 올라 있으면 더 들고 감 → 둘째 날
  beTrig: null, beLvl: 0.0,                                            // 이만큼 올랐던 적 있으면 손절선을 산 값(+beLvl)으로 올림
  tpFrac: 1, afterSl: null, afterExit: null,                           // 이익 실현 때 몇 몫 · 남은 몫 손절선 · 남은 몫 정한 날(none|n+k)
  tp2: null,                                                           // 남은 몫의 둘째 이익 실현선
  mktSl: null,                                                         // 시장(365곳) 어제까지 합 오름이 이만큼 아래면 손절선 좁힘
  ladder: null,                                                        // [[며칠째부터, 손절, 이익]] 층계
  slMul0: 1, slMul1: 1, slMulD: 20,                                   // 손절선에 곱하는 수(첫날 → slMulD 날) — 시간에 따라 넓히거나 좁힘
  sigCut: null, hiExit: 'n', hiAdd: 0,                                 // 흔들림이 이만큼 넘는 회사는 정한 날(n + hiAdd)에 판다
  rampSig: null,                                                       // 비탈 폭을 σ로: 손절선 ± rampSig × σ 사이에서 고르게 판다
  mktCut: null, mktMul: 1,                                             // 산 뒤 시장 합 오름이 mktCut 아래면 손절선 × mktMul
  rvCut: null, rvMin: 5,                                               // 산 뒤 흔들림(rvMin 날 넘게 잼)이 rvCut 넘으면 다음 9시에 팖
  ramp: null,                                                          // 비탈 손절: [시작 배수, 끝 배수] — 손절선 사이에서 떨어진 만큼 고르게 판다
  layers: null,                                                        // 나눠 손절: [[손절선에 곱하는 수, 몫], ...] — 깊어질수록 조금씩 판다
  slA: null, slB: 0,                                                   // 손절선 = slA − slB × σ (흔들림 큰 회사는 좁게)
  hard: null, hardAt: 'all',                                           // 둘째 손절선(더 깊게 · 언제나 봄) — 장 중 큰 떨어짐 막기
};

export function mk(P) {
  const p = {...DEF, ...P};
  const okAt = (j, w) => w === 'all' || (w === 'close' && j === 7) || (w === 'open' && j === 0) || (w === 'oc' && (j === 0 || j === 7)) || (w === 'hours' && j > 0);
  const lin = (a, b, D, d) => (b == null ? a : a + (b - a) * Math.min(1, Math.max(0, (d - 1) / Math.max(1, D - 1))));
  return {
    meta: {id: 'lab', params: p},
    init(c) { c.st.tpDone = false; c.st.due = null; c.st.be = false; c.st.keep = false; },
    see(c, o) {
      const b = c.buy, v = o.v, d = o.d, j = o.j, s = c.st;
      if (s.due && j === 0) return {why: s.due};
      // 층계(며칠째에 따라 손절 · 이익 실현 바꿈)
      let sl = p.sl, tp = p.tp;
      if (p.ladder) { for (const [k, a, z] of p.ladder) if (d >= k) { sl = a; tp = z; } }
      if (p.slK != null) sl = Math.min(p.slMax, Math.max(p.slMin, p.slK * c.sig));
      if (p.slA != null) sl = Math.min(p.slMax, Math.max(p.slMin, p.slA - p.slB * c.sig));
      if (p.tpK != null) tp = Math.min(p.tpMax, Math.max(p.tpMin, p.tpK * c.sig));
      sl = sl == null ? null : lin(sl, p.slEnd, p.slVarD, d);
      if (sl != null) sl *= lin(p.slMul0, p.slMul1, p.slMulD, d);
      tp = tp == null ? null : lin(tp, p.tpEnd, p.tpVarD, d);
      if (p.mktCut != null && sl != null) { let m = 0; for (const x of c.mkt) m += x; if (m < p.mktCut) sl *= p.mktMul; }
      if (p.rvCut != null && j === 0 && c.closes.length > p.rvMin) {
        let q = 0, u = 0; const k = c.closes.length - 1; for (let i = 1; i <= k; i++) { const x = Math.log(c.closes[i] / c.closes[i - 1]); u += x; q += x * x; }
        if (Math.sqrt(Math.max(0, q / k - (u / k) ** 2)) > p.rvCut) return {why: 'v'};
      }
      if (s.tpDone) { if (p.afterSl != null) sl = p.afterSl; tp = p.tp2; }
      if (p.beTrig != null && (s.be || c.peak >= b * (1 + p.beTrig))) { s.be = true; sl = sl == null ? -p.beLvl : Math.min(sl, -p.beLvl); }
      // 정한 날
      let ex = null;
      let exMode = s.tpDone && p.afterExit ? p.afterExit : p.exit;
      const hi = p.sigCut != null && c.sig >= p.sigCut;
      if (hi) exMode = p.hiExit;
      if (exMode === 'n') ex = c.n + (hi ? p.hiAdd : p.exitAdd); else if (exMode === 'fix') ex = p.exitDay; else if (typeof exMode === 'number') ex = c.n + exMode;
      if (s.keep) ex = p.exit2 === 'none' ? null : c.n + p.exit2Add;
      if (ex != null && d >= ex && j === p.exitJ) {
        if (!s.keep && p.exitKeep != null && v >= b * (1 + p.exitKeep)) { s.keep = true; }
        else return {why: s.keep ? 'd2' : 'd'};
      }
      // 비탈 손절(떨어질수록 남은 몫을 고르게 줄임 · 판 것은 되사지 않음)
      if (p.ramp && sl != null && okAt(j, p.at)) {
        const [m1, m2] = p.ramp, dd = 1 - v / b;
        const lo = p.rampSig != null ? Math.max(0, sl - p.rampSig * c.sig) : m1 * sl, hi2 = p.rampSig != null ? sl + p.rampSig * c.sig : m2 * sl;
        const h = Math.min(1, Math.max(0, (hi2 - dd) / (hi2 - lo)));
        if (c.held - h > 1e-6) return {why: 'c', frac: h <= 1e-6 ? 1 : c.held - h};
      }
      // 나눠 손절
      if (p.layers && sl != null) {
        let f = 0; s.lay ??= p.layers.map(() => false);
        p.layers.forEach(([m, q, w], i) => { if (!s.lay[i] && okAt(j, w ?? p.at) && v <= b * (1 - sl * m)) { s.lay[i] = true; f += q; } });
        if (f > 0) return {why: 'c', frac: Math.min(c.held, f) + 1e-12};
        return tp != null && v >= b * (1 + tp) ? {why: 'p'} : null;
      }
      // 손절선
      if (!p.ramp && sl != null && okAt(j, p.at) && v <= b * (1 - sl)) {
        if (p.slNext) { s.due = 'c'; } else return {why: 'c'};
      }
      if (p.hard != null && okAt(j, p.hardAt) && v <= b * (1 - p.hard)) return {why: 'h'};
      // 이익 실현선
      if (tp != null && okAt(j, p.tpAt ?? p.at) && v >= b * (1 + tp)) {
        if (!s.tpDone && p.tpFrac < 1) { s.tpDone = true; return {why: 'p1', frac: p.tpFrac}; }
        return {why: s.tpDone ? 'p2' : 'p'};
      }
      return null;
    },
  };
}

const pc = x => (x == null ? '-' : (x * 100).toFixed(2));
export function line(tag, m) {
  const x = m.train ?? m.all;
  return `${tag}\tmean ${(x.mean * 100).toFixed(3)}\tcvar5 ${pc(x.cvar5)}\twin ${pc(x.win)}\tdays ${x.days.toFixed(2)}\tperDay ${pc(x.perDay)}\tmed ${pc(x.med)}\tp5 ${pc(x.p5)}\t${JSON.stringify(x.why)}`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [cfg, n = '50000', split = 'train', seed = '20261208'] = process.argv.slice(2);
  load();
  for (const P of JSON.parse(cfg)) {
    const m = run({rule: mk(P), n: +n, seed: +seed, split});
    const tag = P.tag ?? JSON.stringify(P);
    if (split === 'train') console.log(line(tag, m));
    else for (const k of ['all', 'train', 'test']) if (m[k]) console.log(line(`${tag} [${k}]`, {train: m[k]}));
  }
}
