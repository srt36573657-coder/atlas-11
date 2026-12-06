// 사고팔기 때(주문 1204-0557 · 사장님 2026-12-04(서울) 05:57 「그러면 이제부터 마수 매도를 가장 유릴한 시간에 몯 하게 시스템을 수정하라 그리고 매수 매도 시간을 기록 하라」 · 06:02 「응」)
//   12월 4일부터 오후 1시 꾀를 그날 오후 3시 바로 전 값(14:59 봉까지 마지막 값)으로 삼 · 정한 날 그날 아침 9시 시초가로 팖 · 88원 줄 밑으로 끝난 날 다음 장날 9시 시초가
//   · 들고 있던 것도 12월 4일부터 파는 것은 9시 시초가 · 12월 3일까지 끝난 거래는 그대로 · 산 때 · 판 때를 적음 · 값 = 네이버 분봉(한국거래소만) → reports/atlas11/su-now/bars
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {sellOne, sellsOf, siteSettle, stepSettle, storedBars, applyLive, tradeDays, emptySettle, KINDS, S36, TIME_FROM, TIME_RULE, BUY_HM, SELL_HM, CLOSE_HM, SELL_DAYS} from '../../scripts/atlas11/next/su21_settle.mjs';
import {barsOf, openOf, pre3Of, barUrl, openWins, pre3Wins, okBars, BARS_SCHEMA} from '../../lib/atlas11/su-bars.mjs';
import {collectBars, targetDays} from '../../scripts/atlas11/next/su_bars.mjs';

const T = {from: TIME_FROM};
const TD = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-07', '2026-12-08', '2026-12-09'];

test('규칙 값 — 12월 4일 · 3시 바로 전 14:59 · 9시 시초가 09:00 · 종가 15:30', () => {
  assert.equal(TIME_FROM, '2026-12-04'); assert.equal(TIME_RULE, 'time-v1');
  assert.equal(BUY_HM, '14:59'); assert.equal(SELL_HM, '09:00'); assert.equal(CLOSE_HM, '15:30');
});

test('sellOne — 12월 4일 전 날은 옛 셈(그날 종가 · 판 때 15:30) · 12월 4일부터 정한 날 9시 시초가 · 88원 줄 다음 장날 9시 시초가', () => {
  const px = {'2026-12-02': 10100, '2026-12-03': 10200, '2026-12-04': 10300, '2026-12-07': 10400, '2026-12-08': 10500};
  const op = {'2026-12-04': 10250, '2026-12-07': 10350, '2026-12-08': 10450};
  // 12월 1일 종가로 산 것 · 4일째(12월 7일) = 그날 9시 시초가
  assert.deepEqual(sellOne(px, TD, 0, 10000, 4, {...T, op}), ['d', '2026-12-07', 10350, 4, '09:00']);
  // 2일째(12월 3일)가 정한 날 — 12월 4일 전이라 그날 종가(옛 셈 그대로)
  assert.deepEqual(sellOne(px, TD, 0, 10000, 2, {...T, op}), ['d', '2026-12-03', 10200, 2, '15:30']);
  // 3일째 = 12월 4일 — 그날 9시 시초가(지금 들고 있는 것도 12월 4일부터 9시 시초가)
  assert.deepEqual(sellOne(px, TD, 0, 10000, 3, {...T, op}), ['d', '2026-12-04', 10250, 3, '09:00']);
  // 88원 줄 — 12월 3일 종가 8800(옛 셈) → 그날 종가로 팖
  assert.deepEqual(sellOne({...px, '2026-12-03': 8800}, TD, 0, 10000, 6, {...T, op}), ['c', '2026-12-03', 8800, 2, '15:30']);
  // 88원 줄 — 12월 4일 종가 8800 → 다음 장날(12월 7일) 9시 시초가(줄 위로 올라 열려도 팖)
  assert.deepEqual(sellOne({...px, '2026-12-04': 8800}, TD, 0, 10000, 6, {...T, op}), ['c', '2026-12-07', 10350, 4, '09:00']);
  // 정한 날 9시 시초가가 없으면(거래가 멈춤 · 못 받음) 다음 장날 9시 시초가
  assert.deepEqual(sellOne(px, TD, 0, 10000, 3, {...T, op: {'2026-12-07': 10350}}), ['d', '2026-12-07', 10350, 4, '09:00']);
  // 아직 정한 날 전 — 들고 있음(가장 늦은 종가) · 88원 줄 밑으로 끝난 마지막 날은 팔 차례 표시
  assert.deepEqual(sellOne(px, TD.slice(0, 5), 0, 10000, 6, {...T, op}), ['h', '2026-12-07', 10400, 4]);
  assert.deepEqual(sellOne({...px, '2026-12-07': 8700}, TD.slice(0, 5), 0, 10000, 6, {...T, op}), ['h', '2026-12-07', 8700, 4, null, 'c']);
  // 정한 날이 왔는데 9시 시초가가 아직 없음(그날 아침 전 · 판 날 뒤 장 중) — 정한 날 표시
  assert.deepEqual(sellOne(px, TD.slice(0, 5), 0, 10000, 4, {...T, op: {}}), ['h', '2026-12-07', 10400, 4, null, 'd']);
  // T 없이 부르면 옛 셈 그대로(판 때 없음)
  assert.deepEqual(sellOne(px, TD, 0, 10000, 4), ['d', '2026-12-07', 10400, 4]);
});

