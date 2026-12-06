// 이틀 전에 찾은 예비 후보(주문 1207-0328 · 사장님 2026-12-07(서울) 03:28 「응」 — 03:24 「하루에 보통 사는 게 100 종목이 넘잖아 그걸 이틀 전에 파악을 해가지고 100개면 150개에 예비를 둔 다음에
//   그걸 다 화면에 보여 달란 얘기야 그거 화면을 보여 주면서 가장 오를 것 같은 종목 순으로 나열 하란 얘기야」 · 차례 = 주문 1207-0117 샘플 1번)
//   셈: su21_settle.mjs PRE · preRank · preTake · nextSession · kkoeRec · siteSettle(12월 7일부터 그날 사지 않고 장날 둘 앞에 찾은 줄 위 3분의 2를 삼) · 화면: su-sonja-kkoe.js preShown · preSec · 사는 법 글: su-buy-core.js buyLines(P)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {PRE, preRank, preTake, nextSession, kkoeRec, siteSettle, emptySettle, KINDS} from '../../scripts/atlas11/next/su21_settle.mjs';
import {BUY5, buyLines, buyRule, okPre, preOf} from '../../site/su/su-buy-core.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const src = f => fs.readFileSync(path.join(root, f), 'utf8');
const A = '000010', B = '000020', C = '000030', E = '000040';
const NOON = (g, hm = '13:01') => ({hm, at: null, g});
const gi = k => KINDS.indexOf(k);

test('PRE — 12월 7일 사는 날부터 · 장날 둘 뒤 · 위 3분의 2', () => {
  assert.deepEqual({...PRE, take: [...PRE.take]}, {rule: 'pre-v1', from: '2026-12-07', lag: 2, take: [2, 3]});
  assert.equal(preTake(150), 100, '150곳이면 100곳'); assert.equal(preTake(119), 80); assert.equal(preTake(124), 83); assert.equal(preTake(3), 2); assert.equal(preTake(1), 1);
  assert.equal(preTake(0), 0); assert.equal(preTake(-3), 0); assert.equal(preTake(2.5), 0);
});

test('preRank — 꾀 수 많은 것부터 · 같으면 지난 기록 높은 것부터 · 같으면 번호 · 꾀마다 한 번 · 기록 없는 꾀는 빼고 다 없으면 100', () => {
  const g = {g01: [A, B, C, C], g02: [A, B], g03: [A, E], g04: [B], quiet: [C, C, C]}, rec = {g01: 110, g02: 90, g04: 120};
  const R = preRank(g, rec);
  assert.deepEqual(R.map(x => x.n), [3, 3, 1, 1], '꾀 수 — 꾀마다 한 번 · 꾀 아닌 묶음(quiet)은 안 셈');
  assert.deepEqual(R.map(x => x.code), [B, A, C, E], 'A · B 꾀 셋 — B 기록 (110+90+120)/3 > A (110+90)/2 · C(g01 110) > E(g03 기록 없음 = 100)');
  assert.equal(R.find(x => x.code === E).w, 100); assert.equal(Math.round(R.find(x => x.code === B).w * 100) / 100, 106.67);
  assert.deepEqual(preRank({g01: [A], g02: [B]}, {}).map(x => x.code), [A, B], '다 같으면 번호 차례');
});

test('nextSession — 장 달력이 덮으면 그것 · 아니면 장부 값 날 · 그 밖은 토 · 일 · 쉬는 날 뺌', () => {
  const S = ['2026-12-02', '2026-12-03', '2026-12-04', '2026-12-07', '2026-12-08', '2026-12-09'];
  assert.equal(nextSession('2026-12-03', 2, [], S), '2026-12-07', '12월 3일 → 12월 7일(금 · 월)');
  assert.equal(nextSession('2026-12-04', 2, [], S), '2026-12-08');
  assert.equal(nextSession('2026-12-09', 2, [], S), '2026-12-11', '달력 끝 뒤 — 토 · 일 뺀 날');
  assert.equal(nextSession('2026-12-23', 2, [], [], {'2026-12-25': '성탄절'}), '2026-12-28', '쉬는 날 뺌');
  assert.equal(nextSession('2026-12-03', 2, ['2026-12-03', '2026-12-04', '2026-12-08']), '2026-12-08', '달력이 없으면 장부 값 날');
  assert.equal(nextSession('bad', 2), null);
});

test('kkoeRec — 고른 날 전 장날까지 산 것 · 그때 판 값이나 그때 값 ÷ 산 값 · 꾀마다', () => {
  const book = {...emptySettle(), px: {[A]: {'2026-12-01': 1000, '2026-12-02': 1100, '2026-12-03': 1200}, [B]: {'2026-12-01': 1000, '2026-12-02': 900, '2026-12-03': 950}}};
  const buys = [['2026-12-01', gi('g01'), A, 1000, '15:30'], ['2026-12-01', gi('g02'), B, 1000, '15:30'], ['2026-12-03', gi('g01'), B, 950, '15:30']];
  const r = kkoeRec(book, buys, '2026-12-03', '2026-11-12');
  assert.equal(Math.round(r.g01 * 10) / 10, 110, 'g01 — 12월 2일 값 1100(12월 3일 것은 아직 모름)');
  assert.equal(Math.round(r.g02 * 10) / 10, 90);
  assert.deepEqual(kkoeRec(book, buys, '2026-12-01', '2026-11-12'), {}, '그 전에 산 것이 없으면 빈 기록');
});

