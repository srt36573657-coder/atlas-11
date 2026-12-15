// 웃음 탭(주문 1216-0036 · 사장님 2026-12-16(서울) 00:36 「탭을 한나더 만들어 웃음 이라고 그래서 매일 그 웃음꾀 에서 3개졸목 찾아서 매일 1억 2펀씩 매수해 5일동안」
//   — docs/design/smile-2026-12-16/order-0036.txt) · 고르기 su_smile.py · 산 셈 su_smile.mjs · 따로 세는 검사 check_smile.mjs · 화면 su-sonja-kkoe.js vSmile · 길 #/l/u · 아래 탭 여덟째
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {SM, smBookOk, smCodes, smPer, smNext, smLedger, smNone} from '../../scripts/atlas11/next/su_smile.mjs';
import {kstNow} from '../../scripts/atlas11/next/su_pick7.mjs';
import {CKS, smData, smPick} from '../../scripts/atlas11/next/check_smile.mjs';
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
  assert.equal(r.status, 0, r.stderr || r.stdout); assert.match(r.stdout, /웃음 스스로 시험 통과/);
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
  assert.match(bars, /\.\.\.smCodes\(sm\)/, '3시 바로 전 값'); assert.match(now, /\.\.\.smCodes\(sm\)/, '지금 값');
  assert.match(ck, /await checkSmile\(\{base, browser, check, QUIET, W: '82 ', BG\}\)/, '검사 82');
  const su = rd('site/su/su.js'), top = rd('site/su/su-sonja-top.js'), kk = rd('site/su/su-sonja-kkoe.js');
  assert.match(su, /hh === '#\/l\/u'\) \{ const M = await kkoeM\(\); return await paintSj\(hh, root, \(\) => M\.vSmile\(XS\)\); \}/);
  assert.match(top, /\['꾸준', '#\/l\/j'\], \['웃음', '#\/l\/u'\]\]/, '아래 탭 여덟째 = 웃음');
  assert.match(kk, /frame\(\{title: SM_T\.h1, page: 'smile', kids, tab: 8,/);
  assert.match(kk, /export const DSM = '\/su\/data\/su-smile\.json'/);
});

test('화면 글 — 쉬운 말 · 한자 · 영어 · % 0 · 영어판 낱말 모두', () => {
  const kk = rd('site/su/su-sonja-kkoe.js'), dict = rd('site/su/su-en-dict.js'), en = rd('site/su/su-en.js');
  const i0 = kk.indexOf('export const SM_T = Object.freeze('), blk = kk.slice(i0, kk.indexOf('/** 자료 꼴', i0));
  const says = [...blk.matchAll(/'([^']+)'/g)].map(m => m[1]);
  assert.ok(says.length >= 20, '글 ' + says.length);
  for (const t of says) {
    assert.ok(!/[%A-Za-z一-鿿]/.test(t), '한자 · 영어 · % 0 — ' + t);
    if (t === SM.days[0]) continue;
    if (t === '고른 곳이 없어서 사지 않았어요.') { assert.match(en, /고른 곳이 없어서 사지 않았어요/); continue; } // 날 앞에 붙는 말 — 영어판 줄 꼴
    assert.ok(dict.includes(JSON.stringify(t) + ':'), '영어판 낱말 — ' + t);
  }
  assert.ok(dict.includes('"탭 — 오늘 · 꾀 · 사고팔 · 멈춤 · 기록 · 견줌 · 꾸준 · 웃음":'), '탭 여덟 이름표 영어');
  assert.match(en, /장날마다 가짜 돈 \(\$\{W\}\)으로 3곳을 사요/);
});
