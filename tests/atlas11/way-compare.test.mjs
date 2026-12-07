// 두 방식 견주기(주문 1207-1542 · 사장님 2026-12-07(서울) 15:42 「응」 — 「한 주 뒤에 두 방식 가운데 어느 쪽이 나았는지 견줘서 보고」)
//   장부 noon(새 방식 · 산 것) ↔ noonW(지금 방식 · 같은 오후 2시 값으로 따로 고름) · 같은 법(꾀 셋 이상 · 꾀마다 10주 · 3시 바로 전 값) · 같은 날 마지막 값으로 맞댐
//   + 정산 장부가 noonW 를 적는 법(su21_settle.mjs stepSettle · okNoonW)
import test from 'node:test';
import assert from 'node:assert/strict';
import {compareWays, countOf, lastPx, sayWays, SCHEMA, NEED, QTY} from '../../scripts/atlas11/next/way_compare.mjs';
import {stepSettle, okSettle, okNoonW, WAY_RULE, WAYW_FROM, emptySettle} from '../../scripts/atlas11/next/su21_settle.mjs';

const A = '000010', B = '000020', C = '000030', D = '000040';
const D1 = '2026-12-08', D2 = '2026-12-09', D3 = '2026-12-10';

test('꾀 수 세기 — 꾀마다 한 번 · 번호 꼴 · 거래량 꾀 이름 밖은 뺌', () => {
  const n = countOf({g01: [A, B, A], g02: [A], g03: [A, 'xx'], h01: [B]});
  assert.equal(n.get(A), 3); assert.equal(n.get(B), 1); assert.equal(n.has('xx'), false);
  assert.deepEqual(lastPx({[A]: {[D1]: 100, [D2]: 110, [D3]: 120}}, A, D1, D2), {d: D2, v: 110});
  assert.equal(lastPx({[A]: {[D3]: 120}}, A, D1, D2), null, '견주는 날 뒤 값은 안 씀');
});

test('같은 법으로 견줌 — 꾀 셋 이상 · 꾀마다 10주 · 3시 바로 전 값(없으면 그날 마지막 값) · 같은 날 마지막 값 · 한쪽만 적힌 날은 뺌', () => {
  assert.equal(SCHEMA, 'atlas11-way-compare-1'); assert.equal(NEED, 3); assert.equal(QTY, 10);
  const g3 = c => ({g01: [c], g02: [c], g03: [c]});
  const book = {
    noon: {[D1]: {hm: '14:01', g: {...g3(A), g04: [A, B]}}, [D2]: {hm: '14:01', g: g3(C)}, [D3]: {hm: '14:01', g: g3(A)}},
    noonW: {[D1]: {hm: '14:01', rule: 's36-v3', g: {g01: [A, B], g02: [B], g03: [B]}}, [D2]: {hm: '14:01', rule: 's36-v3', g: g3(D)}}, // D3 은 지금 방식이 안 적힘 → 뺌
    p3: {[A]: {[D1]: 1000}, [B]: {[D1]: 2000}},
    px: {[A]: {[D1]: 1010, [D2]: 1100, [D3]: 1200}, [B]: {[D1]: 1990, [D2]: 1900}, [C]: {[D2]: 500}, [D]: {[D2]: 400}}};
  const R = compareWays(book, {from: D1, to: D2});
  assert.deepEqual(R.days, [D1, D2]); assert.deepEqual(R.skipped, []);
  // 새 방식: D1 A(꾀 넷 · 40주 · 1000 → 1100) · D2 C(꾀 셋 · 30주 · 500 → 500)
  assert.equal(R.new.lots, 2); assert.equal(R.new.shares, 70); assert.equal(R.new.cost, 40 * 1000 + 30 * 500); assert.equal(R.new.value, 40 * 1100 + 30 * 500);
  assert.equal(R.new.gain, 4000); assert.equal(R.new.up, 1); assert.equal(R.new.flat, 1); assert.equal(R.new.down, 0);
  // 지금 방식: D1 B(꾀 셋 · 30주 · 2000 → 1900) · D2 D(30주 · 400 → 400) · A 는 꾀 하나라 안 삼
  assert.equal(R.now.lots, 2); assert.equal(R.now.gain, -3000); assert.equal(R.now.down, 1);
  assert.equal(R.better, 'new');
  assert.deepEqual(R.per, [{day: D1, hm: '14:01', new: 1, now: 1, both: 0, onlyNew: 1, onlyNow: 1}, {day: D2, hm: '14:01', new: 1, now: 1, both: 0, onlyNew: 1, onlyNow: 1}]);
  const R3 = compareWays(book, {from: D1, to: D3});
  assert.deepEqual(R3.days, [D1, D2]); assert.deepEqual(R3.skipped, [D3], '지금 방식이 안 적힌 날은 빼고 따로 적음');
  assert.equal(R3.new.rows.find(r => r[0] === D1)[5], 1200, '견주는 날(at = to) 마지막 값');
  const say = sayWays(R).join(' ');
  assert.match(say, /12월 8일부터 12월 9일까지 2장날을 견줬어요\./); assert.match(say, /새 방식이 더 나았어요\./); assert.doesNotMatch(say, /%|수익률|매수|매도|추천/);
});