test('sellOne — 오후 3시 바로 전에 산 것(at0)은 산 날 종가로도 88원 줄을 봄 · 들고 있음 값 = 산 날 종가', () => {
  const i0 = TD.indexOf('2026-12-04'), op = {'2026-12-07': 9000, '2026-12-08': 9100};
  assert.deepEqual(sellOne({'2026-12-04': 8700, '2026-12-07': 9200}, TD, i0, 10000, 5, {...T, op, at0: true}), ['c', '2026-12-07', 9000, 1, '09:00'], '산 날 8700 마감 → 다음 장날 9시 시초가');
  assert.deepEqual(sellOne({'2026-12-04': 9900}, TD.slice(0, i0 + 1), i0, 10000, 5, {...T, op, at0: true}), ['h', '2026-12-04', 9900, 0], '산 날 종가가 들고 있음 값');
  assert.deepEqual(sellOne({}, TD.slice(0, i0 + 1), i0, 10000, 5, {...T, op, at0: true}), ['h', '2026-12-04', 10000, 0], '산 날 종가 전(장 중) — 산 값');
});

const g01 = KINDS.indexOf('g01'), g02 = KINDS.indexOf('g02');
const NOON = g => ({hm: '13:01', at: null, g});
function bookOf() {
  const A = '000010', Bc = '000020';
  const g = {g01: [A, Bc], g02: [A, Bc], g03: [A, Bc]}; // 꾀 셋이 A · Bc 를 고름
  return {A, Bc, book: {...emptySettle(), noon: {'2026-12-03': NOON(g), '2026-12-04': NOON(g)},
    px: {[A]: {'2026-12-03': 1000, '2026-12-04': 1010}, [Bc]: {'2026-12-03': 2000, '2026-12-04': 2020}},
    p3: {[A]: {'2026-12-04': 1005}}, op: {[A]: {'2026-12-04': 990}, [Bc]: {'2026-12-04': 1990}}, co: {}}};
}

test('siteSettle — 12월 4일 오후 1시 꾀는 그날 3시 바로 전 값(산 때 14:59) · 3시 값을 못 받으면 그날 종가(15:30) · 12월 3일은 그날 종가 · 사는 법 at', () => {
  const {A, Bc, book} = bookOf();
  const S = siteSettle(book, {}, '2026-12-04', {days: {}}, '2026-11-12');
  const on = (d, code) => S.buys.filter(b => b[0] === d && b[2] === code);
  assert.ok(on('2026-12-04', A).length === 3 && on('2026-12-04', A).every(b => b[3] === 1005 && b[4] === '14:59'), '3시 바로 전 값');
  assert.ok(on('2026-12-04', Bc).every(b => b[3] === 2020 && b[4] === '15:30'), '3시 값을 못 받은 회사는 그날 종가 · 때 15:30');
  assert.ok(on('2026-12-03', A).every(b => b[3] === 1000 && b[4] === '15:30'), '12월 3일은 그날 종가');
  assert.deepEqual(S.buy5.at, {from: '2026-12-04', hm: '14:59', prev: '2026-12-03'});
  assert.deepEqual(S.sell.time, {rule: 'time-v1', from: '2026-12-04', buy: '14:59', sell: '09:00', close: '15:30'});
  assert.deepEqual(S.sell.p3, {[A]: {'2026-12-04': 1005}}); assert.deepEqual(S.sell.op, {[A]: {'2026-12-04': 990}, [Bc]: {'2026-12-04': 1990}});
  assert.equal(S.tradeTo, undefined, '판 날까지만 값이 있으면 판 날까지');
});

