// 두 장부 · 오늘 단추 · 어린이 말 사고파는 법 — 화면 셈 한 곳(site/su/su-view-core.js · 주문 1205-2005)
import test from 'node:test';
import assert from 'node:assert/strict';
import {btnState, btnWait, btnUntil, btnNow, btnDone, btnSaved, twoRows, gapSay, upOf, upLine, soldWhy, whyCount, kidSteps, VIEW_DO, VIEW_NAME, BTN_T, TWO_W, UP_T, KID_T, hmSay, wonV} from '../../site/su/su-view-core.js';
import {BUY5} from '../../site/su/su-buy-core.js';

const api = (today, hm, open, days = {}) => ({schema: 'su-view-1', today, hm, open, window: {open: '14:00', close: '15:20', keepDays: 400}, days});

test('오늘 단추 칸 — 서버 때로 모습 다섯(열림 · 아직 · 끝남 · 쉬는 날 · 못 받음) · 그날 누른 것', () => {
  assert.deepEqual(btnState(api('2026-12-07', '14:30', true, {'2026-12-07': {v: 'down', at: 'x'}})), {state: 'open', day: '2026-12-07', chosen: 'down', open: '14:00', close: '15:20'});
  assert.equal(btnState(api('2026-12-07', '13:59', false)).state, 'wait');
  assert.deepEqual(btnState(api('2026-12-07', '15:21', false, {'2026-12-04': {v: 'up', at: 'x'}})), {state: 'done', day: '2026-12-07', chosen: null, open: '14:00', close: '15:20'});
  assert.equal(btnState(api('2026-12-05', '14:30', false)).state, 'off');
  assert.equal(btnState(api('2026-12-06', '09:00', false)).state, 'off');
  assert.equal(btnState(null).state, 'fail'); assert.equal(btnState({schema: 'x'}).state, 'fail');
  assert.equal(btnState(api('2026-12-07', '14:30', true, {'2026-12-07': {v: 'hold', at: 'x'}})).chosen, null);
  assert.equal(btnWait('14:00', '15:20'), '오늘 단추는 오후 2시에 열려요. 3시 20분까지 눌러요.');
  assert.equal(btnUntil('15:20'), '3시 20분까지 눌러요.');
  assert.equal(btnNow('up'), '지금은 「오를 것 같다」예요.'); assert.equal(btnDone('flat'), '오늘은 「옆으로 갈 것 같다」를 눌렀어요.');
  assert.equal(btnSaved('down', '15:20'), '「내릴 것 같다」로 적었어요. 3시 20분까지 바꿀 수 있어요.');
  assert.equal(hmSay('09:00'), '오전 9시'); assert.equal(hmSay('15:20'), '오후 3시 20분'); assert.equal(hmSay('x'), '');
});

test('날마다 두 장부 — 새 날 먼저 · 늘고 준 돈 · 두 장부 차이 글 · 깨진 줄은 뺌', () => {
  const D = {two: {rule: 'view-v1', from: '2026-12-07', days: ['2026-12-07', '2026-12-08', 'bad'], view: [null, 'down', 'up'], n: [3, 6, 1], c: [30000, 60300, 1], real: [30150, 61000, 1], shadow: [30150, 60500, 1]}};
  assert.deepEqual(twoRows(D), [
    {d: '2026-12-08', v: 'down', n: 6, c: 60300, real: 61000, shadow: 60500, dR: 700, dS: 200, gap: 500},
    {d: '2026-12-07', v: null, n: 3, c: 30000, real: 30150, shadow: 30150, dR: 150, dS: 150, gap: 0}]);
  assert.deepEqual(twoRows({two: {rule: 'x'}}), []); assert.deepEqual(twoRows(null), []);
  assert.equal(gapSay(500), '진짜 장부가 500원 더 많아요.'); assert.equal(gapSay(-12000), '연습 장부가 1만 2,000원 더 많아요.'); assert.equal(gapSay(0.3), '두 장부가 같아요.');
});

