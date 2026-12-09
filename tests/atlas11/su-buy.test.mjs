// 꾀가 사는 법 글 한 곳(주문 1202-2048 · 사장님 2026-12-02(서울) 20:48 「어 맞춰」 — 물음 「다음으로, 꾀 사는 법 글 네 곳을 하나로 맞출까요?」의 답)
//   su-buy-core.js buyRule(정산 자료 buy5) 한 벌을 네 곳(꾀 탭 셈 풀이 · 꾀 쪽 첫 글 · 돈 셈 머리 · 돈 셈 1. 사요)이 같이 씀 · 법은 그대로 · 글이 나오는 곳만 한 곳
//   영어 짝 = su-en.js 「꾀가 사는 법」 규칙 넷(같은 꼴) · 화면 검사 check_su 63(네 곳 같음 · 글이 말한 법 = 장부가 산 것 · 영어판)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {BUY5, ruleOf, qtyOf, oneDay, buyLines, buyRule} from '../../site/su/su-buy-core.js';
import {BUY5_FROM, BUY5_NEED, BUY5_ON, BUY3_FROM, BUY3_NEED, TIME_FROM, BUY_HM, PICK_FROM, PICK_HM} from '../../scripts/atlas11/next/su21_settle.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const src = f => fs.readFileSync(path.join(root, f), 'utf8');
const NOW = '오후 2시 값을 보고 꾀 셋 이상이 함께 고른 회사를 사요. 그날 오후 3시 바로 전 값으로 꾀마다 10주씩 사요. 12월 1일부터예요. 11월 30일 하루는 꾀 다섯 이상이었어요. 오후 3시 바로 전 값은 12월 4일부터예요. 12월 3일까지는 그날 마지막 값으로 샀어요. 오후 2시에 고르는 것은 12월 7일부터예요. 12월 4일까지는 오후 1시에 골랐어요. 그 전에는 장이 끝난 뒤 꾀가 고른 회사를 모두 샀어요. 그때도 그날 마지막 값으로 샀어요.'; // 사는 때(주문 1204-0557) · 고르는 때(주문 1205-0808)
const NOW1 = '오후 1시 값을 보고 꾀 셋 이상이 함께 고른 회사를 사요. 그날 오후 3시 바로 전 값으로 꾀마다 10주씩 사요. 12월 1일부터예요. 11월 30일 하루는 꾀 다섯 이상이었어요. 오후 3시 바로 전 값은 12월 4일부터예요. 12월 3일까지는 그날 마지막 값으로 샀어요. 그 전에는 장이 끝난 뒤 꾀가 고른 회사를 모두 샀어요. 그때도 그날 마지막 값으로 샀어요.'; // 고르는 때가 없는 옛 자료

test('법 한 벌 — 장부 엔진(su21_settle.mjs) 법과 같음 · 지금 글은 옛 돈 셈 「사요」 칸 글 그대로(법은 그대로 · 글이 나오는 곳만 한 곳)', () => {
  assert.deepEqual({...BUY5, next: {...BUY5.next}, at: {...BUY5.at}, pick: {...BUY5.pick}}, {from: BUY5_FROM, need: BUY5_NEED, on: BUY5_ON, next: {from: BUY3_FROM, need: BUY3_NEED}, at: {from: TIME_FROM, hm: BUY_HM, prev: '2026-12-03'}, pick: {from: PICK_FROM, hm: PICK_HM, prev: '2026-12-04'}});
  assert.equal(buyRule(BUY5, 10), NOW);
  assert.equal(buyLines(BUY5, 10).length, 10);
  assert.equal(buyRule({...BUY5, pick: undefined}, 10), NOW1, '고르는 때가 없는 옛 자료는 오후 1시 글 그대로');
  assert.equal(buyRule({...BUY5, at: undefined, pick: undefined}, 10), '오후 1시 값을 보고 꾀 셋 이상이 함께 고른 회사를 사요. 그날 마지막 값으로 꾀마다 10주씩 사요. 12월 1일부터예요. 11월 30일 하루는 꾀 다섯 이상이었어요. 그 전에는 장이 끝난 뒤 꾀가 고른 회사를 모두 샀어요. 그때도 그날 마지막 값으로 샀어요.', '사는 때가 없는 옛 자료는 옛 글 그대로');
  assert.ok(buyLines(BUY5, 10).every(t => t.length <= 40 && !/[%()]/.test(t)), '문장마다 짧게 · 퍼센트 · 괄호 0');
});

