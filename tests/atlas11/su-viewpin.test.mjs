// 오늘 단추 비번(주문 1206-0359 · 사장님 2026-12-06(서울) 03:59 「열쇠 너무 어려워 그냥 비번으로 해 [네 자리 비번]로」 · 04:04 「응」 — docs/design/viewpin-2026-12-06/order-0359.txt)
//   서버 lib/atlas11/su-view.mjs viewPinOk(머리글 x-atlas-pin · 숫자 네 자리 · 지문만) · 옛 사장님 열쇠(x-atlas-owner)도 그대로
//   비번 숫자는 어디에도 적지 않음 — 이 시험은 지문에 맞는 수를 찾아 맞대고, 그 수가 파일에 없는지만 봄(찾은 수는 남기지 않음) · 시험 비번 2468 은 진짜가 아님
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {handleSuView, viewPinOk, VIEW_PIN_SALT, VIEW_PIN_SHA256} from '../../lib/atlas11/su-view.mjs';
import {memoryStore} from '../../lib/atlas11/letter.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const src = f => fs.readFileSync(path.join(root, f), 'utf8');
const node = s => createHash('sha256').update(s, 'utf8').digest('hex');
const four = (salt, hash) => { for (let n = 0; n < 1e4; n++) { const t = String(n).padStart(4, '0'); if (node(salt + t) === hash) return t; } return null; };
const TPIN = '2468', THASH = node(VIEW_PIN_SALT + TPIN), KEY = 'test-owner-key-for-su-view-0001', KHASH = node(KEY);
const at = iso => () => new Date(iso);
const call = (s, now, method, p = '/api/su-view', {pin = null, key = null, body = null} = {}) => handleSuView(new Request('https://x.test' + p, {method, body,
  headers: {'content-type': 'application/json', ...(pin != null ? {'x-atlas-pin': pin} : {}), ...(key ? {'x-atlas-owner': key} : {})}}), {store: s, now, ownerHash: KHASH, pinHash: THASH});

test('지문 — 숫자 네 자리 하나 · 첫 화면 비번과 같은 수(사장님 04:04 「응」) · 그 수는 서버 · 화면 · 검사 · 시험 · 설계 파일 어디에도 없음', () => {
  assert.match(VIEW_PIN_SHA256, /^[0-9a-f]{64}$/); assert.equal(VIEW_PIN_SALT, 'sonja-view-pin-1206:');
  const GS = src('site/su/su-gate.js'), GSALT = (/SALT = '([^']+)'/.exec(GS) ?? [])[1], GHASH = (/HASH = '([0-9a-f]{64})'/.exec(GS) ?? [])[1];
  const pin = four(VIEW_PIN_SALT, VIEW_PIN_SHA256), gate = four(GSALT, GHASH);
  assert.ok(pin, '지문에 맞는 네 자리가 있음'); assert.ok(gate, '첫 화면 지문에 맞는 네 자리가 있음');
  assert.ok(pin === gate, '단추 비번 = 첫 화면 비번(주문 1206-0359 원문 · 숫자는 적지 않음)');
  assert.notEqual(pin, TPIN, '시험 비번은 진짜와 다름');
  const bare = new RegExp('(^|[^0-9a-f])' + pin + '([^0-9]|$)');
  for (const f of ['lib/atlas11/su-view.mjs', 'functions/atlas11/suview.mjs', 'scripts/atlas11/invite_dev.mjs', 'site/su/su-view-core.js', 'scripts/atlas11/next/check_su.mjs', 'tests/atlas11/su-viewpin.test.mjs', 'docs/design/viewpin-2026-12-06/order-0359.txt']) {
    const t = src(f).split(VIEW_PIN_SHA256).join('').split(GHASH).join('');
    assert.ok(!bare.test(t), f + ' — 비번 숫자 0');
  }
  for (const f of ['site/su/su-view-core.js', 'site/su/su-sonja-kkoe.js']) assert.ok(!src(f).includes(VIEW_PIN_SHA256), f + ' — 화면 파일에는 단추 지문도 없음(서버만 맞대 봄)');
});

