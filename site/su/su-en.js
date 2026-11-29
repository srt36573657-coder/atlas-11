/* 영어판(주문 1127-2320 · 사장님 2026-11-27(서울) 23:20 「이거 영어 번역판으로도 상단에 탭을 만들어서 만들어 알겠지」)
 *  맨 위 「한국어 · 영어」 탭에서 영어를 고르면(이 휴대폰에 기억) 화면을 다 그린 뒤 #su 안 글 · 이름표(aria-label · placeholder · title · alt)를 영어로 바꿈
 *  한국어판은 그대로(이 파일은 영어를 고른 때만 받음) · 바꾸는 차례 = ① 통째 말(EX) ② 숫자 바꾸기(원 → ₩ · 날 → Nov 18 · 프로 → %) ③ 문장 틀(RULES) ④ 낱말(PH · 꾀 이름 · 업종)
 *  못 바꾼 글은 한국어 그대로 둠(첫 판 = 기록 탭 · 위아래 길잡이 — 나머지 쪽은 이어서) */
import {EX, NAMES_KO, SECTORS} from '/su/su-en-dict.js';

const HAN = /[가-힣]/, MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WDAY = {월: 'Mon', 화: 'Tue', 수: 'Wed', 목: 'Thu', 금: 'Fri', 토: 'Sat', 일: 'Sun'};
const num = x => +String(x).replace(/,/g, '');
const wonOf = (e, man, r) => '₩' + Math.round((e ? parseFloat(String(e).replace(/,/g, '')) * 1e8 : 0) + (man ? num(man) * 1e4 : 0) + (r ? num(r) : 0)).toLocaleString('en-US');
const nameEn = s => NAMES_KO[s] ?? s, secEn = s => SECTORS[s] ?? s;
const signed = (v, way) => (way === '늘었어요' ? '+' : '−') + v;