test('자료 법대로 — 하루 · 며칠 · 다음 법 없음 · 깨진 자료는 BUY5 · 몇 주는 자료 qty', () => {
  assert.equal(oneDay('2026-11-30', '2026-12-01'), true); assert.equal(oneDay('2026-11-27', '2026-11-30'), true, '금요일 → 월요일도 하루'); assert.equal(oneDay('2026-11-26', '2026-12-01'), false);
  assert.equal(buyRule({from: '2026-11-26', need: 5, next: {from: '2026-12-01', need: 3}}, 10).split(' 그 전에는')[0],
    '오후 1시 값을 보고 꾀 셋 이상이 함께 고른 회사를 사요. 그날 마지막 값으로 꾀마다 10주씩 사요. 12월 1일부터예요. 11월 26일부터 12월 1일 전까지는 꾀 다섯 이상이었어요.');
  assert.equal(buyRule({from: '2026-11-30', need: 5}, 10).split(' 그 전에는')[0], '오후 1시 값을 보고 꾀 다섯 이상이 함께 고른 회사를 사요. 그날 마지막 값으로 꾀마다 10주씩 사요. 11월 30일부터예요.');
  assert.equal(buyRule({from: '2026-12-03', need: 4, next: {from: '2026-12-01', need: 3}}, 20).split(' 그 전에는')[0], '오후 1시 값을 보고 꾀 넷 이상이 함께 고른 회사를 사요. 그날 마지막 값으로 꾀마다 20주씩 사요. 12월 3일부터예요.', '다음 법이 앞이면 쓰지 않음');
  for (const bad of [null, {}, {from: '11-30', need: 5}, {from: '2026-11-30', need: 0}, {from: '2026-11-30', need: '5'}]) assert.equal(ruleOf({buy5: bad}), BUY5);
  const mine = {from: '2026-12-10', need: 4, on: 'noon'}; assert.equal(ruleOf({buy5: mine}), mine);
  assert.equal(qtyOf({qty: 20}), 20); assert.equal(qtyOf({qty: 0}), 10); assert.equal(qtyOf(null), 10);
});

test('네 곳 — 꾀 탭 · 꾀 쪽 · 돈 셈 머리 · 돈 셈 1. 사요가 buyRule(ruleOf(D), qtyOf(D)) 한 벌 · 손으로 적은 옛 말씨 0 · 살 차례도 같은 법(ruleOf)', () => {
  const kk = src('site/su/su-sonja-kkoe.js');
  assert.ok(kk.includes("import {BUY5, ruleOf, buyRule, qtyOf} from '/su/su-buy-core.js';") && kk.includes('export {BUY5};') && !kk.includes('export const BUY5'), '법 한 곳');
  assert.equal(kk.split('buyRule(ruleOf(D), qtyOf(D))').length - 1, 4, '네 곳');
  assert.ok(kk.includes("['buy', '사요', null],") && kk.includes("h('span', {text: say ?? buyRule(ruleOf(D), qtyOf(D))})"), '돈 셈 1. 사요');
  assert.ok(kk.includes('const R5 = ruleOf(D), NO = noonOf(D, gg), HALT = stopOf(D);'), '살 차례 — 같은 법(HALT = 사고팔기 멈춤 · 주문 1209-1418)');
  const code = kk.split('\n').map(l => l.replace(/\/\/.*$/, '')).filter(l => !/^\s*(\*|\/\*)/.test(l)).join('\n');
  for (const old of ['11월 30일', '12월 1일부터는 꾀 셋', '꾀마다 고른 회사를 샀다고 쳤어요', '값은 그날 마지막 값이에요', '이 꾀가 고른 회사를 10주씩 샀다고 쳤어요', '날마다 꾀가 고른 회사를 10주씩 샀다고 쳤어요'])
    assert.ok(!code.includes(old), '손으로 적은 옛 말씨 0 — ' + old);
});

