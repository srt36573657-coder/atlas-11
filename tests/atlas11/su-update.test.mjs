// 업데이트 단추(주문 1214-1007 · 사장님 2026-12-14(서울) 10:07 「업데이트 버튼을 맨 상단에 제가 만들어 줘. 그러면 그 그 업데이트 버튼을면 손자병법에서 업데이트 해야 되는 게 다 업데이트 될 수 있도록 해.」 · 10:18 「응」)
//   ① 서버 lib/atlas11/su-view.mjs /api/su-view/update(GET 누구나 · POST 비번 · 3분 안 또 누름 = 앞의 것)
//   ② 깃허브 쪽 scripts/atlas11/next/su_update.mjs(살피기 · 맡기 · 다 받음 · 실린 때) · 작업 파일 atlas11-su-update.yml · atlas11-su-now.yml ask
//   ③ 화면 site/su/su-update-core.js(모습 · 글) · su-sonja-top.js 도구 줄 셋째 단추 · index.html · su-sonja.css · 영어판
//   시험 비번 2468 은 진짜가 아님 — 진짜 비번 숫자는 어디에도 적지 않음(지문에 맞는 수를 찾아 새 파일에 없는지만 봄 · 찾은 수는 남기지 않음)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {handleSuView, VIEW_PIN_SALT, VIEW_PIN_SHA256, UPDATE_SCHEMA, UPDATE_AGAIN_MS, cleanAsk} from '../../lib/atlas11/su-view.mjs';
import {memoryStore} from '../../lib/atlas11/letter.mjs';
import {decide, done, build, marketTime, seoul, cleanLast, suUpdateBuild, readLast, readBuilt, writeLast, RETRY_MS, TRIES, FILE, FILE_BUILT, SCHEMA, runOnce, ghArgs, readAsk, gitPush} from '../../scripts/atlas11/next/su_update.mjs';
import {UPD_API, UPD_ME, UPD_DATA, UPD_PIN_LS, UPD_OWNER_LS, UPD_PIN_RE, UPD_RUN_MS, UPD_SHOW_MS, UPD_T, updState, hmKo, doneSay} from '../../site/su/su-update-core.js';
import {PIN_LS, OWNER_LS, PIN_RE, VIEW_API} from '../../site/su/su-view-core.js';
import {EX} from '../../site/su/su-en-dict.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const src = f => fs.readFileSync(path.join(root, f), 'utf8');
const node = s => createHash('sha256').update(s, 'utf8').digest('hex');
const TPIN = '2468', THASH = node(VIEW_PIN_SALT + TPIN), KEY = 'test-owner-key-for-su-update-0001', KHASH = node(KEY);
const call = (s, iso, method, p, {pin = null, key = null} = {}) => handleSuView(new Request('https://x.test' + p, {method,
  headers: {...(pin != null ? {'x-atlas-pin': pin} : {}), ...(key ? {'x-atlas-owner': key} : {})}}), {store: s, now: () => new Date(iso), ownerHash: KHASH, pinHash: THASH});
const T0 = '2026-12-14T01:20:00.000Z'; // 한국 10:20(월)

