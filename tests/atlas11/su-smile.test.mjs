// 웃음 탭(주문 1216-0036 · 사장님 2026-12-16(서울) 00:36 「탭을 한나더 만들어 웃음 이라고 그래서 매일 그 웃음꾀 에서 3개졸목 찾아서 매일 1억 2펀씩 매수해 5일동안」
//   — docs/design/smile-2026-12-16/order-0036.txt) · 고르기 su_smile.py · 산 셈 su_smile.mjs · 따로 세는 검사 check_smile.mjs · 화면 su-sonja-kkoe.js vSmile · 길 #/l/u · 아래 탭 여덟째
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {SM, BT, BOOKS, smBookOk, smCodes, smPer, smNext, smLedger, smNone} from '../../scripts/atlas11/next/su_smile.mjs';
import {kstNow} from '../../scripts/atlas11/next/su_pick7.mjs';
import {CKS, CKB, TABS9, smData, smPick} from '../../scripts/atlas11/next/check_smile.mjs';
import {collectNow} from '../../scripts/atlas11/next/su_now.mjs';
import {NOW_URLS} from '../../lib/atlas11/su-now.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const rd = f => fs.readFileSync(path.join(root, f), 'utf8');
const PY = path.join(root, 'scripts/atlas11/next/su_smile.py');

test('규칙 값 — 장날 닷새 · 하루 1억 2천만 원 · 웃음 속 칼(g10) · 3곳 · 1만 원(파이썬 · 장부 · 검사가 같은 값)', () => {
  assert.deepEqual([...SM.days], ['2026-12-16', '2026-12-17', '2026-12-18', '2026-12-21', '2026-12-22']);
  assert.deepEqual([SM.perDay, SM.three, SM.kind, SM.px, SM.rule], [120_000_000, 3, 'g10', 10_000, 'smile-v1']);
  assert.deepEqual([[...CKS.days], CKS.perDay, CKS.three, CKS.kind, CKS.px, CKS.rule, CKS.all], [[...SM.days], SM.perDay, SM.three, SM.kind, SM.px, SM.rule, SM.perDay * SM.days.length], '검사가 따로 아는 값과 같음');
  const src = fs.readFileSync(PY, 'utf8');
  for (const [k, v] of [['RULE', "'smile-v1'"], ['KIND', "'g10'"], ['THREE', '3'], ['PER_DAY', '120_000_000']]) assert.match(src, new RegExp('^' + k + ' = ' + v + '(?![\\w])', 'm'), k);
  assert.match(src, /^DAYS = \('2026-12-16', '2026-12-17', '2026-12-18', '2026-12-21', '2026-12-22'\)/m);
  assert.match(src, /P7\.PX_MIN/, '1만 원 거름은 꾀 일곱 새 장부와 같은 값'); assert.match(src, /P7\.NEED/, '기록 1년 거름도 같은 값');
  assert.equal(smPer(3), 40_000_000); assert.equal(smPer(2), 60_000_000); assert.equal(smPer(0), 0);
  for (const d of SM.days) assert.ok([1, 2, 3, 4, 5].includes(new Date(d + 'T00:00:00Z').getUTCDay()), d + ' 평일');
});

test('고르기 스스로 시험 — 한 달 오르고 닷새 내린 곳만 · 1만 원 이하 · 기록 짧은 곳 뺌 · 꾀 점수 차례 · 앞 3곳 · 증거(2시 값 · 닷새 앞 · 스무 장날 앞)', () => {
  const r = spawnSync('python3', [PY, '--selftest'], {encoding: 'utf8', timeout: 240000});
  assert.equal(r.status, 0, r.stderr || r.stdout); assert.match(r.stdout, /웃음 스스로 시험 통과/); assert.match(r.stdout, /빗대어 스스로 시험 통과/, '빗대어 꾸짖기 — 업종이 내렸는데 혼자 버틴 곳만 · 증거 i20 < 0');
});

