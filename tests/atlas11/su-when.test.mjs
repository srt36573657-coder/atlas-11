// 정산 쪽 맨 위 「몇 시 값」 띠(주문 1202-1241 · 사장님 2026-12-02(서울) 12:41 「응」 — 물음 「다음으로, 정산 쪽 맨 위에 몇 시 값인지 크게 보여 드릴까요?」의 답)
//   기록 탭에서 정산 「지금」 값을 쓰는 쪽(한눈에 · 기록장 · 돈 셈 · 산 회사 · 7단 · 꾀 사고판 회사) main 첫 칸 — 장날 낮이면 그때 날 · 시각을 크게 · 아니면 판 날 마지막 값
//   들고 있는 것 값 이름 — 그때 값 날이면 「지금 값」 · 아니면 옛 글 그대로 「○월 ○일 마지막 값」 · 판 회사 · 판 것 길은 띠 없음(판 값 = 그날 마지막 값뿐)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {WHEN_T, whenOf, whenMd, whenHm, liveOfD, isLiveDay, heldLab} from '../../site/su/su-when-core.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const src = f => fs.readFileSync(path.join(root, f), 'utf8');
const LIVE = {asOf: '2026-12-01', live: {day: '2026-12-02', hm: '13:01', n: 298}};

test('때 글 — 「오후 1시 1분」 · 「오전 9시」 · 「오후 12시 30분」 · 꼴이 틀리면 null', () => {
  assert.equal(whenHm('13:01'), '오후 1시 1분'); assert.equal(whenHm('09:00'), '오전 9시'); assert.equal(whenHm('12:30'), '오후 12시 30분'); assert.equal(whenHm('00:05'), '오전 12시 5분');
  assert.equal(whenHm('9:01'), null); assert.equal(whenHm('24:00'), null); assert.equal(whenHm(null), null);
  assert.equal(whenMd('2026-12-02'), '12월 2일'); assert.equal(whenMd('12월 2일'), null);
});

test('맨 위 띠 — 장날 낮(live)이면 그때 날 · 시각 · 아니면 판 날 마지막 값 · 날을 모르면 null', () => {
  assert.deepEqual(whenOf(LIVE), {live: true, day: '2026-12-02', hm: '13:01', kick: '지금 값 · 12월 2일', big: '오후 1시 1분', say: '장이 열린 날은 한 시간마다 새로 셈해요.'});
  assert.deepEqual(whenOf({asOf: '2026-12-01'}), {live: false, day: '2026-12-01', hm: null, kick: '지금 값 · 12월 1일', big: '마지막 값', say: '장이 끝날 때 값이에요. 장이 열리면 한 시간마다 새로 셈해요.'});
  assert.equal(whenOf({asOf: '2026-12-01', live: {day: '2026-12-02', hm: '1시'}}).live, false, '때 꼴이 틀린 live 는 안 씀');
  assert.equal(whenOf({}), null); assert.equal(whenOf(null), null);
  assert.equal(WHEN_T.kick, '지금 값'); assert.equal(WHEN_T.aria, '몇 시 값인지');
});

test('들고 있는 것 값 이름 — 그때 값 날이면 「지금 값」 · 아니면 「○월 ○일 마지막 값」(옛 글 그대로)', () => {
  assert.ok(liveOfD(LIVE)); assert.equal(liveOfD({asOf: '2026-12-01'}), null);
  assert.equal(isLiveDay('2026-12-02', LIVE), true); assert.equal(isLiveDay('2026-12-01', LIVE), false); assert.equal(isLiveDay('2026-12-02', {asOf: '2026-12-02'}), false);
  assert.equal(heldLab('2026-12-02', LIVE), '지금 값'); assert.equal(heldLab('2026-11-20', LIVE), '11월 20일 마지막 값', '거래가 멈춘 회사 — 옛 날 그대로');
  assert.equal(heldLab('2026-12-01', {asOf: '2026-12-01'}), '12월 1일 마지막 값');
});

