// 파는 줄 여섯(주문 1206-1715 · 사장님 2026-12-06(서울) 17:15 「매도기분을 3.5 그리고 5.5 그리고 7.5 그리고 9.5그리고 11.5 그리고 13.5를 총 6가지를 대입해 기록창안에 탭을만들어 이렇게 했을 경우 앞으로 어떤 값들이 나오는지 추적하는 시스템 구춛하라 …」 · 17:39 「응」)
//   100원에 산 것이 96.5 · 94.5 · 92.5 · 90.5 · 88.5 · 86.5원 이하로 끝나면 다음 장날 아침 9시 시초가에 팖 · 나머지는 진짜 장부와 같음 · 출발 = 12월 4일 장이 끝난 때 · 진짜 장부는 88원 줄 그대로(견줌)
import test from 'node:test';
import assert from 'node:assert/strict';
import {CUT6, cut6Of, sellOne, sellsOf, emptySettle, KINDS, BUY_HM, SELL_HM, CLOSE_HM, SELL_CUT} from '../../scripts/atlas11/next/su21_settle.mjs';
import {cut6Of as viewOf, cutBest, cutDd, cutName, cutNext, cutCount, CUT_T} from '../../site/su/su-view-core.js';

const ki = k => KINDS.indexOf(k);
const A = '000010', B = '000020', C = '000030';

test('바탕 — 여섯 줄 · 12월 4일부터 · 진짜 장부 88원 줄', () => {
  assert.deepEqual({...CUT6, lines: [...CUT6.lines]}, {rule: 'cut6-v1', from: '2026-12-04', lines: [96.5, 94.5, 92.5, 90.5, 88.5, 86.5], base: 88});
  assert.equal(SELL_CUT, 88, '진짜 장부는 그대로');
});

test('sellOne cut — 12월 4일 앞 날(옛 셈)은 늘 88원 줄 · 뒤 날만 그 줄 · 없으면 88원 줄', () => {
  const T = ['2026-12-02', '2026-12-03', '2026-12-04', '2026-12-07'];
  const px = {'2026-12-02': 100, '2026-12-03': 95, '2026-12-04': 96, '2026-12-07': 97}, op = {'2026-12-07': 94};
  assert.deepEqual(sellOne(px, T, 0, 100, 9, {op, from: '2026-12-04', at0: false, cut: 96.5}), ['c', '2026-12-07', 94, 3, SELL_HM], '12월 3일 95 는 옛 셈(88원 줄)이라 안 팖 · 12월 4일 96 ≤ 96.5 → 다음 장날 9시');
  assert.deepEqual(sellOne(px, T, 0, 100, 9, {op, from: '2026-12-04', at0: false}), ['h', '2026-12-07', 97, 3], '88원 줄이면 들고 있음');
  assert.deepEqual(sellOne(px, T, 0, 100, 9, {op, from: '2026-12-04', at0: false, cut: 94.5}), ['h', '2026-12-07', 97, 3]);
  assert.deepEqual(sellOne({'2026-12-04': 96}, T, 2, 100, 9, {op, from: '2026-12-04', at0: true, cut: 96.5}), ['c', '2026-12-07', 94, 1, SELL_HM], '3시 바로 전에 산 날 종가도 그 줄로 봄');
});

const book = () => ({...emptySettle(),
  px: {[A]: {'2026-12-03': 1000, '2026-12-04': 960, '2026-12-07': 970, '2026-12-08': 980}, [B]: {'2026-12-04': 1990, '2026-12-07': 1850, '2026-12-08': 1880}, [C]: {'2026-12-01': 3000, '2026-12-02': 3010, '2026-12-03': 3020, '2026-12-04': 2990}},
  op: {[A]: {'2026-12-07': 950, '2026-12-08': 975}, [B]: {'2026-12-07': 1900, '2026-12-08': 1870}, [C]: {'2026-12-04': 3005}}, p3: {[B]: {'2026-12-04': 2000}}});
const buys = [['2026-12-01', ki('g05'), C, 3000, CLOSE_HM], ['2026-12-03', ki('g01'), A, 1000, CLOSE_HM], ['2026-12-04', ki('g05'), B, 2000, BUY_HM]];

