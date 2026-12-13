// 서버 막힘 지킴 시험(주문 1213-1951 — 사장님 2026-12-13 19:51 「응」 = 「큰 시험이 서버 막힘에 걸리지 않게, 막히면 다시 받아 보게」)
//   scripts/atlas11/next/net.mjs blockGuard — 브라우저 없이 가짜 응답 · 가짜 오류 줄로 맞댐
//   ① 막힘 = 이 사이트 · GET · 403(진짜 사이트만) · 429 · 502 · 503 · 504 · 망 끊김 — 404 · 500 · POST · 다른 곳 · ERR_FAILED(검사가 일부러 막음) · ERR_ABORTED 는 막힘 아님
//   ② 맡기 = 막힌 응답 뒤에 온 같은 주소 · 같은 번호의 「Failed to load resource」 줄만 — 앱이 낸 글 · 다른 번호 · 응답 없는 줄은 맡지 않음(지금처럼 셈)
//   ③ 끝 다시 받기 = 쪽 문서는 그 브라우저가 같은 길을 제대로 받았으면 그것으로 · 그 밖은 다시 받아 봄 · 못 받으면 bad · 시간 넘으면 남은 것 bad
import test from 'node:test';
import assert from 'node:assert/strict';
import {blockGuard} from '../../scripts/atlas11/next/net.mjs';

const LIVE = 'https://aaa7377.com', LOCAL = 'http://127.0.0.1:8826';
const req = (method = 'GET', type = 'image') => ({method: () => method, resourceType: () => type});
const res = (url, status, method = 'GET', type = 'image') => ({url: () => url, status: () => status, request: () => req(method, type)});
const fail = (url, errorText, method = 'GET', type = 'image') => ({url: () => url, method: () => method, resourceType: () => type, failure: () => ({errorText})});
const msg = (text, url, type = 'error', pageUrl = LIVE + '/su/#/') => ({type: () => type, text: () => text, location: () => ({url}), page: () => ({url: () => pageUrl})});
const LF = s => 'Failed to load resource: the server responded with a status of ' + s;

test('① 막힘 번호 — 진짜 사이트는 403 · 429 · 502 · 503 · 504 · 시험 서버는 403 빼고', () => {
  const G = blockGuard(LIVE);
  assert.equal(G.remote, true);
  for (const s of [403, 429, 502, 503, 504]) assert.equal(G.blocked(res(LIVE + '/a/' + s + '.svg', s)), true, String(s));
  for (const s of [200, 304, 400, 401, 404, 410, 500]) assert.equal(G.blocked(res(LIVE + '/b/' + s + '.svg', s)), false, String(s));
  const L = blockGuard(LOCAL);
  assert.equal(L.remote, false);
  assert.equal(L.blocked(res(LOCAL + '/su/', 403, 'GET', 'document')), false, '시험 서버 403 = 정말 막은 것(셈)');
  assert.equal(L.blocked(res(LOCAL + '/x.json', 429, 'GET', 'fetch')), true);
});

test('① GET 아닌 요청 · 다른 곳 · 일부러 막은 요청은 막힘 아님', () => {
  const G = blockGuard(LIVE);
  assert.equal(G.blocked(res(LIVE + '/api/su-view', 503, 'POST', 'fetch')), false);
  assert.equal(G.blocked(res('https://fonts.gstatic.com/a.woff2', 429)), false);
  assert.equal(G.cut(fail(LIVE + '/a.json', 'net::ERR_CONNECTION_RESET', 'GET', 'fetch')), true);
  assert.equal(G.cut(fail(LIVE + '/b.json', 'net::ERR_TIMED_OUT', 'GET', 'fetch')), true);
  assert.equal(G.cut(fail(LIVE + '/c.json', 'net::ERR_FAILED', 'GET', 'fetch')), false, 'route.abort = 검사가 일부러 막음');
  assert.equal(G.cut(fail(LIVE + '/d.json', 'net::ERR_ABORTED', 'GET', 'fetch')), false, '길을 바꿔 그만둔 요청');
  assert.equal(G.cut(fail(LIVE + '/e.json', 'net::ERR_CONNECTION_RESET', 'POST', 'fetch')), false);
});

test('② 맡기 — 막힌 응답 뒤 같은 주소 · 같은 번호 줄만(# 은 빼고 맞댐)', () => {
  const G = blockGuard(LIVE);
  assert.equal(G.hold(msg(LF('403 ()'), LIVE + '/su/?v=1#/k')), false, '응답보다 먼저 온 줄은 셈');
  G.blocked(res(LIVE + '/su/?v=1', 403, 'GET', 'document'));
  assert.equal(G.hold(msg(LF('403 ()'), LIVE + '/su/?v=1#/k')), true);
  assert.equal(G.hold(msg(LF('429 ()'), LIVE + '/su/?v=1')), false, '다른 번호');
  assert.equal(G.hold(msg(LF('403 ()'), LIVE + '/su/?v=2')), false, '다른 주소(? 가 다름)');
  assert.equal(G.hold(msg(LF('403 ()'), LIVE + '/su/?v=1', 'warning')), false, '오류 줄이 아님');
  assert.equal(G.hold(msg('TypeError: x is undefined', LIVE + '/su/?v=1')), false, '앱이 낸 오류');
  G.blocked(res(LIVE + '/media/makbi-hello.svg', 429));
  assert.equal(G.hold(msg(LF('429 (Too Many Requests)'), LIVE + '/media/makbi-hello.svg')), true);
  assert.equal(G.hold(msg(LF('429 (Too Many Requests)'), LIVE + '/media/makbi-hello.svg')), true, '같은 주소 두 번째 줄');
  G.cut(fail(LIVE + '/next/roman-tag.js', 'net::ERR_CONNECTION_RESET', 'GET', 'script'));
  assert.equal(G.hold(msg('Failed to load resource: net::ERR_CONNECTION_RESET', LIVE + '/next/roman-tag.js')), true);
  assert.equal(G.hold(msg(LF('404 (Not Found)'), LIVE + '/gone.json')), false, '404 는 셈');
  assert.equal(G.heldN, 3, '맡은 주소 = 쪽 문서 · 그림 · 모듈');
});

