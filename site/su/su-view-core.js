/* 손자병법 · 오후 단추 셋 · 날마다 두 장부 · 어린이 말 사고파는 법(주문 1205-2005 · 사장님 2026-12-05(서울) 20:05 「아니 한달뒤가 아니라 매일 매일 대조하는 장부를 기록 창에 직관적으로 보이게 만들고
   내가 오후 3시에 매수 버튼을 클릭하개 만들어 요즘 상승할곳이냐 횡보할것이냐 하락 것이냐를 … 그리고 어린이도 알수 있게 매수 매도 기준을 기록창에 기재해」 · 20:09 「응」 — docs/design/view-2026-12-05/order-2005.txt)
   화면 셈 한 곳 — su-sonja-kkoe.js(두 장부 쪽 #/l/w · 한눈에 맨 위 어린이 말 · 기록 줄 판 까닭)가 씀 · 시험 tests/atlas11/su-viewcore.test.mjs · 검사 check_su 70
   자료 = 정산 자료(su21-settle.json) two · up · view(su21_settle.mjs twoOf · viewPass) · 단추 = /api/su-view(lib/atlas11/su-view.mjs · 쓰기는 비번 네 자리 또는 사장님 열쇠 — 주문 1206-0359)
   앞날을 맞히지 않음 · 사고팔기를 권하지 않음(사장님이 고른 것을 가짜 돈으로 적음) · 「%」 0 · 한 문장 30자 안(띄어쓰기 빼고) */
export const VIEW_API = '/api/su-view';
export const OWNER_LS = 'atlas11:invite:owner'; // 편지 여는 밤 사장님 쪽(/next/)과 같은 이름 — 같은 휴대폰에서 한 번 넣은 열쇠를 같이 씀(열쇠 글은 이 휴대폰에만 · 서버는 해시만)
export const PIN_LS = 'atlas11:su:pin'; // 오늘 단추 비번 네 자리(주문 1206-0359) — 한 번 맞게 넣은 휴대폰에만 남음 · 서버는 지문만(화면 파일에는 지문도 없음)
export const PIN_RE = /^\d{4}$/;
export const VIEWS = Object.freeze(['up', 'flat', 'down']);
export const VIEW_NAME = Object.freeze({up: '오를 것 같다', flat: '옆으로 갈 것 같다', down: '내릴 것 같다'});
/** 단추마다 하는 일(단추 밑 · 어린이 말 셋째 걸음) */
export const VIEW_DO = Object.freeze({
  up: Object.freeze(['꾀 수와 상관없이 회사마다 10주를 사요.', '다른 날 또 고르고 값이 오르면 5주 더 사요.', '12프로 내리거나 오른 뒤 5프로 내리면 모두 팔아요.']), // 새 파는 법(주문 1207-2144) — 더 사기 묶음은 정한 날 없이 ① ② ④
  flat: Object.freeze(['지금처럼 사고팔아요.', '안 누르면 이것과 같아요.']),
  down: Object.freeze(['들고 있는 회사마다 산 꾀를 세요.', '다섯 이하면 다음 날 아침 9시에 팔아요.', '새로 사는 것은 지금처럼 사요.'])});
export const viewName = v => VIEW_NAME[v] ?? '안 누름';
const DAY = /^\d{4}-\d{2}-\d{2}$/, HM = /^\d{2}:\d{2}$/;
const fin = v => typeof v === 'number' && Number.isFinite(v);
const NF = new Intl.NumberFormat('ko-KR');
/** 돈 — su-sonja-kkoe.js won 과 같은 글(「196만 1,000원」) */
export const wonV = v => {
  if (!fin(v)) return '?';
  const a = Math.round(Math.abs(v)), e = Math.floor(a / 1e8), m = Math.floor((a % 1e8) / 1e4), r = a % 1e4;
  return [e ? NF.format(e) + '억' : '', m ? NF.format(m) + '만' : '', r || (!e && !m) ? NF.format(r) : ''].filter(Boolean).join(' ') + '원';
};
/** 「14:00」 → 「오후 2시」 · 「15:20」 → 「오후 3시 20분」 */
export const hmSay = hm => { if (!HM.test(String(hm ?? ''))) return ''; const h = +hm.slice(0, 2), m = +hm.slice(3, 5); return (h < 12 ? '오전 ' : '오후 ') + (h % 12 || 12) + '시' + (m ? ' ' + m + '분' : ''); };

