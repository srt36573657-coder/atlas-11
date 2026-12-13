// 서버 막힘 지킴 시험(주문 1213-1951 — 사장님 2026-12-13 19:51 「응」 = 「큰 시험이 서버 막힘에 걸리지 않게, 막히면 다시 받아 보게」)
//   scripts/atlas11/next/net.mjs blockGuard — 브라우저 없이 가짜 응답 · 가짜 오류 줄로 맞댐
//   ① 막힘 = 이 사이트 · GET · 403(진짜 사이트만) · 429 · 502 · 503 · 504 · 망 끊김 — 404 · 500 · POST · 다른 곳 · ERR_FAILED(검사가 일부러 막음) · ERR_ABORTED 는 막힘 아님
//   ② 맡기 = 막힌 응답 뒤에 온 같은 주소 · 같은 번호의 「Failed to load resource」 줄만 — 앱이 낸 글 · 다른 번호 · 응답 없는 줄은 맡지 않음(지금처럼 셈)
//   ③ 끝 다시 받기 = 쪽 문서는 그 브라우저가 같은 길을 제대로 받았으면 그것으로 · 그 밖은 다시 받아 봄 · 못 받으면 bad · 시간 넘으면 남은 것 bad
import test from 'node:test';
import assert from 'node:assert/strict';
import {blockGuard, guard, guardEnd} from '../../scripts/atlas11/next/net.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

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

// ── 주문 1213-2359 — 사장님 2026-12-13(서울) 23:59 「응」 = 「다음으로 큰 시험의 다른 검사들도 막히면 다시 받게 할까요?」 ──
test('④ holdErr — 막힌 모듈 때문에 난 pageerror 만 맡음(그 밖은 셈)', () => {
  const G = blockGuard(LIVE), u = LIVE + '/next/p-why.js?v=9';
  assert.equal(G.holdErr(new Error('Failed to fetch dynamically imported module: ' + u)), false, '막힘이 적히기 전');
  G.blocked(res(u, 429, 'GET', 'script'));
  assert.equal(G.holdErr(new Error('Failed to fetch dynamically imported module: ' + u)), true);
  assert.equal(G.holdErr({message: 'TypeError: x is not a function'}), false, '앱 오류');
  assert.equal(G.holdErr(new Error('Failed to fetch dynamically imported module: ' + LIVE + '/next/gone.js')), false, '막힘이 아닌 주소(404 모듈 같은 것)');
  assert.equal(G.heldN, 1);
});

test('⑤ 쪽 열기 다시 열기 — 막힌 답이면 쉬고 다시 엶(reload) · 받아지면 그 답 · 세 번 넘게 막히면 막힌 답 그대로 · 404 · 다른 곳 · # 열기는 그대로', async () => {
  const G = blockGuard(LIVE, {gotoWait: [1, 1, 1]});
  const fake = (first, ...more) => { const q = {n: 0, url: null}; q.goto = async u => { q.url = u; return first === null ? null : res(u, first, 'GET', 'document'); }; q.reload = async () => { q.n++; const st = more.shift(); return st === undefined ? null : res(q.url, st, 'GET', 'document'); }; return q; };
  const p = fake(403, 403, 200); G.page(p);
  assert.equal((await p.goto(LIVE + '/su/?v=1#/k')).status(), 200); assert.equal(p.n, 2, '다시 열기 두 번(reload)');
  assert.deepEqual(G.summary(null).goto, {retry: 2, ok: 1, still: 0});
  const p2 = fake(429, 429, 429, 429); G.page(p2);
  assert.equal((await p2.goto(LIVE + '/next/')).status(), 429, '끝까지 막히면 막힌 답 그대로(검사는 그대로 실패)'); assert.equal(p2.n, 3);
  assert.deepEqual(G.summary(null).goto, {retry: 5, ok: 1, still: 1});
  const p3 = fake(404); G.page(p3);
  assert.equal((await p3.goto(LIVE + '/x')).status(), 404); assert.equal(p3.n, 0);
  const p4 = fake(null); G.page(p4);
  assert.equal(await p4.goto(LIVE + '/next/#/k'), null, '# 만 바뀐 열기(답 없음)'); assert.equal(p4.n, 0);
  const p5 = fake(503); G.page(p5);
  assert.equal((await p5.goto('https://other.example/')).status(), 503, '다른 곳은 그대로'); assert.equal(p5.n, 0);
  const p6 = fake(403); G.page(p6);
  assert.equal((await p6.goto(LIVE + '/su/')).status(), 403, '다시 열기가 답을 못 주면 막힌 답 그대로'); assert.equal(p6.n, 1);
  const L = blockGuard(LOCAL, {gotoWait: [1]}), q = fake(403, 200); L.page(q);
  assert.equal((await q.goto(LOCAL + '/su/')).status(), 403); assert.equal(q.n, 0, '시험 서버 403 은 막힘 아님');
});

