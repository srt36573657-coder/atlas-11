// 회사 쪽 여섯 칸 시험(주문 1130-1243 · 사장님 2026-11-30(서울) 12:43 「내 지인들이 소자병법을 보고 제안한 내용이다 … 이제안대로 만들어야 하는데 정말 초 전문가 답게」 · 13:23 「어 맞아」 · 14:07 이어서)
//   박승혁 님 「회사」 메뉴 → #/c/<번호>: 찾기 → ① 한눈에 → ② 하는 일 → ③ 번 돈 세 해 → ④ 조심할 것 셋 → ⑤ 지나온 길과 요즘 소식 → ⑥ 옛 칸(설계 docs/design/su-face-2026-11-30/prep36/C05.md)
//   site/su/su-coval-core.js 셈 · 화면 글 — 값 줄 잇기(co + view · 날짜 하나) · 한눈에 · 어제보다 · 1년 가장 크게 떨어진 때 · 1주 · 1달 · 1년 100원이 · 번 돈 세 해 · 줄어든 해 · 빚 · 소식 수와 날 · 하는 일 쉬운 말
//   글 규칙(BUILD-RULES · B06 · D01): 「%」 0 · 한자 0 · 영어 글자 0 · 쓰지 않을 말 0(words.js) · 앞날 말(전망 · 목표 · 오를) 0 · 한 문장 30자 안(띄어쓰기 빼고) · 영어판 짝(su-en.js 로 옮기면 한글 0)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

import * as C from '../../site/su/su-coval-core.js';
import {screenHits, ruinHits} from '../../site/next/words.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
/** 장날 n 개(주말 빼고) — 2025-01-02 부터 */
const daysFrom = (n, start = '2025-01-02') => { const out = []; for (let d = new Date(start + 'T00:00:00Z'); out.length < n; d.setUTCDate(d.getUTCDate() + 1)) if (d.getUTCDay() % 6) out.push(d.toISOString().slice(0, 10)); return out; };
const ser = (c, d = c.map((_, i) => '2026-01-' + String(i + 1).padStart(2, '0'))) => ({c, d, src: 'co', from: null});
const HANJA = /[㐀-䶿一-鿿豈-﫿]/, LATIN = /[A-Za-z]/, FUT = /전망|목표|오를|예상|기대|추천|대박|원금 보장|수익/;
const nsLen = t => t.replace(/\s/g, '').length;
/** 화면 글 규칙 — 문장마다 */
function rules(t, where) {
  assert.ok(!t.includes('%'), where + ' 「%」 0 — ' + t);
  assert.ok(!HANJA.test(t), where + ' 한자 0 — ' + t);
  assert.ok(!LATIN.test(t), where + ' 영어 글자 0 — ' + t);
  assert.deepEqual([...screenHits(t), ...ruinHits(t).map(x => x.word)], [], where + ' 쓰지 않을 말 0 — ' + t);
  assert.ok(!FUT.test(t), where + ' 앞날 · 권하는 말 0 — ' + t);
  for (const s of t.split(/(?<=[.?!])\s+/)) assert.ok(nsLen(s) <= 30, where + ' 한 문장 30자 안(띄어쓰기 빼고) — ' + s);
}

