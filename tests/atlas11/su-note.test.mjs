// 내 공책 · 지금 얼마? · 그때와 지금(주문 1130-1243 둘째 판 — 사장님 2026-11-30(서울) 12:43 · 13:23 「어 맞아」 · 박승혁 님 「기록」 · 「과거 기록」 · prep36 C07 · B09 · C08)
//   저장 꼴(su-buy-v1 하나 · 보유종목 꼴 · 매매일지 줄은 그대로 · 서버로 안 감) · 「지금 얼마?」 셈(산 뒤 가장 낮을 때 먼저) · 그때와 지금 셈(내린 것 먼저 · 모든 회사와 비교) · 화면 말 규칙
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const mem = new Map();
globalThis.localStorage = {getItem: k => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k)};
const N = await import('../../site/su/su-note-core.js');
const {screenHits} = await import('../../site/next/words.js');
const {KEYS} = await import('../../site/next/kakao.js');
const {EX} = await import('../../site/su/su-en-dict.js');
const src = f => fs.readFileSync(new URL('../../site/su/' + f, import.meta.url), 'utf8');

test('열쇠 하나 · 이 휴대폰에만 — su-buy-v1 · 서버와 맞추는 넷 밖 · 보유종목과 같은 꼴', () => {
  assert.equal(N.BUY_KEY, 'su-buy-v1');
  assert.ok(!KEYS.includes(N.BUY_KEY), '회원 서버와 맞추는 열쇠 넷(kakao.js KEYS)에 넣지 않음 — 「손자병법 칸에 적은 내 돈은 올리지 않아요」');
  assert.equal(N.REASON_MAX, 40);
  mem.clear();
  assert.deepEqual(N.readBuys(), []);
  const at = '2026-11-30T03:12:00.000Z', ms = Date.UTC(2026, 10, 30, 3, 15);
  const o = N.saveNote(at, {code: '005930', name: '삼성전자', day: '2026-11-30', reason: '  일감이   늘어서  ', amt: 1000000, sell: 200000}, ms);
  for (const k of ['id', 'code', 'name', 'buy', 'qty', 'day', 'at']) assert.ok(k in o, '보유종목(atlas:godori-hold) 꼴 ' + k);
  assert.deepEqual(Object.keys(o).sort(), ['acts', 'act', 'amt', 'at', 'buy', 'code', 'day', 'ed', 'from', 'id', 'name', 'qty', 'reason', 'sell'].sort());
  assert.equal(o.from, at); assert.equal(o.reason, '일감이 늘어서'); assert.equal(o.amt, 1000000); assert.equal(o.sell, 200000);
  assert.equal(o.buy, null); assert.equal(o.act, null, '산 값을 안 적으면 샀다고 하지 않음'); assert.equal(o.day, null); assert.equal(o.qty, null);
  assert.deepEqual([...mem.keys()], ['su-buy-v1'], '매매일지 열쇠(atlas:godori-why)는 건드리지 않음');
  const o2 = N.saveNote(at, {buy: 71000, day: '2026-11-30'}, ms + 1000);
  assert.equal(N.readBuys().length, 1, '같은 매매일지 줄이면 같은 장');
  assert.equal(o2.id, o.id); assert.equal(o2.reason, '일감이 늘어서', '안 보낸 칸은 그대로');
  assert.equal(o2.act, 'buy', '산 값을 적으면 샀어요'); assert.equal(o2.day, '2026-11-30', '산 날 = 그 줄의 날');
  const o3 = N.setAct(at, 'no', {}, ms + 2000), o4 = N.setAct(at, 'buy', {day: '2026-12-01'}, ms + 3000);
  assert.equal(o3.act, 'no'); assert.equal(o4.act, 'buy'); assert.equal(o4.day, '2026-11-30', '산 날은 처음 한 번');
  assert.deepEqual(o4.acts.map(x => x.a), ['buy', 'no', 'buy'], '바꿔도 쌓고 지우지 않음');
  assert.equal(N.setAct(at, 'buy', {}, ms + 4000).acts.length, 3, '같은 답을 또 누르면 그대로');
  assert.equal(N.setAct(at, 'maybe'), null); assert.equal(N.saveNote('', {amt: 1}), null);
  const n2 = N.setAct('2026-11-20T01:00:00.000Z', 'buy', {code: '000660', day: '2026-11-20'}, ms);
  assert.equal(n2.day, '2026-11-20', '「그날 샀어요」 — 매매일지 줄의 날'); assert.equal(N.readBuys()[0].from, '2026-11-20T01:00:00.000Z', '새것 먼저');
  assert.equal(N.noteOf(N.readBuys(), at).id, o.id); assert.equal(N.noteOf(N.readBuys(), 'x'), null);
  assert.ok(N.hasNote(o) && !N.hasNote(null) && !N.hasNote({at: 'a'}));
});

