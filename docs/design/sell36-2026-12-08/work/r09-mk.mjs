// r09 나눠 팔기 — 꼴 만드는 틀(실험용) · 모든 판단은 지금까지 본 값(c · o)만 씀
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export function mk(p0 = {}) {
  const P = {
    stop: 0.12,          // 산 값에서 이만큼 내리면 남은 것 모두
    stopB: 0,            // 손절 폭 = stop + stopB × (sig − 0.03) (흔들림 맞춤) · stopLo ~ stopHi 안
    stopLo: 0.02, stopHi: 0.5,
    stopJ: 'all',        // 손절을 보는 때: all | close
    stopT: null,         // {d0, l0, d1, l1}: 날짜 따라 손절 폭
    mktWiden: null,      // {m, w}: 어제 시장 오름이 m 아래면 손절 폭 + w
    ladder: null,        // 계단 손절 [{l, f, lb}]: 산 값에서 l(+ lb·(sig−3%)) 내리면 f 몫 · 마지막 계단은 남은 것 모두
    glide: null,         // 미끄럼 손절 {l1, l2, b1, b2, pw, step}: l1 에서 팔기 시작해 l2 에서 다 팖
    deep: null, dayDrop: null, dayDropK: 0, halfStop: null,
    tiers: [],           // 오를 때 먼저 팔기 [{g, k, f, fs}]: 산 값 × (1 + g + k·sig) 에 처음 닿으면 f(+ fs·(sig−3%)) 몫
    tpJ: 'all', tpFrom: 1,
    early: null,         // {s0, fmax, d, j}: 흔들림 큰 회사 먼저 덜기 — 1 − s0/sig 몫
    spike: null,         // {from, k, f, j}: from 날부터 어제 장 끝보다 k·sig 넘게 오르면 f 몫
    preDate: 'n', preDateJ: 0,     // 첫 이익 몫 팔기 전 정한 날('n' · 숫자 = n + 숫자 · {abs} · null)
    preTrail: 0.05, preTrailAct: 0, // 첫 이익 몫 팔기 전 오른 뒤 떨어짐
    remTrail: 0.05, remTrailK: 0,  // 첫 이익 몫 판 뒤 남은 것의 떨어짐(+ k·sig)
    remStop: null,                 // 첫 이익 몫 판 뒤 남은 것의 손절(산 값 × (1 + 이것))
    remDate: 'n', remDateJ: 0,     // 첫 이익 몫 판 뒤 남은 것의 정한 날
    ratchet: null,                 // {g, l}: 가장 높은 값이 산 값 × (1 + g) 넘으면 손절을 산 값 × (1 + l) 로
    ...p0,
  };
  const dayOf = (spec, c) => spec == null ? Infinity : spec === 'n' ? c.n : typeof spec === 'number' ? c.n + spec : spec.abs != null ? spec.abs : Infinity;
  const meta = {id: 'r09', name: '나눠 팔기', idea: '오르면 일부 먼저 판다', params: P};
  function init(c) { c.st.k = 0; c.st.e = 0; c.st.gb = 1; c.st.L = 0; c.st.sd = clamp(P.stop + P.stopB * (c.sig - 0.03), P.stopLo, P.stopHi); }
  const sell = (c, why, f) => { const st = c.st; if (f != null && f < c.held - 1e-9) return {why, frac: f}; return {why}; };
  function see(c, o) {
    const v = o.v, b = c.buy, st = c.st, after = st.k > 0;
    // 흔들림: 산 날 앞 60날 sig · sigUpd 면 산 뒤 장 끝 오름까지 섞어 고쳐 씀(60날 무게 + 산 뒤 날 무게 w)
    let sg = c.sig;
    if (P.sigUpd && c.closes.length > 1) { let q = 0, n = 0; for (let i = 1; i < c.closes.length; i++) { const x = Math.log(c.closes[i] / c.closes[i - 1]); if (Number.isFinite(x)) { q += x * x; n++; } } sg = Math.sqrt((60 * c.sig * c.sig + P.sigUpd * q) / (60 + P.sigUpd * n)); }
    const s3 = sg - 0.03;
    // 1) 손절(한 번에 남은 것 모두)
    let sdd = st.sd;
    if (P.stopT) { const T = P.stopT, w = clamp((o.d - T.d0) / (T.d1 - T.d0), 0, 1); sdd = clamp(T.l0 + (T.l1 - T.l0) * w + P.stopB * s3, P.stopLo, P.stopHi); }
    if (P.mktWiden && c.mkt[c.mkt.length - 1] < P.mktWiden.m) sdd += P.mktWiden.w;
    let sl = after && P.remStop != null ? b * (1 + P.remStop) : b * (1 - sdd);
    if (P.ratchet && c.peak >= b * (1 + P.ratchet.g)) sl = Math.max(sl, b * (1 + P.ratchet.l));
    if ((P.stopJ === 'all' || o.j === 7) && v <= sl) return {why: after ? 'rs' : 'c'};
    // 1a) 계단 손절
    if (P.ladder) while (st.L < P.ladder.length) {
      const S = P.ladder[st.L], l = S.l + (S.lb ?? 0) * s3;
      if (!(v <= b * (1 - l))) break;
      st.L++; if (st.L === P.ladder.length) return {why: 'c' + st.L};
      return sell(c, 'c' + st.L, Math.min(c.held, S.f));
    }
    // 1a') 미끄럼 손절 — 남길 몫 = 기준 몫 × keep(내린 몫)
    if (P.glide) {
      const G = P.glide, sl3 = Math.min(0, s3), sh3 = Math.max(0, s3);
      let add = (G.td ?? 0) * (o.d - 1);                                   // 날짜 따라 띠를 깊게(+) · 얕게(−)
      if (G.mw && c.mkt[c.mkt.length - 1] < G.mw.m) add += G.mw.w;       // 어제 시장이 크게 내렸으면 띠를 깊게
      const l1 = Math.max(0, G.l1 + add + (G.b1 ?? 0) * sl3 + (G.b1h ?? G.b1 ?? 0) * sh3), l2 = Math.max(l1 + 0.002, G.l2 + add + (G.b2 ?? 0) * sl3 + (G.b2h ?? G.b2 ?? 0) * sh3), dn = 1 - v / b;
      let keep = dn <= l1 ? 1 : dn >= l2 ? 0 : Math.pow(1 - (dn - l1) / (l2 - l1), G.pw ?? 1);
      // 가장 높았던 값에서 떨어짐 미끄럼(가장 높은 값이 산 값 × (1 + pa) 넘었을 때만): t1 에서 시작 t2 에서 tk 몫만 남김
      if (G.t1 != null && c.peak > b * (1 + (G.pa ?? 0))) { const du = 1 - v / c.peak, t1 = G.t1 + (G.tb ?? 0) * s3, t2 = G.t2 + (G.tb ?? 0) * s3;
        const kp = du <= t1 ? 1 : du >= t2 ? (G.tk ?? 0) : 1 - (1 - (G.tk ?? 0)) * (du - t1) / (t2 - t1); keep = Math.min(keep, kp); }
      if (G.jMin != null && o.j < G.jMin && keep > 0) keep = 1;   // 이른 때(9시 등)에는 나눠 팔지 않음(다 파는 것은 함)
      const tgt = st.gb * keep;
      if (tgt <= 1e-9) return {why: 'g'};
      if (c.held - tgt > (G.step ?? 0.05)) return sell(c, 'gp', c.held - tgt);
    }
    // 1b) 장 중 깊은 선 · 하루 무너짐 · 장 중에 처음 건드리면 일부만
    if (P.deep != null && v <= b * (1 - P.deep)) return {why: 'cd'};
    if (P.dayDrop != null && o.j > 0 && v <= o.prev * (1 - P.dayDrop - P.dayDropK * c.sig)) return {why: 'cx'};
    if (P.halfStop && o.j < 7 && !st.h && v <= sl) { st.h = 1; return sell(c, 'ch', P.halfStop); }
    // 2) 정한 날
    const dd = after ? dayOf(P.remDate, c) : dayOf(P.preDate, c), dj = after ? P.remDateJ : P.preDateJ;
    if (o.d > dd || (o.d === dd && o.j >= dj)) return {why: after ? 'rd' : 'd'};
    // 3) 떨어짐
    const tr = after ? (P.remTrail == null ? null : P.remTrail + P.remTrailK * c.sig) : P.preTrail;
    if (tr != null && (after || c.peak > b * (1 + P.preTrailAct)) && v <= c.peak * (1 - tr)) return {why: after ? 'rt' : 't'};
    // 4) 흔들림 큰 회사 먼저 덜기
    if (P.early && !st.e && o.d === (P.early.d ?? 1) && o.j === (P.early.j ?? 0)) {
      st.e = 1; const f = Math.min(c.held, clamp(1 - P.early.s0 / c.sig, 0, P.early.fmax ?? 1));
      if (f > 0.001) { st.gb -= f; return sell(c, 'e', f); }
    }
    // 4b) 마지막 날들 튀어오르면 팔기
    if (P.spike && o.d >= P.spike.from && v >= o.prev * (1 + P.spike.k * c.sig) && (P.spike.j == null || o.j >= P.spike.j)) return sell(c, 'sp', P.spike.f ?? 1);
    // 5) 오를 때 먼저 팔기
    if (st.k < P.tiers.length && o.d >= P.tpFrom) {
      const T = P.tiers[st.k], okJ = P.tpJ === 'all' || (P.tpJ === 'close' && o.j === 7) || (P.tpJ === 'open' && o.j === 0);
      if (okJ && v >= b * (1 + T.g + (T.k ?? 0) * c.sig)) {
        st.k++; const f = Math.min(c.held, clamp(T.f + (T.fs ?? 0) * s3, 0, 1));
        if (f > 0.001) { st.gb -= f; return sell(c, 'p' + st.k, f); }
      }
    }
    return null;
  }
  return {meta, init, see};
}