const D1 = '2026-12-16', D2 = '2026-12-17';
const rec = (day, codes) => ({rule: 'smile-v1', s36: 'x', kind: 'g10', day, hm: '14:00', d5: '2026-11-21', d20: '2026-11-06', universe: {all: 10, priced: 9, cheap: 2, short: 1, in: 6}, funnel: {n: 6, mc: 1, cut: 2, mean: 4, all: 4, k: codes.length},
  cands: codes.map((c, i) => ({c, score: 0.9 - i / 100, px: 20000 + i, p5: 21000 + i, p20: 15000 + i})), three: codes.slice(0, 3).map(c => ({c})), secs: 1});
const BOOK = {schema: 'su-smile-book-1', rule: 'smile-v1', kind: 'g10', week: [...SM.days], perDay: SM.perDay, three: 3, days: {[D1]: rec(D1, ['000001', '000002', '000003', '000004'])}};

test('산 셈 — 3시 바로 전 값(14:59 봉까지) · 없으면 굳은 장 끝 값 · 나눈 돈 · 주 수 · 지금 값 · 검사 셈과 같음', () => {
  assert.ok(smBookOk(BOOK)); assert.deepEqual(smCodes(BOOK), ['000001', '000002', '000003'], '산 3곳만(후보 넷째 빼고)');
  const bars = {[D1]: {t: {'000001': [20100, '14:59'], '000002': [30000, '15:00']}, w: {}}}, closes = {'000001': {[D1]: 20500}, '000002': {[D1]: 30500}}, names = {'000001': '가', '000002': '나', '000003': '다'};
  // 오후 2시 40분 — 3시 바로 전 값이 있는 곳만 산 셈(3시 봉은 쓰지 않음 · 장 끝 값은 아직 굳지 않음)
  const a = smLedger({book: BOOK, bars, closes, dates: [D1], tick: null, names, now: '2026-12-16T05:40:00Z'});
  assert.deepEqual(a.lots.map(x => [x.c, x.px, x.hm, x.q, x.cost, x.done]), [['000001', 20100, '14:59', 1990, 1990 * 20100, true], ['000002', null, null, 0, 0, false], ['000003', null, null, 0, 0, false]]);
  assert.deepEqual(a.days, [{d: D1, n: 3, per: 40_000_000, bought: 1, cost: 1990 * 20100}]); assert.equal(a.next, D2, '다음 고를 날');
  assert.deepEqual(a.lots[0].now, 20100, '산 뒤 값이 아직 없으면 산 값 그대로'); assert.equal(a.lots[0].at, null);
  const IN = (L, now, tick = null) => ({schema: 'su-smile-in-1', book: BOOK, bars, closes, dates: [D1], tick, names, now: L.made});
  assert.deepEqual(smData(a, IN(a)).bad, [], '검사 셈과 같음(오후 2시 40분)');
  // 오후 4시 30분 — 장 끝 값이 굳음: 3시 바로 전 값이 없는 곳은 장 끝 값에 산 셈
  const b = smLedger({book: BOOK, bars, closes, dates: [D1], tick: null, names, now: '2026-12-16T07:30:00Z'});
  assert.deepEqual(b.lots.map(x => [x.c, x.px, x.hm, x.q, x.done]), [['000001', 20100, '14:59', 1990, true], ['000002', 30500, '15:30', 1311, true], ['000003', null, null, 0, false]]);
  assert.deepEqual([b.lots[0].now, b.lots[0].at], [20500, D1 + ' 15:30']);
  assert.equal(b.total.cost, 1990 * 20100 + 1311 * 30500); assert.equal(b.total.value, 1990 * 20500 + 1311 * 30500); assert.ok(b.total.cost <= SM.perDay);
  assert.deepEqual(smData(b, IN(b)).bad, [], '검사 셈과 같음(오후 4시 30분)');
  // 다음 날 오전 10시 — 한 시간 값이 굳은 장 끝 값보다 늦으면 그 값
  const tick = {day: D2, hm: '10:01', p: {'000001': 21000}};
  const c = smLedger({book: BOOK, bars, closes, dates: [D1], tick, names, now: '2026-12-17T01:05:00Z'});
  assert.deepEqual([c.lots[0].now, c.lots[0].at, c.at], [21000, D2 + ' 10:01', D2 + ' 10:01']); assert.equal(c.next, D2, '오늘 고를 날(아직 2시 전)');
  assert.deepEqual(smData(c, IN(c, null, tick)).bad, []);
  // 검사가 틀린 셈을 잡음 — 주 수 · 산 값 · 모두 합 · 다음 고를 날
  for (const bad of [L => { L.lots[0].q += 1; }, L => { L.lots[1].px = 30000; }, L => { L.total.cost += 1; }, L => { L.next = '2026-12-18'; }, L => { L.sealed = []; }]) {
    const L = structuredClone(c); bad(L); assert.ok(smData(L, IN(L, null, tick)).bad.length > 0, String(bad));
  }
  assert.ok(smData({...c, perDay: 1}, IN(c, null, tick)).bad.length > 0, '꼴');
});

