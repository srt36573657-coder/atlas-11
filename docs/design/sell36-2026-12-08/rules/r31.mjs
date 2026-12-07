// r31 「산 다음 날 모양 보기」 — 36단 끝에 남은 꼴(주문 1208-0247)
//   1) 아주 출렁이던 회사(산 날 앞 60날 하루 흔들림 σ ≥ 5.5프로)는 첫날 모양이 살려 주지 못함 → 산 다음 날 9시에 다 판다
//   2) 산 다음 날 장 끝(15:30)에 모양을 본다(이 값으로 판다)
//      · σ 5 ~ 5.5프로: 산 값보다 1.5프로 넘게 빠졌거나 5프로 넘게 올랐으면 판다(크게 오른 날 뒤엔 되밀림이 커서)
//      · σ 3 ~ 5프로: 산 값보다 4.5프로 넘게 빠졌으면 판다
//      · σ 3프로 밑: 빠져도 되오르는 몫이 커서 팔지 않는다
//   3) 둘째 날 장 끝: σ 4프로 넘는 회사가 산 값보다 8프로 넘게 밑이면 남은 것을 판다
//   4) 그 밖에는 비탈 — 산 값 아래 2.7프로(0.3 × 9.12)에서 팔기 시작해 15.5프로(1.7 × 9.12)까지 내린 만큼 고르게 나눠 판다(때마다 8번 봄)
//   5) 정한 날(c.n)은 쓰지 않는다(길과 따로 뽑힌 수라 일찍 파는 것일 뿐) · 남은 것은 40장날 장 끝에 엔진이 판다
export const meta = {
  id: 'r31',
  name: '산 다음 날 보고 팔기',
  idea: '산 다음 날 저녁 값을 보고 많이 빠졌으면 팔고, 아니면 내린 만큼 조금씩 팔며 40장날까지 둔다',
  params: {
    L: 0.0912, rampLo: 0.3, rampHi: 1.7, check: '9시 · 10시 1분 ~ 3시 1분 · 장 끝 모두(비탈)',
    jumpySig: 0.055, jumpyAt: '산 다음 날 9시',
    lookAt: '산 다음 날 장 끝(15:30)',
    tier: {sig: 0.05, weak: 0.015, strong: 0.05},
    weak: {sig: 0.03, cut: 0.045},
    day2: {day: 2, sig: 0.04, cut: 0.08},
    trail: '안 씀(36단에서 늘 손해)', planned: '안 씀(정한 날 9시 팔기는 늘 손해)', end: '40장날 장 끝'
  }
};
const L = 0.0912, RLO = 0.3, RHI = 1.7, JUMPY = 0.055;
const TSIG = 0.05, TWEAK = 0.015, TSTRONG = 0.05;
const WSIG = 0.03, WCUT = 0.045;
const D2DAY = 2, D2SIG = 0.04, D2CUT = 0.08;

export function init(c) { c.st.looked = false; }

export function see(c, o) {
  if (c.sig >= JUMPY) return {why: 'h'};                       // 1) 아주 출렁이는 회사 — 첫 때(산 다음 날 9시)에 다 판다
  if (o.j === 7 && o.d === 1 && !c.st.looked) {                // 2) 산 다음 날 장 끝 모양
    c.st.looked = true;
    const r = o.v / c.buy - 1;
    if (c.sig >= TSIG) { if (r <= -TWEAK) return {why: 'w'}; if (r >= TSTRONG) return {why: 's'}; }
    else if (c.sig >= WSIG && r <= -WCUT) return {why: 'w'};
  }
  if (o.j === 7 && o.d === D2DAY && c.sig >= D2SIG && o.v / c.buy - 1 <= -D2CUT) return {why: 'w2'}; // 3) 둘째 날 장 끝
  const lo = RLO * L, hi = RHI * L, dd = 1 - o.v / c.buy;     // 4) 비탈: 내린 만큼만 남긴다
  const keep = Math.max(0, Math.min(1, (hi - dd) / (hi - lo)));
  if (keep <= 1e-9) return {why: 'c'};
  if (c.held - keep > 1e-6) return {why: 'c', frac: c.held - keep};
  return null;
}