test('② take — 막힌 응답을 세던 검사(why)는 오류 줄 없이도 맡음 · 막힘 아니면 false', async () => {
  const G = blockGuard(LIVE, {fetcher: async u => { if (/never/.test(u)) throw new Error('HTTP 429'); return 'ok'; }});
  assert.equal(G.take(res(LIVE + '/next/roman-art/43.svg', 429)), true);
  assert.equal(G.take(res(LIVE + '/next/never.svg', 503)), true);
  assert.equal(G.take(res(LIVE + '/next/gone.svg', 404)), false, '404 는 지금처럼 셈');
  assert.equal(G.take(res(LIVE + '/next/a.svg', 200)), false);
  assert.equal(G.heldN, 2);
  assert.equal(G.hold(msg(LF('429 ()'), LIVE + '/next/roman-art/43.svg')), true, '뒤에 온 같은 줄도 맡음');
  const V = await G.verify();
  assert.equal(V.n, 2); assert.equal(V.lines, 1);
  assert.deepEqual(V.ok.map(x => x[0]), ['/next/roman-art/43.svg']);
  assert.deepEqual(V.bad.map(x => x[0]), ['/next/never.svg']);
});

test('③ 끝 다시 받기 — 쪽 문서는 다시 열어 받았으면 그것으로 · 그 밖은 다시 받아 봄 · 못 받으면 bad', async () => {
  const asked = [];
  const G = blockGuard(LIVE, {fetcher: async u => { asked.push(u); if (/forever/.test(u)) throw new Error(u.replace(LIVE, '') + ' HTTP 429 · 6번 받아 봄'); return 'ok'; }});
  G.blocked(res(LIVE + '/su/?v=1', 403, 'GET', 'document'));
  G.hold(msg(LF('403 ()'), LIVE + '/su/?v=1#/r/t'));
  G.blocked(res(LIVE + '/su/?v=2', 200, 'GET', 'document')); // 3초 뒤 다시 연 쪽 = 제대로 받음
  G.blocked(res(LIVE + '/media/a.svg', 429)); G.hold(msg(LF('429 ()'), LIVE + '/media/a.svg'));
  G.blocked(res(LIVE + '/media/forever.svg', 429)); G.hold(msg(LF('429 ()'), LIVE + '/media/forever.svg'));
  const V = await G.verify();
  assert.equal(V.n, 3); assert.equal(V.lines, 3);
  assert.deepEqual(V.ok.map(x => x[0]).sort(), ['/media/a.svg', '/su/?v=1']);
  assert.deepEqual(V.bad.map(x => x[0]), ['/media/forever.svg']);
  assert.match(V.bad[0][1], /^HTTP 429 → \/media\/forever\.svg HTTP 429/);
  assert.ok(!asked.includes(LIVE + '/su/?v=1'), '다시 열어 받은 쪽 문서는 다시 받지 않음');
  const S = G.summary(V);
  assert.equal(S.blocked, 3); assert.equal(S.held, 3); assert.equal(S.ok, 2); assert.equal(S.bad.length, 1);
});

test('③ 쪽 문서가 끝까지 안 열렸으면 다시 받아 봄 · 시간이 넘으면 남은 것은 bad', async () => {
  const G = blockGuard(LIVE, {fetcher: async () => { throw new Error('/su/?v=1 HTTP 403 · 6번 받아 봄'); }});
  G.blocked(res(LIVE + '/su/?v=1', 403, 'GET', 'document')); G.hold(msg(LF('403 ()'), LIVE + '/su/?v=1'));
  const V = await G.verify();
  assert.equal(V.bad.length, 1); assert.match(V.bad[0][1], /^HTTP 403 → /);
  const H = blockGuard(LIVE, {fetcher: async () => 'ok'});
  for (const k of ['a', 'b', 'c']) { H.blocked(res(LIVE + '/' + k + '.svg', 503)); H.hold(msg(LF('503 ()'), LIVE + '/' + k + '.svg')); }
  const W = await H.verify({total: -1, n: 1});
  assert.equal(W.ok.length, 0); assert.equal(W.bad.length, 3);
  assert.ok(W.bad.every(x => /시간이 모자라/.test(x[1])));
  const E = blockGuard(LIVE);
  assert.deepEqual(await E.verify(), {n: 0, lines: 0, ok: [], bad: [], sec: 0}, '맡은 것 없으면 바로 끝');
});
