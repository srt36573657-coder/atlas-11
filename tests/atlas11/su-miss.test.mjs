// 기록장도 값이 없어 못 센 수(주문 1203-0144 · 사장님 2026-12-03(서울) 01:44 「어 적어」 — 물음 「다음으로, 기록장도 값이 없어 못 센 수를 적을까요?」의 답)
//   못 센 수 = missOf(D) 한 셈(정산 자료 miss · 서른여섯 꾀만) — 돈 셈 · 기록장이 같이 씀
//   기록장 머리 글 「하루도 빠짐없이 적었어요」는 못 센 것이 0일 때만 · 있으면 「값이 없어 못 센 것이 N번 있어요」 · 작은 줄도 돈 셈과 같은 꼴
//   화면 검사 check_su 65(진짜 자료 · 일부러 못 센 판 · 한국어 · 영어)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const src = f => fs.readFileSync(path.join(root, f), 'utf8');

async function missOfFn() { // 화면 파일의 두 줄(K36 · missOf)을 그대로 떼어 셈만 돌림
  const kk = src('site/su/su-sonja-kkoe.js').split('\n');
  const k36 = kk.find(l => l.startsWith('const K36 = ')), mo = kk.find(l => l.startsWith('export const missOf = '));
  assert.ok(k36 && mo, 'K36 · missOf 줄');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'su-miss-')), f = path.join(dir, 'miss.mjs');
  fs.writeFileSync(f, k36 + '\n' + mo + '\n');
  return (await import(pathToFileURL(f).href)).missOf;
}

test('missOf 한 셈 — 서른여섯 꾀만 · 1 이상 정수만 · 없으면 0', async () => {
  const missOf = await missOfFn();
  for (const D of [null, undefined, {}, {miss: null}, {miss: {}}, {miss: 'g01'}]) assert.equal(missOf(D), 0, JSON.stringify(D));
  assert.equal(missOf({miss: {g01: 2, g07: 1, top3: 5}}), 3, '서른여섯 꾀 밖(top3)은 세지 않음 — 검사 65 못 센 판과 같은 자료');
  assert.equal(missOf({miss: {g01: -1, g02: 1.5, g03: '2', g04: 0, g36: 4, g37: 9}}), 4, '음수 · 소수 · 글자 · 0 · g37 은 세지 않음');
  assert.equal(missOf({miss: Object.fromEntries(Array.from({length: 36}, (_, i) => ['g' + String(i + 1).padStart(2, '0'), 1]))}), 36);
});

test('두 쪽이 같은 셈 — 돈 셈 · 기록장 모두 missOf · 따로 센 곳 0 · 「빠짐없이」는 못 센 것이 0일 때만', () => {
  const kk = src('site/su/su-sonja-kkoe.js');
  assert.equal(kk.split('missOf(D)').length - 1, 2, '돈 셈(settle36) · 기록장(vLedger) 두 곳');
  assert.equal(kk.split('Number.isInteger(D?.miss').length - 1, 1, '못 센 수를 세는 곳은 missOf 하나');
  const s36 = /export function settle36\(D\) \{[\s\S]*?\n\}/.exec(kk)?.[0] ?? '';
  assert.ok(s36.includes('const miss = missOf(D);') && s36.includes('return {rows, K, T: sumOf(rows), miss,'), '돈 셈');
  const led = /export async function vLedger\(X\) \{[\s\S]*?\n\}/.exec(kk)?.[0] ?? '';
  assert.ok(led.includes('miss = missOf(D);'), '기록장');
  assert.ok(led.includes("(miss ? '값이 없어 못 센 것이 ' + NF.format(miss) + '번 있어요.' : '하루도 빠짐없이 적었어요. 값이 없어 못 센 것은 없어요.')"), '머리 글 — 못 센 것이 있으면 그 수 · 없으면 「빠짐없이」');
  assert.ok(led.includes("(miss ? ' · 값이 없어 못 센 ' + NF.format(miss) + '번' : '')"), '기록장 작은 줄');
  assert.ok(kk.includes("(ST.miss ? ' · 값이 없어 못 센 ' + NF.format(ST.miss) + '번' : '')"), '돈 셈 작은 줄 — 같은 꼴');
  assert.ok(!/'하루도 빠짐없이 적었어요\. 진짜 돈이/.test(kk), '옛 줄(못 센 것과 상관없이 「빠짐없이」) 0');
  const ck = src('scripts/atlas11/next/check_su.mjs');
  assert.ok(ck.includes('{ // 65 기록장도 못 센 수') && ck.includes("p.route('**/su/data/su21-settle.json*'"), '검사 65 — 일부러 못 센 판까지');
});

test('영어판 — 머리 글 둘 · 작은 줄 조각 · 한국어 0', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'su-miss-en-')), f = path.join(dir, 'su-en.mjs');
  fs.writeFileSync(f, src('site/su/su-en.js').replace("from '/su/su-en-dict.js'", 'from ' + JSON.stringify(pathToFileURL(path.join(root, 'site/su/su-en-dict.js')).href)));
  const {enText} = await import(pathToFileURL(f).href);
  const head = '11월 13일부터 날마다 적었어요. 서른여섯 꾀가 고른 회사를 10주씩 샀다고 쳤어요. ', tail = ' 진짜 돈이 아니에요. 돈이 줄어든 것도 숨기지 않아요.';
  const none = enText(head + '하루도 빠짐없이 적었어요. 값이 없어 못 센 것은 없어요.' + tail);
  const three = enText(head + '값이 없어 못 센 것이 3번 있어요.' + tail), one = enText(head + '값이 없어 못 센 것이 1번 있어요.' + tail);
  for (const e of [none, three, one]) assert.ok(e && !/[가-힣]/.test(e), e);
  assert.ok(none.includes('Not a single day was skipped.') && none.includes('Nothing was left uncounted'), none);
  assert.ok(three.includes('3 purchases could not be counted') && !three.includes('skipped'), three);
  assert.ok(one.includes('1 purchase could not be counted'), one);
  for (const note of ['11월 13일부터 · 산 날 15일 · 산 횟수 1,234번 · 회사 300곳 · 값이 없어 못 센 3번', '11월 13일부터 · 산 횟수 1,234번 · 고른 날 15일 · 값이 없어 못 센 12번 · 12월 2일 값까지']) {
    const e = enText(note);
    assert.ok(e && !/[가-힣]/.test(e) && /\d+ not counted \(no price\)/.test(e), note + ' → ' + e);
  }
});
