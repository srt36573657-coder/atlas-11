// r24 — 너무 높이 떴을 때 팔기(Z점수) · 36단 끝에 굳힌 꼴(일꾼 r24 · 주문 1208-0247 · 2026-12-08)
//   Z = (오늘 장 끝 값 − 어제까지 20장날 장 끝 평균) ÷ 그 20날 장 끝 값의 표준편차(볼린저 띠)
//   ① 장 끝에 Z > 3.25 이면 「너무 높이 떴다」고 표시한다(그 뒤 잠금 줄 = 산 값)
//   ② 표시된 뒤 값이 산 값 이하로 내려오면 판다(9시 · 한 시간마다 · 장 끝 모두 잰다)
//   ③ 산 값보다 7.8프로 내리면 판다(모든 때) · ④ 그 밖에는 40장날 장 끝까지 들고 있는다(엔진이 판다)
//   36단에서 배운 것: Z 가 넘자마자 파는 꼴은 어떤 k · z · 때에도 mean 을 깎았다(뜬 회사는 더 올랐다)
//   → 뜬 것은 표시만 하고, 산 값까지 다시 무너질 때(오름이 꺾인 표) 판다 · 정한 날은 쓰지 않는다(쓰면 mean 이 줄었다)
export const meta = {id: 'r24', name: '높이 뜬 뒤 무너지면 팔기', idea: '아주 높이 뛰었던 회사가 산 값까지 도로 내려오면 팔고, 산 값보다 7.8프로 내리면 판다', params: {k: 20, z: 3.25, lock: 0, stop: 0.078, hold: 40, zAt: '장 끝', checkAt: '모든 때'}};
const K = 20, Z = 3.25, STOP = 0.078;
export function init(c) { c.st.h = c.past.slice(); c.st.dd = 0; c.st.mu = NaN; c.st.sd = NaN; c.st.armed = false; }
export function see(c, o) {
  const s = c.st, v = o.v;
  if (o.d !== s.dd) { // 새 날: 어제 장 끝 값을 붙이고 20날 평균 · 표준편차를 다시 잰다
    if (o.d >= 2) s.h.push(c.closes[o.d - 1]);
    s.dd = o.d;
    const h = s.h, L = h.length; let a = 0, q = 0, n = 0;
    for (let i = Math.max(0, L - K); i < L; i++) { const x = h[i]; if (x > 0) { a += x; q += x * x; n++; } }
    if (n >= 2) { s.mu = a / n; s.sd = Math.sqrt(Math.max(0, q / n - s.mu * s.mu)); } else { s.mu = NaN; s.sd = NaN; }
  }
  if (v <= c.buy * (1 - STOP)) return {why: 'c'};      // 7.8프로 잃으면
  if (s.armed && v <= c.buy) return {why: 'a'};         // 높이 떴다가 산 값까지 무너지면
  if (o.j === 7 && v > s.mu + Z * s.sd) s.armed = true; // 장 끝에 너무 높이 떴는지 표시
  return null;
}
