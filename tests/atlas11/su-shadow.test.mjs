// 연습 장부(주문 1205-1646 → 주문 1208-0557 · 사장님 2026-12-08(서울) 06:00 「응」 — 「다음으로 연습 장부를 1등 법으로 바꿔 날마다 견줘 볼까요?」의 답)
//   사는 것은 진짜 장부와 같음 · 파는 것만 1등 법(견줌 셈 sell.gy 의 그 산 셈 그대로 — su_gyeon.mjs gyOne) · 진짜 장부는 바꾸지 않음
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {shadowOf, storedHours, SHADOW, KINDS, BUY_HM} from '../../scripts/atlas11/next/su21_settle.mjs';
import {gyOne} from '../../scripts/atlas11/next/su_gyeon.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), src = f => fs.readFileSync(path.join(root, f), 'utf8');
const TD = ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-14'];

test('바탕 — 1등 법 · 12월 7일부터 · 10원 넘게 잃은 셈', () => {
  assert.deepEqual({...SHADOW}, {rule: 'r04-v1', from: '2026-12-07', big: 10, name: '비탈 손절 끝까지 들기'});
});

test('지금 시장 받기 파일 — 그 시의 첫 파일 · 2시 59분부터와 9시 · 다른 날 파일은 뺌', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'shadow-')), d = '2026-12-07';
  fs.mkdirSync(path.join(dir, d));
  const put = (f, hm, day = d) => fs.writeFileSync(path.join(dir, d, f + '.json'), JSON.stringify({day, hm, prices: {day, p: {'005930': Number(f), 'X': 1}}}));
  put('0901', '09:01'); put('1003', '10:03'); put('1031', '10:31'); put('1401', '14:01'); put('1459', '14:59'); put('1101', '11:01', '2026-12-04');
  fs.mkdirSync(path.join(dir, '2026-12-04')); fs.writeFileSync(path.join(dir, '2026-12-04', '1001.json'), JSON.stringify({day: '2026-12-04', hm: '10:01', prices: {p: {'005930': 1}}}));
  assert.deepEqual(storedHours(dir), {[d]: {10: {'005930': 1003}, 14: {'005930': 1401}}});
  fs.rmSync(dir, {recursive: true});
});

test('연습 장부 모두 — 꾀가 12월 7일부터 산 셈만 · 견줌 셈 그 칸 그대로 · 진짜 장부와 남은 돈 · 크게 잃은 셈 견줌', () => {
  const k = KINDS.indexOf('g05'), B = {px: {'005930': {'2026-12-07': 9800, '2026-12-08': 8700, '2026-12-09': 8600}}, op: {'005930': {'2026-12-08': 9600, '2026-12-09': 8650}}, p3: {}, mk: {}};
  const g1 = gyOne(B.px['005930'], B.op['005930'], {}, TD.slice(0, 3), 0, 10000, 0.02); // σ 2프로 — 9,532원 아래부터 조금씩 · 8,598원이면 다
  const site = {qty: 10, buys: [['2026-12-04', k, '005930', 10000, BUY_HM], ['2026-12-07', k, '005930', 10000, BUY_HM], ['2026-12-07', KINDS.indexOf('quiet'), '005930', 10000]],
    sell: {s: [['h', '2026-12-09', 8600, 3], ['c', '2026-12-09', 8650, 2, '09:00'], null]}};
  Object.defineProperty(site.sell, 'gy', {value: {s: [['h', '2026-12-09', 1, 0, null, 1, [], 1], g1, null]}, enumerable: false});
  const X = shadowOf(B, site, {}, '2026-12-09');
  assert.equal(X.s[0], null); assert.equal(X.s[2], null);                      // 12월 4일에 산 것 · 꾀 아닌 묶음은 셈 밖
  assert.deepEqual(X.s[1], g1);
  assert.equal(g1[0], 'h'); assert.ok(g1[6].length >= 2 && g1[5] > 0 && g1[5] < 1, '내릴수록 조금씩 — 아직 남은 몫'); // 9시 9,600 은 아직 · 8,700 · 8,650 · 8,600 에서 조금씩
  const won = Math.round((g1[2] - 10000) * 10);
  assert.deepEqual(X.sum, {n: 1, real: {won: -13500, big: 1, sold: 1}, shadow: {won, big: g1[2] * 100 < 10000 * 90 ? 1 : 0, sold: 0}});
  assert.deepEqual(X.days, ['2026-12-07', '2026-12-08', '2026-12-09']);
});

