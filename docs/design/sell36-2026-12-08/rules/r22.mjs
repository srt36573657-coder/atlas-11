// r22 — 시장보다 약하면 팔기(주문 1208-0247 · 일꾼 r22 · 36단 3번 꼴)
//   rel = 산 뒤 「이 회사 로그 오름 − 시장 로그 오름 합」(어제 장 끝 · 어제까지 시장 = 9시에 다 아는 셈)
//   ① 굳은 선: 때마다(9시 · 10:01 ~ 15:01 한 시간마다 · 장 끝) 값이 산 값보다 8.25프로 넘게 내리면 바로 판다
//   ② 앞섰다 처짐: rel 이 한 번이라도 +15프로 넘게 앞섰다가, 가장 앞섰던 때보다 15프로 넘게 처지면 9시에 판다
//   ③ 무른 선: 어제 장 끝이 산 값보다 5프로 넘게 내렸고 rel 이 −2프로 아래면 9시에 판다
//      → 시장이 산 뒤 3프로 넘게 빠져 함께 내린 것이면 rel 이 덜 처져 보여 봐준다
//   셋 다 아니면 40장날 장 끝에 판다(엔진이 팖)
//   보는 것: c.buy · c.closes(어제까지 장 끝) · c.mkt(어제까지 시장 하루 오름) · o.v(지금 값)만 — 앞날 값은 안 봄
export const meta = {id: 'r22', name: '시장보다 약하면 팔기',
  idea: '5프로 내렸는데 시장보다도 처지면 다음 날 아침 판다(시장 탓이면 봐줌) · 8.25프로 내리면 바로 판다',
  params: {soft: 0.05, x: 0.02, beta: 1, hard: 0.0825, fadeFrom: 0.15, fade: 0.15,
    softLook: '어제 장 끝 · 어제까지 시장 → 9시에 팖', hardLook: '때마다(9시 · 한 시간마다 · 장 끝)', N: 40}};
const SOFT = 0.05, X = 0.02, HARD = 0.0825, FROM = 0.15, FADE = 0.15;
export function init(c) { c.st.ms = 0; c.st.top = 0; }
export function see(c, o) {
  const d = o.d, s = c.st;
  if (o.j === 0) s.ms += c.mkt[d - 1];                            // 어제까지 시장 오름 합(c.mkt[0] = 0)
  if (o.v <= c.buy * (1 - HARD)) return {why: 'hard'};            // ① 굳은 선
  if (o.j === 0 && d >= 2) {
    const y = c.closes[d - 1], rel = Math.log(y / c.buy) - s.ms;
    if (rel > s.top) s.top = rel;
    if (s.top >= FROM && rel < s.top - FADE) return {why: 'fade'};      // ② 앞섰다 처짐
    if (y <= c.buy * (1 - SOFT) && rel < -X) return {why: 'weak'};      // ③ 무른 선
  }
  return null;
}