test('① 서버 — GET /update 누구나(누른 때만) · POST 는 비번 또는 열쇠 · 3분 안 또 누름은 앞의 것 · 넘으면 새로', async () => {
  const s = memoryStore();
  let r = await call(s, T0, 'GET', '/api/su-view/update'), j = await r.json();
  assert.equal(r.status, 200); assert.equal(j.schema, UPDATE_SCHEMA); assert.equal(j.asked, null); assert.equal(j.now, T0);
  assert.equal(r.headers.get('cache-control'), 'no-store');
  r = await call(s, T0, 'POST', '/api/su-view/update'); assert.equal(r.status, 403, '비번 없음');
  r = await call(s, T0, 'POST', '/api/su-view/update', {pin: '1111'}); assert.equal(r.status, 403, '틀린 비번');
  r = await call(s, T0, 'POST', '/api/su-view/update', {pin: TPIN}); j = await r.json();
  assert.equal(r.status, 200); assert.equal(j.asked, T0); assert.equal(j.again, false);
  r = await call(s, '2026-12-14T01:22:59.000Z', 'POST', '/api/su-view/update', {pin: TPIN}); j = await r.json();
  assert.equal(j.asked, T0, '3분 안 — 앞의 것 그대로'); assert.equal(j.again, true);
  r = await call(s, '2026-12-14T01:23:01.000Z', 'POST', '/api/su-view/update', {key: KEY}); j = await r.json();
  assert.equal(j.asked, '2026-12-14T01:23:01.000Z', '3분 넘음 — 새로(옛 사장님 열쇠도)'); assert.equal(j.again, false);
  r = await call(s, '2026-12-14T01:24:00.000Z', 'GET', '/api/su-view/update'); j = await r.json();
  assert.equal(j.asked, '2026-12-14T01:23:01.000Z'); assert.deepEqual(Object.keys(j).sort(), ['asked', 'now', 'schema'], '누른 사람 · 기기 · 비번 표시 없음');
  assert.equal(UPDATE_AGAIN_MS, 180000);
  assert.equal((await call(s, T0, 'PUT', '/api/su-view/update', {pin: TPIN})).status, 405);
  assert.equal((await call(s, T0, 'GET', '/api/su-view/updatex')).status, 404);
  assert.deepEqual(cleanAsk({asked: 'x'}), {asked: null, n: 0}); assert.deepEqual(cleanAsk(null), {asked: null, n: 0});
  const s2 = memoryStore(); await s2.setJSON('views', {schema: 'su-view-1', days: {}});
  r = await call(s2, '2026-12-14T06:00:00.000Z', 'POST', '/api/su-view/update', {pin: TPIN}); assert.equal(r.status, 200, '오늘 단추 닫힌 때(오후 3시)도 업데이트는 됨');
});

test('② 살피기 — 누른 것 없음 · 새로 누름(장날 08:55 ~ 16:10 = 지금 시장 받기 · 그 밖 = 올리기만) · 하는 중 · 30분 넘으면 한 번 더 · 두 번까지', () => {
  const now = Date.parse(T0);
  assert.equal(decide(null, null, now).act, 'none');
  let r = decide(T0, null, now);
  assert.equal(r.act, 'now'); assert.equal(r.last.claimed, T0); assert.equal(r.last.tries, 1); assert.equal(r.last.how, 'now'); assert.equal(r.last.asked, null, '지금 시장 받기가 「다 받음」을 적음');
  const l1 = r.last;
  assert.equal(decide(T0, l1, now + 5 * 60e3).act, 'none', '맡아서 하는 중'); assert.equal(decide(T0, l1, now + 5 * 60e3).why, '맡아서 하는 중');
  r = decide(T0, l1, now + RETRY_MS + 60e3); assert.equal(r.act, 'now'); assert.equal(r.last.tries, 2, '30분 넘어 한 번 더');
  assert.equal(decide(T0, r.last, now + 2 * RETRY_MS + 120e3).act, 'none', '두 번까지'); assert.equal(TRIES, 2);
  const d = done(l1, T0, now + 3 * 60e3); assert.equal(d.asked, T0);
  assert.equal(decide(T0, d, now + 10 * 60e3).act, 'none'); assert.equal(decide(T0, d, now + 10 * 60e3).why, '다 받음');
  const T1 = '2026-12-14T01:40:00.000Z'; r = decide(T1, d, Date.parse(T1) + 60e3); assert.equal(r.act, 'now', '다 받은 뒤 또 누름 = 새로');
  // 장이 아닐 때 — 받을 값이 없어 올리기만 · 맡을 때 「다 받음」도
  const sat = '2026-12-19T01:00:00.000Z', night = '2026-12-14T14:00:00.000Z';
  for (const x of [sat, night, '2026-12-13T23:54:00.000Z' /* 08:54 */, '2026-12-14T07:11:00.000Z' /* 16:11 */]) { r = decide(x, null, Date.parse(x)); assert.equal(r.act, 'site', x); assert.equal(r.last.asked, x); }
  for (const x of ['2026-12-13T23:55:00.000Z' /* 08:55 */, '2026-12-14T07:10:00.000Z' /* 16:10 */]) assert.equal(decide(x, null, Date.parse(x)).act, 'now', x);
  assert.equal(marketTime(Date.parse('2026-12-20T03:00:00.000Z')), false, '일요일'); assert.deepEqual(seoul(Date.parse(T0)), {wd: 1, hm: '10:20', day: '2026-12-14'});
  assert.deepEqual(Object.keys(cleanLast(null)).sort(), ['asked', 'claimed', 'claimedAt', 'doneAt', 'how', 'schema', 'tries']);
  assert.equal(cleanLast({claimed: 'nope', tries: -1, how: 'x'}).claimed, null);
  assert.equal(done({asked: T1}, T0, now).asked, T1, '더 옛 누름은 그대로');
});