test('siteSettle — 판 날 뒤 장 중 그날: 9시 시초가를 받으면 그날 정한 날인 것은 바로 판 것으로 · 3시 바로 전 값을 받으면 그날 산 것으로(tradeTo)', () => {
  const A = '000010';
  const g = {g01: [A], g02: [A], g03: [A]};
  // 12월 1일 오후 1시 꾀(종가 1000)로 산 것 — g01 은 4일째 · 장날 12/2 · 12/3 · 12/4(판 날) · 12/7(장 중 · 9시 시초가만)
  // 12월 7일에 사는 것 = 장날 둘 앞(12월 3일)에 찾은 예비 후보(주문 1207-0328 — 12월 3일에는 그날 꾀 셋 이상으로도 삼 · 그날 종가 1020)
  const book = {...emptySettle(), noon: {'2026-12-01': NOON(g), '2026-12-03': NOON(g)}, px: {[A]: {'2026-12-01': 1000, '2026-12-02': 1010, '2026-12-03': 1020, '2026-12-04': 1030}},
    op: {[A]: {'2026-12-07': 1040}}, co: {}};
  const S0 = siteSettle(book, {}, '2026-12-04', {days: {}}, '2026-11-12');
  assert.equal(S0.tradeTo, '2026-12-07');
  const i1 = S0.buys.findIndex(b => b[0] === '2026-12-01' && b[1] === g01);
  assert.deepEqual(S0.sell.s[i1], ['d', '2026-12-07', 1040, 4, '09:00'], '12월 7일 아침 9시 시초가에 판 것으로 바로');
  assert.equal(S0.buys.filter(b => b[0] === '2026-12-07').length, 0, '3시 바로 전 값 전 — 아직 안 삼');
  assert.ok(Object.values(S0.miss).every(n => n === 0), '아직 안 산 것은 못 센 수에 넣지 않음(오후 1시 ~ 3시 사이 「값이 없어 못 센 것」 0)');
  assert.equal(S0.sell.tt.days.at(-1), '2026-12-07'); assert.equal(S0.now[A][1], '2026-12-04', '「지금」은 종가 그대로');
  assert.equal(S0.sell.to, '2026-12-07', '셈이 닿은 마지막 장날(팔 차례 「다음 장날」의 바탕)'); assert.equal(siteSettle(book, {}, '2026-12-03', {days: {}}, '2026-11-12').sell.to, '2026-12-07');
  // 3시 바로 전 값이 오면 그날 산 것
  const S1 = siteSettle({...book, p3: {[A]: {'2026-12-07': 1050}}}, {}, '2026-12-04', {days: {}}, '2026-11-12');
  const t = S1.buys.filter(b => b[0] === '2026-12-07');
  assert.ok(t.length === 3 && t.every(b => b[3] === 1050 && b[4] === '14:59'), '12월 3일에 찾은 회사(꾀 셋)를 12월 7일 3시 바로 전 값으로');
  assert.deepEqual(S1.pre.lists.map(x => [x.pick, x.buy, x.at, x.n, x.k]), [['2026-12-03', '2026-12-07', 'day', 1, 1]], '예비 후보 줄 — 12월 3일 → 12월 7일');
  const it = S1.buys.indexOf(t[0]); assert.deepEqual(S1.sell.s[it], ['h', '2026-12-07', 1050, 0], '산 날 종가 전 — 산 값으로 들고 있음');
});