test('길 — 쪽 틀이 main 첫 칸에 띠 · 띠를 붙이는 쪽 여섯 · 판 회사 · 판 것 길은 빼고 · 들고 있는 줄 · 한눈에 기준 날 · 돈 셈 작은 줄 · 꾸밈', () => {
  const kk = src('site/su/su-sonja-kkoe.js'), css = src('site/su/su-sonja.css');
  assert.ok(kk.includes("import {WHEN_T, whenOf, whenHm, liveOfD, isLiveDay, heldLab} from '/su/su-when-core.js';"));
  assert.ok(kk.includes("const main = h('main', {class: 'sj-page sj-sub', 'data-page': page, ...attrs}, H ? haltSec(H) : null, when ? whenSec(when) : null, ...kids);"), 'main 첫 칸(사고팔기 멈춤 띠가 있으면 그 바로 아래 — 주문 1209-1418)');
  assert.ok(kk.includes("h('section', {class: 'sj-sec sj-when', 'data-live': w.live ? '1' : '0', 'data-day': w.day, 'aria-label': WHEN_T.aria},"));
  for (const page of ["page: 'glance', kids, tab: 4, rec: 0, next: {href: '#/l/b', label: '산 회사도 볼까?'}, when: D}", "page: 'settle', kids, tab: 4, rec: 3", "page: 'ledger', kids, tab: 4, rec: 2", "page: 'ktr', kids, tab: 4, rec: 0, next: {href: '#/l/a', label: '한눈에 쪽으로 돌아갈까?'}, when: D}"])
    assert.ok(kk.includes(page), page);
  assert.equal((kk.match(/next: \{href: '#\/k', label: '서른여섯 꾀는 어떤 꾀일까\?'\}, when: D\}\);/g) ?? []).length, 1, '돈 셈');
  assert.equal((kk.match(/next: \{href: '#\/r\/t', label: '꾀마다 돈 셈은 어떻게 됐을까\?'\}, when: D\}\);/g) ?? []).length, 1, '기록장');
  assert.ok(kk.includes("when: sold ? null : D, halt: stopOf(D)});"), '산 회사만(멈춤 띠는 판 회사도 — 주문 1209-1418)');
  assert.ok(kk.includes("when: lv === 0 || held ? D : null, halt: stopOf(D)});"), '7단 — 처음 단과 들고 있는 것 길만(멈춤 띠는 모든 길 — 주문 1209-1418)');
  assert.equal((kk.match(/heldLab\(t\.d1, D\) \+ ' ' \+ won\(t\.p1\)/g) ?? []).length, 2, '산 회사 · 꾀 사고판 회사 줄과 회사 쪽 줄');
  assert.ok(!kk.includes("mday(t.d1) + ' 마지막 값 ' + won(t.p1)"), '옛 줄 글 0');
  assert.ok(kk.includes("(isLiveDay(asOf, D) ? whenHm(D.live.hm) + ' 값으로 셌어요' : '마지막 값으로 셌어요') + ' · 모두 가짜 돈이에요'"), '한눈에 기준 날');
  assert.ok(kk.includes("'들고 있는 ' + NF.format(A.nHold) + '번을 지금 값으로'"));
  assert.equal((kk.match(/'아직 들고 있는 것\(지금 값으로 셈\)'/g) ?? []).length, 2, '7단 들머리 두 곳');
  assert.ok(!kk.includes('그날 마지막 값으로 셈') && !kk.includes('가장 늦은 날 마지막 값'), '들고 있는 값을 「그날 마지막 값」이라 하지 않음');
  assert.ok(kk.includes("(liveOfD(D) ? ' · ' + mday(D.live.day) + ' ' + whenHm(D.live.hm) + ' 값까지' : ST.asOf ? ' · ' + mday(ST.asOf) + ' 값까지' : '')"), '돈 셈 작은 줄');
  assert.ok(kk.includes("isLiveDay(R[R.length - 1]?.d, D) ? h('p', {class: 'sj-gllead sj-glnow', text: '맨 위 ' + mday(D.live.day) + '은 ' + whenHm(D.live.hm) + ' 값이에요. 장이 끝난 뒤 마지막 값으로 바뀌어요.'}) : null,"));
  assert.ok(/#su main\.sj-page > section\.sj-when \{[^}]*width: 100%/.test(css) && /#su \.sj-when \.sj-whenb > b \{[^}]*font-size: max\(30px, 1\.875rem\)/.test(css) && /#su \.sj-when \.sj-whens \{[^}]*font-size: max\(17px, 1\.0625rem\)/.test(css), '쪽 폭 가득 · 큰 글 30 · 풀이 17');
  assert.ok(!/#su[^{]*sj-when[^{]*\{[^}]*color: #(?:D32F2F|E53935|C62828)/i.test(css), '빨강 없음');
});

