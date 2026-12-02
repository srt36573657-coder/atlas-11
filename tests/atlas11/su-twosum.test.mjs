// 두 셈 띠(주문 1202-1655 · 사장님 2026-12-02(서울) 16:55 「더 지혜롭게 더 현명하데 더 슬기롭게 해」 — 물음 「다음으로, 한눈에와 기록장 값이 왜 다른지 한 줄씩 붙일까요?」의 답)
//   같은 가짜 돈을 두 가지로 센 값 — 사고 팔기 셈(한눈에 「모두 합친 값」) · 사기만 셈(기록장 · 돈 셈 「지금」) · 한 곳(sellSum)에서 셈 · 한눈에 · 기록장 띠 · 돈 셈 머리 한 줄 · 검사 check_su 61
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const src = f => fs.readFileSync(path.join(root, f), 'utf8');

test('두 셈 띠 — 한 곳(sellSum)에서 셈 · 한눈에 = 사고 팔기(이 쪽) · 기록장 = 사기만(이 쪽) · 돈 셈 머리 한 줄 · 판정 칸은 큰 결과 바로 아래 그대로', () => {
  const kk = src('site/su/su-sonja-kkoe.js');
  assert.ok(kk.includes("export const TWO_T = Object.freeze({head: '같은 가짜 돈을 두 가지로 셌어요', aria: '두 가지 셈', sell: '사고 팔기 셈', sellSub: '정한 날에 판 셈', buy: '사기만 셈', buySub: '하나도 안 판 셈', cur: '이 쪽 셈', go: '두 셈 견줌 자세히 보기',"));
  assert.ok(kk.includes("row('sell', TWO_T.sell, TWO_T.sellSub, T.valS), row('buy', TWO_T.buy, TWO_T.buySub, T.valB)") && kk.includes("goLink('#/r/t', TWO_T.go)"), '값 = sellSum(사고 팔기 valS · 사기만 valB) · 견줌 고리');
  assert.ok(kk.includes("twoSumSec(sellSum(D), 'sell'), // 두 셈 띠") && kk.includes("twoSumSec(sellSum(D), 'buy')]}), // 두 셈 띠"), '한눈에 · 기록장');
  assert.ok(kk.includes("SVS ? h('p', {class: 'sj-t2tag', text: TWO_T.tag}) : null]})"), '돈 셈 머리');
  assert.ok(/TT\.days \? judgeBox\(RW, D\.tt\) : null,/.test(kk) && kk.indexOf("twoSumSec(sellSum(D), 'buy')") > kk.indexOf('TT.days ? judgeBox(RW, D.tt) : null,'), '기록장 판정 칸은 큰 결과 바로 아래 그대로 · 띠는 머리 끝');
  assert.ok(kk.includes("'두 셈은 ' + wonF(Math.abs(g)) + ' 달라요. 산 돈은 ' + wonF(T.cost) + '으로 같아요.'") && kk.includes("'두 셈이 같아요. 산 돈은 ' + wonF(T.cost) + '이에요.'"), '차이 줄');
  const css = src('site/su/su-sonja.css');
  assert.ok(/#su \.sj-t2v \{[^}]*font-size: max\(19px/.test(css) && /#su \.sj-t2s \{[^}]*font-size: max\(17px/.test(css) && !/sj-t2[^{]*\{[^}]*#(?:D32F2F|E53935|C62828)/i.test(css), '꾸밈 — 17 넘게 · 빨강 0');
});

test('영어판 — 띠 글 · 차이 줄 · 돈 셈 한 줄에 한국어 0', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'su-two-en-')), f = path.join(dir, 'su-en.mjs');
  fs.writeFileSync(f, src('site/su/su-en.js').replace("from '/su/su-en-dict.js'", 'from ' + JSON.stringify(pathToFileURL(path.join(root, 'site/su/su-en-dict.js')).href)));
  const {enText} = await import(pathToFileURL(f).href);
  for (const x of ['같은 가짜 돈을 두 가지로 셌어요', '두 가지 셈', '사고 팔기 셈', '정한 날에 판 셈', '사기만 셈', '하나도 안 판 셈', '이 쪽 셈', '두 셈 견줌 자세히 보기', '21억 1,539만 6,100원',
    '두 셈은 9,131만 2,470원 달라요. 산 돈은 19억 4,468만 9,540원으로 같아요.', '두 셈이 같아요. 산 돈은 19억 4,468만 9,540원이에요.', '사기만 셈이에요. 판 것도 팔지 않았다고 쳤어요. 아래 견줌 칸에 사고 팔기 셈이 있어요.']) {
    const y = enText(x); assert.doesNotMatch(y, /[가-힣]/, x + ' → ' + y);
  }
  assert.equal(enText('두 셈은 9,131만 2,470원 달라요. 산 돈은 19억 4,468만 9,540원으로 같아요.'), 'The two counts differ by ₩91,312,470. The money spent is the same: ₩1,944,689,540.');
  fs.rmSync(dir, {recursive: true, force: true});
});