test('tradeDays — 장부 값 날 ∪ 9시 시초가 날 ∪ 3시 바로 전 날 ∪ 하루 몫 날', () => {
  assert.deepEqual(tradeDays({px: {A: {'2026-12-03': 1}}, op: {A: {'2026-12-04': 1}}, p3: {B: {'2026-12-07': 1}}, mk: {'2026-12-02': 1}}, '2026-12-07', '2026-11-12'), ['2026-12-02', '2026-12-03', '2026-12-04', '2026-12-07']);
});

test('stepSettle — 사고팔기 때 값을 장부 op · p3 에 적음(12월 4일부터 · 값을 적는 회사만 · 한 번 적은 값은 고치지 않음 · 꼴이 틀린 줄은 버림 · 값이 없으면 칸을 만들지 않음)', () => {
  const B0 = '2026-12-04', A = '000010', Z = '000099';
  const board = {asOf: B0, companies: [{code: A, name: '가회사', date: B0, close: 1000}]};
  const s36 = {rule: 's36-v2', asOf: {board: B0, data: B0}, lists: {g01: [{code: A}]}};
  const base = {su: {asOf: {board: '2026-11-06'}, lists: {}}, board, stored: {}, sbook: {days: []}, days: {days: {}}, s36, start: '2026-11-12'};
  const r0 = stepSettle(null, base);
  assert.equal(r0.book.op, undefined); assert.equal(r0.book.p3, undefined);
  const bars = {'2026-12-03': {o: {[A]: 1}, t: {[A]: 1}}, [B0]: {o: {[A]: 990, [Z]: 5}, t: {[A]: 1005}}};
  const r1 = stepSettle(r0.book, {...base, bars});
  assert.deepEqual(r1.book.op, {[A]: {[B0]: 990}}, '12월 3일 · 장부에 없는 회사(Z)는 안 적음');
  assert.deepEqual(r1.book.p3, {[A]: {[B0]: 1005}});
  const r2 = stepSettle(r1.book, {...base, bars: {[B0]: {o: {[A]: 1111}, t: {[A]: 2222}}}});
  assert.deepEqual([r2.book.op[A][B0], r2.book.p3[A][B0]], [990, 1005], '한 번 적은 값은 그대로');
  const r3 = stepSettle({...r1.book, op: {[A]: {[B0]: 990, bad: 1, '2026-12-07': -5}, X: {[B0]: 1}}}, base);
  assert.deepEqual(r3.book.op, {[A]: {[B0]: 990}}, '꼴이 틀린 줄은 버리고 장부는 그대로');
  assert.ok(Object.keys(r3.book.s36).length, '장부 전체를 새로 쓰지 않음');
});

test('storedBars — 12월 4일부터 · 이름 날 = 자료 날 · 꼴이 맞는 파일만', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'su-bars-'));
  const put = (d, j) => fs.writeFileSync(path.join(dir, d + '.json'), JSON.stringify(j));
  put('2026-12-04', {schema: BARS_SCHEMA, day: '2026-12-04', o: {'000010': [990, '09:00']}, t: {'000010': [1005, '14:59']}});
  put('2026-12-07', {schema: BARS_SCHEMA, day: '2026-12-08', o: {}, t: {}});
  put('2026-12-03', {schema: BARS_SCHEMA, day: '2026-12-03', o: {'000010': [1, '09:00']}, t: {}});
  put('2026-12-08', {schema: BARS_SCHEMA, day: '2026-12-08', o: {'000010': [0, '09:00']}, t: {}});
  assert.deepEqual(storedBars(dir), {'2026-12-04': {o: {'000010': 990}, t: {'000010': 1005}}});
  assert.deepEqual(storedBars(path.join(dir, 'none')), {});
});

