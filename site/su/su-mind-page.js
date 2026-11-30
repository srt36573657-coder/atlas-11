/* 명심 쪽(#/m) 화면 — 주문 1130-1243(사장님 2026-11-30(서울) 12:43 · 13:23 「어 맞아」 · 14:07 이어서) · 박승혁 님 「명심(원칙 · 용어 · 상식)」 메뉴를 멈춤 탭 안 새 쪽으로
   설계 docs/design/su-face-2026-11-30/prep36/C06.md(자리 · 차례 · 카드 한 꼴) · B08.md(카드 꼴 · 날마다 하나 · 낱말 사전) · D04.md ④(있는 글 그대로)
   차례(C06 ②): 머리 → 오늘의 명심 한 장 → 원칙 열 가지 → 낱말 찾기 → 초보 상식 셋 → 우리가 하지 않는 일 넷 → 끝 줄 · 맨 위 갈래 줄 「왜 사? · 명심」 · 켜진 탭 「멈춤」
   카드 한 꼴(C06 ④ · B08 ①): 이름표 17 → 큰 한 줄 22 굵게(띄어쓰기 빼고 15자 안) → 풀이 두 문장까지 19 → 단추 하나 48(상식 목록은 카드 셋 아래 한 번만 — 같은 단추 되풀이 0)
   말투: 시키거나 꾸짖지 않고 까닭을 차분히(서우 님 「동네 할아버지한테 혼나는 기분」 · 사장님 14:07 「어」) — 글은 su-mind-data.js
   글과 셈은 su-mind-data.js(화면 없이 읽는 판) · 영어 짝은 su-en-dict.js · 꾸밈은 su-face2.css 「주문 1130-1243 명심」 덩이(첫 쪽이 아니면 su.js 가 그리기 전에 받음)
   보안 규칙: innerHTML 없음 · 글 속 style 없음 · 다른 주소 스크립트 없음 */
import {h} from '/su/su-fig.js';
import {kstText} from '/next/essence.js';
import {GLOSS, EASY, hardLeft} from '/su/su-word.js';
import {MIND10, pianSay} from '/su/su-mind-core.js';
import {NOT4, chev, day} from '/su/su-sonja.js';
import {topBar, toolBar, stopNav, endSec, dockNav, tabNav} from '/su/su-sonja-top.js';
import {MT, KIND_KO, BASIC3, rulePool, wordBook, hardBook, findWord, todayPick} from '/su/su-mind-data.js';

const qHref = lc => (lc ? '#/q/' + lc : '#/q');
const own = on => (on ? {'data-proper': ''} : {}); // 사장님 글(속담)은 남의 글 표시 — 첫 쪽 격언 칸과 같은 꼴

/** 카드 한 장 — 이름표(갈래 · 번호) · 큰 한 줄 · 풀이 · 단추 하나(없으면 0) */
function card(kind, big, text, act, {mine = false, no = null} = {}) {
  return h('div', {class: 'sj-mcard', 'data-kind': kind},
    h('p', {class: 'sj-mck'}, h('span', {text: KIND_KO[kind]}), no ? h('i', {class: 'sj-mcn', 'aria-hidden': 'true', text: String(no)}) : null),
    h('p', {class: 'sj-mcb', 'data-say': '', ...own(mine), text: big}),
    text ? h('p', {class: 'sj-mcx', 'data-say': '', ...own(mine), text}) : null,
    act);
}
/** 누르면 열리는 단추(48 넘게) — 짝 손자병법 말 */
const openBox = (label, ...kids) => h('details', {class: 'sj-mpd'}, h('summary', {class: 'sj-mps'}, h('span', {text: label}), chev()), ...kids);
const quoteOf = m => h('blockquote', {class: 'sj-mq'}, h('p', {text: '「' + m.quote + '」'}), h('cite', {text: pianSay(m.pian)}));
const secHead = (t, lead = null) => [h('h2', {class: 'sj-mh', text: t}), lead ? h('p', {class: 'sj-mlead', text: lead}) : null];
const goBtn = (t, on) => { const b = h('button', {class: 'sj-mgo', type: 'button'}, h('span', {text: t}), h('i', {'aria-hidden': 'true', text: '›'})); b.addEventListener('click', on); return b; };
const askGo = (lc, cls = '') => h('a', {class: 'sj-mgo' + cls, href: qHref(lc)}, h('span', {text: MT.ask}), h('i', {'aria-hidden': 'true', text: '›'})); // 「왜 사?」 물음(마지막에 본 회사가 있으면 그 회사로 — 탭 「멈춤」과 같은 셈)