/* ── 오늘 단추 칸 ── */
export const BTN_T = Object.freeze({head: '오늘 단추', aria: '오늘 단추 — 오를 것 같다 · 옆으로 갈 것 같다 · 내릴 것 같다',
  off: '장이 쉬는 날이에요. 다음 장날 오후 2시에 열려요.', fail: '단추 자료를 받지 못했어요. 잠시 뒤 다시 열어 주세요.', load: '단추 자료를 받고 있어요.',
  owner: '사장님 휴대폰에서만 눌러요.', last: '마지막에 누른 것으로 해요.', none: '아직 누르지 않았어요. 안 누르면 지금처럼 해요.', noneDone: '오늘은 누르지 않았어요. 지금처럼 사고팔아요.',
  // 넣는 칸 = 숫자 비번 네 자리(주문 1206-0359 · 옛 「사장님 열쇠 넣기」) · 화면에는 「첫 화면 비번과 같다」는 말을 적지 않음(지인에게 알리지 않음)
  key: '비번 넣기', keyIn: '비번', keyGo: '비번 넣기', keyOk: '비번이 맞아요. 이제 이 휴대폰에서 눌러요.', keyOkLater: '비번이 맞아요. 단추가 열리면 이 휴대폰에서 눌러요.', have: '이 휴대폰은 비번을 넣어 두었어요.', keyBad: '비번이 달라요. 다시 넣어 주세요.', keyNo: '비번을 확인하지 못했어요. 다시 해 주세요.',
  keyShort: '숫자 네 자리를 넣어 주세요.', keySay: '숫자 네 자리예요. 한 번 넣으면 이 휴대폰에 남아요.', sent: '적지 못했어요. 다시 눌러 주세요.', closed: '단추가 닫혔어요. 다음 장날 오후 2시에 열려요.'});
export const btnWait = (open, close) => '오늘 단추는 ' + hmSay(open) + '에 열려요. ' + hmSay(close).replace(/^오후 /, '') + '까지 눌러요.';
export const btnUntil = close => hmSay(close).replace(/^오후 /, '') + '까지 눌러요.';
export const btnNow = v => '지금은 「' + VIEW_NAME[v] + '」예요.';
export const btnDone = v => '오늘은 「' + VIEW_NAME[v] + '」를 눌렀어요.';
export const btnSaved = (v, close) => '「' + VIEW_NAME[v] + '」로 적었어요. ' + hmSay(close).replace(/^오후 /, '') + '까지 바꿀 수 있어요.';
/** GET /api/su-view 답 → 칸 모습 {state: open | wait | done | off | fail, day, chosen, open, close} — 때는 서버 때(한국 시각 · 휴대폰 시계를 믿지 않음) */
export function btnState(api) {
  if (!api || api.schema !== 'su-view-1' || !DAY.test(String(api.today ?? '')) || !HM.test(String(api.hm ?? ''))) return {state: 'fail', day: null, chosen: null, open: '14:00', close: '15:20'};
  const w = api.window && HM.test(String(api.window.open ?? '')) && HM.test(String(api.window.close ?? '')) ? api.window : {open: '14:00', close: '15:20'};
  const wd = new Date(api.today + 'T00:00:00Z').getUTCDay(), r = api.days?.[api.today], chosen = r && VIEWS.includes(r.v) ? r.v : null;
  const state = wd === 0 || wd === 6 ? 'off' : api.open === true ? 'open' : api.hm < w.open ? 'wait' : 'done';
  return {state, day: api.today, chosen, open: w.open, close: w.close};
}