test('값 줄 잇기 — view 가 새것이면 co 앞쪽 + view 60날(겹친 날은 view 값) · 옛것이면 co 그대로 · 날짜를 모르면 view 만', () => {
  const D = daysFrom(300), co = {k0: 0, close: D.map((_, i) => 1000 + i), c: {priceDate: D[299]}};
  const vd = [...D.slice(260), ...daysFrom(30, '2026-03-02')].slice(0, 60), view = {closes60: vd.map((d, i) => ({date: d, close: 5000 + i}))}, days = {dates: D};
  const S = C.seriesOf(co, days, view);
  assert.equal(S.src, 'mix'); assert.equal(S.from, vd[0]);
  assert.equal(S.c.length, 260 + 60, '겹친 날 40개는 한 번만');
  assert.deepEqual(S.c.slice(-60), vd.map((_, i) => 5000 + i), '겹친 날 · 새 날 모두 view 값');
  assert.deepEqual(S.c.slice(0, 260), D.slice(0, 260).map((_, i) => 1000 + i));
  assert.ok(S.d.every((d, i) => !i || S.d[i - 1] < d), '날짜는 앞에서 뒤로 · 같은 날 0');
  assert.equal(C.seriesOf(co, days, {closes60: [{date: D[10], close: 1}, {date: D[11], close: 2}]}).src, 'co', 'view 가 옛것(10월에 멈춘 곳) — co 그대로');
  assert.equal(C.seriesOf(co, days, null).src, 'co');
  const und = C.seriesOf({...co, k0: 3}, days, view); assert.equal(und.src, 'view', 'co 날짜를 못 세고 view 가 priceDate 보다 새것 — view 만'); assert.equal(und.c.length, 60);
  const gap = C.seriesOf(co, days, {closes60: daysFrom(5, '2027-01-04').map((d, i) => ({date: d, close: 9 + i}))}); assert.equal(gap.src, 'view', 'view 첫날이 co 끝보다 늦음(틈) — 잇지 않음');
  assert.equal(C.seriesOf({k0: 0, close: [0, -1, 'x', 5, 6], c: {}}, {dates: daysFrom(5)}, null).c.join(), '5,6', '0 · 음수 · 글자는 뺌');
});

test('한눈에 — 지금 · 어제보다 · 1년(값 252개) 가장 낮을 때와 높을 때(같은 값이면 앞선 날) · 자리', () => {
  const c = [500, ...Array.from({length: 251}, (_, i) => 100 + (i % 7) * 10), 160, 150], S = ser(c, c.map((_, i) => 'd' + i));
  const G = C.glanceOf(S);
  assert.equal(G.now, 150); assert.equal(G.prev, 160); assert.equal(G.move, -10); assert.equal(G.day, 'd253'); assert.equal(G.prevDay, 'd252');
  assert.equal(G.days, C.YEAR_N - 1);
  assert.equal(G.hi, 160, '맨 앞 500 은 1년(값 252개) 밖'); assert.equal(G.lo, 100); assert.equal(G.loDay, 'd8', '같은 값이면 앞선 날(1년 안 첫 100 · d1 의 100 은 1년 밖)');
  assert.equal(Math.round(G.pos * 1000), Math.round((150 - 100) / (160 - 100) * 1000));
  assert.equal(C.glanceOf(ser([7])), null);
  assert.equal(C.glanceOf(ser([5, 5])).pos, 0.5, '높고 낮음이 같으면 가운데');
  const vS = {...ser([1, 2, 3], ['2026-11-10', '2026-11-11', '2026-11-13']), src: 'mix'};
  assert.equal(C.glanceOf(vS, {prevGap: true, prevDate: '2026-11-11'}).gap, true, '새 판이 앞 장날을 빠뜨림 — 견준 날을 적음');
  assert.equal(C.glanceOf({...vS, src: 'co'}, {prevGap: true, prevDate: '2026-11-11'}).gap, false, 'co 줄이면 새 판 표시를 안 씀');
});

test('어제보다 한 줄 — 오름 · 내림 · 같음 · 앞 장날을 빠뜨렸으면 그날', () => {
  assert.deepEqual(C.moveSay({move: 7800, gap: false}), {m: 'up', t: '어제보다 7,800원 올랐어요.'});
  assert.deepEqual(C.moveSay({move: -2000, gap: false}), {m: 'dn', t: '어제보다 2,000원 내렸어요.'});
  assert.deepEqual(C.moveSay({move: 0, gap: false}), {m: 'eq', t: '어제와 같아요.'});
  assert.equal(C.moveSay({move: -50, gap: true, prevDay: '2026-11-11', day: '2026-11-13'}).t, '11월 11일보다 50원 내렸어요.');
  assert.equal(C.moveSay({move: 0, gap: true, prevDay: '2025-12-30', day: '2026-01-02'}).t, '2025년 12월 30일과 같아요.', '해가 다르면 해를 붙임');
  assert.equal(C.moveSay(null), null);
});

