// 미리 찾은 예비 후보(주문 1207-0851 · 사장님 2026-12-07(서울) 08:51 「아니야 사는 거는 지금처럼 사 다만 살 예정일 후보만 먼저 발굴해 놓는 거야 알겠지?」
//   — 주문 1207-0328(위 3분의 2를 이틀 뒤에 삼)을 바로잡음 · 사는 법은 그대로(그날 낮 꾀 셋 이상 · 그날 오후 3시 바로 전 값) · 예비 후보는 화면에만 · 차례 = 주문 1207-0117 샘플 1번)
//   셈: su21_settle.mjs PRE · preRank · nextSession · kkoeRec · siteSettle(pre.lists · 꾀 장부 buys 는 그대로) · 화면: su-sonja-kkoe.js preShown · preSec · preNot · 살 차례 맨 아래 칸
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import * as SET from '../../scripts/atlas11/next/su21_settle.mjs';
import {BUY5, buyLines, buyRule, okPre, preOf} from '../../site/su/su-buy-core.js';

const {PRE, preRank, nextSession, kkoeRec, siteSettle, emptySettle, KINDS} = SET;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const src = f => fs.readFileSync(path.join(root, f), 'utf8');
const A = '000010', B = '000020', C = '000030', E = '000040';
const NOON = (g, hm = '13:01') => ({hm, at: null, g});
const gi = k => KINDS.indexOf(k);

