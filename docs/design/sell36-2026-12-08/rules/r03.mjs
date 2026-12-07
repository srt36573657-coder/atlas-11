// r03 — 갈래 「정한 날 없이 손절과 따라가는 손절만」 · 36단(train 5만 번 · seed 20261208) 뒤 굳힌 꼴(24단)
//   산 값 밑 2 · 4 · 6 · 8 · 10 · 12 · 14 · 16% 여덟 칸 — 값이 칸에 닿을 때마다 처음 몫의 8분의 1씩 판다(마지막 칸에서 남은 것 모두)
//   칸 폭은 그 회사 하루 흔들림(σ)에 맞춘다: 폭 × (2.9% ÷ σ)^0.25 (0.5 ~ 2배) — 차분한 회사는 조금 넓게 · 출렁이는 회사는 조금 좁게
//   9시 · 10시 1분 ~ 3시 1분 · 장 끝, 때마다 본다 · 따라가는 손절은 끔(36단에서 따라가기 꼴 열하나 가운데 평균을 0.01 넘게 올린 것이 없음 · 열은 깎음) · 정한 날(c.n)은 안 씀 · 40장날 장 끝까지
const RUNGS = [0.02, 0.04, 0.06, 0.08, 0.10, 0.12, 0.14, 0.16], EACH = 1 / 8, SREF = 0.029, G = 0.25, FMIN = 0.5, FMAX = 2;
export const meta = {
  id: 'r03', name: '여덟 칸 나눠 손절',
  idea: '산 값에서 2%씩 더 내릴 때마다 8분의 1씩 팔고, 오르면 40날까지 그냥 들고 간다',
  params: {rungs: RUNGS, each: EACH, sigRef: SREF, sigPow: G, sigClamp: [FMIN, FMAX], check: '때마다(9시 ~ 장 끝 8번)', trail: '끔', fixedDay: '안 씀', hold: 40},
};
export function init(c) {
  const fz = Math.min(FMAX, Math.max(FMIN, Math.pow(SREF / c.sig, G)));
  c.st.line = RUNGS.map(s => c.buy * (1 - s * fz));
  c.st.done = RUNGS.map(() => false);
}
export function see(c, o) {
  const st = c.st, K = RUNGS.length; let f = 0, all = false;
  for (let i = 0; i < K; i++) {
    if (st.done[i] || o.v > st.line[i]) continue;
    st.done[i] = true; if (i === K - 1) all = true; else f += EACH;
  }
  if (all) return {why: 'c'};
  if (f > 0) return {why: 'c1', frac: f};
  return null;
}
