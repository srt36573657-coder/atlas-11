/* 영어판(주문 1127-2320 · 사장님 2026-11-27(서울) 23:20 「이거 영어 번역판으로도 상단에 탭을 만들어서 만들어 알겠지」)
 *  맨 위 「한국어 · 영어」 탭에서 영어를 고르면(이 휴대폰에 기억) 화면을 다 그린 뒤 #su 안 글 · 이름표(aria-label · placeholder · title · alt)를 영어로 바꿈
 *  한국어판은 그대로(이 파일은 영어를 고른 때만 받음) · 바꾸는 차례 = ① 통째 말(EX) ② 숫자 바꾸기(원 → ₩ · 날 → Nov 18 · 프로 → %) ③ 문장 틀(RULES) ④ 낱말(PH · 꾀 이름 · 업종)
 *  못 바꾼 글은 한국어 그대로 둠(첫 판 = 기록 탭 · 위아래 길잡이 — 나머지 쪽은 이어서) */
import {EX, NAMES_KO, SECTORS, DO_WORDS, EQN_EN} from '/su/su-en-dict.js';
const EQN_RE = new RegExp(Object.keys(EQN_EN).sort((a, b) => b.length - a.length).map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g'); // 점수 식 이름(주문 1207-1347)

const HAN = /[가-힣]/, MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WDAY = {월: 'Mon', 화: 'Tue', 수: 'Wed', 목: 'Thu', 금: 'Fri', 토: 'Sat', 일: 'Sun'};
const num = x => +String(x).replace(/,/g, '');
const wonOf = (e, man, r) => '₩' + Math.round((e ? parseFloat(String(e).replace(/,/g, '')) * 1e8 : 0) + (man ? num(man) * 1e4 : 0) + (r ? num(r) : 0)).toLocaleString('en-US');
const nameEn = s => NAMES_KO[s] ?? s, secEn = s => SECTORS[s] ?? s;
const signed = (v, way) => (way === '늘었어요' ? '+' : '−') + v;

/** 숫자 바꾸기 — 88원 줄 · 날 · 돈 · 프로 */
export function normNum(s) {
  return s.replace(/88원 줄/g, '88% line').replace(/(\d{2}\.5)원 줄/g, '$1% line') // 파는 줄 여섯(주문 1206-1715) — 96.5원 줄 → 96.5% line(88원 줄과 같은 꼴)
    .replace(/(\d{4})년 (\d{1,2})월 (\d{1,2})일(?:\(([월화수목금토일])\))?/g, (m, y, mo, d, w) => MON[+mo - 1] + ' ' + +d + ', ' + y + (w ? ' (' + WDAY[w] + ')' : ''))
    .replace(/(\d{1,2})월 (\d{1,2})일(?:\(([월화수목금토일])\))?/g, (m, mo, d, w) => MON[+mo - 1] + ' ' + +d + (w ? ' (' + WDAY[w] + ')' : ''))
    .replace(/(\d[\d,]*\.\d+)원/g, '₩$1') // 「100원이 108.2원」(주문 1129-1340) — 소수 원은 그대로(「108.₩2」 0)
    .replace(/(\d[\d,]*(?:\.\d+)?)조(?:\s?(\d[\d,]*)억)?\s?원/g, (m, jo, ek) => '₩' + (num(jo) + (ek ? num(ek) / 1e4 : 0)).toFixed(1).replace(/\.0$/, '') + 'T') // 「333.6조 원」 · 「1조 2,345억 원」 → ₩333.6T · ₩1.2T(주문 1130-1243 회사 번 돈 · D07 ④ — 320 폭 넘침 막기)
    .replace(/(?:(\d[\d,]*(?:\.\d+)?)억\s?)?(?:(\d[\d,]*)만\s?)?(\d[\d,]*)?원/g, (m, e, man, r) => (e || man || r ? wonOf(e, man, r) : m))
    .replace(/([+-]?\d[\d,]*(?:\.\d+)?)프로/g, '$1%')
    .replace(/(\d{1,2})시 (\d{1,2})분/g, (m, h, mi) => h + ':' + mi.padStart(2, '0')).replace(/(\d{1,2})시(?![가-힣\d])/g, '$1:00'); // 받은 때 「11월 28일 0시」(한국 시각 · essence.js kstText)
}
const W = '₩[\\d,]+', P = '[+-]?[\\d.,]+%', N = '\\d[\\d,]*';
// 첫 쪽(주문 1129-1955) — 날 · 때 · 시장 모습 이름
const WDAYL = {월: 'Monday', 화: 'Tuesday', 수: 'Wednesday', 목: 'Thursday', 금: 'Friday', 토: 'Saturday', 일: 'Sunday'};
const LANDW = {내리는: 'a falling market', 흔들리는: 'a shaky market', 오르는: 'a rising market', 쏠린: 'a lopsided market', 잔잔한: 'a calm market', 그: 'that market'};
const LANDS = new Proxy({}, {get: (o, l) => LANDW[String(l).split(' ')[0]] ?? String(l)}); // 「내리는 시장」 · 「내리는 장」 · 「내리는 땅」 모두
const LANDC = l => { const v = LANDS[l].replace(/^an? /, ''); return v.charAt(0).toUpperCase() + v.slice(1); };
const LAND = '((?:내리는|흔들리는|오르는|쏠린|잔잔한|그) (?:시장|장|땅))', MD = '([A-Z][a-z]{2} \\d{1,2}(?:, \\d{4})?)', HM = '(오전|오후) (\\d{1,2})(?:시|:(\\d{2}))';
const tmEn = (ap, h, mm) => h + (mm ? ':' + mm : '') + (ap === '오전' ? ' a.m.' : ' p.m.');
const plural = (n, one, many) => n + ' ' + (n === '1' ? one : many);
/** 문장 틀 — 숫자를 바꾼 뒤의 글에 맞춤(처음부터 끝까지 맞을 때만) · 틀이 null 을 돌려주면 다음 틀로 */
/** 꾀가 사는 법(주문 1202-2048) — su-buy-core.js buyRule 글 꼴(지금 법 꾀 수 · 몇 주 · 언제부터 · 앞 법 하루 또는 동안 · 꾀 수) · 날은 normNum 이 바꾼 영어 날 그대로 · 「1시」는 normNum 뒤 「1:00」 */
const BUY_KO = `오후 (1|2)(?:시|:00) 값을 보고 꾀 (\\S+) 이상이 함께 고른 회사를 사요\\. 그날 (마지막 값|오후 (?:3시|3:00) 바로 전 값)으로 꾀마다 (${N})주씩 사요\\. (.+?)부터예요\\.(?: (.+?)(?: 하루는|부터 (.+?) 전까지는) 꾀 (\\S+) 이상이었어요\\.)?(?: 오후 (?:3시|3:00) 바로 전 값은 (.+?)부터예요\\. (?:(.+?)까지는|그 전에는) 그날 마지막 값으로 샀어요\\.)?(?: 오후 2시에 고르는 것은 (.+?)부터예요\\. (?:(.+?)까지는|그 전에는) 오후 1시에 골랐어요\\.)? 그 전에는 장이 끝난 뒤 꾀가 고른 회사를 모두 샀어요\\. 그때도 그날 마지막 값으로 샀어요\\.`; // 고르는 때(주문 1205-0808 — 12월 7일부터 오후 2시 값으로 고름) // 사는 때(주문 1204-0557 — 12월 4일부터 오후 3시 바로 전 값)
const NWE = {하나: 'one', 둘: 'two', 셋: 'three', 넷: 'four', 다섯: 'five', 여섯: 'six', 일곱: 'seven', 여덟: 'eight', 아홉: 'nine', 열: 'ten'};
const buyEn = (h, n, pk, q, f, pf, pt, pn, af, ap, kf, kp) => `Looking at the ${h} PM prices, it buys companies picked by ${NWE[n] ?? n} or more stratagems together, ${q} shares per stratagem at that day's ${pk === '마지막 값' ? 'closing price' : 'price just before 3 PM'}. This starts ${f}.`
  + (pf ? (pt ? ` From ${pf} until before ${pt} it was ${NWE[pn] ?? pn} or more.` : ` On ${pf} alone it was ${NWE[pn] ?? pn} or more.`) : '')
  + (af ? ` The price just before 3 PM is used from ${af}; ${ap ? 'through ' + ap : 'before that'}, it bought at that day's closing price.` : '')
  + (kf ? ` Picking at 2 PM starts ${kf}; ${kp ? 'through ' + kp : 'before that'}, it picked at 1 PM.` : '') + ' Before that, it bought every company the stratagems picked after the market closed, also at that day\'s closing price.'; // 주문 1205-0808
const RULES = [
  // 업데이트 단추 「다 됐어요 · 오전 10시 32분.」(주문 1214-1007 · su-update-core.js doneSay) — 뒤에 「새로 열면 새 값이 보여요.」가 붙을 수 있음
  [/^다 됐어요 · (오전|오후) (\d{1,2})시(?: (\d{1,2})분)?\.( 새로 열면 새 값이 보여요\.)?$/, (m, ap, h, mm, fresh) => `Done · ${tmEn(ap, h, mm ? mm.padStart(2, '0') : '')}` + (fresh ? ' Reopen to see the new values.' : '')],
  // 기록 창 물음 넷(주문 1206-2154)
  [new RegExp(`^${MD}부터 ${MD}까지 장날 (${N})일을 셌어요\\.$`), (m, a, b, n) => `Counted ${n} trading days from ${a} to ${b}.`],
  [new RegExp(`^${MD}보다 (${W}) (늘었어요|줄었어요)$`), (m, d, v, w) => (w === '늘었어요' ? '+' : '−') + v + ' vs ' + d],
  [new RegExp(`^${MD}과 같아요$`), (m, d) => `Same as ${d}`],
  [new RegExp(`^판 것 (${N})번에서$`), (m, n) => `From ${n} sold`], [new RegExp(`^들고 있는 것 (${N})번에서$`), (m, n) => `From ${n} held`],
  [new RegExp(`^(${N})번 팔았어요$`), (m, n) => `Sold ${n} times`], [new RegExp(`^(${N})번 들고 있어요$`), (m, n) => `Holding ${n}`],
  [new RegExp(`^${MD}에 산 것 (${N})번$`), (m, d, n) => `Bought ${n} on ${d}`], [new RegExp(`^${MD}에 판 것 (${N})번$`), (m, d, n) => `Sold ${n} on ${d}`],
  [/^([\d.]+)% 내리면$/, (m, x) => `If down ${x}%`],
  // 파는 줄 여섯(주문 1206-1715 · 기록 탭 #/l/c) — normNum 뒤(96.5원 줄 → 96.5% line · 돈 → ₩)
  [/^지금까지 가장 (많이 늘어난|덜 줄어든) 줄은 ([\d.]+% line)이에요\.$/, (m, w, l) => `So far, the ${l} has the ${w === '많이 늘어난' ? 'biggest gain' : 'smallest loss'}.`],
  [/^전날보다 (₩[\d,]+) (늘었어요|줄었어요)$/, (m, v, w) => (w === '늘었어요' ? '+' : '−') + v + ' vs the day before'],
  [new RegExp(`^판 것 (${N})번 · 들고 있는 것 (${N})번$`), (m, a, b) => `${a} sold · ${b} held`],
  [new RegExp(`^줄 밑이라 다음 장날 아침에 팔 것 (${N})번$`), (m, n) => `${n} to sell below the line next trading morning`],
  // 꾀가 사는 법(한 곳 su-buy-core.js buyRule · 주문 1202-2048 「어 맞춰」) — 돈 셈 「사요」 칸 · 꾀 탭 셈 풀이 · 꾀 쪽 첫 글 · 돈 셈 머리 네 곳이 같은 글 · 날 · 꾀 수는 자료 법(buy5)대로
  [new RegExp(`^${BUY_KO}$`), (m, ...g) => buyEn(...g)],
  // 미리 찾은 예비 후보(주문 1207-0851 — 살 차례 맨 아래 · 화면에만) · 사는 날 단추 · 줄 글
  [new RegExp(`^예비 후보로 사지는 않아요\\. 사는 날 오후 (\\d{1,2})(?:시|:00)에 꾀 (\\S+) 이상이 고른 회사를 사요\\.$`), (m, h, n) => `Candidates are not bought. On the buying day, it buys companies picked by ${NWE[n] ?? n} or more stratagems at ${h} PM.`],
  [new RegExp(`^${MD} 후보$`), (m, d) => `Candidates for ${d}`],
  [new RegExp(`^${MD} 사는 날의 예비 후보예요\\.$`), (m, d) => `Candidates for the buying day, ${d}.`],
  [new RegExp(`^${MD}에 저장했어요$`), (m, d) => `Saved on ${d}`], // 지금 방식(주문 1207-1347)
  [/^점수 = (.+)$/, (m, f) => { const e = f.replace(EQN_RE, x => EQN_EN[x]); return /[가-힣]/.test(e) ? null : 'Score = ' + e; }], // 꾀마다 점수 식(주문 1207-1347)
  [/^(새 방식|지금 방식) — 점수 = (.+)$/, (m, w, f) => { const e = f.replace(EQN_RE, x => EQN_EN[x]); return /[가-힣]/.test(e) ? null : (w === '새 방식' ? 'New: ' : 'Current: ') + 'Score = ' + e; }], // 새 방식 · 지금 방식 식(주문 1207-1347)
  [new RegExp(`^${MD}부터 ${MD}까지의 기록이에요\\.$`), (m, a, b) => `Records from ${a} to ${b}.`],
  [new RegExp(`^(${N})가지 가운데 (${N})가지는 셈을 바꿨어요\\. (${N})가지는 지금 셈이 더 나아 그대로예요\\.$`), (m, a, b, c) => `Of ${a}, ${b} formulas changed. ${c} stayed because the current formula did better.`],
  [new RegExp(`^오늘 두 방식이 함께 고른 회사는 (${N})곳이에요\\. 새 방식만 고른 곳은 (${N})곳, 지금 방식만 고른 곳은 (${N})곳이에요\\.$`), (m, a, b, c) => `Today both methods picked ${a} companies. Only the new method picked ${b}; only the current method picked ${c}.`],
  // 날마다 두 방식이 고른 회사(주문 1207-1847) — 꾀 탭 「꾀가 회사를 찾는 셈」 · normNum 뒤(「12월 8일(화)」 → 「Dec 8 (Tue)」 · 「2시 1분」 → 「2:01」)
  [new RegExp(`^${MD} \\(([A-Z][a-z]{2})\\) ${HM}$`), (m, d, w, ap, h, mm) => `${d} (${w}), ${tmEn(ap, h, mm)}`],
  [new RegExp(`^함께 고른 곳 (${N})곳 · 새 방식만 (${N})곳 · 지금 방식만 (${N})곳$`), (m, a, b, c) => `Both: ${a} · New only: ${b} · Current only: ${c}`],
  [new RegExp(`^꾀 (\\S+) 이상이 함께 고른 곳은 새 방식 (${N})곳, 지금 방식 (${N})곳이에요\\.$`), (m, n, a, b) => `Picked by ${NWE[n] ?? n} or more stratagems together: ${a} with the new method, ${b} with the current method.`],
  // 늘고 준 돈(주문 1207-2030) — normNum 뒤(「11만 4,000원」 → 「₩114,000」)
  [new RegExp(`^(새 방식으로 산 곳은|지금 방식이었다면) (${W}) (늘었어요|줄었어요)$`), (m, w, v, way) => (w === '새 방식으로 산 곳은' ? 'New method buys: ' : 'With the current method: ') + signed(v, way)],
  [/^(새 방식으로 산 곳은|지금 방식이었다면) (그대로예요|값이 아직 없어요)$/, (m, w, s) => (w === '새 방식으로 산 곳은' ? 'New method buys: ' : 'With the current method: ') + (s === '그대로예요' ? 'unchanged' : 'no price yet')],
  [/^₩100이 (₩[\d.,]+)이 됐어요$/, (m, v) => `₩100 became ${v}`],
  [new RegExp(`^${MD}부터 ${MD}까지 모두$`), (m, a, b) => `All from ${a} to ${b}`],
  [new RegExp(`^(새 방식만|지금 방식만|함께) 고른 회사 (${N})곳$`), (m, w, n) => (w === '새 방식만' ? 'New method only' : w === '지금 방식만' ? 'Current method only' : 'Both methods') + `: ${n}`],
  [new RegExp(`^이 가운데 (${N})곳을 샀어요\\.(?: 예비 후보 밖에서 산 곳은 (${N})곳이에요\\.)?$`), (m, n, o) => `${n} of these were bought.` + (o ? ` ${o} bought companies were not candidates.` : '')], // 사는 날에 실제로 산 곳(주문 1207-1241)
  [new RegExp(`^(?:(.+?)부터 )?날마다 셌어요\\. ${BUY_KO} 처음 넣은 ₩100이 가장 많이 늘어난 꾀가 1등이에요\\. 날마다 다시 줄을 세워요\\. 진짜 돈이 아니라 가짜 돈이에요\\.$`), (m, a, ...g) => `Counted every day${a ? ' since ' + a : ''}. ` + buyEn(...g) + ' The stratagem whose first ₩100 grew the most is #1. The ranking is redone every day. This is paper money, not real money.'],
  [new RegExp(`^(?:(.+?)부터 )?날마다 셌어요\\. ${BUY_KO} 진짜 돈이 아니에요\\.$`), (m, a, ...g) => `Counted every day${a ? ' since ' + a : ''}. ` + buyEn(...g) + ' Not real money.'],
  [new RegExp(`^(?:(.+?)부터 셌어요\\. )?${BUY_KO} 진짜 돈이 아니에요\\. 돈이 줄어든 꾀도 숨기지 않아요\\.$`), (m, a, ...g) => (a ? `Counted from ${a}. ` : '') + buyEn(...g) + ' Not real money. Stratagems that lost money are not hidden.'],
  [new RegExp(`^${MD} ([월화수목금토일])요일$`), (m, d, w) => `${WDAYL[w]}, ${d}`], // 「11월 29일 일요일」
  [new RegExp(`^${MD} 값$`), (m, d) => `${d} prices`], // 걸음 「11월 6일 값」
  [new RegExp(`^${MD} ([월화수목금토일])요일 ${HM}에 다시 열려요$`), (m, d, w, ap, h, mm) => `It opens again on ${WDAYL[w]}, ${d} at ${tmEn(ap, h, mm)}`], // 주문 1130-1450 머리 뗀 꼴
  [new RegExp(`^시장은 ${MD} ([월화수목금토일])요일 ${HM}에 다시 열려요$`), (m, d, w, ap, h, mm) => `The market opens again on ${WDAYL[w]}, ${d} at ${tmEn(ap, h, mm)}`],
  [new RegExp(`^오늘 ${HM}에 열려요$`), (m, ap, h, mm) => `It opens today at ${tmEn(ap, h, mm)}`],
  [new RegExp(`^${HM}에 닫혀요$`), (m, ap, h, mm) => `It closes at ${tmEn(ap, h, mm)}`],
  [new RegExp(`^화면의 값은 오늘 ${HM} 값이에요$`), (m, ap, h, mm) => `Prices on screen are from today, ${tmEn(ap, h, mm)}`],
  [new RegExp(`^화면의 값은 ${MD} 값이에요$`), (m, d) => `Prices on screen are from ${d}`],
  [/^「([^「」]+)」$/, (m, q) => (EX[q] != null ? '“' + EX[q] + '”' : NAMES_KO[q] != null ? '“' + NAMES_KO[q] + '”' : null)], // 손자 말씀 「…」
  [/^손자병법 (\d+)편 말을 쉽게 풀었어요$/, (m, n) => `Sun Tzu, chapter ${n}, in plain words`],
  [/^나머지 속담 (\d+)가지 더 보기$/, (m, n) => `Show ${n} more sayings`],
  [/^오늘의 꾀 · (\d+)번째 꾀$/, (m, n) => `Today's ploy · No. ${n}`],
  [/^다섯 화면 가운데 (\d+)번째$/, (m, n) => `Screen ${n} of 5`],
  [/^오늘 시장은 아직 세는 중이에요\. 그래서 (.+?)에 고른 꾀를 먼저 보여 드려요\.$/, (m, d) => `Today's market is still being counted. So first we show the ploy picked on ${d}.`],
  [new RegExp(`^예전에 지금처럼 ${LAND}이었을 때, 아무 회사나 고른 것보다 덜 잃은 꾀예요\\.$`), (m, l) => `Back when it was ${LANDS[l]}, like now, this ploy lost less than picking any company at random.`],
  [new RegExp(`^예전에 지금처럼 ${LAND}이었을 때, 돈을 가장 덜 잃은 꾀예요\\.$`), (m, l) => `Back when it was ${LANDS[l]}, like now, this ploy lost the least money.`],
  [new RegExp(`^예전에 지금처럼 ${LAND}이었던 날들에 잃은 때가 적은 꾀부터예요\\.$`), (m, l) => `On past days of ${LANDS[l]}, like now, the ploys that lost least often come first.`],
  [new RegExp(`^지금은 ${LAND}이에요\\.$`), (m, l) => `Now it is ${LANDS[l]}.`],
  [new RegExp(`^${LAND}$`), (m, l) => LANDC(l)], // 땅 이름 하나만
  [new RegExp(`^예전에도 ${LAND}인 날이 있었어요\\. 그때 아무 회사나 고른 것보다 덜 잃은 꾀예요\\.$`), (m, l) => `There were days of ${LANDS[l]} before, too. Back then, this ploy lost less than picking any company at random.`], // 쉬운 말 고침 안(E-issues)
  [new RegExp(`^어제는 ${LAND}이었어요\\. (오늘|지금)은 ${LAND}이에요\\.$`), (m, a, w, b) => `Yesterday it was ${LANDS[a]}. ${w === '오늘' ? 'Today' : 'Now'} it is ${LANDS[b]}.`], // 첫 쪽 오늘의 꾀 밑 어제와 오늘(sj-jkyd)
  [new RegExp(`^어제와 같은 ${LAND}이에요\\.$`), (m, l) => `It is ${LANDS[l]}, same as yesterday.`],
  // 그림 카드 · 지금 시장 값 둘(주문 1130-1243 — 사장님 13:23 「어 맞아」)
  [new RegExp(`^어제도 (오늘|지금)도 ${LAND}이에요\\.$`), (m, w, l) => `${w === '오늘' ? 'Today' : 'Now'} it is ${LANDS[l]} again, like yesterday.`],
  [new RegExp(`^어제 ${LAND} → (오늘|지금) ${LAND}$`), (m, a, w, b) => `Yesterday ${LANDS[a]} → ${w === '오늘' ? 'today' : 'now'} ${LANDS[b]}`],
  [new RegExp(`^그날 (${W}) (올랐어요|내렸어요)\\.$`), (m, w, way) => `That day it ${way === '올랐어요' ? 'rose' : 'fell'} ${w}.`],
  // 주문 1130-1450 — 시장 모습은 「한 달로 보면」 · 그날 하루 큰 회사 오르내림 한 줄 · 그림 카드 회사 그때 값
  [new RegExp(`^한 달로 보면 ${LAND}이에요\\.$`), (m, l) => `Over a month, it is ${LANDS[l]}.`],
  [new RegExp(`^한 달로 보면 어제도 오늘도 ${LAND}$`), (m, l) => `Over a month: ${LANDS[l]}, yesterday and today`],
  [new RegExp(`^한 달로 보면 어제 (내리는|흔들리는|오르는|쏠린|잔잔한|그 시장) → 오늘 ${LAND}$`), (m, a, b) => `Over a month: yesterday ${LANDS[a]} → today ${LANDS[b]}`],
  [new RegExp(`^한 달로 보면 어제와 달리 ${LAND}$`), (m, l) => `Over a month: ${LANDS[l]}, unlike yesterday`],
  [new RegExp(`^${MD}에 (${W}) (올랐어요|내렸어요)\\.$`), (m, d, w, way) => `On ${d}, it ${way === '올랐어요' ? 'rose' : 'fell'} ${w}.`],
  [new RegExp(`^${MD}에 값이 그대로였어요\\.$`), (m, d) => `On ${d}, the price did not change.`],
  [new RegExp(`^한 달로 보면 어제와 같은 ${LAND}이에요\\.$`), (m, l) => `Over a month, it is ${LANDS[l]}, same as yesterday.`],
  [new RegExp(`^한 달로 보면 어제는 ${LAND}이었어요\\. (오늘|지금)은 ${LAND}이에요\\.$`), (m, a, w, b) => `Over a month, yesterday it was ${LANDS[a]}. ${w === '오늘' ? 'Today' : 'Now'} it is ${LANDS[b]}.`],
  [new RegExp(`^(오늘은|${MD}에는) 큰 회사 열에 (하나가|둘이|셋이|넷이|다섯이|여섯이|일곱이|여덟이|아홉이) 올랐어요\\.$`), (m, w, d, k) => `${w === '오늘은' ? 'Today' : 'On ' + d}, ${({하나가: 1, 둘이: 2, 셋이: 3, 넷이: 4, 다섯이: 5, 여섯이: 6, 일곱이: 7, 여덟이: 8, 아홉이: 9})[k]} in 10 big companies rose.`],
  [new RegExp(`^(오늘은|${MD}에는) 큰 회사가 거의 다 올랐어요\\.$`), (m, w, d) => `${w === '오늘은' ? 'Today' : 'On ' + d}, almost all big companies rose.`],
  [new RegExp(`^(오늘은|${MD}에는) 큰 회사 열에 하나도 안 올랐어요\\.$`), (m, w, d) => `${w === '오늘은' ? 'Today' : 'On ' + d}, not even 1 in 10 big companies rose.`],
  [new RegExp(`^(오늘은|${MD}에는) 큰 회사 값이 거의 그대로(?:예요|였어요)\\.$`), (m, w, d) => `${w === '오늘은' ? 'Today' : 'On ' + d}, big company prices barely moved.`],
  [new RegExp(`^오늘 (${W}) (올랐어요|내렸어요)\\.$`), (m, w, way) => `Today it ${way === '올랐어요' ? 'rose' : 'fell'} ${w}.`],
  [new RegExp(`^${HM} 값$`), (m, ap, h, mm) => `${tmEn(ap, h, mm)} price`],
  [new RegExp(`^오늘 ${HM} 값$`), (m, ap, h, mm) => `Today, ${tmEn(ap, h, mm)} price`],
  [new RegExp(`^${MD} ${HM} 값$`), (m, d, ap, h, mm) => `${d}, ${tmEn(ap, h, mm)} price`],
  [new RegExp(`^${MD} 값$`), (m, d) => `${d} price`],
  [/^([\d,]+\.\d+) (올랐어요|내렸어요)$/, (m, v, way) => `${way === '올랐어요' ? 'Up' : 'Down'} ${v}`],
  [/^어제보다 ([\d,]+\.\d+) (올랐어요|내렸어요)\.$/, (m, v, way) => `${way === '올랐어요' ? 'Up' : 'Down'} ${v} from yesterday.`],
  [/^(코스피|코스닥) ([\d,]+\.\d+)\. (.+)$/, (m, ix, v, rest) => `${ix === '코스피' ? 'KOSPI' : 'KOSDAQ'} ${v}. ${enText(rest)}`],
  [/^코스피 ([+-]?[\d,.]+) · 코스닥 ([+-]?[\d,.]+)$/, (m, a, b) => `KOSPI ${a} · KOSDAQ ${b}`], // 지금 시장 한 줄 지수(sj-mktix)
  [/^(.+?)부터 (.+?)까지 가짜 돈 ₩100을 넣어 봤어요\. 가장 낮을 때는$/, (m, a, b) => `From ${a} to ${b}, we put in ₩100 of paper money. Its lowest was`],
  [/^(.+?)부터 (.+?)까지 가짜 돈 ₩100으로 셌어요\. ₩100이 가장 덜 내려간 꾀부터 놓았어요\. 잃지 않는 것이 먼저예요\.$/, (m, a, b) => `Counted with ₩100 of paper money from ${a} to ${b}. Ploys whose ₩100 fell the least come first. Not losing comes first.`],
  [/^잃은 날 (\d+)번 중 (\d+)번$/, (m, a, b) => `Lost on ${b} of ${a} days`],
  [/^잃은 날 (\d+)번 중 (\d+)번 — 열 칸에 (\d+)칸$/, (m, a, b, k) => `Lost on ${b} of ${a} days — ${k} of ten boxes`],
  [/^처음 ₩100에서 가장 낮을 때 (₩[\d.,]+) · 지금 (₩[\d.,]+)$/, (m, a, b) => `Started at ₩100 · lowest ${a} · now ${b}`],
  [/^「(.+?)」 꾀가 고른 회사 가운데 첫째예요\. 사고팔기를 권하지 않아요\.$/, (m, k) => `The first of the companies the “${nameEn(k)}” ploy picked. We never tell you to buy or sell.`],
  [new RegExp(`^앞날을 맞히지 않아요\\. 코스피와 코스닥 회사 (${N})곳의 지난 기록만 보여 줘요\\.$`), (m, n) => `We never predict the future. We only show past records of ${n} KOSPI and KOSDAQ companies.`],
  [/^이 휴대폰에서 사기 전에 멈춘 날 (\d+)번이에요\. 이어진 날은 세지 않아요\.$/, (m, n) => `On this phone, you paused before buying on ${plural(n, 'day', 'days')}. Days in a row are not counted.`],
  [/^「(.+)」 — 찾는 회사가 없어요\. 이름을 조금 다르게 써 보세요\.$/, (m, q) => `“${q}” — no company found. Try writing the name a little differently.`],
  [/^(.+?) — 사기 전에 멈추고 물어보기$/, (m, co) => `${EX[co] ?? co} — pause and ask before buying`],
  [/^(.+?) 자세히 보기$/, (m, co) => `See details: ${EX[co] ?? nameEn(co)}`],
  // 꾀 탭(#/k · 주문 1129-1955) — 차례 · 기록 한 줄 · 그림 이름
  [/^(\d+)등$/, (m, n) => `#${n}`],
  [/^(\d+)번째 꾀$/, (m, n) => `Ploy No. ${n}`],
  // 꾀 탭 한눈(주문 1130-1243 · C04) — 띠 「늘어난 꾀 31 · 줄어든 꾀 5 ›」 · 막대 이름표 · 카드 이름표(앞 장날보다 · 지난 ○일 차례 · 날마다 오르내린 칸)
  [/^늘어난 꾀 (\d+)$/, (m, n) => `${plural(n, 'ploy', 'ploys')} grew`],
  [/^줄어든 꾀 (\d+)( ›)?$/, (m, n, a) => `${plural(n, 'ploy', 'ploys')} shrank${a ?? ''}`],
  [/^서른여섯 꾀 가운데 늘어난 꾀 (\d+)$/, (m, n) => `Of the 36 ploys, ${n} grew`],
  [/^앞 장날보다 (\d+)칸 (올랐어요|내렸어요)$/, (m, n, w) => `${plural(n, 'place', 'places')} ${w === '올랐어요' ? 'up' : 'down'} vs. the previous trading day`],
  [/^지난 (\d+)일 차례$/, (m, n) => `Rank over the last ${plural(n, 'day', 'days')}`],
  [new RegExp(`^${MD} (\\d+)칸 (오름|내림)$`), (m, d, n, w) => `${d} ${w === '오름' ? 'up' : 'down'} ${n}`],
  [new RegExp(`^${MD} 그대로$`), (m, d) => `${d} unchanged`],
  [/^(\d+)일$/, (m, n) => plural(n, 'day', 'days')],
  [/^열 번 가운데 (한|두|세|네|다섯|여섯|일곱|여덟|아홉|열) 번 잃었어요\.$/, (m, k) => `Lost ${({한: 'once', 두: 'twice', 세: 'three times', 네: 'four times', 다섯: 'five times', 여섯: 'six times', 일곱: 'seven times', 여덟: 'eight times', 아홉: 'nine times', 열: 'ten times'})[k]} out of ten.`], // 줄 세우는 단추 「덜 잃은 차례」 카드 셋째 줄(su-sonja.js lose10)
  [/^회사 (\d+)곳$/, (m, n) => plural(n, 'company', 'companies')], // 「오늘 고른 꾀」 카드 셋째 줄
  [/^처음 넣은 ₩100이 지금 (₩[\d.,]+)이에요\.$/, (m, w) => `The first ₩100 is now ${w}.`],
  [/^처음 넣은 ₩100이 지금 (₩[\d.,]+)$/, (m, w) => `first ₩100 now ${w}`], // 차례 줄 이름표(aria-label) 끝 조각
  [/^그 가운데 점수가 높은 (\d+)곳을 골랐어요\.$/, (m, n) => `Of those, the ${n} with the highest scores were picked.`],
  [/^통과한 (\d+)곳을 모두 골랐어요\.$/, (m, n) => `All ${n} that passed were picked.`],
  [new RegExp(`^큰 회사 (${N})곳을 세 번 걸렀어요\\.$`), (m, n) => `${n} big companies were filtered three times.`],
  [/^꾀가 고른 회사들을 하는 일끼리 묶었어요\. 회사가 많이 나온 분야부터 (\d+)개를 놓았어요\.$/, (m, n) => `Companies the ploys picked are grouped by business. The ${n} sectors with the most companies come first.`],
  [/^나온 회사 (\d+)곳 · 꾀가 고른 횟수 (\d+)번$/, (m, a, b) => `${plural(a, 'company', 'companies')} · picked ${plural(b, 'time', 'times')} by ploys`],
  [/^오른 회사 (\d+)곳 · 내린 회사 (\d+)곳$/, (m, a, b) => `${a} up · ${b} down`],
  [/^이 분야 회사 (\d+)곳 보기$/, (m, n) => `See ${plural(n, 'company', 'companies')} in this sector`],
  [/^돈 셈에서 ₩100이 (₩[\d.,]+)이 됐어요$/, (m, w) => `In the settlement, ₩100 became ${w}`],
  [/^한 달 동안 이 분야 회사들은 보통 ₩100이 (₩[\d.,]+)이 됐어요\.$/, (m, w) => `Over a month, ₩100 in this sector's companies typically became ${w}.`],
  [/^한 달 전 (₩[\d.,]+)$/, (m, w) => `a month ago ${w}`],
  [/^(.+?) 마지막 값으로 골랐어요\. 한 회사가 여러 꾀에 함께 들 수 있어요\.$/, (m, d) => `Picked with the ${d} closing prices. One company can be in several ploys.`],
  [/^(.+?) 마지막 값까지 센 지난 기록이에요\. 앞날을 맞히지 않고, 사고팔기를 권하지 않아요\.$/, (m, d) => `Past records counted up to the ${d} close. It does not predict the future or recommend buying or selling.`],
  [/^(.+?) 값으로 봤어요\. 오늘 시장 모습은 아직 세지 못했어요\. 그래서 꾀를 원래 차례대로 놓았어요\.$/, (m, d) => `Based on ${d} prices. Today's market has not been counted yet, so the ploys are in their original order.`],
  // 형세 · 지금 시장 · 어제와 오늘(꾀 탭 · 주문 1129-1955)
  [new RegExp(`^한국 시간 ${MD} ${HM}$`), (m, d, ap, h, mm) => `${d}, ${tmEn(ap, h, mm)} (Korea time)`],
  [new RegExp(`^${MD} ${HM} 값$`), (m, d, ap, h, mm) => `${d}, ${tmEn(ap, h, mm)} prices`],
  [new RegExp(`^${MD} 마지막 값이에요\\.$`), (m, d) => `${d} closing price.`],
  [/^그래서 (오늘|지금)도 「(.+?)」 꾀로 살펴봐요\.$/, (m, w, k) => `So ${w === '오늘' ? 'today' : 'now'} we again look with the “${nameEn(k)}” ploy.`],
  [/^어제는 「(.+?)」 꾀로 살펴봤어요\. (오늘|지금)은 「(.+?)」 꾀로 살펴봐요\.$/, (m, a, w, b) => `Yesterday we looked with the “${nameEn(a)}” ploy. ${w === '오늘' ? 'Today' : 'Now'} we look with the “${nameEn(b)}” ploy.`],
  [/^(.+?) 아래 꾀는 예전에 이런 시장에서 돈을 덜 잃은 것부터 놓았어요\.$/, (m, a) => (EX[a] != null ? `${EX[a]} The ploys below are ordered by how little money they lost in markets like this before.` : null)],
  [new RegExp(`^큰 회사 (${N})곳 가운데 (${N})곳이 한 달 전보다 올랐어요\\.$`), (m, a, b) => `Of ${a} big companies, ${b} rose from a month ago.`],
  [/^회사들을 한 달 동안 오른 만큼 줄 세웠어요\. 한가운데 회사는 ₩100이 (₩[\d.,]+)이 됐어요\.$/, (m, w) => `Companies were lined up by how much they rose over a month. For the one in the middle, ₩100 became ${w}.`],
  [new RegExp(`^시장이 열린 지난 (${N})일 가운데 (${N})일이 ${LAND}이었어요\\. 그림 오른쪽 끝 돌이 오늘이에요\\.$`), (m, a, b, l) => `Of the last ${a} market days, ${b} were days of ${LANDS[l]}. The stone at the right end of the picture is today.`],
  [/^「([^「」]+)」 손자병법 (\d+)편 말을 쉽게 풀었어요$/, (m, q, n) => (EX[q] != null ? `“${EX[q]}” Sun Tzu, chapter ${n}, in plain words` : null)],
  [/^(.+?) 그림$/, (m, k) => (NAMES_KO[k] != null ? `Picture of ${NAMES_KO[k]}` : null)],
  [new RegExp(`^산 날 (.+?) · 산 값 (${W})$`), (m, d, w) => `Bought ${d} · at ${w}`],
  [new RegExp(`^판 날 (.+?) · 판 값 (${W})$`), (m, d, w) => `Sold ${d} · at ${w}`],
  [new RegExp(`^(.+?) 종가 (${W})$`), (m, d, w) => `${d} close ${w}`],
  [new RegExp(`^(.+?) 마지막 값 (${W})$`), (m, d, w) => `${d} close ${w}`], // 쉬운 말(주문 1129-1340) 「11월 27일 마지막 값 13만 1,400원」
  [new RegExp(`^(.+?) 마지막 값 · 한 주 (${W})$`), (m, d, w) => `${d} close · ${w} per share`],
  [new RegExp(`^(.+?) 마지막 값까지$`), (m, d) => `Up to the ${d} close`],
  [new RegExp(`^한 주 (${W})$`), (m, w) => `${w} per share`],
  [new RegExp(`^산 돈 (${W})$`), (m, w) => `Cost ${w}`],
  [new RegExp(`^지금 값 (${W})$`), (m, w) => `Current value ${w}`],
  [new RegExp(`^판 돈 (${W})$`), (m, w) => `Sale proceeds ${w}`],
  [new RegExp(`^(${W}) (늘었어요|줄었어요)$`), (m, w, way) => signed(w, way)],
  [new RegExp(`^(${P}) 올랐어요$`), (m, p) => `Up ${p}`],
  [new RegExp(`^(${P}) 내렸어요$`), (m, p) => `Down ${p}`],
  [/^그대로예요$/, () => 'Unchanged'],
  [new RegExp(`^(${N})번 샀어요$`), (m, n) => `Bought ${n} times`],
  [new RegExp(`^산 비중 (${P})$`), (m, p) => `Share of cost ${p}`],
  [new RegExp(`^지금 값 비중 (${P})$`), (m, p) => `Share of value ${p}`],
  [new RegExp(`^가장 많이 고른 업종은 (.+?)(?:이에요|예요) · (${N})번 가운데 (${N})번$`), (m, s, a, b) => `Most picked sector: ${secEn(s)} · ${b} of ${a}`],
  [new RegExp(`^두 번째는 (.+?)(?:이에요|예요) · (${N})번$`), (m, s, a) => `Second: ${secEn(s)} · ${a}`],
  [/^업종을 모르는 회사만 샀어요$/, () => 'Only companies with an unknown sector'],
  [new RegExp(`^(.+?) 값 꺾은선 — (.+?) (${W})부터 (.+?) (${W})까지 · 점선은 산 값 (${W})$`), (m, co, d0, w0, d1, w1, b) => `${co} closing prices — ${d0} ${w0} to ${d1} ${w1} · dashed line = buy price ${b}`],
  [new RegExp(`^(.+?) 날마다 번 몫 — (.+?)부터 (.+?)까지(?: · 끝 (${P}))?(?: · 산 적 없음)?$`), (m, k, a, b, p) => `${nameEn(k)} daily return — ${a} to ${b}${p ? ' · last ' + p : ''}`],
  [new RegExp(`^들인 돈 (${W}) · 그날 값 (${W})$`), (m, a, b) => `Invested ${a} · value that day ${b}`],
  [new RegExp(`^산 것 (${N})번 · 판 것 (${N})번 · 들고 있는 것 (${N})번\\((${N})곳\\)$`), (m, a, b, c, d) => `Bought ${a} · sold ${b} · held ${c} (${d} companies)`],
  [new RegExp(`^들고 있는 날 (${N})일 · 정한 날\\((${N})일째\\)까지 (${N})일$`), (m, a, n, b) => `Held ${a} days · ${b} days to the set day (day ${n})`],
  [new RegExp(`^들고 있은 날 (${N})일 · 정한 날\\((${N})일째\\)에 팔았어요$`), (m, a, n) => `Held ${a} days · sold on the set day (day ${n})`],
  [new RegExp(`^들고 있은 날 (${N})일 · 88% line 밑으로 내려 팔았어요$`), (m, a) => `Held ${a} days · sold below the 88% line`],
  [new RegExp(`^들고 있은 날 (${N})일 · 가장 높았던 값에서 내려와 팔았어요$`), (m, a) => `Held ${a} days · sold after falling from the high`], // 새 파는 법 ②(주문 1207-2144)
  [new RegExp(`^앞 장날보다 (${W}) (늘었어요|줄었어요)$`), (m, w, way) => `${signed(w, way)} vs. the previous trading day`],
  [new RegExp(`^들인 돈보다 (${W}) (늘었어요|줄었어요)$`), (m, w, way) => `${signed(w, way)} vs. money invested`],
  [new RegExp(`^(모두|이 안에) (${N})번 · 산 돈 (${W}) → (판 돈과 지금 값|판 돈|지금) (${W})$`), (m, w, n, a, k, b) => `${w === '모두' ? 'All' : 'Inside'}: ${n} trades · cost ${a} → ${k === '지금' ? 'now' : k === '판 돈' ? 'proceeds' : 'proceeds and current value'} ${b}`],
  [new RegExp(`^(${N})번 · 산 돈 (${W}) → 판 돈 (${W})$`), (m, n, a, b) => `${n} trades · cost ${a} → proceeds ${b}`],
  [new RegExp(`^(${N})번 · 산 돈 (${W}) → 지금 (${W})$`), (m, n, a, b) => `${n} trades · cost ${a} → now ${b}`],
  [new RegExp(`^산 돈 (${W}) → 지금 (${W})$`), (m, a, b) => `Cost ${a} → now ${b}`],
  [new RegExp(`^산 돈 (${W}) → 판 돈 (${W})$`), (m, a, b) => `Cost ${a} → proceeds ${b}`],
  [new RegExp(`^(${N})번 · (${N})곳$`), (m, a, b) => `${a} trades · ${b} companies`],
  [new RegExp(`^(${N})번 · (${N})번 · (${N})번$`), (m, a, b, c) => `${a} · ${b} · ${c}`],
  [new RegExp(`^(${N})번 · (${N})번$`), (m, a, b) => `${a} · ${b}`],
  [new RegExp(`^(${N})번$`), (m, a) => `${a} trades`],
  [new RegExp(`^(${N})곳$`), (m, a) => `${a} companies`],
  [new RegExp(`^평균 ([\\d.]+)일$`), (m, a) => `Average ${a} days`],
  [new RegExp(`^보통 ([\\d.]+)일$`), (m, a) => `Typically ${a} days`], // 쉬운 말 「보통 2.1일」
  [new RegExp(`^(${N})개 더 보기 · 남은 (${N})개$`), (m, a, b) => `Show ${a} more · ${b} left`],
  [new RegExp(`^남은 (${N})날 더 보기$`), (m, a) => `Show ${a} more days`],
  [new RegExp(`^나머지 (${N})개 더 보기$`), (m, a) => `Show ${a} more`],
  [new RegExp(`^나머지 꾀 (${N})가지 더 보기$`), (m, a) => `Show ${a} more stratagems`],
  [new RegExp(`^나머지 (${N})곳 더 보기$`), (m, a) => `Show ${a} more companies`],
  [new RegExp(`^나머지 (${N})줄 더 보기$`), (m, a) => `Show ${a} more rows`],
  [new RegExp(`^나머지 격언 (${N})가지 더 보기$`), (m, a) => `Show ${a} more sayings`],
  [new RegExp(`^(${N})등부터 (${N})등까지 더 보기$`), (m, a, b) => `Show #${a} to #${b}`],
  [new RegExp(`^(${N})번째부터 (${N})번째까지 더 보기$`), (m, a, b) => `Show rows ${a} to ${b}`],
  [/^다시 접기$/, () => 'Show less'],
  [/^([\d.,]+)억$/, (m, a) => '₩' + (num(a) / 10).toFixed(2) + 'B'],
  [/^([\d,]+)만$/, (m, a) => '₩' + (num(a) * 1e4).toLocaleString('en-US')],
  [new RegExp(`^그림 서른여섯 개 모두 눈금이 같아요\\. 맨 위가 (${P}), 점선이 0, 맨 아래가 (${P})예요\\.$`), (m, a, b) => `All 36 charts share one scale: top ${a}, dashed line 0, bottom ${b}.`],
  [new RegExp(`^날마다 이 꾀의 산 돈이 몇 프로 늘거나 줄었는지 이은 꺾은선이에요\\. 맨 위가 (${P}), 점선이 0, 맨 아래가 (${P})예요\\.$`), (m, a, b) => `Each day, how many % this stratagem's money rose or fell. Top ${a}, dashed line 0, bottom ${b}.`],
  [new RegExp(`^장이 열린 날마다, 그날 종가로 센 값이에요\\. 새 날이 위예요\\. 기록이 (${N})일뿐이라, 오르고 내림이 우연일 수 있어요\\.$`), (m, n) => `Counted at each trading day's close. Newest first. Only ${n} days of records, so ups and downs may be chance.`],
  [new RegExp(`^(${N})번째 · (.+)$`), (m, a, t) => `Tab ${a} · ${EX[t] ?? t}`],
  [new RegExp(`^수익률 (${P}) · (${W}) (늘었어요|줄었어요)$`), (m, p, w, way) => `Return ${p} · ${signed(w, way)}`],
  [new RegExp(`^(.+?) 수익률$`), (m, d) => `Return on ${d}`],
  // 쉬운 말 기록 쪽(주문 1129-1340 · en-records) — 옛 틀은 그대로 두고 새 꼴을 더함
  [new RegExp(`^날마다 이 꾀의 산 돈이 몇 프로 늘거나 줄었는지 이은 꺾은선이에요\\. 맨 위가 (${P})예요\\. 점선이 0이에요\\. 맨 아래가 (${P})예요\\.$`), (m, a, b) => `Each day, how many % this stratagem's money rose or fell. Top ${a}, dashed line 0, bottom ${b}.`],
  [new RegExp(`^산 돈보다 (${P}) · (.+)$`), (m, p, rest) => `${p} vs. cost · ${enText(rest)}`],
  [/^([^가-힣]+)에는$/, (m, d) => `On ${d}`],
  [new RegExp(`^(${N})번째 꾀 (.+)$`), (m, a, k) => `Stratagem ${a} · ${nameEn(k)}`],
  [new RegExp(`^(${N})번째$`), (m, a) => `No. ${a}`],
  [new RegExp(`^오른 날 (${N})번$`), (m, a) => `${a} up days`],
  [new RegExp(`^꾀 (${N})가지 모두$`), (m, a) => `All ${a} stratagems`],
  [new RegExp(`^꾀 (${N})가지$`), (m, a) => `${a} stratagem${a === '1' ? '' : 's'}`],
  [new RegExp(`^(차이가 없던 꾀|빨리 끝난 꾀|더 오래 버틴 꾀|아직 가를 수 없는 꾀|셀 수 없는 꾀) (${N})가지$`), (m, g, a) => ({'차이가 없던 꾀': 'No clear difference', '빨리 끝난 꾀': 'Ended sooner', '더 오래 버틴 꾀': 'Lasted longer', '아직 가를 수 없는 꾀': 'Not yet decidable', '셀 수 없는 꾀': 'Could not be counted'})[g] + ` · ${a} stratagems`],
  [new RegExp(`^꾀 (${N})가지 가운데 (${N})가지는 이 잣대와 뚜렷한 차이가 없었어요\\.$`), (m, a, b) => `${b} of ${a} stratagems showed no clear difference from this yardstick.`],
  [new RegExp(`^뚜렷하게 더 오래 버틴 꾀는 (${N})가지예요\\.$`), (m, a) => `Stratagems that clearly lasted longer: ${a}.`],
  [new RegExp(`^뚜렷하게 빨리 끝난 꾀는 (${N})가지예요\\.$`), (m, a) => `Stratagems that clearly ended sooner: ${a}.`],
  [/^(이틀째|닷새째|열흘째|스무 날째), 열 번에 몇 번이 산 값 위\?$/, (m, w) => `Day ${({이틀째: 2, 닷새째: 5, 열흘째: 10, '스무 날째': 20})[w]}: out of ten, how many above the buy price?`],
  [new RegExp(`^내리는 시장인 날만 셌어요\\. (.+?)부터 (.+?)까지 (${N})날이에요\\.$`), (m, a, b, n) => `Only falling-market days were counted: ${a} to ${b}, ${n} days.`],
  [new RegExp(`^아무렇게나 고르기를 (${N})번 해서 견줬어요\\. 붙어 있는 날을 빼고 한 번 더 견줬어요\\. 두 번 다 같은 쪽일 때만 뚜렷하다고 적었어요\\.$`), (m, n) => `Compared against ${n} random picks. Compared once more leaving out back-to-back days. Marked as clear only when both came out the same way.`],
  [new RegExp(`^꾀 (${N})가지를 한꺼번에 견줬어요\\. 그러면 우연으로도 ([\\d.]+)가지쯤은 한쪽으로 나와요\\.$`), (m, a, b) => `${a} stratagems were compared at once. By chance alone, about ${b} would lean one way.`],
  // 주문 1130-1128 — 거래량 꾀 다섯도 셌을 때(셀 수 없는 꾀 0가지)는 둘째 문장이 없음 · 사고판 주식 수를 받은 첫날
  [new RegExp(`^오른 날이 (${N})번이 안 되는 꾀가 (${N})가지예요\\. 이 꾀는 아직 가르지 않았어요\\.$`), (m, a, b) => `${b} stratagem${b === '1' ? ' has' : 's have'} fewer than ${a} up days, so ${b === '1' ? 'it is' : 'they are'} not judged yet.`],
  [/^사고판 주식 수는 (.+?)부터 받은 기록으로 셌어요\.$/, (m, d) => `Trading volume was counted from records starting ${d}.`],
  [new RegExp(`^오른 날이 (${N})번이 안 되는 꾀가 (${N})가지예요\\. 이 꾀는 아직 가르지 않았어요\\. 사고판 주식 수 기록이 없는 꾀가 (${N})가지예요\\. 이 꾀는 셀 수 없었어요\\.$`), (m, a, b, c) => `${b} stratagem${b === '1' ? ' has' : 's have'} fewer than ${a} up days, so ${b === '1' ? 'it is' : 'they are'} not judged yet. ${c} stratagem${c === '1' ? ' has' : 's have'} no trading-volume record, so ${c === '1' ? 'it' : 'they'} could not be counted.`],
  [new RegExp(`^(${N})일째에 팔아요$`), (m, n) => `Sold on day ${n}`],
  [new RegExp(`^(${N})일째인 (.+?), 마지막 값이 (${W})이었어요\\. 88% line인 (${W})보다 낮아서 바로 팔았어요\\.$`), (m, n, d, w, c) => `On day ${n}, ${d}, the closing price was ${w}. That was below the 88% line of ${c}, so it was sold right away.`],
  [new RegExp(`^이 꾀는 (${N})일째에 팔아요\\. (${N})일째인 (.+?), 마지막 값 (${W})에 팔았어요\\.$`), (m, a, b, d, w) => `This stratagem sells on day ${a}. On day ${b}, ${d}, it was sold at the closing price of ${w}.`],
  [new RegExp(`^(.+?), 「(.+?)」 꾀가 (.+?)[을를] 골랐어요\\. 그날 마지막 값 (${W})에 (${N})주 샀어요\\.$`), (m, d, k, co, w, q) => `On ${d}, the "${nameEn(k)}" stratagem picked ${EX[co] ?? nameEn(co)}. It bought ${q} shares at that day's closing price of ${w}.`],
  // 사고판 때(주문 1204-0557 · 12월 4일부터 오후 3시 바로 전에 사고 · 아침 9시 시초가에 팖) — 실제 보기 · 날마다 카드 · 살 차례 · 팔 차례 · 기록 쪽 알림
  [new RegExp(`^(.+?), 「(.+?)」 꾀가 (.+?)[을를] 골랐어요\\. 오후 3:00 바로 전 값 (${W})에 (${N})주 샀어요\\.$`), (m, d, k, co, w, q) => `On ${d}, the "${nameEn(k)}" stratagem picked ${EX[co] ?? nameEn(co)}. It bought ${q} shares at ${w}, the price just before 3 PM.`],
  [new RegExp(`^(.+?), 마지막 값이 (${W})이었어요\\. 88% line인 (${W})보다 낮았어요\\. 그래서 (${N})일째인 (.+?) 아침 9:00 시초가 (${W})에 팔았어요\\.$`), (m, d0, w0, c, n, d, w) => `On ${d0}, the closing price was ${w0}, below the 88% line of ${c}. So on day ${n}, ${d}, it was sold at the 9 AM opening price of ${w}.`],
  [new RegExp(`^이 꾀는 (${N})일째에 팔아요\\. (${N})일째인 (.+?), 아침 9:00 시초가 (${W})에 팔았어요\\.$`), (m, a, b, d, w) => `This stratagem sells on day ${a}. On day ${b}, ${d}, it was sold at the 9 AM opening price of ${w}.`],
  [new RegExp(`^((?:(?:오후 3:00 바로 전|아침 9:00 시초가|그날 마지막 값)에 ${N}번(?:, )?)+) (샀어요|팔았어요)$`), (m, xs, v) => (v === '샀어요' ? 'Bought ' : 'Sold ') + xs.split(', ').map(x => { const [, w, n] = /^(.+)에 (\d[\d,]*)번$/.exec(x) ?? []; return n + ' ' + (w === '오후 3:00 바로 전' ? 'just before 3 PM' : w === '아침 9:00 시초가' ? 'at the 9 AM opening price' : "at that day's close"); }).join(', ')],
  [new RegExp(`^산 것 (${N})번 · 들고 있는 것 (${N})번 · 판 것 (${N})번\\. 모두 (${N})주씩 샀다고 친 가짜 돈이에요\\. (.+?)부터는 오후 3:00 바로 전에 사고, 아침 9:00 시초가에 팔아요\\.$`), (m, a, b, c, q, d) => `Bought ${a} · held ${b} · sold ${c}. All paper money: ${q} shares each. From ${d}, it buys just before 3 PM and sells at the 9 AM opening price.`],
  [new RegExp(`^오르면 빨강 ▲, 내리면 파랑 ▼이에요\\. 모두 (${N})주씩 샀다고 쳤어요\\. (.+?)부터는 오후 3:00 바로 전에 사고, 아침 9:00 시초가에 팔아요\\. 진짜 돈이 아니에요\\.$`), (m, q, d) => `Red ▲ is up, blue ▼ is down. All as if ${q} shares were bought. From ${d}, it buys just before 3 PM and sells at the 9 AM opening price. Not real money.`],
  [new RegExp(`^(?:(.+?)에 )?가짜 돈으로 들고 있는 것은 (${N})개예요\\. 그 가운데 (${N})개는 다음 장날이 파는 날이에요\\. 그날 아침 9:00 시초가로 팔아요\\.$`), (m, d, a, b) => (d ? `On ${d}, the` : 'The') + ` paper money holds ${a}. Of these, ${b} reach their selling day on the next trading day. They are sold at that day's 9 AM opening price.`],
  [new RegExp(`^다음 장날 아침 9:00 시초가에 마저 파는 것 (${N})개$`), (m, n) => `${n} more to sell at the next trading day's 9 AM opening price`],
  [new RegExp(`^(?:(.+?) )?오후 (\\d{1,2}:\\d{2}) 값으로 고른 회사예요\\. 꾀 (\\S+) 이상이 함께 고른 회사만 적었어요\\. 그날 (마지막 값|오후 3:00 바로 전 값)으로 사요\\. 고른 꾀마다 (${N})주씩 사요\\.$`), (m, d, t, k, pk, q) => (d ? `On ${d}, c` : 'C') + `ompanies picked with the ${t} p.m. prices. Only companies picked by ${NWE[k] ?? k} or more stratagems together are listed. They are bought at that day's ${pk === '마지막 값' ? 'close' : 'price just before 3 PM'}, ${q} shares per picking stratagem.`],
  [new RegExp(`^돈이 줄어든 꾀는 (${N})가지예요\\. 가장 많이 줄어든 꾀는 「(.+?)」로, (${W}) 줄었어요\\.$`), (m, a, k, w) => `${a} stratagems lost money. The one that lost the most is "${nameEn(k)}", down ${w}.`],
  [new RegExp(`^사고 팔기 셈이 사기만 셈보다 (${W}) 더 (적어요|많아요)\\.?$`), (m, w, way) => `The buy-and-sell count is ${w} ${way === '적어요' ? 'less' : 'more'} than the buy-only count.`],
  [new RegExp(`^정한 날에 판 것은 (${N})번이에요\\. 88% line에서 판 것은 (${N})번이에요\\. 판 돈으로 다시 사지 않아요\\. 아직 정한 날이 안 온 것도 있어요\\. 그것은 지금 값으로 셌어요\\.$`), (m, a, b) => `Sold on the set day: ${a}. Sold at the 88% line: ${b}. Sale money is not used to buy again. Some have not reached their set day yet; those are valued at the price now.`], // 「지금 값」 = 맨 위 띠(주문 1202-1241)
  [new RegExp(`^판 돈과 남은 것 (${W})$`), (m, w) => `Proceeds and remaining ${w}`],
  [/^([^가-힣]+)부터$/, (m, d) => `From ${d}`],
  [new RegExp(`^산 횟수 (${N})번$`), (m, n) => `${n} buys`],
  [new RegExp(`^고른 날 (${N})일$`), (m, n) => `${n} pick days`],
  [/^([^가-힣]+) 값까지$/, (m, d) => `Prices to ${d}`],
  [/^일곱 단 길 — 지금 (\d+)단$/, (m, n) => `Seven-step path — now step ${n}`],
  [/^(\d+)단 · (.+)$/, (m, n, rest) => `Step ${n} · ${enText(rest)}`],
  [/^([^가-힣]+) 산 것$/, (m, d) => `Bought ${d}`],
  [/^([^가-힣]+) 판 것$/, (m, d) => `Sold ${d}`],
  [new RegExp(`^(${W})\\((${N})주\\)$`), (m, w, n) => `${w} (${n} shares)`],
  [new RegExp(`^정한 날\\((${N})일째\\)에 팔았어요$`), (m, n) => `Sold on the set day (day ${n})`],
  [new RegExp(`^정한 날\\((${N})일째\\)까지 (${N})일$`), (m, n, a) => `${a} days to the set day (day ${n})`],
  [/^88% line 밑으로 내려 팔았어요$/, () => 'Sold below the 88% line'],
  [new RegExp(`^자료 ([^·]+)$`), (m, d) => `Data as of ${d}`], // 「자료 … · 받은 때 …」는 조각마다(아래 · 나누기)
  [new RegExp(`^받은 때 ([^·]+)$`), (m, t) => `Fetched ${t} (Korea time)`],
  [new RegExp(`^(.+?)부터 (.+?)까지 · 장날 (${N})일 · (.+?) (${P}) (올랐어요|내렸어요)$`), (m, a, b, n, d, p, way) => `${a} to ${b} · ${n} trading days · ${d} ${way === '올랐어요' ? 'up' : 'down'} ${p}`],
  [new RegExp(`^가로는 (.+?)부터 (.+?)까지 장날 (${N})일이에요\\.(.*)$`), (m, a, b, n, rest) => `Across: ${a} to ${b}, ${n} trading days.` + (rest.trim() ? ' Up is red, down is blue.' : '')],
  [new RegExp(`^모두 종가로 (${N})주씩 샀다고 친 가짜 돈이에요\\. 들고 있는 것은 가장 늦은 종가로 셌어요\\.$`), (m, n) => `All paper money: as if ${n} shares were bought at the closing price. Held stocks use the latest close.`],
  [new RegExp(`^날은 장이 열린 날로 셌어요\\. 모두 종가로 (${N})주씩 샀다고 친 가짜 돈이에요\\.$`), (m, n) => `Days are trading days. All paper money: as if ${n} shares were bought at the closing price.`],
  [new RegExp(`^(.+?) 종가로 셌어요 · 모두 가짜 돈이에요$`), (m, d) => `Counted at the ${d} close · all paper money`],
  [new RegExp(`^지금 값으로 모두 (${W}) (늘었어요|줄었어요)$`), (m, w, way) => `At current value, ${signed(w, way)} in total`],
  [new RegExp(`^판 것 모두 (${W}) (늘었어요|줄었어요)$`), (m, w, way) => `All sold: ${signed(w, way)} in total`],
  [/^지금 값으로 모두 그대로예요$/, () => 'At current value, unchanged in total'], [/^판 것 모두 그대로예요$/, () => 'All sold: unchanged in total'], // 들고 있는 것이 없을 때(주문 1209-1355 뒤 — 모두 팔아 0번)
  [new RegExp(`^오른 것 (${N})번 · 내린 것 (${N})번 · 그대로 (${N})번$`), (m, a, b, c) => `Up ${a} · down ${b} · unchanged ${c}`],
  [new RegExp(`^정한 날에 판 것 (${N})번 · 88% line 밑으로 판 것 (${N})번$`), (m, a, b) => `Sold on the set day ${a} · sold below the 88% line ${b}`],
  [new RegExp(`^산 것 (${N})번 · 들고 있는 것 (${N})번 · 판 것 (${N})번\\. 모두 종가로 (${N})주씩 샀다고 친 가짜 돈이에요\\.$`), (m, a, b, c, q) => `Bought ${a} · held ${b} · sold ${c}. All paper money: ${q} shares at the closing price.`],
  [new RegExp(`^산 돈이 가장 큰 꾀는 「(.+?)」예요\\. 모든 산 돈의 (${P})예요\\.$`), (m, k, p) => `The stratagem with the most cost is "${nameEn(k)}" — ${p} of all cost.`],
  [new RegExp(`^들고 있는 (${N})번을 그날 종가로$`), (m, n) => `${n} held, at that day's close`],
  [new RegExp(`^판 것 (${N})번$`), (m, n) => `Sold ${n}`],
  [new RegExp(`^산 것 (${N})번$`), (m, n) => `Bought ${n}`],
  [new RegExp(`^(${N})개월$`), (m, n) => `${n} mo`],
  [/^(\d{4})년$/, (m, y) => y], // 회사 쪽 해 이름 「2023년」(주문 1130-1243) — 「2023 yr」 아님
  [new RegExp(`^(${N})년$`), (m, n) => `${n} yr`],
  [new RegExp(`^(${N})억$`), (m, n) => `${n}00M`],
  [new RegExp(`^(${N})단 사고판 기록$`), (m, n) => `${n}-step trade record`],
  [new RegExp(`^(.+?) · 이 꾀가 사고판 회사 보기$`), (m, k) => `${nameEn(k)} · see the stocks this stratagem traded`],
  [new RegExp(`^(.+?) · 사고판 회사$`), (m, k) => `${nameEn(k)} · traded stocks`],
  [new RegExp(`^(.+?) 사고판 회사$`), (m, k) => `${nameEn(k)} traded stocks`],
  [new RegExp(`^(.+?) 사고판 회사 목록$`), (m, k) => `${nameEn(k)} traded stocks list`],
  // 팔 차례 꾀마다 「왜 팔아요?」(주문 1129-0724) — 날은 normNum 이 바꾼 뒤(11월 24일 → Nov 24)
  [new RegExp(`^(?:(.+?) 기준 )?가짜 돈으로 들고 있는 것은 (${N})개예요\\. 그 가운데 다음 장날이 정한 날인 것 (${N})개를 그날 종가로 팔아요\\.$`), (m, d, a, b) => (d ? `As of ${d}, the` : 'The') + ` paper money holds ${a}. Of these, ${b} reach their set day on the next trading day and are sold at that day's close.`],
  [new RegExp(`^다음 장날이 (${N})일째$`), (m, n) => `day ${n} on the next trading day`],
  [new RegExp(`^(.+?)에 사서, 다음 장날이 (${N})일째예요\\.$`), (m, d, n) => `Bought ${d}. The next trading day is day ${n}.`],
  [new RegExp(`^다음 장날이 (${N})일째예요\\.$`), (m, n) => `The next trading day is day ${n}.`],
  [new RegExp(`^이 꾀가 고른 회사는 그때 기록에서, 올라도 절반이 (${N})일을 못 넘겼어요\\.$`), (m, n) => `In that record, even when this stratagem's picks rose, half did not last past day ${n}.`],
  [new RegExp(`^센 날은 (.+?)부터 (.+?)까지 (${N})날이에요\\.$`), (m, a, b, n) => `The days counted are ${a} to ${b}, ${n} days.`],
  [new RegExp(`^이 날수는 (.+?)에 굳혀, 새 기록이 와도 바꾸지 않아요\\.$`), (m, d) => `These numbers were fixed on ${d} and do not change with new records.`],
  [new RegExp(`^기록이 없거나 적은 꾀는 아무렇게나 고른 회사처럼 (${N})일째예요\\.$`), (m, n) => `Stratagems with no or few records use day ${n}, like randomly picked companies.`],
  // 쉬운 말로 바꾼 글(주문 1129-1340 · 한눈에 · 사고팔 · 장부) — 옛 꼴은 위에 그대로 · 새 꼴은 맨 뒤라 옛 꼴을 가로채지 않음
  [new RegExp(`^산 몫 (${P})$`), (m, p) => `Share of cost ${p}`], // 옛 37 「산 비중」
  [new RegExp(`^지금 값 몫 (${P})$`), (m, p) => `Share of value ${p}`], // 옛 38 「지금 값 비중」
  [new RegExp(`^가장 많이 고른 분야는 (.+?)(?:이에요|예요) · (${N})번 가운데 (${N})번$`), (m, s, a, b) => `Most picked sector: ${secEn(s)} · ${b} of ${a}`], // 옛 39 「업종은」
  [new RegExp(`^산 돈 (${W}) · 그날 값 (${W})$`), (m, a, b) => `Cost ${a} · value that day ${b}`], // 옛 44 「들인 돈」 · 옛 쉬운 말 이름(한 이름 「산 돈」 주문 1202-1919)
  [new RegExp(`^그날 산 돈 (${W}) · 그날 판 돈 (${W})$`), (m, a, b) => `Bought that day ${a} · sold that day ${b}`], // 하루에 산 돈 · 판 돈(주문 1201-0251)
  // 날마다 카드 기승전결(주문 1203-1415) — 기 「회사 ○곳 · 산 것 ○번」 「그 값 ○」 · 승 「산 돈 모두 ○」 「판 돈 모두 ○」 · 전 「그날 산 돈 ○ · ○번」 · 결 「산 돈 모두보다 ○ 늘었어요」
  [new RegExp(`^회사 (${N})곳 · 산 것 (${N})번$`), (m, a, b) => `${plural(a, 'company', 'companies')} · ${plural(b, 'buy', 'buys')}`],
  [new RegExp(`^그 값 (${W})$`), (m, w) => `Their value ${w}`],
  [new RegExp(`^산 돈 모두 (${W})$`), (m, w) => `Total cost ${w}`],
  [new RegExp(`^판 돈 모두 (${W})$`), (m, w) => `Total sale proceeds ${w}`],
  [new RegExp(`^그날 산 돈 (${W}) · (${N})번$`), (m, w, n) => `Bought that day ${w} · ${plural(n, 'buy', 'buys')}`],
  [new RegExp(`^그날 판 돈 (${W}) · (${N})번$`), (m, w, n) => `Sold that day ${w} · ${plural(n, 'sale', 'sales')}`],
  [new RegExp(`^산 돈 모두보다 (${W}) (늘었어요|줄었어요)$`), (m, w, way) => `${signed(w, way)} vs. total cost`],
  [new RegExp(`^들고 있는 것의 값 (${W})$`), (m, w) => `Holdings value ${w}`], // 꺾은선 점 누르기 아래 칸(주문 1203-1942)
  [new RegExp(`^그날 산 것 (${N})번 · (${N})곳$`), (m, a, b) => `Bought that day: ${a} · ${b} ${+b.replace(/,/g, '') === 1 ? 'company' : 'companies'}`], // 누르면 회사마다(주문 1201-1021)
  [new RegExp(`^그날 판 것 (${N})번 · (${N})곳$`), (m, a, b) => `Sold that day: ${a} · ${b} ${+b.replace(/,/g, '') === 1 ? 'company' : 'companies'}`],
  [new RegExp(`^(${N})번 · 산 돈 (${W})$`), (m, n, w) => `${n} · cost ${w}`],
  [new RegExp(`^(${N})번 · 판 돈 (${W})$`), (m, n, w) => `${n} · sold for ${w}`],
  [new RegExp(`^산 돈보다 (${W}) (늘었어요|줄었어요)$`), (m, w, way) => `${signed(w, way)} vs. cost`], // 옛 50 · 옛 쉬운 말 이름(한 이름 「산 돈」 주문 1202-1919)
  [new RegExp(`^장이 열린 날마다 센 값이에요\\. 그날 마지막 값으로 셌어요\\. 새 날이 위예요\\. 아직 기록이 (${N})일뿐이에요\\. 그래서 오르고 내린 것이 우연일 수 있어요\\.$`), (m, n) => `Counted on each trading day, at that day's closing price. Newest first. Only ${n} days of records so far, so ups and downs may be chance.`], // 옛 76
  [new RegExp(`^(.+?) 마지막 값으로 셌어요 · 모두 가짜 돈이에요$`), (m, d) => (d === '그날' ? "Counted at that day's close" : `Counted at the ${d} close`) + ' · all paper money'], // 옛 86 「종가로」
  [new RegExp(`^산 것 (${N})번 · 들고 있는 것 (${N})번 · 판 것 (${N})번\\. 모두 그날 마지막 값으로 (${N})주씩 샀다고 친 가짜 돈이에요\\.$`), (m, a, b, c, q) => `Bought ${a} · held ${b} · sold ${c}. All paper money: ${q} shares at that day's closing price.`], // 옛 91
  [new RegExp(`^들고 있는 (${N})번을 그날 마지막 값으로$`), (m, n) => `${n} held, at that day's close`], // 옛 93
  [new RegExp(`^(?:(.+?)에 )?가짜 돈으로 들고 있는 것은 (${N})개예요\\. 그 가운데 (${N})개는 다음 장날이 파는 날이에요\\. 그날 마지막 값으로 팔아요\\.$`), (m, d, a, b) => (d ? `On ${d}, the` : 'The') + ` paper money holds ${a}. Of these, ${b} reach their selling day on the next trading day. They are sold at that day's close.`], // 옛 105
  [new RegExp(`^(.+?)에 샀어요\\. 다음 장날이 (${N})일째예요\\.$`), (m, d, n) => `Bought on ${d}. The next trading day is day ${n}.`], // 옛 107
  [new RegExp(`^그때 기록을 봤어요\\. 이 꾀가 고른 회사는 올라도 절반이 (${N})일을 못 버텼어요\\.$`), (m, n) => `We looked at the records from that time. Even when this stratagem's picks rose, half did not hold for ${n} days.`], // 옛 109
  [new RegExp(`^이 날수는 (.+?)에 정했어요\\. 새 기록이 와도 바꾸지 않아요\\.$`), (m, d) => `These numbers were set on ${d}. They do not change with new records.`], // 옛 111
  [new RegExp(`^기록이 없거나 적은 꾀는 (${N})일째에 팔아요\\. 아무렇게나 고른 회사의 날수예요\\.$`), (m, n) => `Stratagems with no or few records sell on day ${n}. That is the number of days for randomly picked companies.`], // 옛 112
  [new RegExp(`^이 규칙은 (.+?)부터 써요\\. 그 전에는 장이 끝난 뒤에 꾀가 회사를 골랐어요\\. 고른 회사를 그날 마지막 값으로 모두 샀어요\\.$`), (m, d) => `This rule applies from ${d}. Before that, the stratagems picked companies after the market closed. All picked companies were bought at that day's close.`],
  [new RegExp(`^(.+?)부터는 장날 오후 (1|2)시에 꾀가 회사를 골라요\\. 꾀 (\\S+) 이상이 함께 고른 회사만 사요\\. 그날 (마지막 값|오후 3:00 바로 전 값)으로 사요\\.( 아직 고른 날이 없어요\\.)?$`), (m, d, hh, k, pk, none) => `From ${d}, the stratagems pick companies at ${hh} p.m. on trading days. Only companies picked by ${({둘: 'two', 셋: 'three', 넷: 'four', 다섯: 'five', 여섯: 'six', 일곱: 'seven'})[k] ?? k} or more stratagems are bought. They are bought at that day's ${pk === '마지막 값' ? 'close' : 'price just before 3 PM'}.` + (none ? ' No picks yet.' : '')],
  [new RegExp(`^오후 (1|2)시에는 꾀 다섯을 빼고 골라요\\. 그 다섯은 사고판 주식 수를 보는 꾀예요\\. 회사를 고른 꾀는 (${N})가지예요\\. (다음에도|다음부터는) 장날 오후 (1|2)시에 골라요\\.$`), (m, a, n, nx, b) => `At ${a} p.m., five stratagems are left out. Those five look at the number of shares traded. ${n} stratagems picked companies. ` + (nx === '다음에도' ? `The next picks are also at ${b} p.m. on a trading day.` : `From the next trading day, picks are at ${b} p.m.`)], // 고르는 때(주문 1205-0808)
  [new RegExp(`^점선 = 지금까지 산 돈 (${W})$`), (m, w) => `Dashed line = total cost so far ${w}`],
  [new RegExp(`^그 돈의 지금 값 (${W})$`), (m, w) => `Its current value ${w}`],
  [new RegExp(`^(.+?)까지 산 돈 (${W})$`), (m, d, w) => `Cost up to ${d} ${w}`],
  // 장부(#/l) 머리 · 100원을 넣었다면 · 날마다 산 돈(주문 1129-1340)
  // 기록장 머리 글 — 「빠짐없이」는 못 센 것이 0일 때만 · 아니면 못 센 수(주문 1203-0144 · 옛 줄: 「하루도 빠짐없이 적었어요」만)
  [new RegExp(`^(?:(.+?)부터 )?날마다 적었어요\\. 서른여섯 꾀가 고른 회사를 (${N})주씩 샀다고 쳤어요\\. 하루도 빠짐없이 적었어요\\. 값이 없어 못 센 것은 없어요\\. 진짜 돈이 아니에요\\. 돈이 줄어든 것도 숨기지 않아요\\.$`), (m, d, q) => `Recorded every day${d ? ' since ' + d : ''}. As if ${q} shares were bought of each company the 36 stratagems picked. Not a single day was skipped. Nothing was left uncounted for lack of a price. This is not real money. Losses are not hidden either.`],
  [new RegExp(`^(?:(.+?)부터 )?날마다 적었어요\\. 서른여섯 꾀가 고른 회사를 (${N})주씩 샀다고 쳤어요\\. 값이 없어 못 센 것이 (${N})번 있어요\\. 진짜 돈이 아니에요\\. 돈이 줄어든 것도 숨기지 않아요\\.$`), (m, d, q, n) => `Recorded every day${d ? ' since ' + d : ''}. As if ${q} shares were bought of each company the 36 stratagems picked. ${n} purchase${n === '1' ? '' : 's'} could not be counted because there was no price. This is not real money. Losses are not hidden either.`],
  [new RegExp(`^값이 없어 못 센 (${N})번$`), (m, n) => `${n} not counted (no price)`], // 기록장 · 돈 셈 작은 줄 조각(주문 1203-0144)
  [new RegExp(`^우리 꾀가 산 회사에 넣었으면 지금 (${W})이에요\\.$`), (m, w) => `Put into the companies our stratagems bought, it would be ${w} now.`],
  [new RegExp(`^모든 회사에 나눠 넣었으면 (${W})이에요\\.$`), (m, w) => `Spread across all companies, it would be ${w}.`],
  [new RegExp(`^우리가 (${W}) 더 (많아요|적어요)\\.$`), (m, w, way) => `Ours is ${w} ${way === '많아요' ? 'more' : 'less'}.`],
  [new RegExp(`^(하루|(${N})일) 뒤에는 우리 (${W}), 모든 회사 (${W})이에요\\.$`), (m, k, n, a, b) => `${n ? n + ' days' : 'One day'} later: ours ${a}, all companies ${b}.`],
  [new RegExp(`^(하루|(${N})일) 뒤는 아직 몰라요\\.$`), (m, k, n) => `${n ? n + ' days' : 'One day'} later: not known yet.`],
  [new RegExp(`^아직 (${N})일치뿐이에요\\. (${N})일치가 모일 때까지 지켜봐야 해요\\.$`), (m, a, b) => `Only ${a} days so far. We need to wait until ${b} days are collected.`],
  [new RegExp(`^(${N})일치가 모였어요\\.$`), (m, a) => `${a} days collected.`],
  [new RegExp(`^(.+?), (${W})이에요\\.$`), (m, d, w) => `${d}, ${w}.`],
  [new RegExp(`^₩100이면 우리 (${W}), 모든 회사 (${W})이에요\\.$`), (m, a, b) => `Per ₩100: ours ${a}, all companies ${b}.`],
  [new RegExp(`^돈이 줄어든 회사는 (${N})곳이에요\\. 가장 많이 줄어든 회사는 「(.+?)」로, (${W}) 줄었어요\\.$`), (m, a, co, w) => `${a} companies lost money. The biggest loss was ${co}: −${w}.`],
  [new RegExp(`^이 기록장에 적힌 회사 (${N})곳에서 찾아요\\. 한 글자만 써도 찾아요\\.$`), (m, n) => `Search the ${n} companies in this ledger. One letter is enough.`],
  [new RegExp(`^실선 = 그 돈의 지금 값 (${W})$`), (m, w) => `Solid line = its current value ${w}`],
  [new RegExp(`^그날 산 돈 (${W})$`), (m, w) => `Cost that day ${w}`],
  [new RegExp(`^그것의 지금 값 (${W})$`), (m, w) => `Its current value ${w}`],
  [new RegExp(`^산 횟수 (${N})번$`), (m, n) => `Bought ${n} times`],
  [new RegExp(`^산 날 (${N})일$`), (m, n) => `${n} buying days`],
  [new RegExp(`^회사 (${N})곳$`), (m, n) => `${n} companies`],
  [new RegExp(`^([A-Z][a-z]{2} \\d{1,2}(?:, \\d{4})?)부터$`), (m, d) => `From ${d}`],
  [new RegExp(`^(${N})주$`), (m, n) => `${n} shares`],
  [new RegExp(`^꾀 (${N})가지$`), (m, n) => `${n} stratagems`],
  [/^₩100이 (₩[\d,]+(?:\.\d+)?)$/, (m, w) => `₩100 → ${w}`], // 장부 줄 「100원이 93.6원」
  [new RegExp(`^(.+?) — (${N})날$`), (m, a, n) => `${EX[a] ?? a} — ${n} days`],
  [new RegExp(`^(${N})줄$`), (m, n) => `${n} rows`],
  [new RegExp(`^(보기|기간|동안|결과|차례) — (${N})가지$`), (m, a, n) => `${EX[a] ?? a} — ${n} options`],
  [new RegExp(`^거르개를 처음대로 — (.+)$`), (m, x) => `Reset filters — ${x.split(' · ').map(y => enText(y)).join(' · ')}`],
  [new RegExp(`^나눔 — (.+)$`), (m, rest) => 'Breakdown — ' + rest.split(' · ').map(x => { const q = /^(.+?) (\S+%)$/.exec(x); return q ? nameEn(q[1]) + ' ' + q[2] : nameEn(x); }).join(' · ')],
  // 회사 쪽 여섯 칸(주문 1130-1243 · su-coval-core.js 화면 글 — 숫자 · 날은 normNum 뒤) · 하는 일 낱말은 su-en-dict.js DO_WORDS
  [/^(.+?)( 등)?(?:을|를) (만들어요|팔아요|해요|지어요|거느려요)\.$/, (m, list, more, v) => { const ws = list.split(', ').map(w => DO_WORDS[w]); return ws.every(Boolean) ? `${DO_VERB_EN[v]} ${ws.join(', ')}${more ? ' and more' : ''}.` : null; }],
  [/^(.+) 분야 회사예요\.$/, (m, s) => (SECTORS[s] ? `A company in the ${SECTORS[s]} sector.` : null)],
  [/^(.+) 분야$/, (m, s) => (SECTORS[s] ? `${SECTORS[s]} sector` : null)],
  [/^어제보다 (₩[\d,]+) (올랐어요|내렸어요)\.$/, (m, w, way) => `${way === '올랐어요' ? 'Up' : 'Down'} ${w} from yesterday.`],
  [new RegExp(`^${MD}보다 (₩[\\d,]+) (올랐어요|내렸어요)\\.$`), (m, d, w, way) => `${way === '올랐어요' ? 'Up' : 'Down'} ${w} from ${d}.`],
  [/^어제와 같아요\.$/, () => 'Same as yesterday.'],
  [/^그날 (₩[\d,]+) (올랐어요|내렸어요)\.$/, (m, w, way) => `${way === '올랐어요' ? 'Up' : 'Down'} ${w} that day.`], // 값 날이 오늘이 아닐 때(주문 1202-1248 ②)
  [/^그날은 값이 그대로였어요\.$/, () => 'No change that day.'],
  [new RegExp(`^${MD}부터 같은 값이에요\\.$`), (m, d) => `Same price since ${d}.`], // 값이 멈춘 회사(주문 1201-2119)
  [new RegExp(`^${MD} 뒤로는 값을 받지 못했어요\\.$`), (m, d) => `No price came in after ${d}.`],
  [new RegExp(`^거래가 오래 멈춰서 ${MD}에 빠져요\\.$`), (m, d) => `Trading stopped for a long time, so it leaves on ${d}.`], // 365곳 빈자리 칸(주문 1202-0214)
  [new RegExp(`^같은 업종 다음 차례라서 ${MD}에 들어와요\\.$`), (m, d) => `It is next in line in the same industry, so it joins on ${d}.`],
  [new RegExp(`^「지금」은 ${MD} 값이에요\\. ${HM}에 받았어요\\. 장이 열린 날은 한 시간마다 새로 셈해요\\.$`), (m, d, ap, h, mm) => `"Now" is the price on ${d} (received ${tmEn(ap, h, mm)}). On market days it is recounted every hour.`], // 정산 한 시간마다(주문 1202-1033)
  [new RegExp(`^두 셈은 (${W}) 달라요\\. 산 돈은 (${W})으로 같아요\\.$`), (m, a, b) => `The two counts differ by ${a}. The cost is the same: ${b}.`], // 두 셈 띠(주문 1202-1655)
  [new RegExp(`^두 셈이 같아요\\. 산 돈은 (${W})이에요\\.$`), (m, b) => `The two counts are the same. Cost: ${b}.`],
  [new RegExp(`^${MD} ${HM} 바로 전에 산 것부터 나란히 적어요\\. 진짜 장부는 바꾸지 않고, 나란히 적어 견줘요\\.$`), (m, d, ap, h, mm) => `Both ledgers start with the buys just before ${tmEn(ap, h, mm)} on ${d}. The real ledger stays as it is; the two are kept side by side and compared.`], // 연습 장부(주문 1205-1646)
  [new RegExp(`^${MD}부터 산 (${N})번을 두 가지로 셌어요\\. ₩100당 ₩10 넘게 잃은 것은 진짜 장부 (${N})번, 연습 장부 (${N})번이에요\\. 진짜 장부는 바꾸지 않고, 나란히 적어 견줘요\\.$`), (m, d, n, a, b) => `${n} buys since ${d}, counted two ways. Lost more than 10%: real ledger ${a}, practice ledger ${b}. The real ledger stays as it is; the two are kept side by side and compared.`],
  // 두 장부 · 오늘 단추 · 어린이 말 사고파는 법 · 판 까닭 v(주문 1205-2005) — 글은 su-view-core.js 한 곳 · 날 · 돈 · 때는 normNum 이 바꾼 꼴
  [new RegExp(`^장날 ${HM}에 꾀가 회사를 골라요\\.$`), (m, ap, h, mm) => `On market days at ${tmEn(ap, h, mm)}, the stratagems pick companies.`],
  [/^꾀 (\S+) 이상이 함께 고른 회사를 사요\.$/, (m, n) => `It buys companies picked by ${NWE[n] ?? n} or more stratagems together.`],
  [new RegExp(`^꾀마다 (${N})주씩 사요\\.$`), (m, q) => `${q} shares per stratagem.`],
  [new RegExp(`^${MD} \\((Mon|Tue|Wed|Thu|Fri|Sat|Sun)\\)까지 셌어요$`), (m, d, w) => `Counted through ${d} (${w})`],
  [new RegExp(`^산 것 (${N})번 · 산 돈 (${W})$`), (m, n, w) => `${plural(n, 'buy', 'buys')} · cost ${w}`],
  [new RegExp(`^(진짜|연습) 장부가 (${W}) 더 많아요\\.$`), (m, a, w) => `The ${a === '진짜' ? 'real' : 'practice'} ledger is ${w} ahead.`],
  // 만약 눌렀다면(주문 1206-1423) — 글은 su-view-core.js 한 곳 · 날 · 돈은 normNum 이 바꾼 꼴
  [new RegExp(`^${MD}부터 ${MD}까지 장날마다 「오를 것 같다」를 눌렀다고 친 셈이에요\\.$`), (m, a, b) => `This assumes “Likely to rise” was pressed on every market day from ${a} to ${b}.`],
  [new RegExp(`^처음 (${N})주, 다시 고르고 값이 오르면 (${N})주 더 사요\\.$`), (m, a, b) => `${a} shares first; ${b} more if picked again at a higher price.`],
  [/^₩100마다 (더 사기|보통 사기)가 (₩[\d.,]+) 더 나아요\.$/, (m, k, w) => `Per ₩100, ${k === '더 사기' ? 'buying more' : 'plain buying'} did ${w} better.`],
  [new RegExp(`^지난 날 (${N})줄 더 보기$`), (m, n) => `Show ${n} more ${n === '1' ? 'day' : 'days'}`],
  [new RegExp(`^모두 (${N})주 · 산 돈 (${W})$`), (m, q, w) => `${q} shares in all · cost ${w}`],
  [new RegExp(`^${MD} (${N})주 · (${W})$`), (m, d, q, w) => `${d}: ${q} shares · ${w}`],
  [new RegExp(`^가장 높았던 값 (${W})$`), (m, w) => `Highest price ${w}`],
  [new RegExp(`^값이 (${W})이거나 더 낮아지면 모두 팔아요\\.$`), (m, w) => `Sells all if the price reaches ${w} or lower.`],
  [new RegExp(`^판 묶음 (${N})개$`), (m, n) => `${plural(n, 'sold bundle', 'sold bundles')}`],
  [new RegExp(`^${MD} (가장 높았던 값에서 내려와 팔았어요|「내릴 것 같다」로 팔았어요)$`), (m, d, k) => `${d}: ${k.startsWith('가장') ? 'sold after falling from the highest price' : 'sold after “Likely to fall”'}`],
  [new RegExp(`^정한 날에 판 것 (${N})번 · 88% line 밑으로 판 것 (${N})번 · 「내릴 것 같다」로 판 것 (${N})번$`), (m, a, b, c) => `Sold on the set day ${a} · sold below the 88% line ${b} · sold after “Likely to fall” ${c}`],
  // 새 파는 법(주문 1207-2144) — 판 까닭에 「가장 높았던 값에서 내려와」(t) · 한 시간마다 본 값에 판 때 · 실제 보기 · 파는 줄 · 맨 아래 글
  [new RegExp(`^정한 날에 판 것은 (${N})번이에요\\. 88% line에서 판 것은 (${N})번이에요\\. 가장 높았던 값에서 내려와 판 것은 (${N})번이에요\\. (?:「내릴 것 같다」로 판 것은 (${N})번이에요\\. )?판 돈으로 다시 사지 않아요\\. 아직 정한 날이 안 온 것도 있어요\\. 그것은 지금 값으로 셌어요\\.$`), (m, a, b, t, c) => `Sold on the set day: ${a}. Sold at the 88% line: ${b}. Sold after falling from the high: ${t}. ` + (c ? `Sold after “Likely to fall”: ${c}. ` : '') + 'Sale money is not used to buy again. Some have not reached their set day yet; those are valued at the price now.'],
  // 사장님 모두 팔기(주문 1209-1355) — 판 까닭 「사장님 말씀으로 모두 팔았어요」(옛 「… 팔라고 하셨어요」는 화면 금지 말 「팔라」를 품어 바꿈 · 주문 1211-0150 진짜 사이트 검사) · 까닭마다 판 수에 「사장님 말씀」(o)
  [new RegExp(`^들고 있은 날 (${N})일 · 사장님 말씀으로 모두 팔았어요$`), (m, a) => `Held ${a} days · sold all on the owner's order`],
  // 사고팔기 멈춤(주문 1209-1418) — 맨 위 띠 「언제부터」 · 팔 차례 들고 있는 수 · 살 차례 첫 줄(멈춘 때는 사는 글 없음) · 꾀 수(멈춘 때는 주 수 없음)
  [new RegExp(`^${MD} ${HM} 사장님 말씀부터예요\\.$`), (m, d, ap, h, mm) => `Since the owner's word on ${d} at ${tmEn(ap, h, mm)}`], // tmEn 이 「p.m.」로 끝남
  [new RegExp(`^(?:(.+?)에 )?가짜 돈으로 들고 있는 것은 (${N})개예요\\.$`), (m, d, a) => (d ? `On ${d}, the` : 'The') + ` paper money holds ${a}.`],
  [new RegExp(`^(?:(.+?) )?오후 (\\d{1,2}:\\d{2}) 값으로 고른 회사예요\\. 꾀 (\\S+) 이상이 함께 고른 회사만 적었어요\\.$`), (m, d, t, k) => (d ? `On ${d}, c` : 'C') + `ompanies picked with the ${t} p.m. prices. Only companies picked by ${NWE[k] ?? k} or more stratagems together are listed.`],
  [new RegExp(`^꾀 (${N})가지가 골랐어요$`), (m, n) => plural(n, 'stratagem picked it', 'stratagems picked it')],
  [new RegExp(`^이날은 꾀 (\\S+) 이상이 함께 고른 회사가 없어요\\.$`), (m, k) => `That day, no company was picked by ${NWE[k] ?? k} or more stratagems together.`],
  [new RegExp(`^정한 날에 판 것 (${N})번 · 88% line 밑으로 판 것 (${N})번(?: · 가장 높았던 값에서 판 것 (${N})번)?(?: · 「내릴 것 같다」로 판 것 (${N})번)? · 사장님 말씀으로 판 것 (${N})번$`), (m, a, b, t, c, o) => `Sold on the set day ${a} · sold below the 88% line ${b}` + (t ? ` · sold after falling from the high ${t}` : '') + (c ? ` · sold after “Likely to fall” ${c}` : '') + ` · sold on the owner's order ${o}`],
  [new RegExp(`^정한 날에 판 것은 (${N})번이에요\\. 88% line에서 판 것은 (${N})번이에요\\. (?:가장 높았던 값에서 내려와 판 것은 (${N})번이에요\\. )?(?:「내릴 것 같다」로 판 것은 (${N})번이에요\\. )?사장님 말씀으로 판 것은 (${N})번이에요\\. 판 돈으로 다시 사지 않아요\\. 아직 정한 날이 안 온 것도 있어요\\. 그것은 지금 값으로 셌어요\\.$`), (m, a, b, t, c, o) => `Sold on the set day: ${a}. Sold at the 88% line: ${b}. ` + (t ? `Sold after falling from the high: ${t}. ` : '') + (c ? `Sold after “Likely to fall”: ${c}. ` : '') + `Sold on the owner's order: ${o}. ` + 'Sale money is not used to buy again. Some have not reached their set day yet; those are valued at the price now.'],
  [new RegExp(`^정한 날에 판 것 (${N})번 · 88% line 밑으로 판 것 (${N})번 · 가장 높았던 값에서 판 것 (${N})번(?: · 「내릴 것 같다」로 판 것 (${N})번)?$`), (m, a, b, t, c) => `Sold on the set day ${a} · sold below the 88% line ${b} · sold after falling from the high ${t}` + (c ? ` · sold after “Likely to fall” ${c}` : '')],
  [new RegExp(`^${MD} 산 값보다 12% 내려가 팔았어요$`), (m, d) => `${d}: sold after falling 12% below the buy price`],
  [new RegExp(`^${HM} 값에 팔았어요$`), (m, ap, h, mm) => `Sold at the ${tmEn(ap, h, mm)} price`],
  [new RegExp(`^((?:(?:오후 3:00 바로 전|아침 9:00 시초가|그날 마지막 값|(?:오전|오후) \\d{1,2}:\\d{2} 값)에 ${N}번(?:, )?)+) (샀어요|팔았어요)$`), (m, xs, v) => (v === '샀어요' ? 'Bought ' : 'Sold ') + xs.split(', ').map(x => { const [, w, n] = /^(.+)에 (\d[\d,]*)번$/.exec(x) ?? []; const q = /^(오전|오후) (\d{1,2}):(\d{2}) 값$/.exec(w ?? ''); return n + ' ' + (q ? 'at the ' + tmEn(q[1], q[2], q[3]) + ' price' : w === '오후 3:00 바로 전' ? 'just before 3 PM' : w === '아침 9:00 시초가' ? 'at the 9 AM opening price' : "at that day's close"); }).join(', ')],
  [new RegExp(`^(${N})일째인 (.+?) (아침 9:00 시초가|장 끝 값|(?:오전|오후) \\d{1,2}:\\d{2} 값) (${W})이 88% line인 (${W})보다 낮아서 바로 팔았어요\\.$`), (m, n, d, at, w, c) => { const q = /^(오전|오후) (\d{1,2}):(\d{2}) 값$/.exec(at); return `On day ${n}, ${d}, the ${at === '아침 9:00 시초가' ? '9 AM opening price' : at === '장 끝 값' ? 'closing price' : tmEn(q[1], q[2], q[3]) + ' price'} of ${w} was below the 88% line of ${c}, so it was sold right away.`; }],
  [new RegExp(`^${MD}부터 이렇게 팔아요\\. 그 전에 판 것은 그때 법 그대로예요\\.$`), (m, d) => `It sells this way from ${d}. Sales before that stay as they were under the old rule.`],
  [new RegExp(`^₩100에 산 것이 줄 밑으로 끝나면 다음 장날 아침 9시에 팔았어요\\. ${MD}부터는 한 시간마다 보다가 줄에 닿으면 바로 팔아요\\.$`), (m, d) => `If a stock bought at ₩100 closed below the line, it was sold at 9 a.m. the next trading day. From ${d}, it checks every hour and sells as soon as the price reaches the line.`],
  [new RegExp(`^산 것 (${N})번 · 들고 있는 것 (${N})번 · 판 것 (${N})번\\. 모두 (${N})주씩 샀다고 친 가짜 돈이에요\\. (.+?)부터는 오후 3:00 바로 전에 사요\\. ${MD}부터는 한 시간마다 값을 보고 팔아요\\.$`), (m, a, b, c, q, d, d2) => `Bought ${a} · held ${b} · sold ${c}. All paper money: ${q} shares each. From ${d}, it buys just before 3 PM. From ${d2}, it checks the price every hour to sell.`],
  [new RegExp(`^오르면 빨강 ▲, 내리면 파랑 ▼이에요\\. 모두 (${N})주씩 샀다고 쳤어요\\. (.+?)부터는 오후 3:00 바로 전에 사요\\. ${MD}부터는 한 시간마다 값을 보고 팔아요\\. 진짜 돈이 아니에요\\.$`), (m, q, d, d2) => `Red ▲ is up, blue ▼ is down. All as if ${q} shares were bought. From ${d}, it buys just before 3 PM. From ${d2}, it checks the price every hour to sell. Not real money.`],
  [new RegExp(`^정한 날에 판 것은 (${N})번이에요\\. 88% line에서 판 것은 (${N})번이에요\\. 「내릴 것 같다」로 판 것은 (${N})번이에요\\. 판 돈으로 다시 사지 않아요\\. 아직 정한 날이 안 온 것도 있어요\\. 그것은 지금 값으로 셌어요\\.$`), (m, a, b, c) => `Sold on the set day: ${a}. Sold at the 88% line: ${b}. Sold after “Likely to fall”: ${c}. Sale money is not used to buy again. Some have not reached their set day yet; those are valued at the price now.`],
  [new RegExp(`^들고 있은 날 (${N})일 · 「내릴 것 같다」를 눌러 다음 장날 팔았어요$`), (m, a) => `Held ${a} days · sold the next market day after “Likely to fall”`],
  [new RegExp(`^(${N})번 · (${N})번 · (${N})번$`), (m, a, b, c) => `${a} · ${b} · ${c}`],
  [new RegExp(`^${HM}$`), (m, ap, h, mm) => tmEn(ap, h, mm)], // 맨 위 「몇 시 값」 띠 큰 글(주문 1202-1241 · 「오후 1시 1분」)
  [new RegExp(`^${MD} \\(([A-Z][a-z]{2})\\) ${HM} 값으로 셌어요 · 모두 가짜 돈이에요$`), (m, d, w, ap, h, mm) => `Counted at ${d} (${w}), ${tmEn(ap, h, mm)} prices · all paper money`], // 한눈에 기준 날 · 장날 낮
  [new RegExp(`^들고 있는 (${N})번을 지금 값으로$`), (m, n) => `${n} held, at the price now`],
  [new RegExp(`^${MD} ${HM} 값까지$`), (m, d, ap, h, mm) => `Prices to ${d}, ${tmEn(ap, h, mm)}`], // 돈 셈 작은 줄 · 장날 낮
  [new RegExp(`^지금 값 (${W})$`), (m, w) => `Price now ${w}`], // 들고 있는 줄 · 그때 값 날
  [new RegExp(`^지금 값 · 한 주 (${W})$`), (m, w) => `Price now · ${w} per share`],
  [new RegExp(`^맨 위 ${MD}은 ${HM} 값이에요\\. 장이 끝난 뒤 마지막 값으로 바뀌어요\\.$`), (m, d, ap, h, mm) => `The top day, ${d}, uses the ${tmEn(ap, h, mm)} price. It switches to the closing price after the market closes.`],
  [new RegExp(`^${MD} ${HM} 값으로 골라 등록했어요\\.$`), (m, d, ap, h, mm) => `Picked and added with the ${tmEn(ap, h, mm)} price on ${d}.`], // 멈춤 탭 고른 기준 · 등록한 날(주문 1213-0828)
  [/^([\d,]+)곳 → (?:1만 원|₩10,000) 넘는 곳 ([\d,]+)곳 → 꾀 일곱에 가까운 ([\d,]+)곳$/, (m, a, b, c) => `${a} companies → ${b} over ₩10,000 → ${c} near the seven stratagems`],
  [/^([\d,]+)곳 → (?:1만 원|₩10,000) 넘는 곳 ([\d,]+)곳 → 오를 가능성이 큰 ([\d,]+)곳$/, (m, a, b, c) => `${a} companies → ${b} over ₩10,000 → ${c} most likely to rise`], // 둘째 판(주문 1214-1655)
  [/^(\d+)곳이 보여요\.$/, (m, n) => `Showing ${plural(n, 'company', 'companies')}.`],
  [/^한 달 ([+−])(₩[\d,]+|[\d,]+원)$/, (m, sg, w) => `Month ${sg}${w.endsWith('원') ? '₩' + w.slice(0, -1) : w}`],
  [new RegExp(`^${MD} 등록$`), (m, d) => `Added ${d}`],
  [/^어제보다 ([+−])(₩[\d,]+|[\d,]+원)$/, (m, sg, w) => `Since yesterday ${sg}${w.endsWith('원') ? '₩' + w.slice(0, -1) : w}`], // 어제보다(주문 1213-1807)
  [/^분야 (\d+)개로 나눴어요\. 분야는 가나다 차례예요\.$/, (m, n) => `Split into ${plural(n, 'industry', 'industries')}, in Korean alphabetical order.`],
  [new RegExp(`^꾀 (일곱으로|\\d+개로) 나눴어요\\. ${MD} 오후 2(?:시|:00)에 고른 곳이에요\\.$`), (m, n, d) => `Split into ${n === '일곱으로' ? 'the seven stratagems' : plural(n.replace(/\\D/g, ''), 'stratagem', 'stratagems')}. Picked at 2 p.m. on ${d}.`], // 멈춤 탭 꾀 일곱 묶음(주문 1212-1409 · su-stop365-core.js stopMean7) // 멈춤 탭 365곳 업종별(주문 1202-1015)
  [new RegExp(`^${MD}과 같아요\\.$`), (m, d) => `Same as ${d}.`],
  [/^(?:1년|지난 (\d+)번 장날) 동안 가장 낮을 때 (₩[\d,]+)$/, (m, n, w) => `${n ? 'Last ' + n + ' trading days' : '1 year'}: lowest ${w}`],
  [/^가장 높을 때 (₩[\d,]+)$/, (m, w) => `highest ${w}`],
  [/^지금 (₩[\d,]+)$/, (m, w) => `now ${w}`],
  [/^그날 (₩[\d,]+)$/, (m, w) => `that day ${w}`], // 주문 1130-1450 — 장중 회사 쪽 값은 앞 장날 값
  [/^지난 (\d+)번 장날 동안$/, (m, n) => `Over the last ${n} trading days`],
  [/^지난 (\d+)번 장날 동안 가장 많이 떨어진 때$/, (m, n) => `Biggest fall in the last ${n} trading days`],
  [new RegExp(`^(?:${MD} )?(₩[\\d,]+)에서$`), (m, d, w) => `From ${w}${d ? ' on ' + d : ''}`],
  [new RegExp(`^(?:${MD} )?(₩[\\d,]+)까지 내렸어요\\.$`), (m, d, w) => `down to ${w}${d ? ' on ' + d : ''}.`],
  [/^잃음 (₩[\d.,]+T?)$/, (m, w) => `Loss ${w}`],
  [/^줄어든 해 · ((?:\d{4}년(?:, )?)+)$/, (m, ys) => `Years that shrank · ${ys.replace(/년/g, '')}`],
  [/^((?:\d{4}년(?:, )?)+)에 장사로 번 돈이 줄었어요\.$/, (m, ys) => `Operating profit shrank in ${ys.replace(/년/g, '')}.`],
  [/^((?:\d{4}년(?:, )?)+)에는 장사로 돈을 잃었어요\.$/, (m, ys) => `Operating loss in ${ys.replace(/년/g, '')}.`],
  [/^((?:\d{4}년(?:, )?)+)에는 한 해 동안 돈을 잃었어요\.$/, (m, ys) => `Net loss for the year in ${ys.replace(/년/g, '')}.`],
  [/^(두|세) 해 동안 (늘었어요|줄었어요|늘었다가 줄었어요|줄었다가 늘었어요|그대로예요)\.$/, (m, k, w) => `Over ${k === '두' ? 'two' : 'three'} years: ${({늘었어요: 'it rose', 줄었어요: 'it fell', '늘었다가 줄었어요': 'it rose, then fell', '줄었다가 늘었어요': 'it fell, then rose', 그대로예요: 'unchanged'})[w]}.`],
  [new RegExp(`^가장 늦은 날은 ${MD}이에요\\.$`), (m, d) => `The latest was ${d}.`],
  [/^(\d[\d,]*)개$/, (m, n) => n],
  [new RegExp(`^${MD}까지$`), (m, d) => `Until ${d}`],
  [/^점선 = (\d+)번 장날 전 값$/, (m, n) => `Dashed line = price ${n} trading days ago`],
  [/^지난 (\d+)번 장날 값 꺾은선$/, (m, n) => `Price line for the last ${n} trading days`],
  [/^처음 (₩[\d,]+)$/, (m, w) => `start ${w}`],
  [/^가장 크게 떨어진 바닥 (₩[\d,]+)$/, (m, w) => `bottom of the biggest fall ${w}`],
  [new RegExp(`^네이버 증권이 ${MD} 값으로 센 수예요\\.$`), (m, d) => `Figures counted by Naver Finance with ${d} prices.`],
  [/^회사 값은 한 해 남은 돈의 ([\d.]+)배였어요\.$/, (m, x) => `Company value was ${x} times a year's net profit.`],
  [/^회사 값은 자기 돈의 ([\d.]+)배였어요\.$/, (m, x) => `Company value was ${x} times its own money.`],  // 칸(주문 1208-0056) — 새 파는 법을 첫날부터 썼다면
  [new RegExp(`^${MD} \\((Mon|Tue|Wed|Thu|Fri|Sat|Sun)\\)부터 셌어요$`), (m, d, w) => `Counted from ${d} (${w})`],
  [new RegExp(`^새 파는 법이 지금 장부보다 (${W}) 더 (많아요|적어요)\\.$`), (m, w, x) => `The new rule comes to ${w} ${x === '많아요' ? 'more' : 'less'} than the current ledger.`],
  [new RegExp(`^판 돈과 남은 것 (${W})$`), (m, w) => `Proceeds and holdings ${w}`],
  // 견줌(주문 1208-0557) — 맨 위 한 문장 · 셌어요 · 그림 읽기 · 차이
  [/^(1등 법|지금 법)이 ₩100에 (₩[\d.,]+) 더 벌었어요\.$/, (m, who, w) => `The ${who === '1등 법' ? 'first-place' : 'current'} rule made ${w} more per ₩100.`],
  [new RegExp(`^${MD} \\((Mon|Tue|Wed|Thu|Fri|Sat|Sun)\\)부터 ${MD} \\((Mon|Tue|Wed|Thu|Fri|Sat|Sun)\\)까지 셌어요$`), (m, d1, w1, d2, w2) => `Counted from ${d1} (${w1}) to ${d2} (${w2})`],
  [new RegExp(`^${MD} \\((Mon|Tue|Wed|Thu|Fri|Sat|Sun)\\) · 1등 법 ₩100이 (₩[\\d.,]+) · 지금 법 (₩[\\d.,]+)$`), (m, d, w, a, b) => `${d} (${w}) · First-place rule ₩100 → ${a} · Current rule ${b}`],
  [new RegExp(`^날마다 달리기 — ${MD}부터 ${MD}까지 · 1등 법 ₩100이 (₩[\\d.,]+) · 지금 법 (₩[\\d.,]+)$`), (m, d1, d2, a, b) => `Daily race — ${d1} to ${d2} · First-place rule ₩100 → ${a} · Current rule ${b}`],
  [/^1등 법 ([+−])(₩[\d.,]+)$/, (m, sg, w) => `First-place rule ${sg}${w}`],
  [new RegExp(`^꾀가 산 (${N})번을 두 법으로 셌어요\\.$`), (m, n) => `Counted the ${n} stratagem buys under both rules.`],
  [new RegExp(`^(${N})번$`), (m, n) => (n === '1' ? '1 time' : `${n} times`)],
  // 꾸준(주문 1209-0841) — 자세히 줄 · 차례 이름표 · 그림 이름표
  [new RegExp(`^가장 크게 떨어진 폭은 (${P})예요\\.$`), (m, p) => `Biggest drop: ${p}.`],
  [new RegExp(`^(${N})번 가운데 (${N})번 올랐어요\\.$`), (m, a, b) => `Rose on ${b} of ${a} days.`],
  [new RegExp(`^고른 회사는 (${N})곳이에요\\.$`), (m, n) => (n === '1' ? '1 company picked.' : `${n} companies picked.`)],
  [new RegExp(`^전 장날에(는|도) (${N})번째였어요\\.$`), (m, x, n) => (x === '도' ? `Also #${n} on the previous trading day.` : `#${n} on the previous trading day.`)],
  [/^(\d+)번째$/, (m, n) => `#${n}`],
  [new RegExp(`^${MD}부터 ${MD}까지$`), (m, d1, d2) => `${d1} to ${d2}`],
  // 꾀 일곱 새 장부(주문 1211-0150 · 한눈에 판 주문 1212-0402 — su-sonja-kkoe.js p7Sec · 날 · 돈 · 때는 normNum 이 바꾼 꼴)
  [new RegExp(`^가짜 돈 (${W})을 다섯 장날에 나눠 사요\\.$`), (m, a) => `Buys with ${a} of paper money, split over five trading days.`],
  [new RegExp(`^장날마다 가짜 돈 (${W})으로 꾀마다 3곳을 사요\\.$`), (m, a) => `Each trading day, buys 3 per stratagem with ${a} of paper money.`], // 둘째 판(주문 1214-1655 · 매주 이어 감)
  [new RegExp(`^장날마다 가짜 돈 (${W})으로 3곳을 사요\\.$`), (m, a) => `Each trading day, buys 3 with ${a} of paper money.`], // 웃음 탭(주문 1216-0036)
  [new RegExp(`^${MD} \\((Mon|Tue|Wed|Thu|Fri|Sat|Sun)\\) 오후 2(?:시|:00) 값으로 처음 골라요\\.$`), (m, d, w) => `First pick on ${d} (${w}) with the 2 p.m. prices.`],
  [new RegExp(`^${MD} \\((Mon|Tue|Wed|Thu|Fri|Sat|Sun)\\) 고른 (${N})곳을 ${HM} 바로 전 값에 사요\\.$`), (m, d, w, n, ap, h, mm) => `The ${plural(n, 'company', 'companies')} picked on ${d} (${w}) ${n === '1' ? 'is' : 'are'} bought at the price just before ${tmEn(ap, h, mm)}`],
  [new RegExp(`^${MD} \\((Mon|Tue|Wed|Thu|Fri|Sat|Sun)\\) (${N})곳을 샀어요\\.$`), (m, d, w, n) => `Bought ${plural(n, 'company', 'companies')} on ${d} (${w}).`],
  [new RegExp(`^${MD} \\((Mon|Tue|Wed|Thu|Fri|Sat|Sun)\\) 고른 곳이 없어서 사지 않았어요\\.$`), (m, d, w) => `Nothing was picked on ${d} (${w}), so nothing was bought.`], // 웃음 탭 — 고른 곳이 없던 날(주문 1216-0036)
  [new RegExp(`^다음은 ${MD} \\((Mon|Tue|Wed|Thu|Fri|Sat|Sun)\\) ${HM}에 골라요\\.$`), (m, d, w, ap, h, mm) => `Next pick: ${d} (${w}) at ${tmEn(ap, h, mm)}`],
  [new RegExp(`^${MD} \\((Mon|Tue|Wed|Thu|Fri|Sat|Sun)\\) (다 샀어요|골랐어요|기다려요|쉬는 날)$`), (m, d, w, s) => `${d} (${w}): ${({'다 샀어요': 'bought', 골랐어요: 'picked', 기다려요: 'waiting', '쉬는 날': 'market closed'})[s]}`],
  [new RegExp(`^${MD} 산 것$`), (m, d) => `Bought on ${d}`],
  [new RegExp(`^${MD} 고른 것$`), (m, d) => `Picked on ${d}`], // 웃음 탭 — 3시를 기다리는 날(주문 1216-0036)
  [new RegExp(`^산 값 (${W})$`), (m, a) => `Bought at ${a}`], [new RegExp(`^→ 지금 (${W})$`), (m, b) => `→ now ${b}`],
  [new RegExp(`^지금 값은 ${MD} 장 끝 값이에요\\.$`), (m, d) => `The value now uses the closing price on ${d}.`],
  [new RegExp(`^지금 값은 ${MD} ${HM} 값이에요\\.$`), (m, d, ap, h, mm) => `The value now uses the ${tmEn(ap, h, mm)} price on ${d}.`],
  [new RegExp(`^${MD} ${HM}$`), (m, d, ap, h, mm) => `${d}, ${tmEn(ap, h, mm)}`],
  [new RegExp(`^${MD} (${N})곳 가운데 남은 (${N})곳$`), (m, d, a, b) => `${b} of the ${a} picked on ${d} remain`],
];
const DO_VERB_EN = Object.freeze({만들어요: 'It makes', 팔아요: 'It sells', 해요: 'It runs', 지어요: 'It builds', 거느려요: 'It owns'});
/** 낱말 — 문장 틀에 안 맞을 때 남은 한국어 낱말을 바꿈(긴 것 먼저) */
const PH = [['사고판 회사', 'traded stocks'], ['들고 있는 것', 'held'], ['들고 있는 날', 'days held'], ['들고 있은 날', 'days held'], ['판 것', 'sold'], ['산 돈', 'cost'], ['판 돈', 'proceeds'], ['지금 값', 'current value'],
  ['수익률', 'return'], ['산 비중', 'share of cost'], ['산 날', 'bought'], ['판 날', 'sold'], ['산 값', 'buy price'], ['판 값', 'sell price'], ['종가', 'close'], ['장날', 'trading days'], ['꺾은선', 'line chart'], ['가짜 돈', 'paper money'],
  ['늘었어요', 'up'], ['줄었어요', 'down'], ['올랐어요', 'up'], ['내렸어요', 'down'], ['그대로', 'unchanged'], ['모두', 'all'], ['지금', 'now'], ['오늘', 'today'], ['꾀', 'stratagem'], ['회사', 'companies'], ['업종', 'sector'], ['분야', 'sector'], ['마지막 값', 'close'], ['늘고 준 돈', 'gain or loss'], ['기록', 'records'],
  ['가짜 돈 주머니', 'paper portfolio'], ['지금 값 몫', 'share of value'], ['산 몫', 'share of cost'], ['마지막 값', 'close'], ['들고 있는 회사', 'held stocks'], ['주식 시장', 'stock market'], ['분야', 'sector'], // 쉬운 말(주문 1129-1340)
  ['코스피', 'KOSPI'], ['코스닥', 'KOSDAQ'], // 지수 이름(주문 1129-1955 · 지금 시장 한 줄)
  ['부터', ' from'], ['까지', ' to'], ['번', '×'], ['곳', ' cos'], ['가지', ''], ['일째', 'th day'], ['일', ' days']].sort((a, b) => b[0].length - a[0].length);

export function enText(raw) {
  if (raw == null) return raw;
  const s = String(raw), t = s.replace(/\s+/g, ' ').trim();
  if (!t || !HAN.test(t)) return s;
  if (EX[t] != null) return EX[t];
  if (NAMES_KO[t] != null) return NAMES_KO[t];
  if (SECTORS[t] != null) return SECTORS[t];
  const n = normNum(t);
  if (!HAN.test(n)) return n;
  if (EX[n] != null) return EX[n];
  for (const [re, fn] of RULES) { const m = re.exec(n); if (m) { const r = fn(...m); if (r != null) return r; } }
  { const st = /^(\d+)단 (.+)$/.exec(t); if (st) return 'Step ' + st[1] + ' · ' + enText(st[2]); } // 7단 길 「3단 꾀」
  if (/\s·\s/.test(t)) { const parts = t.split(/\s·\s/); if (parts.length > 1) return parts.map(x => enText(x)).join(' · '); } // 「기록 · 7단 사고판 기록」 — 조각마다
  let out = n;
  for (const [ko, en] of Object.entries(NAMES_KO)) if (out.includes(ko)) out = out.split(ko).join(en);
  for (const [ko, en] of Object.entries(SECTORS)) if (ko.length > 1 && out.includes(ko)) out = out.split(ko).join(en);
  if (!HAN.test(out)) return out;
  for (const [ko, en] of PH) if (out.includes(ko)) out = out.split(ko).join(en);
  if (HAN.test(out)) return s; // 다 못 옮기면 한국어 그대로(「today은」 같은 반쪽 글 0 — 아직 옮기지 않은 쪽)
  return out.replace(/\s+/g, ' ').replace(/\s([,.·])/g, '$1').trim();
}
const ATTRS = ['aria-label', 'placeholder', 'title', 'alt'];
function enNode(n) {
  if (n.nodeType === 3) { // 못 옮긴 글(enText 가 받은 그대로 돌려줌)은 손대지 않음 — 앞뒤 빈칸을 다시 붙이면 글이 한 칸씩 늘며 지켜보기가 끝없이 돎(첫 쪽 「한 달 전 100원이 」 · 틀림 282)
    const raw = n.nodeValue; if (!HAN.test(raw) || n.parentElement?.closest('script,style,[data-en-keep]')) return;
    const v = enText(raw); if (v === raw) return;
    const w = (/^\s/.test(raw) ? ' ' : '') + String(v).trim() + (/\s$/.test(raw) ? ' ' : ''); if (w !== raw) n.nodeValue = w; return; }
  if (n.nodeType !== 1 || n.matches('script,style,[data-en-keep]')) return;
  for (const a of ATTRS) { const v = n.getAttribute(a); if (v && HAN.test(v)) { const e = enText(v); if (e !== v) n.setAttribute(a, e); } } // 바뀔 때만(같은 값을 다시 넣으면 지켜보기가 끝없이 돎)
  for (const c of n.childNodes) enNode(c);
}
const enTitle = () => { if (HAN.test(document.title)) document.title = document.title.split(/\s*·\s*/).map(x => enText(x)).join(' · '); }; // 쪽 이름 · 손자병법 — 조각마다
/** 화면 한 덩이를 영어로 · 뒤에 붙거나 바뀌는 글도 지켜봄(한 번만) */
export function watchEn(root) {
  if (!root || root.dataset.en === '1') return; root.dataset.en = '1';
  document.documentElement.lang = 'en';
  enNode(root); enTitle();
  new MutationObserver(ms => { for (const m of ms) {
    if (m.type === 'childList') for (const a of m.addedNodes) enNode(a);
    else if (m.type === 'characterData') enNode(m.target);
    else if (m.type === 'attributes' && m.target.nodeType === 1) { const v = m.target.getAttribute(m.attributeName); if (v && HAN.test(v)) { const e = enText(v); if (e !== v) m.target.setAttribute(m.attributeName, e); } }
  } enTitle(); }).observe(root, {subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS});
}
