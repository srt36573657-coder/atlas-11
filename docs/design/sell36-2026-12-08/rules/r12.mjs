// r12 — 정한 날 몇 시에 팔까(일꾼 r12 · 주문 1208-0247 · 36단 뒤 굳힘)
// 까닭: 엔진의 장 중 값 = 진짜 장 끝으로 가는 흔들리는 다리 → 작은 움직임은 장 끝에 되돌아가고(흔들림), 큰 움직임은 이어진다(진짜 큰 날)
//   (1) 무너지는 날: 10:01 ~ 15:01 에 어제 장 끝보다 2.5 × σ × √(0.145 + 9시부터 지난 몫) 넘게 빠지면 바로 판다(어느 날이든 · 이익이어도)
//   (2) 장 끝 손절: 장 끝 값이 산 값보다 5.4프로 넘게 낮으면 그 장 끝에 판다(장 중 값은 흔들리니 장 끝 값만 본다)
//   (3) 정한 날: 9시 ~ 11:01 은 기다린다 · 12:01 ~ 15:01 에 값이 어제 장 끝 이상, 어제 장 끝 × e^(1.2σ) 아래면 판다 · 아니면 장 끝에 판다
// Math 만 씀(앞날 값 · 파일 · 엔진 속 값 안 봄)
export const meta = {
  id: 'r12',
  name: '정한 날 낮 되돌림 팔기',
  idea: '정한 날 낮 12시부터 값이 어제 마감보다 조금 높으면 팔고 아니면 마감에 판다 · 크게 무너지는 날은 바로 판다',
  params: {crashZ: 2.5, crashBase: '어제 장 끝 · σ·√(0.145+τ)', crashFrom: '10:01', crashTo: '15:01', stop: 0.054, stopAt: '15:30', bandFrom: '12:01', bandTo: '15:01', bandLo: 0, bandHi: 1.2, lastAt: '15:30'},
};
const TAU = [0, 61 / 390, 121 / 390, 181 / 390, 241 / 390, 301 / 390, 361 / 390, 1];
const CRASH = 2.5, STOP = 0.054, BAND_FROM = 3, BAND_LO = 0, BAND_HI = 1.2;
export function init(c) {}
export function see(c, o) {
  const s = c.sig;
  // (2) 장 끝 손절 — 진짜 장 끝 값만 본다
  if (o.j === 7 && o.v / c.buy - 1 <= -STOP) return {why: 'c'};
  // (1) 무너지는 날 — 어제 장 끝 대비 빠진 크기를 그때까지 쌓인 흔들림으로 나눈 점수
  if (o.j >= 1 && o.j <= 6 && Math.log(o.v / o.prev) / s / Math.sqrt(0.145 + TAU[o.j]) <= -CRASH) return {why: 'x'};
  if (o.d < c.n) return null;
  // (3) 정한 날 — 낮 12시부터 어제 장 끝 언저리로 올라오면 판다(크게 오른 날은 장 끝까지 들고 감)
  if (o.j >= BAND_FROM && o.j <= 6) {
    const y = Math.log(o.v / o.prev) / s;
    if (y >= BAND_LO && y < BAND_HI) return {why: 'b'};
  }
  if (o.j === 7) return {why: 'd'};
  return null;
}
