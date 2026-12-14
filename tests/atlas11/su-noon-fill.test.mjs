// 빠진 날 낮 꾀 채우기(주문 1214-2209 · 사장님 2026-12-14(서울) 22:09 「더 정확허게 해」 · 12-15 00:52 「더 현명하게 해」 — docs/design/fill-2026-12-15/order-2209.txt)
//   scripts/atlas11/next/noon_redo.py(su21.py 낮 꾀 칸을 그날 그때 자료로 그대로 다시 셈) → reports/atlas11/su21/noon-fill.json → 정산 장부(su21_settle.mjs fillNoon)가 그 날 칸이 없을 때만 한 번
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {stepSettle, okSettle, fillNoon, FILL_RULE, WAY_RULE, PICK_FROM, wayVsOf, emptySettle} from '../../scripts/atlas11/next/su21_settle.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const A = '000010', B = '000020', C = '000030';
const meta = {made: '2026-12-15T01:00:00Z', order: '1214-2209', why: '빠진 날'};
const rec = (over = {}) => ({hm: '14:00', at: '2026-12-14T05:54:31.950Z', noon: {rule: 's36-v4', g: {g01: [A, B], g02: [B, 'xx', B], g03: []}}, way: {rule: 's36-v3', g: {g01: [C], g05: [A]}}, fill: meta, ...over});

test('빠진 날 낮 꾀 — 그 날 칸이 없을 때만 한 번 · 오후 2시 날부터 · 판 날까지 · 새 방식 s36-v4 · 지금 방식 s36-v3 · 어떻게 셌는지 남김', () => {
  assert.equal(FILL_RULE, 's36-v4'); assert.equal(WAY_RULE, 's36-v3'); assert.equal(PICK_FROM, '2026-12-07');
  const D = '2026-12-14', Bk = emptySettle();
  assert.deepEqual(fillNoon(Bk, {[D]: rec()}, {asOf: D}), [D]);
  assert.deepEqual(Bk.noon[D], {hm: '14:00', at: '2026-12-14T05:54:31.950Z', g: {g01: [A, B], g02: [B]}, fill: meta}, '번호 꼴 · 겹침 · 빈 꾀는 뺌');
  assert.deepEqual(Bk.noonW[D], {hm: '14:00', at: '2026-12-14T05:54:31.950Z', rule: 's36-v3', g: {g01: [C], g05: [A]}, fill: meta});
  assert.ok(okSettle(Bk), '장부 꼴 그대로');
  // 이미 있으면 고치지 않음
  assert.deepEqual(fillNoon(Bk, {[D]: rec({noon: {rule: 's36-v4', g: {g09: [C]}}})}, {asOf: D}), []); assert.deepEqual(Bk.noon[D].g, {g01: [A, B], g02: [B]});
  const live = {...emptySettle(), noon: {[D]: {hm: '14:01', at: 'x', g: {g07: [A]}}}};
  assert.deepEqual(fillNoon(live, {[D]: rec()}, {asOf: D}), [], '그날 지금 시장 값으로 이미 적은 날'); assert.equal(live.noonW, undefined, '지금 방식도 안 건드림');
  // 안 적는 것 — 판 날 뒤(그날 장중) · 오후 2시 날 앞 · 오후 2시 아닌 때 · 다른 셈 · 어떻게 셌는지 없음 · 빈 꾀
  for (const [f, asOf, why] of [[{[D]: rec()}, '2026-12-11', '판 날 뒤 — 그날 장중은 지금 시장 값으로'], [{'2026-12-04': rec({hm: '13:30'})}, D, '12월 7일 앞'],
    [{[D]: rec({hm: '13:59'})}, D, '오후 2시대가 아님'], [{[D]: rec({noon: {rule: 's36-v3', g: {g01: [A]}}})}, D, '새 방식이 아닌 셈'],
    [{[D]: rec({fill: {}})}, D, '어떻게 셌는지 없음'], [{[D]: rec({noon: {rule: 's36-v4', g: {g01: ['bad']}}})}, D, '꾀가 비면'], [{bad: rec()}, D, '날 꼴']]) {
    const X = emptySettle(); assert.deepEqual(fillNoon(X, f, {asOf}), [], why); assert.deepEqual(X.noon, {}, why);
  }
  // 지금 방식이 다른 셈이면 새 방식만
  const Y = emptySettle(); fillNoon(Y, {[D]: rec({way: {rule: 's36-v4', g: {g01: [C]}}})}, {asOf: D}); assert.ok(Y.noon[D] && !Y.noonW?.[D]);
  // 어떻게 셌는지 — 짧은 영어 이름 칸 · 400자 안 글만
  const Z = emptySettle(); fillNoon(Z, {[D]: rec({fill: {...meta, X: 'a', long: 'x'.repeat(401), n: 3}})}, {asOf: D}); assert.deepEqual(Z.noon[D].fill, meta);
});

