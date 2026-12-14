// 손자병법 365곳 = 꾀 일곱 새 365곳(주문 1212-1409 · 사장님 2026-12-12(서울) 14:09 「그걸 예전거 지우고 이번 새로운 365개로 올려」 · 14:20 「응」)
//   lib/atlas11/su-universe.mjs — 켜는 날 · 오늘까지 봉한 가장 늦은 장날의 365곳 · 판 만들기(buildBoard 그대로) · 지금 시장 받기 회사
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {suUniverseOf, suInputOf, suP7Of, buildSuView, suCodes, loadSuUniverse, officialCloses, suDayOf, suMetaOf, SU_U_CONFIG} from '../../lib/atlas11/su-universe.mjs';

const KINDS = ['g33', 'g23', 'g25', 'g31', 'g10', 'g05', 'g11'];
const cfg = {schema: 'atlas11-su-universe-1', rule: 'p7-pool', from: '2026-12-12', book: 'reports/atlas11/su21/pick7.json'};
const pool = codes => codes.map((c, i) => ({c, k: KINDS[i % 7], near: 0.5, keep: 0.5, px2: 20000}));
const bookOf = days => ({schema: 'su-pick7-book-1', kinds: KINDS, days: Object.fromEntries(Object.entries(days).map(([d, codes]) => [d, {day: d, at: d + 'T05:22:00Z', pool: pool(codes)}]))});

test('켜는 날 · 오늘까지 봉한 가장 늦은 장날 — 켜기 전 · 규칙이 다름 · 봉한 날 없음은 꺼짐 · 오늘 뒤 장날은 보지 않음', () => {
  const B = bookOf({'2026-12-11': ['000003', '000001', '000002'], '2026-12-14': ['000004', '000001', '000005']});
  assert.deepEqual(suUniverseOf(null, B, '2026-12-12'), {active: false, why: 'off'});
  assert.equal(suUniverseOf({...cfg, rule: 'x'}, B, '2026-12-12').active, false);
  assert.deepEqual(suUniverseOf(cfg, B, '2026-12-11'), {active: false, why: 'before', from: '2026-12-12'});
  assert.equal(suUniverseOf({...cfg, from: '2026-12-01'}, bookOf({}), '2026-12-12').why, 'no-pool');
  const U = suUniverseOf(cfg, B, '2026-12-13');
  assert.equal(U.active, true); assert.equal(U.day, '2026-12-11'); assert.deepEqual(U.codes, ['000001', '000002', '000003']);
  assert.deepEqual(U.by.g33, ['000003']); assert.deepEqual(U.by.g23, ['000001']); assert.deepEqual(U.by.g25, ['000002']); assert.deepEqual(U.kinds, KINDS);
  const U2 = suUniverseOf(cfg, B, '2026-12-14');
  assert.equal(U2.day, '2026-12-14', '그날 고르면 그날 것으로 또 바뀜'); assert.deepEqual(U2.codes, ['000001', '000004', '000005']);
  // 이상한 줄(번호 꼴 · 없는 꾀 · 겹침)은 뺌
  const B3 = {kinds: KINDS, days: {'2026-12-11': {pool: [{c: '000001', k: 'g33'}, {c: '000001', k: 'g23'}, {c: 'bad', k: 'g33'}, {c: '000002', k: 'g99'}]}}};
  assert.deepEqual(suUniverseOf(cfg, B3, '2026-12-12').codes, ['000001']);
});

