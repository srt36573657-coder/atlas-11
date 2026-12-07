// 오후 단추 셋(주문 1205-2005 · 사장님 2026-12-05(서울) 20:05 「내가 오후 3시에 매수 버튼을 클릭하개 만들어 요즘 상승할곳이냐 횡보할것이냐 하락 것이냐를 …」 · 20:09 「응」)
//   오를 것 같다 = 꾀마다 10주 대신 더 사기(회사마다 10주 → 다른 날 또 고르고 값이 오르면 5주 더 · 가장 높았던 값에서 100원당 5원 내려오면 모두 팖)
//   옆으로 갈 것 같다 · 안 누름 = 지금처럼 · 내릴 것 같다 = 그날 전에 산 것 가운데 산 꾀 다섯 이하인 회사는 다음 장날 9시 시초가에 팖(그날 산 것은 그대로)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {siteSettle, shadowOf, twoOf, readViews, viewPass, emptySettle, KINDS, VIEW, BUY_HM, SELL_HM, CLOSE_HM} from '../../scripts/atlas11/next/su21_settle.mjs';

const K = n => Array.from({length: n}, (_, i) => 'g' + String(i + 1).padStart(2, '0'));
const ki = k => KINDS.indexOf(k);
const A = '000010', C = '000030';
const NOON = g => ({hm: '14:01', at: null, g});
const pick = (codes6, codes3) => Object.fromEntries(K(6).map((k, j) => [k, [...codes6, ...(j < 3 ? codes3 : [])]]));
const run = (book, V, H = {}, asOf = '2026-12-11', ticks = {}) => siteSettle(book, {}, asOf, {days: {}}, '2026-11-12', {view: V, hours: H, ticks, kan: {ticks: {}, nine: {}}, gy: {sig: () => 0.02}}); // ticks = 새 파는 법 한 시간 값(주문 1207-2144 · 12월 8일부터) · kan · gy = 견줌 · 연습 장부 1등 법(주문 1208-0557)

test('바탕 — 12월 7일부터 · 단추 셋 · 다섯 · 10주 · 5주 · 100원당 5원 · 단추 파일 읽기', () => {
  assert.deepEqual({rule: VIEW.rule, from: VIEW.from, views: [...VIEW.views], down: VIEW.down, first: VIEW.first, add: VIEW.add, drop: VIEW.drop}, {rule: 'view-v1', from: '2026-12-07', views: ['up', 'flat', 'down'], down: 5, first: 10, add: 5, drop: 5});
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'view-')), f = path.join(dir, 'view.json');
  fs.writeFileSync(f, JSON.stringify({schema: 'su-view-1', days: {'2026-12-04': {v: 'up', at: 'x'}, '2026-12-07': {v: 'up', at: 'x'}, '2026-12-08': {v: 'hold', at: 'x'}, '2026-12-09': {v: 'down', at: 'x'}}}));
  assert.deepEqual(readViews(f), {'2026-12-07': 'up', '2026-12-09': 'down'});
  assert.deepEqual(readViews(path.join(dir, 'none.json')), {});
  fs.rmSync(dir, {recursive: true});
});