/** 머리 — 갈래 셋 · 「명심」 · 도장(멈춤 탭) · 한 줄 */
const headSec = () => h('section', {class: 'sj-sec sj-ph', 'aria-label': MT.title},
  h('p', {class: 'sj-k', text: MT.kick}),
  h('div', {class: 'sj-today'}, h('h1', {class: 'sj-h1'}, h('b', {class: 'sj-land', text: MT.title})), h('span', {class: 'sj-seal sj-seal-big sj-seal-up', 'aria-hidden': 'true', text: '멈춤'})),
  h('div', {class: 'sj-says'}, h('p', {class: 'sj-do', 'data-say': '', text: MT.say})));

/** 오늘의 명심 — 자료 날짜로 고른 한 장(원칙 · 낱말 · 상식 차례로 돎 · 같은 날은 누구나 같은 장) */
function todaySec(pick, P, book, findGo, lc) {
  let c = null;
  if (pick.kind === 'rule') { const m = P[pick.i]; c = m ? card('rule', m.say, m.more, openBox(MT.pair, quoteOf(m)), {mine: true, no: m.n}) : null; }
  else if (pick.kind === 'word') { const x = book[pick.i]; c = x ? card('word', x.w, x.g, goBtn(MT.more, findGo)) : null; }
  else { const b = BASIC3[pick.i]; c = b ? card('basic', b.big, b.text, askGo(lc), {no: pick.i + 1}) : null; }
  return h('section', {class: 'sj-sec sj-mtoday', 'aria-label': MT.today, 'data-kind': pick.kind, 'data-i': String(pick.i), 'data-n': pick.n == null ? '' : String(pick.n)},
    ...secHead(MT.today), c, h('p', {class: 'sj-mnote', text: MT.todayNote}));
}
/** 원칙 열 가지 — 사장님 속담 글자 그대로 · 누르면 짝 손자병법 말(첫 쪽 격언 칸과 같은 짝) */
const ruleSec = () => h('section', {class: 'sj-sec sj-mrule', 'aria-label': MT.rules, 'data-n': String(MIND10.length)},
  ...secHead(MT.rules, MT.rulesLead),
  h('ol', {class: 'sj-mrl'}, ...MIND10.map(m => h('li', {class: 'sj-mri', 'data-n': String(m.n)},
    h('details', {class: 'sj-mrd'},
      h('summary', {class: 'sj-mrs'},
        h('span', {class: 'sj-mrn', 'aria-hidden': 'true', text: String(m.n)}),
        h('span', {class: 'sj-mrt', 'data-proper': ''}, h('b', {class: 'sj-mrm', text: m.say}), h('span', {class: 'sj-mrx', text: m.more})),
        chev()),
      quoteOf(m))))));