test('영어판 — 네 곳 글 모두 한 벌의 영어 · 한국어 0 · 옛 규칙(손으로 적은 말씨의 짝) 0', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'su-buy-en-')), f = path.join(dir, 'su-en.mjs');
  fs.writeFileSync(f, src('site/su/su-en.js').replace("from '/su/su-en-dict.js'", 'from ' + JSON.stringify(pathToFileURL(path.join(root, 'site/su/su-en-dict.js')).href)));
  const {enText} = await import(pathToFileURL(f).href);
  const EN = "Looking at the 2 PM prices, it buys companies picked by three or more stratagems together, 10 shares per stratagem at that day's price just before 3 PM. This starts Dec 1. On Nov 30 alone it was five or more. The price just before 3 PM is used from Dec 4; through Dec 3, it bought at that day's closing price. Picking at 2 PM starts Dec 7; through Dec 4, it picked at 1 PM. Before that, it bought every company the stratagems picked after the market closed, also at that day's closing price.";
  const EN1 = "Looking at the 1 PM prices, it buys companies picked by three or more stratagems together, 10 shares per stratagem at that day's price just before 3 PM. This starts Dec 1. On Nov 30 alone it was five or more. The price just before 3 PM is used from Dec 4; through Dec 3, it bought at that day's closing price. Before that, it bought every company the stratagems picked after the market closed, also at that day's closing price.";
  const R = buyRule(BUY5, 10);
  assert.equal(enText(R), EN);
  assert.equal(enText(buyRule({...BUY5, pick: undefined}, 10)), EN1, '고르는 때가 없는 옛 자료');
  assert.equal(enText('오후 1시에는 꾀 다섯을 빼고 골라요. 그 다섯은 사고판 주식 수를 보는 꾀예요. 회사를 고른 꾀는 31가지예요. 다음부터는 장날 오후 2시에 골라요.'), 'At 1 p.m., five stratagems are left out. Those five look at the number of shares traded. 31 stratagems picked companies. From the next trading day, picks are at 2 p.m.', '살 차례 — 고르는 때가 바뀌는 날(주문 1205-0808)');
  assert.equal(enText('오후 2시에는 꾀 다섯을 빼고 골라요. 그 다섯은 사고판 주식 수를 보는 꾀예요. 회사를 고른 꾀는 31가지예요. 다음에도 장날 오후 2시에 골라요.'), 'At 2 p.m., five stratagems are left out. Those five look at the number of shares traded. 31 stratagems picked companies. The next picks are also at 2 p.m. on a trading day.');
  assert.equal(enText('11월 13일부터 날마다 셌어요. ' + R + ' 처음 넣은 100원이 가장 많이 늘어난 꾀가 1등이에요. 날마다 다시 줄을 세워요. 진짜 돈이 아니라 가짜 돈이에요.'), 'Counted every day since Nov 13. ' + EN + ' The stratagem whose first ₩100 grew the most is #1. The ranking is redone every day. This is paper money, not real money.');
  assert.equal(enText('11월 13일부터 날마다 셌어요. ' + R + ' 진짜 돈이 아니에요.'), 'Counted every day since Nov 13. ' + EN + ' Not real money.');
  assert.equal(enText('11월 13일부터 셌어요. ' + R + ' 진짜 돈이 아니에요. 돈이 줄어든 꾀도 숨기지 않아요.'), 'Counted from Nov 13. ' + EN + ' Not real money. Stratagems that lost money are not hidden.');
  for (const B of [{from: '2026-11-26', need: 5, next: {from: '2026-12-01', need: 3}}, {from: '2026-11-30', need: 5}, {from: '2026-12-10', need: 4, next: {from: '2026-12-11', need: 2}}]) {
    const e = enText(buyRule(B, 10)); assert.ok(e && !/[가-힣]/.test(e) && e.startsWith('Looking at the 1 PM prices'), JSON.stringify(B) + ' → ' + e);
  }
  const en = src('site/su/su-en.js'), dict = src('site/su/su-en-dict.js');
  assert.ok(!en.includes('As if each ploy bought the companies it picked') && !en.includes('꾀마다 고른 회사를 샀다고 쳤어요') && !en.includes('날마다 꾀가 고른 회사를 (${N})주씩 샀다고 쳤어요'), '옛 규칙 0');
  assert.ok(!dict.includes('"오후 1시 값을 보고 꾀 '), '옛 사전 줄 0 — 규칙 하나가 읽음');
});