test('② 실린 때 — 「다 받음」이 처음 실린 올리기만 built 를 적음 · 다음 올리기는 그대로 · 화면 자료 su/data/update.json', async () => {
  const t1 = Date.parse('2026-12-14T01:30:00.000Z'), t2 = Date.parse('2026-12-14T02:30:00.000Z');
  let r = build({asked: T0}, null, t1); assert.deepEqual(r.view, {schema: SCHEMA, asked: T0, built: '2026-12-14T01:30:00.000Z'});
  r = build({asked: T0}, r.built, t2); assert.equal(r.view.built, '2026-12-14T01:30:00.000Z', '다음 올리기 — 그대로');
  r = build({asked: '2026-12-14T02:00:00.000Z'}, r.built, t2); assert.equal(r.view.built, '2026-12-14T02:30:00.000Z', '새 「다 받음」 — 새로');
  assert.deepEqual(build(null, null, t1).view, {schema: SCHEMA, asked: null, built: null});
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'su-update-')), dist = path.join(dir, 'dist');
  let v = await suUpdateBuild({rootDir: dir, dist, now: t1});
  assert.deepEqual(v, {schema: SCHEMA, asked: null, built: null}); assert.equal(fs.existsSync(path.join(dir, FILE_BUILT)), false, '누른 것 없으면 built.json 을 만들지 않음');
  await writeLast(dir, done(null, T0, t1));
  v = await suUpdateBuild({rootDir: dir, dist, now: t1}); assert.equal(v.built, '2026-12-14T01:30:00.000Z');
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dist, 'su/data/update.json'), 'utf8')), v);
  assert.equal((await readBuilt(dir)).built, '2026-12-14T01:30:00.000Z'); assert.equal((await readLast(dir)).asked, T0);
  v = await suUpdateBuild({rootDir: dir, dist, now: t2}); assert.equal(v.built, '2026-12-14T01:30:00.000Z', '다음 올리기 — 그대로');
  assert.equal(FILE, 'reports/atlas11/su-update/last.json'); assert.equal(FILE_BUILT, 'reports/atlas11/su-update/built.json');
  const pk = src('scripts/atlas11/package.mjs'); assert.match(pk, /suUpdateBuild\(\{rootDir: root, dist\}\)/, 'package.mjs 가 올릴 때마다 씀');
});