test('값이 없는 회사는 빼고 수를 적음 · 견줄 날이 없으면 그렇다고 말함', () => {
  const book = {noon: {[D1]: {hm: '14:01', g: {g01: [A], g02: [A], g03: [A]}}}, noonW: {[D1]: {hm: '14:01', rule: 's36-v3', g: {g01: [B], g02: [B], g03: [B]}}}, px: {[A]: {[D1]: 100}}};
  const R = compareWays(book, {from: D1, to: D1});
  assert.equal(R.new.lots, 1); assert.equal(R.now.lots, 0); assert.equal(R.now.miss, 1); assert.equal(R.better, null, '한쪽 값이 없으면 낫다고 하지 않음');
  assert.deepEqual(sayWays(compareWays({noon: {}, noonW: {}}, {from: D1, to: D1})), ['두 방식을 함께 적은 날이 아직 없어요.']);
  assert.throws(() => compareWays(book, {from: D2, to: D1}));
});

test('정산 장부가 지금 방식 오후 2시를 적음(stepSettle noonW) — 새 방식 낮 꾀와 같은 때 값일 때만 · 12월 8일부터 · 그날 처음 한 번 · 회사 값 · 이름도 적음 · 꼴이 틀린 날은 버림(장부는 비우지 않음)', () => {
  assert.equal(WAY_RULE, 's36-v3'); assert.equal(WAYW_FROM, '2026-12-08');
  const B0 = '2026-12-07', T = D1, N = '000099';
  const board = {asOf: B0, companies: [{code: A, name: '가회사', date: B0, close: 1000}, {code: N, name: '나회사', date: B0, close: 500}]};
  const su = {asOf: {board: '2026-11-06'}, lists: {}};
  const s36 = (hm, way, day = T) => ({rule: 's36-v4', asOf: {board: B0, data: B0}, lists: {}, noon: {day, hm, at: '2026-12-08T05:01:00Z', lists: {g01: [A]}, ...(way === undefined ? {} : {way})}});
  const way = {rule: 's36-v3', lists: {g01: [N], g02: [N, A], g08: []}};
  const r1 = stepSettle(null, {su, board, stored: {}, sbook: {days: []}, days: {days: {}}, s36: s36('14:01', way), start: '2026-11-12'});
  assert.equal(r1.addedN, T); assert.equal(r1.addedW, T);
  assert.deepEqual(r1.book.noonW[T], {hm: '14:01', at: '2026-12-08T05:01:00Z', rule: 's36-v3', g: {g01: [N], g02: [N, A]}}, '빈 꾀는 적지 않음');
  assert.equal(r1.book.co[N]?.[0], '나회사', '지금 방식만 고른 회사도 값 · 이름을 적음(한 주 뒤 같은 값으로 견주려면)');
  assert.ok(okSettle(r1.book));
  const r2 = stepSettle(r1.book, {su, board, stored: {}, sbook: {days: []}, days: {days: {}}, s36: s36('14:01', {rule: 's36-v3', lists: {g01: [A]}}), start: '2026-11-12'});
  assert.equal(r2.addedW, null); assert.deepEqual(r2.book.noonW[T].g, {g01: [N], g02: [N, A]}, '그날 처음 한 번 — 고치지 않음');
  for (const [s, why] of [[s36('14:01'), '지금 방식 칸이 없으면 안 적음(새 방식은 적음)'], [s36('14:01', {rule: 's36-v4', lists: {g01: [N]}}), '지금 방식이 아닌 셈은 안 적음'], [s36('14:01', way, '2026-12-07'), '12월 8일 전은 안 적음']]) {
    const r = stepSettle(null, {su, board: {...board, asOf: '2026-12-04'}, stored: {}, sbook: {days: []}, days: {days: {}}, s36: s, start: '2026-11-12'});
    assert.equal(r.addedW, null, why); assert.equal(r.book.noonW, undefined, why + ' — 칸도 만들지 않음');
  }
  // 새 방식 낮 꾀를 다른 때 값으로 먼저 적었으면(같은 때 값이 아니면) 지금 방식은 안 적음
  const pre = {...emptySettle(), noon: {[T]: {hm: '14:01', at: null, g: {g01: [A]}}}};
  const r3 = stepSettle(pre, {su, board, stored: {}, sbook: {days: []}, days: {days: {}}, s36: s36('14:57', way), start: '2026-11-12'});
  assert.equal(r3.addedW, null, '다른 때 값은 안 적음');
  const r4 = stepSettle(pre, {su, board, stored: {}, sbook: {days: []}, days: {days: {}}, s36: s36('14:01', way), start: '2026-11-12'});
  assert.equal(r4.addedW, T, '새 방식을 먼저 적은 같은 때 값이면 나중에라도 적음');
  // 꼴이 틀린 날은 버리고 장부는 그대로
  const bad = {...r1.book, noonW: {...r1.book.noonW, '2026-12-09': {hm: '15:01', rule: 's36-v3', g: {g01: [A]}}, '2026-12-10': {hm: '14:01', rule: 's36-v3', g: {g01: ['bad']}}, '2026-12-11': 'x'}};
  assert.deepEqual(Object.keys(okNoonW(bad.noonW)), [T]);
  const r5 = stepSettle(bad, {su, board, stored: {}, sbook: {days: []}, days: {days: {}}, s36: null, start: '2026-11-12'});
  assert.deepEqual(Object.keys(r5.book.noonW), [T]); assert.deepEqual(r5.book.noon, r1.book.noon, '장부의 다른 칸은 그대로');
});