test('PRE — 12월 7일 사는 날부터 · 장날 둘 뒤 · 사는 수 없음(예비 후보로는 사지 않음)', () => {
  assert.deepEqual({...PRE}, {rule: 'pre-v2', from: '2026-12-07', lag: 2});
  assert.equal(SET.preTake, undefined, '위 3분의 2를 사던 셈은 뺌');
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

test('siteSettle — 사는 것은 그대로(그날 낮 꾀 셋 이상 · 3시 바로 전 값) · 예비 후보 줄은 화면 자료에만(12월 3일 → 12월 7일 · 12월 7일 → 12월 9일 plan)', () => {
  const g3 = {g01: [A, B, C], g02: [A, B], g03: [A, B], g04: [A]}; // A 꾀 넷 · B 꾀 셋 · C 꾀 하나
  const g7 = {g01: [C, E], g02: [C], g03: [C]}; // C 꾀 셋 · E 꾀 하나
  const book = {...emptySettle(), co: {}, noon: {'2026-12-03': NOON(g3), '2026-12-07': NOON(g7, '14:01')},
    px: {[A]: {'2026-12-03': 1000, '2026-12-04': 1010}, [B]: {'2026-12-03': 2000, '2026-12-04': 2010}, [C]: {'2026-12-03': 3000, '2026-12-04': 3010}, [E]: {'2026-12-04': 500}},
    p3: {[A]: {'2026-12-03': 990, '2026-12-07': 1020}, [B]: {'2026-12-03': 1990, '2026-12-07': 2020}, [C]: {'2026-12-07': 3020}, [E]: {'2026-12-07': 520}}, op: {}};
  const X = {view: {}, hours: {}, sessions: ['2026-12-02', '2026-12-03', '2026-12-04', '2026-12-07', '2026-12-08', '2026-12-09']};
  const S = siteSettle(book, {}, '2026-12-04', {days: {}}, '2026-11-12', X);
  const b7 = S.buys.filter(b => b[0] === '2026-12-07');
  assert.deepEqual(b7.map(b => [KINDS[b[1]], b[2], b[3], b[4]]).sort(), [['g01', C, 3020, '14:59'], ['g02', C, 3020, '14:59'], ['g03', C, 3020, '14:59']].sort(), '12월 7일 = 그날 꾀 셋 이상(C) · 3시 바로 전 값');
  assert.ok(!b7.some(b => b[2] === A || b[2] === B), '12월 3일에 찾은 예비 후보(A · B)로는 사지 않음');
  assert.deepEqual(S.buys.filter(b => b[0] === '2026-12-03').map(b => b[2]).sort(), [A, A, A, A, B, B, B].sort(), '12월 3일은 그날 꾀 셋 이상 그대로');
  assert.deepEqual(S.pre.lists.map(x => [x.pick, x.buy, x.at, x.n, 'k' in x, x.rows.map(r => r[0] + ':' + r[1]).join(',')]), [['2026-12-03', '2026-12-07', 'day', 3, false, `${A}:4,${B}:3,${C}:1`], ['2026-12-07', '2026-12-09', 'plan', 2, false, `${C}:3,${E}:1`]]);
  assert.deepEqual(S.pre, {rule: 'pre-v2', from: '2026-12-07', lag: 2, lists: S.pre.lists});
  assert.ok(Object.values(S.miss).every(n => n === 0), '못 센 수 0');
  // 예비 후보 줄이 없던 때(옛 셈)와 꾀 장부가 같음 — 줄은 사는 것을 바꾸지 않음
  const O = siteSettle(book, {}, '2026-12-04', {days: {}}, '2026-11-12', {...X, preFrom: '2099-12-31'});
  assert.deepEqual(O.buys, S.buys, '꾀 장부 그대로'); assert.deepEqual(O.pre.lists, []);
  // 「오를 것 같다」를 누른 날 — 그날 고른 것으로 더 사기(주문 1205-2005 그대로)
  const U = siteSettle(book, {}, '2026-12-04', {days: {}}, '2026-11-12', {...X, view: {'2026-12-07': 'up'}});
  assert.equal(U.buys.filter(b => b[0] === '2026-12-07').length, 0, '꾀 장부에는 안 넣음');
  assert.deepEqual((U.up?.rows ?? []).filter(r => r[0] === '2026-12-07').map(r => r[1]), [C], '더 사기 묶음 = 그날 꾀 셋 이상(C)');
});

test('사는 법 글 — 그대로(예비 후보 말 없음) · okPre 는 pre-v2 만', () => {
  const P = {rule: 'pre-v2', from: '2026-12-07', lag: 2, lists: []};
  assert.ok(okPre(P) && !okPre({...P, lag: 3}) && !okPre({...P, rule: 'pre-v1'}) && !okPre({...P, lists: null}) && !okPre(null));
  assert.equal(preOf({pre: P}), P); assert.equal(preOf({}), null);
  assert.equal(buyLines.length, 0); assert.ok(buyRule(BUY5, 10).startsWith('오후 2시 값을 보고 꾀 셋 이상') && !/예비 후보|이틀 전|3분의 2/.test(buyRule(BUY5, 10)));
  const k = src('site/su/su-sonja-kkoe.js');
  assert.equal(k.split('buyRule(ruleOf(D), qtyOf(D))').length - 1, 4, '네 곳 — 옛 글 그대로');
  assert.ok(!k.includes('preOf(D))') || !k.includes('buyRule(ruleOf(D), qtyOf(D), preOf(D))'), '사는 법 글에 예비 후보를 넣지 않음');
});

test('영어판 — 살 차례 맨 아래 칸 글 · 단추 · 한국어 0', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'su-pre-en-')), f = path.join(dir, 'su-en.mjs');
  fs.writeFileSync(f, src('site/su/su-en.js').replace("from '/su/su-en-dict.js'", 'from ' + JSON.stringify(pathToFileURL(path.join(root, 'site/su/su-en-dict.js')).href)));
  const {enText} = await import(pathToFileURL(f).href);
  const HAN = /[가-힣]/;
  for (const t of ['미리 찾은 예비 후보', '사는 날 이틀 전에 꾀가 고른 회사를 모두 예비 후보로 적어요.', '예비 후보로 사지는 않아요. 사는 날 오후 2시에 꾀 셋 이상이 고른 회사를 사요.',
    '꾀가 많이 고른 회사가 위예요. 같으면 지난 기록이 높은 회사가 위예요. 점 하나가 꾀 하나예요.', '찾았어요', '예비 후보', '사는 날', '124곳', '12월 7일 후보', '12월 7일 사는 날의 예비 후보예요.']) {
    const e = enText(t); assert.ok(e !== t && !HAN.test(e), t + ' → ' + e); }
  assert.equal(enText('예비 후보로 사지는 않아요. 사는 날 오후 2시에 꾀 셋 이상이 고른 회사를 사요.'), 'Candidates are not bought. On the buying day, it buys companies picked by three or more stratagems at 2 PM.');
  assert.equal(enText('12월 8일 후보'), 'Candidates for Dec 8');
});

