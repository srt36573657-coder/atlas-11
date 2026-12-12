// 손자병법 365곳 = 꾀 일곱 새 365곳(주문 1212-1409 · 사장님 2026-12-12(서울) 14:09 「그걸 예전거 지우고 이번 새로운 365개로 올려」 · 14:20 「응」)
//   lib/atlas11/su-universe.mjs — 켜는 날 · 오늘까지 봉한 가장 늦은 장날의 365곳 · 판 만들기(buildBoard 그대로) · 지금 시장 받기 회사
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {suUniverseOf, suInputOf, suP7Of, buildSuView, suCodes, loadSuUniverse, SU_U_CONFIG} from '../../lib/atlas11/su-universe.mjs';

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

test('설정 파일 — 규칙 p7-pool · 켜는 날 · 장부 길 · 사장님 말씀 원문', () => {
  const c = JSON.parse(fs.readFileSync(path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..', SU_U_CONFIG), 'utf8'));
  assert.equal(c.rule, 'p7-pool'); assert.match(c.from, /^\d{4}-\d{2}-\d{2}$/); assert.equal(c.book, 'reports/atlas11/su21/pick7.json'); assert.equal(c.order.id, '1212-1409');
  assert.ok(c.order.text[0].includes('예전거 지우고 이번 새로운 365개로 올려'));
});