test('② 작업 파일 — 지킴이(5시간 40분 · 1분마다 · 끝나면 다음 지킴이) · 예약은 한 시간마다 다시 켜기만 · 장날 = 지금 시장 받기(ask) · 아니면 올리기 · 지금 시장 받기는 ask 가 있으면 「다 받음」 · 지킴이가 없으면 켬 · 매일 · 저녁 파일은 그대로', () => {
  const w = src('.github/workflows/atlas11-su-update.yml');
  assert.match(w, /cron: '17 \* \* \* \*'/); assert.match(w, /concurrency:\n {2}group: atlas11-su-update\n {2}cancel-in-progress: false/);
  assert.match(w, /timeout-minutes: 355/); assert.match(w, /su_update\.mjs --site https:\/\/aaa7377\.com --watch 340 --every 60/); assert.match(w, /TEST_ASK: \$\{\{ inputs\.test_ask \}\}/);
  assert.match(w, /if: \$\{\{ !cancelled\(\) && inputs\.test_ask == '' \}\}/); assert.match(w, /run: for i in 1 2 3; do gh workflow run atlas11-su-update\.yml --ref main && exit 0; sleep \$\(\(i \* 10\)\); done; exit 1\n/);
  assert.ok(!/secrets\./.test(w), '비밀 값 0(사이트 읽기는 열쇠 없음)');
  const n = src('.github/workflows/atlas11-su-now.yml');
  assert.match(n, /inputs:\n {6}# 업데이트 단추[^\n]*\n {6}ask:\n/); assert.match(n, /if \[ -n "\$ASK" \]; then node scripts\/atlas11\/next\/su_update\.mjs --done "\$ASK" && git add reports\/atlas11\/su-update\/; fi/);
  assert.match(n, /ASK: \$\{\{ inputs\.ask \}\}/); assert.match(n, /gh workflow run atlas11-site\.yml --ref main -f reason="지금 시장/);
  assert.match(n, /- name: 업데이트 단추 지킴이 살피기\(없으면 켬\)\n {8}continue-on-error: true/); assert.match(n, /gh run list --workflow atlas11-su-update\.yml/);
  for (const f of ['atlas11-daily.yml', 'atlas11-evening.yml']) assert.ok(!/su-update|su_update/.test(src('.github/workflows/' + f)), f + ' 그대로(규칙 7)');
});

test('② 한 번 살피기(runOnce) — 새로 누름이면 저장소를 새로 받아 다시 보고 · 맡음을 넣고 · 누름 · 다른 작업이 「다 받음」을 넣었으면 누르지 않음', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'su-update-run-')), calls = [], logs = [];
  const run = async (cmd, args) => { calls.push([cmd, ...args].join(' ')); if (cmd === 'git' && args.includes('diff')) throw new Error('있음'); return ''; };
  let r = await runOnce({root: dir, ask: null, now: Date.parse(T0), run, log: x => logs.push(x)}); assert.equal(r.act, 'none'); assert.equal(calls.length, 0, '누른 것 없음 — 아무것도 안 함');
  r = await runOnce({root: dir, ask: T0, now: Date.parse(T0) + 60e3, run, log: x => logs.push(x)});
  assert.equal(r.act, 'now'); assert.equal((await readLast(dir)).claimed, T0);
  assert.deepEqual(calls.map(c => c.replace(dir, 'R')), ['git -C R pull --rebase -q', 'git -C R add reports/atlas11/su-update/', 'git -C R diff --cached --quiet', 'git -C R commit -q -m atlas11 업데이트 단추 맡음 ' + T0 + ' [skip ci]', 'git -C R pull --rebase -q', 'git -C R push -q', 'gh workflow run atlas11-su-now.yml --ref main -f ask=' + T0]);
  calls.length = 0; r = await runOnce({root: dir, ask: T0, now: Date.parse(T0) + 120e3, run}); assert.equal(r.act, 'none'); assert.equal(calls.length, 0, '맡아서 하는 중 — 아무것도 안 함');
  // 30분 뒤 — 받아 보니 지금 시장 받기가 「다 받음」을 넣었음 → 누르지 않음
  const T2 = '2026-12-14T03:00:00.000Z', dir2 = fs.mkdtempSync(path.join(os.tmpdir(), 'su-update-run2-'));
  await writeLast(dir2, decide(T2, null, Date.parse(T2)).last); calls.length = 0;
  const run2 = async (cmd, args) => { calls.push(cmd + ' ' + args.slice(2).join(' ')); if (args.includes('pull')) await writeLast(dir2, done(await readLast(dir2), T2, Date.parse(T2) + 5 * 60e3)); return ''; };
  r = await runOnce({root: dir2, ask: T2, now: Date.parse(T2) + RETRY_MS + 60e3, run: run2}); assert.equal(r.act, 'none'); assert.equal(r.why, '다 받음'); assert.deepEqual(calls, ['git pull --rebase -q'], '받아 보고 그침');
  assert.deepEqual(ghArgs('site', T0, Date.parse('2026-12-14T14:05:00.000Z')), ['workflow', 'run', 'atlas11-site.yml', '--ref', 'main', '-f', 'reason=업데이트 단추 23:05']);
  assert.deepEqual(await readAsk('https://x.test', async () => ({asked: T0})), {ask: T0, ok: true}); assert.deepEqual(await readAsk('https://x.test', async () => ({asked: 'nope'})), {ask: null, ok: true});
  assert.equal((await readAsk('https://x.test', async () => { throw new Error('/api/su-view/update 403'); })).ok, false);
  const pushes = []; assert.equal(await gitPush('R', 'm', async (c, a) => { pushes.push(a.slice(2).join(' ')); return ''; }), 'same', '넣을 것 없으면 커밋 없음'); assert.deepEqual(pushes, ['add reports/atlas11/su-update/', 'diff --cached --quiet']);
  // 못 넣으면(늘 부딪힘) 받은 그대로 되돌리고 그침 — 누르지 않음 · 다음 1분에 처음부터
  const dir3 = fs.mkdtempSync(path.join(os.tmpdir(), 'su-update-run3-')), c3 = [];
  const run3 = async (cmd, args) => { c3.push(cmd + ' ' + args.slice(2).join(' ')); if (args.includes('diff') || args.includes('push')) throw new Error('부딪힘'); return ''; };
  const realTimeout = globalThis.setTimeout; globalThis.setTimeout = (f) => realTimeout(f, 0);
  try { await assert.rejects(runOnce({root: dir3, ask: T0, now: Date.parse(T0) + 60e3, run: run3, log: () => {}}), /맡은 표시 넣기 실패/); } finally { globalThis.setTimeout = realTimeout; }
  assert.equal(c3.filter(c => c.startsWith('git push')).length, 5, '다섯 번 해 봄'); assert.equal(c3.at(-1), 'git reset -q --hard @{u}'); assert.ok(!c3.some(c => c.startsWith('gh ')), '못 넣으면 누르지 않음');
  // 누르기가 한 번 안 되면 다시 — 두 번째에 됨
  const dir4 = fs.mkdtempSync(path.join(os.tmpdir(), 'su-update-run4-')); let gh = 0;
  globalThis.setTimeout = (f) => realTimeout(f, 0);
  try { const r4 = await runOnce({root: dir4, ask: T0, now: Date.parse(T0) + 60e3, run: async (cmd, args) => { if (args.includes('diff')) throw new Error('있음'); if (cmd === 'gh' && ++gh === 1) throw new Error('잠깐 안 됨'); return ''; }, log: () => {}}); assert.equal(r4.act, 'now'); assert.equal(gh, 2); }
  finally { globalThis.setTimeout = realTimeout; }
});