test('오를 것 같다 — 꾀마다 10주 대신 회사마다 10주 · 다른 날 또 고르고 값이 오르면 5주 더 · 안 오르면 안 삼 · 가장 높았던 값에서 5원 내려오면 모두 팖', () => {
  const book = {...emptySettle(), co: {},
    noon: {'2026-12-07': NOON(pick([C], [A])), '2026-12-08': NOON(pick([], [A])), '2026-12-09': NOON(pick([], [A]))},
    p3: {[A]: {'2026-12-07': 1000, '2026-12-08': 1050, '2026-12-09': 1040}, [C]: {'2026-12-07': 5000}},
    px: {[A]: {'2026-12-07': 1010, '2026-12-08': 1060, '2026-12-09': 1045, '2026-12-10': 990}, [C]: {'2026-12-07': 5010, '2026-12-08': 5020, '2026-12-09': 5030, '2026-12-10': 5040}},
    op: {[A]: {'2026-12-08': 1012, '2026-12-09': 1055, '2026-12-10': 1000}, [C]: {'2026-12-08': 5011, '2026-12-09': 5021, '2026-12-10': 5031}}};
  const S = run(book, {'2026-12-07': 'up', '2026-12-08': 'up', '2026-12-09': 'up'}, {}, '2026-12-10');
  assert.equal(S.buys.filter(b => b[0] >= '2026-12-07').length, 0, '오를 날은 꾀 장부에 안 삼');
  assert.deepEqual(S.up.rows, [
    ['2026-12-07', C, 5000, BUY_HM, 10, K(6).map(ki)], ['2026-12-07', A, 1000, BUY_HM, 10, K(3).map(ki)],
    ['2026-12-08', A, 1050, BUY_HM, 5, K(3).map(ki)]], 'C 는 꾀 여섯이 골라도 10주 · A 는 12월 8일 1050 > 1000 이라 5주 더 · 12월 9일 1040 < 1050 이라 안 삼');
  // A — 가장 높았던 값 1060(12월 8일 종가) · 12월 10일 9시 1000 = 100원당 5.7원 내려옴 → 모두 팖
  assert.deepEqual(S.up.s[1], ['t', '2026-12-10', 1000, 3, SELL_HM]);
  assert.deepEqual(S.up.s[2], ['t', '2026-12-10', 1000, 2, SELL_HM]);
  assert.deepEqual(S.up.s[0], ['h', '2026-12-10', 5040, 3, '15:30'], 'C 는 들고 있음(가장 늦은 때 값)');
  assert.deepEqual(S.up.pk, {[C]: 5040}, '들고 있는 묶음마다 가장 높았던 값(판 묶음은 없음)');
  assert.equal(S.up.drop, 5);
  assert.deepEqual(S.view.days, {'2026-12-07': 'up', '2026-12-08': 'up', '2026-12-09': 'up'});
  assert.ok(S.now[A] && S.now[C], '더 사기 회사도 「지금」');
  assert.ok(S.sell.px.c[A] && S.sell.p3[A] && S.sell.op[A], '더 사기 회사 값 줄 · 시초가 · 3시 바로 전 값도 화면 · 검사가 맞대게');
});

test('오를 것 같다 — 한 시간 값으로도 봄 · 바로 그때 판 회사만 그때 다시 사지 않음(13시에 판 회사는 그날 2시 59분에 새 묶음 · 분석 셈틀과 같음)', () => {
  const book = {...emptySettle(), co: {}, noon: {'2026-12-07': NOON(pick([], [A])), '2026-12-08': NOON(pick([], [A])), '2026-12-09': NOON(pick([], [A]))},
    p3: {[A]: {'2026-12-07': 1000, '2026-12-08': 940, '2026-12-09': 960}}, px: {[A]: {'2026-12-07': 1000, '2026-12-08': 950, '2026-12-09': 970}}, op: {[A]: {'2026-12-08': 1001, '2026-12-09': 955}}};
  const V = {'2026-12-07': 'up', '2026-12-08': 'up', '2026-12-09': 'up'};
  // 새 파는 법(주문 1207-2144 · 12월 8일부터 한 시간마다 받은 값 = ticks) — 12월 8일 11시 1분 1100(가장 높은 값) → 13시 1분 1040 = 오른 뒤 5.5프로 내려옴 → 그때 모두 팖 · 그날 2시 59분 940 에 새 묶음 10주 · 12월 9일 960 > 940 이라 5주 더
  const S = run(book, V, {}, '2026-12-09', {'2026-12-08': [['11:01', {[A]: 1100}], ['13:01', {[A]: 1040}]]});
  assert.deepEqual(S.up.rows.map(r => [r[0], r[2], r[4]]), [['2026-12-07', 1000, 10], ['2026-12-08', 940, 10], ['2026-12-09', 960, 5]]);
  assert.deepEqual(S.up.s, [['t', '2026-12-08', 1040, 1, '13:01'], ['h', '2026-12-09', 970, 1, CLOSE_HM], ['h', '2026-12-09', 970, 0, CLOSE_HM]]);
  // 한 시간 값이 없으면 — 새 파는 법은 2시 59분 값을 보지 않음 · 12월 8일 장 끝 950 = 오른 뒤 가장 높았던 값 1001(9시) 에서 5프로 아래(950.95 보다 낮음) → 그때 팖 · 2시 59분 940 은 앞에 산 1000 보다 낮아 더 사지 않음 → 12월 9일 새 묶음 10주
  const S2 = run(book, V, {}, '2026-12-09');
  assert.deepEqual(S2.up.rows.map(r => [r[0], r[2], r[4]]), [['2026-12-07', 1000, 10], ['2026-12-09', 960, 10]]);
  assert.deepEqual(S2.up.s[0], ['t', '2026-12-08', 950, 1, CLOSE_HM]);
  // 옛 한 시간 값(storedHours)은 새 파는 법 날에 쓰지 않음
  const S3 = run(book, V, {'2026-12-08': {11: {[A]: 1100}, 13: {[A]: 1040}}}, '2026-12-09');
  assert.deepEqual(S3.up.s[0], S2.up.s[0]);
});

