// r07 본전 지키기(주문 1208-0247 · 36단 끝 34단 꼴) — 지난 값으로 굴려 본 셈일 뿐 · 앞날을 맞히는 법이 아님
//   ① 바닥: 산 값 × (1 − (10.5프로 − 0.75 × 하루 흔들림)) 아래면 판다 — 한 시간마다 봄(9시 · 10:01 ~ 15:01 · 장 끝)
//      흔들림 큰 회사일수록 바닥을 조금 더 가깝게(한 시간 새 더 크게 떨어져 미끄러짐이 큼 → 가장 나쁜 5프로가 깊어지는 것을 막음)
//   ② 본전 지키기: 산 날 하루 흔들림 3.5프로 이상인 회사만 — 산 값보다 10프로 넘게 오른 적이 있으면 켬
//      켠 뒤 장 끝 값이 본전(산 값 + 사고파는 값 0.25프로) 아래면 판다 · 가장 높았던 값에서 20프로 내리면 판다(둘 다 장 끝에만 봄)
//   ③ 정한 날은 쓰지 않는다 — 그 밖에는 40장날 장 끝(엔진)까지 들고 간다
export const meta = {
  id: 'r07',
  name: '흔들림 큰 회사 본전 지키기',
  idea: '출렁이는 회사가 10프로 오르면 산 값 아래로는 안 잃게 지키고, 다른 회사는 바닥만 지키며 오래 들고 간다',
  params: {floorA: 0.105, floorB: 0.75, floorCheck: '한 시간마다', beSigMin: 0.035, beUp: 0.10, beLine: 0.0025, beCheck: '장 끝', trail: 0.20, trailCheck: '장 끝', date: '안 씀'}
};
const P = meta.params;
export function init(c) {
  c.st.L = Math.min(1, Math.max(0, P.floorA - P.floorB * c.sig)); // 바닥 폭(산 값에서 몇 프로 아래)
  c.st.be = c.sig >= P.beSigMin;                                  // 본전 지키기를 쓸 회사인가
  c.st.arm = false;                                               // 본전 지키기가 켜졌나
}
export function see(c, o) {
  const st = c.st, b = c.buy, v = o.v;
  if (st.be && !st.arm && Math.max(c.peak, v) >= b * (1 + P.beUp)) st.arm = true;
  if (v <= b * (1 - st.L)) return {why: 'c'};
  if (st.arm && o.j === 7) {
    if (v <= b * (1 + P.beLine)) return {why: 'b'};
    if (v <= c.peak * (1 - P.trail)) return {why: 't'};
  }
  return null;
}