test('판 입력 — 값 = atlas co(k0 · days) · 이름 · 분야 = mkt · 회사 크기 차례 = cap 큰 차례 · 값 없는 회사는 빠짐(적음)', () => {
  const U = {day: '2026-12-11', codes: ['000001', '000002', '000003'], kinds: KINDS, by: {g33: ['000001', '000002', '000003']}};
  const dates = ['2026-12-09', '2026-12-10', '2026-12-11'];
  const co = c => ({'000001': {k0: 0, close: [100, 110, 120]}, '000002': {k0: 1, close: [50, 55], c: {name: '둘', i: '화학'}}}[c] ?? null);
  const {input, missing} = suInputOf(U, {dates, co, mkt: {'000001': {n: '하나', i: '반도체'}}, cap: {'000001': 10, '000002': 30, '000003': 20}, kindOf: c => (c === '000001' ? 'quality' : null), at: '2026-12-11T05:22:00Z'});
  assert.deepEqual(missing, ['000003']);
  assert.deepEqual(input.assets.map(a => [a.code, a.name, a.industry, a.quality.kind, a.quality.capRank, a.prices.map(p => p.date + ':' + p.close).join(' ')]),
    [['000001', '하나', '반도체', 'quality', 3, '2026-12-09:100 2026-12-10:110 2026-12-11:120'], ['000002', '둘', '화학', null, 1, '2026-12-10:50 2026-12-11:55']]);
  assert.equal(input.universe.id, 'su-p7-2026-12-11'); assert.deepEqual(input.calendar.sessions, dates);
  const P = suP7Of(U, {have: new Set(['000001', '000002']), cap: {'000001': 10, '000002': 30}});
  assert.deepEqual(P.k.g33, ['000002', '000001'], '꾀 안은 회사 크기 큰 차례 · 판에 든 회사만'); assert.equal(P.n, 2); assert.equal(P.schema, 'su-u7-1');
});

/** 작은 저장소 + dist — 회사 열넷 · 장날 서른 */
function tinyRepo({from = '2026-12-12', withBook = true} = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'su-u7-')), dist = path.join(root, 'dist');
  const w = (f, v) => { fs.mkdirSync(path.dirname(f), {recursive: true}); fs.writeFileSync(f, typeof v === 'string' ? v : JSON.stringify(v)); };
  const dates = Array.from({length: 30}, (_, i) => new Date(Date.UTC(2026, 10, 3 + i)).toISOString().slice(0, 10));
  const codes = Array.from({length: 14}, (_, i) => String(100001 + i).padStart(6, '0'));
  w(path.join(root, SU_U_CONFIG), {...cfg, from});
  if (withBook) w(path.join(root, cfg.book), bookOf({'2026-12-11': codes}));
  const mkt = {}; codes.forEach((c, i) => { mkt[c] = {n: '회사' + i, i: ['반도체', '화학', '제약'][i % 3]}; w(path.join(dist, 'atlas/data/co', c + '.json'), {k0: 0, close: dates.map((d, j) => 10000 + 100 * j + 37 * i), c: {name: '회사' + i}}); });
  w(path.join(dist, 'atlas/data/days.json'), {dates}); w(path.join(dist, 'atlas/data/mkt.json'), {companies: mkt}); w(path.join(dist, 'atlas/data/cond.json'), {co: {c: codes, cap: codes.map((c, i) => 1000 - i)}});
  const old = {schema: 'atlas11-board-1', boardId: 'board-old', asOf: '2026-12-02', companies: [{code: '005930', name: '삼성전자', kind: 'quality'}]};
  w(path.join(dist, 'data/atlas11/view/board.json'), old); w(path.join(dist, 'data/atlas11/view/manifest.json'), {boardId: 'board-old'}); w(path.join(dist, 'data/atlas11/view/stocks/005930.json'), {code: '005930'});
  w(path.join(root, 'public/data/atlas11/view/board.json'), old);
  return {root, dist, codes, dates};
}