test('③ 화면 셈 — 모습 넷(없음 · 하는 중 · 한 번 더 · 다 됐어요) · 한국 때 · 오늘 단추와 같은 비번 자리 · 글 30자 안 · 「%」 0', () => {
  const now = Date.parse('2026-12-14T01:35:00.000Z');
  assert.deepEqual(updState(null, null, now), {state: 'none', text: ''});
  assert.deepEqual(updState(T0, null, now), {state: 'run', text: UPD_T.run});
  assert.deepEqual(updState(T0, {asked: T0, built: null}, now), {state: 'run', text: UPD_T.run}, '다 받았지만 아직 안 실림');
  assert.deepEqual(updState(T0, {asked: '2026-12-13T01:00:00.000Z', built: '2026-12-13T01:20:00.000Z'}, now), {state: 'run', text: UPD_T.run}, '실린 것은 옛 누름');
  assert.deepEqual(updState(T0, null, Date.parse(T0) + UPD_RUN_MS + 1), {state: 'late', text: UPD_T.late});
  const B = '2026-12-14T01:32:00.000Z';
  assert.deepEqual(updState(T0, {asked: T0, built: B}, now, Date.parse(T0)), {state: 'done', text: '다 됐어요 · 오전 10시 32분. 새로 열면 새 값이 보여요.'});
  assert.deepEqual(updState(T0, {asked: T0, built: B}, now, now), {state: 'done', text: '다 됐어요 · 오전 10시 32분.'}, '실린 뒤에 연 쪽');
  assert.deepEqual(updState(T0, {asked: T0, built: B}, Date.parse(B) + UPD_SHOW_MS + 1), {state: 'none', text: ''}, '3시간 지나면 안 보임');
  assert.equal(hmKo(Date.parse('2026-12-14T06:00:00.000Z')), '오후 3시'); assert.equal(hmKo(Date.parse('2026-12-14T15:05:00.000Z')), '오전 12시 5분');
  assert.equal(doneSay(Date.parse(B), false), '다 됐어요 · 오전 10시 32분.');
  assert.equal(UPD_PIN_LS, PIN_LS); assert.equal(UPD_OWNER_LS, OWNER_LS); assert.equal(String(UPD_PIN_RE), String(PIN_RE)); assert.equal(UPD_API, VIEW_API + '/update'); assert.equal(UPD_ME, VIEW_API + '/me');
  assert.equal(UPD_DATA, '/su/data/update.json'); assert.equal(UPD_T.btn, '업데이트');
  for (const [k, t] of Object.entries(UPD_T)) {
    assert.ok(!/%|[A-Za-z]/.test(t), k + ' — 「%」 · 영어 글자 0');
    for (const sen of t.split(/(?<=[.?!])\s+/)) assert.ok(sen.replace(/\s/g, '').length <= 30, k + ' — 한 문장 30자 안: ' + sen);
  }
});