test('다시 끝내면 공책도 새 줄로 — 지우지 않고 끈만 바꿈 · 옛 끈은 froms', () => {
  mem.clear();
  const a = '2026-11-30T03:00:00.000Z', b = '2026-11-30T03:01:00.000Z', c = '2026-11-30T03:02:00.000Z';
  N.saveNote(a, {reason: '첫 까닭'});
  const m = N.moveNote(a, b);
  assert.equal(m.from, b); assert.deepEqual(m.froms, [a]); assert.equal(m.reason, '첫 까닭');
  assert.equal(N.readBuys().length, 1); assert.equal(N.noteOf(N.readBuys(), a), null);
  N.saveNote(c, {reason: '다른 장'});
  assert.equal(N.moveNote(b, c), null, '새 줄에 이미 공책이 있으면 옮기지 않음');
  assert.equal(N.moveNote(b, b), null); assert.equal(N.moveNote('없음', a), null);
});

test('망가진 기록 · 저장소 없음 — 화면이 멈추지 않고 옛 글은 옆 열쇠에 남김', () => {
  mem.clear(); mem.set('su-buy-v1', '{망가짐');
  assert.deepEqual(N.readBuys(), []);
  const ms = Date.UTC(2026, 10, 30);
  assert.ok(N.saveNote('2026-11-30T00:00:00.000Z', {sell: 5000}, ms));
  assert.equal(mem.get('su-buy-v1:broken:' + ms), '{망가짐', '깨진 글은 지우지 않음');
  mem.set('su-buy-v1', JSON.stringify([null, 3, {at: 1}, {at: 'a', from: 'f'}]));
  assert.equal(N.readBuys().length, 1, '꼴이 아닌 줄은 뺌');
  const ls = globalThis.localStorage; globalThis.localStorage = {getItem() { throw new Error('막힘'); }, setItem() { throw new Error('막힘'); }};
  try { assert.equal(N.readBuys(), null); assert.equal(N.saveNote('x', {amt: 1}), null); } finally { globalThis.localStorage = ls; }
});

test('넣는 칸 글 — 원 · 까닭 한 줄 · 큰 돈 읽기', () => {
  assert.equal(N.wonIn(''), null); assert.equal(N.wonIn('  '), null);
  assert.equal(N.wonIn('1,000,000'), 1000000); assert.equal(N.wonIn('71 000원'), 71000);
  for (const bad of ['0', '-5', '1.5', '십만', '12a', '12345678901234']) assert.ok(Number.isNaN(N.wonIn(bad)), bad);
  assert.equal(N.reasonIn(' a  b '), 'a b'); assert.equal(N.reasonIn(''), null);
  assert.equal([...N.reasonIn('가'.repeat(50))].length, 40, '40자까지');
  assert.equal(N.wonKo(1000000), '100만원'); assert.equal(N.wonKo(71000), '7만 1,000원'); assert.equal(N.wonKo(5000), '5,000원');
  assert.equal(N.wonKo(123456789), '1억 2,345만 6,789원'); assert.equal(N.wonKo(200000000), '2억원'); assert.equal(N.wonKo(0), ''); assert.equal(N.wonKo(NaN), '');
});