test('applyLive — 그날이 이미 장날 끝이면 한 점 더 붙이지 않고 끝 점을 그때 값으로 · 팔 차례 표시는 그대로 · 그날 산 것도 그때 값', () => {
  const A = '000010';
  const site = {qty: 10, kinds: [...KINDS], now: {[A]: [1000, '2026-12-04']}, buys: [['2026-12-01', g01, A, 900, '15:30'], ['2026-12-07', g02, A, 1050, '14:59']],
    sell: {s: [['h', '2026-12-04', 1000, 3, null, 'c'], ['h', '2026-12-07', 1050, 0]], px: {d: ['2026-12-04', '2026-12-07'], c: {[A]: [1000, null]}},
      tt: {days: ['2026-12-04', '2026-12-07'], c: [9000, 19500], v: [10000, 20500]}, tk: {k: [...S36], c: S36.map(() => [null, null]), v: S36.map(() => [null, null])}}};
  const n = applyLive(site, {day: '2026-12-07', hm: '15:01', p: {[A]: 1100}});
  assert.equal(n, 1);
  assert.deepEqual(site.sell.s[0], ['h', '2026-12-07', 1100, 3, null, 'c']);
  assert.deepEqual(site.sell.s[1], ['h', '2026-12-07', 1100, 0]);
  assert.deepEqual(site.sell.px, {d: ['2026-12-04', '2026-12-07'], c: {[A]: [1000, 1100]}});
  assert.deepEqual(site.sell.tt, {days: ['2026-12-04', '2026-12-07'], c: [9000, 19500], v: [10000, 22000]});
  // 그날이 끝 점이 아니면 예전처럼 한 점 더
  const s2 = {qty: 10, kinds: [...KINDS], now: {[A]: [1000, '2026-12-04']}, buys: [['2026-12-01', g01, A, 900, '15:30']], sell: {s: [['h', '2026-12-04', 1000, 3]], px: {d: ['2026-12-04'], c: {[A]: [1000]}}, tt: {days: ['2026-12-04'], c: [9000], v: [10000]}}};
  applyLive(s2, {day: '2026-12-07', hm: '10:01', p: {[A]: 1100}});
  assert.deepEqual(s2.sell.tt, {days: ['2026-12-04', '2026-12-07'], c: [9000, 9000], v: [10000, 11000]}); assert.deepEqual(s2.sell.px.c[A], [1000, 1100]);
});

test('분봉 읽기 — 그날 봉만 · 9시 시초가 = 첫 봉 시가 · 3시 바로 전 = 14:59 봉까지 마지막 값 · 거래량 0 · 이상한 값은 뺌', () => {
  const R = (t, o, c, v = 10) => ({localDateTime: '20261204' + t, currentPrice: c, openPrice: o, highPrice: c, lowPrice: o, accumulatedTradingVolume: v});
  const txt = JSON.stringify([R('090100', 101, 102), R('090000', 100, 101, 5000), R('145800', 110, 111), R('145900', 111, 112), R('150000', 112, 113), {localDateTime: '20261203145900', currentPrice: 1}]);
  assert.deepEqual(openOf(txt, '2026-12-04'), {p: 100, t: '09:00'});
  assert.deepEqual(pre3Of(txt, '2026-12-04'), {p: 112, t: '14:59'}, '15:00 봉은 3시 뒤');
  assert.deepEqual(pre3Of(JSON.stringify([R('144100', 120, 121), R('145900', 1, 0)]), '2026-12-04'), {p: 121, t: '14:41'}, '14:59 봉 값이 이상하면 그 앞 봉');
  assert.deepEqual(openOf(JSON.stringify([R('100000', 130, 131)]), '2026-12-04'), {p: 130, t: '10:00'}, '늦게 연 날은 연 때 봉');
  assert.equal(openOf(JSON.stringify([R('090000', 100, 101, 0)]), '2026-12-04'), null, '거래량 0');
  assert.equal(openOf('[]', '2026-12-04'), null); assert.equal(openOf('<html>', '2026-12-04'), null); assert.equal(barsOf('{}', '2026-12-04'), null);
  assert.equal(barUrl('005930', '2026-12-04', '0900', '0910'), 'https://api.stock.naver.com/chart/domestic/item/005930/minute?startDateTime=202612040900&endDateTime=202612040910');
  assert.deepEqual(openWins().slice(0, 3), [['0900', '0910'], ['0910', '0940'], ['0940', '1010']]); assert.deepEqual(openWins().at(-1), ['1510', '1520']);
  assert.deepEqual(pre3Wins().slice(0, 3), [['1440', '1500'], ['1410', '1440'], ['1340', '1410']]); assert.deepEqual(pre3Wins().at(-1), ['0900', '0910']);
  assert.ok(okBars({schema: BARS_SCHEMA, day: '2026-12-04', o: {'005930': [1, '09:00']}, t: {}}) && !okBars({schema: BARS_SCHEMA, day: '2026-12-04', o: {'005930': [1, '9시']}, t: {}}));
});

