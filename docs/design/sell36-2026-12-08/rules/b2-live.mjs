// 견줄 것 2 — 지금 법(sell-v3 · 12월 8일부터): 한 시간마다 · 산 값의 88프로 이하 · 오른 뒤 가장 높았던 값의 95프로 이하 · 정한 날 9시(먼저 닿는 것 · 같은 때면 정한 날 → 12프로 → 5프로)
export const meta = {id: 'b2', name: '지금 법(12프로 · 오른 뒤 5프로 · 정한 날)', idea: '정한 날 아침, 12프로 내리면, 오른 뒤 높은 값에서 5프로 내리면 판다', params: {cut: 0.88, drop: 0.05}};
export function init(c) {}
export function see(c, o) {
  if (o.d >= c.n && o.j === 0) return {why: 'd'};
  if (o.v <= c.buy * 0.88) return {why: 'c'};
  if (c.peak > c.buy && o.v <= c.peak * 0.95) return {why: 't'};
  return null;
}