test('판 만들기 — 켜졌으면 새 365곳으로 buildBoard(검사 그대로) · 꾀 묶음 · 꺼졌으면 옛 판을 그대로 옮김', async () => {
  const R = tinyRepo();
  const r = await buildSuView({rootDir: R.root, dist: R.dist, now: '2026-12-12T05:00:00Z'});
  assert.equal(r.active, true); assert.equal(r.day, '2026-12-11'); assert.equal(r.n, 14); assert.deepEqual(r.missing, []);
  const V = path.join(R.dist, 'su/data/view'), b = JSON.parse(fs.readFileSync(path.join(V, 'board.json'), 'utf8')), m = JSON.parse(fs.readFileSync(path.join(V, 'manifest.json'), 'utf8'));
  assert.deepEqual(b.companies.map(c => c.code), R.codes); assert.equal(b.asOf, R.dates.at(-1)); assert.equal(m.boardId, b.boardId); assert.equal(m.universeSet.id, 'su-p7-2026-12-11');
  assert.equal(fs.readdirSync(path.join(V, 'stocks')).length, 14);
  const p7 = JSON.parse(fs.readFileSync(path.join(V, 'p7.json'), 'utf8'));
  assert.equal(p7.n, 14); assert.deepEqual(p7.kinds, KINDS); assert.deepEqual(p7.k.g33, [R.codes[0], R.codes[7]], '꾀 안은 회사 크기 큰 차례');
  // 꺼짐(켜는 날 전) — 옛 판 그대로 옮김
  const R2 = tinyRepo({from: '2026-12-20'});
  const r2 = await buildSuView({rootDir: R2.root, dist: R2.dist, now: '2026-12-12T05:00:00Z'});
  assert.equal(r2.active, false); assert.equal(JSON.parse(fs.readFileSync(path.join(R2.dist, 'su/data/view/board.json'), 'utf8')).boardId, 'board-old');
  assert.ok(fs.existsSync(path.join(R2.dist, 'su/data/view/stocks/005930.json')) && !fs.existsSync(path.join(R2.dist, 'su/data/view/p7.json')));
  // 지금 시장 받기 회사 — 켜졌으면 새 365곳 · 아니면 옛 판 회사
  assert.deepEqual((await suCodes(R.root, '2026-12-12')).codes, R.codes);
  assert.deepEqual(await suCodes(R2.root, '2026-12-12'), {active: false, day: null, codes: ['005930']});
  // 장부가 없으면 꺼짐
  const R3 = tinyRepo({withBook: false});
  assert.equal((await loadSuUniverse(R3.root, '2026-12-12')).active, false);
  for (const x of [R, R2, R3]) fs.rmSync(x.root, {recursive: true, force: true});
});

