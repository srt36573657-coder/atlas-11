// r24 일꾼 실험용 파는 법 공장 — 너무 높이 떴을 때 팔기(Z점수) · 값(P)만 바꿔 여러 꼴을 만든다
//   Z = (지금 값 − 최근 k날 장 끝 평균) ÷ σ  ·  Z > z 이면 판다
//   sm(σ 꼴): 'band' = 최근 k날 장 끝 값의 표준편차(볼린저) · 'vol' = 산 날 앞 하루 흔들림 sig × 평균 × √(k/3)
//   stop: 산 값보다 이만큼 내리면 판다(null = 안 씀) · stopAt: 'any' 때마다 · 'close' 장 끝에만
//   tl(정한 날): 'n' = 꾀가 정한 날 9시 · 'nm' = 정한 날 × m 9시 · 'fix' = D날째 9시 · 'none' = 40장날까지
//   minD: Z 팔기를 이 날부터 쓴다 · gain: Z 팔기는 산 값보다 이만큼 위일 때만 · zAt: 'any' | 'intra'(9시·장 끝 빼고) | 'close' | 'open'
//   frac: Z 팔기 때 파는 몫(1 = 모두) · zl: Z 를 들고 있을 날(정한 날 또는 40장날)의 끝 zl 몫에만 쓴다(minD 대신)
//   nCut: {mode:'buy'|'ma', th, at:'open'|'close'} 정한 날에 한 번 — 산 값(또는 k날 평균 + th·σ) 아래면 판다
//   arm: {z, lock, at} Z > z 를 한 번 넘으면(장 끝) 그 뒤 산 값 × (1+lock) 아래로 오면 판다(at:'close' 면 장 끝에만 잰다 · g: 그때 산 값보다 g 넘게 올라 있어야 · d0: 이 날(또는 'n' 정한 날)부터만 잠근다 · t2:{g, lock} 산 값보다 g 넘게 오른 채 뜨면 잠금 줄을 산 값 × (1+lock) 로 올린다)
//   xb: {z, zb} Z > z 를 한 번 넘으면(장 끝) 그 뒤 장 끝 값이 평균 + zb·σ 아래로 오면 판다
export function make(P) {
  const k = P.k ?? 20, z = P.z ?? 2, sm = P.sm ?? 'band', stop = P.stop ?? null, stopAt = P.stopAt ?? 'any';
  const tl = P.tl ?? 'n', m = P.m ?? 1, D = P.D ?? 40, minD = P.minD ?? 1, gain = P.gain ?? null, zAt = P.zAt ?? 'any';
  const frac = P.frac ?? 1, nCut = P.nCut ?? null, arm = P.arm ?? null, xb = P.xb ?? null, zl = P.zl ?? null;
  const meta = {id: 'r24', name: 'Z점수 실험', idea: '너무 높이 뜨면 판다', params: P};
  function init(c) {
    c.st.h = c.past.slice(); c.st.dd = 0; c.st.thr = Infinity; c.st.zsold = false; c.st.lock = -Infinity; c.st.xa = false;
    c.st.lim = tl === 'n' ? c.n : tl === 'nm' ? Math.max(1, Math.round(c.n * m)) : tl === 'fix' ? D : Infinity;
    c.st.minD = zl != null ? Math.ceil(Math.min(40, c.st.lim) * (1 - zl)) + 1 : minD;
  }
  function see(c, o) {
    const s = c.st;
    if (o.d !== s.dd) {
      if (o.d >= 2) s.h.push(c.closes[o.d - 1]);
      s.dd = o.d;
      const h = s.h, L = h.length; let a = 0, q = 0, n = 0;
      for (let i = Math.max(0, L - k); i < L; i++) { const x = h[i]; if (x > 0) { a += x; q += x * x; n++; } }
      if (n >= (sm === 'band' ? 2 : 1)) {
        const mu = a / n, sd = Math.sqrt(Math.max(0, q / n - mu * mu));
        const sg = sm === 'band' ? sd : c.sig * mu * Math.sqrt(k / 3);
        s.thr = mu + z * sg; s.mu = mu; s.sg = sg;
      } else { s.thr = Infinity; s.mu = NaN; s.sg = NaN; }
    }
    const v = o.v;
    if (o.j === 0 && o.d >= s.lim) return {why: 'd'};
    if (stop != null && (stopAt === 'any' || o.j === 7) && v <= c.buy * (1 - stop)) return {why: 'c'};
    if (nCut && o.d === c.n && o.j === (nCut.at === 'close' ? 7 : 0)) {
      const line = nCut.mode === 'ma' ? s.mu + (nCut.th ?? 0) * s.sg : c.buy * (1 + (nCut.th ?? 0));
      if (v < line) return {why: 'n'};
    }
    if (arm && v <= s.lock && (arm.at !== 'close' || o.j === 7)) return {why: 'a'};
    if (xb && s.xa && o.j === 7 && v < s.mu + xb.zb * s.sg) return {why: 'x'};
    if (!s.zsold && o.d >= s.minD && (zAt === 'any' || (zAt === 'intra' && o.j > 0 && o.j < 7) || (zAt === 'close' && o.j === 7) || (zAt === 'open' && o.j === 0))
      && v > s.thr && (gain == null || v >= c.buy * (1 + gain))) {
      if (frac < 1) { s.zsold = true; return {why: 'z', frac}; }
      return {why: 'z'};
    }
    if (o.j === 7) {
      if (arm && v > s.mu + arm.z * s.sg && (arm.g == null || v >= c.buy * (1 + arm.g)) && (arm.d0 == null || o.d >= (arm.d0 === 'n' ? c.n : arm.d0))) s.lock = Math.max(s.lock, c.buy * (1 + (arm.lock ?? 0)));
      if (xb && v > s.mu + xb.z * s.sg) s.xa = true;
      if (arm && arm.t2 && v > s.mu + arm.z * s.sg && v >= c.buy * (1 + arm.t2.g)) s.lock = Math.max(s.lock, c.buy * (1 + arm.t2.lock));
    }
    return null;
  }
  return {meta, init, see};
}
