// r16 「장 중 되돌림」 마지막 꼴(36단 뒤 · train 5만 번 · seed 20261208 로 고름)
//   1) 산 값보다 7.75프로 내리면 판다(손절선 · 한 시간마다 봄)
//   2) 어제 장 끝이 산 값보다 10프로 넘게 높았는데(벌고 있었는데), 오늘 장 중에
//      오늘 가장 높은 값에서 3프로 넘게 내려와 있고 어제 장 끝보다 9프로 넘게 빠지면 그때 판다
//   3) 정한 날에는 팔지 않는다 · 둘 다 안 닿으면 40장날 장 끝에 판다(엔진)
//   앞날 값은 보지 않는다 — c(산 값 · 남은 몫) 와 o(이 때 값 · 오늘 높은 값 · 어제 장 끝)만 쓴다
export const meta = {
  id: 'r16',
  name: '벌 때 무너지면 팔기',
  idea: '많이 벌고 있다가 하루에 크게 무너지면 그날 바로 팔고, 산 값보다 조금 넘게 내리면 판다',
  params: {L: 0.0775, g: 0.10, z: 0.09, x: 0.03, jmin: 1, date: 'none'},
};
export function init(c) {}
export function see(c, o) {
  const P = meta.params;
  if (o.v <= c.buy * (1 - P.L)) return {why: 'c'};
  if (o.j >= P.jmin && o.prev >= c.buy * (1 + P.g) && o.v <= o.prev * (1 - P.z) && o.v <= o.dayHi * (1 - P.x)) return {why: 'r'};
  return null;
}