test('내릴 때 팔 차례인 묶음 — 9시 시초가가 없는 날은 기다림 · 그 사이 오를 날 또 골라도 더 사지 않음', () => {
  const book = {...emptySettle(), co: {}, noon: {'2026-12-07': NOON(pick([], [A])), '2026-12-09': NOON(pick([], [A]))},
    p3: {[A]: {'2026-12-07': 1000, '2026-12-09': 1100}}, px: {[A]: {'2026-12-07': 1000, '2026-12-08': 1010, '2026-12-09': 1100, '2026-12-10': 1120}}, op: {[A]: {'2026-12-08': 1005, '2026-12-10': 1110}}};
  const S = run(book, {'2026-12-07': 'up', '2026-12-08': 'down', '2026-12-09': 'up'}, {}, '2026-12-10');
  assert.deepEqual(S.up.rows.map(r => [r[0], r[4]]), [['2026-12-07', 10]]);
  assert.deepEqual(S.up.s, [['v', '2026-12-10', 1110, 3, SELL_HM]]);
});

test('내릴 것 같다 — 그날 전에 산 것 가운데 산 꾀 다섯 이하인 회사는 다음 장날 9시 시초가 · 여섯 이상은 그대로 · 그날 산 것은 그대로 · 시초가가 아직 없으면 팔 차례', () => {
  const book = {...emptySettle(), co: {}, noon: {'2026-12-07': NOON(pick([C], [A])), '2026-12-08': NOON(pick([], [A]))},
    p3: {[A]: {'2026-12-07': 1000, '2026-12-08': 1010}, [C]: {'2026-12-07': 5000}},
    px: {[A]: {'2026-12-07': 1005, '2026-12-08': 1012, '2026-12-09': 1020}, [C]: {'2026-12-07': 5010, '2026-12-08': 5020, '2026-12-09': 5030}},
    op: {[A]: {'2026-12-08': 1006, '2026-12-09': 1015}, [C]: {'2026-12-08': 5011, '2026-12-09': 5021}}};
  const S = run(book, {'2026-12-08': 'down'}, {}, '2026-12-09');
  const lots = (d, code) => S.buys.map((b, i) => [b, S.sell.s[i]]).filter(([b]) => b[0] === d && b[2] === code);
  assert.equal(lots('2026-12-07', A).length, 3); assert.equal(lots('2026-12-07', C).length, 6);
  assert.ok(lots('2026-12-07', A).every(([, x]) => JSON.stringify(x) === JSON.stringify(['v', '2026-12-09', 1015, 2, SELL_HM])), 'A 산 꾀 셋 → 12월 9일 9시 시초가');
  assert.ok(lots('2026-12-07', C).every(([, x]) => x[0] === 'h'), 'C 산 꾀 여섯 → 그대로');
  assert.ok(lots('2026-12-08', A).length === 3 && lots('2026-12-08', A).every(([, x]) => x[0] === 'h'), '그날(12월 8일) 산 것은 그대로');
  const S2 = run({...book, op: {[A]: {'2026-12-08': 1006}, [C]: {'2026-12-08': 5011}}, px: {[A]: {'2026-12-07': 1005, '2026-12-08': 1012}, [C]: {'2026-12-07': 5010, '2026-12-08': 5020}}}, {'2026-12-08': 'down'}, {}, '2026-12-08');
  const x2 = S2.sell.s[S2.buys.findIndex(b => b[0] === '2026-12-07' && b[2] === A)];
  assert.deepEqual(x2, ['h', '2026-12-08', 1012, 1, null, 'v'], '다음 장날 시초가가 아직 없음 — 9시에 팔 차례');
});

