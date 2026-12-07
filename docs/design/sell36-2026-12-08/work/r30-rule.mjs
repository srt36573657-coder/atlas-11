// r30 「진 것은 빨리, 이긴 것은 오래」 — 실험용 꼴 만들기(값 P 를 받아 파는 법을 만든다)
//   마지막 rules/r30.mjs 는 이 see() 와 같은 몸통을 meta.params 로 굳혀 옮긴다.
//   P 칸(모두 고를 수 있음):
//     x1  처음 k 날 안 손절 몫(0.07 = 산 값의 93프로에 닿으면 판다) · k 처음 날수 · kn true 면 k = 꾀가 정한 날
//     x2  k 날 뒤 바닥 몫(null = 바닥 없음, 트레일링만)
//     look 바닥을 보는 때: 'all'(때마다) | 'close'(장 끝만)
//     vs s0 xlo xhi  흔들림 맞춤: x = 고정 − vs × (sig − s0) 을 [xlo, xhi] 로 묶음
//     f1 x1b  처음 바닥에서 f1 몫만 팔고 남은 것은 x1b 바닥까지 들기
//     W   넓은 트레일링 폭(가장 높았던 값에서 W 만큼 내리면 판다) · Ws 면 W = Ws × sig
//     Wref 'peak'(때마다 본 가장 높은 값) | 'close'(장 끝 가장 높은 값) · Wlook 'all' | 'close' · act 트레일링 켜는 오름
//     beA beL  장 끝 가장 높은 값이 산 값 × (1+beA) 를 넘으면 바닥을 산 값 × (1+beL) 로 올림
//     lagD lagY lagJ  lagD 날 lagJ 때 산 값 × (1+lagY) 아래면 판다(안 오르는 것 정리)
//     nMode 'none' | 'all'(정한 날 9시 모두) | 'loser'(정한 날 9시 진 것만) · nY
//     H Hj  H 날 Hj 때에 남은 것 모두 판다
export function makeRule(P) {
  const meta = {id: 'r30', name: '진 것은 빨리, 이긴 것은 오래', idea: '처음 며칠 안에 많이 내리면 바로 팔고, 오르는 것은 넓게 따라가며 오래 든다', params: P};
  function init(c) { c.st.mc = c.buy; c.st.t1 = 0; c.st.ti = 0; c.st.dd = 0; }
  function see(c, o) {
    const b = c.buy, d = o.d, j = o.j, v = o.v, st = c.st;
    if (j === 0) { const pc = c.closes[c.closes.length - 1]; if (pc > st.mc) st.mc = pc; }
    const K = P.kn ? c.n : P.k;
    const early = d <= K;
    // 00) 비탈 바닥(끝없이 잘게 나눠 자르기): 산 값에서 가장 깊이 내린 몫 dd 가 rA 를 넘으면 rB 까지 내린 만큼 곧게 판다
    //     흔들림 맞춤 rv: 두 끝을 rv × sig 만큼 얕게(흔들림 큰 회사는 일찍) · 처음 k 날은 rAe · rBe 를 쓸 수 있음
    if (P.rA != null) {
      const dd = 1 - v / b; if (dd > st.dd) st.dd = dd;
      const sh = (P.rv ?? 0) * (c.sig - (P.rs0 ?? 0));
      const eu = early && (P.eSig == null || c.sig >= P.eSig);
      const A = Math.max(0, (eu && P.rAe != null ? P.rAe : P.rA) - sh), B = (eu && P.rBe != null ? P.rBe : P.rB) - sh;
      const keep = Math.max(0, Math.min(1, (B - st.dd) / (B - A)));
      if (keep <= 1e-9) return {why: 'r'};
      if (c.held - keep > 1e-6) return {why: 'r1', frac: c.held - keep};
    }
    // 0) 여러 칸 바닥(나눠 자르기): L = 바닥 몫들(얕은 것부터) · F = 칸마다 파는 몫 · Le = 처음 k 날 바닥 몫들
    if (P.L) {
      const L = early && P.Le ? P.Le : P.L;
      // 흔들림 맞춤: 바닥 몫 × (s0 / sig)^Lp 를 [gLo, gHi] 로 묶음(흔들림 큰 회사는 바닥을 얕게)
      const g = P.Lp ? Math.min(P.gHi ?? 2, Math.max(P.gLo ?? 0.5, Math.pow((P.s0 ?? 0.03) / c.sig, P.Lp))) : 1;
      let f = 0, i = st.ti;
      while (i < L.length && v <= b * (1 - L[i] * g)) { f += P.F[i]; i++; }
      if (f > 0) { st.ti = i; return {why: 'L' + i, frac: i >= L.length ? 1 : f}; }
    }
    // 1) 바닥(손절) — 처음 k 날은 x1, 그 뒤는 x2
    let x = early ? P.x1 : P.x2;
    if (x != null && P.vs) x = Math.min(P.xhi ?? 1, Math.max(P.xlo ?? 0, x - P.vs * (c.sig - (P.s0 ?? 0.03))));
    const lookOk = P.look === 'close' ? j === 7 : true;
    if (x != null && lookOk) {
      let fl = b * (1 - x);
      if (P.beA != null && st.mc >= b * (1 + P.beA)) fl = Math.max(fl, b * (1 + P.beL));
      if (P.f1 && early && st.t1 === 0) {
        if (v <= fl) { st.t1 = 1; return {why: 'x1', frac: P.f1}; }
      } else if (P.f1 && early && st.t1 === 1) {
        if (v <= b * (1 - P.x1b)) return {why: 'x1b'};
      } else if (v <= fl) return {why: early ? 'x1' : 'x2'};
    }
    // 2) 넓은 트레일링 — 이긴 것만(가장 높았던 값이 산 값 × (1+act) 넘은 뒤)
    // 흔들림 맞춘 트레일링 폭: W = Wc − Wsl × (sig − 0.03) 을 [Wlo, Whi] 로 묶음(흔들림 큰 회사는 좁게)
    const W = P.Wsl != null ? Math.min(P.Whi ?? 0.3, Math.max(P.Wlo ?? 0.08, P.Wc - P.Wsl * (c.sig - 0.03))) : P.Ws ? P.Ws * c.sig : P.W;
    if (W != null && (P.Wsig == null || c.sig >= P.Wsig)) {
      const ref = P.Wref === 'close' ? st.mc : c.peak;
      const wOk = P.Wlook === 'close' ? j === 7 : true;
      if (wOk && ref >= b * (1 + (P.act ?? 0)) && v <= ref * (1 - W)) return {why: 't'};
    }
    // 3) 안 오르는 것 정리
    if (P.lagD && d === P.lagD && j === (P.lagJ ?? 7) && v < b * (1 + (P.lagY ?? 0))) return {why: 'lag'};
    // 4) 꾀가 정한 날
    if (P.nMode === 'all' && d >= c.n && j === 0) return {why: 'n'};
    if (P.nMode === 'loser' && d === c.n && j === 0 && v < b * (1 + (P.nY ?? 0))) return {why: 'n'};
    if (P.nMode === 'winner' && d === c.n && j === 0 && v >= b * (1 + (P.nY ?? 0))) return {why: 'n'};
    // 5) 날 끝
    if (P.H && d >= P.H && j === (P.Hj ?? 7)) return {why: 'H'};
    return null;
  }
  return {meta, init, see};
}
