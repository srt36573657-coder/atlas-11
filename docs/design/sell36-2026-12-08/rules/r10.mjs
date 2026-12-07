// r10 「날수 하나로 팔기」 — 꾀마다 정한 날 대신 모든 회사를 같은 날수(40장날 장 끝)에 판다 + 나눠 파는 손절 비탈
//   때마다(9시 · 10:01 ~ 15:01 · 장 끝) 산 값 대비 몫 r 을 보고, 지금까지 본 가장 낮은 몫(lo)이
//   a = -3.9% + 0.6 × 하루 흔들림(sig) 아래로 내려가면 b = -17.9% + 0.6 × sig 까지 내린 만큼 곧게 나눠 판다(b 에 닿으면 남은 것 모두)
//   안 내려간 몫은 40장날 장 끝에 모두 판다 · 앞날 값은 보지 않는다(이 때 값 · 산 셈만 씀)
export const meta = {
  id: 'r10',
  name: '40날 들고 나눠 손절',
  idea: '안 내리면 40장날 장 끝에 팔고, 산 값 아래로 내릴수록 조금씩 나눠 판다',
  params: {N: 40, at: '장 끝(15:30)', a: -0.039, b: -0.179, k: 0.6, look: '때마다(9시 · 한 시간마다 · 장 끝)'},
};
const N = 40, A = -0.039, B = -0.179, K = 0.6;
export function init(c) { c.st.lo = Infinity; }
export function see(c, o) {
  if (o.d >= N && o.j === 7) return {why: 'd'};
  const r = o.v / c.buy - 1;
  if (r < c.st.lo) c.st.lo = r;
  const sh = K * c.sig, a = A + sh, b = B + sh;
  const keep = Math.max(0, Math.min(1, (c.st.lo - b) / (a - b)));
  if (keep <= 1e-9) return {why: 'c'};
  const f = c.held - keep;
  return f > 1e-6 ? {why: 'c1', frac: f} : null;
}
