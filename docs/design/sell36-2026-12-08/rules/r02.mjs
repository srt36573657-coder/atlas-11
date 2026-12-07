// r02 「오른 뒤 따라가는 손절(트레일링)」 36단 끝에 굳힌 꼴 — 계단 손절 + 하루 따라가기
//   ① 계단 손절: 산 값 아래 첫 칸 = 5.85프로 − 0.4 × σ(산 날 앞 60날 하루 흔들림 · 가장 작게 2프로) · 그 아래 1프로마다 한 칸 · 열 칸 · 칸마다 10분의 1씩 판다(마지막 칸에서 남은 것 모두)
//   ② 하루 따라가기: 오늘 가장 높았던 값과 어제 장 끝 값 가운데 큰 것에서 10프로 넘게 내려오고 어제 장 끝 값보다 낮으면 남은 것을 모두 판다
//   ③ 산 뒤 가장 높았던 값을 따라가는 손절 · 정한 날은 쓰지 않는다(36단에서 같은 꼬리 기준 평균을 깎아 지움) · 40장날 장 끝까지 들고 간다
//   앞날 값은 보지 않는다 — c · o 만 쓴다 · 기억 칸은 c.st 만
export const meta = {
  id: 'r02',
  name: '계단 손절·하루 따라가기',
  idea: '산 값에서 내릴 때마다 조금씩 나눠 팔고, 하루에 10프로 넘게 무너지면 남은 것을 다 판다',
  params: {
    ladderStart: 0.0585, // 첫 칸(산 값 아래 몇 프로) = ladderStart − sigSlope × σ
    sigSlope: 0.4,
    minStart: 0.02,
    step: 0.01, // 칸 사이
    levels: 10, // 칸 수(칸마다 1/levels 씩)
    dayDrop: 0.10, // 하루 따라가기 내림 폭
    dayRef: 'max(오늘 가장 높은 값, 어제 장 끝 값)',
    sinceBuyTrail: null, // 산 뒤 가장 높았던 값 따라가기 — 지움(내림 2~20 · 켜기 0~20 모두 같은 꼬리에서 평균을 깎음)
    date: false, // 정한 날 — 지움
  },
};

export function init(c) {
  const p = meta.params;
  const s0 = Math.max(p.minStart, p.ladderStart - p.sigSlope * c.sig);
  c.st.lv = []; // 칸마다 [산 값 아래 몇 프로, 팔 몫]
  for (let k = 0; k < p.levels; k++) c.st.lv.push([s0 + k * p.step, 1 / p.levels]);
  c.st.k = 0; // 다음에 닿을 칸
}

export function see(c, o) {
  const p = meta.params, st = c.st;
  // ① 계단 손절 — 이번 때까지 닿은 칸을 한꺼번에 판다
  let fr = 0;
  while (st.k < st.lv.length && o.v <= c.buy * (1 - st.lv[st.k][0])) { fr += st.lv[st.k][1]; st.k++; }
  if (fr > 0) return st.k === st.lv.length ? {why: 'c'} : {why: 'l', frac: fr};
  // ② 하루 따라가기 — 오늘 높은 값(어제 장 끝 포함)에서 10프로 넘게 무너지면 남은 것 모두
  const hi = Math.max(o.dayHi, o.prev);
  if (o.v <= hi * (1 - p.dayDrop) && o.v < o.prev) return {why: 'i'};
  return null;
}
