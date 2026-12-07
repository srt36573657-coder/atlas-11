// r23 「크게 오른 다음 날 팔기」 — 단마다 값을 바꿔 보는 틀(실험용 · 굳힌 법은 rules/r23.mjs)
// P = {trig, stop, date, ...} — 아래 make(P) 가 {meta, init, see} 를 만든다(Math 만 씀 · 앞날 값 안 봄)
export function make(P) {
  const T = P.trig ?? null, S = P.stop ?? null, Dt = P.date ?? {mode: 'n'};
  const meta = {id: 'r23', name: '크게 오른 다음 날 팔기', idea: '하루에 크게 오르면 다음 날 판다', params: P};
  function init(c) { c.st.due = 0; c.st.dueAt = 'o'; c.st.dueWhy = 'u'; c.st.dueFrac = 1; c.st.spD = 0; c.st.stopDue = 0; c.st.nSp = 0; c.st.tStop = null; }
  function spike(c, o) { // 오늘(o.d) 장 끝이 「크게 오른 날」인가
    const r = o.v / o.prev - 1, lr = Math.log(o.v / o.prev);
    let hit;
    const okP = T.x != null ? r >= T.x : false, okS = T.k != null ? lr >= T.k * c.sig : false;
    if (T.mode === 'and') hit = okP && okS; else if (T.mode === 'sig') hit = okS; else if (T.mode === 'pct') hit = okP; else hit = okP || okS;
    if (!hit) return false;
    if (T.cumMin != null && o.v / c.buy - 1 < T.cumMin) return false;
    if (T.cumMax != null && o.v / c.buy - 1 > T.cumMax) return false;
    if (T.dayMin != null && o.d < T.dayMin) return false;
    if (T.dayMax != null && o.d > T.dayMax) return false;
    return true;
  }
  function see(c, o) {
    const st = c.st, d = o.d, j = o.j;
    // 1) 손절이 다음 날 9시로 잡혀 있으면
    if (st.stopDue && d >= st.stopDue && j === 0) return {why: 'c'};
    // 2) 큰 오름 뒤 파는 날
    if (st.due && j === 0 && T.xsMin != null && st.spD === d - 1) { // 시장보다 얼마나 더 올랐나(어제 시장 오름은 오늘 9시에 보임)
      const xs = Math.log(c.closes[d - 1] / c.closes[d - 2]) - c.mkt[d - 1];
      if (xs < T.xsMin) st.due = 0;
    }
    if (st.due && d >= st.due) {
      {
        const at = st.dueAt;
        if (at === 'o' && j === 0) { st.due = 0; return {why: st.dueWhy, frac: st.dueFrac}; }
        if (at === 'c' && j === 7) { st.due = 0; return {why: st.dueWhy, frac: st.dueFrac}; }
        if (at === 'gap') { if (j === 0 && o.v >= o.prev) { st.due = 0; return {why: st.dueWhy, frac: st.dueFrac}; } if (j === 7) { st.due = 0; return {why: st.dueWhy, frac: st.dueFrac}; } }
        if (typeof at === 'number' && j === at) { st.due = 0; return {why: st.dueWhy, frac: st.dueFrac}; }
      }
    }
    // 3) 정한 날
    if (Dt.mode !== 'none') {
      const day = Dt.mode === 'n' ? c.n : Dt.mode === 'nm' ? c.n + (Dt.m ?? 0) : Dt.mode === 'nx' ? Math.min(Dt.D ?? 40, Math.round(c.n * (Dt.f ?? 1))) : (Dt.D ?? 40);
      const dj = Dt.at === 'c' ? 7 : 0;
      if (d >= day && j === dj) return {why: 'd'};
    }
    // 4) 손절선
    if (S) {
      const L = S.bs != null ? Math.min(0.2, Math.max(0.03, S.L - S.bs * (c.sig - 0.0287))) : S.L, lv = c.buy * (1 - L);
      if (S.L2 != null && o.v <= c.buy * (1 - S.L2) && (j >= (S.j2 ?? 0))) return {why: 'c'};
      if (S.at === 'h' && o.v <= lv) return {why: 'c'};
      if (S.at === 'h1' && j >= 1 && o.v <= lv) return {why: 'c'};
      if (S.at === 'c' && j === 7 && o.v <= lv) return {why: 'c'};
      if (S.at === 'cn' && j === 7 && o.v <= lv) st.stopDue = d + 1;
    }
    // 4a) 큰 오름 뒤 손절선 올리기(be = 산 값 대비 몫 · 예: 0 이면 산 값)
    if (T && T.be != null && st.beOn && o.v <= c.buy * (1 + T.be)) return {why: 'b'};
    // 4b) 「식기 시작」 — 큰 오름 뒤 w 날 안에, 큰 오름 날 장 끝(sc)보다 y 넘게 내리면 판다(fail 꼴)
    if (T && T.fail && st.fD && d > st.fD && d <= st.fD + (T.win ?? 1)) {
      const F = T.fail, ref = F.ref === 'prev' ? st.fPrev + (st.fSc - st.fPrev) * (F.keep ?? 0.5) : st.fSc * (1 - (F.y ?? 0.08) * (F.ysig ? c.sig / 0.0287 : 1));
      if ((F.at === 'h' || (F.at === 'h1' && j >= 1) || j === 7) && o.v <= ref) { st.fD = 0; return {why: 'u', frac: T.frac ?? 1}; }
    }
    if (T && T.fail && st.fD && d >= st.fD + (T.win ?? 1) && j === 7) st.fD = 0;
    // 5) 큰 오름 찾기(장 끝)
    if (T && T.fail && j === 7 && spike(c, o)) { st.nSp++; st.fD = d; st.fSc = o.v; st.fPrev = o.prev; if (T.be != null) st.beOn = true; return null; }
    if (T && j === 7 && !st.due && spike(c, o)) {
      st.nSp++;
      if (T.at === 'same') return {why: 'u', frac: T.frac ?? 1};
      st.due = d + 1 + (T.delay ?? 0); st.dueAt = T.at ?? 'o'; st.dueWhy = 'u'; st.dueFrac = T.frac ?? 1; st.spD = d;
    }
    return null;
  }
  return {meta, init, see};
}