test('③ 도구 줄 셋째 단추 — su-sonja-top.js · 먼저 칠하는 index.html · 꾸밈(48 · 17 · 숨김 · 좁은 화면) · 비번이 든 휴대폰만 모습 줄 · 글 속 style 0', () => {
  const t = src('site/su/su-sonja-top.js'), i = src('site/su/index.html'), c = src('site/su/su-sonja.css');
  assert.match(t, /return h\('div', \{class: 'sj-tbar', role: 'group', 'aria-label': TOOLS_LABEL\}, big, say, \.\.\.updBar\(\)\);/);
  assert.match(t, /export const TOOLS_LABEL = '보기 도구 — 글씨 크게 · 읽어 주기 · 업데이트';/);
  assert.match(t, /h\('button', \{class: 'sj-tb sj-upd', type: 'button', 'aria-label': UPD_T\.aria, text: UPD_T\.btn\}\)/);
  assert.match(t, /if \(pin\(\) \|\| key\(\)\) look\(\); \/\/ 비번이 든 휴대폰만 모습을 봄/);
  assert.match(t, /fetch\(UPD_API, \{method: 'POST', cache: 'no-store', headers: heads\(\)\}\)/); assert.match(t, /fetch\(UPD_ME, \{cache: 'no-store', headers: \{'x-atlas-pin': k\}\}\)/);
  assert.ok(!/innerHTML|\.style\.|style:/.test(t.slice(t.indexOf('function updBar'), t.indexOf('return [upd, box, say];'))), '글 속 style · innerHTML 0');
  assert.ok(i.includes('<button class="sj-tb sj-upd" type="button" aria-label="업데이트 — 손자병법 값과 화면을 새로">업데이트</button></div>'), 'index.html 먼저 칠하는 도구 줄도 셋째 단추');
  assert.ok(i.includes('aria-label="보기 도구 — 글씨 크게 · 읽어 주기 · 업데이트"'));
  assert.match(c, /\.sj-tbar > \.sj-updkr\[hidden\], html\.sj-on #su > \.sj-tbar > \.sj-updst\[hidden\] \{ display: none; \}/);
  assert.match(c, /\.sj-updkr > \.sj-updk \{[^}]*min-height: 48px;[^}]*font-size: var\(--j4-small, 1\.0625rem\);/);
  assert.match(c, /\.sj-updkr > \.sj-updkb \{[^}]*min-height: 48px;/); assert.match(c, /\.sj-updst \{ flex-basis: 100%;[^}]*color: #636366; \}/);
  assert.match(c, /@media \(max-width: 380px\) \{ html\.sj-on #su > \.sj-tbar > \.sj-tb \{ padding: 0 12px; \} \}/);
});

test('③ 영어판 — 단추 글 · 모습 글 모두 짝 · 「다 됐어요 · 오전 10시 32분.」 규칙', async () => {
  for (const t of [UPD_T.btn, UPD_T.aria, UPD_T.run, UPD_T.sent, UPD_T.again, UPD_T.late, UPD_T.fail, UPD_T.keyIn, UPD_T.keyGo, UPD_T.keySay, UPD_T.keyBad, UPD_T.keyNo, '보기 도구 — 글씨 크게 · 읽어 주기 · 업데이트'])
    assert.ok(typeof EX[t] === 'string' && /[A-Za-z]/.test(EX[t]) && !/[가-힣]/.test(EX[t]), '영어 짝 — ' + t);
  const en = src('site/su/su-en.js');
  const m = /\[\/\^다 됐어요 · \(오전\|오후\)[^\n]+/.exec(en); assert.ok(m, '규칙 있음');
  const re = new RegExp(/\/\^(다 됐어요[^/]+)\$\//.exec(m[0])[1].replace(/\\\\/g, '\\') + '$');
  assert.ok(re.test('다 됐어요 · 오전 10시 32분.')); assert.ok(re.test('다 됐어요 · 오후 3시. 새로 열면 새 값이 보여요.'));
});

test('비번 숫자 0 — 새 파일 어디에도 진짜 비번 숫자가 없음(지문에 맞는 수를 찾아 맞댐 · 찾은 수는 남기지 않음)', () => {
  let pin = null; for (let n = 0; n < 1e4 && !pin; n++) { const t = String(n).padStart(4, '0'); if (node(VIEW_PIN_SALT + t) === VIEW_PIN_SHA256) pin = t; }
  assert.ok(pin, '지문에 맞는 네 자리가 있음'); assert.notEqual(pin, TPIN);
  const bare = new RegExp('(^|[^0-9a-f])' + pin + '([^0-9]|$)');
  for (const f of ['site/su/su-update-core.js', 'scripts/atlas11/next/su_update.mjs', '.github/workflows/atlas11-su-update.yml', 'tests/atlas11/su-update.test.mjs', 'docs/design/update-2026-12-14/order-1007.txt'])
    assert.ok(!bare.test(src(f).split(VIEW_PIN_SHA256).join('')), f + ' — 비번 숫자 0');
});
