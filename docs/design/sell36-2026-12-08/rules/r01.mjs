// r01 고정 손절선 — 산 값보다 7.8프로 내려가면 바로 판다(한 시간마다 봄: 9:00 · 10:01 ~ 15:01 · 15:30 여덟 때)
//   꾀가 정한 날에는 팔지 않는다(36단에서 정한 날을 쓰는 꼴 열 가지가 모두 고른 몫을 깎음) · 선에 안 닿으면 40장날 장 끝에 엔진이 판다
//   보는 값: c.buy(산 값) · o.v(이 때 값)만 — 앞날 값 · 파일 · import 안 씀
export const meta = {
  id: 'r01',
  name: '고정 손절선 7.8프로',
  idea: '산 값보다 7.8프로 내리면 바로 팔고, 아니면 40장날 뒤에 판다',
  params: {cut: 0.078, check: 'hourly-8', decidedDay: false, hold: 40},
};
const CUT = 0.078;
export function init(c) {}
export function see(c, o) {
  if (o.v <= c.buy * (1 - CUT)) return {why: 'c'};
  return null;
}
