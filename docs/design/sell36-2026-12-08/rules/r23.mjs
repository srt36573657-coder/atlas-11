// r23 「크게 오른 다음 날 팔기」 갈래의 마지막 꼴(36단 · 기록 results/r23.md)
//   ① 손절선: 한 시간마다(9시 · 10:01 ~ 15:01 · 장 끝) 값이 산 값 × (1 − L) 아래면 판다 · L = 8.3% − 0.5 × (흔들림 − 2.87%) (3% ~ 20%)
//   ② 식기 시작: 산 값보다 10% 넘게 번 날 하루 5% 넘게 오르면(장 끝/어제 장 끝) — 다음 날 한 시간마다 그 장 끝보다 7% 넘게 내리면 바로 판다
//   ③ 그 밖에는 40장날 장 끝까지 든다(엔진이 판다)
export const meta = {
  id: 'r23',
  name: '큰 오름 뒤 식으면 팔기',
  idea: '많이 번 뒤 하루 크게 오르고 다음 날 7프로 넘게 꺼지면 판다 · 손해는 8프로쯤에서 끊는다',
  params: {spike: 0.05, hot: 0.10, cool: 0.07, coolDays: 1, cut: 0.083, cutSig: 0.5, sigMid: 0.0287, cutMin: 0.03, cutMax: 0.20, hold: 40},
};
const P = meta.params;
export function init(c) { c.st.fD = 0; c.st.fSc = 0; }
export function see(c, o) {
  const st = c.st, d = o.d, j = o.j;
  // ① 손절선(흔들림에 맞춤 — 출렁이는 회사는 조금 좁게, 잔잔한 회사는 조금 넓게)
  const L = Math.min(P.cutMax, Math.max(P.cutMin, P.cut - P.cutSig * (c.sig - P.sigMid)));
  if (o.v <= c.buy * (1 - L)) return {why: 'c'};
  // ② 큰 오름 다음 날: 그 장 끝보다 7% 넘게 내리면 판다(식기 시작)
  if (st.fD && d > st.fD && d <= st.fD + P.coolDays) {
    if (o.v <= st.fSc * (1 - P.cool)) { st.fD = 0; return {why: 'u'}; }
  }
  if (st.fD && d >= st.fD + P.coolDays && j === 7) st.fD = 0;
  // 큰 오름 찾기(장 끝): 하루 5% 넘게 오름 + 산 값보다 10% 넘게 번 상태
  if (j === 7 && o.v / o.prev - 1 >= P.spike && o.v / c.buy - 1 >= P.hot) { st.fD = d; st.fSc = o.v; }
  return null;
}