/* ── 날마다 두 장부 ── */
export const TWO_W = Object.freeze({head: '날마다 두 장부', aria: '날마다 두 장부', top: '두 장부 맨 위', real: '진짜 장부', shadow: '연습 장부',
  realSub: '정한 날에 팔고, 단추대로 사고팔아요', shadowSub: '1등 법 — 내리면 조금씩 팔고, 오르면 40장날까지 들고 가요', // 연습 장부 = 1등 법(주문 1208-0557)
  same: '두 장부가 같아요.', wait: '12월 7일부터 날마다 한 줄씩 적어요. 아직 적은 날이 없어요.', note: '산 것과 산 값은 두 장부가 같아요. 파는 법만 달라요. 모두 진짜 돈이 아니에요.'});
export const gapSay = (gap, wonF = wonV) => (Math.round(gap) === 0 ? TWO_W.same : (gap > 0 ? '진짜 장부가 ' : '연습 장부가 ') + wonF(Math.abs(gap)) + ' 더 많아요.');
export const twoCount = (n, c, wonF = wonV) => '산 것 ' + NF.format(n) + '번 · 산 돈 ' + wonF(c);
/** 정산 자료 two → 날마다 줄(새 날 먼저) [{d, v, n, c, real, shadow, dR, dS, gap}] · 없거나 깨지면 [] */
export function twoRows(D) {
  const T = D?.two; if (!T || T.rule !== 'view-v1' || !Array.isArray(T.days)) return [];
  const out = [];
  T.days.forEach((d, i) => { const c = T.c?.[i], r = T.real?.[i], s = T.shadow?.[i];
    if (!DAY.test(String(d)) || !fin(c) || !(c > 0) || !fin(r) || !fin(s)) return;
    out.push({d, v: VIEWS.includes(T.view?.[i]) ? T.view[i] : null, n: Number.isInteger(T.n?.[i]) ? T.n[i] : 0, c, real: r, shadow: s, dR: r - c, dS: s - c, gap: r - s}); });
  return out.reverse();
}

/* ── 만약 눌렀다면(주문 1206-1423 · 사장님 2026-12-06(서울) 14:23 「… 11월 13일부터 … 내가 올랐다는 거 눌렀다 라고 치고 … 2개 정도를 만들어 봐」 · 14:28 · 14:30 「응」) ── */
export const IF_T = Object.freeze({head: '만약 눌렀다면', aria: '만약 눌렀다면', real: '진짜 장부 · 더 사기', shadow: '연습 장부 · 보통 사기', realK: '더 사기', shadowK: '보통 사기',
  tag: '「오를 것 같다」 눌렀다고 침', none: '꾀 기록이 없어 안 샀어요', why: '두 장부는 산 돈이 달라서 100원마다로 견줘요.', same: '100원마다 두 장부가 같아요.',
  note: '산 값은 그날 진짜 장부가 산 때 값이에요. 12월 3일까지는 그날 마지막 값만 봤어요. 진짜로 누른 것이 아니에요. 모두 진짜 돈이 아니에요.'});
