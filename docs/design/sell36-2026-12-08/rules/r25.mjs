// r25 — 빨라지는 손절(파라볼릭 꼴) 갈래가 36단 끝에 고른 꼴
//   바닥선 = 산 값 × (1 − 거리) · 거리 = 9.75프로 − 0.5 × 요즘 20날 하루 흔들림 (5 ~ 10프로 사이) — 한 시간마다 보고 닿으면 그 값에 판다
//   손절선 = 처음엔 바닥선과 같은 높이 · 장 끝 값이 산 값보다 10프로 넘게 오른 날부터 날마다 (가장 높았던 장 끝 값 − 손절선) × 0.01 만큼 올라온다
//            장 끝에만 보고 그 아래로 닫히면 장 끝 값에 판다 · 새 높은 값이 나와도 더 빨라지지 않는다(더하는 몫 0 이 36단에서 가장 나았다)
//   정한 날은 보지 않는다 · 40장날 장 끝까지 안 팔리면 엔진이 판다
export const meta = {
  id: 'r25',
  name: '천천히 따라오는 손절선',
  idea: '산 값보다 8~9프로쯤 아래에 바닥선을 긋고(잔잔한 회사는 넓게, 출렁이는 회사는 좁게) 닿으면 판다 · 10프로 넘게 오르면 손절선이 날마다 조금씩 따라 올라온다',
  params: {floorBase: 0.0975, volSlope: 0.5, volDays: 20, floorMin: 0.05, floorMax: 0.10, floorCheck: 'hour',
    gate: 0.10, afStart: 0.01, afAdd: 0, afMax: 0.01, ep: 'close', stopCheck: 'close', plannedDay: 'none'},
};
export function init(c) {
  // 요즘 20날 하루 흔들림(장 끝 값 로그 오름의 표준편차) — 모자라면 60날 흔들림
  const a = c.past; let m = 0, q = 0, k = 0;
  for (let i = a.length - 20; i < a.length; i++) { const x = Math.log(a[i] / a[i - 1]); if (Number.isFinite(x)) { m += x; q += x * x; k++; } }
  const s20 = k > 10 ? Math.sqrt(Math.max(0, q / k - (m / k) ** 2)) : c.sig;
  const dist = Math.max(0.05, Math.min(0.10, 0.0975 - 0.5 * s20));
  c.st.fl = c.buy * (1 - dist);   // 바닥선(한 시간마다 봄)
  c.st.sar = c.st.fl;             // 손절선(장 끝에 봄)
  c.st.ep = c.buy;                // 산 뒤 가장 높았던 장 끝 값
  c.st.on = false;                // 10프로 문이 열렸나
}
export function see(c, o) {
  const s = c.st;
  if (o.v <= s.fl) return {why: 'f'};
  if (o.j === 7) {
    if (o.v <= s.sar) return {why: 'p'};
    if (!s.on && o.v >= c.buy * 1.1) s.on = true;
    if (o.v > s.ep) s.ep = o.v;
    if (s.on) s.sar = Math.max(s.sar, s.sar + 0.01 * (s.ep - s.sar));
  }
  return null;
}