test('조심할 것 하나 — 1년 사이 가장 크게 떨어진 때(그때까지 가장 높던 값 → 바닥) · 날짜 둘 · 100원이 ○원 · 해를 넘으면 해를 붙임', () => {
  const S = ser([100, 120, 90, 150, 120, 130], ['2025-11-20', '2025-12-03', '2026-01-05', '2026-06-18', '2026-11-06', '2026-11-13']);
  const D = C.dropOf(S);
  assert.equal(D.pk, 120); assert.equal(D.lo, 90); assert.equal(D.pkI, 1); assert.equal(D.loI, 2); assert.equal(Math.round(D.r * 1000), -250, '120 → 90 이 150 → 120 보다 깊음');
  assert.deepEqual(C.dropSay(D, '2026-11-13'), {v: '75원', from: '2025년 12월 3일 120원에서', to: '1월 5일 90원까지 내렸어요.'});
  assert.deepEqual(C.dropSay(C.dropOf(ser([1, 2, 3])), null), {none: true}, '떨어진 날이 없음');
  assert.equal(C.dropSay(null), null);
  const long = [1000, ...Array.from({length: 260}, (_, i) => 100 + i)], L = C.dropOf(ser(long, long.map((_, i) => 'd' + i)));
  assert.equal(L.r, 0, '1000 은 1년 밖 — 그 뒤로는 오르기만'); assert.equal(L.days, C.YEAR_N - 1);
});

test('지나온 길 — 1주 5 · 1달 20 · 1년 251 장날 전 값으로 100원이 · 꺾은선 점선(1년 전 값)과 같은 날 · 오름 · 내림 · 그만큼 지난 값이 없으면 뺌', () => {
  const c = Array.from({length: 300}, (_, i) => 100 + i), S = ser(c, c.map((_, i) => 'd' + i)), SP = C.spansOf(S);
  assert.deepEqual(SP.map(x => x.k), ['1주', '1달', '1년']);
  assert.equal(SP[0].r, 399 / 394 - 1); assert.equal(SP[1].r, 399 / 379 - 1); assert.equal(SP[2].r, 399 / c[300 - C.YEAR_N] - 1);
  assert.equal(SP[2].from, 'd' + (300 - C.YEAR_N), '1년 = 값 252개 줄의 첫 값(꺾은선 점선)');
  assert.equal(SP[0].v, '100원이 101.3원'); assert.equal(SP[0].m, 'up');
  assert.equal(C.spansOf(ser([100, 90, 80, 70, 60, 50, 40])).map(x => x.m).join(), 'dn');
  assert.deepEqual(C.spansOf(ser([1, 2, 3])), []);
  assert.equal(C.spansOf(ser([100, 100.04, 100, 100, 100, 100.02])).at(0).m, 'eq', '0.1원 안쪽 움직임은 같음(글이 100원이 100원)');
});

