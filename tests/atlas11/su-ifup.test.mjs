// 만약 눌렀다면(주문 1206-1423 · 사장님 2026-12-06(서울) 14:23 「… 11월 13일부터 그 따라고 치고 그냥 계속 그 내가 올랐다는 거 눌렀다 라고 치고 그렇게 1번 정도를 2개 정도를 만들어 봐」 · 14:28 「응」 · 14:30 「응」)
//   11월 13일 ~ 12월 4일 장날마다 「오를 것 같다」를 눌렀다고 침 · 고를 곳 = 그날 꾀 셋 이상이 고른 회사(11월 29일까지 = 장이 끝난 뒤 꾀 목록 · 11월 30일부터 = 오후 1시 꾀)
//   진짜 장부 = 더 사기(처음 10주 · 다른 날 또 고르고 값이 바로 앞에 산 값보다 높으면 5주 더 · 가장 높았던 값에서 100원당 5원 내려오면 모두 팖) · 연습 장부 = 보통 사기(꾀마다 10주 · 산 셈마다 같은 팔기)
import test from 'node:test';
import assert from 'node:assert/strict';
import {ifUpOf, trailOne, viewPass, emptySettle, IFUP, VIEW, KINDS, BUY_HM, SELL_HM, CLOSE_HM} from '../../scripts/atlas11/next/su21_settle.mjs';

const K = n => Array.from({length: n}, (_, i) => 'g' + String(i + 1).padStart(2, '0'));
const ki = k => KINDS.indexOf(k);
const A = '000010', C = '000030', X = '000040', Y = '000050', Z = '000060';

test('바탕 — 11월 13일 ~ 12월 4일 · 꾀 셋 이상 · 10주 · 5주 · 100원당 5원 · 꾀마다 10주', () => {
  assert.deepEqual({...IFUP}, {rule: 'ifup-v1', from: '2026-11-13', to: '2026-12-04', need: 3, first: 10, add: 5, drop: 5, q: 10});
  assert.equal(IFUP.first, VIEW.first); assert.equal(IFUP.add, VIEW.add); assert.equal(IFUP.drop, VIEW.drop);
  assert.equal(ifUpOf({...emptySettle()}, {}), null, '장날이 없으면 없음');
});

test('11월 29일까지 — 장이 끝난 뒤 꾀 목록 · 종가로 삼 · 더 사기(값이 오르면 5주 더 · 안 오르면 안 삼 · 5원 내려오면 모두 팖) · 보통 사기(꾀마다 10주 · 산 셈마다)', () => {
  const L = {'2026-11-13': {g01: [A, X], g02: [A], g03: [A, X]}, '2026-11-16': {g01: [A], g02: [A], g03: [A], g04: [A]}, '2026-11-17': {g01: [A], g02: [A], g03: [A]}};
  const B = {...emptySettle(), px: {[A]: {'2026-11-13': 1000, '2026-11-16': 1100, '2026-11-17': 1050, '2026-11-18': 1040}, [X]: {'2026-11-13': 500, '2026-11-16': 510, '2026-11-17': 520, '2026-11-18': 530}}};
  const before = JSON.stringify(B), F = ifUpOf(B, L);
  assert.equal(JSON.stringify(B), before, '장부를 바꾸지 않음');
  assert.deepEqual(F.tdays, ['2026-11-13', '2026-11-16', '2026-11-17', '2026-11-18']);
  assert.deepEqual(F.cand, {'2026-11-13': [[A, 1000, CLOSE_HM, K(3).map(ki)]], '2026-11-16': [[A, 1100, CLOSE_HM, K(4).map(ki)]], '2026-11-17': [[A, 1050, CLOSE_HM, K(3).map(ki)]]}, 'X 는 꾀 둘이라 안 고름');
  assert.deepEqual(F.up.rows, [['2026-11-13', A, 1000, CLOSE_HM, 10, K(3).map(ki)], ['2026-11-16', A, 1100, CLOSE_HM, 5, K(4).map(ki)]], '11월 17일 1050 < 1100 이라 더 안 삼');
  // 가장 높았던 값 1100 · 11월 18일 종가 1040 ≤ 1045 → 모두 팖
  assert.deepEqual(F.up.s, [['t', '2026-11-18', 1040, 3, CLOSE_HM], ['t', '2026-11-18', 1040, 2, CLOSE_HM]]);
  assert.deepEqual(F.days, F.tdays);
  assert.deepEqual([F.n1, F.c1, F.v1], [[1, 2, 2, 2], [10000, 15500, 15500, 15500], [10000, 16500, 15750, 15600]]);
  // 보통 사기 — 13일 셋(1000) · 16일 넷(1100) · 17일 셋(1050) · 18일: 13일 · 16일 것은 1040 에 팖 · 17일 것은 가장 높았던 값 1050 이라 들고 있음(1040)
  assert.deepEqual([F.n2, F.c2, F.v2], [[3, 7, 10, 10], [30000, 74000, 105500, 105500], [30000, 77000, 105000, 104000]]);
  assert.deepEqual(Object.keys(F.px), [A]); assert.deepEqual(F.px[A], [1000, 1100, 1050, 1040]); assert.deepEqual(F.op, {}); assert.deepEqual(F.p3, {});
});