test('정산 장부 한 걸음(stepSettle fill) — 빠진 날을 적고 · 다시 돌려도 그대로 · 회사 값 · 이름 · 두 방식 견줌에 그 날이 듦', () => {
  const B0 = '2026-12-11', D = '2026-12-14';
  const board = {asOf: D, companies: [{code: A, name: '가회사', date: D, close: 1000}, {code: B, name: '나회사', date: D, close: 2000}, {code: C, name: '다회사', date: D, close: 500}]};
  const su = {asOf: {board: '2026-11-06'}, lists: {}};
  const fill = {[D]: rec({noon: {rule: 's36-v4', g: {g01: [A, B], g02: [A, B], g03: [A]}}, way: {rule: 's36-v3', g: {g01: [C], g02: [C], g04: [C]}}})};
  const bars = {[D]: {t: {[A]: 990, [B]: 2010, [C]: 505}}};
  const r1 = stepSettle(null, {su, board, stored: {}, sbook: {days: []}, days: {days: {}}, s36: null, start: '2026-11-12', bars, fill});
  assert.deepEqual(r1.addedF, [D]); assert.equal(r1.addedN, null);
  assert.ok(okSettle(r1.book)); assert.equal(r1.book.co[C]?.[0], '다회사', '지금 방식만 고른 회사도 이름 · 값');
  assert.equal(r1.book.px[A][D], 1000); assert.equal(r1.book.p3[C][D], 505, '3시 바로 전 값도 적음');
  const r2 = stepSettle(r1.book, {su, board, stored: {}, sbook: {days: []}, days: {days: {}}, s36: null, start: '2026-11-12', bars, fill: {[D]: rec()}});
  assert.deepEqual(r2.addedF, [], '한 번만'); assert.deepEqual(r2.book.noon[D], r1.book.noon[D], '고치지 않음');
  const V = wayVsOf(r2.book, D);
  assert.ok(V && V.days[D], '두 방식 견줌에 그 날이 듦');
  assert.equal(V.days[D].new.lots, 1, '새 방식 — 꾀 셋 이상은 A 하나(B 는 꾀 둘)'); assert.equal(V.days[D].now.lots, 1, '지금 방식 — C 하나(꾀 셋)');
  // 판 날이 아직 그 날 앞이면 안 적음(그날 장중 · 지금 시장 값 길과 겹치지 않게)
  const r3 = stepSettle(null, {su, board: {...board, asOf: B0}, stored: {}, sbook: {days: []}, days: {days: {}}, s36: null, start: '2026-11-12', fill});
  assert.deepEqual(r3.addedF, []);
});

test('noon-fill.json — 꼴 · 12월 14일 한 날 · 어떻게 셌는지 · 장부 엔진이 받는 꼴', () => {
  const F = JSON.parse(fs.readFileSync(path.join(root, 'reports/atlas11/su21/noon-fill.json'), 'utf8'));
  assert.equal(F.schema, 'su21-noon-fill-1');
  const r = F.days['2026-12-14'];
  assert.ok(r && r.hm === '14:00' && r.noon.rule === 's36-v4' && r.way.rule === 's36-v3' && Object.keys(r.noon.g).length >= 25 && Object.keys(r.way.g).length >= 25);
  for (const k of ['made', 'order', 'why', 'board', 'price', 'closes', 'caps', 'check', 'tool']) assert.ok(typeof r.fill[k] === 'string' && r.fill[k].length && r.fill[k].length <= 400, k);
  const X = emptySettle(); assert.deepEqual(fillNoon(X, F.days, {asOf: '2026-12-14'}), ['2026-12-14']); assert.deepEqual(Object.keys(X.noon['2026-12-14'].fill).sort(), ['board', 'caps', 'check', 'closes', 'made', 'order', 'price', 'tool', 'why']);
});

test('낮 꾀 다시 세기 셀프 시험(noon_redo.py — 바로 부른 셈과 같음 · 그날 종가 · 몸집 안 씀 · 값 모자람 · 한 번만)', () => {
  const r = spawnSync('python3', [path.join(root, 'scripts/atlas11/next/noon_redo.py'), '--selftest'], {encoding: 'utf8', timeout: 240000});
  if (r.status !== 0 && /No module named 'numpy'/.test(r.stderr)) return;
  assert.equal(r.status, 0, r.stderr.slice(-800)); assert.match(r.stdout, /셀프 시험 — 통과/);
});
