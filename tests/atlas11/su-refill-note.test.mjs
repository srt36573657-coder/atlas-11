// 회사 쪽 365곳 빈자리 칸 시험(주문 1202-0214 · 사장님 2026-12-02 02:14 「… 토론해 그런 다음 최고에 선택을 해서 만들어내」 · 심판 결정 F′)
//   새 판 manifest — 바꾸기 전(universeNext · 바꿀 장날) 「곧 365곳에서 빠져요」 · 바꾼 뒤(universeSet) 「365곳에서 빠졌어요」 · 들어온 회사 · 그대로 둔 회사 · 다른 회사 칸 0
import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../../site/su/su-coval-core.js';
import {EX} from '../../site/su/su-en-dict.js';
import {universeSetOf, universeNextOf} from '../../lib/atlas11/board.mjs';

const uni = {id: 'u2-n365-v2-2026-12-02', label: '업종 73개 · 365곳', rules: 'n365-v2', selectedAt: '2026-12-01T18:00:00Z', previous: 'u2-n365-v1-2026-10-05',
  refill: [{industry: '통신', out: {code: '066410', name: '버킷스튜디오', since: '2023-06-14', last: '2026-10-02'}, in: {code: '017670', name: 'SK텔레콤', kind: 'profit', capRank: 44, from: 'ref'}}],
  held: [{industry: '방송', code: '066790', name: '씨씨에스', since: '2025-06-20', why: '같은 업종에 대신할 회사가 없음'}]};
const cur = {universe: {id: 'u2-n365-v1-2026-10-05', label: '업종 73개 · 365곳'}, assets: [{code: '066410', name: '버킷스튜디오'}, {code: '066790', name: '씨씨에스'}, {code: '005930', name: '삼성전자'}]};
const nextIn = {universe: uni, assets: [{code: '017670', name: 'SK텔레콤'}, {code: '066790', name: '씨씨에스'}, {code: '005930', name: '삼성전자'}]};
const sessions = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04'];

test('새 판 묶음 줄에 빈자리 채우기 · 그대로 둔 회사가 실림 — 바꾸기 전(universeNext) · 바꾼 뒤(universeSet) · 없으면 옛 꼴 그대로', () => {
  const set = universeSetOf({universe: uni});
  assert.deepEqual(set.refill, [{industry: '통신', out: {code: '066410', name: '버킷스튜디오', since: '2023-06-14'}, in: {code: '017670', name: 'SK텔레콤'}}]);
  assert.deepEqual(set.held, [{industry: '방송', code: '066790', name: '씨씨에스', since: '2025-06-20'}]);
  assert.equal('refill' in universeSetOf({universe: {id: 'u2-n365-v1-2026-10-05'}}), false); assert.equal('held' in universeSetOf({universe: {id: 'u2-n365-v1-2026-10-05'}}), false);
  const N = universeNextOf({config: {next: {id: uni.id, switchOn: '2026-12-03'}}, nextInput: nextIn, input: cur, sessions, now: '2026-12-02T03:00:00Z'});
  assert.equal(N.from, '2026-12-03', '바꿀 장날'); assert.deepEqual(N.refill, set.refill); assert.deepEqual(N.held, set.held);
  assert.deepEqual(N.dropped, [{code: '066410', name: '버킷스튜디오'}]);
});

test('회사마다 빈자리 칸 — 바꾸기 전 · 바꾼 뒤 · 그대로 둔 회사 · 다른 회사 0', () => {
  const soon = {universeNext: {...universeNextOf({config: {next: {id: uni.id, switchOn: '2026-12-03'}}, nextInput: nextIn, input: cur, sessions, now: '2026-12-02T03:00:00Z'})}, universeSet: universeSetOf(cur)};
  const done = {universeSet: universeSetOf({universe: uni})};
  assert.deepEqual(C.refillOf(soon, '066410'), {side: 'out', when: 'soon', on: '2026-12-03', other: 'SK텔레콤', industry: '통신'});
  assert.deepEqual(C.refillOf(soon, '017670'), {side: 'in', when: 'soon', on: '2026-12-03', other: '버킷스튜디오', industry: '통신'});
  assert.deepEqual(C.refillOf(done, '066410'), {side: 'out', when: 'done', on: null, other: 'SK텔레콤', industry: '통신'});
  assert.deepEqual(C.refillOf(done, '066790'), {side: 'held', when: 'done', on: null, other: null, industry: '방송'});
  assert.equal(C.refillOf(done, '005930'), null); assert.equal(C.refillOf(null, '066410'), null); assert.equal(C.refillOf({universeSet: universeSetOf(cur)}, '066410'), null, '빈자리 채우기가 없는 판');
  assert.deepEqual(C.refillSay(C.refillOf(soon, '066410'), '2026-12-01'), {head: '곧 365곳에서 빠져요', lines: ['거래가 오래 멈춰서 12월 3일에 빠져요.'], pair: {k: '대신 들어올 회사', name: 'SK텔레콤'}, tail: ['옛 기록은 그대로 볼 수 있어요.']});
  assert.deepEqual(C.refillSay(C.refillOf(done, '066410')), {head: '365곳에서 빠졌어요', lines: ['거래가 오래 멈춰서 목록에서 빠졌어요.'], pair: {k: '대신 들어온 회사', name: 'SK텔레콤'}, tail: ['옛 기록은 그대로 볼 수 있어요.']});
  assert.deepEqual(C.refillSay(C.refillOf(soon, '017670'), '2026-12-01'), {head: '곧 365곳에 들어와요', lines: ['같은 업종 다음 차례라서 12월 3일에 들어와요.'], pair: {k: '거래가 멈춰 빠질 회사', name: '버킷스튜디오'}, tail: ['좋아서 고른 게 아니라 순서대로예요.']});
  assert.deepEqual(C.refillSay(C.refillOf(done, '017670')), {head: '365곳에 들어왔어요', lines: ['같은 업종 다음 차례라서 들어왔어요.'], pair: {k: '거래가 멈춰 빠진 회사', name: '버킷스튜디오'}, tail: ['좋아서 고른 게 아니라 순서대로예요.']});
  assert.deepEqual(C.refillSay(C.refillOf(done, '066790')), {head: '365곳에 그대로 있어요', lines: ['같은 업종에 대신할 회사가 없어 그대로 둬요.', '꾀와 가짜 돈은 이 회사를 고르지 않아요.'], pair: null, tail: ['다음 점검 때 다시 봐요.']});
  assert.equal(C.refillSay(null), null);
});

