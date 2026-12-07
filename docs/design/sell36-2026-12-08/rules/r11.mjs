// r11 「정한 날 늘이고 줄이기」 — 36단 끝에 고른 꼴(train 5만 번 · seed 20261208 로만 고름)
//   1) 정한 날 늘이기: 팔 날 T = 올림(f × n) + k, 40장날 벽에서 멈춤. f 를 키울수록 고른 몫이 커져(2단 · 7단 · 24단)
//      f ≥ 13.4 면 n = 3 ~ 9 모두 40장날 벽에 닿는다 → 정한 날을 끝까지 늘림(40장날 장 끝에 팖)
//   2) 장 중 손절(9시 ~ 15시 1분, 한 시간마다): 산 값보다 cutDay 만큼 내리면 판다(19단 · 32단)
//   3) 장 끝 손절(15시 30분): 산 값보다 (A − B × 흔들림) 만큼 내리면 판다 · 흔들림이 클수록 좁게(10단 · 16단 · 19단 · 31단)
//      흔들림 = 산 날 앞 60날 하루 흔들림(c.sig, 엔진이 주는 값) · 선은 low ~ high 로 묶음
//   앞날 값은 안 본다(c · o 만 씀 · import 없음)
export const meta = {
  id: 'r11',
  name: '끝까지 늘이고 두 선 손절',
  idea: '정한 날을 40장날까지 늘리고, 장 중엔 8.5프로, 장 끝엔 흔들림 맞춘 선 아래면 판다',
  params: {f: 14, k: 0, cap: 40, cutDay: 0.085, A: 0.098, B: 1.2, low: 0.03, high: 0.2},
};
const P = meta.params;
export function init(c) {
  c.st.T = Math.max(1, Math.min(P.cap, Math.ceil(P.f * c.n) + P.k));            // 늘인 정한 날(모두 40)
  c.st.Lc = Math.min(P.high, Math.max(P.low, P.A - P.B * c.sig));              // 장 끝 선(흔들릴수록 좁게)
}
export function see(c, o) {
  if (o.d >= c.st.T && o.j === 7) return {why: 'd'};                           // 늘인 정한 날 장 끝
  if (o.j < 7 && o.v <= c.buy * (1 - P.cutDay)) return {why: 'c'};             // 장 중 손절
  if (o.j === 7 && o.v <= c.buy * (1 - c.st.Lc)) return {why: 'k'};            // 장 끝 손절
  return null;
}