/** 낱말 찾기 — 찾기 칸 하나 + 가나다 낱말 단추 · 누르면 뜻 한 줄 · 어려운 말로 찾아도 우리 말(C06 ⑤) */
function wordSec(book, hards) {
  const inp = h('input', {class: 'sj-mwi', type: 'search', inputmode: 'search', enterkeyhint: 'search', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: MT.hint, 'aria-label': MT.words, 'aria-controls': 'sj-mwo'});
  const out = h('div', {class: 'sj-mwo', id: 'sj-mwo', role: 'status', 'aria-live': 'polite'});
  const chips = book.map(x => h('button', {class: 'sj-mwb', type: 'button', 'aria-pressed': 'false', 'data-w': x.w, text: x.w}));
  const form = h('form', {class: 'sj-mwf', role: 'search', 'aria-label': MT.words}, inp);
  const meanCard = x => h('div', {class: 'sj-mcard sj-mwc', 'data-w': x.w}, h('p', {class: 'sj-mck', text: MT.mean}), h('p', {class: 'sj-mcb', text: x.w}), h('p', {class: 'sj-mcx', text: x.g}));
  const easyCard = x => h('div', {class: 'sj-mcard sj-mwc', 'data-w': x.easy, 'data-hard': x.hard},
    h('p', {class: 'sj-mck'}, h('span', {'data-proper': '', text: '「' + x.hard + '」'}), h('span', {text: ' ' + MT.instead})), // 찾은 어려운 말은 손님이 쓴 말 — 낱말 셈 밖(남의 글 표시)
    h('p', {class: 'sj-mcb', text: x.easy}), h('p', {class: 'sj-mcx', text: x.g ?? MT.easyOnly}));
  const paint = r => { // 뜻 칸 · 눌린 낱말 단추
    for (const b of chips) b.setAttribute('aria-pressed', String(r.kind === 'word' && b.dataset.w === r.w));
    out.setAttribute('data-kind', r.kind);
    out.replaceChildren(...(r.kind === 'word' ? [meanCard(r)] : r.kind === 'hard' ? [easyCard(r)] : r.kind === 'some' ? [h('p', {class: 'sj-mwn', text: MT.some})] : r.kind === 'none' ? [h('p', {class: 'sj-mwn', text: MT.none})] : []));
  };
  const seen = q => { // 못 찾으면 단추에 보이는 글로 한 번 더(영어판은 단추 글이 영어 — 「kospi」로 찾아도 「코스피」 · 한국어판은 단추 글 = 낱말이라 그대로)
    const t = String(q ?? '').trim().toLowerCase(), L = t ? chips.filter(b => (b.textContent ?? '').toLowerCase().includes(t)).map(b => b.dataset.w) : [];
    return L.length === 1 ? {kind: 'word', ...book.find(x => x.w === L[0])} : L.length ? {kind: 'some', list: L} : {kind: 'none'};
  };
  const typed = () => { let r = findWord(inp.value, book, hards); if (r.kind === 'none') r = seen(inp.value); const keep = r.kind === 'some' ? new Set(r.list) : null; for (const b of chips) b.hidden = !!keep && !keep.has(b.dataset.w); paint(r); }; // 여럿이면 그 낱말 단추만 남김
  inp.addEventListener('input', typed);
  form.addEventListener('submit', e => { e.preventDefault(); typed(); inp.blur(); });
  for (const b of chips) b.addEventListener('click', () => { const x = book.find(y => y.w === b.dataset.w); if (!x) return; paint({kind: 'word', ...x}); out.scrollIntoView?.({block: 'nearest'}); });
  const sec = h('section', {class: 'sj-sec sj-mword', 'aria-label': MT.words, 'data-n': String(book.length)},
    ...secHead(MT.words, MT.wordsLead), form, out, h('div', {class: 'sj-mwl', role: 'group', 'aria-label': MT.chips}, ...chips));
  return {sec, focus: () => { sec.scrollIntoView?.({block: 'start'}); inp.focus({preventScroll: true}); }};
}
/** 초보 상식 셋 — 알아 둘 것 · 까닭 · 해 보는 법(「왜 사?」 풀이 글 그대로 · su-mind-data.js BASIC3) · 셋 아래 「왜 사?」 물음 단추 하나 */
const basicSec = lc => h('section', {class: 'sj-sec sj-mbasic', 'aria-label': MT.basics, 'data-n': String(BASIC3.length)},
  ...secHead(MT.basics, MT.basicsLead),
  h('ol', {class: 'sj-mbl'}, ...BASIC3.map((c, i) => h('li', {class: 'sj-mbi', 'data-q': String(c.q + 1)}, card('basic', c.big, c.text, null, {no: i + 1})))),
  askGo(lc, ' sj-mask'));
/** 우리가 하지 않는 일 넷 — 첫 쪽과 같은 글(su-sonja.js NOT4) */
const notSec = () => h('section', {class: 'sj-sec sj-mnot', 'aria-label': MT.not4}, ...secHead(MT.not4), h('ul', {class: 'sj-mnl'}, ...NOT4.map(t => h('li', {text: t}))));

/** 명심 쪽 — {title, dom} · su.js route(#/m) 가 붙임 · 켜진 탭 「멈춤」(tabNav 3) · 맨 위 갈래 줄 「명심」 켜짐 */
export async function vMind(X) {
  const [T, B] = await Promise.all([X.get('/su/data/su21.json').catch(() => null), X.base().catch(() => null)]);
  const asOf = typeof T?.asOf?.board === 'string' ? T.asOf.board : null, S = B?.S ?? null, lc = X.cur?.()?.code ?? null;
  const P = rulePool(MIND10), book = wordBook(GLOSS), hards = hardBook(EASY);
  const pick = todayPick(asOf, {rule: P.length, word: book.length, basic: BASIC3.length});
  const W = wordSec(book, hards);
  const main = h('main', {class: 'sj-page sj-sub', 'data-page': 'mind', 'data-day': asOf ?? ''},
    headSec(), todaySec(pick, P, book, W.focus, lc), ruleSec(), W.sec, basicSec(lc), notSec(),
    endSec(day(asOf), S?.fetchedAt ? kstText(S.fetchedAt) : null));
  const c = main.cloneNode(true); for (const e of c.querySelectorAll('svg, [aria-hidden="true"], [data-proper]')) e.remove();
  const glossed = book.map(x => x.w), left = hardLeft(c.textContent ?? '', glossed); // 낱말 찾기에 뜻이 있는 낱말은 풀이가 있는 낱말로 셈
  main.dataset.hard = String(left.length); main.dataset.hardWords = left.join(','); main.dataset.glossed = glossed.join(',');
  return {title: MT.title, dom: [topBar(), toolBar(), stopNav(1, lc), main, dockNav(null, {href: qHref(lc), label: MT.next}), tabNav(3, lc)]};
}