test('번 돈 세 해 — 확정 해만(「2026E」 뺌) · 옛 해 먼저 · 줄어든 해 · 잃은 해 · 막대 값 · 빚', () => {
  const F = C.finRows({years: ['2025.12', '2023.12', '2024.12', '2026E'], rev: [300, 100, 200, 999], op: [-5, 10, 4, 9], net: [-1, 3, null, 2], debt: [40.4, 25.36, 27.93, 1]});
  assert.deepEqual(F.map(r => r.t), ['2023', '2024', '2025'], '짐작한 해 뺌 · 옛 해 먼저');
  assert.equal(F[1].net, null);
  const SH = C.shrinkOf(F);
  assert.deepEqual(SH, {rev: [], op: ['2024', '2025'], net: [], opLoss: ['2025'], netLoss: ['2025']}, '빈 값은 견주지 않음');
  assert.equal(C.shrinkSay(SH, F), '줄어든 해 · 2024년, 2025년');
  assert.equal(C.shrinkSay(C.shrinkOf(F.slice(0, 1)), F.slice(0, 1)), null, '한 해뿐 — 견줄 수 없음');
  assert.equal(C.shrinkSay({rev: [], op: [], net: [], opLoss: [], netLoss: []}, F), '줄어든 해 · 없어요');
  assert.deepEqual(C.opSays(SH, F).map(x => x.t), ['2024년, 2025년에 장사로 번 돈이 줄었어요.', '2025년에는 장사로 돈을 잃었어요.', '2025년에는 한 해 동안 돈을 잃었어요.']);
  assert.deepEqual(C.opSays({op: [], opLoss: [], netLoss: []}, F).map(x => [x.t, x.dn]), [['장사로 번 돈이 줄어든 해는 없어요.', false]]);
  assert.equal(C.finVal(3336059), '333.6조 원'); assert.equal(C.finVal(-1234), '잃음 1,234억 원'); assert.equal(C.finVal(10000), '1조 원');
  assert.deepEqual(C.debtOf(F), [{t: '2023', v: 25}, {t: '2024', v: 28}, {t: '2025', v: 40}]);
  assert.equal(C.debtSay(C.debtOf(F)), '세 해 동안 늘었어요.');
  const dd = a => C.debtSay(a.map((v, i) => ({t: String(2023 + i), v})));
  assert.deepEqual([dd([71, 88, 79]), dd([30, 28, 25]), dd([10, 8, 12]), dd([5, 5, 5]), dd([5, 6]), dd([5])], ['세 해 동안 늘었다가 줄었어요.', '세 해 동안 줄었어요.', '세 해 동안 줄었다가 늘었어요.', '세 해 동안 그대로예요.', '두 해 동안 늘었어요.', null]);
});

test('요즘 소식 — 뉴스 · 회사 알림은 수와 날만(제목 0) · 시장 조심 알림은 보통주 것만 · 가장 늦은 날', () => {
  const v = {context: {day: '2026-11-13', news: [{publishedAt: '2026-11-12T10:00:00+09:00', title: '…머스크發 기회 오나'}, {publishedAt: '2026-11-13T08:00:00+09:00', title: 'x'}],
    disclosures: [{publishedAt: '2026-11-10', title: '(주)가나 [투자주의]소수계좌 거래집중 종목'}, {publishedAt: '2026-11-12', title: '가나(주) [투자주의]투자경고종목 지정예고(가나우)'}, {publishedAt: '2026-10-29', title: '기업설명회(IR) 개최'}]}};
  const N = C.newsOf(v);
  assert.deepEqual(N, {news: {n: 2, first: '2026-11-12', last: '2026-11-13'}, notes: {n: 3, first: '2026-10-29', last: '2026-11-12'}, warn: '2026-11-10', day: '2026-11-13'});
  assert.ok(!JSON.stringify(N).includes('기회') && !JSON.stringify(N).includes('머스크'), '남이 쓴 제목은 셈 밖으로 나오지 않음');
  assert.deepEqual(C.newsRow(N.news), {n: '2개', d: '11월 13일까지'});
  assert.deepEqual(C.newsRow({n: 0, last: null}), {n: '0개', d: '없어요'});
  assert.deepEqual(C.warnSays(N.warn), ['주식 시장이 조심하라고 알린 적이 있어요.', '가장 늦은 날은 11월 10일이에요.']);
  assert.deepEqual(C.warnSays(null), []);
  assert.equal(C.newsOf({}), null); assert.equal(C.newsOf(null), null);
  assert.ok(C.warnOf('(주)아스플로 투자경고종목지정') && !C.warnOf('(주)한진칼 매매거래정지 예고(한진칼우)') && !C.warnOf('회사 설명회'));
});

