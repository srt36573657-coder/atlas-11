// r14 — 평균선 아래로 마감하면 팔기(잘 흔들리는 회사만) + 한 시간마다 손절(흔들림에 맞춤)
//   ① 한 시간마다(9시 · 10시 1분 ~ 3시 1분 · 장 끝): 값이 산 값 × (1 − 손절 폭) 아래면 팖 · 손절 폭 = 9.35프로 − 하루 흔들림 × 0.3
//   ② 장 끝: 하루 흔들림(산 날 앞 60날)이 3프로 넘는 회사이고, 장 끝 값이 산 값보다 8프로 넘게 오르지 않았는데,
//      장 끝 값이 10날 고른 값(오늘 장 끝 넣고)보다 3프로 넘게 아래로 끝나면 그때(장 끝 값에) 팖
//   ③ 아니면 40장날 장 끝까지 들고 있음(엔진이 팖) · 꾀가 정한 날은 안 봄(이 엔진에서 정한 날은 길과 상관없이 뽑힘)
export const meta = {
  id: 'r14',
  name: '흔들이 평균선 팔기',
  idea: '잘 흔들리는 회사가 10날 평균보다 3프로 넘게 아래로 끝나면 그날 판다',
  params: {k: 10, margin: 0.03, sigMin: 0.03, upGate: 0.08, stop: 0.0935, stopSig: 0.3, exec: 'close'},
};
export function init(c) {}
export function see(c, o) {
  const P = meta.params;
  // ① 손절 — 흔들릴수록 조금 일찍(가장 좁아도 2프로)
  const sl = Math.max(0.02, P.stop - P.stopSig * c.sig);
  if (o.v <= c.buy * (1 - sl)) return {why: 'c'};
  if (o.j !== 7) return null;
  // ② 장 끝 — 10날 고른 값(오늘 장 끝 + 앞 9날 장 끝 · 산 날 앞 값은 c.past 에서)
  if (c.sig < P.sigMin || o.v / c.buy - 1 >= P.upGate) return null;
  const cl = c.closes, pa = c.past; let sum = o.v, n = 1;
  for (let i = cl.length - 1; i >= 1 && n < P.k; i--, n++) sum += cl[i];
  for (let i = pa.length - 1; i >= 0 && n < P.k; i--, n++) sum += pa[i];
  if (o.v < (sum / n) * (1 - P.margin)) return {why: 'm'};
  return null;
}
