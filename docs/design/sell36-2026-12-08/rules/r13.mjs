// 파는 법 r13 — 「정한 날에 오르고 있으면 더 들고 가기」 36단 끝에 굳힌 꼴(주문 1208-0247)
//   1. 나눠 손절(언제나 · 때마다): 산 값보다 6.5프로 내리면 1/3 · 8프로 내리면 1/3 더 · 11프로 내리면 남은 것 모두
//   2. 정한 날 9시 가름: 산 뒤 가장 높았던 값에서 7프로 안쪽이거나, 산 뒤 시장이 1프로 넘게 올랐으면 「오른다」 → 팔지 않고 넘김 · 아니면 남은 것 모두 팖
//   3. 넘긴 뒤: 트레일링 없이(36단에서 넓을수록 나았고 끝내 뺌) 손절만 두고 40장날 장 끝까지 들고 감(엔진이 그때 팖)
//   앞날 값 안 봄 — 쓰는 것은 산 값 · 지금 값 · 이 때 앞까지 가장 높았던 값(peak) · 어제까지 시장 하루 오름(mkt) 뿐
export const meta = {
  id: 'r13',
  name: '센 것만 끝까지 들고 가기',
  idea: '정한 날에 꼭대기 가까이 있거나 시장이 올랐으면 팔지 않고 40장날까지 들고 가고, 내리면 세 번에 나눠 판다',
  params: {cut: [0.065, 0.08, 0.11], part: [1 / 3, 1 / 3, 'rest'], top: 0.07, mkt: 0.01, decide: '정한 날 9시', trail: null, hold: 40},
};
const CUT = [0.065, 0.08, 0.11], TOP = 0.07, MKT = 0.01;
export function init(c) { c.st.k = 0; c.st.ext = false; }
export function see(c, o) {
  const st = c.st, v = o.v;
  // 1. 나눠 손절 — 한 번에 여러 칸을 뚫고 내리면 그만큼 한꺼번에 판다
  let f = 0, k = st.k;
  while (k < CUT.length && v <= c.buy * (1 - CUT[k])) { f += k === CUT.length - 1 ? 9 : 1 / 3; k++; }
  if (f > 0) { st.k = k; return f >= 9 ? {why: 'c'} : {why: 'c1', frac: Math.min(c.held, f)}; }
  // 2. 정한 날 9시 가름(한 번만)
  if (!st.ext && o.d >= c.n && o.j === 0) {
    const nearTop = v >= Math.max(c.peak, v) * (1 - TOP);
    let mk = 0; for (let i = 1; i < c.mkt.length; i++) mk += c.mkt[i];
    if (nearTop || mk >= MKT) { st.ext = true; return null; }
    return {why: 'd'};
  }
  return null;
}
