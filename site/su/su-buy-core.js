// 꾀가 사는 법 글 한 곳(주문 1202-2048 · 사장님 2026-12-02(서울) 20:48 「어 맞춰」 — 물음 「다음으로, 꾀 사는 법 글 네 곳을 하나로 맞출까요?」의 답)
//   법 = 정산 자료 buy5 {from, need, on, next: {from, need}}(su21_settle.mjs 가 적음 · 없거나 깨지면 BUY5) — 그 법에서 글을 한 번 만들어 네 곳이 같이 씀
//   네 곳 = 꾀 탭 셈 풀이(#/k · vKkoeAll) · 꾀 쪽 첫 글(#/k/gNN · vKkoe) · 돈 셈 머리 글(#/r/t · vSettle36) · 돈 셈 「이렇게 사고 팔아요」 1. 사요(svExplain)
//   옛 판: 네 곳이 같은 법을 손으로 다른 말로 적음(「11월 30일」 넷) — 법이 바뀌면(주문 1128-2046 → 1129-0018 → 1130-1529) 한 곳만 고쳐질 수 있었음(스마트 진화 360 a08-4 · a02-3 · a02-4)
//   글 차례 = 쉬운 말(주문 1129-1340 · 돈 셈 「사요」 칸 말씨) — 지금 법 → 사는 값 · 몇 주 → 언제부터 → 그 앞 법 → 처음 법
//   영어 짝 = su-en.js RULES 「꾀가 사는 법」(이 글의 꼴을 그대로 읽음 · 시험 tests/atlas11/su-buy.test.mjs 가 맞댐)
export const BUY5 = Object.freeze({from: '2026-11-30', need: 5, on: 'noon', next: Object.freeze({from: '2026-12-01', need: 3})}); // 주문 1130-1529 — 12월 1일 오후 1시 고르기부터 꾀 셋 이상(su21_settle.mjs BUY3_FROM · BUY3_NEED)
const DAY = /^\d{4}-\d{2}-\d{2}$/, NW = ['영', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
const md = d => +d.slice(5, 7) + '월 ' + +d.slice(8, 10) + '일', nw = n => NW[n] ?? String(n);
const okB = b => !!b && DAY.test(String(b.from ?? '')) && Number.isInteger(b.need) && b.need > 0;
const okNext = B => okB(B.next) && B.next.from > B.from;
/** 정산 자료의 법 — 없거나 깨지면 BUY5 */
export const ruleOf = D => (okB(D?.buy5) ? D.buy5 : BUY5);
/** 앞 법이 하루였나 — 바로 다음 날(금요일 → 월요일 포함) */
export const oneDay = (a, b) => { const x = new Date(a + 'T00:00:00Z'), n = Math.round((new Date(b + 'T00:00:00Z') - x) / 864e5); return n === 1 || (n === 3 && x.getUTCDay() === 5); };
/** 꾀마다 몇 주씩 — 정산 자료 qty(없으면 10) */
export const qtyOf = D => (Number.isInteger(D?.qty) && D.qty > 0 ? D.qty : 10);
/** 사는 법 글 — 문장마다 하나 */
export function buyLines(B = BUY5, q = 10) {
  const R = okB(B) ? B : BUY5, now = okNext(R) ? R.next : R, L = ['오후 1시 값을 보고 꾀 ' + nw(now.need) + ' 이상이 함께 고른 회사를 사요.', '그날 마지막 값으로 꾀마다 ' + q + '주씩 사요.', md(now.from) + '부터예요.'];
  if (okNext(R)) L.push(md(R.from) + (oneDay(R.from, R.next.from) ? ' 하루는' : '부터 ' + md(R.next.from) + ' 전까지는') + ' 꾀 ' + nw(R.need) + ' 이상이었어요.');
  L.push('그 전에는 장이 끝난 뒤 꾀가 고른 회사를 모두 샀어요.', '그때도 그날 마지막 값으로 샀어요.');
  return L;
}
/** 사는 법 글 한 덩이(네 곳이 같이 씀) */
export const buyRule = (B = BUY5, q = 10) => buyLines(B, q).join(' ');