test('11월 30일부터 — 오후 1시 꾀(장이 끝난 뒤 목록은 안 봄) · 12월 4일 3시 바로 전 값으로 삼 · 9시 · 3시 바로 전 · 종가를 봄 · 마지막 날 들고 있음', () => {
  const L = {'2026-11-30': {g01: [Z], g02: [Z], g03: [Z]}};
  const B = {...emptySettle(),
    noon: {'2026-11-30': {hm: '13:01', g: {g01: [C], g02: [C], g03: [C], g04: [Y], g05: [Y]}}, '2026-12-04': {hm: '14:01', g: {g01: [C], g02: [C], g03: [C]}}},
    px: {[C]: {'2026-11-30': 2000, '2026-12-01': 2100, '2026-12-02': 2050, '2026-12-03': 2200, '2026-12-04': 2150}, [Z]: {'2026-11-30': 300}},
    op: {[C]: {'2026-12-04': 2180}}, p3: {[C]: {'2026-12-04': 2250}}};
  const F = ifUpOf(B, L);
  assert.deepEqual(F.cand, {'2026-11-30': [[C, 2000, CLOSE_HM, K(3).map(ki)]], '2026-12-04': [[C, 2250, BUY_HM, K(3).map(ki)]]}, 'Z(장이 끝난 뒤 목록) · Y(꾀 둘)는 안 고름');
  assert.deepEqual(F.up.rows, [['2026-11-30', C, 2000, CLOSE_HM, 10, K(3).map(ki)], ['2026-12-04', C, 2250, BUY_HM, 5, K(3).map(ki)]]);
  assert.deepEqual(F.up.s, [['h', '2026-12-04', 2150, 4, CLOSE_HM], ['h', '2026-12-04', 2150, 0, CLOSE_HM]], '9시 2180 · 종가 2150 모두 2137.5 보다 높아 들고 있음');
  assert.deepEqual(F.up.pk, {[C]: 2250});
  assert.deepEqual(F.days.at(-1), '2026-12-04');
  assert.deepEqual([F.n1.at(-1), F.c1.at(-1), F.v1.at(-1), F.n2.at(-1), F.c2.at(-1), F.v2.at(-1)], [2, 31250, 32250, 6, 127500, 129000]);
  assert.deepEqual(F.op, {[C]: {'2026-12-04': 2180}}); assert.deepEqual(F.p3, {[C]: {'2026-12-04': 2250}});
});

test('trailOne — 9시 → 3시 바로 전 → 종가 차례 · 같아도 팖 · 3시 바로 전에 산 날은 종가도 봄 · 받은 값만', () => {
  const T = ['d0', 'd1', 'd2', 'd3'];
  assert.deepEqual(trailOne({d0: 100, d1: 110, d2: 104.5}, {}, {}, T, 0, 100, false), ['t', 'd2', 104.5, 2, CLOSE_HM], '110 × 0.95 = 104.5 — 같아도 팖');
  assert.deepEqual(trailOne({d0: 100, d1: 110, d2: 120}, {d2: 104}, {}, T, 0, 100, false), ['t', 'd2', 104, 2, SELL_HM], '9시가 먼저');
  assert.deepEqual(trailOne({d0: 100, d1: 110, d2: 120}, {}, {d2: 104}, T, 0, 100, false), ['t', 'd2', 104, 2, BUY_HM], '3시 바로 전');
  assert.deepEqual(trailOne({d0: 94}, {}, {}, T, 0, 100, true), ['t', 'd0', 94, 0, CLOSE_HM], '3시 바로 전에 산 날 종가');
  assert.deepEqual(trailOne({d0: 94}, {}, {}, T, 0, 100, false), ['h', 'd0', 100, 0, CLOSE_HM], '종가에 산 날은 안 봄 · 값이 없으면 산 값');
  assert.deepEqual(trailOne({d1: 101, d3: 102}, {}, {}, T, 0, 100, false), ['h', 'd3', 102, 3, CLOSE_HM], '값이 빠진 날은 건너뜀');
  assert.equal(trailOne({}, {}, {}, T, null, 100, false), null); assert.equal(trailOne({}, {}, {}, T, 0, 0, false), null);
});

test('viewPass — from 을 안 주면 12월 7일부터 그대로(오후 단추 셋은 안 바뀜)', () => {
  const B = {...emptySettle(), px: {[A]: {'2026-12-04': 1000, '2026-12-07': 1010}}};
  const c = {'2026-12-04': [{code: A, px: 1000, hm: CLOSE_HM, kis: [ki('g01')]}]}, td = ['2026-12-04', '2026-12-07'];
  assert.deepEqual(viewPass(B, [], [], td, {view: {'2026-12-04': 'up'}, upC: c}).rows, [], '12월 4일은 걷지 않음');
  assert.equal(viewPass(B, [], [], td, {view: {'2026-12-04': 'up'}, upC: c, from: '2026-12-04'}).rows.length, 1);
});