export const ifLead = (from, to) => mdOf(from) + '부터 ' + mdOf(to) + '까지 장날마다 「오를 것 같다」를 눌렀다고 친 셈이에요.';
export const ifPick = need => '꾀 ' + (NW[need] ?? '셋') + ' 이상이 함께 고른 회사를 사요.';
export const ifRealSub = F => ['처음 ' + F.first + '주, 다시 고르고 값이 오르면 ' + F.add + '주 더 사요.', '가장 높았던 값에서 100원당 ' + F.drop + '원 내려오면 모두 팔아요.'];
export const ifShadowSub = F => ['꾀마다 ' + F.q + '주씩 사요.', '가장 높았던 값에서 100원당 ' + F.drop + '원 내려오면 팔아요.'];
/** 100원마다 견줌 — gap = 더 사기 100원마다 늘고 준 돈 − 보통 사기 것(0.1원까지) */
export const ifGap = gap => { const p = Math.round(Math.abs(gap) * 10) / 10; return !(p > 0) ? IF_T.same : '100원마다 ' + (gap > 0 ? IF_T.realK : IF_T.shadowK) + '가 ' + p.toFixed(1).replace(/\.0$/, '') + '원 더 나아요.'; };
/** 정산 자료 ifup → {from, to, need, first, add, drop, q, rows: [{d, buy, n1, c1, v1, d1, r1, n2, c2, v2, d2, r2, gap}](새 날 먼저)} · 없거나 깨지면 null
 *  1 = 진짜 장부(더 사기) · 2 = 연습 장부(보통 사기) · r = 100원마다 늘고 준 돈 · buy = 그날 꾀가 고른 회사가 있었나(없으면 「꾀 기록이 없어 안 샀어요」) */
export function ifOf(D) {
  const F = D?.ifup; if (!F || F.rule !== 'ifup-v1' || !Array.isArray(F.days) || !DAY.test(String(F.from ?? '')) || !DAY.test(String(F.to ?? ''))) return null;
  const rows = [], int = (v, d) => (Number.isInteger(v) && v > 0 ? v : d);
  F.days.forEach((d, i) => { const c1 = F.c1?.[i], v1 = F.v1?.[i], c2 = F.c2?.[i], v2 = F.v2?.[i];
    if (!DAY.test(String(d)) || ![c1, v1, c2, v2].every(fin) || !(c1 > 0) || !(c2 > 0)) return;
    const r1 = (v1 - c1) / c1 * 100, r2 = (v2 - c2) / c2 * 100;
    rows.push({d, buy: Array.isArray(F.cand?.[d]) && F.cand[d].length > 0, n1: int(F.n1?.[i], 0), c1, v1, d1: v1 - c1, r1, n2: int(F.n2?.[i], 0), c2, v2, d2: v2 - c2, r2, gap: r1 - r2}); });
  return rows.length ? {from: F.from, to: F.to, need: int(F.need, 3), first: int(F.first, 10), add: int(F.add, 5), drop: int(F.drop, 5), q: int(F.q, 10), rows: rows.reverse()} : null;
}

/* ── 파는 줄 여섯(주문 1206-1715 · 사장님 2026-12-06(서울) 17:15 「매도기분을 3.5 그리고 5.5 그리고 7.5 그리고 9.5그리고 11.5 그리고 13.5를 총 6가지를 대입해 기록창안에 탭을만들어 이렇게 했을 경우 앞으로 어떤 값들이 나오는지 추적하는 시스템 구춛하라 …」 · 17:39 「응」) ──
   기록 탭 갈래 「파는 줄」(#/l/c) · 에이전트 100개 잡스 눈 검토(docs/design/cut6-2026-12-06/agents100.md — 맨 위 한 문장 100 · 차례 고정 86 · 늘고 준 돈 하나 70 · ▲▼ 빨강 파랑 92 · 88원 줄 제자리 100 · 누르면 날마다 90 · 줄마다 다음 장날 팔 것 59 · 첫날 한 줄 95 · 꺾은선 · 표 · 100원마다 뺌) */
