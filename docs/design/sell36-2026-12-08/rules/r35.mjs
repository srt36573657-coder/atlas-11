// r35 — 「여러 신호 모아 정하기(투표)」 갈래 · 36단 끝에 남은 꼴(주문 1208-0247)
//   때마다(9시 · 10:01 ~ 15:01 한 시간마다 · 장 끝) 표를 센다 · 6표 = 다 팖 · 표 하나마다 1/6 씩 팖(판 것은 되사지 않음)
//   ① 값 칸 표: 산 값 아래 5 · 6.6 · 8.2 · 9.8 · 11.4 · 13프로 — 넘은 칸마다 1표(13프로 아래면 6표 = 다 팖)
//   ② 흔들림 표: 산 날 앞 60날 하루 흔들림(σ)이 5프로 이상이면 6표(처음 때 = 산 다음 날 9시에 다 팖)
//   ③ 지킴 표: 장 끝 값이 산 값보다 15프로 넘게 오른 적이 있는데 지금 값이 산 값 +3프로 이하로 오면 6표(다 팖)
//   아무 표도 다 차지 않으면 40장날 장 끝까지 들고 간다(엔진이 판다) · 꾀가 정한 날(c.n)은 쓰지 않는다
//   36단에서 지운 표: 꼭대기서 내림 · 평균선 아래 · 시장보다 약함 · 잇단 내림 · 하루 큰 내림 · 시장 내림 · 산 날 크게 뜀 · 큰 이김 끈 · 오래 든 회사 참아 표
//   보는 것: c.buy · c.sig · c.closes(어제까지 장 끝) · o.v · o.d 뿐 — 앞날 값 · 파일 · import 안 씀(Math 만)
export const meta = {
  id: 'r35',
  name: '여러 표 모아 나눠 팔기',
  idea: '값이 내릴수록 표가 쌓여 조금씩 팔고, 너무 흔들리는 회사와 번 것을 다 돌려준 회사는 다 판다',
  params: {
    K: 6,
    levels: [0.05, 0.066, 0.082, 0.098, 0.114, 0.13],
    volCut: 0.05,
    lockUp: 0.15,
    lockKeep: 0.03,
    check: '9시 · 10:01~15:01 한 시간마다 · 장 끝 모두',
    decidedDay: '안 씀',
  },
};
const K = 6, LV = [0.05, 0.066, 0.082, 0.098, 0.114, 0.13], VOL = 0.05, UP = 0.15, KEEP = 0.03;

export function init(c) { c.st.day = 0; c.st.pk = c.buy; } // pk = 산 뒤 가장 높았던 장 끝 값(어제까지)

export function see(c, o) {
  const st = c.st, v = o.v;
  if (st.day !== o.d) { // 새 날 — 어제 장 끝까지로 가장 높은 장 끝 값을 새로 함
    if (o.d > 1) { const y = c.closes[c.closes.length - 1]; if (y > st.pk) st.pk = y; }
    st.day = o.d;
  }
  let votes = 0, tag = '';
  const dd = 1 - v / c.buy; let q = 0; for (const x of LV) if (dd >= x) q++;   // ① 값 칸 표
  if (q) { votes += q; tag += 'L' + q; }
  if (c.sig >= VOL) { votes += K; tag += 'V'; }                                // ② 흔들림 표
  if (st.pk >= c.buy * (1 + UP) && v <= c.buy * (1 + KEEP)) { votes += K; tag += 'P'; } // ③ 지킴 표
  const keep = Math.max(0, 1 - votes / K - 1e-9);                              // 남길 몫 = 1 − 표 ÷ 6
  if (c.held - keep > 1e-6) return {why: tag || 'p', frac: keep <= 1e-6 ? 1 : c.held - keep};
  return null;
}
