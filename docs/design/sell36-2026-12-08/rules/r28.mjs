// r28 「손익비 맞추기」 — 36단 끝에 굳힌 꼴(주문 1208-0247)
//   잃을 폭 L = 10프로 − 0.45 × 하루 흔들림(σ) (흔들림이 작은 회사일수록 넓게 · 4프로 아래로는 안 좁힘)
//   손절은 두 줄: 산 값의 L × 0.75 아래면 반을, L × 1.25 아래면 남은 것 모두(한 시간마다 · 9시 · 장 끝 포함)
//   이익은 자르지 않음(R = ∞) — 다만 하루 흔들림 4프로 이상 회사는 2L 오르면, 그 뒤 장 끝 가장 높은 값에서 2L 내려온 장 끝에 판다
//   정한 날(c.n)은 쓰지 않음 · 40장날 장 끝까지 안 팔리면 엔진이 그때 판다
export const meta = {
  id: 'r28',
  name: '손익비 두 줄 손절',
  idea: '흔들림이 작을수록 손절을 넓게 두 번에 나눠 팔고, 이익은 자르지 않는다(크게 흔들리는 회사만 크게 오른 뒤 내려오면 판다)',
  params: {A: 0.10, B: -0.45, Lmin: 0.04, Lmax: 0.13, line1: 0.75, line2: 1.25, frac1: 0.5, R: 2, T: 2, trailSig: 0.04, trailAt: 'close', day: 'none'},
};
const P = meta.params;
export function init(c) {
  const s = c.st;
  const L = Math.min(P.Lmax, Math.max(P.Lmin, P.A + P.B * c.sig));
  s.L = L;
  s.stop1 = c.buy * (1 - L * P.line1);   // 얕은 줄: 반을 판다
  s.stop2 = c.buy * (1 - L * P.line2);   // 깊은 줄: 남은 것 모두
  s.s1 = false;
  s.tp = c.sig >= P.trailSig ? c.buy * (1 + P.R * L) : Infinity;  // 흔들림 큰 회사만 R × L 에서 따라 내려오는 선을 켬
  s.T = P.T * L;
  s.hit = false; s.hi = 0;
}
export function see(c, o) {
  const s = c.st, v = o.v;
  // 1) 손절 두 줄(때마다)
  if (v <= s.stop2) return {why: 'c2'};
  if (!s.s1 && v <= s.stop1) { s.s1 = true; return {why: 'c1', frac: P.frac1}; }
  // 2) R × L 에 닿은 뒤: 장 끝 가장 높은 값에서 T 만큼 내려오면 남은 것 모두
  if (s.hit && o.j === 7) {
    if (v > s.hi) s.hi = v;
    if (v <= s.hi * (1 - s.T)) return {why: 't'};
  }
  // 3) R × L 에 처음 닿으면 따라 내려오는 선을 켬(이때는 팔지 않음)
  if (!s.hit && v >= s.tp) { s.hit = true; s.hi = v; }
  return null;
}