test('내릴 것 같다 — 원래 파는 때가 같은 9시면 그대로(정한 날) · 더 늦으면 앞당김', () => {
  const g = {g01: [A], g02: [A], g05: [A]}, ds = ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11'];
  const px = Object.fromEntries(ds.map((d, j) => [d, 1000 + j * 10])), op = Object.fromEntries(ds.slice(1).map((d, j) => [d, 1011 + j * 10]));
  const book = {...emptySettle(), co: {}, noon: {'2026-12-07': NOON(g)}, p3: {[A]: {'2026-12-07': 1000}}, px: {[A]: px}, op: {[A]: op}};
  const S = run(book, {'2026-12-09': 'down'}, {}, '2026-12-11');
  const byK = Object.fromEntries(S.buys.map((b, i) => [KINDS[b[1]], S.sell.s[i]]));
  assert.deepEqual(byK.g05, ['d', '2026-12-10', 1031, 3, SELL_HM], 'g05 정한 날(3일째) = 12월 10일 9시 — 같은 때라 그대로');
  assert.deepEqual(byK.g01, ['v', '2026-12-10', 1031, 3, SELL_HM], 'g01 정한 날 12월 11일 → 12월 10일 9시로 앞당김');
  assert.deepEqual(byK.g02, ['v', '2026-12-10', 1031, 3, SELL_HM]);
  const T = run(book, {}, {}, '2026-12-11');
  assert.deepEqual(T.sell.s.map(x => x[0]), ['d', 'h', 'd'], '단추를 안 누르면 지금처럼');
});

test('내릴 것 같다 — 더 사기 묶음도 산 꾀 수에 듦(그 묶음을 산 날 고른 꾀) · 다섯 이하면 다음 장날 9시 시초가에 모두 팖', () => {
  const book = {...emptySettle(), co: {}, noon: {'2026-12-07': NOON(pick([], [A]))},
    p3: {[A]: {'2026-12-07': 1000}}, px: {[A]: {'2026-12-07': 1000, '2026-12-08': 1010, '2026-12-09': 1020}}, op: {[A]: {'2026-12-08': 1002, '2026-12-09': 1012}}};
  const S = run(book, {'2026-12-07': 'up', '2026-12-08': 'down'}, {}, '2026-12-09');
  assert.deepEqual(S.up.rows.map(r => [r[0], r[1], r[4]]), [['2026-12-07', A, 10]]);
  assert.deepEqual(S.up.s[0], ['v', '2026-12-09', 1012, 2, SELL_HM]);
});

