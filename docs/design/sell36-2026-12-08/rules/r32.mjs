// r32 — 새 높은 값이 안 나온 날 수(일꾼 r32 · 주문 1208-0247 · 36단 끝에 고른 꼴 = 단19)
//   ① 때마다(9시 · 10시 1분 ~ 3시 1분 · 장 끝) 값이 산 값의 92.2프로 이하면 그때 판다(손절 7.8프로)
//   ② 장 끝마다: 산 뒤 가장 높은 장 끝 값을 20장날 동안 못 넘었고, 오늘 장 끝 값이 그 높은 값보다 10프로 넘게 아래면 그 장 끝에 판다
//   ③ 둘 다 아니면 40장날 장 끝(엔진)에 판다 · 정한 날(c.n)은 보지 않는다(36단에서 지워짐)
export const meta = {id: 'r32', name: '20날 못 넘으면 팔기', idea: '가장 높은 값을 20날 동안 못 넘고 그보다 10프로 내려오면 판다 · 7.8프로 잃으면 바로 판다',
  params: {m: 20, dd: 0.10, stop: 0.922, hi: 'close', sell: 'close', stopCheck: 'hour', useN: false}};
export function init(c) { c.st.hi = c.buy; c.st.L = 0; }
export function see(c, o) {
  const s = c.st;
  if (o.v <= c.buy * 0.922) return {why: 'c'};
  if (o.j !== 7) return null;
  if (o.v >= s.hi) { s.L = o.d; if (o.v > s.hi) s.hi = o.v; return null; }
  if (o.d - s.L >= 20 && o.v <= s.hi * (1 - 0.10)) return {why: 'm'};
  return null;
}
