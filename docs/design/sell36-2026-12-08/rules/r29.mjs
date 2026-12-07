// r29 — 갈래 「계단 손절(사다리)」 · 36단(train 5만 번 · seed 20261208) 뒤 굳힌 꼴(34단)
//   산 값 아래 2% · 3% · … · 14%, 1%마다 한 계단(열세 계단). 값이 그 계단에 처음 닿으면 그 계단 몫을 판다(판 것은 되사지 않음 · 한 때에 여러 계단을 지나면 그 몫을 함께 판다)
//   몫(처음 산 것 기준): 얕은 세 계단(2 ~ 4%) 모두 25% · 가운데 여섯 계단(5 ~ 10%) 모두 20% + 5% × (σ − 2.9%) ÷ 1%(0 ~ 75%로 자름) · 깊은 네 계단(11 ~ 14%) 나머지
//     무리 안 계단끼리는 똑같이 나눈다 · σ = 산 날 앞 60날 하루 흔들림 — 많이 출렁이는 회사일수록 가운데 계단에서 더 판다
//   오르면 아무것도 안 함(따라 올리기 · 본전 지키기 · 이익 실현 모두 36단에서 평균을 깎음) · 정한 날(c.n)은 안 씀(엔진에서 길과 따로 뽑혀 앞날을 알려 주지 않음)
//   9시 · 10시 1분 ~ 3시 1분 · 장 끝, 때마다 본다(장 끝에만 보면 평균 1.45 → 1.14) · 14% 안 닿은 몫은 40장날 장 끝까지 들고 간다(엔진이 판다)
const LOW = [0.02, 0.03, 0.04], MID = [0.05, 0.06, 0.07, 0.08, 0.09, 0.10], DEEP = [0.11, 0.12, 0.13, 0.14];
const W_LOW = 0.25, W_MID = 0.20, W_MID_SIG = 0.05, SIG_REF = 0.029;
export const meta = {
  id: 'r29', name: '열세 계단 나눠 팔기',
  idea: '산 값에서 1% 내려갈 때마다 조금씩 팔고(2%부터 14%까지), 많이 출렁이는 회사는 가운데 계단에서 더 판다',
  params: {low: LOW, mid: MID, deep: DEEP, wLow: W_LOW, wMid: W_MID, wMidPerSig1pct: W_MID_SIG, sigRef: SIG_REF, up: '아무것도 안 함', fixedDay: '안 씀', check: '때마다(9시 ~ 장 끝 8번)', hold: 40},
};
export function init(c) {
  const x = (c.sig - SIG_REF) / 0.01;
  const wl = W_LOW, wm = Math.min(1 - wl, Math.max(0, W_MID + W_MID_SIG * x)), wd = 1 - wl - wm;
  const lv = [], w = [];
  for (const s of LOW) { lv.push(c.buy * (1 - s)); w.push(wl / LOW.length); }
  for (const s of MID) { lv.push(c.buy * (1 - s)); w.push(wm / MID.length); }
  for (const s of DEEP) { lv.push(c.buy * (1 - s)); w.push(wd / DEEP.length); }
  c.st.lv = lv; c.st.w = w; c.st.k = 0; // 계단은 위에서 아래로 놓임 — k = 아직 안 닿은 가장 높은 계단
}
export function see(c, o) {
  const st = c.st; let f = 0;
  while (st.k < st.lv.length && o.v <= st.lv[st.k]) { f += st.w[st.k]; st.k++; }
  if (f <= 0) return null;
  if (st.k >= st.lv.length || f >= c.held - 1e-9) return {why: 'c'};
  return {why: 'c1', frac: f};
}
