/* 정산 쪽 맨 위 「몇 시 값」 띠(주문 1202-1241 · 사장님 2026-12-02(서울) 12:41 「응」 — 물음 「다음으로, 정산 쪽 맨 위에 몇 시 값인지 크게 보여 드릴까요?」의 답)
 *  기록 탭에서 정산 「지금」 값을 쓰는 쪽(한눈에 · 기록장 · 돈 셈 · 산 회사 · 7단 · 꾀 사고판 회사) 맨 위 한 칸
 *  장날 낮(9:01 ~ 16:01 한 시간마다 「지금 시장 받기」 · 정산 자료 live — 주문 1202-1033)이면 그때 날 · 시각을 크게 · 아니면 정산 판 날(asOf)의 마지막 값
 *  들고 있는 것 값의 이름도 같은 잣대 — 그때 값을 받은 날이면 「지금 값」(맨 위 띠가 몇 시인지 적음) · 아니면 옛 글 그대로 「○월 ○일 마지막 값」
 *  DOM 없는 셈(시험 tests/atlas11/su-when.test.mjs · 검사 check_su 59) */
const DAY = /^(\d{4})-(\d{2})-(\d{2})$/;
export const WHEN_T = Object.freeze({
  kick: '지금 값', aria: '몇 시 값인지',
  liveSay: '장이 열린 날은 한 시간마다 새로 셈해요.',
  closeBig: '마지막 값', closeSay: '장이 끝날 때 값이에요. 장이 열리면 한 시간마다 새로 셈해요.',
  held: '지금 값'});
/** 2026-12-02 → 「12월 2일」 */
export const whenMd = d => { const m = DAY.exec(String(d ?? '')); return m ? +m[2] + '월 ' + +m[3] + '일' : null; };
/** 13:01 → 「오후 1시 1분」 · 09:00 → 「오전 9시」 · 12:30 → 「오후 12시 30분」 */
export const whenHm = hm => { const m = /^(\d{2}):(\d{2})$/.exec(String(hm ?? '')); if (!m) return null; const H = +m[1], M = +m[2]; if (H > 23 || M > 59) return null; return (H < 12 ? '오전 ' : '오후 ') + (H % 12 || 12) + '시' + (M ? ' ' + M + '분' : ''); };
/** 정산 자료의 그때 값(live = {day, hm, n}) — 날 · 때가 바른 꼴일 때만 */
export const liveOfD = D => { const L = D?.live; return L && whenMd(L.day) && whenHm(L.hm) ? L : null; };
/** 맨 위 띠 — {live, day, hm, kick, big, say} · 날을 모르면 null(띠 없음) */
export function whenOf(D) {
  const L = liveOfD(D);
  if (L) return {live: true, day: L.day, hm: L.hm, kick: WHEN_T.kick + ' · ' + whenMd(L.day), big: whenHm(L.hm), say: WHEN_T.liveSay};
  const d = whenMd(D?.asOf) ? D.asOf : null;
  return d ? {live: false, day: d, hm: null, kick: WHEN_T.kick + ' · ' + whenMd(d), big: WHEN_T.closeBig, say: WHEN_T.closeSay} : null;
}
/** 들고 있는 것 값의 날이 그때 값을 받은 날인가 */
export const isLiveDay = (d, D) => { const L = liveOfD(D); return !!L && d === L.day; };
/** 들고 있는 것 값 이름 — 그때 값 날이면 「지금 값」 · 아니면 「○월 ○일 마지막 값」 */
export const heldLab = (d1, D) => (isLiveDay(d1, D) ? WHEN_T.held : whenMd(d1) + ' 마지막 값');