test('받는 날 — 12월 4일부터 · 평일 · 오늘 시초가는 09:01 · 3시 바로 전은 15:01 부터', () => {
  assert.deepEqual(targetDays('2026-12-04T00:01:30Z'), [{day: '2026-12-04', o: true, t: false}]);
  assert.deepEqual(targetDays('2026-12-03T23:59:00Z'), [], '12월 4일 08:59 — 아직');
  assert.deepEqual(targetDays('2026-12-07T06:01:10Z'), [{day: '2026-12-04', o: true, t: true}, {day: '2026-12-07', o: true, t: true}], '주말은 건너뜀');
  assert.equal(targetDays('2026-12-21T01:00:00Z', {back: 9}).at(0).day, '2026-12-14');
});

test('받기 · 적기 — 아침에 적은 파일(9시 시초가만)에 오후 3시 회차가 3시 바로 전 값을 더해 적음(12월 4일 15:01 회차가 받고도 못 적은 일)', async () => {
  const root = await fsp.mkdtemp(path.join(os.tmpdir(), 'su-bars-root-'));
  await fsp.mkdir(path.join(root, 'public/data/atlas11/view'), {recursive: true});
  await fsp.writeFile(path.join(root, 'public/data/atlas11/view/board.json'), JSON.stringify({asOf: '2026-12-03', companies: [{code: '005930'}, {code: '000660'}]}));
  const bar = (d, t, o, c) => ({localDateTime: d.replaceAll('-', '') + t, currentPrice: c, openPrice: o, accumulatedTradingVolume: 9});
  const R = {
    [barUrl('005930', '2026-12-04', '0900', '1530')]: JSON.stringify([bar('2026-12-04', '090000', 100, 101)]),
    [barUrl('005930', '2026-12-04', '0900', '0910')]: JSON.stringify([bar('2026-12-04', '090000', 100, 101)]),
    [barUrl('000660', '2026-12-04', '0900', '0910')]: JSON.stringify([bar('2026-12-04', '090000', 200, 201)]),
    [barUrl('005930', '2026-12-04', '1440', '1500')]: JSON.stringify([bar('2026-12-04', '145900', 110, 111)]),
    [barUrl('000660', '2026-12-04', '1440', '1500')]: JSON.stringify([bar('2026-12-04', '145900', 210, 211)]),
  };
  const fetcher = {get: async url => (R[url] != null ? {ok: true, url, text: R[url]} : {ok: true, url, text: '[]'})};
  const F = path.join(root, 'reports/atlas11/su-now/bars/2026-12-04.json');
  const r1 = await collectBars({now: '2026-12-04T01:01:10Z', rootDir: root, fetcher}); // 10:01 회차 — 9시 시초가만
  assert.equal(r1[0].file, 'reports/atlas11/su-now/bars/2026-12-04.json');
  assert.deepEqual(JSON.parse(await fsp.readFile(F, 'utf8')).t, {});
  const r2 = await collectBars({now: '2026-12-04T06:01:10Z', rootDir: root, fetcher}); // 15:01 회차 — 3시 바로 전 값을 더함
  assert.equal(r2[0].file, 'reports/atlas11/su-now/bars/2026-12-04.json', '바뀐 것이 있으면 씀');
  const f2 = JSON.parse(await fsp.readFile(F, 'utf8'));
  assert.deepEqual(f2.o, {'000660': [200, '09:00'], '005930': [100, '09:00']}, '아침 값은 그대로');
  assert.deepEqual(f2.t, {'000660': [211, '14:59'], '005930': [111, '14:59']});
  assert.equal(f2.at, '2026-12-04T06:01:10Z');
  const r3 = await collectBars({now: '2026-12-04T07:01:10Z', rootDir: root, fetcher}); // 16:01 회차 — 더 받을 것 없음
  assert.equal(r3[0].skipped, 'FULL');
});

