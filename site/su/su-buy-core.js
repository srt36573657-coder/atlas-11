// 꾀가 사는 법 글 한 곳(주문 1202-2048 · 사장님 2026-12-02(서울) 20:48 「어 맞춰」 — 물음 「다음으로, 꾀 사는 법 글 네 곳을 하나로 맞출까요?」의 답)
//   법 = 정산 자료 buy5 {from, need, on, next: {from, need}}(su21_settle.mjs 가 적음 · 없거나 깨지면 BUY5) — 그 법에서 글을 한 번 만들어 네 곳이 같이 씀
//   네 곳 = 꾀 탭 셈 풀이(#/k · vKkoeAll) · 꾀 쪽 첫 글(#/k/gNN · vKkoe) · 돈 셈 머리 글(#/r/t · vSettle36) · 돈 셈 「이렇게 사고 팔아요」 1. 사요(svExplain)
//   옛 판: 네 곳이 같은 법을 손으로 다른 말로 적음(「11월 30일」 넷) — 법이 바뀌면(주문 1128-2046 → 1129-0018 → 1130-1529) 한 곳만 고쳐질 수 있었음(스마트 진화 360 a08-4 · a02-3 · a02-4)
//   글 차례 = 쉬운 말(주문 1129-1340 · 돈 셈 「사요」 칸 말씨) — 지금 법 → 사는 값 · 몇 주 → 언제부터 → 그 앞 법 → 처음 법
//   영어 짝 = su-en.js RULES 「꾀가 사는 법」(이 글의 꼴을 그대로 읽음 · 시험 tests/atlas11/su-buy.test.mjs 가 맞댐)
export const BUY5 = Object.freeze({from: '2026-11-30', need: 5, on: 'noon', next: Object.freeze({from: '2026-12-01', need: 3}), at: Object.freeze({from: '2026-12-04', hm: '14:59', prev: '2026-12-03'}), pick: Object.freeze({from: '2026-12-07', hm: '14:00', prev: '2026-12-04'})}); // 주문 1130-1529 — 12월 1일 오후 1시 고르기부터 꾀 셋 이상(su21_settle.mjs BUY3_FROM · BUY3_NEED)
//   at = 12월 4일부터 그날 오후 3시 바로 전 값으로 삼(주문 1204-0557 · su21_settle.mjs TIME_FROM · BUY_HM) · prev = 그날 마지막 값으로 산 마지막 날
//   pick = 12월 7일부터 오후 2시 값으로 고름(주문 1205-0808 · su21_settle.mjs PICK_FROM · PICK_HM) · prev = 오후 1시에 고른 마지막 날
const DAY = /^\d{4}-\d{2}-\d{2}$/, NW = ['영', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
const md = d => +d.slice(5, 7) + '월 ' + +d.slice(8, 10) + '일', nw = n => NW[n] ?? String(n);
const okB = b => !!b && DAY.test(String(b.from ?? '')) && Number.isInteger(b.need) && b.need > 0;
const okNext = B => okB(B.next) && B.next.from > B.from;
const okAt = A => !!A && DAY.test(String(A.from ?? '')) && /^\d{2}:\d{2}$/.test(String(A.hm ?? '')); // 사는 때(주문 1204-0557) · 고르는 때(주문 1205-0808)
/** 「14:00」 → 「오후 2시」 */
export const hmKo = hm => { const h = +String(hm ?? '').slice(0, 2); return (h < 12 ? '오전 ' : '오후 ') + (h % 12 || 12) + '시'; };
/** 정산 자료의 법 — 없거나 깨지면 BUY5 */
export const ruleOf = D => (okB(D?.buy5) ? D.buy5 : BUY5);
/** 앞 법이 하루였나 — 바로 다음 날(금요일 → 월요일 포함) */
export const oneDay = (a, b) => { const x = new Date(a + 'T00:00:00Z'), n = Math.round((new Date(b + 'T00:00:00Z') - x) / 864e5); return n === 1 || (n === 3 && x.getUTCDay() === 5); };
/** 꾀마다 몇 주씩 — 정산 자료 qty(없으면 10) */
export const qtyOf = D => (Number.isInteger(D?.qty) && D.qty > 0 ? D.qty : 10);
/** 이틀 전에 찾은 예비 후보 법(주문 1207-0328 · 정산 자료 pre {rule, from, lag, take} — su21_settle.mjs PRE) · 없거나 깨지면 null(옛 글 그대로) */
export const okPre = P => !!P && P.rule === 'pre-v1' && DAY.test(String(P.from ?? '')) && P.lag === 2 && Array.isArray(P.take) && P.take[0] === 2 && P.take[1] === 3;
export const preOf = D => (okPre(D?.pre) ? D.pre : null);
/** 사는 법 글 — 문장마다 하나 · P = 예비 후보 법(주문 1207-0328 — 있으면 그 법이 지금 법 · 꾀 셋 이상은 지난 법) */
export function buyLines(B = BUY5, q = 10, P = null) {
  const R = okB(B) ? B : BUY5, now = okNext(R) ? R.next : R, at = okAt(R.at) ? R.at : null, pk = okAt(R.pick) ? R.pick : null;
  if (okPre(P)) { const pv = DAY.test(String(pk?.prev ?? '')) && pk.prev < P.from ? pk.prev : null; // 그날 꾀 셋 이상으로 산 마지막 날(오후 1시에 고른 마지막 날과 같음 — 12월 4일)
    return [md(P.from) + '부터는 이틀 전에 고른 회사를 사요.', '장날 ' + (pk ? hmKo(pk.hm) : '오후 2시') + '에 꾀가 고른 회사가 모두 예비 후보예요.', '꾀가 많이 고른 회사부터 세워요.', '같으면 지난 기록이 높은 회사부터예요.',
      '위에서 3분의 2를 이틀 뒤 장날 오후 3시 바로 전 값으로 사요.', '꾀마다 ' + q + '주씩 사요.', (pv ? md(pv) + '까지는' : '그 전에는') + ' 그날 꾀 ' + nw(now.need) + ' 이상이 함께 고른 회사를 샀어요.', '그 전에는 장이 끝난 뒤 꾀가 고른 회사를 모두 샀어요.', '그때도 그날 마지막 값으로 샀어요.']; }
  const L = [(pk ? hmKo(pk.hm) : '오후 1시') + ' 값을 보고 꾀 ' + nw(now.need) + ' 이상이 함께 고른 회사를 사요.', (at ? '그날 오후 3시 바로 전 값으로' : '그날 마지막 값으로') + ' 꾀마다 ' + q + '주씩 사요.', md(now.from) + '부터예요.'];
  if (okNext(R)) L.push(md(R.from) + (oneDay(R.from, R.next.from) ? ' 하루는' : '부터 ' + md(R.next.from) + ' 전까지는') + ' 꾀 ' + nw(R.need) + ' 이상이었어요.');
  if (at) L.push('오후 3시 바로 전 값은 ' + md(at.from) + '부터예요.', (DAY.test(String(at.prev ?? '')) && at.prev < at.from ? md(at.prev) + '까지는' : '그 전에는') + ' 그날 마지막 값으로 샀어요.'); // 주문 1204-0557
  if (pk) L.push(hmKo(pk.hm) + '에 고르는 것은 ' + md(pk.from) + '부터예요.', (DAY.test(String(pk.prev ?? '')) && pk.prev < pk.from ? md(pk.prev) + '까지는' : '그 전에는') + ' 오후 1시에 골랐어요.'); // 주문 1205-0808
  L.push('그 전에는 장이 끝난 뒤 꾀가 고른 회사를 모두 샀어요.', '그때도 그날 마지막 값으로 샀어요.');
  return L;
}
/** 사는 법 글 한 덩이(네 곳이 같이 씀) */
export const buyRule = (B = BUY5, q = 10, P = null) => buyLines(B, q, P).join(' ');

/** 사고판 때 말(주문 1204-0557 · 사장님 2026-12-04(서울) 05:57 「… 매수 매도 시간을 기록 하라」 · 06:02 「응」 — 「기록 탭 카드에도 「오후 3시 바로 전에 샀어요」처럼 보여요」)
 *  정산 자료 산 셈 b[4](14:59 · 15:30) · 판 셈 s[4](09:00 · 15:30) · 들고 있음 s[5](다음 장날 9시 시초가에 팔 차례) — 때가 없는 옛 자료는 그날 마지막 값(15:30) */
export const AT_T = Object.freeze({buy: Object.freeze({'14:59': '오후 3시 바로 전'}), sell: Object.freeze({'09:00': '아침 9시 시초가'}), close: '그날 마지막 값', due: '다음 장날 아침 9시 시초가에 팔아요'});
const atName = (kind, hm) => (kind === 'buy' ? AT_T.buy : AT_T.sell)[hm] ?? AT_T.close;
export const buyAt = hm => atName('buy', hm) + '에 샀어요';
export const sellAt = hm => atName('sell', hm) + '에 팔았어요';
/** 줄 하나 — 산 때 · 판 때(아직 들고 있으면 정해진 팔 차례) */
export const atLine = (hb, sold, hs, due) => buyAt(hb) + (sold ? ' · ' + sellAt(hs) : due ? ' · ' + AT_T.due : '');
/** 그날 산 것 · 판 것의 때 — cnt = Map(때 → 번) · 한 가지면 「오후 3시 바로 전에 샀어요」 · 섞이면 「오후 3시 바로 전에 3번, 그날 마지막 값에 1번 샀어요」 · 없으면 null */
export const atDay = (kind, cnt) => {
  const xs = [...cnt].filter(([, n]) => n > 0).sort(([a], [b]) => (a < b ? -1 : 1)), verb = kind === 'buy' ? '샀어요' : '팔았어요';
  return !xs.length ? null : xs.length === 1 ? atName(kind, xs[0][0]) + '에 ' + verb : xs.map(([hm, n]) => atName(kind, hm) + '에 ' + n + '번').join(', ') + ' ' + verb;
};
