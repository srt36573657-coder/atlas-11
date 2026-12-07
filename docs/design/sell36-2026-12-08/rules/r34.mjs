// r34 「팔 때를 하루 안 어디로」 — 36단 뒤 굳힌 꼴(주문 1208-0247)
//   신호 셋은 지금 법(b2) 그대로: 정한 날(c.n 날 9시) · 손절(산 값 × 0.88) · 오른 뒤 따라 팔기(가장 높았던 값 × 0.95)
//   바꾼 것은 「신호가 나온 뒤 그날 안 언제 파나」 하나:
//     정한 날  — 9시 틈이 0 ~ +0.75σ(작은 오름 = 흔들림)면 9시에 바로 · −1σ 아래(크게 빠짐)면 바로 · 그 밖(작게 빠짐 · 크게 오름)은 장 끝까지 기다림
//               정한 날 앞날 장 끝에 이미 산 값보다 3프로 넘게 아래면 그 장 끝에 팖(9시 틈 흔들림을 안 맞음)
//     손절     — 장 중에 닿으면 바로 · 9시 틈으로 닿으면 10시 1분에 팖
//     따라 팔기 — 닿아도 장 끝까지 기다림 · 장 끝에 줄(−0.25σ 여유) 위로 돌아왔으면 안 팔고 거둠(헛신호)
//               9시 뒤 1.5σ 넘게 빠졌거나 9시 틈이 −1.5σ 아래면 바로 · 산 값보다 4.75프로 넘게 아래면 바로(4.75 ~ 6프로 사이는 반만 바로)
//   기다리는 동안 더 내리면: 따라 팔기는 신호 값보다 1σ 더 · 정한 날은 9시 값보다 1.5σ 더 빠지면 바로 · 둘 다 산 값보다 6.5프로 아래면 바로
export const meta = {
  id: 'r34',
  name: '팔 때를 장 끝으로 미루기',
  idea: '파는 신호가 나와도 작은 흔들림이면 장 끝까지 기다렸다 팔고, 크게 빠지거나 더 내려가면 바로 판다',
  params: {
    cut: 0.12, drop: 0.05,
    date: {sellAt9IfGapSig: [0, 0.75], sellAt9IfGapBelowSig: -1, else: '장 끝', noWaitBelow: 0.03, prevCloseIfBelow: 0.03, protFromOpenSig: 1.5, floor: 0.065},
    stop: {intraday: '바로', gapAt9: '10시 1분'},
    trail: {wait: '장 끝', cancelIfCloseAboveLineSig: -0.25, nowIfDropSince9Sig: 1.5, nowIfGapBelowSig: -1.5, noWaitBelow: 0.0475, halfZone: [0.0475, 0.06], halfFrac: 0.5, protFromSignalSig: 1.0, floor: 0.065},
    check: '한 시간마다(9시 · 10시 1분 ~ 3시 1분 · 장 끝)',
  },
};
const CUT = 0.12, DROP = 0.05;
const D_GAP_LO = 0, D_GAP_HI = 0.75, D_CRASH = -1, D_NOWAIT = 0.03, D_PREV = 0.03, D_PROT = 1.5, FLOOR = 0.065;
const T_NOWY = 1.5, T_CRASH = -1.5, T_NOWAIT = 0.0475, T_HALF = 0.06, T_HALF_FRAC = 0.5, T_PROT = 1.0, T_CONFIRM = 0.25;
const C_DL = 1;   // 9시 틈 손절은 10시 1분(j = 1)에
export function init(c) { c.st.w = null; c.st.open = c.buy; c.st.gz = 0; c.st.y = 0; }
export function see(c, o) {
  const s = c.st, sg = c.sig;
  if (o.j === 0) { s.open = o.v; s.gz = Math.log(o.v / o.prev) / sg; }      // 9시 틈(σ 단위)
  s.y = Math.log(o.v / s.open) / sg;                                        // 9시 뒤 움직임(σ 단위)
  if (s.w && o.d > s.w.d) s.w = null;
  const line = c.peak * (1 - DROP);
  // 정한 날 앞날 장 끝: 이미 3프로 넘게 아래면 그 장 끝에 판다
  if (o.d === c.n - 1 && o.j === 7 && o.v <= c.buy * (1 - D_PREV)) return {why: 'dE'};
  const sig = {d: o.d >= c.n && o.j === 0, c: o.v <= c.buy * (1 - CUT), t: c.peak > c.buy && o.v <= line};
  for (const k of ['d', 'c', 't']) {
    if (!sig[k]) continue;
    if (s.w && s.w.k === k) continue;                 // 이미 이 신호로 기다리는 중
    if (s.w && k === 't') continue;                   // 다른 신호로 기다리는 중이면 그 기다림에 맡김
    let now = false, half = false;
    if (k === 'd') {
      now = o.v <= c.buy * (1 - D_NOWAIT) || s.gz <= D_CRASH || (s.gz >= D_GAP_LO && s.gz <= D_GAP_HI);
    } else if (k === 'c') {
      now = o.j > 0;                                   // 장 중 · 장 끝에 닿으면 바로, 9시 틈이면 10시 1분까지
    } else {
      const big = o.j === 0 ? s.gz <= T_CRASH : o.j < 7 && s.y <= -T_NOWY;
      half = !big && o.j < 7 && o.v <= c.buy * (1 - T_NOWAIT) && o.v > c.buy * (1 - T_HALF);
      now = !half && (big || o.j === 7 || o.v <= c.buy * (1 - T_NOWAIT));
    }
    if (now) return {why: k};
    s.w = {k, trig: o.v, open: s.open, d: o.d};
    return half ? {why: 'th', frac: T_HALF_FRAC} : null;
  }
  if (s.w) {
    const w = s.w;
    if (o.d === w.d && o.j >= (w.k === 'c' ? C_DL : 7)) {     // 마감
      s.w = null;
      if (w.k === 't' && (c.peak <= c.buy || o.v > line * Math.exp(-T_CONFIRM * sg))) return null;   // 줄 위로 돌아옴 → 헛신호, 거둠
      return {why: w.k + 'C'};
    }
    if (w.k === 'd' && o.v <= w.open * Math.exp(-D_PROT * sg)) { s.w = null; return {why: 'dP'}; }
    if (w.k === 't' && o.v <= w.trig * Math.exp(-T_PROT * sg)) { s.w = null; return {why: 'tP'}; }
    if (w.k !== 'c' && o.v <= c.buy * (1 - FLOOR)) { s.w = null; return {why: w.k + 'B'}; }
  }
  return null;
}