test('글 — 쓰지 않을 말 · 「%」 · 한자 · 영어 글자 0 · 한 문장 30자 안 · 고정 글은 영어판 짝', () => {
  const soon = {universeNext: universeNextOf({config: {next: {id: uni.id, switchOn: '2026-12-03'}}, nextInput: nextIn, input: cur, sessions, now: '2026-12-02T03:00:00Z'})}, done = {universeSet: universeSetOf({universe: uni})};
  const say = [[soon, '066410'], [soon, '017670'], [done, '066410'], [done, '017670'], [done, '066790'], [{universeNext: {refill: uni.refill}}, '066410'], [{universeNext: {refill: uni.refill}}, '017670']]
    .map(([m, c]) => C.refillSay(C.refillOf(m, c), '2026-12-01'));
  for (const R of say) for (const t of [R.head, ...R.lines, ...(R.pair ? [R.pair.k] : []), ...R.tail]) {
    assert.doesNotMatch(t, /[A-Za-z%]|[㐀-䶿一-鿿]|전망|목표|오를|추천|매수|매도|사세요|사라/, t);
    assert.ok(t.replace(/\s/g, '').length <= 30, '한 문장 30자 안 — ' + t);
    if (!/\d+월 \d+일/.test(t)) { assert.equal(typeof EX[t], 'string', '영어판 짝 — ' + t); assert.doesNotMatch(EX[t], /[가-힣]/, t); } // 날 글 둘은 su-en.js 틀(검사 55 영어판이 화면으로 봄)
  }
});

test('새 판 manifest still — 거래가 오래 멈춘 회사(값이 안 온 장날 포함) · 그대로 둔 곳(held) · 바뀔 묶음에서 빠질 곳(next) · 감시 방은 둘 다 아닌 곳만 여쭘', async () => {
  const {stillList} = await import('../../lib/atlas11/board.mjs');
  const S = Array.from({length: 60}, (_, i) => new Date(Date.UTC(2026, 9, 1 + i)).toISOString().slice(0, 10)), asOf = S.at(-1);
  const live = {code: '005930', name: '삼성전자', industry: '반도체', prices: S.map((date, i) => ({date, close: 1000 + (i % 7)}))};
  const gone = {code: '066410', name: '버킷스튜디오', industry: '통신', prices: S.slice(0, 30).map((date, i) => ({date, close: i < 5 ? 900 + i : 1153}))};
  const kept = {code: '066790', name: '씨씨에스', industry: '방송', prices: S.slice(0, 35).map((date, i) => ({date, close: i < 3 ? 2000 + i : 2205}))};
  const fresh = {code: '111110', name: '새로멈춤', industry: '기계', prices: S.slice(0, 36).map((date, i) => ({date, close: 500 + (i % 5)}))};
  const input = {calendar: {sessions: S.slice(0, 10)}, assets: [live, gone, kept, fresh]};
  const L = stillList({input, sessions: S, asOf});
  assert.deepEqual(L.map(x => [x.code, x.held, x.next, x.gone]), [['066410', false, null, 30], ['066790', false, null, 25], ['111110', false, null, 24]], '값이 안 온 장날도 셈(이어 붙인 달력)');
  assert.equal(stillList({input, sessions: null, asOf}).length, 2, '옛 달력(앞 10날)만이면 값이 안 온 장날을 못 셈 — 그래서 이어 붙인 달력을 넘김');
  const N = {dropped: [{code: '066410'}], held: [{code: '066790'}]};
  assert.deepEqual(stillList({input, sessions: S, asOf, universeNext: N}).map(x => [x.code, x.next]), [['066410', 'out'], ['066790', 'held'], ['111110', null]]);
  assert.deepEqual(stillList({input: {...input, universe: {held: [{code: '066790'}]}}, sessions: S, asOf}).map(x => [x.code, x.held]), [['066410', false], ['066790', true], ['111110', false]]);
  assert.deepEqual(stillList({input, sessions: S, asOf: null}), []);
});