test('⑥ guard — 새 칸 · 새 쪽마다 지킴이 한 번씩 붙음 · guardEnd 는 못 받은 것만 실패로', async () => {
  const ev = [], mkPage = () => ({goto: async u => res(u, 200, 'GET', 'document')});
  const mkCtx = () => ({on: n => ev.push(n), newPage: async () => mkPage()});
  const browser = {newContext: async () => mkCtx(), newPage: async () => { const c = mkCtx(), q = mkPage(); q.context = () => c; return q; }};
  const G = guard(browser, LIVE, {fetcher: async u => { if (/never/.test(u)) throw new Error('HTTP 429'); return 'ok'; }});
  const c = await browser.newContext(); assert.equal(c._bg, true); assert.deepEqual(ev, ['response', 'requestfailed']);
  G.ctx(c); assert.deepEqual(ev, ['response', 'requestfailed'], '두 번 붙지 않음');
  const p = await c.newPage(); assert.equal(p._bg, true);
  const q = await browser.newPage(); assert.equal(q._bg, true); assert.equal(q.context()._bg, true);
  const F = [];
  assert.equal((await guardEnd(G, (k, x) => F.push([k, x]))).held, 0); assert.equal(F.length, 0, '맡은 것 없으면 실패 없음');
  G.take(res(LIVE + '/next/never.svg', 429)); G.take(res(LIVE + '/next/a.svg', 503));
  const S = await guardEnd(G, (k, x) => F.push([k, x]));
  assert.equal(F.length, 1); assert.match(F[0][0], /^서버 막힘/); assert.match(F[0][1], /맡은 2개 가운데 못 받은 1개/);
  assert.equal(S.ok, 1); assert.equal(S.bad.length, 1);
});

test('⑦ 큰 시험 쪽 검사 모두 — 서버 막힘 지킴을 씀(화면 오류 줄 · pageerror · 400 넘는 응답 · 끝 다시 받기)', () => {
  const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../scripts/atlas11/next');
  const files = fs.readdirSync(DIR).filter(f => /^(check_.*|next_check|next_en_check)\.mjs$/.test(f) && !['check_changed.mjs', 'check_essence.mjs'].includes(f));
  assert.ok(files.length >= 24, '검사 수 ' + files.length);
  for (const f of files) {
    const s = fs.readFileSync(path.join(DIR, f), 'utf8');
    if (!/chromium\.(launch|connect)\(/.test(s)) continue;
    assert.match(s, /import \{[^}]*\bguard\b[^}]*\} from '\.\/net\.mjs'/, f + ' — guard 를 들여옴');
    assert.match(s, /(=|\?) (guard|blockOn)\((b|B|browser), (base|BASE|B)\)/, f + ' — 브라우저에 지킴을 씌움');
    assert.ok(/guardEnd\(/.test(s) || /\.verify\(\)/.test(s), f + ' — 끝에 다시 받아 봄');
    for (const line of s.split('\n')) {
      if (line.includes("on('console'") && /push\(/.test(line)) assert.ok(/\.hold\(m\)/.test(line) || /!\/Failed to load resource\//.test(line), f + ' — 화면 오류 줄 셈에 hold: ' + line.trim().slice(0, 90));
      if (line.includes("on('pageerror'")) assert.ok(/holdErr\(/.test(line), f + ' — pageerror 에 holdErr: ' + line.trim().slice(0, 90));
      if (line.includes("on('response'") && /(_errs|badRes)\.push/.test(line)) assert.ok(/take\(r\)/.test(line), f + ' — 400 넘는 응답 셈에 take: ' + line.trim().slice(0, 90));
    }
  }
});