/** 숫자 바꾸기 — 88원 줄 · 날 · 돈 · 프로 */
export function normNum(s) {
  return s.replace(/88원 줄/g, '88% line')
    .replace(/(\d{4})년 (\d{1,2})월 (\d{1,2})일(?:\(([월화수목금토일])\))?/g, (m, y, mo, d, w) => MON[+mo - 1] + ' ' + +d + ', ' + y + (w ? ' (' + WDAY[w] + ')' : ''))
    .replace(/(\d{1,2})월 (\d{1,2})일(?:\(([월화수목금토일])\))?/g, (m, mo, d, w) => MON[+mo - 1] + ' ' + +d + (w ? ' (' + WDAY[w] + ')' : ''))
    .replace(/(\d[\d,]*\.\d+)원/g, '₩$1') // 「100원이 108.2원」(주문 1129-1340) — 소수 원은 그대로(「108.₩2」 0)
    .replace(/(?:(\d[\d,]*(?:\.\d+)?)억\s?)?(?:(\d[\d,]*)만\s?)?(\d[\d,]*)?원/g, (m, e, man, r) => (e || man || r ? wonOf(e, man, r) : m))
    .replace(/([+-]?\d[\d,]*(?:\.\d+)?)프로/g, '$1%')
    .replace(/(\d{1,2})시 (\d{1,2})분/g, (m, h, mi) => h + ':' + mi.padStart(2, '0')).replace(/(\d{1,2})시(?![가-힣\d])/g, '$1:00'); // 받은 때 「11월 28일 0시」(한국 시각 · essence.js kstText)
}
const W = '₩[\\d,]+', P = '[+-]?[\\d.,]+%', N = '\\d[\\d,]*';
/** 문장 틀 — 숫자를 바꾼 뒤의 글에 맞춤(처음부터 끝까지 맞을 때만) */
const RULES = [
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
  [new RegExp(`^날마다 이 꾀가 쓴 돈이 몇 프로 늘거나 줄었는지 이은 꺾은선이에요\\. 맨 위가 (${P}), 점선이 0, 맨 아래가 (${P})예요\\.$`), (m, a, b) => `Each day, how many % this stratagem's money rose or fell. Top ${a}, dashed line 0, bottom ${b}.`],
  [new RegExp(`^장이 열린 날마다, 그날 종가로 센 값이에요\\. 새 날이 위예요\\. 기록이 (${N})일뿐이라, 오르고 내림이 우연일 수 있어요\\.$`), (m, n) => `Counted at each trading day's close. Newest first. Only ${n} days of records, so ups and downs may be chance.`],
  [new RegExp(`^(${N})번째 · (.+)$`), (m, a, t) => `Tab ${a} · ${EX[t] ?? t}`],
  [new RegExp(`^수익률 (${P}) · (${W}) (늘었어요|줄었어요)$`), (m, p, w, way) => `Return ${p} · ${signed(w, way)}`],
  [new RegExp(`^(.+?) 수익률$`), (m, d) => `Return on ${d}`],
  // 쉬운 말 기록 쪽(주문 1129-1340 · en-records) — 옛 틀은 그대로 두고 새 꼴을 더함
  [new RegExp(`^날마다 이 꾀가 쓴 돈이 몇 프로 늘거나 줄었는지 이은 꺾은선이에요\\. 맨 위가 (${P})예요\\. 점선이 0이에요\\. 맨 아래가 (${P})예요\\.$`), (m, a, b) => `Each day, how many % this stratagem's money rose or fell. Top ${a}, dashed line 0, bottom ${b}.`],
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
  [new RegExp(`^오른 날이 (${N})번이 안 되는 꾀가 (${N})가지예요\\. 이 꾀는 아직 가르지 않았어요\\. 사고판 주식 수 기록이 없는 꾀가 (${N})가지예요\\. 이 꾀는 셀 수 없었어요\\.$`), (m, a, b, c) => `${b} stratagem${b === '1' ? ' has' : 's have'} fewer than ${a} up days, so ${b === '1' ? 'it is' : 'they are'} not judged yet. ${c} stratagem${c === '1' ? ' has' : 's have'} no trading-volume record, so ${c === '1' ? 'it' : 'they'} could not be counted.`],
  [new RegExp(`^(?:(.+?)부터 셌어요\\. )?날마다 꾀가 고른 회사를 (${N})주씩 샀다고 쳤어요\\. (.+?)부터는 꾀 다섯 이상이 함께 고른 회사를 사요\\. 고르는 때는 오후 1시예요\\. 사는 값은 그날 마지막 값이에요\\. 진짜 돈이 아니에요\\. 돈이 줄어든 꾀도 숨기지 않아요\\.$`), (m, a, q, b) => (a ? `Counted from ${a}. ` : '') + `Each day, as if ${q} shares of each company a stratagem picked were bought. From ${b}, it buys companies picked by five or more stratagems together. The picking time is 1 PM. The buy price is that day's closing price. Not real money. Stratagems that lost money are not hidden.`],
  [new RegExp(`^(${N})일째에 팔아요$`), (m, n) => `Sold on day ${n}`],
  [new RegExp(`^(${N})일째인 (.+?), 마지막 값이 (${W})이었어요\\. 88% line인 (${W})보다 낮아서 바로 팔았어요\\.$`), (m, n, d, w, c) => `On day ${n}, ${d}, the closing price was ${w}. That was below the 88% line of ${c}, so it was sold right away.`],
  [new RegExp(`^이 꾀는 (${N})일째에 팔아요\\. (${N})일째인 (.+?), 마지막 값 (${W})에 팔았어요\\.$`), (m, a, b, d, w) => `This stratagem sells on day ${a}. On day ${b}, ${d}, it was sold at the closing price of ${w}.`],
  [new RegExp(`^(.+?), 「(.+?)」 꾀가 (.+?)[을를] 골랐어요\\. 그날 마지막 값 (${W})에 (${N})주 샀어요\\.$`), (m, d, k, co, w, q) => `On ${d}, the "${nameEn(k)}" stratagem picked ${EX[co] ?? nameEn(co)}. It bought ${q} shares at that day's closing price of ${w}.`],
  [new RegExp(`^돈이 줄어든 꾀는 (${N})가지예요\\. 가장 많이 줄어든 꾀는 「(.+?)」로, (${W}) 줄었어요\\.$`), (m, a, k, w) => `${a} stratagems lost money. The one that lost the most is "${nameEn(k)}", down ${w}.`],
  [new RegExp(`^사고 팔기 셈이 사기만 셈보다 (${W}) 더 (적어요|많아요)\\.?$`), (m, w, way) => `The buy-and-sell count is ${w} ${way === '적어요' ? 'less' : 'more'} than the buy-only count.`],
  [new RegExp(`^정한 날에 판 것은 (${N})번이에요\\. 88% line에서 판 것은 (${N})번이에요\\. 판 돈으로 다시 사지 않아요\\. 아직 정한 날이 안 온 것도 있어요\\. 그것은 가장 늦은 날 마지막 값으로 셌어요\\.$`), (m, a, b) => `Sold on the set day: ${a}. Sold at the 88% line: ${b}. Sale money is not used to buy again. Some have not reached their set day yet; those are valued at the latest day's closing price.`],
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
  [new RegExp(`^오른 것 (${N})번 · 내린 것 (${N})번 · 그대로 (${N})번$`), (m, a, b, c) => `Up ${a} · down ${b} · unchanged ${c}`],
  [new RegExp(`^정한 날에 판 것 (${N})번 · 88% line 밑으로 판 것 (${N})번$`), (m, a, b) => `Sold on the set day ${a} · sold below the 88% line ${b}`],
  [new RegExp(`^산 것 (${N})번 · 들고 있는 것 (${N})번 · 판 것 (${N})번\\. 모두 종가로 (${N})주씩 샀다고 친 가짜 돈이에요\\.$`), (m, a, b, c, q) => `Bought ${a} · held ${b} · sold ${c}. All paper money: ${q} shares at the closing price.`],
  [new RegExp(`^산 돈이 가장 큰 꾀는 「(.+?)」예요\\. 모든 산 돈의 (${P})예요\\.$`), (m, k, p) => `The stratagem with the most cost is "${nameEn(k)}" — ${p} of all cost.`],
  [new RegExp(`^들고 있는 (${N})번을 그날 종가로$`), (m, n) => `${n} held, at that day's close`],
  [new RegExp(`^판 것 (${N})번$`), (m, n) => `Sold ${n}`],
  [new RegExp(`^산 것 (${N})번$`), (m, n) => `Bought ${n}`],
  [new RegExp(`^(${N})개월$`), (m, n) => `${n} mo`],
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
  [new RegExp(`^쓴 돈 (${W}) · 그날 값 (${W})$`), (m, a, b) => `Cost ${a} · value that day ${b}`], // 옛 44 「들인 돈」
  [new RegExp(`^쓴 돈보다 (${W}) (늘었어요|줄었어요)$`), (m, w, way) => `${signed(w, way)} vs. cost`], // 옛 50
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
  [new RegExp(`^(.+?)부터는 장날 오후 1시에 꾀가 회사를 골라요\\. 꾀 (\\S+) 이상이 함께 고른 회사만 사요\\. 그날 마지막 값으로 사요\\.( 아직 고른 날이 없어요\\.)?$`), (m, d, k, none) => `From ${d}, the stratagems pick companies at 1 p.m. on trading days. Only companies picked by ${({둘: 'two', 셋: 'three', 넷: 'four', 다섯: 'five', 여섯: 'six', 일곱: 'seven'})[k] ?? k} or more stratagems are bought. They are bought at that day's close.` + (none ? ' No picks yet.' : '')],
  [new RegExp(`^오후 1시에는 꾀 다섯을 빼고 골라요\\. 그 다섯은 사고판 주식 수를 보는 꾀예요\\. 회사를 고른 꾀는 (${N})가지예요\\. 다음에도 장날 오후 1시에 골라요\\.$`), (m, n) => `At 1 p.m., five stratagems are left out. Those five look at the number of shares traded. ${n} stratagems picked companies. The next picks are also at 1 p.m. on a trading day.`],
  [new RegExp(`^점선 = 지금까지 산 돈 (${W})$`), (m, w) => `Dashed line = total cost so far ${w}`],
  [new RegExp(`^그 돈의 지금 값 (${W})$`), (m, w) => `Its current value ${w}`],
  [new RegExp(`^(.+?)까지 산 돈 (${W})$`), (m, d, w) => `Cost up to ${d} ${w}`],
  // 장부(#/l) 머리 · 100원을 넣었다면 · 날마다 산 돈(주문 1129-1340)
  [new RegExp(`^(?:(.+?)부터 )?날마다 적었어요\\. 서른여섯 꾀가 고른 회사를 (${N})주씩 샀다고 쳤어요\\. 하루도 빠짐없이 적었어요\\. 진짜 돈이 아니에요\\. 돈이 줄어든 것도 숨기지 않아요\\.$`), (m, d, q) => `Recorded every day${d ? ' since ' + d : ''}. As if ${q} shares were bought of each company the 36 stratagems picked. Not a single day was skipped. This is not real money. Losses are not hidden either.`],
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
];
/** 낱말 — 문장 틀에 안 맞을 때 남은 한국어 낱말을 바꿈(긴 것 먼저) */
const PH = [['사고판 회사', 'traded stocks'], ['들고 있는 것', 'held'], ['들고 있는 날', 'days held'], ['들고 있은 날', 'days held'], ['판 것', 'sold'], ['산 돈', 'cost'], ['판 돈', 'proceeds'], ['지금 값', 'current value'],
  ['수익률', 'return'], ['산 비중', 'share of cost'], ['산 날', 'bought'], ['판 날', 'sold'], ['산 값', 'buy price'], ['판 값', 'sell price'], ['종가', 'close'], ['장날', 'trading days'], ['꺾은선', 'line chart'], ['가짜 돈', 'paper money'],
  ['늘었어요', 'up'], ['줄었어요', 'down'], ['올랐어요', 'up'], ['내렸어요', 'down'], ['그대로', 'unchanged'], ['모두', 'all'], ['지금', 'now'], ['오늘', 'today'], ['꾀', 'stratagem'], ['회사', 'companies'], ['업종', 'sector'], ['분야', 'sector'], ['마지막 값', 'close'], ['늘고 준 돈', 'gain or loss'], ['기록', 'records'],
  ['가짜 돈 주머니', 'paper portfolio'], ['지금 값 몫', 'share of value'], ['산 몫', 'share of cost'], ['쓴 돈', 'cost'], ['마지막 값', 'close'], ['들고 있는 회사', 'held stocks'], ['주식 시장', 'stock market'], ['분야', 'sector'], // 쉬운 말(주문 1129-1340)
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
  for (const [re, fn] of RULES) { const m = re.exec(n); if (m) return fn(...m); }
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
