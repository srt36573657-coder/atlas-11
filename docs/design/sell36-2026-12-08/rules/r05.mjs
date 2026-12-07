// r05 흔들림 맞춤 손절 — 36단 끝에 굳힌 꼴: 재산 바닥 지키기(한쪽으로만 줄이는 CPPI · 흔들림 맞춤 배수)
//   재산 W = 판 돈 + 남은 주식 값(산 돈 = 1) · 여유 = W − 바닥 F
//   들고 있어도 되는 주식 값 = 배수 m × 여유 · m = λ ÷ σr × (σr ÷ σ)^p = 0.8 × 0.0287 ÷ σ²(흔들림 σ 가 크면 작아짐)
//   넘는 몫은 그 때 값에 판다(한 시간마다 · 9시 · 장 끝 모두 봄) · 다시 사지는 않음 · 40장날 장 끝에 남은 것은 엔진이 판다
//   정한 날(c.n)은 쓰지 않음 — 엔진에서 길과 상관없이 뽑는 수라 섞으면 꼬리만 나빠짐(4 · 30단)
export const meta = {id: 'r05', name: '흔들림 맞춤 바닥 지키기',
  idea: '내 돈이 바닥(산 돈의 90%)에 가까워질수록 조금씩 팔고, 많이 흔들리는 회사일수록 일찍부터 더 많이 판다',
  params: {F: 0.8995, lam: 0.8, sr: 0.0287, p: 2, ms: 0.005}};
export function init(c) { c.st.cash = 0; }
export function see(c, o) {
  const {F, lam, sr, p, ms} = meta.params;
  const Pv = o.v / c.buy, h = c.held;
  const W = c.st.cash + h * Pv;                      // 지금 재산(산 돈 = 1)
  const m = lam / sr * Math.pow(sr / c.sig, p);      // 배수 — σ² 에 반비례
  const E = Math.max(0, m * (W - F));                // 들고 있어도 되는 주식 값
  const hs = Math.min(h, E / Pv);                    // 들고 있을 몫(늘리지는 않음)
  if (h - hs > ms || (hs <= 1e-9 && h > 1e-9)) {     // 줄일 몫이 0.5프로 넘으면 판다 · 남길 몫이 거의 없으면 다 판다
    const f = hs <= ms ? h : h - hs;
    c.st.cash += f * Pv;
    return {why: 'f', frac: f};
  }
  return null;
}