test('판 날 값 = 정규장 종가 — 옛 판(그날 판) → 지금 시장 받기 15:30 뒤 첫 파일 · 장 중 굴린 오늘 값은 넣지 않음 · 오늘 판 날은 정규장 종가가 98% 넘게 모여야(미리 보기 2/11 ㉓)', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'su-u7c-')), w = (f, v) => { fs.mkdirSync(path.dirname(f), {recursive: true}); fs.writeFileSync(f, JSON.stringify(v)); };
  const nowF = (d, hm, p) => w(path.join(root, 'reports/atlas11/su-now', d, hm + '.json'), {schema: 'x', day: d, hm, prices: {day: d, board: 'x', p}});
  nowF('2026-12-11', '1401', {'000001': 1, '000002': 2}); nowF('2026-12-11', '1601', {'000001': 101, '000002': 202, '000003': 303}); nowF('2026-12-11', '1701', {'000001': 999});
  w(path.join(root, 'reports/atlas11/su-now/2026-12-10/1601.json'), {prices: {day: '2026-12-09', p: {'000001': 5}}}); // 날이 다른 파일은 안 씀
  const atlas = {asOf: '2026-12-11', companies: [{code: '000002', date: '2026-12-11', close: 200}, {code: '000004', date: '2026-12-10', close: 7}]};
  const O = officialCloses({rootDir: root, day: '2026-12-11', atlasBoard: atlas});
  assert.deepEqual([...O].sort(), [['000001', {close: 101, src: 'now'}], ['000002', {close: 200, src: 'atlas'}], ['000003', {close: 303, src: 'now'}]], '15:30 뒤 첫 파일(16:01) · 옛 판이 먼저 · 그날 값이 아닌 옛 판 회사는 뺌');
  assert.equal(officialCloses({rootDir: root, day: '2026-12-10', atlasBoard: atlas}).size, 0);
  const dates = ['2026-12-09', '2026-12-10', '2026-12-11', '2026-12-14'];
  // 장 중(오늘 14일 · 굴린 자료에 14일 장 중 값) — 판 날 = 옛 판 날 11일 · 오늘이 아니라 엄격하지 않음
  const D1 = suDayOf({rootDir: root, dates, atlasBoard: atlas, codes: ['000001', '000002', '000003', '000005'], now: '2026-12-14T02:00:00Z'}); // 서울 11시
  assert.equal(D1.upTo, '2026-12-11'); assert.equal(D1.strict, false); assert.equal(D1.official.size, 3);
  // 옛 판이 오늘(14일)인데 정규장 종가가 덜 모임 → 앞 장날 11일
  const atlas14 = {asOf: '2026-12-14', companies: [{code: '000002', date: '2026-12-14', close: 210}]};
  const D2 = suDayOf({rootDir: root, dates, atlasBoard: atlas14, codes: ['000001', '000002', '000003'], now: '2026-12-14T07:20:00Z'}); // 서울 16:20
  assert.equal(D2.upTo, '2026-12-11'); assert.equal(D2.strict, false); assert.equal(D2.official.get('000001').close, 101);
  // 저녁 8시 뒤 — 일봉 종가가 더 바뀌지 않음 → 그날 · 엄격하지 않음(정규장 종가가 없는 회사는 일봉 값)
  const D2b = suDayOf({rootDir: root, dates, atlasBoard: atlas14, codes: ['000001', '000002', '000003'], now: '2026-12-14T11:30:00Z'});
  assert.equal(D2b.upTo, '2026-12-14'); assert.equal(D2b.strict, false);
  // 오늘 정규장 종가가 다 모임 → 오늘 · 엄격(정규장 종가가 없는 회사는 그날 값을 뺌)
  nowF('2026-12-14', '1601', {'000001': 111, '000003': 333});
  const D3 = suDayOf({rootDir: root, dates, atlasBoard: atlas14, codes: ['000001', '000002', '000003'], now: '2026-12-14T07:20:00Z'});
  assert.equal(D3.upTo, '2026-12-14'); assert.equal(D3.strict, true);
  // 판 입력 — 판 날 뒤 값은 뺌 · 판 날 값은 정규장 종가 · 엄격하면 정규장 종가 없는 회사는 그날 값을 빼 늦은 회사 · 아니면 일봉 값
  const U = {day: '2026-12-11', codes: ['000001', '000002', '000005'], kinds: KINDS, by: {g33: ['000001', '000002', '000005']}};
  const co = c => ({k0: 0, close: [10, 11, 12, 13]});
  const a = suInputOf(U, {dates, co, mkt: {}, upTo: D1.upTo, official: D1.official, strict: D1.strict});
  assert.deepEqual(a.input.assets.map(x => x.prices.map(p => p.date.slice(8) + ':' + p.close).join(' ')), ['09:10 10:11 11:101', '09:10 10:11 11:200', '09:10 10:11 11:12']);
  assert.equal(a.input.assets[0].prices.at(-1).closeBasis, 'su_now_after_1530'); assert.equal(a.input.assets[1].prices.at(-1).closeBasis, 'krx_closing_auction_1530_minute_bar');
  assert.deepEqual(a.closes, {day: '2026-12-11', atlas: 1, now: 1, co: 1, late: 0}); assert.deepEqual(a.input.calendar.sessions, dates.slice(0, 3));
  const b = suInputOf(U, {dates, co, mkt: {}, upTo: D3.upTo, official: D3.official, strict: D3.strict});
  assert.deepEqual(b.input.assets.map(x => x.prices.at(-1).date.slice(8) + ':' + x.prices.at(-1).close), ['14:111', '14:210', '11:12'], '엄격 — 000005 는 14일 값을 빼 늦은 회사');
  assert.deepEqual(b.closes, {day: '2026-12-14', atlas: 1, now: 1, co: 0, late: 1});
  fs.rmSync(root, {recursive: true, force: true});
});

test('판 만들기 — 장 중(굴린 자료에 오늘 장 중 값)에도 판 날은 옛 판 날 · 그날 값은 옛 판 정규장 종가', async () => {
  const R = tinyRepo({from: '2026-12-01'}), dd = path.join(R.dist, 'atlas/data'), w = (f, v) => fs.writeFileSync(f, JSON.stringify(v));
  w(path.join(R.root, cfg.book), bookOf({'2026-12-01': R.codes})); // 12월 1일에 고른 365곳 · 켜는 날 12월 1일
  const dates = [...R.dates, '2026-12-03']; w(path.join(dd, 'days.json'), {dates});
  R.codes.forEach((c, i) => w(path.join(dd, 'co', c + '.json'), {k0: 0, close: dates.map((d, j) => 10000 + 100 * j + 37 * i), c: {name: '회사' + i}}));
  w(path.join(R.dist, 'data/atlas11/view/board.json'), {schema: 'atlas11-board-1', boardId: 'board-old', asOf: '2026-12-02', companies: [{code: R.codes[1], date: '2026-12-02', close: 77777, kind: 'quality'}]});
  const r = await buildSuView({rootDir: R.root, dist: R.dist, now: '2026-12-03T02:00:00Z'}); // 서울 12월 3일 11시(장 중)
  const V = path.join(R.dist, 'su/data/view'), b = JSON.parse(fs.readFileSync(path.join(V, 'board.json'), 'utf8'));
  assert.equal(b.asOf, '2026-12-02', '장 중 오늘 값을 판에 넣지 않음'); assert.equal(b.late.length, 0);
  assert.equal(b.companies.find(c => c.code === R.codes[1]).close, 77777, '판 날 값 = 옛 판 정규장 종가');
  assert.equal(b.companies.find(c => c.code === R.codes[0]).close, 10000 + 100 * 29, '옛 판에 없는 회사는 그날(지난 날) 일봉 값');
  assert.deepEqual(r.closes, {day: '2026-12-02', atlas: 1, now: 0, co: 13, late: 0});
  const p7 = JSON.parse(fs.readFileSync(path.join(V, 'p7.json'), 'utf8')); assert.deepEqual(p7.closes, r.closes);
  fs.rmSync(R.root, {recursive: true, force: true});
});