test('영어판 — 띠 · 바꾼 글마다 영어(한국어 글 0)', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'su-when-en-')), f = path.join(dir, 'su-en.mjs');
  fs.writeFileSync(f, src('site/su/su-en.js').replace("from '/su/su-en-dict.js'", 'from ' + JSON.stringify(pathToFileURL(path.join(root, 'site/su/su-en-dict.js')).href)));
  const {enText} = await import(pathToFileURL(f).href);
  const w = whenOf(LIVE), c = whenOf({asOf: '2026-12-01'});
  for (const x of [w.kick, w.big, w.say, c.kick, c.big, c.say, WHEN_T.aria, '12월 2일(수) 오후 1시 1분 값으로 셌어요 · 모두 가짜 돈이에요', '들고 있는 1,234번을 지금 값으로',
    '11월 18일부터 · 산 횟수 2,345번 · 고른 날 12일 · 12월 2일 오후 1시 1분 값까지', '지금 값 12,345원', '지금 값 · 한 주 12,345원', '지금까지', '아직 들고 있는 것(지금 값으로 셈)',
    '맨 위 12월 2일은 오후 1시 1분 값이에요. 장이 끝난 뒤 마지막 값으로 바뀌어요.', '모두 10주씩 샀다고 쳤어요. 산 때와 판 때는 줄마다 적었어요. 진짜 돈이 아니에요. 들고 있는 것은 지금 값으로 셌어요.',
    '산 돈보다 많이 늘어난 차례예요. 줄마다 산 날과 산 값이 있어요. 판 날과 판 값도 있어요. 아직 들고 있으면 지금 값이에요.']) {
    const y = enText(x); assert.doesNotMatch(y, /[가-힣]/, x + ' → ' + y);
  }
  assert.equal(enText('오후 1시 1분'), '1:01 p.m.'); assert.equal(enText(w.kick), 'Price now · Dec 2');
  fs.rmSync(dir, {recursive: true, force: true});
});

// 스마트 진화 다섯(주문 1202-1248 · 사장님 2026-12-02(서울) 12:48 「진화를 스마트하개 하는방법을 학습한뒤 에이전트 360개 만들어 손자 병법을 중요한 곳들을 스마트하개 진화 시켜라」)
//   공부 40 · 살피기 300 · 토론과 심판 20이 고른 「사실이 다른 곳」 고침 — 새 기능 0 · 고칠 때마다 막는 검사 하나(check_su 59 라) · 마) · 바) · 회사 쪽 moveT · 「왜 사?」 준비됨)
test('진화 ② 회사 쪽 — 값 날이 오늘이 아니면 「어제보다」가 아니라 「그날」 · 오늘이면 그대로 · 앞 장날이 빠진 날은 그 날 이름 그대로', async () => {
  const C = await import('../../site/su/su-coval-core.js');
  assert.deepEqual(C.moveSay({move: -2000, gap: false, day: '2026-12-01'}, '2026-12-02'), {m: 'dn', t: '그날 2,000원 내렸어요.'});
  assert.deepEqual(C.moveSay({move: 7800, gap: false, day: '2026-12-01'}, '2026-12-02'), {m: 'up', t: '그날 7,800원 올랐어요.'});
  assert.deepEqual(C.moveSay({move: 0, gap: false, day: '2026-12-01'}, '2026-12-02'), {m: 'eq', t: '그날은 값이 그대로였어요.'});
  assert.deepEqual(C.moveSay({move: -2000, gap: false, day: '2026-12-02'}, '2026-12-02'), {m: 'dn', t: '어제보다 2,000원 내렸어요.'}, '오늘 값이면 그대로');
  assert.equal(C.moveSay({move: -50, gap: true, prevDay: '2026-11-11', day: '2026-11-13'}, '2026-12-02').t, '11월 11일보다 50원 내렸어요.', '빠진 날은 그 날 이름');
  assert.deepEqual(C.moveSay({move: -2000, gap: false}), {m: 'dn', t: '어제보다 2,000원 내렸어요.'}, '오늘을 안 주면 옛 셈 그대로');
  assert.ok(src('site/su/su-coval.js').includes("M = moveSay(G, today), td = G?.day === today;"));
});

test('진화 ① ③ ④ ⑤ — 꾀 탭 띠 시각 · 준비됨 머리 말 · 읽어 주기 멈춤 · 영어 목소리 · 영어 제목', () => {
  const kk = src('site/su/su-sonja-kkoe.js'), why = src('site/su/su-why.js'), top = src('site/su/su-sonja-top.js'), dict = src('site/su/su-en-dict.js');
  assert.ok(kk.includes("text: (w?.live ? mday(w.day) + ' ' + w.big + ' 값 · ' : mday(asOf) ? mday(asOf) + ' · ' : '') + '가짜 돈'") && kk.includes('more: [glanceBand(K, ST.asOf, whenOf(D))]'), '① 꾀 탭 띠');
  assert.ok(why.includes("v === 'go' ? '그래서 정해 둔 대로만 해요. 사도 된다는 뜻이 아니에요.' :") && why.includes("'이 결과는 사도 된다는 뜻이 아니에요. 내 마음이 준비됐는지만 봐요.'"), '③ 머리 말 · 몸 글 그대로');
  assert.ok(top.includes("globalThis.addEventListener?.('hashchange', () => { try { globalThis.speechSynthesis?.cancel(); }") && top.includes("u.lang = langNow() === 'en' || document.documentElement.lang === 'en' ? 'en-US' : 'ko-KR';") && !top.includes("u.lang = 'ko-KR';"), '④ 읽어 주기');
  assert.ok(dict.includes('"사고팔 차례": "What the paper money buys and sells",') && !/What to buy/.test(dict), '⑤ 영어 제목');
});
