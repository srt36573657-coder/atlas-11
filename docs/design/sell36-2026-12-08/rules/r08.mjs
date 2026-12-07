// r08 단계식 이익 잠금(일꾼 r08 · 주문 1208-0247) — 36단 끝에 고른 꼴
//   ① 첫 손절: 산 값 아래 s0(σ) 에서 판다 — 산 날 앞 60날 하루 흔들림 σ 가 크면 조금 좁게, 작으면 조금 넓게(3 ~ 10프로 안)
//      s0(σ) = 8.3프로 − 0.8 × (σ − 2.9프로) · 까닭: 손절선 아래로 미끄러지는 폭이 σ 에 비례 → 「손절선 + 미끄러짐」을 고르게
//   ② 본전 계단: 산 뒤 +15프로에 한 번이라도 닿으면 산 값 아래로는 안 내려가게 잠근다(산 값에 닿으면 판다)
//   ③ 높은 자리 계단: +80프로에 닿으면 +60프로를 잠그고, +20프로 더 오를 때마다 잠금도 +20프로씩 올린다(+100 → +80 · +120 → +100 …)
//      까닭: 낮고 촘촘한 계단은 흔들림에 걸려 오를 몫만 버렸고, 크게 치솟은 뒤엔 되돌림이 있었다(36단 기록)
//   ④ 어디에도 안 닿으면 엔진이 40장날 장 끝에 판다 — 정한 날(c.n)은 쓰지 않음(36단에서 정한 날로 파는 꼴은 모두 평균을 깎음)
//   때마다(9시 · 10:01 ~ 15:01 한 시간마다 · 장 끝) 지금 값으로 본다 · 앞날 값은 보지 않는다(c.buy · c.sig · o.v 만 씀)
export const meta = {
  id: 'r08',
  name: '높은 계단 이익 잠금',
  idea: '8프로쯤 내리면 팔고, 15프로 오르면 본전을, 80프로 오르면 60프로를 잠가 계단처럼 올린다',
  params: {s0: 0.083, sa: 0.8, sigMid: 0.029, smin: 0.03, smax: 0.10, be: 0.15, first: 0.8, h: 0.2, w: 0.2},
};
const P = meta.params;
export function init(c) {
  const s0 = Math.min(P.smax, Math.max(P.smin, P.s0 - P.sa * (c.sig - P.sigMid)));
  c.st.stop = c.buy * (1 - s0); // 첫 손절 값
  c.st.floor = -Infinity;        // 잠금 값(본전 · 계단)
  c.st.k = 0;                    // 닿은 높은 계단 수
  c.st.hi = c.buy;               // 산 뒤 가장 높은 값(이 때 값까지)
}
export function see(c, o) {
  const st = c.st;
  if (o.v > st.hi) st.hi = o.v;
  if (st.floor < c.buy && st.hi >= c.buy * (1 + P.be)) st.floor = c.buy;   // 본전 계단
  while (st.hi >= c.buy * (1 + P.first + st.k * P.h)) {                     // 높은 계단에 닿으면 잠금을 올린다
    const L = c.buy * (1 + P.first + st.k * P.h - P.w);
    if (L > st.floor) st.floor = L;
    st.k++;
  }
  if (st.floor > st.stop) return o.v <= st.floor ? {why: st.k ? 'L' + st.k : 'b'} : null; // 잠근 뒤엔 잠금 값 아래면 판다
  return o.v <= st.stop ? {why: 'c'} : null;                                              // 그 전엔 첫 손절 값 아래면 판다
}