test('더 사기 묶음 — 회사마다 들고 있는 묶음(주 수 · 산 돈 · 가장 높았던 값 · 팔 값) · 판 묶음 · 내릴 때 팔 차례', () => {
  const D = {co: {'000010': ['가나', null], '000030': ['다라', null]}, up: {rule: 'view-v1', drop: 5,
    rows: [['2026-12-07', '000030', 5000, '14:59', 10, [0]], ['2026-12-07', '000010', 1000, '14:59', 10, [0]], ['2026-12-08', '000010', 1050, '14:59', 5, [1]], ['2026-12-09', '000030', 5100, '14:59', 5, [2]]],
    s: [['t', '2026-12-08', 4700, 1, '13:00'], ['h', '2026-12-09', 1045, 2, '15:30'], ['h', '2026-12-09', 1045, 1, '15:30'], ['h', '2026-12-09', 5120, 0, null, 'v']], pk: {'000010': 1060, '000030': 5120}}};
  const U = upOf(D);
  assert.equal(U.n, 4); assert.equal(U.drop, 5);
  assert.deepEqual(U.open.map(o => [o.code, o.name, o.q, o.cost, o.val, o.peak, o.line, o.due, o.rows.map(r => r.d + ':' + r.q)]), [
    ['000030', '다라', 5, 25500, 25600, 5120, 4864, 'v', ['2026-12-09:5']],
    ['000010', '가나', 15, 15250, 15675, 1060, 1007, null, ['2026-12-07:10', '2026-12-08:5']]]);
  assert.deepEqual(U.sold.map(o => [o.code, o.q, o.cost, o.val, o.d1, o.how]), [['000030', 10, 50000, 47000, '2026-12-08', 't']]);
  assert.equal(upLine(1007), '값이 1,007원이거나 더 낮아지면 모두 팔아요.');
  // 1060 의 95원 = 1007 — 1007 × 100 ≤ 1060 × 95 이면 팖 · 1008 은 안 팖(셈틀 see 와 같음)
  assert.ok(1007 * 100 <= 1060 * 95 && !(1008 * 100 <= 1060 * 95));
  assert.equal(upOf({}), null);
});

test('판 까닭 한 곳 — 정한 날 · 88원 줄 · 내릴 것 같다 · 높은 값에서 · 셈', () => {
  assert.equal(soldWhy('d', 4), '정한 날(4일째)에 팔았어요'); assert.equal(soldWhy('c', 4), '88원 줄 밑으로 내려 팔았어요');
  assert.equal(soldWhy('v', 4), '「내릴 것 같다」를 눌러 다음 장날 팔았어요'); assert.equal(soldWhy('t', 4), '가장 높았던 값에서 내려와 팔았어요');
  assert.deepEqual(whyCount([{how: 'd'}, {how: 'c'}, {how: 'v'}, {how: 'v'}, {how: 'd'}, {how: 't'}]), {d: 2, c: 1, v: 2, t: 1, o: 0}, 't = 새 파는 법 ②(주문 1207-2144 · 오른 뒤 5프로)');
  assert.equal(soldWhy('o', 4), '사장님 말씀으로 모두 팔았어요'); assert.deepEqual(whyCount([{how: 'o'}, {how: 'o'}, {how: 'd'}]), {d: 1, c: 0, v: 0, t: 0, o: 2}, 'o = 사장님 모두 팔기(주문 1209-1355)');
});

const sents = t => String(t ?? '').replace(/\s+/g, ' ').split(/(?<=[.?!])\s+/).map(s => s.trim()).filter(s => /[가-힣]/.test(s));
const ns = s => s.replace(/\s/g, '').length;
const HARD = /종가|업종|종목|수익률|정산|격언|평균|시가총액|거래량|변동성|반등|급등|급락|순매수|순매도|투자|확신|위태|매수|매도|추천|%/;
test('어린이 말 — 걸음 다섯 · 그림 이름 · 단추 셋 · 한 문장 30자 안(띄어쓰기 빼고) · 어려운 낱말 0 · 사는 법 자료대로', () => {
  const K = kidSteps(BUY5, 10);
  assert.deepEqual(K.map(x => x.ic), ['pick', 'buy', 'btn', 'sell', 'two']);
  assert.deepEqual(K[2].B.map(b => b.t), ['오를 것 같다', '옆으로 갈 것 같다', '내릴 것 같다']);
  assert.equal(K[0].L[0], '장날 오후 2시에 꾀가 회사를 골라요.'); assert.equal(K[0].L[1], '꾀 셋 이상이 함께 고른 회사를 사요.'); assert.equal(K[1].L[1], '꾀마다 10주씩 사요.');
  const all = [...K.flatMap(x => [x.t, ...x.L, ...(x.B ?? []).flatMap(b => [b.t, ...b.L])]), ...Object.values(VIEW_DO).flat(), ...Object.values(VIEW_NAME),
    ...Object.values(BTN_T), ...Object.values(TWO_W), ...Object.values(UP_T), ...Object.values(KID_T), btnWait('14:00', '15:20'), btnSaved('flat', '15:20'), gapSay(-1e8 - 1), upLine(1234567)];
  const bad = [];
  for (const t of all) for (const s of sents(t)) { if (ns(s) > 30) bad.push(ns(s) + '자: ' + s); if (HARD.test(s)) bad.push('어려운 말: ' + s); }
  assert.deepEqual(bad, []);
  assert.equal(wonV(1234567), '123만 4,567원');
});
