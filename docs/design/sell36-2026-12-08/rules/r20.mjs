// r20 「날에 따라 바뀌는 손절선」 갈래의 36단 끝 법(단 35 꼴 · 굳힐 때 폭 0.07%p 좁혀 cvar5 여유)
//   손절: 산 값 아래 폭 W = 10.57% − 0.65 × σ(산 날 앞 60날 하루 흔들림) · 날에 따라 바꾸지 않음(36단에서 바꾸는 꼴은 모두 졌음)
//         반은 W − 1.5%p(얕은 줄)에서, 나머지 반은 W + 1.5%p(깊은 줄)에서 판다 · 때마다(9시 · 한 시간마다 · 장 끝) 봄
//   날에 따른 것: 산 뒤 1~11날에만 — 장 끝 값으로 잰 가장 높은 값이 산 값 +15% 를 넘었으면 그 값에서 8% 내리면 모두 팖
//                                      (+30% 를 넘었으면 6% 내리면 모두 팖)
//   12날부터는 오른 회사는 그냥 들고 간다(40장날 장 끝에 엔진이 팖)
export const meta = {
  id: 'r20',
  name: '반반 손절·초반 급등 지킴',
  idea: '떨어지면 반씩 두 번 나눠 팔고, 처음 11날 안에 확 올랐다 꺾이면 판다',
  params: {
    width: 0.1057,          // 손절 폭 가운데(산 값 아래 몫)
    sigTilt: 0.65,          // 흔들림 σ 한 단위마다 폭을 이만큼 좁힘
    ladder: [{w: -0.015, frac: 0.5}, {w: 0.015, frac: 'rest'}], // 얕은 줄에서 반 · 깊은 줄에서 나머지
    trailDays: 11,          // 오른 뒤 내림을 보는 날(1~11날)
    trail: {rise: 0.15, drop: 0.08},  // 장 끝 높은 값이 +15% 넘은 뒤 8% 내리면
    trailBig: {rise: 0.30, drop: 0.06}, // +30% 넘은 뒤 6% 내리면
    peakFrom: 'close',      // 가장 높은 값은 장 끝 값으로만 잰다
    check: 'every',         // 9시 · 10:01 ~ 15:01 · 장 끝 모두 봄
  },
};
const W0 = 0.1057, TILT = 0.65, R1 = -0.015, R2 = 0.015, F1 = 0.5;
const TD = 11, A1 = 0.15, T1 = 0.08, A2 = 0.30, T2 = 0.06;
export function init(c) { c.st.li = 0; c.st.cpk = c.buy; }
export function see(c, o) {
  const st = c.st, d = o.d, isC = o.j === 7;
  // 1) 손절 — 두 줄(얕은 줄 반 · 깊은 줄 나머지) · 한 때에 두 줄을 다 지나면 모두 팖
  const W = W0 - TILT * c.sig;
  const lines = [c.buy * (1 - W - R1), c.buy * (1 - W - R2)];
  const li0 = st.li;
  while (st.li < 2 && o.v <= lines[st.li]) st.li++;
  if (st.li === 2 && li0 < 2) return {why: 's'};
  if (st.li > li0) return {why: 's1', frac: F1};
  // 2) 처음 11날 — 크게 오른 뒤 꺾이면 팖(높은 값은 어제까지 장 끝 값 · 장 끝이면 오늘 장 끝까지)
  const inWin = d >= 1 && d <= TD;
  if (inWin && st.cpk >= c.buy * (1 + A1) && o.v <= st.cpk * (1 - T1)) return {why: 't'};
  if (isC && o.v > st.cpk) st.cpk = o.v;
  if (inWin && st.cpk >= c.buy * (1 + A2) && o.v <= st.cpk * (1 - T2)) return {why: 'u'};
  return null;
}