export const CUT_T = Object.freeze({head: '파는 줄 여섯', aria: '파는 줄 여섯', base: '지금 진짜 장부', first: '첫날이에요', same: '전날과 같아요', day: '날마다 보기',
  wait: '12월 7일 장이 끝나면 첫 줄이 나와요.', all: '여섯 줄이 모두 같아요.', tie: '가장 많이 늘어난 줄이 여럿이에요.', tieDn: '가장 덜 줄어든 줄이 여럿이에요.', past: '지난 기록을 센 것이에요. 앞날을 맞히지 않아요.',
  lead: '100원에 산 것이 줄 밑으로 끝나면 다음 장날 아침 9시에 팔아요.', lead2: '부터는 한 시간마다 보다가 줄에 닿으면 바로 팔아요.', none: '파는 줄 기록을 받지 못했어요. 잠시 뒤 다시 열어 주세요.',
  note: Object.freeze(['산 것과 정한 날은 진짜 장부와 같아요. 파는 줄만 달라요.', '12월 4일 장이 끝난 때 들고 있던 것은 그날 마지막 값에서 셌어요.', '꾀가 산 것만 셌어요. 더 사기로 산 것은 넣지 않았어요.', '진짜 장부는 지금처럼 88원 줄로 팔아요. 모두 진짜 돈이 아니에요.'])});
export const cutName = line => String(line) + '원 줄';
/** 맨 위 파는 법 한 줄 — 새 파는 법(주문 1207-2144 · 정산 자료 sell.v2.from)이 있으면 그날부터 한 시간마다 봄 */
export const cutLead = f2 => (DAY.test(String(f2 ?? '')) ? '100원에 산 것이 줄 밑으로 끝나면 다음 장날 아침 9시에 팔았어요. ' + mdOf(f2) + CUT_T.lead2 : CUT_T.lead);
export const cutFrom = d => mdOf(d) + ' 장이 끝난 때부터 셌어요.';
export const cutCount = (sold, held) => '판 것 ' + NF.format(sold) + '번 · 들고 있는 것 ' + NF.format(held) + '번';
export const cutNext = c => (c > 0 ? '줄 밑이라 다음 장날 아침에 팔 것 ' + NF.format(c) + '번' : '줄 밑이라 다음 장날 아침에 팔 것은 없어요');
/** 전날보다 — dd = 오늘 늘고 준 돈 − 전날 것(첫날은 null) */
export const cutDd = dd => (dd == null || !fin(dd) ? CUT_T.first : Math.round(dd) === 0 ? CUT_T.same : '전날보다 ' + wonV(dd) + (dd > 0 ? ' 늘었어요' : ' 줄었어요'));
/** 맨 위 한 문장 — 여섯 줄만 견줌(88원 줄은 견줌 칸) · 장날이 하나뿐(출발한 날)이면 기다림 */
export function cutBest(C) {
  if (!C || C.days.length < 2) return CUT_T.wait;
  const six = C.rows.filter(r => !r.ref), at = C.days.length - 1, v = six.map(r => Math.round(r.pl[at])), mx = Math.max(...v), mn = Math.min(...v);
  if (mx === mn) return CUT_T.all;
  const top = six.filter((r, i) => v[i] === mx); if (top.length > 1) return mx > 0 ? CUT_T.tie : CUT_T.tieDn;
  return '지금까지 가장 ' + (mx > 0 ? '많이 늘어난' : '덜 줄어든') + ' 줄은 ' + cutName(top[0].line) + '이에요.';
}
/** 정산 자료 cut6 → {from, q, days, live, n, b, rows: [{line, ref, pl, dd, sold, held, next}]} · 차례 = 줄 값 큰 것부터(88원 줄은 88.5원 줄과 86.5원 줄 사이) · 없거나 깨지면 null */
export function cut6Of(D) {
  const C = D?.cut6; if (!C || C.rule !== 'cut6-v1' || !DAY.test(String(C.from ?? '')) || !Array.isArray(C.days) || !C.days.length || !Array.isArray(C.rows)) return null;
  const L = C.days.length, ok = a => Array.isArray(a) && a.length === L && a.every(fin);
  if (!C.days.every(d => DAY.test(String(d))) || !ok(C.b) || !ok(C.n)) return null;
  const one = (r, ref) => { if (!r || !fin(r.line) || !ok(r.v) || !ok(r.sold)) return null;
    const pl = r.v.map((v, i) => v - C.b[i]);
    return {line: r.line, ref, pl, dd: pl.map((v, i) => (i ? v - pl[i - 1] : null)), sold: [...r.sold], held: r.sold.map((s, i) => C.n[i] - s), next: {c: Number.isInteger(r.next?.c) ? r.next.c : 0}}; };
  const rows = [...C.rows.map(r => one(r, false)), one(C.ref, true)];
  if (rows.some(r => !r)) return null;
  return {from: C.from, q: fin(C.q) ? C.q : 10, days: [...C.days], live: DAY.test(String(C.live ?? '')) ? C.live : null, n: [...C.n], b: [...C.b], rows: rows.sort((a, b) => b.line - a.line)};
}

