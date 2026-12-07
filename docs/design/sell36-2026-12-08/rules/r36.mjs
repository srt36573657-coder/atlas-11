// r36 — 돈이 오래 불어나는 쪽(켈리 · 로그 기대값) · 36단 끝(work/r36-lab.mjs 36단 꼴을 그대로 옮김)
//   ① 켈리 몫 f = min(1, 0.0003 ÷ sig²) 만 들고, 나머지 (1 − f) 는 다음 날 값이 어제 장 끝 이상인 첫 때(없으면 그날 장 끝)에 판다
//   ② 한 번 전체 손절: (이미 판 돈 + 남은 몫 × 지금 값) ÷ 산 값 − 1 이 −9.5프로 아래면 남은 것을 다 판다(때마다 봄)
//   ③ 그 밖에는 들고 있다가 40장날 9시에 판다
//   까닭: 돈이 거듭 불어나는 빠르기 ≈ (하루 평균 오름 − 하루 흔들림² ÷ 2) × 날 — 흔들림이 큰 회사는 들수록 빠르기가 깎이니
//         켈리 몫(평균 오름 ÷ 흔들림²)만 든다 · 크게 잃는 꼬리는 한 번 전체 손절로 자른다(잣대 cvar5 ≥ −10.5프로)
export const meta = {
  id: 'r36',
  name: '흔들림 따라 덜어 내기',
  idea: '많이 흔들리는 주식일수록 다음 날 더 많이 덜어 팔고, 남은 것은 40장날 들되 모두 합쳐 9.5프로 잃으면 다 판다',
  params: {kel: 0.0003, L: 0.095, kelDay: 1, kelWhen: '다음 날 값 ≥ 어제 장 끝인 첫 때 · 없으면 장 끝', endDay: 40, endAt: '09:00'},
};
const KEL = 0.0003, L = 0.095, END = 40;
export function init(c) {
  const sg = c.sig;
  c.st.kf = Math.min(1, KEL / (sg * sg)); // 들고 갈 켈리 몫
  c.st.kd = false;                        // 덜어 내기를 했는가
  c.st.got = 0;                           // 이미 판 돈(산 값 = 1 로 셈)
}
function decide(c, o) {
  const st = c.st, b = c.buy, v = o.v;
  if (st.got + c.held * v / b - 1 <= -L) return {why: 'c'};
  if (!st.kd && st.kf < 1 && o.d >= 1 && (v >= o.prev || o.j === 7)) { st.kd = true; return st.kf <= 1e-6 ? {why: 'k'} : {why: 'k', frac: 1 - st.kf}; }
  if (o.d >= END && o.j === 0) return {why: 'd'};
  return null;
}
export function see(c, o) {
  const s = decide(c, o);
  if (s && s.frac > 0 && s.frac < c.held - 1e-9) c.st.got += s.frac * o.v / c.buy;
  return s;
}
