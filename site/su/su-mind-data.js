/* 명심 쪽(#/m) 글과 셈 — 화면 없이 읽는 판(가져오는 것 0 · 시험 tests/atlas11/su-mind-page.test.mjs 가 그대로 읽음 · 화면은 su-mind-page.js)
   주문 1130-1243(사장님 2026-11-30(서울) 12:43 「내 지인들이 손자병법을 보고 제안한 내용이다 … 이제안대로 만들어야 하는데 정말 초 전문가 답게」 · 13:23 「어 맞아」)
   박승혁 님 메뉴 「명심(원칙 · 용어 · 상식)」 — 멈춤 탭 안 새 쪽 · 설계 docs/design/su-face-2026-11-30/prep36/C06.md · B08.md · D04.md ④
   새 사실을 지어내지 않음: 원칙 = 사장님 속담 열 가지(su-mind-core.js MIND10 · 글자 그대로) · 낱말 = 쉬운 말 사전(su-word.js GLOSS · EASY) · 상식 = 「왜 사?」 왜 묻나 · 답 한마디의 문장(su-why.js 글 그대로 · 시험이 맞댐)
   우리 말 풀이 일곱(OUR_WORDS)만 새 글 — 사이트가 이미 쓰는 셈 · 글에서 옮김(아래 줄마다 출처)
   말투(서우 님 「동네 할아버지한테 혼나는 기분」 · 사장님 14:07 「어」) — 시키거나 꾸짖지 않고, 전문가가 차분히 까닭을 알려 주는 말 */

/** 쪽 글(새 글 · 영어 짝은 su-en-dict.js) — 한 문장 띄어쓰기 빼고 30자 안 */
export const MT = Object.freeze({
  title: '명심', kick: '원칙 · 낱말 · 상식', say: '사기 전에 마음에 새길 말을 모았어요.',
  today: '오늘의 명심', todayNote: '날마다 한 장씩 바뀌어요.', pair: '짝이 되는 손자병법 말', more: '다른 낱말 찾기',
  rules: '원칙 열 가지', rulesLead: '누르면 짝이 되는 손자병법 말이 나와요.',
  words: '낱말 찾기', wordsLead: '모르는 낱말은 여기서 찾아요.', hint: '낱말을 써 보세요', chips: '가나다 낱말', mean: '낱말 뜻', instead: '대신 쓰는 말',
  easyOnly: '손자병법은 이 쉬운 말로 써요.', some: '아래 낱말을 눌러 보세요.', none: '찾는 낱말이 없어요. 다른 말로 찾아 보세요.',
  basics: '초보 상식', basicsLead: '처음 사기 전에 알아 두면 좋은 것 3가지예요.', ask: '「왜 사?」 물음 해 보기',
  not4: '우리가 하지 않는 일', next: '사기 전에 멈추고 물어볼까?',
});
/** 카드 이름표(C06 ④ · B08 ①) — 원칙 · 낱말 · 상식 */
export const KINDS = Object.freeze(['rule', 'word', 'basic']);
export const KIND_KO = Object.freeze({rule: '원칙', word: '낱말', basic: '상식'});

/* ── 원칙 = 사장님 속담 열 가지(MIND10 글자 그대로) ── */
/** 날마다 차례에서만 빼는 속담 — 8 「값이 내리면 빨리 팔아요」 · 9 「돈이 몰리는 분야에서만 회사를 골라요」는 사고팔기를 권하는 글로 읽힐 수 있음(C06 ③ · B08 부딪힘 ②) · 목록(원칙 열 가지)에는 그대로 남김 */
export const DAILY_SKIP = Object.freeze([8, 9]);
export const rulePool = mind10 => (mind10 ?? []).filter(m => !DAILY_SKIP.includes(m.n));