/* ── 더 사기 묶음 ── */
export const UP_T = Object.freeze({head: '더 사기 묶음', aria: '더 사기 묶음', none: '「오를 것 같다」를 누른 날에 더 사기로 사요. 아직 산 것이 없어요.',
  say: '「오를 것 같다」를 누른 날에 산 것이에요. 꾀 장부와 따로 적어요.', due: '「내릴 것 같다」를 눌러 다음 장날 아침 9시에 팔아요.', sold: '판 묶음'});
export const upLine = line => '값이 ' + wonV(line) + '이거나 더 낮아지면 모두 팔아요.';
export const upPeak = peak => '가장 높았던 값 ' + wonV(peak);
export const upRowT = r => mdOf(r.d) + ' ' + NF.format(r.q) + '주 · ' + wonV(r.px);
export const upHead = (q, cost) => '모두 ' + NF.format(q) + '주 · 산 돈 ' + wonV(cost);
export const upSoldT = o => mdOf(o.d1) + ' ' + (o.how === 'v' ? '「내릴 것 같다」로 팔았어요' : o.how === 'c' ? '산 값보다 12프로 내려가 팔았어요' : '가장 높았던 값에서 내려와 팔았어요'); // c = 새 파는 법 ①(주문 1207-2144)
const mdOf = d => (DAY.test(String(d ?? '')) ? +d.slice(5, 7) + '월 ' + +d.slice(8, 10) + '일' : '');
/** 정산 자료 up → {drop, n, open: [회사마다 들고 있는 묶음], sold: [판 묶음]} · 자료가 없으면 null
 *  들고 있는 묶음 = {code, name, rows: [{d, px, q, hm}], q, cost, last, lastD, val, peak, line(이 값이거나 더 낮아지면 팖), due('v' = 다음 장날 9시)} — 새로 산 것 먼저 */
