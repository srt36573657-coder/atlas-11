// r33 「흔들림이 커지면 팔기」 실험 틀 — 값(P)을 받아 파는 법 하나를 만든다(엔진 · data.json 은 안 봄 · Math 만)
//   흔들림 재기 vx: 'range' 오늘 폭(dayHi − dayLo) ÷ 어제 장 끝 · 'rv' 최근 N날 장 끝 로그 오름 제곱 고른 값의 제곱근
//                  'atr' 최근 N날(장 끝에 적어 둔) 하루 폭 고른 값 · 'none' 안 씀
//   흔들림 > k × c.sig 이고 값이 내리는 쪽(down)이면 vxFrac 몫을 판다
//   손절선 L = clamp(sA − sB × σ, sMin, sMax) · 정한 날(date) · 가장 길게 들 날(maxD)
export const DEF = {
  date: false, maxD: 40,
  sA: null, sB: 0, sMin: 0.02, sMax: 0.3, stopJ: 'all',
  vx: 'none', k: 2, N: 5, incToday: true, down: 'day', dx: 0, vxJ: 'all', vxFrac: 1, vxMinD: 1, vxMaxD: 40,
  vxOnlyLoss: false, vxGainCap: null, vxExec: 'now', sigCut: null, vxNeed: 1,
};
export function make(over = {}) {
  const P = {...DEF, ...over};
  const meta = {id: 'r33-lab', name: 'lab', idea: 'lab', params: P};
  function init(c) {
    c.st.rg = []; c.st.op = 0; c.st.due = null; c.st.hit = 0; c.st.lastHitD = 0;
    c.st.L = P.sA == null ? null : Math.min(P.sMax, Math.max(P.sMin, P.sA - P.sB * c.sig));
    // 장 끝 값 줄(산 날 앞 60날 + 산 뒤 날마다)
    c.st.ser = c.past.slice();
  }
  const rvOf = (c, v, NN = P.N) => { // 최근 NN 개 로그 오름(오늘 지금 값 넣으면 마지막이 오늘 지금까지)
    const s = c.st.ser; let q = 0, n = 0;
    if (P.incToday) { const x = Math.log(v / s[s.length - 1]); q += x * x; n++; }
    for (let i = s.length - 1; i >= 1 && n < NN; i--) { const x = Math.log(s[i] / s[i - 1]); if (Number.isFinite(x)) { q += x * x; n++; } }
    return n ? Math.sqrt(q / n) : 0;
  };
  const atrOf = (c, o) => { const r = c.st.rg; let s = (o.dayHi - o.dayLo) / o.prev, n = 1; for (let i = r.length - 1; i >= 0 && n < P.N; i--, n++) s += r[i]; return s / n; };
  const downOk = (c, o) => {
    const v = o.v, m = 1 - P.dx, s = c.st.ser;
    switch (P.down) {
      case 'day': return v < o.prev * m;
      case 'open': return v < c.st.op * m;
      case 'nday': { const i = Math.max(0, s.length - P.N); return v < s[i] * m; }
      case 'buy': return v < c.buy * m;
      case 'ma': { let t = 0, n = 0; for (let i = s.length - 1; i >= 0 && n < P.N; i--, n++) t += s[i]; return v < t / n * m; }
      case 'peak': return v < c.peak * m;
      case 'none': return true;
    }
    return true;
  };
  function see(c, o) {
    const d = o.d, j = o.j, v = o.v;
    if (j === 0) c.st.op = v;
    let out = null;
    if (P.sigCut != null && c.sig >= P.sigCut) out = {why: 's'};
    if (!out && P.sig2 != null && c.sig >= P.sig2 && !c.st.s2) { c.st.s2 = true; out = {why: 's2', frac: P.frac2}; } // σ 가 조금 큰 회사는 첫 때 일부만
    if (!out && P.sig3 != null && c.sig >= P.sig3 && d >= P.maxD3 && j === 7) out = {why: 's3'}; // σ 큰 회사는 짧게 들기
    if (!out && c.st.due && j === 0) { out = {why: c.st.due.why, frac: c.st.due.frac}; c.st.due = null; }
    if (!out && P.date && d >= c.n && j === 0) {
      // 정한 날 9시: dateMode 'all' 늘 팖 · 'vol' 흔들림(rv dN날) > dk σ 일 때만 · 'loss' 산 값 아래일 때만 · 'calm' 흔들림이 작을 때만
      const dm = P.dateMode ?? 'all';
      if (!c.st.dateSeen) { c.st.dateSeen = true;
        const r = dm === 'vol' || dm === 'calm' ? rvOf(c, v, P.dN ?? 10) : 0;
        if (dm === 'all' || (dm === 'vol' && r > (P.dk ?? 1.5) * c.sig) || (dm === 'calm' && r < (P.dk ?? 1) * c.sig) || (dm === 'loss' && v < c.buy)) out = {why: 'd'};
      }
    }
    if (!out && P.mkDrop != null && j === (P.mkJ ?? 0) && d >= 2) { // 시장이 크게 흔들리며 내림(어제까지 mkN 날 시장 오름 합)
      let t = 0; const mN = P.mkN ?? 1; for (let i = c.mkt.length - 1, n = 0; i >= 1 && n < mN; i--, n++) t += c.mkt[i];
      if (t < -P.mkDrop && (!P.mkOnlyLoss || v < c.buy)) out = {why: 'k'};
    }
    let L = c.st.L; // 흔들림이 커지면 손절선을 넓힘(wk · wN · wL) — 거꾸로 시험
    if (L != null && P.wk != null && rvOf(c, v, P.wN ?? P.N) > P.wk * c.sig) L = Math.max(L, P.wL);
    // 때에 따라 손절선을 σ 만큼 옮김: 9시 zOp(아래로 · 아침 출렁임 여유) · 장 중 zIn(아래로) · 장 끝 zCl(위로 · 밤사이 미끄럼 막기)
    const zz = j === 0 ? -(P.zOp ?? 0) : j === 7 ? (P.zCl ?? 0) : -(P.zIn ?? 0);
    const sg = j === 7 && P.zClRv != null ? Math.max(c.sig, rvOf(c, v, P.zClRv)) : c.sig; // 장 끝 당김을 지금 흔들림(rv)으로 잴 수도
    if (!out && L != null && (P.stopJ === 'all' || j === 7)) {
      const m = P.tr ?? 1, w = P.tw ?? 0, base = c.buy * (1 - L) * Math.exp(zz * sg);
      if (m <= 1) { if (v <= base) out = {why: 'c'}; }
      else { // 손절을 m 칸으로 나눔 · 칸 사이 w × σ · 가운데가 L
        const gap = P.twAbs != null ? P.twAbs : w * c.sig; // 칸 사이: σ 배수(tw) 또는 모두 같은 폭(twAbs)
        let k = 0; for (let i = 0; i < m; i++) if (v <= base * Math.exp(((m - 1) / 2 - i) * gap)) k++;
        const done = c.st.trSold ?? 0;
        if (k > done) { c.st.trSold = k; out = k >= m ? {why: 'c'} : {why: 'c', frac: (k - done) / m}; }
      }
    }
    if (!out && P.vx === 'scale' && d >= P.vxMinD && d <= P.vxMaxD) {
      // 흔들림 맞춰 줄이기: 들고 있을 몫 = min(1, (기준 ÷ 지금 흔들림)^p) · 기준 = s0 또는 k × σ
      const jOk = P.vxJ === 'all' || (P.vxJ === 'close' && j === 7) || (P.vxJ === 'intra' && j > 0);
      if (jOk && downOk(c, o) && (!P.vxOnlyLoss || v < c.buy)) {
        const sn = rvOf(c, v), ref = P.s0 != null ? P.s0 : P.k * c.sig;
        const h = sn > ref ? Math.pow(ref / sn, P.p ?? 1) : 1;
        if (c.held - h > (P.ms ?? 0.05)) out = {why: 'v', frac: h < (P.ms ?? 0.05) ? 1 : c.held - h};
      }
    }
    if (!out && P.vx !== 'none' && P.vx !== 'scale' && d >= (P.vxAfterN ? c.n : P.vxMinD) && d <= P.vxMaxD) {
      const jOk = P.vxJ === 'all' || (P.vxJ === 'close' && j === 7) || (P.vxJ === 'intra' && j > 0) || (P.vxJ === 'open' && j === 0);
      if (jOk) {
        const lossOk = (!P.vxOnlyLoss || v < c.buy) && (!P.vxOnlyGain || v > c.buy);
        const capOk = P.vxGainCap == null || v / c.buy - 1 < P.vxGainCap;
        if (lossOk && capOk) {
          const m = P.vx === 'range' ? (o.dayHi - o.dayLo) / o.prev : P.vx === 'rv' ? rvOf(c, v) : atrOf(c, o);
          const thr = P.a0 != null ? Math.max(P.a0, P.k * c.sig) : P.k * c.sig; // a0 = 흔들림 값 자체(산 날과 견주지 않음)의 문턱
          if (m > thr && downOk(c, o)) {
            const hitNew = c.st.lastHitD !== d; if (hitNew) { c.st.hit++; c.st.lastHitD = d; }
            if (c.st.hit >= P.vxNeed) {
              const f = P.vxFrac >= 1 ? 1 : Math.min(c.held, P.vxFrac);
              if (P.vxExec === 'now') out = {why: 'v', frac: f};
              else if (j === 7 && !c.st.due) c.st.due = {why: 'v', frac: f};
            }
          }
        }
      }
    }
    if (!out && P.maxD < 40 && d >= P.maxD && j === 7) out = {why: 'm'};
    if (j === 7) { c.st.rg.push((o.dayHi - o.dayLo) / o.prev); c.st.ser.push(v); }
    return out;
  }
  return {meta, init, see};
}
