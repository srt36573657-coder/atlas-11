// r21 — 시장 따라 손절 바꾸기(주문 1208-0247 · 일꾼 r21 · 36단 가운데 33단을 굳힘)
//   시장 상태(어제까지 시장 하루 오름 c.mkt 만 봄 · 오늘 시장은 모름)
//     무너짐: 최근 3일 합 ≤ −4% 또는 산 뒤 누적 ≤ −8%  → 손절 15%로 넓히고 진 회사는 안 판다(되오르기 쉬움)
//     내림  : 최근 3일 합 ≤ 0(무너짐 아님)            → 5일째부터 9시에, 어제 장 끝이 산 값 이하이면 판다
//     보통  : 그 밖(첫날 포함)                        → 손절 7.8% 만
//   무너짐이 끝난 뒤 5일 동안은 진 회사 팔기를 쉰다(손절은 보통 7.8%) · 오른 회사는 팔지 않고 40장날까지 둔다
export const meta = {
  id: 'r21',
  name: '시장 따라 진 것 팔기',
  idea: '시장이 3일 내리면 5일째부터 산 값 아래 회사를 팔고, 시장이 크게 무너진 뒤엔 참는다',
  params: {stop: 0.078, crashStop: 0.15, crashSum3: -0.04, crashCum: -0.08, downSum3: 0, waitDay: 5, pauseAfterCrash: 5, cutAt: '09:00', hold: 40},
};
const P = meta.params;
export function init(c) { c.st.day = -1; c.st.rg = 'n'; c.st.lastX = null; }
export function see(c, o) {
  const s = c.st;
  if (s.day !== o.d) { // 시장 오름은 하루에 한 번만 바뀐다
    s.day = o.d;
    const m = c.mkt, last = c.d - 1; let rg = 'n';
    if (last >= 1) {
      let s3 = 0, sc = 0;
      for (let i = 1; i <= last; i++) sc += m[i];
      for (let i = Math.max(1, last - 2); i <= last; i++) s3 += m[i];
      if (sc <= P.crashCum || s3 <= P.crashSum3) rg = 'x';
      else if (s3 <= P.downSum3) rg = 'd';
    }
    if (rg === 'x') s.lastX = o.d;
    s.rg = rg;
  }
  const rg = s.rg;
  if (rg === 'd' && o.j === 0 && o.d >= P.waitDay && !(s.lastX != null && o.d - s.lastX <= P.pauseAfterCrash) && o.prev <= c.buy) return {why: 'k'}; // 시장이 내리는 중 · 진 회사
  if (o.v <= c.buy * (1 - (rg === 'x' ? P.crashStop : P.stop))) return {why: rg === 'x' ? 'x' : 'c'}; // 손절
  return null;
}