test('cut6Of — 12월 4일 장 끝에 들고 있던 것 + 뒤에 산 것 · 출발 값 = 그날 종가 · 줄마다 판 때 · 값 · 다음 장날 팔 것 · 진짜 장부와 다른 판 셈만', () => {
  const Bk = book(), sell = sellsOf(Bk, buys, '2026-12-08', '2026-11-12');
  assert.equal(Object.keys(sell).includes('s6'), false, 's6 은 JSON 에 안 씀');
  assert.deepEqual(sell.s[0], ['d', '2026-12-04', 3005, 3, SELL_HM], 'C 는 12월 4일 9시에 정한 날로 팖(줄마다 같음 · 고를 곳 밖)');
  assert.deepEqual(sell.s6[0][1], ['c', '2026-12-07', 950, 2, SELL_HM], '96.5원 줄 — A 12월 4일 960 → 12월 7일 9시');
  const site = {qty: 10, buys, sell}, X = cut6Of(Bk, site, '2026-12-08');
  assert.deepEqual(X.days, ['2026-12-04', '2026-12-07', '2026-12-08']);
  assert.deepEqual(X.it, [[1, 960], [2, 1990]], 'A 출발 값 = 12월 4일 종가 · B(12월 4일 3시 바로 전 2000에 삼) = 그날 종가 1990');
  assert.deepEqual([X.n, X.b], [[2, 2, 2], [29500, 29500, 29500]]);
  const R = Object.fromEntries(X.rows.map(r => [r.line, r]));
  assert.deepEqual([R[96.5].v, R[96.5].sold, R[96.5].next], [[29500, 28000, 28200], [0, 1, 2], {c: 0, d: 0, v: 0}], 'A 950(12월 7일) · B 1870(12월 8일 — 12월 7일 1850 ≤ 1930)');
  assert.deepEqual([R[94.5].v, R[94.5].sold], [[29500, 28200, 28500], [0, 0, 1]]);
  // 새 파는 법(주문 1207-2144 · 12월 8일부터) — 92.5원 줄: 12월 7일 종가 1850 = 2000 × 92.5 ÷ 100(옛 셈 팔 차례)이지만 12월 8일은 9시 1870 이 줄 위라 들고 있음(오른 적 없어 5프로 법도 아님)
  assert.deepEqual([R[92.5].v, R[92.5].sold], [[29500, 28200, 28600], [0, 0, 0]], '12월 8일부터는 한 시간마다 본 값으로 팖');
  for (const L of [90.5, 88.5, 86.5]) assert.deepEqual([R[L].v, R[L].sold], [[29500, 28200, 28600], [0, 0, 0]]);
  assert.deepEqual([X.ref.line, X.ref.v, X.ref.sold], [88, [29500, 28200, 28600], [0, 0, 0]], '88원 줄 = 진짜 장부 판 셈 그대로');
  assert.deepEqual(X.z.map(z => Object.keys(z)), [['0', '1'], ['1'], [], [], [], []]);
  assert.equal(cut6Of(Bk, {qty: 10, buys, sell: {s: sell.s}}, '2026-12-08'), null, 's6 이 없으면 없음');
});

test('화면 셈 — 차례(88원 줄은 88.5원과 86.5원 사이) · 늘고 준 돈 · 전날보다 · 맨 위 한 문장', () => {
  const Bk = book(), sell = sellsOf(Bk, buys, '2026-12-08', '2026-11-12'), V = viewOf({cut6: JSON.parse(JSON.stringify(cut6Of(Bk, {qty: 10, buys, sell}, '2026-12-08')))});
  assert.deepEqual(V.rows.map(r => [r.line, r.ref]), [[96.5, false], [94.5, false], [92.5, false], [90.5, false], [88.5, false], [88, true], [86.5, false]]);
  assert.deepEqual([V.rows[0].pl, V.rows[0].dd, V.rows[0].held], [[0, -1500, -1300], [null, -1500, 200], [2, 1, 0]]);
  assert.equal(cutBest(V), CUT_T.tieDn, '90.5 · 88.5 · 86.5 가 같이 가장 덜 줄어듦');
  assert.equal(cutBest({...V, days: V.days.slice(0, 1)}), CUT_T.wait);
  const one = {...V, rows: V.rows.map(r => (r.line === 92.5 ? {...r, pl: [0, 0, 500]} : r))};
  assert.equal(cutBest(one), '지금까지 가장 많이 늘어난 줄은 92.5원 줄이에요.');
  assert.equal(cutDd(null), '첫날이에요'); assert.equal(cutDd(0), '전날과 같아요'); assert.equal(cutDd(12000), '전날보다 1만 2,000원 늘었어요'); assert.equal(cutDd(-500), '전날보다 500원 줄었어요');
  assert.equal(cutName(96.5), '96.5원 줄'); assert.equal(cutNext(64), '줄 밑이라 다음 장날 아침에 팔 것 64번'); assert.equal(cutNext(0), '줄 밑이라 다음 장날 아침에 팔 것은 없어요'); assert.equal(cutCount(3, 381), '판 것 3번 · 들고 있는 것 381번');
  assert.equal(viewOf({cut6: {rule: 'x'}}), null); assert.equal(viewOf({}), null);
});