test('지금 얼마? — 산 날부터 그날 마지막 값 · 가장 낮을 때 먼저(같으면 앞 날) · 그다음 지금 · 「100원이 ○원」', () => {
  const dates = ['2026-11-02', '2026-11-03', '2026-11-04', '2026-11-05', '2026-11-06', '2026-11-09'];
  const closes = [1200, 1000, 900, 900, 1080]; // k0 = 1 → closes[j] 는 dates[j + 1] 값(11월 3일 1,200 · 4일 1,000 · 5일 900 · 6일 900 · 9일 1,080)
  const w = N.worthOf(1000, '2026-11-04', dates, closes, 1);
  assert.deepEqual(w, {buy: 1000, lo: 900, loDay: '2026-11-05', now: 1080, nowDay: '2026-11-09', lo100: 90, now100: 108}, '11월 4일 산 값 1,000원 → 가장 낮을 때 11월 5일 900원(뒤 11월 6일 900원보다 앞 날) · 지금 11월 9일 1,080원');
  assert.equal(N.w100Text(w.lo100), '100원이 90원'); assert.equal(N.w100Text(w.now100), '100원이 108원');
  assert.equal(N.w100Text(N.per100(1041, 1000)), '100원이 104.1원'); assert.equal(N.w100Text(N.per100(1234567, 1000)), '100원이 123,456.7원');
  assert.equal(N.per100(999.4, 1000), 99.9); assert.equal(N.per100(333, 1000), 33.3);
  const up = N.worthOf(800, '2026-11-02', dates, [1200, 1000, 900, 950, 900, 1080], 0);
  assert.ok(up.lo100 <= up.now100 && up.lo === 900 && up.loDay === '2026-11-04', '가장 낮을 때가 늘 먼저 셈 · 오른 때도 손실 먼저');
  assert.equal(N.worthOf(1000, '2026-11-10', dates, closes, 1), null, '산 날 뒤 값이 없으면 null(화면: 아직 산 뒤 값이 없어요)');
  assert.equal(N.worthOf(0, '2026-11-04', dates, closes), null); assert.equal(N.worthOf(1000, '11/4', dates, closes), null); assert.equal(N.worthOf(1000, '2026-11-04', null, closes), null);
  assert.equal(N.amtAt(1000000, 900, 1000), 900000); assert.equal(N.amtAt(1000000, 1080, 1000), 1080000); assert.equal(N.amtAt(null, 900, 1000), null);
});

