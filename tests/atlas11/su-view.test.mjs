// 손자병법 오후 단추 셋(주문 1205-2005 · 사장님 2026-12-05(서울) 20:05 「내가 오후 3시에 매수 버튼을 클릭하개 만들어 …」 · 20:09 「응」) — lib/atlas11/su-view.mjs
//   읽기는 누구나(날마다 고른 것) · 쓰기는 사장님 열쇠 · 장날 14:00 ~ 15:20(한국 시각)만 · 그날 마지막으로 누른 것 · 단추 셋만
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {handleSuView, seoulNow, isOpen, cleanViews, VIEWS, WINDOW, SU_VIEW_SCHEMA} from '../../lib/atlas11/su-view.mjs';
import {memoryStore} from '../../lib/atlas11/letter.mjs';

const KEY = 'test-owner-key-for-su-view-0001', HASH = createHash('sha256').update(KEY).digest('hex');
const at = iso => () => new Date(iso);
const call = (store, now, method, path = '/api/su-view', body = null, key = null) => handleSuView(new Request('https://x.test' + path, {method, headers: {'content-type': 'application/json', ...(key ? {'x-atlas-owner': key} : {})}, body}), {store, now, ownerHash: HASH});

test('바탕 — 단추 셋 · 열리는 때 14:00 ~ 15:20 · 한국 시각 · 월 ~ 금', () => {
  assert.deepEqual([...VIEWS], ['up', 'flat', 'down']);
  assert.deepEqual({open: WINDOW.open, close: WINDOW.close}, {open: '14:00', close: '15:20'});
  assert.deepEqual(seoulNow(Date.parse('2026-12-07T05:30:00Z')), {day: '2026-12-07', hm: '14:30', wd: 1});
  assert.equal(isOpen(seoulNow(Date.parse('2026-12-07T04:59:00Z'))), false); // 13:59
  assert.equal(isOpen(seoulNow(Date.parse('2026-12-07T05:00:00Z'))), true); // 14:00
  assert.equal(isOpen(seoulNow(Date.parse('2026-12-07T06:20:00Z'))), true); // 15:20
  assert.equal(isOpen(seoulNow(Date.parse('2026-12-07T06:21:00Z'))), false); // 15:21
  assert.equal(isOpen(seoulNow(Date.parse('2026-12-05T05:30:00Z'))), false); // 토요일
});

test('쓰기 — 열쇠 없으면 403 · 닫힌 때 409 · 단추 셋 밖 400 · 열린 때 200 · 그날 마지막 것', async () => {
  const s = memoryStore(), open = at('2026-12-07T05:31:00Z');
  assert.equal((await call(s, open, 'POST', '/api/su-view', JSON.stringify({v: 'up'}))).status, 403);
  assert.equal((await call(s, open, 'POST', '/api/su-view', JSON.stringify({v: 'up'}), 'wrong-key-wrong-key-wrong')).status, 403);
  assert.equal((await call(s, at('2026-12-07T06:25:00Z'), 'POST', '/api/su-view', JSON.stringify({v: 'up'}), KEY)).status, 409);
  assert.equal((await call(s, open, 'POST', '/api/su-view', JSON.stringify({v: 'sideways'}), KEY)).status, 400);
  assert.equal((await call(s, open, 'POST', '/api/su-view', '{bad', KEY)).status, 400);
  const r1 = await call(s, open, 'POST', '/api/su-view', JSON.stringify({v: 'up'}), KEY), j1 = await r1.json();
  assert.equal(r1.status, 200); assert.deepEqual({day: j1.day, v: j1.v}, {day: '2026-12-07', v: 'up'});
  await call(s, at('2026-12-07T06:10:00Z'), 'POST', '/api/su-view', JSON.stringify({v: 'down'}), KEY);
  const g = await (await call(s, at('2026-12-07T07:00:00Z'), 'GET')).json();
  assert.equal(g.schema, SU_VIEW_SCHEMA); assert.equal(g.open, false); assert.equal(g.today, '2026-12-07');
  assert.deepEqual(g.days, {'2026-12-07': {v: 'down', at: '2026-12-07T06:10:00.000Z'}});
});

