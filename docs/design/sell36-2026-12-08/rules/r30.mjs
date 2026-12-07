// r30 「진 것은 빨리, 이긴 것은 오래」 갈래의 마지막 법(36단 · train 5만 번 · seed 20261208 로 고름)
//   36단에서 배운 것: 처음 며칠 안에 빨리 자르면(어떤 꼴이든) 몫이 크게 줄었다 → 「빨리」 대신 「내릴수록 조금씩」 자른다.
//   이긴 것은 40장날까지 든다. 넓은 트레일링(꼭대기 장 끝 값에서 15프로)은 많이 흔들리는 회사(하루 흔들림 4.2프로 이상)에만 쓴다.
//   꾀가 정한 날(c.n)은 쓰지 않는다(이긴 것에 쓰면 몫이 크게 줄고, 진 것에 써도 줄었다).
//   1) 나눠 자르기: 산 값에서 지금까지 가장 깊이 내린 몫 dd(때마다 · 9시 · 한 시간마다 · 장 끝)가
//      A = 3.2% − 0.3 × (sig − 2.9%) 를 넘으면, B = 15.2% − 0.3 × (sig − 2.9%) 에 닿을 때까지 내린 만큼 곧게 나눠 판다(B 에 닿으면 남은 것 모두)
//   2) 넓은 트레일링: sig ≥ 4.2% 회사만 · 장 끝 가장 높았던 값이 산 값보다 10프로 넘게 오른 뒤 · 장 끝 값이 그 꼭대기의 85프로 이하면 남은 것 모두 판다
//   3) 나머지는 40장날 장 끝에 판다(엔진) · 앞날 값은 보지 않는다(이 때 값 · 산 셈만 씀)
export const meta = {
  id: 'r30',
  name: '조금씩 자르고 오래 들기',
  idea: '내릴수록 조금씩 나눠 팔고, 오르는 것은 40날 들되 많이 흔들리는 회사는 꼭대기에서 15프로 내리면 판다',
  params: {A: 0.032, B: 0.152, volShift: 0.3, sig0: 0.029, look: '때마다(9시 · 10:01 ~ 15:01 · 장 끝)', trail: 0.15, trailOn: 0.10, trailSig: 0.042, trailLook: '장 끝', N: 40, useN: false},
};
const A0 = 0.032, B0 = 0.152, RV = 0.3, S0 = 0.029, TW = 0.15, TON = 0.10, TSIG = 0.042;
export function init(c) { c.st.mc = c.buy; c.st.dd = 0; }
export function see(c, o) {
  const b = c.buy, v = o.v, st = c.st;
  if (o.j === 0) { const pc = c.closes[c.closes.length - 1]; if (pc > st.mc) st.mc = pc; }
  // 1) 나눠 자르기
  const dd = 1 - v / b; if (dd > st.dd) st.dd = dd;
  const sh = RV * (c.sig - S0), A = Math.max(0, A0 - sh), B = B0 - sh;
  const keep = Math.max(0, Math.min(1, (B - st.dd) / (B - A)));
  if (keep <= 1e-9) return {why: 'r'};
  if (c.held - keep > 1e-6) return {why: 'r1', frac: c.held - keep};
  // 2) 넓은 트레일링 — 많이 흔들리는 회사가 이기고 있을 때만
  if (c.sig >= TSIG && o.j === 7 && st.mc >= b * (1 + TON) && v <= st.mc * (1 - TW)) return {why: 't'};
  return null;
}