test('받기 · 적기 — 첫 창에 없으면 다음 창 · 한 번 적은 값은 그대로 · 못 받은 회사는 빈칸 · 쉬는 날은 파일 없음', async () => {
  const root = await fsp.mkdtemp(path.join(os.tmpdir(), 'su-bars-root-'));
  await fsp.mkdir(path.join(root, 'public/data/atlas11/view'), {recursive: true});
  await fsp.writeFile(path.join(root, 'public/data/atlas11/view/board.json'), JSON.stringify({asOf: '2026-12-03', companies: [{code: '005930'}, {code: '000660'}, {code: '035420'}]}));
  const bar = (d, t, o, c) => ({localDateTime: d.replaceAll('-', '') + t, currentPrice: c, openPrice: o, accumulatedTradingVolume: 9});
  const R = {
    [barUrl('005930', '2026-12-04', '0900', '1530')]: JSON.stringify([bar('2026-12-04', '090000', 100, 101)]),
    [barUrl('005930', '2026-12-04', '0900', '0910')]: JSON.stringify([bar('2026-12-04', '090000', 100, 101)]),
    [barUrl('005930', '2026-12-04', '1440', '1500')]: JSON.stringify([bar('2026-12-04', '145900', 110, 111), bar('2026-12-04', '150000', 111, 112)]),
    [barUrl('000660', '2026-12-04', '0900', '0910')]: '[]',
    [barUrl('000660', '2026-12-04', '0910', '0940')]: JSON.stringify([bar('2026-12-04', '091500', 200, 201)]),
  };
  let asked = 0;
  const fetcher = {get: async url => { asked++; return R[url] != null ? {ok: true, url, text: R[url]} : url.includes('/035420/') ? {ok: false, url, error: 'FETCH_FAILED'} : {ok: true, url, text: '[]'}; }};
  const r1 = await collectBars({now: '2026-12-04T06:05:00Z', rootDir: root, fetcher});
  assert.equal(r1.length, 1); assert.equal(r1[0].file, 'reports/atlas11/su-now/bars/2026-12-04.json');
  const f = JSON.parse(await fsp.readFile(path.join(root, r1[0].file), 'utf8'));
  assert.equal(f.schema, BARS_SCHEMA); assert.equal(f.day, '2026-12-04'); assert.equal(f.of, 3);
  assert.deepEqual(f.o, {'000660': [200, '09:15'], '005930': [100, '09:00']}, '첫 창이 비면 다음 창(09:15 봉)');
  assert.deepEqual(f.t, {'000660': [201, '09:15'], '005930': [111, '14:59']}, '15:00 봉은 3시 뒤 · 3시 전 마지막 거래가 아침이면 그 값(30분 창을 거꾸로) · 받지 못한 회사(035420)는 빈칸');
  // 다시 불러도 적은 값은 그대로 · 빈 회사만 다시 물음
  R[barUrl('005930', '2026-12-04', '0900', '0910')] = JSON.stringify([bar('2026-12-04', '090000', 999, 999)]);
  const r2 = await collectBars({now: '2026-12-04T06:35:00Z', rootDir: root, fetcher});
  assert.equal(JSON.parse(await fsp.readFile(path.join(root, 'reports/atlas11/su-now/bars/2026-12-04.json'), 'utf8')).o['005930'][0], 100);
  assert.ok(r2[0].asked >= 1 && r2[0].file == null, '바뀐 것이 없으면 쓰지 않음');
  // 쉬는 날 — 앞 회사들 하루 창이 모두 빈 봉 → 파일 없음
  const r3 = await collectBars({now: '2026-12-07T07:00:00Z', rootDir: root, fetcher: {get: async url => ({ok: true, url, text: '[]'})}, back: 0});
  assert.deepEqual(r3, [{day: '2026-12-07', skipped: 'CLOSED'}]);
  assert.ok(!fs.existsSync(path.join(root, 'reports/atlas11/su-now/bars/2026-12-07.json')));
  assert.ok(asked > 0);
});