test('siteSettle — 12월 7일은 12월 3일에 찾은 줄 위 3분의 2를 3시 바로 전 값으로 · 아래는 예비 · 12월 7일에 고른 것은 그날 안 사고 12월 9일 줄(plan)', () => {
  const g3 = {g01: [A, B, C], g02: [A, B], g03: [A, B], g04: [A]}; // A 꾀 넷 · B 꾀 셋 · C 꾀 하나 → 셋 가운데 위 둘(A · B)
  const g7 = {g01: [C, E], g02: [C], g03: [C]};
  const book = {...emptySettle(), co: {}, noon: {'2026-12-03': NOON(g3), '2026-12-07': NOON(g7, '14:01')},
    px: {[A]: {'2026-12-03': 1000, '2026-12-04': 1010}, [B]: {'2026-12-03': 2000, '2026-12-04': 2010}, [C]: {'2026-12-03': 3000, '2026-12-04': 3010}, [E]: {'2026-12-04': 500}},
    p3: {[A]: {'2026-12-07': 1020}, [B]: {'2026-12-07': 2020}, [C]: {'2026-12-07': 3020}, [E]: {'2026-12-07': 520}}, op: {}};
  const X = {view: {}, hours: {}, sessions: ['2026-12-02', '2026-12-03', '2026-12-04', '2026-12-07', '2026-12-08', '2026-12-09']};
  const S = siteSettle(book, {}, '2026-12-04', {days: {}}, '2026-11-12', X);
  const b7 = S.buys.filter(b => b[0] === '2026-12-07');
  assert.deepEqual(b7.map(b => [KINDS[b[1]], b[2], b[3], b[4]]).sort(), [['g01', A, 1020, '14:59'], ['g02', A, 1020, '14:59'], ['g03', A, 1020, '14:59'], ['g04', A, 1020, '14:59'], ['g01', B, 2020, '14:59'], ['g02', B, 2020, '14:59'], ['g03', B, 2020, '14:59']].sort(), '위 둘 · 고른 꾀마다');
  assert.ok(!b7.some(b => b[2] === C || b[2] === E), '예비(C)와 12월 7일에 고른 것(C · E)은 12월 7일에 안 삼');
  assert.equal(S.buys.filter(b => b[0] === '2026-12-03' && b[2] === A).length, 4, '12월 3일은 그날 꾀 셋 이상으로 그대로 삼(A 꾀 넷 · B 꾀 셋)');
  assert.deepEqual(S.pre.lists.map(x => [x.pick, x.buy, x.at, x.n, x.k, x.rows.map(r => r[0] + ':' + r[1]).join(',')]), [['2026-12-03', '2026-12-07', 'day', 3, 2, `${A}:4,${B}:3,${C}:1`], ['2026-12-07', '2026-12-09', 'plan', 2, 2, `${C}:3,${E}:1`]]);
  assert.deepEqual({rule: S.pre.rule, from: S.pre.from, lag: S.pre.lag, take: S.pre.take}, {rule: 'pre-v1', from: '2026-12-07', lag: 2, take: [2, 3]});
  assert.ok(Object.values(S.miss).every(n => n === 0), '못 센 수 0');
  // 3시 바로 전 값이 아직이면(장 중) 아직 안 삼 — 못 센 수에도 안 넣음
  const S0 = siteSettle({...book, p3: {}, op: {[A]: {'2026-12-07': 1015}}}, {}, '2026-12-04', {days: {}}, '2026-11-12', X);
  assert.equal(S0.buys.filter(b => b[0] === '2026-12-07').length, 0); assert.ok(Object.values(S0.miss).every(n => n === 0));
  // 「오를 것 같다」를 누른 사는 날 — 꾀마다 10주 대신 더 사기 묶음(사는 날 기준 · 주문 1205-2005)
  const U = siteSettle(book, {}, '2026-12-04', {days: {}}, '2026-11-12', {...X, view: {'2026-12-07': 'up'}});
  assert.equal(U.buys.filter(b => b[0] === '2026-12-07').length, 0, '꾀 장부에는 안 넣음');
  assert.deepEqual((U.up?.rows ?? []).filter(r => r[0] === '2026-12-07').map(r => r[1]).sort(), [A, B].sort(), '더 사기 묶음 = 위 둘');
  // 옛 법 셈틀만 볼 때(preFrom 먼 날) — 12월 7일에 고른 것을 그날 삼(그날 꾀 셋 이상 C)
  const O = siteSettle(book, {}, '2026-12-04', {days: {}}, '2026-11-12', {...X, preFrom: '2099-12-31'});
  assert.deepEqual(O.buys.filter(b => b[0] === '2026-12-07').map(b => b[2]), [C, C, C]); assert.deepEqual(O.pre.lists, []);
});

