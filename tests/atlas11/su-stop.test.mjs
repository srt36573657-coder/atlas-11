// 사고팔기 멈춤(주문 1209-1418 · 사장님 2026-12-09(서울) 14:18 「그리고 매수 매도 다 중단해」 — docs/design/sellall-2026-12-09/order-1418.txt)
//   말씀하신 때 뒤에 살 셈은 모두 사지 않음(꾀 장부 · 여덟 묶음 · 겹친 곳) · 그 뒤에 드는 오늘 단추(그날 2시 59분부터)는 듣지 않음 · 꾀가 고른 것(noon)은 그대로 · 멈춤은 넣을 때만(올리기 셈 = STOP.ev)
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {siteSettle, emptySettle, STOP, stopAt, KINDS} from '../../scripts/atlas11/next/su21_settle.mjs';
import {stopOf, stopFrom, STOP_T, stopHold} from '../../site/su/su-view-core.js';

const NOON = g => ({hm: '14:00', g});
const A = '000010', Bc = '000020', g3 = {g01: [A, Bc], g02: [A, Bc], g03: [A]};
function bookOf() {
  return {...emptySettle(), noon: {'2026-12-08': NOON(g3), '2026-12-09': NOON(g3), '2026-12-10': NOON(g3)},
    px: {[A]: {'2026-12-08': 1000, '2026-12-09': 1010, '2026-12-10': 1020}, [Bc]: {'2026-12-08': 2000, '2026-12-09': 2020, '2026-12-10': 2040}},
    p3: {[A]: {'2026-12-08': 1001, '2026-12-09': 1011, '2026-12-10': 1021}, [Bc]: {'2026-12-08': 2001, '2026-12-09': 2021, '2026-12-10': 2041}},
    op: {[A]: {'2026-12-09': 1005, '2026-12-10': 1015}, [Bc]: {'2026-12-09': 2005, '2026-12-10': 2025}}, co: {}};
}
const X0 = (more = {}) => ({view: {'2026-12-08': 'flat', '2026-12-09': 'up', '2026-12-10': 'down'}, hours: {}, ticks: {}, ...more});

test('멈춤 값 — 말씀 1209-1418 · 12월 9일 14:18 · stopAt 은 그 뒤 때만 참', () => {
  assert.equal(STOP.rule, 'stop-v1');
  assert.deepEqual(STOP.ev.map(e => ({...e})), [{id: '1209-1418', day: '2026-12-09', hm: '14:18'}]);
  assert.equal(stopAt(STOP.ev, '2026-12-09', '14:18'), false, '말씀하신 그때는 아직');
  assert.equal(stopAt(STOP.ev, '2026-12-09', '14:19'), true);
  assert.equal(stopAt(STOP.ev, '2026-12-09', '14:59'), true, '오늘 3시 바로 전 사기');
  assert.equal(stopAt(STOP.ev, '2026-12-09', null), true, '때가 없으면 장 끝(15:30)');
  assert.equal(stopAt(STOP.ev, '2026-12-08', '15:30'), false, '어제 장 끝은 그대로');
  assert.equal(stopAt(STOP.ev, '2026-12-10', '09:00'), true);
  assert.equal(stopAt([], '2026-12-10', '09:00'), false); assert.equal(stopAt(null, '2026-12-10', '09:00'), false);
  assert.equal(stopAt([{day: 'x', hm: '14:18'}], '2026-12-10', '09:00'), false, '꼴이 틀린 말씀은 듣지 않음');
});