/* ── 낱말 = 쉬운 말 사전(su-word.js GLOSS) + 우리 말 일곱 ── */
/** 손자병법 화면에 안 나오는 옛 수르 말 — 찾기 목록에서만 뺌(su-word.js 에는 그대로 · C06 ⑤ · B08 ④) */
export const OLD_WORDS = Object.freeze(['꽃', '싹', '대장', '급등', '포모지수', '몬테카를로', '소거']);
/** 우리 말(화면이 쓰는 이름인데 사전에 없던 것 · C06 ② 「사전에 우리가 만든 말이 0개」) — [낱말, 한 줄 풀이] */
export const OUR_WORDS = Object.freeze([
  ['꾀', '회사를 고르는 법 하나를 꾀라고 불러요. 이름은 옛 책의 꾀 서른여섯 가지에서 왔어요.'], // 「꾀 이름과 뜻은 옛 책에 나온 그대로예요. 고르는 법은 손자병법이 정했어요.」(su-sonja-kkoe.js 꾀 쪽 「이름과 고르는 법은 어디서 왔나요」)
  ['덜 잃은 꾀', '예전에 지금 같은 시장에서 돈을 덜 잃은 꾀예요.'], // 첫 쪽 오늘의 꾀 글(su-sonja.js 「예전에 지금처럼 ○○이었을 때, 돈을 가장 덜 잃은 꾀예요.」 · B08 본보기)
  ['가짜 돈 기록장', '꾀가 고른 회사를 샀다고 치고 날마다 적은 기록장이에요. 진짜 돈이 아니에요.'], // 기록장 머리 글(「서른여섯 꾀가 고른 회사를 ○주씩 샀다고 쳤어요. … 진짜 돈이 아니에요.」 su-sonja-kkoe.js)
  ['사고판 양', '하루 동안 사고판 주식 조각 수예요.'], // 화면 말 「사고판 양」(su-sonja.js · su-sonja-kkoe.js) · 풀이 B08 본보기 · 「거래량」을 바꾼 말
  ['판 돈', '팔고 받은 돈이에요. 회사 쪽에서는 회사가 물건이나 일을 팔고 받은 돈이에요.'], // 회사 쪽 「한 해 동안 번 돈」 세 이름(su-coval.js) — 매출 · 기록 쪽 「판 돈」(주식을 팔고 받은 돈 · su-sonja-kkoe.js)도 같은 이름이라 두 뜻을 함께 적음
  ['장사로 번 돈', '판 돈에서 만들고 파는 데 쓴 돈을 뺀 거예요.'], // 영업이익(C06 본보기)
  ['남은 돈', '장사로 번 돈에서 이자와 세금 같은 돈까지 빼고 남은 거예요.'], // 순이익
]);
/** 남이 쓰는 어려운 말 → 우리 말 — EASY(su-word.js) 열하나 + 회사 쪽 세 이름 · 사고판 양(C06 ⑤ · B08 ④) */
export const HARD_MORE = Object.freeze([['매출', '판 돈'], ['영업이익', '장사로 번 돈'], ['순이익', '남은 돈'], ['거래량', '사고판 양']]);
const sq = s => String(s ?? '').normalize('NFC').replace(/\s+/g, '');
/** 가나다 낱말 책 — [{w, g, mine}] · 한글 글자 차례(유니코드 차례 = 가나다 차례) · 같은 낱말은 하나 */
export function wordBook(gloss) {
  const seen = new Set(), out = [];
  for (const [w, g, mine] of [...(gloss ?? []).filter(([w]) => !OLD_WORDS.includes(w)).map(([w, g]) => [w, g, false]), ...OUR_WORDS.map(([w, g]) => [w, g, true])]) {
    if (typeof w !== 'string' || typeof g !== 'string' || seen.has(sq(w))) continue;
    seen.add(sq(w)); out.push(Object.freeze({w, g, mine}));
  }
  return Object.freeze(out.sort((a, b) => (a.w < b.w ? -1 : a.w > b.w ? 1 : 0)));
}
/** 어려운 말 짝 — [{hard, easy}] · 같은 어려운 말은 하나 */
export function hardBook(easy) {
  const seen = new Set(), out = [];
  for (const [hard, ez] of [...(easy ?? []), ...HARD_MORE]) { if (typeof hard !== 'string' || typeof ez !== 'string' || seen.has(sq(hard))) continue; seen.add(sq(hard)); out.push(Object.freeze({hard, easy: ez})); }
  return Object.freeze(out);
}
const hardHit = (H, book) => { const e = book.find(x => sq(x.w) === sq(H.easy)); return {kind: 'hard', hard: H.hard, easy: H.easy, g: e?.g ?? null}; };
/** 낱말 찾기 — 띄어쓰기는 보지 않음 · 차례: 같은 낱말 → 어려운 말 → 물음 속 낱말(「코스피가 뭐예요」 · 긴 낱말 먼저) → 낱말 조각(여럿이면 고르게)
 *  돌려줌: {kind: 'empty'} · {kind: 'word', w, g, mine} · {kind: 'hard', hard, easy, g} · {kind: 'some', list: [낱말]} · {kind: 'none'} */