test('그때와 지금 — 그날 오늘의 꾀가 고른 곳만 · 그 뒤 값이 있는 날만 · 내린 것 먼저 · 모든 회사와 같은 돈으로 비교', () => {
  const sun = [{day: '2026-11-21', k: 'g14'}, {day: '2026-11-20', k: 'g14'}, {day: '2026-11-20', k: 'g05'}, {day: '2026-11-24', k: 'g07'}, {day: 'x', k: 'g01'}, {day: '2026-11-25', k: 'g99'}];
  const R = (day, k, code, buy, now, nowDay, mv = null) => ({day, k, code, name: code === 'C' ? '' : '이름' + code, buy, now, nowDay, cost: buy * 10, mv});
  const rows = [
    R('2026-11-20', 'g14', 'A', 1000, 1100, '2026-11-27', 10200), R('2026-11-20', 'g14', 'B', 2000, 1900, '2026-11-27', 20400), R('2026-11-20', 'g14', 'C', 500, 500, '2026-11-27', 5100),
    R('2026-11-20', 'g14', 'A', 1000, 1100, '2026-11-27', 10200), // 같은 회사 두 번 → 한 번
    R('2026-11-20', 'g05', 'Z', 100, 50, '2026-11-27', 1000), // 그날 오늘의 꾀가 아님
    R('2026-11-21', 'g14', 'D', 300, 300, '2026-11-21', 3000), // 그 뒤 값 없음(하루치)
    R('2026-11-24', 'g07', 'E', 400, 380, '2026-11-26', null), R('2026-11-24', 'g07', 'F', 100, 120, '2026-11-27', 1100)];
  const G = N.thenNowOf(sun, rows);
  assert.deepEqual(G.map(g => g.day), ['2026-11-20', '2026-11-24'], '옛 날부터 · 그 뒤 값이 있는 날만(11월 21일은 하루치라 뺌 · 날을 지어내지 않음) · 같은 날 두 줄이면 앞 줄');
  const g = G[0];
  assert.equal(g.k, 'g14');
  assert.deepEqual(g.rows.map(r => r.code), ['B', 'C', 'A'], '많이 내린 것부터(지금 ÷ 그날 값)');
  assert.deepEqual([g.dn, g.up, g.eq], [1, 1, 1]);
  assert.equal(g.rows[1].name, 'C', '이름이 없으면 번호');
  assert.deepEqual(g.rows.map(r => r.st), ['dn', 'eq', 'up']); assert.equal(g.rows[0].diff, -100);
  assert.equal(g.n, 3); assert.equal(g.pick100, 101.7, '(0.95 + 1 + 1.1) ÷ 3 = 1.0167 → 100원이 101.7원');
  assert.equal(g.mkt100, 102, '모든 회사 = 장부 길(mv ÷ 산 돈) 1.02');
  assert.equal(g.nowDay, '2026-11-27');
  const g2 = G[1];
  assert.deepEqual(g2.rows.map(r => r.code), ['E', 'F']); assert.equal(g2.n, 1, '모든 회사 길이 없는 줄은 두 셈에서 함께 뺌');
  assert.equal(g2.pick100, 120); assert.equal(g2.mkt100, 110); assert.equal(g2.nowDay, '2026-11-27', '줄마다 지금 날이 다르면 가장 늦은 날');
  assert.deepEqual(N.thenNowOf(null, null), []); assert.deepEqual(N.thenNowOf(sun, []), []);
});

/** 코드에서 화면 글(한글이 든 따옴표 글)만 — 설명 글(주석)은 뺌 */
const uiStrings = (s, from, to) => {
  const a = s.indexOf(from), b = s.indexOf(to, a + 1); assert.ok(a >= 0 && b > a, from);
  const body = s.slice(a, b).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"\\])\/\/[^\n]*/g, '$1');
  return [...body.matchAll(/'((?:[^'\\\n]|\\.)*)'/g)].map(m => m[1]).filter(t => /[가-힣]/.test(t));
};
const WHY = src('su-why.js'), KK = src('su-sonja-kkoe.js');
const NOTE_UI = uiStrings(WHY, '/* ── 내 공책(주문 1130-1243', '/** 7 「왜 사?」'), TN_UI = uiStrings(KK, '/* ── 그때와 지금(주문 1130-1243', 'export async function vGlance');

test('화면 말 — 쓰지 않는 말 · 매수 · 매도 · 수익률 0 · 「%」 · 영어 · 한자 0 · 한 문장 35자 안 · 혼내는 말 0', () => {
  const all = [...NOTE_UI, ...TN_UI];
  assert.ok(NOTE_UI.length > 30 && TN_UI.length > 15, '화면 글을 찾음 ' + NOTE_UI.length + ' · ' + TN_UI.length);
  for (const t of all) {
    assert.deepEqual(screenHits(t), [], t);
    assert.ok(!/매수|매도|수익률|수익|벌었|대박|목표가|원금 보장|%|[A-Za-z]|[一-鿿]/.test(t), t);
    for (const sn of t.split(/(?<=[.?!])\s+/)) assert.ok([...sn.trim()].length <= 35, '35자 넘음: ' + sn);
    assert.ok(!/하세요|하지 마|하면 안 돼|말아요|해야 해요/.test(t), '시키는 말: ' + t);
  }
  const words = all.join(' ');
  for (const re of [/내 공책/, /내가 산 값/, /내 까닭/, /이 꾀가 고른/, /번째 꾀/, /가 고름/]) assert.ok(re.test(words), '내가 적은 것 = 「내 ~」 · 가짜 돈 장부가 센 것 = 「꾀가 ~」 — ' + re);
  assert.ok(!/(^|[^내])산 회사|판 회사/.test(words), '주인 없는 「산 회사」 · 「판 회사」 0');
});