test('하는 일 — 회사가 쓴 말을 쉬운 말로 · 뒤에 붙은 꼴이 앞 조각에도 · 괄호 속 쉼표 · 표에 없는 말이 남으면 분야(지어내지 않음)', () => {
  const sam = '통신 및 방송 장비 제조(무선) 제품, 반도체 제조(메모리) 제품, 전자부품 제조(디스플레이) 제품, 영상 및 음향기기 제조(영상기기) 제품 등';
  assert.deepEqual(C.doSay(sam, '반도체'), {says: ['무선 통신 기계, 반도체, 화면 부품, 영상 기계를 만들어요.'], from: 'products'}, '삼성전자(A04 ③ 표)');
  assert.deepEqual(C.doSay('반도체,컴퓨터,통신기기 제조,도매', '반도체').says, ['반도체, 컴퓨터, 통신 기계를 만들어요.']);
  assert.deepEqual(C.doSay('의약품, 의료기기 도소매', '제약').says, ['약, 의료 기계를 팔아요.'], '「도소매」는 둘 다에 미침 — 약을 만든다고 쓰지 않음');
  assert.deepEqual(C.doSay('드라마 제작, 판매', '미디어').says, ['드라마를 만들어요.'], '「제작」이 꼴을 정함 — 뒤 「판매」가 덮지 않음');
  assert.deepEqual(C.doSay('2차전지 (소형,ESS,자동차전지)', '충전지').says, ['충전지를 만들어요.'], '괄호 속 쉼표');
  assert.deepEqual(C.doSay('자동차(승용차,버스,트럭,특장차),자동차부품,자동차전착도료 제조,차량정비사업', '자동차').says, ['자동차, 자동차 부품, 자동차 페인트를 만들어요.', '자동차 정비를 해요.']);
  assert.deepEqual(C.doSay('라면,스낵,유제품,장유,식용유,사료,향신료,건강음료(루이보스 티) 제조,도매', '음식료').says, ['라면, 과자, 우유 식품, 간장, 식용유, 동물 먹이 등을 만들어요.'], '길면 뒤 말을 줄이고 「등」');
  assert.deepEqual(C.doSay('HBM 칩 본더', '반도체 장비'), {says: ['반도체 장비 분야 회사예요.'], from: 'sector'}, '표에 없는 말 — 분야');
  assert.deepEqual(C.doSay('반도체, 디스플레이 제조 장비', '반도체 장비').from, 'sector', '「반도체」만 떼어 「반도체를 만들어요」로 쓰지 않음');
  assert.deepEqual(C.doSay(null, '전선·전기장비'), {says: ['전선·전기장비 분야 회사예요.'], from: 'sector'}, '하는 일이 빈 회사(D04 ⑤)');
  assert.equal(C.doSay('', ''), null);
  assert.equal(C.sectorText('IT서비스'), '정보 기술 서비스'); assert.equal(C.sectorText('IT 시스템 통합'), '정보 기술 시스템 통합'); assert.equal(C.sectorText(' 반도체 '), '반도체'); assert.equal(C.sectorText(''), null);
  rules(C.doSay(null, C.sectorText('IT서비스')).says[0], '분야 「IT서비스」');
  assert.equal(C.doNote(null), '하는 일 자료가 없어 분야만 적었어요.'); assert.equal(C.doNote('HBM 칩 본더'), '하는 일을 쉬운 말로 옮기지 못해 분야만 적었어요.');
  for (const [k, [w, v]] of Object.entries(C.DO_EASY)) { assert.ok(C.DO_VERB[v], k); const t = C.doSay(k, null)?.says?.join(' ') ?? ''; assert.ok(t.includes(w), k + ' → ' + t); rules(t, '표 「' + k + '」'); }
});