export function upOf(D) {
  const U = D?.up; if (!U || !Array.isArray(U.rows) || !Array.isArray(U.s)) return null;
  const drop = Number.isInteger(U.drop) && U.drop > 0 ? U.drop : 5, nm = c => (Array.isArray(D.co?.[c]) && typeof D.co[c][0] === 'string' ? D.co[c][0] : c);
  const open = new Map(), sold = new Map();
  U.rows.forEach((r, i) => { const x = U.s[i];
    if (!Array.isArray(r) || !Array.isArray(x) || !DAY.test(String(r[0])) || !fin(r[2]) || !(r[2] > 0) || !Number.isInteger(r[4]) || !(r[4] > 0) || !fin(x[2]) || !(x[2] > 0)) return;
    const row = {d: r[0], px: r[2], q: r[4], hm: typeof r[3] === 'string' ? r[3] : null};
    if (x[0] === 'h') { if (!open.has(r[1])) open.set(r[1], {code: r[1], name: nm(r[1]), rows: [], q: 0, cost: 0, last: x[2], lastD: x[1], due: x[5] === 'v' ? 'v' : null}); const o = open.get(r[1]); o.rows.push(row); o.q += r[4]; o.cost += r[2] * r[4]; }
    else { const key = r[1] + ' ' + x[1] + ' ' + x[4]; if (!sold.has(key)) sold.set(key, {code: r[1], name: nm(r[1]), rows: [], q: 0, cost: 0, p1: x[2], d1: x[1], hm: x[4] ?? null, how: x[0]}); const o = sold.get(key); o.rows.push(row); o.q += r[4]; o.cost += r[2] * r[4]; } });
  const newer = (a, b) => (a < b ? 1 : a > b ? -1 : 0);
  const v2 = D?.sell?.v2 && DAY.test(String(D.sell.v2.from ?? '')) ? D.sell.v2 : null; // 새 파는 법(주문 1207-2144) — 오른 뒤(가장 높았던 값 > 고른 산 값) 5프로 줄 · 아니면 고른 산 값 12프로 줄
  const O = [...open.values()].map(o => { const peak = Math.max(fin(U.pk?.[o.code]) ? U.pk[o.code] : 0, o.last, ...o.rows.map(r => r.px)), avg = o.q > 0 ? o.cost / o.q : 0;
      return {...o, val: o.last * o.q, peak, line: v2 ? Math.floor(peak > avg ? peak * (100 - (fin(v2.drop) ? v2.drop : drop)) / 100 : avg * (fin(v2.cut) ? v2.cut : 88) / 100) : Math.floor(peak * (100 - drop) / 100)}; })
    .sort((a, b) => newer(a.rows[0].d, b.rows[0].d) || (a.code < b.code ? -1 : 1));
  const S = [...sold.values()].map(o => ({...o, val: o.p1 * o.q})).sort((a, b) => newer(a.d1, b.d1) || (a.code < b.code ? -1 : 1));
  return {drop, n: U.rows.length, open: O, sold: S};
}

/* ── 사고팔기 멈춤(주문 1209-1418 · 사장님 2026-12-09(서울) 14:18 「그리고 매수 매도 다 중단해」 · 이해한 것 7번 「기록 탭 맨 위에 「사고팔기를 멈췄어요」를 크게」) ──
   정산 자료 stop(su21_settle.mjs STOP — 그 뒤에 살 셈 0 · 그 뒤 단추는 듣지 않음) → 기록 탭 · 사고팔 · 견줌 쪽 맨 위 띠 · 사고팔 쪽 살 차례 · 팔 차례 · 오늘 단추 · 어린이 말 · 검사 check_su 79 */
export const STOP_T = Object.freeze({big: '사고팔기를 멈췄어요', aria: '사고팔기를 멈췄어요', real: '진짜 장부는 다시 하라고 하실 때까지 사지도 팔지도 않아요.', cmp: '견주는 장부도 새로 사지 않아요. 들고 있다고 친 것만 제 법대로 셈해요.',
  buy: '사고팔기를 멈춰서 사지 않아요.', sell: '사고팔기를 멈춰서 팔지 않아요.', btn: '사고팔기를 멈춰서 눌러도 사고팔지 않아요.', kid: '지금은 멈췄어요. 다시 하면 이렇게 사고팔아요.'});
/** 「12월 9일 오후 2시 18분 사장님 말씀부터예요.」 */
export const stopFrom = E => mdOf(E.day) + ' ' + hmSay(E.hm) + ' 사장님 말씀부터예요.';
/** 정산 자료 stop → 가장 늦은 멈춤 말씀 {id, day, hm} · 없거나 깨지면 null(멈추지 않음) */
export function stopOf(D) {
  const S = D?.stop; if (!S || S.rule !== 'stop-v1' || !Array.isArray(S.ev)) return null;
  const E = S.ev.filter(e => DAY.test(String(e?.day ?? '')) && HM.test(String(e?.hm ?? ''))).at(-1);
  return E ? {id: typeof E.id === 'string' ? E.id : null, day: E.day, hm: E.hm} : null;
}
/** 「n개예요」 — 팔 차례 멈춘 때 들고 있는 것 */
export const stopHold = (sd, n) => (sd ? sd + '에 ' : '') + '가짜 돈으로 들고 있는 것은 ' + NF.format(n) + '개예요.';