test('자리 · 차례 — 공책은 「먼저, 잃을 수 있는 돈」 바로 밑 · 한 달 뒤엔 내 글 먼저 · 그때와 지금은 7단 길 바로 아래', () => {
  assert.ok(/body: \[lossFirst\(Q\.ans\), [^\n]*\n\s+Q\.saved \? noteBox\(Q\.at, code, name\) : null,/.test(WHY), '「왜 사?」 결과 = 잃을 수 있는 돈 → 내 공책(매매일지 줄을 남긴 때만)');
  assert.ok(/'내 공책 한 장 · 적지 않아도 돼요'/.test(WHY) && /\['su-why su-note1'|class: 'su-why su-note1', open: hasNote\(o\) \|\| null/.test(WHY), '접힌 칸(적은 것이 있을 때만 열림)');
  assert.ok(/mineBox\(noteOf\(notes, r\.at\)\), [^\n]*\n\s+h\('p', \{class: 'su-kq', text: '그날 정한 대로 했어\?'\}\)/.test(WHY), '한 달 전 약속 = 그날 내 글 → 「그날 정한 대로 했어?」(글 그대로)');
  assert.ok(/if \(prev && Q\.saved\) moveNote\(prev, at\);/.test(WHY), '다시 정해 보기 · 다시 하기 — 공책도 새 줄로');
  assert.ok(/WHY_FIX = Object\.freeze\(\{3: '넣을 돈 다시 정해 보기', 6: '팔 곳 다시 정해 보기', 8: '쓸 날 다시 정해 보기'\}\)/.test(WHY) && /'그래서 이것부터 정하고 다시 봐요\.'/.test(WHY), '「왜 사?」 다시 정해 보기(musk-1023b 364a8ca634)는 그대로');
  assert.ok(/const kids = \[kidSec\(D, 'glance'\), walk, thenNowSec\(D, T\), /.test(KK), '한눈에 = 어린이 말 사고파는 법(주문 1205-2005 ⑨ 기록 탭 맨 위) → 7단 길 → 그때와 지금(7단 길은 주문 1127-1457)');
  assert.ok(/saveWhy\(\{at, asOf: asOf \?\? null, code, name, price: [\s\S]{0,400}?why: null, promise: null, picks: \[\]\}\)/.test(WHY), '매매일지 줄 꼴 그대로(why · promise 는 null)');
});

test('영어판 짝 — 새 화면 글마다 su-en-dict.js 에 짝(날 · 원 · 「○번째 꾀」 · 「나머지 ○곳 더 보기」는 su-en.js 틀)', () => {
  // 글 조각(숫자 · 날과 붙는 것) — su-en.js 가 바꿈: 「나머지 ○곳 더 보기」 · 「○월 ○일 마지막 값이에요.」 · 「○월 ○일 마지막 값」(낱말 「마지막 값」) · 「○번째 꾀」 · 「○원」 · 「그대로」(낱말)
  const dyn = /^(나머지 |곳 더 보기$| 마지막 값이에요\.$| 마지막 값$|번째 꾀$|원$|그대로$| · $|\.su-jw$|button\.su-jnb\[data-act=")/;
  const need = [...new Set([...NOTE_UI, ...TN_UI].filter(t => !dyn.test(t)).map(t => t.trim()).filter(t => t && /[가-힣]/.test(t)))];
  const miss = need.filter(t => EX[t] == null);
  assert.deepEqual(miss, [], '짝 없는 글');
  for (const [k, v] of Object.entries(EX)) if (need.includes(k)) assert.ok(!/[가-힣]/.test(v) && !/recommend(?!ing buying)|buy now|sell now/i.test(v), k + ' → ' + v);
  assert.equal(EX['가 고름'], '’s pick'); assert.equal(EX['그날'], 'That day'); assert.equal(EX['→ 지금'], '→ now');
});