test('화면 글 모두 — 「%」 · 한자 · 영어 글자 · 쓰지 않을 말 · 앞날 말 0 · 한 문장 30자 안', () => {
  const days = ['2025-11-17', '2025-12-03', '2026-01-05', '2026-06-18', '2026-11-06', '2026-11-13'];
  const out = [];
  for (const move of [7800, -2000, 0]) for (const gap of [false, true]) out.push(C.moveSay({move, gap, prevDay: '2026-11-11', day: '2026-11-13'}).t);
  const D = C.dropOf(ser([362500, 300000, 170700, 188700, 206000, 206000], days)); out.push(...Object.values(C.dropSay(D, '2026-11-13')));
  for (const S of [ser(Array.from({length: 300}, (_, i) => 1000 + (i % 13) * 37 - (i % 5) * 50))]) out.push(...C.spansOf(S).map(x => x.k + ' 동안 ' + x.v));
  const F = C.finRows({years: ['2023.12', '2024.12', '2025.12'], rev: [2589355, 3008709, 3336059], op: [65670, -327260, 436011], net: [154871, 344514, -452068], debt: [25.36, 27.93, 29.94]}), SH = C.shrinkOf(F);
  out.push(C.shrinkSay(SH, F), ...C.opSays(SH, F).map(x => x.t), ...F.flatMap(r => [r.rev, r.op, r.net].map(C.finVal)), C.debtSay(C.debtOf(F)), C.yearName(251), C.yearName(59) + ' 동안');
  out.push(...C.warnSays('2026-11-10', '2026-11-13'), C.newsRow({n: 6, last: '2026-11-13'}).d, C.doNote(null), C.doNote('x'), C.dayText('2026-11-13') + ' 마지막 값이에요.');
  for (const t of out) rules(t, '화면 글');
  assert.ok(out.length > 25);
});

