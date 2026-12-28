// 명심 쪽(#/m) 시험 — 주문 1130-1243(사장님 2026-11-30(서울) 12:43 · 13:23 「어 맞아」 · 박승혁 님 「명심(원칙 · 용어 · 상식)」 메뉴를 멈춤 탭 안 새 쪽으로)
//   설계 docs/design/su-face-2026-11-30/prep36/C06.md · B08.md · D04.md ④ — 새 사실 0(속담 · 쉬운 말 사전 · 「왜 사?」 글 그대로) · 카드 한 꼴 · 오늘의 명심은 자료 날짜로 돎
//   말투(서우 님 「동네 할아버지한테 혼나는 기분」 · 사장님 14:07 「어」) — 새 글은 시키거나 꾸짖는 끝말 0 · 상식은 물음 대신 알아 둘 것 · 까닭 · 해 보는 법
//   화면(DOM)은 검사 check_su.mjs 56 이 진짜 브라우저로 잼 — 여기는 글 · 셈 · 길 잇기만
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

import {MT, KINDS, KIND_KO, DAILY_SKIP, rulePool, OLD_WORDS, OUR_WORDS, HARD_MORE, wordBook, hardBook, findWord, BASIC3, BASIC_Q, dayNo, todayPick} from '../../site/su/su-mind-data.js';
import {MIND10} from '../../site/su/su-mind-core.js';
import {GLOSS, EASY} from '../../site/su/su-word.js';
import {EX} from '../../site/su/su-en-dict.js';
import {forwardTo} from '../../site/su/su-data.js';
import {screenHits, ruinHits, RUIN} from '../../site/next/words.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
// 「왜 사?」 글(su-why.js 는 다른 쪽 파일을 불러 노드에서 바로 못 읽음 — 글 덩이만 떼어 읽음 · su.test.mjs 와 같은 꼴)
const WHY = read('site/su/su-why.js');
const arr = (name, end) => { const at = WHY.indexOf('export const ' + name + ' = Object.freeze('); assert.ok(at >= 0, name); const s = WHY.indexOf('(', at) + 1, e = WHY.indexOf(end, s) + end.indexOf(']') + 1; return new Function('return ' + WHY.slice(s, e))(); };
const WHY_QS = arr('WHY_QS', ']);'), WHY_A = arr('WHY_A', '\n]);'), WHY_WHY = arr('WHY_WHY', '\n]);');
const NOT4 = new Function('return ' + /export const NOT4 = Object\.freeze\((\[[^\]]*\])\);/.exec(read('site/su/su-sonja.js'))[1])();

const sents = t => String(t ?? '').replace(/\s+/g, ' ').split(/(?<=[.?!])\s+/).map(s => s.trim()).filter(s => /[가-힣]/.test(s));
const ns = s => String(s).replace(/\s/g, '').length;
const bad = s => [...screenHits(s), ...ruinHits(s).map(x => x.word)];
const BOOK = wordBook(GLOSS), HARDS = hardBook(EASY), POOL = rulePool(MIND10);
/** 꾸짖거나 시키는 끝말(새 글에만 · 사장님 속담은 글자 그대로라 밖) — 「오늘은 줄여요」 「오늘은 쉬어요」 꼴이 「동네 할아버지」 말투였음 */
const SCOLD = /하세요|마세요|하지 마|말아요|해야 해요|해야 돼요|안 돼요|줄여요|쉬어요|그러면 안|왜 안 했|틀렸어요/;
/** 한국어 화면 규칙 — 한자 · 영어 글자 · 「%」 0 · 쓰지 않는 말 0 · 한 문장 30자 안(띄어쓰기 빼고) */
const koOk = (t, where) => {
  assert.ok(!/[㐀-鿿豈-﫿]/.test(t), where + ' 한자 0 — ' + t);
  assert.ok(!/[A-Za-z]/.test(t), where + ' 영어 글자 0 — ' + t);
  assert.ok(!t.includes('%'), where + ' 「%」 0 — ' + t);
  assert.deepEqual(bad(t), [], where + ' 쓰지 않는 말 0 — ' + t);
  assert.ok(!/오를 것|미래 전망|목표가|원금 보장|대박/.test(t), where + ' 앞날 · 돈 약속 말 0 — ' + t);
  for (const s of sents(t)) assert.ok(ns(s) <= 30, where + ' 한 문장 30자 안 — ' + s + ' (' + ns(s) + ')');
  assert.ok(!SCOLD.test(t), where + ' 꾸짖거나 시키는 끝말 0 — ' + t);
};

