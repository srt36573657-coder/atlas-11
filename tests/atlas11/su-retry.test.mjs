// 다시 받기(주문 1202-1543 · 사장님 2026-12-02(서울) 15:43 「응」 — 물음 「다음으로, 「받지 못했어요」 화면에 「다시 받기」 단추를 둘까요?」의 답)
//   받기 한 곳(su-data.js makeGet · get) — 같은 주소 한 번 · 못 받은 것은 기억하지 않음 · 15초 끝 · su.js · su-why.js 가 같이 씀
//   「받지 못했어요」 쪽(돈 셈 · 기록장 · 한눈에 · 산 회사 · 판 회사 · 7단 · 따져 보기 · 첫 쪽 · 그리다 멈춤 · 멈춤 탭 목록)에 다시 받기 단추 · 찾지 못한 쪽(없는 꾀 · 없는 회사)에는 없음
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {makeGet, GET_MS, get} from '../../site/su/su-data.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const src = f => fs.readFileSync(path.join(root, f), 'utf8');
const ok = v => ({ok: true, json: async () => v}), bad = () => ({ok: false, json: async () => ({})});

test('받기 한 곳 — 같은 주소는 한 번만(받는 중에도 같은 약속) · 받은 것은 기억', async () => {
  let n = 0; const g = makeGet(async () => { n++; return ok({a: 1}); });
  const [x, y] = await Promise.all([g('/a.json'), g('/a.json')]);
  assert.deepEqual(x, {a: 1}); assert.equal(x, y); assert.equal(n, 1);
  assert.deepEqual(await g('/a.json'), {a: 1}); assert.equal(n, 1, '받은 것은 다시 안 받음');
  assert.equal(GET_MS, 15000); assert.equal(typeof get, 'function');
});

test('못 받은 것은 기억하지 않음 — 404 · 끊김 · 깨진 글 다음에 부르면 새로 받음(다시 받기가 먹힘)', async () => {
  let n = 0, mode = 'down'; const g = makeGet(async () => { n++; if (mode === 'down') throw new TypeError('끊김'); if (mode === '404') return bad(); if (mode === 'junk') return {ok: true, json: async () => { throw new SyntaxError('깨짐'); }}; return ok({b: 2}); });
  assert.equal(await g('/b.json'), null); await Promise.resolve(); assert.equal(g.cache.has('/b.json'), false, '끊김은 기억 안 함');
  mode = '404'; assert.equal(await g('/b.json'), null); await Promise.resolve();
  mode = 'junk'; assert.equal(await g('/b.json'), null); await Promise.resolve();
  mode = 'up'; assert.deepEqual(await g('/b.json'), {b: 2}); assert.equal(n, 4, '못 받은 세 번 뒤 네 번째에 받음');
  assert.deepEqual(await g('/b.json'), {b: 2}); assert.equal(n, 4, '받은 뒤에는 기억');
});

test('끝없는 기다림 0 — 답이 없으면 정한 때 뒤 못 받음(null) · 기억하지 않음', async () => {
  let n = 0; const g = makeGet((u, o) => { n++; return new Promise((res, rej) => { o?.signal?.addEventListener('abort', () => rej(new Error('abort'))); }); }, 30);
  const t0 = Date.now(); assert.equal(await g('/c.json'), null); assert.ok(Date.now() - t0 >= 25, '정한 때까지 기다림');
  await Promise.resolve(); assert.equal(g.cache.has('/c.json'), false); assert.equal(n, 1);
});

test('길 — su.js · su-why.js 가 받기 한 곳을 씀 · 다시 받기 단추 한 곳 · 받지 못한 쪽마다 단추 · 찾지 못한 쪽은 단추 0 · 영어 짝 · 꾸밈', () => {
  const su = src('site/su/su.js'), why = src('site/su/su-why.js'), top = src('site/su/su-sonja-top.js'), kk = src('site/su/su-sonja-kkoe.js'), sw = src('site/su/su-sonja-why.js'), css = src('site/su/su-sonja.css'), dict = src('site/su/su-en-dict.js');
  assert.ok(su.includes("import {CODE, forwardTo, get as getData} from '/su/su-data.js';") && su.includes('export const get = getData;') && !su.includes('const cache = new Map()'), 'su.js');
  assert.ok(why.includes("import {CODE, won100, dateKo, get} from '/su/su-data.js';") && !why.includes('const cache = new Map()') && !/\nconst get = /.test(why), 'su-why.js — 따로 받던 두 벌 0');
  assert.ok(top.includes("export const RETRY_T = Object.freeze({go: '다시 받기', wait: '다시 받는 중이에요'});") && top.includes("window.dispatchEvent(new HashChangeEvent('hashchange'))"), '단추 한 곳 — 같은 주소를 새로 그림(새로 고침 없음)');
  assert.equal((kk.match(/받지 못했어요\. 잠시 뒤 다시 열어 주세요\.', true\)/g) ?? []).length, 8, '받지 못한 여덟 쪽(두 장부 — 주문 1205-2005 · 물음 넷 — 주문 1206-2154)');
  assert.ok(kk.includes("h1: retry ? '받지 못했어요' : '찾지 못했어요'") && kk.includes("return missPage(X, '꾀', '이 꾀를 찾지 못했어요.');") && kk.includes("return missPage(X, '찾지 못했어요', '이 회사를 찾지 못했어요.');"), '찾지 못한 쪽은 그대로(단추 0)');
  assert.ok(su.includes("h('p', {class: 'sj-lead', text: '오늘 자료를 받지 못했어요. 잠시 뒤 다시 열어 주세요.'}), retryBtn(),") && su.includes("W.missModel('화면을 그리다 멈췄어요. 다시 열어 주세요.', true)") && su.includes("W.missModel('이 회사를 찾지 못했어요.')"), '첫 쪽 · 그리다 멈춤 · 없는 회사');
  assert.ok(sw.includes("export const missModel = (t, retry = false) =>") && why.includes("[h('p', {class: 'su-note', text: T.none}), retryBtn()]"), 'missModel · 멈춤 탭 목록');
  assert.ok(/#su button\.sj-retry \{[^}]*min-height: 52px[^}]*font-size: max\(17px, 1\.125rem\)/.test(css) && !/sj-retry[^{]*\{[^}]*#(?:D32F2F|E53935|C62828)/i.test(css), '꾸밈 52 · 17 · 빨강 0');
  assert.ok(dict.includes('"다시 받기": "Try again",') && dict.includes('"다시 받는 중이에요": "Trying again",') && dict.includes('"받지 못했어요": "Could not load",'), '영어 짝');
});