test('읽기 — 누구나 · 열쇠 · 기기 표시 없음 · /me 는 사장님 열쇠만 · 모르는 길 404', async () => {
  const s = memoryStore();
  await call(s, at('2026-12-08T05:00:00Z'), 'POST', '/api/su-view', JSON.stringify({v: 'flat'}), KEY);
  const g = await (await call(s, at('2026-12-08T05:10:00Z'), 'GET')).json();
  assert.equal(g.open, true); assert.deepEqual(Object.keys(g.days['2026-12-08']).sort(), ['at', 'v']);
  assert.ok(!JSON.stringify(g).includes(KEY) && !JSON.stringify(g).includes(HASH));
  assert.equal((await call(s, at('2026-12-08T05:10:00Z'), 'GET', '/api/su-view/me')).status, 403);
  assert.equal((await call(s, at('2026-12-08T05:10:00Z'), 'GET', '/api/su-view/me', null, KEY)).status, 200);
  assert.equal((await call(s, at('2026-12-08T05:10:00Z'), 'GET', '/api/su-view/x')).status, 404);
  assert.equal((await call(s, at('2026-12-08T05:10:00Z'), 'DELETE')).status, 405);
});

test('저장된 꼴 고르기 — 날 꼴 · 단추 셋 · 400일 넘은 것 뺌', () => {
  assert.deepEqual(cleanViews({days: {'2026-12-07': {v: 'up', at: 'x'}, 'bad': {v: 'up', at: 'x'}, '2026-12-08': {v: 'hold', at: 'x'}, '2024-01-01': {v: 'down', at: 'x'}}}, '2026-12-09'), {'2026-12-07': {v: 'up', at: 'x'}});
  assert.deepEqual(cleanViews(null), {});
});

test('올리기 작업 받기 — 같은 날은 사이트 것 · 사이트에 없는 날은 그대로 · 깨진 것은 그대로 · 못 받으면 파일을 안 고침', async () => {
  const {mergeViews} = await import('../../lib/atlas11/su-view.mjs');
  const {pullViews} = await import('../../scripts/atlas11/next/su_view_pull.mjs');
  assert.deepEqual(mergeViews({days: {'2026-12-07': {v: 'up', at: 'a'}, '2026-12-08': {v: 'flat', at: 'b'}}}, {schema: 'su-view-1', days: {'2026-12-08': {v: 'down', at: 'c'}, '2026-12-09': {v: 'sideways', at: 'd'}}}),
    {schema: SU_VIEW_SCHEMA, days: {'2026-12-07': {v: 'up', at: 'a'}, '2026-12-08': {v: 'down', at: 'c'}}});
  const fs = await import('node:fs'), os = await import('node:os'), path = await import('node:path');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'svp-')), f = path.join(dir, 'view.json');
  const fake = body => async () => ({ok: true, status: 200, json: async () => body});
  const r1 = await pullViews({file: f, fetchImpl: fake({schema: 'su-view-1', today: '2026-12-07', days: {'2026-12-07': {v: 'up', at: 'x'}}})});
  assert.deepEqual({ok: r1.ok, changed: r1.changed, n: r1.n, got: r1.got}, {ok: true, changed: true, n: 1, got: 1});
  assert.deepEqual(JSON.parse(fs.readFileSync(f, 'utf8')).days, {'2026-12-07': {v: 'up', at: 'x'}});
  const r2 = await pullViews({file: f, fetchImpl: fake({schema: 'su-view-1', days: {}})});
  assert.deepEqual({ok: r2.ok, changed: r2.changed, n: r2.n}, {ok: true, changed: false, n: 1}, '사이트에 없는 날도 그대로');
  const t0 = fs.statSync(f).mtimeMs;
  const r3 = await pullViews({file: f, fetchImpl: async () => { throw new Error('net down'); }});
  assert.equal(r3.ok, false); assert.equal(r3.why, 'net down'); assert.equal(fs.statSync(f).mtimeMs, t0);
  const r4 = await pullViews({file: f, fetchImpl: async () => ({ok: false, status: 500, json: async () => ({})})});
  assert.deepEqual({ok: r4.ok, why: r4.why}, {ok: false, why: 'http 500'});
  const r5 = await pullViews({file: f, fetchImpl: (u, o) => new Promise((res, rej) => o.signal.addEventListener('abort', () => { const e = new Error('aborted'); e.name = 'AbortError'; rej(e); })), timeoutMs: 30});
  assert.deepEqual({ok: r5.ok, why: r5.why}, {ok: false, why: 'timeout'});
  fs.rmSync(dir, {recursive: true});
});
