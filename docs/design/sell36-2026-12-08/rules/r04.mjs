// r04 — 이익 실현선 + 손절선(브래킷) 갈래 · 36단 끝에 남은 꼴(주문 1208-0247)
//   위 선(이익 실현): 12 · 20(반) · 30 · 60 · 100프로 모두 train mean 을 깎아 없앰 → 위아래 폭 비율 = 위는 열어 둠
//   아래 선(손절): 한 줄 대신 「비탈」 — 산 값 아래 0.5 × 손절폭에서 팔기 시작해 1.5 × 손절폭에서 다 판다(떨어진 만큼 고르게 · 판 것은 되사지 않음)
//   손절폭 = 9.85프로 − 0.25 × σ(산 날 앞 60날 하루 흔들림) · σ 가 6프로 이상인 회사는 산 다음 날 9시에 판다
//   정한 날(c.n)에는 팔지 않고, 위 둘에 안 걸리면 40장날 장 끝까지 들고 간다(엔진이 판다)
export const meta = {
  id: 'r04',
  name: '비탈 손절 끝까지 들기',
  idea: '산 값 아래로 내려갈수록 조금씩 팔고, 오르면 팔지 않고 40장날까지 둔다',
  params: {slA: 0.0985, slB: 0.25, rampLo: 0.5, rampHi: 1.5, sigCut: 0.06, tp: null, exit: '40장날 장 끝(정한 날 안 씀)', check: '9시 · 10시 1분 ~ 3시 1분 · 장 끝 모두'},
};
const P = meta.params;

export function init(c) {
  c.st.sl = Math.min(1, Math.max(0, P.slA - P.slB * c.sig)); // 이 회사의 손절폭(비탈 가운데)
}

export function see(c, o) {
  if (c.sig >= P.sigCut) return {why: 's'}; // 하루 6프로 넘게 출렁이던 회사 — 첫 때(산 다음 날 9시)에 다 판다
  const sl = c.st.sl, lo = P.rampLo * sl, hi = P.rampHi * sl;
  const dd = 1 - o.v / c.buy; // 산 값에서 얼마나 내려왔나
  const keep = Math.min(1, Math.max(0, (hi - dd) / (hi - lo))); // 이만큼만 남긴다(lo 위면 1 · hi 아래면 0)
  if (c.held - keep > 1e-6) return {why: 'c', frac: keep <= 1e-6 ? 1 : c.held - keep};
  return null;
}