test('화면 — 살 차례는 옛 칸 그대로 · 맨 아래 「미리 찾은 예비 후보」 칸(사는 날이 오늘이나 그 뒤인 줄 앞 둘 · 회사 모두 · 「여기까지」 선 없음) · 인라인 꾸밈 0', async () => {
  const k = src('site/su/su-sonja-kkoe.js'), css = src('site/su/su-sonja.css');
  const seg = k.slice(k.indexOf('export const PRE_T'), k.indexOf('export async function vDeal'));
  assert.ok(seg.includes('function preSec(') && seg.includes('export function preShown(') && !/style\s*[:=]/.test(seg), '인라인 꾸밈 0');
  assert.ok(!/sj-precut|여기까지|3분의 2|boughtD/.test(seg), '사는 선 · 사는 수 없음');
  assert.ok(k.includes("const TODAY = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10), PL = preOf(D) ? preShown(D, TODAY) : [];"));
  assert.ok(k.includes("'아직 고른 날이 없어요.'})]), preBox);"), '예비 후보 칸 = 살 차례 맨 아래'); // 멈춘 때(주문 1209-1418)는 사는 글을 빼고 「아직 고른 날이 없어요.」만 — 띄어쓰기는 앞 글이 붙임
  assert.ok(css.includes('html.sj-on #su .sj-prebox {') && css.includes('html.sj-on #su li.sj-prer { display: flex; align-items: center; gap: 10px; min-height: 48px;') && css.includes('html.sj-on #su button.sj-pretb { flex: 1 1 0; min-height: 48px;') && !css.includes('sj-precut'));
  // preShown — 사는 날이 오늘이나 그 뒤인 줄 앞 둘 · 없으면 가장 늦은 줄 · 회사 없는 줄은 뺌
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'su-pre-ui-'));
  const body = k.slice(k.indexOf('export function preShown('), k.indexOf('function preSec('));
  fs.writeFileSync(path.join(dir, 'ps.mjs'), body);
  const {preShown} = await import(pathToFileURL(path.join(dir, 'ps.mjs')).href);
  const L = [{pick: '2026-12-03', buy: '2026-12-07', rows: [[A, 3, 100]]}, {pick: '2026-12-04', buy: '2026-12-08', rows: [[B, 2, 100]]}, {pick: '2026-12-07', buy: '2026-12-09', rows: [[C, 1, 100]]}, {pick: '2026-12-08', buy: '2026-12-10', rows: []}];
  assert.deepEqual(preShown({pre: {lists: L}}, '2026-12-07').map(x => x.buy), ['2026-12-07', '2026-12-08']);
  assert.deepEqual(preShown({pre: {lists: L}}, '2026-12-09').map(x => x.buy), ['2026-12-09']);
  assert.deepEqual(preShown({pre: {lists: L}}, '2026-12-11').map(x => x.buy), ['2026-12-09'], '지난 것만 있으면 가장 늦은 줄');
});

test('사는 날에 실제로 산 곳(주문 1207-1241) — 꾀 장부 + 더 사기 묶음에서 그날 산 회사 · 줄마다 「샀어요」 · 한 줄 글 · 영어판', async () => {
  const k = src('site/su/su-sonja-kkoe.js'), css = src('site/su/su-sonja.css');
  const body = k.slice(k.indexOf('export function preGot('), k.indexOf('function preSec('));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'su-pre-got-'));
  fs.writeFileSync(path.join(dir, 'g.mjs'), body);
  const {preGot, preGotSay} = await import(pathToFileURL(path.join(dir, 'g.mjs')).href);
  const D = {kinds: ['hot', 'g01', 'g02'], buys: [['2026-12-07', 1, A, 1], ['2026-12-07', 0, B, 1], ['2026-12-08', 2, C, 1], ['2026-12-07', 2, A, 1]], up: {rows: [['2026-12-07', E, 1, '14:59', 5, [1]]]}};
  assert.deepEqual([...preGot(D, '2026-12-07')].sort(), [A, E].sort(), '꾀 장부(꾀만 · hot 뺌) + 더 사기 묶음');
  assert.deepEqual([...preGot(D, '2026-12-09')], []); assert.deepEqual([...preGot({}, '2026-12-07')], []);
  assert.equal(preGotSay(57, 3, true), '이 가운데 57곳을 샀어요. 예비 후보 밖에서 산 곳은 3곳이에요.');
  assert.equal(preGotSay(57, 0, true), '이 가운데 57곳을 샀어요.');
  assert.equal(preGotSay(0, 0, false), '사는 날 오후 3시 바로 전에 사면 산 곳에 「샀어요」를 붙여요.');
  assert.ok(k.includes("...(G.has(String(r[0])) ? [h('span', {class: 'sj-preb', text: '샀어요'})] : []),") && k.includes("h('p', {class: 'sj-ttl sj-pregs'"));
  assert.ok(css.includes('html.sj-on #su .sj-preb {') && /\.sj-preb \{[^}]*font-size: 1\.0625rem/.test(css), '글씨 17');
  const f = path.join(dir, 'su-en.mjs');
  fs.writeFileSync(f, src('site/su/su-en.js').replace("from '/su/su-en-dict.js'", 'from ' + JSON.stringify(pathToFileURL(path.join(root, 'site/su/su-en-dict.js')).href)));
  const {enText} = await import(pathToFileURL(f).href);
  assert.equal(enText('이 가운데 57곳을 샀어요. 예비 후보 밖에서 산 곳은 3곳이에요.'), '57 of these were bought. 3 bought companies were not candidates.');
  assert.ok(!/[가-힣]/.test(enText('사는 날 오후 3시 바로 전에 사면 산 곳에 「샀어요」를 붙여요.')));
});