export function findWord(q, book, hards = []) {
  const t = sq(q);
  if (!t) return {kind: 'empty'};
  const W = book.find(x => sq(x.w) === t); if (W) return {kind: 'word', ...W};
  const H = hards.find(x => sq(x.hard) === t); if (H) return hardHit(H, book);
  const longest = (L, f) => [...L].sort((a, b) => sq(f(b)).length - sq(f(a)).length)[0] ?? null;
  const inW = longest(book.filter(x => t.includes(sq(x.w))), x => x.w), inH = longest(hards.filter(x => t.includes(sq(x.hard))), x => x.hard);
  if (inH && (!inW || sq(inH.hard).length > sq(inW.w).length)) return hardHit(inH, book);
  if (inW) return {kind: 'word', ...inW};
  const part = book.filter(x => sq(x.w).includes(t)), partH = hards.filter(x => sq(x.hard).includes(t));
  if (part.length + partH.length === 1) return part.length ? {kind: 'word', ...part[0]} : hardHit(partH[0], book);
  const list = [...new Set([...part.map(x => x.w), ...partH.map(x => book.find(y => sq(y.w) === sq(x.easy))?.w).filter(Boolean)])];
  if (list.length === 1) return {kind: 'word', ...book.find(x => x.w === list[0])};
  if (list.length) return {kind: 'some', list};
  return partH.length ? hardHit(partH[0], book) : {kind: 'none'};
}

/* ── 상식 = 「왜 사?」 물음 셋의 풀이 글(su-why.js WHY_WHY · WHY_A 한마디의 문장 그대로 · 새 주장 0 · D04 ④) ── */
/** 고른 물음(차례 0부터) — 2 「이 회사를 알아봤어요?」 · 9 「이 돈은 언제 써야 해요?」 · 11 「여러 회사에 나눠 넣어요?」 = 처음 사는 사람이 가장 먼저 알 것(알아보기 · 오래 둘 돈 · 나눠 넣기)
 *  속담 열 가지와 겹치지 않는 셋 · 「오를 것」 같은 앞날 말이 없는 셋(3번 물음 답 「그냥 오를 것 같다」는 그래서 뺌)
 *  카드 한 꼴(C06 ④): 큰 한 줄 = 알아 둘 것 하나(물음 대신 · 시험 문제처럼 묻지 않음 · 제목이라 마침표 없이 띄어쓰기 빼고 15자 안) → 풀이 두 문장 = 까닭 · 해 보는 법(꾸짖지 않음)
 *  문장마다 그 물음의 「왜 묻나」(WHY_WHY) · 답 한마디(WHY_A) 가운데 한 문장 그대로 — 시험 su-mind-page.test.mjs 가 su-why.js 와 맞댐 */
export const BASIC3 = Object.freeze([
  Object.freeze({q: 1, big: '많이 알수록 덜 무서워요', text: '값이 내려도 버틸 수 있어요. 무엇을 파는 회사인지부터 봐요.'}), // 왜 묻나 둘째 문장 · 「조금」 한마디 둘째 문장
  Object.freeze({q: 8, big: '오래 둘 돈이면 기다릴 수 있어요', text: '곧 쓸 돈은 값이 내려도 기다릴 수 없어요. 한 해 넘게 안 쓸 돈으로 해 봐요.'}), // 「1년 넘게 안 씀」 한마디 · 「곧」 한마디(주문 1130-1243 알려 주는 말)
  Object.freeze({q: 10, big: '여러 회사에 나눠 넣으면 덜 위험해요', text: '한 곳에만 넣으면 그곳이 내릴 때 많이 잃어요. 한 곳이 내려도 다른 곳이 버텨 줘요.'}), // 「한 곳」 한마디(손실 먼저) · 왜 묻나 둘째 문장
]);
export const BASIC_Q = Object.freeze(BASIC3.map(c => c.q));

/* ── 오늘의 명심(C06 ③) — 자료 날짜(su21.json asOf.board · 휴대폰 시계 아님)의 한 해 몇째 날 n · n 을 3으로 나눈 나머지로 원칙 · 낱말 · 상식 · 같은 날은 누구나 같은 카드 ── */
/** 한 해 몇째 날(1월 1일 = 1) — 「YYYY-MM-DD」가 아니거나 없는 날이면 null */
export function dayNo(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso ?? '')); if (!m) return null;
  const y = +m[1], mo = +m[2] - 1, d = +m[3], t = Date.UTC(y, mo, d), x = new Date(t);
  if (!Number.isFinite(t) || x.getUTCFullYear() !== y || x.getUTCMonth() !== mo || x.getUTCDate() !== d) return null;
  return Math.round((t - Date.UTC(y, 0, 1)) / 864e5) + 1;
}
/** 오늘 카드 — {n, kind, i} · i = 그 갈래 차례(n 을 3으로 나눈 몫 · 갈래 수로 나눈 나머지) · 날짜가 없으면 원칙 첫째 */
export function todayPick(iso, sizes = {}) {
  const n = dayNo(iso), k = n ?? 0, kind = KINDS[k % KINDS.length], size = Math.max(1, Number(sizes[kind]) || 1);
  return Object.freeze({n, kind, i: Math.floor(k / KINDS.length) % size});
}