test('쪽 글(새 글) — 한 문장 30자 안 · 한자 · 영어 · 「%」 · 쓰지 않는 말 0', () => {
  for (const [k, v] of Object.entries(MT)) koOk(v, 'MT.' + k);
  assert.deepEqual([...KINDS], ['rule', 'word', 'basic']);
  assert.deepEqual(Object.values(KIND_KO), ['원칙', '낱말', '상식'], '카드 이름표 셋(C06 ④)');
  assert.equal(MT.title, '명심');
});

test('원칙 = 사장님 속담 열 가지 글자 그대로 · 날마다 차례에서만 8 · 9 뺌(목록엔 남김)', () => {
  assert.equal(MIND10.length, 10);
  assert.deepEqual([...DAILY_SKIP], [8, 9]);
  assert.deepEqual(POOL.map(m => m.n), [1, 2, 3, 4, 5, 6, 7, 10]);
  assert.ok(POOL.every(m => MIND10.includes(m)), '같은 줄(새로 쓴 글 0)');
  for (const m of POOL) { assert.ok(ns(m.say) <= 15, '오늘의 명심 큰 한 줄 15자 안 — ' + m.say); assert.ok(sents(m.more).length <= 2, '풀이 두 문장까지 — ' + m.more); } // 8 · 9 는 카드에 안 나옴(목록 줄은 속담 글 그대로)
  const pg = read('site/su/su-mind-page.js');
  assert.ok(pg.includes("import {MIND10, pianSay} from '/su/su-mind-core.js';") && /MIND10\.map\(m => h\('li', \{class: 'sj-mri'/.test(pg), '원칙 열 가지 = MIND10 그대로(속담 글을 다시 쓰지 않음)');
  assert.ok(/h\('b', \{class: 'sj-mrm', text: m\.say\}\), h\('span', \{class: 'sj-mrx', text: m\.more\}\)/.test(pg) && /'data-proper': ''\}, h\('b', \{class: 'sj-mrm'/.test(pg), '속담은 남의 글 표시(첫 쪽 격언 칸과 같은 꼴)');
});

test('낱말 책 — 쉬운 말 사전(GLOSS)에서 옛 수르 말 일곱만 빼고 우리 말 일곱을 더함 · 가나다 · 한 낱말 한 번', () => {
  assert.deepEqual([...OLD_WORDS], ['꽃', '싹', '대장', '급등', '포모지수', '몬테카를로', '소거']);
  for (const w of OLD_WORDS) assert.ok(GLOSS.some(g => g[0] === w), '옛 말은 사전 파일에 그대로 — ' + w);
  assert.equal(BOOK.length, GLOSS.length - OLD_WORDS.length + OUR_WORDS.length);
  assert.ok(BOOK.every((x, i) => !i || BOOK[i - 1].w < x.w), '가나다 차례');
  assert.equal(new Set(BOOK.map(x => x.w)).size, BOOK.length);
  for (const [w, g] of GLOSS) if (!OLD_WORDS.includes(w)) assert.equal(BOOK.find(x => x.w === w)?.g, g, '사전 풀이 글자 그대로 — ' + w);
  for (const w of OLD_WORDS) assert.ok(!BOOK.some(x => x.w === w), '옛 말 0 — ' + w);
  // 우리 말 = 손자병법 화면이 이미 쓰는 이름(새 이름 0)
  const screen = fs.readdirSync(path.join(ROOT, 'site/su')).filter(f => /^su-.*\.js$/.test(f) && !/^su-(mind-data|mind-page|en|en-dict|word)\.js$/.test(f)).map(f => read('site/su/' + f)).join('\n');
  for (const [w] of OUR_WORDS) assert.ok(screen.includes("'" + w) || screen.includes(w + "'") || screen.includes(' ' + w + ' ') || screen.includes(w + '을') || screen.includes(w + '이'), '화면이 쓰는 이름 — ' + w);
  for (const x of BOOK) {
    assert.ok(sents(x.g).length >= 1 && sents(x.g).length <= 2 && /요\.$/.test(x.g), '한 줄 뜻(두 문장까지 · 「요.」) — ' + x.w);
    assert.ok(ns(x.w) <= 15, '큰 한 줄 15자 안 — ' + x.w);
    if (x.mine) koOk(x.g, '우리 말 ' + x.w); // 사전 글(GLOSS)은 su-word.js 그대로라 잣대 밖 — 우리 말만 새 글
  }
});

test('낱말 찾기 — 같은 낱말 · 띄어쓰기 무시 · 어려운 말 → 우리 말 · 물음 속 낱말 · 조각 · 없음', () => {
  assert.deepEqual(findWord('', BOOK, HARDS), {kind: 'empty'});
  assert.deepEqual(findWord('   ', BOOK, HARDS), {kind: 'empty'});
  const k = findWord('코스피', BOOK, HARDS); assert.equal(k.kind, 'word'); assert.equal(k.g, GLOSS.find(g => g[0] === '코스피')[1]);
  assert.equal(findWord('덜잃은꾀', BOOK, HARDS).w, '덜 잃은 꾀', '띄어쓰기를 안 해도');
  assert.equal(findWord(' 꾀 ', BOOK, HARDS).w, '꾀');
  for (const [hard, ez] of [...EASY, ...HARD_MORE]) { const r = findWord(hard, BOOK, HARDS); assert.equal(r.kind, 'hard', hard); assert.equal(r.easy, ez, hard); assert.equal(r.hard, hard); }
  assert.equal(findWord('매출', BOOK, HARDS).g, BOOK.find(x => x.w === '판 돈').g, '어려운 말 → 우리 말 뜻까지');
  assert.equal(findWord('시가총액', BOOK, HARDS).g, BOOK.find(x => x.w === '회사 크기').g);
  assert.equal(findWord('종가', BOOK, HARDS).g, null, '우리 말 뜻이 없으면 바꾼 말만');
  assert.equal(findWord('코스피가 뭐예요', BOOK, HARDS).w, '코스피', '물음 속 낱말');
  assert.equal(findWord('덜 잃은 꾀가 뭐야', BOOK, HARDS).w, '덜 잃은 꾀', '긴 낱말 먼저(「꾀」보다)');
  assert.equal(findWord('영업이익이 뭐예요', BOOK, HARDS).easy, '장사로 번 돈');
  const some = findWord('돈', BOOK, HARDS); assert.equal(some.kind, 'some'); assert.deepEqual([...some.list].sort(), ['가짜 돈 기록장', '남은 돈', '장사로 번 돈', '판 돈'].sort());
  assert.equal(findWord('레버', BOOK, HARDS).w, '레버리지', '조각이 하나면 바로');
  assert.deepEqual(findWord('없는말', BOOK, HARDS), {kind: 'none'});
  assert.equal(HARDS.length, new Set(HARDS.map(x => x.hard)).size);
  for (const [, ez] of HARD_MORE) assert.ok(BOOK.some(x => x.w === ez), '바꾼 말은 낱말 책에 — ' + ez);
});

test('초보 상식 셋 = 「왜 사?」 물음 셋의 풀이 글 그대로(새 주장 0) · 물음 대신 알아 둘 것 · 까닭 · 해 보는 법 · 앞날 말 0', () => {
  assert.deepEqual([...BASIC_Q], [1, 8, 10], '2 알아보기 · 9 쓸 날 · 11 나눠 넣기');
  assert.equal(BASIC3.length, 3);
  const used = new Set();
  BASIC3.forEach(c => {
    const pool = new Set([...sents(WHY_WHY[c.q]), ...WHY_A[c.q].flatMap(a => sents(a[2]))]); // 그 물음의 「왜 묻나」 · 답 한마디 문장들(su-why.js 글)
    assert.ok(!/[.?!]$/.test(c.big), '큰 한 줄은 제목 꼴(마침표 없음) — ' + c.big);
    for (const x of [c.big + '.', ...sents(c.text)]) { assert.ok(pool.has(x), '「왜 사?」 ' + (c.q + 1) + '번 물음 글에 그대로 있는 문장 — ' + x); assert.ok(!used.has(x), '같은 문장 두 번 0 — ' + x); used.add(x); }
    assert.ok(!c.big.includes('?') && !WHY_QS.includes(c.big), '큰 한 줄은 물음이 아니라 알아 둘 것 — ' + c.big);
    assert.ok(ns(c.big) <= 15, '큰 한 줄 15자 안 — ' + c.big);
    assert.equal(sents(c.text).length, 2, '풀이 두 문장(까닭 · 해 보는 법) — ' + c.text);
    koOk(c.big, '상식 ' + (c.q + 1) + ' 큰 한 줄'); koOk(c.text, '상식 ' + (c.q + 1) + ' 풀이');
  });
  assert.ok(BASIC3.every(c => Object.isFrozen(c)) && Object.isFrozen(BASIC3));
  // 손실 먼저(본질 8) — 나눠 넣기 카드는 「한 곳에만 넣으면 … 많이 잃어요」가 풀이 첫 문장
  assert.equal(sents(BASIC3[2].text)[0], '한 곳에만 넣으면 그곳이 내릴 때 많이 잃어요.');
});

test('오늘의 명심 — 자료 날짜의 한 해 몇째 날 · 3으로 나눈 나머지로 원칙 · 낱말 · 상식 · 같은 날은 같은 카드', () => {
  assert.equal(dayNo('2026-01-01'), 1); assert.equal(dayNo('2026-11-06'), 310); assert.equal(dayNo('2026-11-30'), 334); assert.equal(dayNo('2024-12-31'), 366);
  for (const x of [null, '', '2026-02-30', '2026-13-01', '2026/11/06', '11월 6일']) assert.equal(dayNo(x), null, String(x));
  const sizes = {rule: POOL.length, word: BOOK.length, basic: BASIC3.length};
  const days = Array.from({length: 40}, (_, i) => new Date(Date.UTC(2026, 10, 1 + i)).toISOString().slice(0, 10));
  for (const d of days) {
    const p = todayPick(d, sizes), n = dayNo(d);
    assert.equal(p.n, n); assert.equal(p.kind, ['rule', 'word', 'basic'][n % 3], d);
    assert.equal(p.i, Math.floor(n / 3) % sizes[p.kind], d);
    assert.deepEqual(todayPick(d, sizes), p, '같은 날은 같은 카드');
  }
  assert.deepEqual(new Set(days.map(d => todayPick(d, sizes).kind)), new Set(['rule', 'word', 'basic']), '사흘마다 세 갈래를 다 돎');
  assert.deepEqual({...todayPick(null, sizes)}, {n: null, kind: 'rule', i: 0}, '날짜가 없으면 원칙 첫째');
  const pg = read('site/su/su-mind-page.js');
  assert.ok(pg.includes("X.get('/su/data/su21.json')") && pg.includes('T?.asOf?.board') && !/new Date\(|Date\.now\(/.test(pg), '자료 날짜(su21.json asOf.board)로 셈 · 휴대폰 시계 0');
});

test('영어판 짝 — 이 쪽이 보이는 한국어 글마다 su-en-dict.js 짝(한글 0 · 망치는 말 0)', () => {
  const ko = [...Object.values(MT), ...Object.values(KIND_KO), '왜 사?', '멈춤 갈래 — 왜 사? · 명심', '멈춤',
    ...MIND10.flatMap(m => [m.say, m.more, m.quote]), ...BOOK.flatMap(x => [x.w, x.g]), ...HARDS.flatMap(x => [x.hard, x.easy]),
    ...BASIC3.flatMap(c => [c.big, c.text]), ...NOT4];
  const miss = [...new Set(ko)].filter(t => EX[t] == null);
  assert.deepEqual(miss, [], '영어 짝 없음');
  const en = [...new Set(ko)].map(t => EX[t]);
  assert.ok(en.every(v => !/[가-힣]/.test(v)), '영어 짝에 한글 0');
  const RUINEN = RUIN.flatMap(p => p.en);
  assert.deepEqual(en.filter(v => RUINEN.some(w => v.toLowerCase().includes(w))), [], '영어 짝에 망치는 말 0');
});

test('길 잇기 — #/m 새 쪽 · 켜진 탭 「멈춤」 · 갈래 줄 「왜 사? · 명심」 · 옛 #/m/<땅> 은 그대로 지운 쪽 · 첫 쪽은 손대지 않음', () => {
  const su = read('site/su/su.js'), top = read('site/su/su-sonja-top.js'), why = read('site/su/su-sonja-why.js'), pg = read('site/su/su-mind-page.js'), sj = read('site/su/su-sonja.js'), boot = read('site/su/su-boot.js');
  assert.ok(su.includes("const GONE_T = /^#\\/(b|n|s|f|r|g)$/, GONE_M = /^#\\/(m|i|r|g)\\/.+$|") , '#/m 은 지운 쪽에서 뺌 · #/m/<땅> 은 그대로 지운 쪽');
  assert.ok(su.includes("if (hh === '#/m') { const M = await mindM(); return await paintSj(hh, root, () => M.vMind(XS)); }") && su.includes("import('/su/su-mind-page.js')"), '길 #/m → 명심 쪽(열 때 받음)');
  assert.equal(forwardTo('', '#/m'), null, '#/m 은 손자병법 판 안(옛 판으로 넘기지 않음)');
  assert.ok(/\^#\\\/m\$/.test(boot), '먼저 칠할 때 첫 쪽 판을 숨김(sj-sub)');
  assert.ok(top.includes("export const STOP2 = Object.freeze([['왜 사?', '#/q/all'], ['명심', '#/m']]);") && top.includes("h('nav', {class: 'sj-stopnav'"), '멈춤 갈래 둘(매매일지는 기록 갈래에만)');
  assert.ok(top.includes("export const TAB6 = Object.freeze([['오늘', '#/'], ['꾀', '#/k'], ['사고팔', '#/d'], ['멈춤', '#/q/all'], ['기록', '#/l/q'], ['견줌', '#/l/g'], ['꾸준', '#/l/j'], ['웃음', '#/l/u'], ['빗대어', '#/l/v']]);") && top.includes('const C4 = Object.freeze([0, 1, -1, 3, 4, 2, 5, 6, 7, 8]);'), '탭 일곱 — 맨 끝 꾸준(주문 1209-0841) · 견줌(주문 1208-1303)');
  assert.ok(pg.includes('stopNav(1, lc), main, dockNav(null, {href: qHref(lc), label: MT.next}), tabNav(3, lc)'), '명심 쪽 — 갈래 줄 「명심」 켜짐 · 탭 「멈춤」 켜짐');
  assert.ok(why.includes('sub ? stopNav(0, lc) : null') && why.includes("const sub = m.tab === 3 && !(quiz && (m.act ?? []).some(e => e?.classList?.contains('su-prev')));"), '「왜 사?」 쪽 — 첫 물음 · 결과 · 멈춘 날에 갈래 줄 · 둘째 물음부터는 답 셋이 첫 화면 안 그대로');
  assert.ok(why.includes('topBar({lang: !quiz}), quiz ? null : toolBar()'), '물음 쪽 도구 줄 없음 그대로(주문 1120-0001 · 1130-0209)');
  assert.ok(!/su-mind-(page|data)|#\/m'/.test(sj) && sj.includes("const [, b] = fold7(gl, (o, n) => '나머지 속담 ' + (n - o) + '가지 더 보기', 1);"), '첫 쪽(격언 첫째만 · 주문 1127-2148)은 그대로');
  assert.ok(pg.includes("import {NOT4, chev, day} from '/su/su-sonja.js';") && pg.includes("import {GLOSS, EASY, hardLeft} from '/su/su-word.js';") && !pg.includes('/su/su-why.js'), '있는 글을 불러 씀(옮겨 적지 않음) · 「왜 사?」 쪽 파일은 불러오지 않음(명심 쪽이 가볍게 — 상식 글은 시험이 su-why.js 와 맞댐)');
  assert.ok(/BASIC3\.map\(\(c, i\) => h\('li', \{class: 'sj-mbi'/.test(pg) && pg.includes("card('basic', c.big, c.text, null, {no: i + 1})") && pg.includes("askGo(lc, ' sj-mask')"), '상식 카드 셋 · 단추는 셋 아래 하나(같은 단추 되풀이 0)');
});

test('보안 규칙 · 꾸밈 한 덩이 · 검사 56', () => {
  for (const f of ['site/su/su-mind-page.js', 'site/su/su-mind-data.js']) assert.ok(!/\.innerHTML\b|\.outerHTML\b|insertAdjacentHTML|['"]style['"]\s*:|\.style\./.test(read(f)), f + ' — innerHTML · 글 속 style 0');
  assert.ok(!/^import /m.test(read('site/su/su-mind-data.js')), 'su-mind-data.js — 가져오는 것 0(노드 시험 · 검사가 바로 읽음)');
  const css = read('site/su/su-face2.css'), at = css.indexOf('/* ── 주문 1130-1243 명심 ── '); // 둘째 판 꾸밈은 su-face2.css(첫 쪽 느린 4G 2.5초 안 · su.js 가 첫 쪽이 아니면 그리기 전에 받음)
  assert.ok(at > 0 && css.indexOf('main[data-page="mind"]') > at && css.indexOf('nav.sj-stopnav') > at && css.slice(0, at).indexOf('sj-stopnav') < 0 && css.slice(0, at).indexOf('data-page="mind"') < 0, '꾸밈은 su-face2.css 한 덩이');
  assert.ok(read('site/su/su-sonja.css').indexOf('data-page="mind"') < 0 && read('site/su/su.js').includes("const FACE2_CSS = '/su/su-face2.css'"), '첫 쪽 꾸밈(su-sonja.css)에는 명심 꾸밈 0 · su.js 가 따로 받음');
  const blk = css.slice(at);
  assert.ok(!/#(?:c|d|e|f)[0-3][0-9a-f]{2}[0-3][0-9a-f]\b/i.test(blk.replace(/\/\*[\s\S]*?\*\//g, '')), '빨강 0(오른 값이 없는 쪽)');
  const ck = read('scripts/atlas11/next/check_su.mjs');
  assert.ok(ck.includes('{ // 56 주문 1130-1243') && /#\\\/\[kqpjoldm\]/.test(ck) && !ck.includes("const GONE = ['#/b', '#/m', "), '검사 56 · 고리 꼴에 #/m · 지운 쪽 목록에서 #/m 뺌');
});