test('아직 고른 날이 없을 때 — 다음 고를 날 = 오늘 이후 닷새 가운데 첫 날 · 닷새가 지나면 없음', () => {
  assert.equal(smNone('2026-12-15T15:30:00Z').next, '2026-12-16'); assert.equal(smNone('2026-12-17T01:00:00Z').next, '2026-12-17');
  assert.equal(smNone('2026-12-23T01:00:00Z').next, null); assert.deepEqual(smData(smNone('2026-12-16T01:00:00Z'), null).bad, []);
  assert.equal(smNext([D1], kstNow('2026-12-16T07:00:00Z')), D2); assert.equal(smNext(SM.days, null), null);
  assert.equal(smLedger({book: null}), null, '장부가 없으면 화면은 smNone');
});

test('고른 셈 따로 다시 — 후보 꾀 점수 차례 · 앞 3곳 · 웃음 속 칼 뜻(2시 값 > 스무 장날 앞 · < 닷새 앞) · 사이트 회사 자료로 다시 셈', () => {
  const dates = Array.from({length: 25}, (_, i) => '2026-11-' + String(i + 1).padStart(2, '0')), past = dates; // 12월 16일 앞 장날 스물다섯
  const r = BOOK.days[D1], co = {}, bars = {[D1]: {w: {}}};
  for (const x of r.cands) { const cl = dates.map(() => 18000); cl[dates.indexOf('2026-11-21')] = x.p5; cl[dates.indexOf('2026-11-06')] = x.p20; co[x.c] = {close: cl, k0: 0}; bars[D1].w[x.c] = [x.px, '13:59']; }
  assert.equal(past.at(-5), '2026-11-21'); assert.equal(past.at(-20), '2026-11-06');
  assert.deepEqual(smPick(BOOK, bars, dates, co).bad, []);
  const B2 = structuredClone(BOOK); B2.days[D1].cands[1].p5 = 19000; co['000002'].close[dates.indexOf('2026-11-21')] = 19000; // 2시 값이 닷새 앞보다 높음 = 웃음 속 칼 뜻이 아님
  assert.ok(smPick(B2, bars, dates, co).bad.some(x => /웃음 속 칼 뜻/.test(x)));
  const B3 = structuredClone(BOOK); B3.days[D1].three = [{c: '000002'}, {c: '000001'}, {c: '000003'}]; assert.ok(smPick(B3, bars, dates, co).bad.some(x => /앞 3곳/.test(x)));
  const B4 = structuredClone(BOOK); B4.days[D1].cands[3].score = 0.95; assert.ok(smPick(B4, bars, dates, co).bad.some(x => /꾀 점수/.test(x)));
  const b5 = structuredClone(bars); b5[D1].w['000001'] = [r.cands[0].px, '14:00']; assert.ok(smPick(BOOK, b5, dates, co).bad.length > 0, '2시 값은 13:59 봉까지');
});

