// 견줄 것 1 — 옛 법(12월 7일까지): 장 끝 값이 산 값의 88프로 이하면 다음 장날 9시 · 정한 날 9시
export const meta = {id: 'b1', name: '옛 법(장 끝 12프로 · 정한 날)', idea: '장 끝에 12프로 아래면 다음 날 아침, 정한 날 아침에 판다', params: {cut: 0.88}};
export function init(c) { c.st.due = null; }
export function see(c, o) {
  if (o.j === 0 && (c.st.due || o.d >= c.n)) return {why: c.st.due ?? 'd'};
  if (o.j === 7 && o.v <= c.buy * 0.88) c.st.due = 'c';
  return null;
}
