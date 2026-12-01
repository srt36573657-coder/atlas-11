// 값이 멈춘 회사 시험(주문 1201-2119 · 사장님 2026-12-01(서울) 21:19 「응」 — 물음 「값이 안 오는 세 회사가 화면에 어떻게 보이는지 살펴 고칠까요?」)
//   버킷스튜디오 · 엔케이젠바이오텍코리아 · 씨씨에스는 값이 오래 같아(2023-04-28 · 2024-03-25 · 2025-06-20부터) 회사 쪽이 「어제와 같아요」 · 「떨어진 날이 없었어요」 · 「100원이 100원」으로 안심을 줬음
//   → site/su/su-coval-core.js stillOf · stillSay — 끝에서 같은 값이 20번 장날 넘게 이어지면 멈춘 날 · 값을 받지 못한 날 · 멈춤 칸(화면은 su-coval.js)
import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../../site/su/su-coval-core.js';

const days = n => Array.from({length: n}, (_, i) => new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10));
const ser = c => ({c, d: days(c.length), src: 'co'});

test('같은 값이 20번 장날 넘게 이어지면 값이 멈춘 회사 — 멈춘 날 · 장날 수 · 기록 첫날부터인가', () => {
  assert.equal(C.STILL_N, 20);
  const S = ser([5, 6, ...Array(21).fill(7)]);
  assert.deepEqual(C.stillOf(S), {since: '2026-01-03', n: 20, now: 7, first: false, got: null});
  assert.equal(C.stillOf(ser([5, 6, ...Array(20).fill(7)])), null, '19번 장날은 아직 멈춤이 아님');
  assert.deepEqual(C.stillOf(ser(Array(30).fill(1153))), {since: '2026-01-01', n: 29, now: 1153, first: true, got: null}, '기록 첫날부터 같은 값');
  assert.equal(C.stillOf(ser([1, 2, 3, 4])), null);
  assert.equal(C.stillOf(null), null);
  const walk = Array.from({length: 300}, (_, i) => 1000 + ((i * 37) % 11) - 5);
  assert.equal(C.stillOf(ser(walk)), null, '날마다 움직이는 회사는 멈춤이 아님');
});

test('값을 받지 못한 날 — 새 판 날이 바탕 날보다 7일 넘게 앞설 때만', () => {
  const S = ser(Array(30).fill(2205));
  assert.equal(C.stillOf(S, {date: '2026-10-02'}, '2026-12-01').got, '2026-10-02');
  assert.equal(C.stillOf(S, {date: '2026-11-24'}, '2026-12-01').got, null, '꼭 7일 앞은 받지 못한 날이 아님');
  assert.equal(C.stillOf(S, {date: '2026-11-23'}, '2026-12-01').got, '2026-11-23');
  assert.equal(C.stillOf(S, {date: '2025-12-20'}, null).got, '2025-12-20', '바탕 날이 없어도 값 줄 마지막 날(1월 30일)보다 7일 넘게 앞서면 적음');
  assert.equal(C.stillOf(S, {date: '2026-01-25'}, null).got, null, '값 줄 마지막 날과 가까우면 적지 않음');
  assert.equal(C.stillOf(S, {date: 'x'}, '2026-12-01').got, null);
});

test('화면 글 — 해가 다르면 해를 붙임 · 쓰지 않을 말 · 「%」 · 영어 글자 0', () => {
  const T = {since: '2023-04-28', n: 839, now: 1153, first: true, got: '2026-10-02'};
  assert.deepEqual(C.stillSay(T, '2026-10-13'), {since: '2023년 4월 28일부터 같은 값이에요.', got: '10월 2일 뒤로는 값을 받지 못했어요.'});
  assert.deepEqual(C.stillSay({...T, since: null, got: null}, '2026-10-13'), {since: null, got: null});
  assert.equal(C.stillSay(null), null);
  for (const t of [C.STILL_HEAD, C.STILL_DO, C.STILL_DROP, C.STILL_SPAN, ...Object.values(C.stillSay(T, '2026-10-13'))]) {
    assert.doesNotMatch(t, /[A-Za-z%]|[㐀-䶿一-鿿]|전망|목표|오를|추천|매수|매도/, t);
    assert.ok(t.replace(/\s/g, '').length <= 30, '한 문장 30자 안 — ' + t);
  }
});

test('시장 조심 알림 — 상장폐지 · 상장적격성 · 정리매매도 셈(값이 멈춘 회사의 알림) · 우선주만 두고 낸 알림은 뺌', () => {
  assert.ok(C.warnOf('(주)씨씨에스충북방송 주권매매거래정지(투자자 보호)'));
  assert.ok(C.warnOf('(주)씨씨에스충북방송 (정정)상장폐지'));
  assert.ok(C.warnOf('(주)버킷스튜디오 기타시장안내(상장적격성 실질심사 사유추가)'));
  assert.ok(C.warnOf('(주)씨씨에스충북방송 기타시장안내(정리매매 보류 관련)'));
  assert.ok(!C.warnOf('(주)버킷스튜디오 주주총회소집결의(임시주주총회)'));
  assert.ok(!C.warnOf('투자주의 종목 지정(한국금융지주우)'));
  const N = C.newsOf({context: {day: '2026-12-01', news: [], disclosures: [{publishedAt: '2026-11-26T09:00:00+09:00', title: '(주)씨씨에스충북방송 (정정)상장폐지'}, {publishedAt: '2026-11-27', title: '소송 등의 제기'}]}});
  assert.equal(N.warn, '2026-11-26');
  assert.equal(N.notes.n, 2);
});
