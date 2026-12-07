// r19 — 「날이 갈수록 좁아지는 트레일링」 갈래를 36단 파고든 끝 꼴(주문 1208-0247)
//   36단에서 「날로 좁히기」는 모두 손해로 지워지고(단 10 · 15 · 19 · 20 · 22), 「번 몫이 클수록 좁히기」만 남았다(단 11 · 16 · 17 · 28 · 30 · 31)
//   때마다(9시 · 10:01~15:01 한 시간마다 · 장 끝) 아래를 차례로 본다 — 먼저 닿는 것에 다 판다 · 아무것도 안 닿으면 40장날 장 끝에 판다(엔진)
//   ① 손절선: 산 값 × (1 − L) 이하 · L = 8.5프로 − 0.5 × (σ − 3프로)(3 ~ 15프로로 자름) · 장 끝에는 L 을 0.75σ 더 좁힘(밤사이 뚝 떨어짐 피하기)
//   ② 지킴선: 장 끝 값이 산 값보다 15프로 넘게 오른 적이 있으면 산 값 × 1.03 이하
//   ③ 큰 오름 끈: 장 끝 값이 산 값보다 60프로 넘게 오른 적이 있으면 그 가장 높은 장 끝 값 P × (1 − w) 이하 · w = 6σ − 0.1 × (P/산 값 − 1)(바닥 3σ) — 많이 벌수록 끈이 짧아짐
//   σ = 산 날 앞 60날 하루 흔들림(엔진이 주는 c.sig) · 앞날 값은 보지 않음(Math 만)
export const meta = {
  id: 'r19',
  name: '벌수록 좁아지는 지킴선',
  idea: '8프로쯤 내리면 팔고, 15프로 오른 뒤엔 3프로 남기고 팔고, 60프로 넘게 오르면 많이 벌수록 짧아지는 끈으로 판다',
  params: {
    stop: {L: 0.085, sigRef: 0.03, sigSlope: 0.5, min: 0.03, max: 0.15, closeTighten: '0.75σ', check: '9시 · 한 시간마다 · 장 끝'},
    lock: {after: 0.15, keep: 0.03, peak: '장 끝 값'},
    bigTrail: {after: 0.60, w0: '6σ', narrowPerGain: 0.1, floor: '3σ', peak: '장 끝 값'},
    dateExit: 'none (40장날 장 끝)'
  }
};
const L0 = 0.085, SREF = 0.03, SLOPE = 0.5, LMIN = 0.03, LMAX = 0.15, LC = 0.75;
const LOCK_AT = 0.15, LOCK_KEEP = 0.03;
const ACT = 0.60, W0 = 6, WF = 3, G = 0.1;
export function init(c) { c.st.pk = c.buy; }   // 산 뒤 가장 높았던 「장 끝」 값(어제까지)
export function see(c, o) {
  const st = c.st, v = o.v, sig = c.sig;
  if (o.j === 0 && o.d > 1) { const cl = c.closes[c.closes.length - 1]; if (cl > st.pk) st.pk = cl; }   // 날이 바뀌면 어제 장 끝까지로 높은 값 갱신
  // ① 손절선(흔들림 맞춤 · 장 끝에는 조금 더 좁게)
  let L = Math.min(LMAX, Math.max(LMIN, L0 - SLOPE * (sig - SREF)));
  if (o.j === 7) L = L - LC * sig;
  if (v <= c.buy * (1 - L)) return {why: 'c'};
  // ② 지킴선(15프로 넘게 오른 적이 있으면 +3프로 아래로 오면 팖)
  const g = st.pk / c.buy - 1;
  if (g >= LOCK_AT && v <= c.buy * (1 + LOCK_KEEP)) return {why: 'b'};
  // ③ 큰 오름 끈(60프로 넘게 오른 뒤 · 번 몫이 클수록 폭이 좁아짐)
  if (g >= ACT) { const w = Math.max(WF * sig, W0 * sig - G * g); if (v <= st.pk * (1 - w)) return {why: 't'}; }
  return null;
}
