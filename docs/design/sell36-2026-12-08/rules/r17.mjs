// r17 — 아침에 크게 떨어져 열리면 팔기(주문 1208-0247 · 일꾼 r17)
//   흔들림 σ = 산 날 앞 60날 하루 흔들림(c.sig). 갭은 프로가 아니라 σ 의 몇 배로 잰다(엔진 9시 값의 흔들림이 σ 에 비례하므로).
//   ① 9시 값이 어제 장 끝보다 1.2σ 넘게 낮으면 → 9시에 바로 판다(그만큼 큰 갭은 흔들림만으론 거의 안 나와 그날 큰 내림의 표시)
//   ② 9시 값이 0.8σ 넘게 낮은 「경고 날」에 10시 1분 ~ 3시 1분 값이 9시 값보다 1.3σ 더 내리면 → 그때 판다(장 끝엔 안 팖)
//   ③ 손절선: 산 값 × (1 − (11.47% − 1.2σ)) 아래면 → 그때 판다(9시 · 한 시간마다 · 장 끝 모두 봄 · σ 클수록 선이 좁아짐)
//   ④ 그 밖엔 정한 날을 쓰지 않고 40장날 장 끝까지 들고 있는다(엔진이 그때 판다)
export const meta = {
  id: 'r17',
  name: '아침 큰 갭 팔기',
  idea: '아침에 평소보다 훨씬 크게 떨어져 열리거나, 떨어져 연 날 더 내리거나, 손절선 아래로 가면 판다',
  params: {gapK: 1.2, warnK: 0.8, warnDrop: 1.3, warnLastJ: 6, stopA: 0.1147, stopB: 1.2, useDay: false, hold: 40},
};
const P = meta.params;
export function init(c) {
  c.st.cut = c.buy * (1 - Math.max(0, P.stopA - P.stopB * c.sig)); // 손절선 값
  c.st.gapF = Math.exp(-P.gapK * c.sig);    // 큰 갭: 어제 장 끝 × 이 값 이하
  c.st.warnF = Math.exp(-P.warnK * c.sig);  // 경고 갭: 어제 장 끝 × 이 값 이하
  c.st.dropF = Math.exp(-P.warnDrop * c.sig); // 경고 날: 9시 값 × 이 값 이하로 더 내림
  c.st.warnDay = 0;
  c.st.warnLv = 0;
}
export function see(c, o) {
  if (o.v <= c.st.cut) return {why: 'c'};
  if (o.j === 0) {
    if (o.v <= o.prev * c.st.gapF) return {why: 'g'};
    if (o.v <= o.prev * c.st.warnF) { c.st.warnDay = o.d; c.st.warnLv = o.v * c.st.dropF; }
    return null;
  }
  if (o.j <= P.warnLastJ && c.st.warnDay === o.d && o.v <= c.st.warnLv) return {why: 'gx'};
  return null;
}