test('지금 값 받기 — 웃음 장부가 산 곳도 받음', async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'su-smile-now-'));
  fs.mkdirSync(path.join(tmp, 'public/data/atlas11/view'), {recursive: true}); fs.mkdirSync(path.join(tmp, 'reports/atlas11/su21'), {recursive: true});
  fs.writeFileSync(path.join(tmp, 'public/data/atlas11/view/board.json'), JSON.stringify({asOf: '2026-12-15', companies: [{code: '005930'}]}));
  fs.writeFileSync(path.join(tmp, 'reports/atlas11/su21/smile.json'), JSON.stringify({...BOOK, days: {[D1]: rec(D1, ['030520'])}}));
  const asked = []; const fetcher = {get: async url => { asked.push(url); return {ok: false, url, error: 'X'}; }};
  const out = await collectNow({now: '2026-12-16T06:01:00Z', rootDir: tmp, fetcher});
  assert.equal(out.prices.of, 2); assert.ok(asked.includes(NOW_URLS.stock('030520')) && asked.includes(NOW_URLS.stock('005930')));
});

test('묶기 · 값 받기 · 검사 · 화면 길 — 함께 바뀜', () => {
  const pk = rd('scripts/atlas11/package.mjs'), bars = rd('scripts/atlas11/next/su_bars.mjs'), now = rd('scripts/atlas11/next/su_now.mjs'), ck = rd('scripts/atlas11/next/check_su.mjs');
  assert.match(pk, /su_smile\.py'\), '--live', dist, '--repo', root, \.\.\.\(keepJob \? \['--keep'\] : \[\]\)/, '고르기는 올리기 작업만 장부에 적음');
  assert.match(pk, /su_smile\.mjs'\), '--repo', root, '--live', dist, '--out', path\.join\(dist, 'su\/data\/su-smile\.json'\)/);
  assert.ok(pk.indexOf('su_pick7.mjs') < pk.indexOf('su_smile.py'), '꾀 일곱 새 장부 뒤(같은 바탕 · 같은 회차)');
  assert.match(bars, /\.\.\.smCodes\(sm\), \.\.\.smCodes\(bt\)/, '3시 바로 전 값(웃음 · 빗대어)'); assert.match(now, /\.\.\.smCodes\(sm\), \.\.\.smCodes\(bt\)/, '지금 값(웃음 · 빗대어)');
  assert.match(bars, /reports\/atlas11\/su21\/bit\.json/); assert.match(now, /reports\/atlas11\/su21\/bit\.json/);
  assert.match(pk, /su_smile\.py'\), '--which', 'bit', '--live', dist, '--repo', root, \.\.\.\(keepJob \? \['--keep'\] : \[\]\)/, '빗대어 고르기도 올리기 작업만 장부에 적음');
  assert.match(pk, /su_smile\.mjs'\), '--which', 'bit', '--repo', root, '--live', dist, '--out', path\.join\(dist, 'su\/data\/su-bit\.json'\)/);
  assert.match(ck, /await checkSmile\(\{base, browser, check, QUIET, W: '82 ', BG\}\)/, '검사 82'); assert.match(ck, /await checkSmile\(\{base, browser, check, QUIET, W: '83 ', BG, C: CKB\}\)/, '검사 83 빗대어');
  const su = rd('site/su/su.js'), top = rd('site/su/su-sonja-top.js'), kk = rd('site/su/su-sonja-kkoe.js');
  assert.match(su, /hh === '#\/l\/u'\) \{ const M = await kkoeM\(\); return await paintSj\(hh, root, \(\) => M\.vSmile\(XS\)\); \}/);
  assert.match(top, /\['꾸준', '#\/l\/j'\], \['웃음', '#\/l\/u'\], \['빗대어', '#\/l\/v'\]\]/, '아래 탭 여덟째 = 웃음 · 아홉째 = 빗대어');
  assert.match(su, /hh === '#\/l\/v'\) \{ const M = await kkoeM\(\); return await paintSj\(hh, root, \(\) => M\.vBit\(XS\)\); \}/);
  assert.match(kk, /export const SMC = Object\.freeze\(\{schema: 'su-smile-1', rule: 'smile-v1', kind: 'g10', T: SM_T, data: DSM, seal: '웃', page: 'smile', tab: 8,/);
  assert.match(kk, /export const BTC = Object\.freeze\(\{schema: 'su-bit-1', rule: 'bit-v1', kind: 'g26', T: BT_T, data: DBT, seal: '빗', page: 'bit', tab: 9,/);
  assert.match(kk, /export const DSM = '\/su\/data\/su-smile\.json'/); assert.match(kk, /export const DBT = '\/su\/data\/su-bit\.json'/);
  assert.match(kk, /return frame\(\{title: T\.h1, page: C\.page, kids, tab: C\.tab, next: \{\.\.\.C\.next\}, when: D\}\);/);
  assert.match(top, /const C4 = Object\.freeze\(\[0, 1, -1, 3, 4, 2, 5, 6, 7, 8\]\);/, '쪽 9 → 켜진 탭 8(아홉째)');
  const css = rd('site/su/su-sonja.css');
  assert.match(css, /@media \(max-width: 460px\) \{ html\.sj-on #su \.sj-tabs \{ grid-template-columns: repeat\(9, 50px\);/, '460 폭 아래 탭 줄 옆으로(칸 50)');
  assert.ok(!/repeat\(8, /.test(css), '탭 여덟 칸 꼴 0');
});

test('화면 글 — 쉬운 말 · 한자 · 영어 · % 0 · 영어판 낱말 모두', () => {
  const kk = rd('site/su/su-sonja-kkoe.js'), dict = rd('site/su/su-en-dict.js'), en = rd('site/su/su-en.js');
  const blockOf = k => { const i0 = kk.indexOf('export const ' + k + ' = Object.freeze('); assert.ok(i0 >= 0, k); return kk.slice(i0, kk.indexOf('])});', i0) + 5); }; // 글 덩이(웃음 · 빗대어)
  const says = [...(blockOf('SM_T') + blockOf('BT_T')).matchAll(/'([^']+)'/g)].map(m => m[1]);
  assert.ok(says.length >= 44, '글 ' + says.length);
  for (const t of says) {
    assert.ok(!/[%A-Za-z一-鿿]/.test(t), '한자 · 영어 · % 0 — ' + t);
    if (t === SM.days[0]) continue;
    if (t === '고른 곳이 없어서 사지 않았어요.') { assert.match(en, /고른 곳이 없어서 사지 않았어요/); continue; } // 날 앞에 붙는 말 — 영어판 줄 꼴
    assert.ok(dict.includes(JSON.stringify(t) + ':'), '영어판 낱말 — ' + t);
  }
  assert.ok(dict.includes('"탭 — 오늘 · 꾀 · 사고팔 · 멈춤 · 기록 · 견줌 · 꾸준 · 웃음":'), '탭 여덟 이름표 영어');
  assert.ok(dict.includes('"탭 — 오늘 · 꾀 · 사고팔 · 멈춤 · 기록 · 견줌 · 꾸준 · 웃음 · 빗대어":'), '탭 아홉 이름표 영어');
  for (const k of ['빗대어', '빗', '웃음도 볼까?']) assert.ok(dict.includes(JSON.stringify(k) + ':'), '영어판 — ' + k);
  assert.match(en, /장날마다 가짜 돈 \(\$\{W\}\)으로 3곳을 사요/);
});

test('빗대어 장부(주문 1228-1554) — 꾀 빗대어 꾸짖기 · 장날 닷새(12월 29 · 30일 · 1월 4 · 5 · 6일) · 같은 셈 · 검사 셈과 같음', () => {
  assert.deepEqual([BT.kind, BT.rule, BT.schema, BT.book, BT.perDay, BT.three, BT.file], ['g26', 'bit-v1', 'su-bit-1', 'su-bit-book-1', 120_000_000, 3, 'reports/atlas11/su21/bit.json']);
  assert.deepEqual([...BT.days], ['2026-12-29', '2026-12-30', '2027-01-04', '2027-01-05', '2027-01-06']); assert.deepEqual([...CKB.days], [...BT.days]);
  assert.deepEqual([CKB.kind, CKB.rule, CKB.schema, CKB.book, CKB.inSchema, CKB.hash, CKB.page, CKB.tabI], ['g26', 'bit-v1', 'su-bit-1', 'su-bit-book-1', BT.inSchema, '#/l/v', 'bit', 8]);
  assert.equal(TABS9, '오늘 꾀 사고팔 멈춤 기록 견줌 꾸준 웃음 빗대어'); assert.equal(BOOKS.bit, BT); assert.equal(BOOKS.smile, SM);
  for (const d of BT.days) assert.ok([1, 2, 3, 4, 5].includes(new Date(d + 'T00:00:00Z').getUTCDay()), d + ' 평일');
  // 장 달력 — 12월 31일 연말 휴장 · 1월 1일 신정 · 새해 첫 장날 1월 4일 · 1월 6일까지 덮음
  const cal = JSON.parse(rd('public/data/rolling-calendar.json'));
  assert.ok(cal.coverageEnd >= '2027-01-06' && BT.days.every(d => cal.sessions.includes(d)) && !cal.sessions.includes('2026-12-31') && !cal.sessions.includes('2027-01-01') && cal.holidays['2027-01-01']);
  assert.equal(cal.sessions.filter(d => d < '2027-01-04').at(-1), '2026-12-30', '1월 4일 앞 장날 = 12월 30일');
  const D = '2026-12-29', rec = {rule: 'bit-v1', s36: 'x', kind: 'g26', day: D, hm: '14:00', d5: '2026-11-21', d20: '2026-11-06', universe: {all: 10, priced: 9, cheap: 2, short: 1, in: 6}, funnel: {n: 6, mc: 1, cut: 2, mean: 4, all: 4, k: 4},
    cands: ['000001', '000002', '000003', '000004'].map((c, i) => ({c, score: 0.9 - i / 100, px: 20000 + i, p5: 21000 + i, p20: 15000 + i, ind: '반도체', i20: -0.05 - i / 100, peers: 8})), three: ['000001', '000002', '000003'].map(c => ({c})), secs: 1};
  const book = {schema: 'su-bit-book-1', rule: 'bit-v1', kind: 'g26', week: [...BT.days], perDay: BT.perDay, three: 3, days: {[D]: rec}};
  assert.ok(smBookOk(book, BT) && !smBookOk(book, SM), '장부 꼴 — 웃음 장부와 섞이지 않음');
  const bars = {[D]: {t: {'000001': [20100, '14:59'], '000002': [30000, '14:59'], '000003': [16000, '14:58']}, w: {}}}, names = {'000001': '가', '000002': '나', '000003': '다'};
  const L = smLedger({book, bars, closes: {}, dates: [D], tick: null, names, now: '2026-12-29T06:30:00Z', C: BT});
  assert.equal(L.schema, 'su-bit-1'); assert.deepEqual(L.lots.map(x => [x.c, x.q, x.done]), [['000001', 1990, true], ['000002', 1333, true], ['000003', 2500, true]]);
  assert.equal(L.next, '2026-12-30'); assert.ok(L.total.cost <= BT.perDay);
  assert.equal(smLedger({book, bars, closes: {}, dates: [D], tick: null, names, now: '2026-12-29T06:30:00Z'}), null, '웃음 꼴로는 빗대어 장부를 읽지 않음');
  const IN = {schema: BT.inSchema, book, bars, closes: {}, dates: [D], tick: null, names, now: L.made};
  assert.deepEqual(smData(L, IN, CKB).bad, [], '검사 셈과 같음');
  assert.ok(smData(L, IN, CKS).bad.length > 0, '웃음 검사 꼴로는 맞지 않음');
  const L2 = structuredClone(L); L2.lots[2].q -= 1; assert.ok(smData(L2, IN, CKB).bad.length > 0, '주 수 틀림을 잡음');
  assert.equal(smNone('2026-12-30T06:00:00Z', BT).next, '2026-12-30'); assert.equal(smNone('2026-12-31T01:00:00Z', BT).next, '2027-01-04', '연말 휴장 · 신정 다음 첫 장날');
  assert.equal(smNext(['2026-12-29', '2026-12-30'], null, BT), '2027-01-04'); assert.deepEqual(smData(smNone('2026-12-28T15:30:00Z', BT), null, CKB).bad, []);
  // 고른 셈 따로 — 빗대어 꾸짖기 뜻(2시 값 ≥ 스무 장날 앞 · 업종 가운데 값 0 아래)
  const dates = Array.from({length: 25}, (_, i) => '2026-11-' + String(i + 1).padStart(2, '0')), co = {}, bw = {[D]: {w: {}}};
  for (const x of rec.cands) { const cl = dates.map(() => 18000); cl[dates.indexOf('2026-11-21')] = x.p5; cl[dates.indexOf('2026-11-06')] = x.p20; co[x.c] = {close: cl, k0: 0}; bw[D].w[x.c] = [x.px, '13:59']; }
  assert.deepEqual(smPick(book, bw, dates, co, CKB).bad, []);
  const B2 = structuredClone(book); B2.days[D].cands[1].i20 = 0.01; assert.ok(smPick(B2, bw, dates, co, CKB).bad.some(x => /빗대어 꾸짖기 뜻/.test(x)), '업종이 오른 곳은 뜻이 아님');
  const B3 = structuredClone(book); B3.days[D].cands[0].p20 = 20500; const co3 = structuredClone(co); co3['000001'].close[dates.indexOf('2026-11-06')] = 20500;
  assert.ok(smPick(B3, bw, dates, co3, CKB).bad.some(x => /빗대어 꾸짖기 뜻/.test(x)), '자기 한 달이 0 아래면 뜻이 아님');
  assert.deepEqual(Object.keys(smPick(book, bw, dates, co, CKS).rows), [], '웃음 날이 아니어서 웃음 꼴로는 세지 않음');
});

test('첫 쪽 꾸밈 가볍게 — 꾸준 · 꾀 일곱 새 장부 덩이는 su-face2.css 맨 앞(주문 1228-1554 · 느린 4G 첫 그림 2.5초 안)', () => {
  const a = rd('site/su/su-sonja.css'), f = rd('site/su/su-face2.css'), c04 = f.indexOf('/* ── 주문 1130-1243 C04'), m = f.indexOf('/* ── 주문 1228-1554');
  for (const k of ['.sj-kjlk', '.sj-kjln1', 'ol.sj-p7track']) { assert.ok(!a.includes(k), '첫 쪽 꾸밈에 없음 — ' + k); const i = f.indexOf(k); assert.ok(i > m && i < c04, '둘째 판 꾸밈 맨 앞 덩이에 있음 — ' + k); }
  assert.ok(m > 0 && m < c04, '옮긴 덩이는 C04 앞(차례 그대로)');
  assert.ok(a.includes('repeat(9, 50px)') && !f.includes('.sj-tabs'), '탭 줄 꾸밈은 첫 쪽 꾸밈에 그대로');
});

test('검사 54 나) — 회사 이름 속 「원」(미원화학)은 값으로 세지 않음(주문 1228-1554 진짜 사이트 검사 4/11)', () => {
  const ck = rd('scripts/atlas11/next/check_su.mjs');
  assert.ok(ck.includes("!g.coRows[0].replace(want.name, '').includes('원')") && !ck.includes("!g.coRows[0].includes('원')"), '첫 줄은 이름을 뺀 뒤 「원」을 셈');
  const row0 = '꾀가 고른 회사 미원화학', name = '미원화학';
  assert.equal(row0.replace(name, '').includes('원'), false, '이름에 「원」이 있어도 통과');
  assert.equal(('꾀가 고른 회사 미원화학 12,840원').replace(name, '').includes('원'), true, '값이 첫 줄에 오면 걸림');
});