test('설정 파일 — 규칙 p7-pool · 켜는 날 · 장부 길 · 사장님 말씀 원문', () => {
  const c = JSON.parse(fs.readFileSync(path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..', SU_U_CONFIG), 'utf8'));
  assert.equal(c.rule, 'p7-pool'); assert.match(c.from, /^\d{4}-\d{2}-\d{2}$/); assert.equal(c.book, 'reports/atlas11/su21/pick7.json'); assert.equal(c.order.id, '1212-1409');
  assert.ok(c.order.text[0].includes('예전거 지우고 이번 새로운 365개로 올려'));
});

test('등록한 날 · 고른 기준 · 오를 듯한 곳(주문 1213-0828) — 장부 장날 차례로 처음 든 날 · 그 장날 기준 숫자 · 꾀마다 11곳', () => {
  const book = {days: {
    '2026-12-11': {pool: [{c: '000001', k: 'g33'}, {c: '000002', k: 'g23'}], hm: '14:00', universe: {all: 2557, priced: 2444, in: 750}, eleven: {g33: [{c: '000001'}]}},
    '2026-12-14': {pool: [{c: '000002', k: 'g23'}, {c: '000003', k: 'g25'}], hm: '14:00', universe: {all: 2558, priced: 2450, in: 760}, eleven: {g23: [{c: '000002'}], g25: [{c: '000003'}, {c: '999999'}]}},
    '2026-12-15': {pool: [{c: '000004', k: 'g33'}]}}};
  const M = suMetaOf({day: '2026-12-14', codes: ['000002', '000003']}, book);
  assert.deepEqual(M.reg, {'000002': '2026-12-11', '000003': '2026-12-14'}, '000002 는 11일에 처음 · 15일 장부는 보지 않음');
  assert.deepEqual(M.how, {day: '2026-12-14', hm: '14:00', all: 2558, priced: 2450, in: 760, n: 2, rule: null});
  assert.deepEqual(M.eleven, ['000002', '000003'], '365곳 밖(999999)은 뺌');
  assert.deepEqual(suMetaOf({day: '2026-12-11', codes: []}, null), {reg: {}, how: {day: '2026-12-11', hm: null, all: null, priced: null, in: null, n: 0, rule: null}, eleven: []});
  // 둘째 판(주문 1214-1655) — 그 장날 판 이름 · 오를 듯한 곳 = 꾀마다 후보(cands · 40곳까지)
  book.days['2026-12-15'] = {rule: 'pick7-v2', pool: [{c: '000004', k: 'g33'}, {c: '000005', k: 'g10'}], hm: '14:00', universe: {all: 2560, priced: 2451, in: 1210}, cands: {g33: [{c: '000004'}], g10: [{c: '000005'}, {c: '888888'}]}, eleven: {g33: [{c: '000005'}]}};
  const M2 = suMetaOf({day: '2026-12-15', codes: ['000004', '000005']}, book);
  assert.deepEqual([M2.how.rule, M2.eleven, M2.reg], ['pick7-v2', ['000004', '000005'], {'000004': '2026-12-15', '000005': '2026-12-15'}]);
  assert.equal(suUniverseOf({from: '2026-12-11', rule: 'p7-pool'}, {...book, kinds: ['g33', 'g10']}, '2026-12-15').pick, 'pick7-v2');
});
