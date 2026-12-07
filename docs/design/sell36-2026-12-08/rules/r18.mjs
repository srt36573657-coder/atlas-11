// r18 장 끝에만 보기(세 몫) — 손절은 한 시간마다가 아니라 장 끝 값(15:30)으로만 판단하고 그 장 끝에 판다
//   가진 것을 세 몫으로 나눔(몫마다 손절 폭이 다름 · 나눠 담으면 가장 나쁜 날들이 덜 겹침)
//   빠른 몫(크기 = 0.4 + 6 × σ · 0.3 ~ 0.9): 장 끝이 산 값보다 1.5% 아래면 팖 · 장 끝 가장 높은 값이 +5% 를 넘은 뒤에는 산 값 아래로 오면 팖
//   가운데 몫(남은 것의 반): 장 끝이 산 값보다 5% 아래면 팖 · 느긋한 몫(남은 것의 반): 12% 아래면 팖
//   꾀가 정한 날은 안 봄 · 끝까지 안 팔린 몫은 40장날 장 끝에 엔진이 판다
export const meta = {
  id: 'r18',
  name: '장 끝에만 보기(세 몫)',
  idea: '하루 끝 값만 보고, 셋으로 나눠 조금 내리면 한 몫 · 더 내리면 또 한 몫을 판다',
  params: {
    judge: '장 끝(15:30) 값만', sell: '그 장 끝', plan: '꾀가 정한 날 안 봄', hold: '안 팔린 몫은 40장날 장 끝',
    quickShare: {a: 0.4, b: 6, min: 0.3, max: 0.9, note: '빠른 몫 = clamp(a + b × σ) · 가운데 · 느긋한 몫은 나머지를 반씩'},
    quickStop: 0.015, floorAfter: 0.05, floorAt: 0, midStop: 0.05, slowStop: 0.12,
  },
};
const QA = 0.4, QB = 6, QMIN = 0.3, QMAX = 0.9, W1 = 0.015, G1 = 0.05, L1 = 0, W2 = 0.05, W3 = 0.12;

export function init(c) {
  const f1 = Math.min(QMAX, Math.max(QMIN, QA + QB * c.sig)), rest = (1 - f1) / 2;
  c.st.fr = [f1, rest, rest];      // 몫 크기(빠른 · 가운데 · 느긋한)
  c.st.sold = [false, false, false];
  c.st.pk = c.buy;                 // 산 뒤 장 끝 값만으로 센 가장 높은 값(산 값부터)
}

export function see(c, o) {
  if (o.j !== 7) return null;      // 장 끝에만 본다(9시 · 장 중 값은 안 봄)
  const s = c.st, v = o.v, b = c.buy, pk = Math.max(s.pk, v);
  let f = 0, left = 0; const why = [];
  // 빠른 몫: 1.5% 손절 · +5% 넘게 오른 적이 있으면 바닥을 산 값으로
  if (!s.sold[0]) { let ln = b * (1 - W1); if (pk >= b * (1 + G1)) ln = Math.max(ln, b * (1 + L1)); if (v <= ln) { s.sold[0] = true; f += s.fr[0]; why.push(ln > b * (1 - W1) ? 'f1' : 'c1'); } else left++; }
  // 가운데 몫: 5% 손절
  if (!s.sold[1]) { if (v <= b * (1 - W2)) { s.sold[1] = true; f += s.fr[1]; why.push('c2'); } else left++; }
  // 느긋한 몫: 12% 손절
  if (!s.sold[2]) { if (v <= b * (1 - W3)) { s.sold[2] = true; f += s.fr[2]; why.push('c3'); } else left++; }
  s.pk = pk;
  if (!f) return null;
  return left ? {why: why.join('+'), frac: f} : {why: why.join('+')};
}