test('화면 칸 — 돈 셈 쪽 사고 팔기 설명칸 바로 다음 · 이름 sj-sh2(두 셈 띠 sj-t2 아님 · 검사 61) · 글 틀 · 먹색', () => {
  const kk = src('site/su/su-sonja-kkoe.js'), css = src('site/su/su-sonja.css');
  assert.ok(kk.includes("...(SVS ? [svCompare(SVS, nameOf), svExplain(SVS, D, nameOf)] : []), // 사고 팔기 견줌 · 설명칸(주문 1125-0049)\n    shadowSec(D), // 연습 장부"), '설명칸 바로 다음');
  assert.ok(kk.includes("h('section', {class: 'sj-sh2', 'aria-label': SHADOW_T.aria, 'data-n': String(S?.n ?? 0)}"), '칸 이름');
  assert.ok(kk.includes("export const shadowWait = from => mday(from) + ' 오후 3시 바로 전에 산 것부터 나란히 적어요. ' + SHADOW_T.keep;"));
  assert.ok(kk.includes("export const shadowSay = (S, from) => mday(from) + '부터 산 ' + NF.format(S.n) + '번을 두 가지로 셌어요. 100원당 10원 넘게 잃은 것은 진짜 장부 ' + NF.format(S.real.big) + '번, 연습 장부 ' + NF.format(S.shadow.big) + '번이에요. ' + SHADOW_T.keep;"));
  assert.ok(/#su \.sj-t2, #su \.sj-sh2 \{/.test(css) && /#su \.sj-sh2 \{ padding-bottom: 12px; \}/.test(css) && !/sj-sh2[^{]*\{[^}]*#(?:D32F2F|E53935|C62828)/i.test(css), '두 셈 띠와 같은 틀 · 빨강 0');
});

test('영어판 — 연습 장부 글에 한국어 0', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'su-shadow-en-')), f = path.join(dir, 'su-en.mjs');
  fs.writeFileSync(f, src('site/su/su-en.js').replace("from '/su/su-en-dict.js'", 'from ' + JSON.stringify(pathToFileURL(path.join(root, 'site/su/su-en-dict.js')).href)));
  const {enText} = await import(pathToFileURL(f).href);
  const wait = '12월 7일 오후 3시 바로 전에 산 것부터 나란히 적어요. 진짜 장부는 바꾸지 않고, 나란히 적어 견줘요.';
  const say = '12월 7일부터 산 1,234번을 두 가지로 셌어요. 100원당 10원 넘게 잃은 것은 진짜 장부 12번, 연습 장부 3번이에요. 진짜 장부는 바꾸지 않고, 나란히 적어 견줘요.';
  for (const x of ['연습 장부 · 1등 법으로 팔기', '연습 장부', '진짜 장부', '정한 날에 팔고, 88원 밑으로 끝나면 다음 날 팔아요', '1등 법 — 내리면 조금씩 팔고, 오르면 40장날까지 들고 가요', wait, say, '1만 3,500원 줄었어요', '6,000원 늘었어요', '그대로예요']) {
    const y = enText(x); assert.doesNotMatch(y, /[가-힣]/, x + ' → ' + y);
  }
  assert.equal(enText(wait), 'Both ledgers start with the buys just before 3:00 p.m. on Dec 7. The real ledger stays as it is; the two are kept side by side and compared.');
  assert.equal(enText(say), '1,234 buys since Dec 7, counted two ways. Lost more than 10%: real ledger 12, practice ledger 3. The real ledger stays as it is; the two are kept side by side and compared.');
  fs.rmSync(dir, {recursive: true, force: true});
});