test('siteSettle — 멈춤을 넣으면 그 뒤 꾀 산 셈 0 · 그 앞은 그대로 · 단추는 그 뒤 날을 듣지 않음 · 고른 것(noon · 예비 후보)은 그대로', () => {
  const book = bookOf();
  const S0 = siteSettle(book, {}, '2026-12-10', {days: {}}, '2026-11-12', X0());
  const S1 = siteSettle(book, {}, '2026-12-10', {days: {}}, '2026-11-12', X0({stop: STOP.ev}));
  const on = (S, d) => S.buys.filter(b => b[0] === d);
  assert.ok(on(S0, '2026-12-08').length === 3 && on(S1, '2026-12-08').length === 3 && on(S1, '2026-12-08').every(b => b[2] === A), '12월 8일(멈추기 전) 꾀 셋 이상 회사 A — 꾀마다 셋 · 꾀 둘인 Bc 는 안 삼 — 그대로');
  assert.equal(on(S0, '2026-12-10').length, 3, '멈춤이 없으면 12월 10일에도 삼');
  assert.equal(on(S1, '2026-12-09').length + on(S1, '2026-12-10').length, 0, '12월 9일 오후 3시 바로 전 · 12월 10일 — 사지 않음');
  assert.equal(S0.up.rows.length > 0, true, '멈춤이 없으면 12월 9일 「오를 것 같다」로 더 사기');
  assert.equal(S1.up.rows.length, 0, '멈춘 뒤 단추는 듣지 않음 — 더 사기 0');
  assert.deepEqual(S1.view.days, {'2026-12-08': 'flat'}, '12월 9일 · 10일 단추는 빠짐(그날 2시 59분부터 드는 단추)');
  assert.deepEqual(S1.stop, {rule: 'stop-v1', ev: [{id: '1209-1418', day: '2026-12-09', hm: '14:18'}], n: 6}, '안 산 산 셈 = 12월 9일 셋 + 10일 셋');
  assert.equal(S0.stop, undefined, '멈춤을 넣지 않으면 stop 칸 없음(시험 · 옛 셈 그대로)');
  assert.deepEqual(Object.keys(S1.noon), ['2026-12-08', '2026-12-09', '2026-12-10'], '꾀가 고른 것은 그대로 적음');
  assert.deepEqual(S1.pre.lists.map(x => x.pick), S0.pre.lists.map(x => x.pick), '예비 후보 줄도 그대로(화면에서만 숨김)');
  assert.ok(Object.values(S1.miss).every(n => n === 0), '멈춰서 안 산 것은 못 센 수가 아님');
  assert.ok(S1.sell.s.every((x, i) => !x || S1.buys[i][0] < '2026-12-09'), '판 셈도 멈추기 전 산 셈만');
});

test('siteSettle — 여덟 묶음(장이 끝난 뒤 목록)도 멈춘 날 장 끝에는 사지 않음', () => {
  const book = {...bookOf(), noon: {}};
  const L = {'2026-12-08': {hot: [A]}, '2026-12-09': {hot: [A, Bc]}};
  const S0 = siteSettle(book, L, '2026-12-09', {days: {}}, '2026-11-12', X0());
  const S1 = siteSettle(book, L, '2026-12-09', {days: {}}, '2026-11-12', X0({stop: STOP.ev}));
  const hot = KINDS.indexOf('hot'), of = S => S.buys.filter(b => b[1] === hot).map(b => b[0] + ' ' + b[2]);
  assert.deepEqual(of(S0), ['2026-12-08 ' + A, '2026-12-09 ' + A, '2026-12-09 ' + Bc]);
  assert.deepEqual(of(S1), ['2026-12-08 ' + A], '12월 9일 장 끝(15:30)은 14:18 뒤 — 사지 않음');
  assert.equal(S1.stop.n, 2);
});

test('화면 셈 — stopOf · stopFrom · 글', () => {
  assert.equal(stopOf(null), null); assert.equal(stopOf({stop: {rule: 'x', ev: []}}), null); assert.equal(stopOf({stop: {rule: 'stop-v1', ev: [{day: '2026-12-09', hm: 'x'}]}}), null);
  const E = stopOf({stop: {rule: 'stop-v1', ev: [{id: '1209-1418', day: '2026-12-09', hm: '14:18'}], n: 67}});
  assert.deepEqual(E, {id: '1209-1418', day: '2026-12-09', hm: '14:18'});
  assert.equal(stopFrom(E), '12월 9일 오후 2시 18분 사장님 말씀부터예요.');
  assert.equal(STOP_T.big, '사고팔기를 멈췄어요');
  assert.equal(stopHold('12월 9일', 0), '12월 9일에 가짜 돈으로 들고 있는 것은 0개예요.'); assert.equal(stopHold(null, 1234), '가짜 돈으로 들고 있는 것은 1,234개예요.');
  for (const t of [STOP_T.real, STOP_T.cmp, STOP_T.buy, STOP_T.sell, STOP_T.btn, STOP_T.kid, stopFrom(E)]) for (const x of t.split(/(?<=\.)\s/)) assert.ok(x.replace(/\s/g, '').length <= 30, '한 문장 30자 안(띄어쓰기 빼고) — ' + x);
  for (const t of Object.values(STOP_T)) assert.ok(!/[A-Za-z%]|매수|매도/.test(t), t);
});
