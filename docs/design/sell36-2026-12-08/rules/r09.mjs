// r09 나눠 팔기 — 36단(train 5만 번 · seed 20261208)으로 고른 꼴 · 자세한 기록은 results/r09.md
//   ① 내릴 때 나눠 팔기(미끄럼): 산 값에서 l1 만큼 내리면 팔기 시작해 l2 에서 다 판다 · 그 사이는 내린 만큼 판다(한 번에 5% 몫 넘게 모이면)
//      띠는 흔들림(sig)에 맞춘다 — sig 가 3% 보다 1%p 크면 띠를 0.5%p 얕게(일찍 팔기 시작) · 작으면 깊게
//   ② 오르는 것은 팔지 않는다(오를 때 먼저 팔기는 36단에서 모두 mean 을 줄여 버림)
//   ③ 마지막 이틀(39 · 40날): 어제 장 끝보다 0.3sig 넘게 오른 때 남은 것 모두 판다 · 안 오르면 40날 장 끝에 엔진이 판다
export const meta = {
  id: 'r09',
  name: '내릴 때 나눠 팔기',
  idea: '값이 내리면 조금씩 나눠 팔고, 오르는 것은 끝까지 들고 있다가 마지막 이틀 중 오를 때 판다',
  params: {l1: 0.0425, l2: 0.1375, sigK: -0.5, sigMid: 0.03, step: 0.05, endFrom: 39, endK: 0.3},
};
const P = meta.params;
export function init(c) {
  const s = c.sig - P.sigMid;
  c.st.l1 = Math.max(0, P.l1 + P.sigK * s);                  // 팔기 시작하는 내림 몫
  c.st.l2 = Math.max(c.st.l1 + 0.002, P.l2 + P.sigK * s);     // 다 파는 내림 몫
}
export function see(c, o) {
  const v = o.v, st = c.st;
  // ① 내릴 때 나눠 팔기 — 남길 몫 = 1(l1 위) → 0(l2 아래) 사이를 곧게
  const dn = 1 - v / c.buy;
  const keep = dn <= st.l1 ? 1 : dn >= st.l2 ? 0 : 1 - (dn - st.l1) / (st.l2 - st.l1);
  if (keep <= 1e-9) return {why: 'g'};
  if (c.held - keep > P.step) return {why: 'gp', frac: c.held - keep};
  // ③ 마지막 이틀 — 어제 장 끝보다 0.3sig 넘게 오르면 남은 것 모두
  if (o.d >= P.endFrom && v >= o.prev * (1 + P.endK * c.sig)) return {why: 'sp'};
  return null;
}
