// 견줄 것 0 — 꾀가 정한 날 아침 9시에만 팖(다른 것은 안 봄)
export const meta = {id: 'b0', name: '정한 날에만 팔기', idea: '꾀가 정한 날 아침 9시에 판다', params: {}};
export function init(c) {}
export function see(c, o) { return o.d >= c.n && o.j === 0 ? {why: 'd'} : null; }