test('viewPinOk — 맞는 네 자리만 · 셋 · 다섯 자리 · 글자 · 빈 글 · 숫자 꼴 · 깨진 지문은 아님', () => {
  assert.equal(viewPinOk(TPIN, THASH), true);
  for (const x of ['2469', '246', '24680', '24a8', '', ' 2468', '2468 ', '２４６８', null, undefined, 2468]) assert.equal(viewPinOk(x, THASH), false, JSON.stringify(x));
  assert.equal(viewPinOk(TPIN, 'nothex'), false); assert.equal(viewPinOk(TPIN, THASH.toUpperCase()), false); assert.equal(viewPinOk(TPIN, null), false);
  assert.equal(viewPinOk(TPIN), false, '기본 지문(진짜)은 시험 비번으로 열리지 않음');
});

test('서버 — 비번 /me 200 · 틀린 비번 403 · 열린 때 비번으로 적음 · 닫힌 때 409 · 옛 열쇠도 그대로 · 읽기에 비번 0', async () => {
  const s = memoryStore(), open = at('2026-12-07T05:31:00Z'), shut = at('2026-12-06T03:00:00Z');
  assert.equal((await call(s, shut, 'GET', '/api/su-view/me', {pin: TPIN})).status, 200, '쉬는 날도 비번 맞대 보기(미리 넣어 둠)');
  assert.equal((await call(s, shut, 'GET', '/api/su-view/me', {pin: '1357'})).status, 403);
  assert.equal((await call(s, shut, 'GET', '/api/su-view/me', {pin: '24681'})).status, 403);
  assert.equal((await call(s, shut, 'GET', '/api/su-view/me')).status, 403);
  assert.equal((await call(s, shut, 'GET', '/api/su-view/me', {key: KEY})).status, 200, '옛 사장님 열쇠도 그대로');
  assert.equal((await call(s, shut, 'GET', '/api/su-view/me', {pin: '1357', key: KEY})).status, 200, '틀린 비번이어도 열쇠가 맞으면');
  assert.equal((await call(s, open, 'POST', '/api/su-view', {pin: '1357', body: JSON.stringify({v: 'up'})})).status, 403);
  assert.equal((await call(s, at('2026-12-07T06:25:00Z'), 'POST', '/api/su-view', {pin: TPIN, body: JSON.stringify({v: 'up'})})).status, 409);
  const r = await call(s, open, 'POST', '/api/su-view', {pin: TPIN, body: JSON.stringify({v: 'down'})}), j = await r.json();
  assert.equal(r.status, 200); assert.deepEqual({day: j.day, v: j.v}, {day: '2026-12-07', v: 'down'});
  const g = await call(s, at('2026-12-07T07:00:00Z'), 'GET'), gt = await g.text();
  assert.deepEqual(JSON.parse(gt).days, {'2026-12-07': {v: 'down', at: '2026-12-07T05:31:00.000Z'}});
  assert.ok(!gt.includes(TPIN) && !gt.includes(THASH) && !gt.includes('pin'), '읽기 답에 비번 · 지문 0');
});

test('함수 파일 · 시험 서버 — 같은 지문 길(ATLAS_VIEW_PIN_SHA256 은 시험 서버만) · 시험 서버 비번은 2468', () => {
  const fnf = src('functions/atlas11/suview.mjs'), dev = src('scripts/atlas11/invite_dev.mjs');
  assert.ok(fnf.includes("pinHash: process.env.ATLAS_VIEW_PIN_SHA256 || VIEW_PIN_SHA256"), '함수 = 서버 지문');
  assert.ok(dev.includes("arg('--view-pin', ownerKey ? '2468' : null)") && dev.includes('pinHash: process.env.ATLAS_VIEW_PIN_SHA256 || VIEW_PIN_SHA256'), '시험 서버 = 시험 비번 지문');
});