test('연습 장부 · 날마다 두 장부 — 더 사기 묶음은 두 장부에 같은 값 · 내릴 때 판 것은 진짜 장부만 · 산 돈은 같음', () => {
  const book = {...emptySettle(), co: {}, noon: {'2026-12-07': NOON(pick([C], [A])), '2026-12-08': NOON(pick([], [A]))},
    p3: {[A]: {'2026-12-07': 1000, '2026-12-08': 1010}, [C]: {'2026-12-07': 5000}},
    px: {[A]: {'2026-12-07': 1005, '2026-12-08': 1012, '2026-12-09': 1100}, [C]: {'2026-12-07': 5010, '2026-12-08': 5020, '2026-12-09': 5030}},
    op: {[A]: {'2026-12-08': 1006, '2026-12-09': 1015}, [C]: {'2026-12-08': 5011, '2026-12-09': 5021}}};
  const V = {'2026-12-08': 'down'}, S = run(book, V, {}, '2026-12-09');
  S.shadow = shadowOf(book, S, {}, '2026-12-09');
  const T = twoOf(book, S, '2026-12-09');
  assert.deepEqual(T.days, ['2026-12-07', '2026-12-08', '2026-12-09']);
  assert.deepEqual(T.view, [null, 'down', null]);
  assert.deepEqual(T.c, [3 * 10000 + 6 * 50000, 3 * 10000 + 6 * 50000 + 3 * 10100, 3 * 10000 + 6 * 50000 + 3 * 10100]);
  // 12월 9일 — 진짜: A(12/7) 셋은 9시 1015 에 팖 · A(12/8) 셋은 종가 1100 · C 여섯은 종가 5030 / 연습(1등 법): A 여섯 모두 종가 1100(산 값 아래로 안 내려감)
  assert.equal(T.real[2], 3 * 10150 + 3 * 11000 + 6 * 50300);
  assert.equal(T.shadow[2], 6 * 11000 + 6 * 50300);
  const up = run({...book, noon: {'2026-12-07': NOON(pick([], [A]))}}, {'2026-12-07': 'up'}, {}, '2026-12-09');
  up.shadow = shadowOf(book, up, {}, '2026-12-09');
  assert.deepEqual(up.shadow.sum.real, up.shadow.sum.shadow, '더 사기만 있으면 두 장부가 같음');
  assert.equal(up.shadow.sum.n, 1);
  const T2 = twoOf(book, up, '2026-12-09');
  assert.deepEqual(T2.real, T2.shadow); assert.deepEqual(T2.c, [10000, 10000, 10000]);
});

test('viewPass 를 따로 불러도 같음 — 단추가 없으면 판 셈을 바꾸지 않고 묶음도 없음', () => {
  const s = [['h', '2026-12-08', 1000, 1]], buys = [['2026-12-07', ki('g01'), A, 1000, BUY_HM]];
  const r = viewPass({px: {}, op: {}, p3: {}}, buys, s, ['2026-12-07', '2026-12-08'], {view: {}, hours: {}, upC: {}});
  assert.deepEqual(r, {rows: [], s: [], pk: {}}); assert.deepEqual(s, [['h', '2026-12-08', 1000, 1]]);
});

test('날마다 두 장부 — 장 중 그날(지금 시장 값)이면 들고 있는 것은 두 장부 모두 그때 값', async () => {
  const {applyLive, liveOf} = await import('../../scripts/atlas11/next/su21_settle.mjs');
  const book = {...emptySettle(), co: {}, noon: {'2026-12-07': NOON(pick([], [A]))}, p3: {[A]: {'2026-12-07': 1000}}, px: {[A]: {'2026-12-07': 1005}}, op: {[A]: {'2026-12-08': 1006}}};
  const S = run(book, {}, {}, '2026-12-07');
  const live = liveOf({day: '2026-12-08', hm: '11:05', prices: {day: '2026-12-08', p: {[A]: 1100}}}, '2026-12-07');
  assert.ok(applyLive(S, live) > 0); S.live = {day: live.day, hm: live.hm, n: 1};
  S.shadow = shadowOf(book, S, {}, S.tradeTo ?? '2026-12-07');
  const T = twoOf(book, S, S.tradeTo ?? '2026-12-07');
  assert.equal(T.days.at(-1), '2026-12-08');
  assert.equal(T.real.at(-1), 3 * 11000); assert.equal(T.shadow.at(-1), 3 * 11000, '연습 장부 들고 있는 것도 그때 값');
});