test('그리기 파일 — 보안 규칙(style · innerHTML 0) · 글 속 「%」 · 한자 · 영어 글자 · 쓰지 않을 말 · 「전망」 0 · 「미래 전망」 칸 0 · 옛 7단 6 · 7(남의 짐작) 0', () => {
  const src = read('site/su/su-coval.js'), body = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  assert.ok(!/\.innerHTML\b|['"]style['"]\s*:/.test(body), '보안 규칙 — style 속성 · innerHTML 0');
  const lits = [...body.matchAll(/'([^'\n]*[가-힣][^'\n]*)'/g)].map(m => m[1]);
  assert.ok(lits.length > 20);
  for (const t of lits) { assert.ok(!t.includes('%') && !HANJA.test(t), t); assert.deepEqual([...screenHits(t), ...ruinHits(t).map(x => x.word)], [], t); assert.ok(!/전망|목표|오를 /.test(t), '앞날 말 0 — ' + t); }
  assert.ok(!/grow'|range'|앞으로 클까|범위'/.test(body), '옛 7단 6 「앞으로 클까?」 · 7 「범위」 고리 0(A04 ②)');
  const kk = read('site/su/su-sonja-kkoe.js'), fn = /export async function vCo36\(X, code\) \{[\s\S]*?\n\}/.exec(kk)?.[0] ?? '';
  const order = ['findBox(X.get, {slim: true})', 'coGlance(', 'coWork(', 'coMoney(', 'coWatch(', 'coPast(', "'sj-sec sj-cok'", "'sj-sec sj-costop'", 'coLinkSec(', 'endSec('].map(k => fn.indexOf(k));
  assert.ok(order.every((v, i) => v > 0 && (!i || v > order[i - 1])), '쪽 차례 — 찾기 → 한눈에 → 하는 일 → 번 돈 → 조심할 것 → 지나온 길 → 고른 꾀 → 멈춤 → 더 알아보기 → 끝 줄 ' + order.join());
});

test('영어판 짝 — 새 화면 글을 su-en.js 로 옮기면 한글 0(사전 EX · 문장 틀)', async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'su-en-')), f = path.join(tmp, 'su-en.mjs');
  fs.writeFileSync(f, read('site/su/su-en.js').replace("from '/su/su-en-dict.js'", 'from ' + JSON.stringify(pathToFileURL(path.join(ROOT, 'site/su/su-en-dict.js')).href)));
  const {enText} = await import(pathToFileURL(f).href);
  const src = read('site/su/su-coval.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  const fixed = [...src.matchAll(/(?:text|'aria-label'|placeholder): '([^'\n]*[가-힣][^'\n]*)'(?!\s*\+)/g)].map(m => m[1]), find = read('site/su/su-find.js'); // 글자 그대로 쓰는 글(「+」로 이은 조각은 아래 said 에 다 지은 꼴로)
  const said = ['다른 회사 찾기 · 이름이나 번호', '지금 값', '206,000원', '11월 13일 마지막 값이에요.', '1년 동안', '가장 낮을 때', '94,800원', '가장 높을 때', '362,500원', '1년 동안 가장 낮을 때 94,800원 · 가장 높을 때 362,500원 · 지금 206,000원',
    '1년 동안 가장 많이 떨어진 때', '지난 59번 장날 동안 가장 많이 떨어진 때', '2023년', '25원', '1주 동안', '1달 동안', '1년 동안', '뉴스', '회사 알림', '6개', '0개', '점선 = 1년 전 값', '점선 = 59번 장날 전 값', '1년 값 꺾은선 · 처음 94,800원 · 지금 206,000원 · 가장 크게 떨어진 바닥 170,700원',
    '258.9조 원', '4,360억 원', '잃음 1,234억 원', '잃음 1.7조 원', '네이버 증권이 10월 13일 값으로 센 수예요.', '회사 값은 한 해 남은 돈의 10.7배였어요.', '회사 값은 자기 돈의 2.8배였어요.', '반도체 장비 분야 회사예요.', '전선·전기장비 분야 회사예요.', '코스피(큰 회사 시장) · 반도체 분야', '반도체 장비 분야', '정보 기술 서비스 분야 회사예요.', '코스닥(작은 회사 시장) · 정보 기술 시스템 통합 분야'];
  const out = [...fixed, ...said];
  for (const move of [7800, -2000, 0]) for (const gap of [false, true]) out.push(C.moveSay({move, gap, prevDay: '2026-11-11', day: '2026-11-13'}).t);
  const D = C.dropOf(ser([362500, 300000, 170700, 206000], ['2025-12-03', '2026-06-18', '2026-11-06', '2026-11-13'])), DS = C.dropSay(D, '2026-11-13'); out.push(DS.from, DS.to, '100원이 ' + DS.v);
  for (const r of [0.092, -0.044, 0.854]) out.push('100원이 ' + C.per100(r));
  const F = C.finRows({years: ['2023.12', '2024.12', '2025.12'], rev: [3, 2, 1], op: [3, -2, 1], net: [3, 2, -1], debt: [71, 88, 79]}), SH = C.shrinkOf(F);
  out.push(C.shrinkSay(SH, F), C.shrinkSay({rev: [], op: [], net: [], opLoss: [], netLoss: []}, F), ...C.opSays(SH, F).map(x => x.t), ...C.opSays({op: [], opLoss: [], netLoss: []}, F).map(x => x.t), C.opSays(SH, [])[0].t);
  for (const a of [[71, 88, 79], [25, 28, 30], [30, 25], [10, 8, 12], [5, 5, 5]]) out.push(C.debtSay(a.map((v, i) => ({t: String(2023 + i), v}))));
  out.push(...C.warnSays('2026-11-10'), C.newsRow({n: 6, last: '2026-11-13'}).d, C.newsRow({n: 0}).d, C.doNote(null), C.doNote('x'));
  for (const k of Object.keys(C.DO_EASY)) out.push(...C.doSay(k, null).says);
  out.push(...C.doSay('통신 및 방송 장비 제조(무선) 제품, 반도체 제조(메모리) 제품, 전자부품 제조(디스플레이) 제품, 영상 및 음향기기 제조(영상기기) 제품 등', null).says, ...C.doSay('라면,스낵,유제품,장유,식용유,사료,향신료,건강음료 제조', null).says);
  assert.ok(find.includes("'다른 회사 찾기 · 이름이나 번호'"));
  const left = [...new Set(out)].filter(t => /[가-힣]/.test(enText(t)));
  assert.deepEqual(left, [], '영어 짝이 없는 글');
});