test('사는 법 글 — 예비 후보 법이 있으면 그것이 지금 법 · 꾀 셋 이상은 12월 4일까지 · 문장마다 짧게 · 없으면 옛 글 그대로', () => {
  const P = {rule: 'pre-v1', from: '2026-12-07', lag: 2, take: [2, 3], lists: []};
  assert.ok(okPre(P) && !okPre({...P, lag: 3}) && !okPre(null)); assert.equal(preOf({pre: P}), P); assert.equal(preOf({}), null);
  const L = buyLines(BUY5, 10, P);
  assert.deepEqual(L, ['12월 7일부터는 이틀 전에 고른 회사를 사요.', '장날 오후 2시에 꾀가 고른 회사가 모두 예비 후보예요.', '꾀가 많이 고른 회사부터 세워요.', '같으면 지난 기록이 높은 회사부터예요.',
    '위에서 3분의 2를 이틀 뒤 장날 오후 3시 바로 전 값으로 사요.', '꾀마다 10주씩 사요.', '12월 4일까지는 그날 꾀 셋 이상이 함께 고른 회사를 샀어요.', '그 전에는 장이 끝난 뒤 꾀가 고른 회사를 모두 샀어요.', '그때도 그날 마지막 값으로 샀어요.']);
  assert.ok(L.every(t => t.length <= 40 && !/[%()]/.test(t)));
  assert.equal(buyRule(BUY5, 10), buyLines(BUY5, 10).join(' '), '법이 없으면 옛 글'); assert.ok(buyRule(BUY5, 10).startsWith('오후 2시 값을 보고 꾀 셋 이상'));
});

test('영어판 — 사는 법 글(네 곳 꼴 셋) · 살 차례 줄 · 단추 · 「여기까지」 선 · 한국어 0', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'su-pre-en-')), f = path.join(dir, 'su-en.mjs');
  fs.writeFileSync(f, src('site/su/su-en.js').replace("from '/su/su-en-dict.js'", 'from ' + JSON.stringify(pathToFileURL(path.join(root, 'site/su/su-en-dict.js')).href)));
  const {enText} = await import(pathToFileURL(f).href);
  const R = buyRule(BUY5, 10, {rule: 'pre-v1', from: '2026-12-07', lag: 2, take: [2, 3]}), HAN = /[가-힣]/;
  for (const t of [R, '11월 13일부터 날마다 셌어요. ' + R + ' 진짜 돈이 아니에요.', '11월 13일부터 셌어요. ' + R + ' 진짜 돈이 아니에요. 돈이 줄어든 꾀도 숨기지 않아요.',
    '11월 13일부터 날마다 셌어요. ' + R + ' 처음 넣은 100원이 가장 많이 늘어난 꾀가 1등이에요. 날마다 다시 줄을 세워요. 진짜 돈이 아니라 가짜 돈이에요.',
    '이틀 전에 꾀가 고른 회사가 모두 예비 후보예요. 위에서 3분의 2를 사요.', '꾀가 많이 고른 회사가 위예요. 같으면 지난 기록이 높은 회사가 위예요. 점 하나가 꾀 하나예요.', '찾았어요', '예비 후보', '124곳', '83곳 사요', '83곳 샀어요',
    '12월 7일에 사요', '12월 7일에 샀어요', '12월 7일 오후 3시 바로 전 값으로 고른 꾀마다 10주씩 사요. 모두 154번이에요.', '12월 7일 오후 3시 바로 전 값으로 고른 꾀마다 10주씩 샀어요. 모두 154번이에요.',
    '여기까지 83곳을 사요. 아래 41곳은 예비예요.', '여기까지 83곳을 샀어요. 아래 41곳은 예비였어요.']) { const e = enText(t); assert.ok(e !== t && !HAN.test(e), t + ' → ' + e); }
  assert.ok(enText(R).startsWith('From Dec 7, it buys companies found two trading days earlier.') && enText(R).includes('Through Dec 4,'), enText(R));
});

test('화면 — 살 차례는 예비 후보 줄(정산 자료 pre · 사는 날이 오늘이나 그 뒤인 줄 앞 둘) · 회사 모두 · 「여기까지」 선 · 인라인 꾸밈 0', () => {
  const k = src('site/su/su-sonja-kkoe.js'), css = src('site/su/su-sonja.css');
  const seg = k.slice(k.indexOf('export const PRE_T'), k.indexOf('export async function vDeal'));
  assert.ok(seg.includes('function preSec(') && seg.includes('export function preShown(') && !/style\s*[:=]/.test(seg), '인라인 꾸밈 0');
  assert.ok(k.includes("const TODAY = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10), PL = preOf(D) ? preShown(D, TODAY) : [];"));
  assert.ok(css.includes('html.sj-on #su li.sj-prer { display: flex; align-items: center; gap: 10px; min-height: 48px;') && css.includes('html.sj-on #su button.sj-pretb { flex: 1 1 0; min-height: 48px;'));
});