/* ── 판 까닭(기록 줄 · 한 곳) ── */
export const WHY_T = Object.freeze({c: '88원 줄 밑으로 내려 팔았어요', v: '「내릴 것 같다」를 눌러 다음 장날 팔았어요', t: '가장 높았던 값에서 내려와 팔았어요', o: '사장님이 모두 팔라고 하셨어요'}); // o = 사장님 모두 팔기(주문 1209-1355) // t = 새 파는 법 ②(주문 1207-2144 · 오른 뒤 5프로)도 같은 말
export const soldWhy = (how, n) => WHY_T[how] ?? '정한 날(' + n + '일째)에 팔았어요';
/** 판 까닭 셈 — 정한 날 · 88원 줄 · 내릴 것 같다 */
export const whyCount = L => ({d: L.filter(t => t.how === 'd').length, c: L.filter(t => t.how === 'c').length, v: L.filter(t => t.how === 'v').length, t: L.filter(t => t.how === 't').length, o: L.filter(t => t.how === 'o').length}); // o = 사장님 모두 팔기(주문 1209-1355) // t = 새 파는 법 ②(주문 1207-2144)

/* ── 어린이도 아는 사고파는 법(⑨ 「기록 탭 맨 위에 사고파는 법을 그림과 함께 어린이 말로」) — 한눈에 맨 위 · 두 장부 쪽이 같은 글 ── */
export const KID_T = Object.freeze({head: '어린이도 아는 사고파는 법', aria: '어린이도 아는 사고파는 법', lead: '가짜 돈으로 이렇게 사고팔아요.', go: '두 장부와 오늘 단추 보기', upNote: '더 사기로 산 것은 두 장부 쪽에 따로 적어요.'});
const NW = ['영', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
/** 걸음 다섯 — R = 사는 법(정산 자료 buy5 · su-buy-core.js ruleOf) · q = 꾀마다 몇 주 → [{ic, t, L: [문장…], B?: [{v, t, L}]}] */
export function kidSteps(R = null, q = 10) {
  const now = R?.next && Number.isInteger(R.next.need) ? R.next : R, need = NW[now?.need] ?? '셋', pick = hmSay(HM.test(String(R?.pick?.hm ?? '')) ? R.pick.hm : '14:00');
  return [
    {ic: 'pick', t: '꾀가 골라요', L: ['장날 ' + pick + '에 꾀가 회사를 골라요.', '꾀 ' + need + ' 이상이 함께 고른 회사를 사요.']},
    {ic: 'buy', t: '사요', L: ['오후 3시 바로 전 값으로 사요.', '꾀마다 ' + q + '주씩 사요.']},
    {ic: 'btn', t: '단추를 눌러요', L: ['오후 2시부터 3시 20분까지 눌러요.', '사장님 휴대폰에서만 눌러요.'], B: VIEWS.map(v => ({v, t: VIEW_NAME[v], L: [...VIEW_DO[v]]}))},
    {ic: 'sell', t: '팔아요', L: ['장날 한 시간마다 값을 봐요.', '산 값보다 12프로 내려가면 바로 팔아요.', '오른 뒤 가장 높았던 값보다 5프로 내려가면 바로 팔아요.', '꾀마다 정한 날 아침 9시에 팔아요.', '「내릴 것 같다」를 누르면 다음 날 아침 9시에 팔아요.', '더 사기로 산 것은 정한 날 없이 팔아요.']}, // 새 파는 법(주문 1207-2144)
    {ic: 'two', t: '두 장부를 견줘요', L: ['진짜 장부와 연습 장부를 날마다 견줘요.', '연습 장부는 1등 법으로 팔아요. 내리면 조금씩 팔고, 오르면 40장날까지 들고 가요.', '모두 진짜 돈이 아니에요.']}];
}
