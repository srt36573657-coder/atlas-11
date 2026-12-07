// r15 「잇달아 내린 날 수」 갈래 — 36단 끝에 고른 마지막 법(train 5만 번 · seed 20261208 로 고름)
//  ① 손절선 = 산 값 × (1 − (10.5프로 − 0.8 × σ)) · σ = 산 날 앞 60날 하루 흔들림(c.sig) · 3 ~ 15프로 사이 · 한 시간마다 봄
//     (σ 2프로면 8.9프로 · 3프로면 8.1프로 · 4프로면 7.3프로 · 5프로면 6.5프로 아래에서 판다)
//  ② 흔들림이 아주 큰 회사(σ 5.5프로 이상)는 꾀가 정한 날 아침 9시에 판다
//  ③ 산 값 위에서 장 끝 값이 6일 잇달아 내리면 다음 날 아침 9시에 판다
//  ④ 그 밖에는 40장날 끝까지 들고 있다(엔진이 40장날 장 끝에 판다)
//  같은 때 여럿이면: 미뤄 둔 ③ → ② → ① 차례
export const meta = {
  id: 'r15',
  name: '잇달아 6일 · 맞춤 손절',
  idea: '많이 출렁이는 회사일수록 더 일찍 손해를 끊고, 산 값 위에서 6일 내리 떨어지면 다음 날 아침에 판다',
  params: {stopBase: 0.105, stopPerSig: -0.8, stopMin: 0.03, stopMax: 0.15, jumpySig: 0.055, streakDays: 6, streakAboveBuy: true, streakSellAt: '다음 날 9시'},
};
const P = meta.params;
export function init(c) {
  c.st.s = 0; // 장 끝 값이 잇달아 내린 날 수
  c.st.due = false; // 다음 날 9시에 팔 차례인가
  c.st.cut = Math.min(P.stopMax, Math.max(P.stopMin, P.stopBase + P.stopPerSig * c.sig)); // 이 회사의 손절 몫
}
export function see(c, o) {
  const st = c.st;
  if (o.j === 0) {
    if (st.due) { st.due = false; return {why: 's'}; }
    if (c.sig >= P.jumpySig && o.d >= c.n) return {why: 'd'};
  }
  if (o.v <= c.buy * (1 - st.cut)) return {why: 'c'};
  if (o.j === 7) {
    st.s = o.v < o.prev ? st.s + 1 : 0;
    if (st.s >= P.streakDays && (!P.streakAboveBuy || o.v >= c.buy)) st.due = true;
  }
  return null;
}
