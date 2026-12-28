/* 손자병법 다른 쪽 — 꾀 모음 · 꾀 한 가지 · 회사 · 정산(주문 1115-2328 · 빈 파일에서 새로 씀 · 첫 쪽과 같은 기준 = 샘플 사 「화제와 도장」)
   사장님 2026-11-15(마카오) 22:28 「어고쳐」 — 물음 「다른 쪽들도 병법 서른여섯 가지에 맞게 고칠까요?」의 답
   · 앞 말씀 17:43 「… 기존애 돈모리는곳 불장 꽃은 다 삭제 하고 병법 36가지 만 표현 되개 해야 한다」(원문 docs/design/sonja-ink-2026-11-15/order-2328.txt)
   길 다섯 화면: 1 오늘(#/ · su-sonja.js) → 2 꾀(#/k/g01 ~ g36) → 3 회사(#/c/<번호>) → 4 「왜 사?」(#/q/<번호> · su-why.js) → 5 내 매매일지(#/j)
   탭 쪽: 꾀 모음(#/k · 여섯 묶음 × 여섯 꾀) · 정산(#/r/t · 서른여섯 꾀 표만 — 옛 여덟 묶음 · 겹친 곳은 지움)
   자료: su21.json(형세 · 덜 잃은 차례 · 첫 화면과 같은 판) · su21-s36.json(꾀 이름 · 뜻 · 고르는 법 · 오늘 일곱 곳 · 한 달 값) · su21-settle.json(10주씩 산 셈 · 가짜 돈) · 회사 자료 /atlas/data/co/<번호>.json(이름 · 시장)
   앞날을 맞히지 않음 · 사고팔기를 권하지 않음 · 「%」 0(「100원이 ○원」) · 늘어도 줄어도 같은 크기 · 모양 + 글(색만으로 뜻 0)
   보안 규칙: innerHTML 없음 · 글 속 style 없음 · 다른 주소 스크립트 없음 */
import {h, s} from '/su/su-fig.js';
import {NAME, josa} from '/next/brand.js';
import {kstText} from '/next/essence.js';
import {hardLeft} from '/su/su-word.js';
import {topBar, toolBar, stepTag, endSec, dockNav, tabNav, recNav, meanCap, retryBtn} from '/su/su-sonja-top.js';
import {PIC, PM} from '/su/su-sonja-mean.js'; // 그림 뜻 한 줄(주문 1116-1313 — 그림마다 맨 위)
import {STORY36, ACTS, STORY_TAG} from '/su/su-sonja-story.js'; // 그림 속 이야기 네 막(주문 1117-0102 — 36초짜리 한 편 · 막마다 한 줄 · 감정)
import {D36, DST, load21, n36of, okSun, sp36, rec36, chip, spark, head, endSeal, chev, mday, ym, day, w100, monOf, MONW, none36, fin, funnel36, eqBox, trSpark} from '/su/su-sonja.js';
import {base36, MIX36, EQ36, LEARN36, BY as BY36} from '/su/su-sonja-36.js'; // 꾀 칸 자료를 못 받은 날의 바탕 글(su21_s36.py 그대로) · 새 방식 셈(주문 1207-1347)
import {NAME as NM36, SAY as SAY36} from '/su/su-sonja-36.js'; // 꾸준 쪽 꾀 이름 · 고르는 회사(주문 1209-0841)
import {kkoePic, ridgePic, heroPic, brushBar, sonmuPic} from '/su/su-sonja-ink.js'; // 먹그림(주문 1116-0118 — 손무의 이야기: 제3장 꾀를 펼치다 · 제4장 성을 살피다 · 장부 · 병서)
import {kkoeTile, fold7, FOLD7, trPath, trOf, lose10} from '/su/su-sonja.js'; // 긴 줄 접기 한 틀(주문 1127-1714 · 첫 쪽 격언도 같은 틀 — 주문 1127-2148) · 꾀 칸 쌓인 값(꾀 탭 카드 꺾은선 — 정산 자료가 없을 때)
import {sunSec, trickSec, ok36} from '/su/su-sonja.js'; // 형세 · 서른여섯 꾀 칸을 첫 쪽에서 꾀 탭으로 옮김(주문 1129-1955 · 사장님 19:55 「어 고쳐」 — 지우지 않고 꾀 탭에서 똑같이)
import {stance3, STANCES} from '/su/su-stance.js'; // 세 태세(주문 1120-0728 · 꾀 쪽 맨 위 표지 — 주문 1120-0950)
import {picksOf, monthLow, dayCounts} from '/su/su-picks.js';
import {findBox} from '/su/su-find.js'; // 회사 찾기(주문 1120-1447 — 회사 탭 맨 위)
import {coSix, coGlance, coWork, coMoney, coWatch, coPast, coLinkSec} from '/su/su-coval.js'; // 회사 쪽 여섯 칸(주문 1130-1243 · C05)
import {seriesOf, sectorText, refillOf} from '/su/su-coval-core.js';
import {thenNowOf, w100Text} from '/su/su-note-core.js'; // 그때와 지금(주문 1130-1243 · 한눈에 7단 길 바로 아래)
import {BUY5, ruleOf, buyRule, qtyOf} from '/su/su-buy-core.js'; // 꾀가 사는 법 글 한 곳(주문 1202-2048 — 네 곳이 같이 씀 · 법 = 정산 자료 buy5)
import {preOf} from '/su/su-buy-core.js'; // 미리 찾은 예비 후보(주문 1207-0851 — 살 차례 맨 아래 · 화면에만)
import {WAY_NOW, wayEq} from '/su/su-way-now.js'; // 꾀가 회사를 찾는 셈 · 지금 방식 저장(주문 1207-1347 — 12월 7일 s36-v3 · 고치지 않음)
import {atLine, atDay} from '/su/su-buy-core.js'; // 사고판 때 말(주문 1204-0557 — 산 때 · 판 때를 줄마다 · 날마다 카드에)
import {WHEN_T, whenOf, whenHm, liveOfD, isLiveDay, heldLab} from '/su/su-when-core.js';
import {VIEW_API, OWNER_LS, PIN_LS, PIN_RE, VIEWS, VIEW_NAME, VIEW_DO, BTN_T, btnState, btnWait, btnUntil, btnNow, btnDone, btnSaved, TWO_W, twoRows, gapSay, twoCount, IF_T, ifOf, ifLead, ifPick, ifRealSub, ifShadowSub, ifGap, UP_T, upOf, upLine, upPeak, upRowT, upHead, upSoldT, soldWhy, whyCount, KID_T, kidSteps, CUT_T, cut6Of, cutName, cutLead, cutFrom, cutCount, cutNext, cutDd, cutBest, STOP_T, stopFrom, stopOf, stopHold} from '/su/su-view-core.js'; // STOP_T · stopOf = 사고팔기 멈춤(주문 1209-1418) // 두 장부 · 오늘 단추 · 어린이 말 · 판 까닭 한 곳(주문 1205-2005) // 정산 쪽 맨 위 「몇 시 값」 띠 · 들고 있는 것 값 이름(주문 1202-1241)
import {ledgerOf, ledFind, tradesOf, ledgerView, LEDGER_VIEWS, LEDGER_SPANS, LEDGER_RES, LEDGER_SORTS, LEDGER_PICK0, judgeOf, judgeLines, judgeTail, JUDGE_DAYS, sameAgeOf, sameText} from '/su/su-ledger-core.js'; // 장부(주문 1120-1705) · 장부에서 회사 찾기(주문 1120-1804) // 회사 쪽 값과 실적 · 더 알아보기(주문 1120-1447) // 여러 꾀가 고른 회사(주문 1120-0950) · 회사 쪽 날마다 고른 꾀 수(주문 1120-1040)
/** 그림 속 이야기 네 막(주문 1117-0102) — 큰 그림 바로 아래 · 그림이 그 막에 오면 그 줄이 밝아짐(꾸밈 sj-story) */
const storyOl = k => STORY36[k] ? h('ol', {class: 'sj-story', 'aria-label': STORY_TAG}, ...STORY36[k].map((t, i) => h('li', {'data-act': String(i + 1)}, h('b', {class: 'sj-actt', text: ACTS[i]}), h('span', {class: 'sj-actb', text: t})))) : null;

const CODE = /^[0-9A-Z]{6}$/;
export const KKOE = /^g(0[1-9]|[12]\d|3[0-6])$/;
const K36 = Object.freeze(Array.from({length: 36}, (_, i) => 'g' + String(i + 1).padStart(2, '0')));
const SETW = ['이김', '맞섬', '공격', '혼란', '연합', '패배'], ORD4 = ['첫째', '둘째', '셋째', '넷째', '다섯째', '여섯째']; // 여섯 묶음 머리 붓 글씨(묶음 이름은 자료 set 그대로)
const NF = new Intl.NumberFormat('ko-KR');
const coUrl = c => '/atlas/data/co/' + c + '.json';
/** 회사 쪽 새 판 자료(주문 1130-1243 · D04 ②) — 365곳만 있음 · 판 목록(manifest files)에 있는 회사만 받음(없는 회사에 404 를 부르지 않음) · co 값의 날짜 = days.json */
const DAYS_URL = '/atlas/data/days.json', VIEW_DIR = '/su/data/view/', VIEW_MF = VIEW_DIR + 'manifest.json'; // 손자병법 판(꾀 일곱 새 365곳 · 주문 1212-1409)
const viewOf = async (get, code) => { const mf = await Promise.resolve(get(VIEW_MF)).catch(() => null), key = 'stocks/' + code + '.json';
  return mf?.files && typeof mf.files === 'object' && Object.hasOwn(mf.files, key) ? Promise.resolve(get(VIEW_DIR + key)).catch(() => null) : null; };
/** 새 판 manifest — 바뀔 묶음(universeNext) · 지금 묶음(universeSet)의 빈자리 채우기 줄을 회사 쪽 알림이 씀(주문 1202-0214) · 같은 manifest 를 한 번만 받음(get 은 주소마다 한 번) */
const mfOf = async get => (await Promise.resolve(get(VIEW_MF)).catch(() => null)) ?? null;
/** 시장 회사 목록(mkt.json · 이름 n · 분야 i) — 손자병법 365곳 밖이고 회사 자료(co.c)가 빈 회사도 이름 · 분야로 쪽을 엶(주문 1212-1409 · 찾기와 같은 목록) */
const MKT_URL = '/atlas/data/mkt.json';
const mktRow = async (get, code) => { try { const m = await get(MKT_URL), C = m?.companies; const r = C && typeof C === 'object' && Object.hasOwn(C, code) ? C[code] : null; return r && typeof r === 'object' ? r : null; } catch { return null; } };

/* ── 자료 ── */
/** 꾀 칸 자료(su21-s36.json)가 쓸 만한가 — 이름 · 뜻 · 고르는 법 · 묶음이 서른여섯 모두 있음 */
const okG = g => !!g && g.schema === 'su21-s36-1' && Array.isArray(g.kinds) && g.kinds.length === 36 && g.kinds.every((k, i) => k === K36[i])
  && ['name', 'han', 'mean', 'say', 'set'].every(f => g[f] && K36.every(k => typeof g[f][k] === 'string' && g[f][k])) && !!g.lists && typeof g.lists === 'object';
/** 꾀 칸 자료 — 첫 화면 자료(su21.json)에 꾀 수(s36n)가 있을 때만 받음(없는 날 404 를 부르지 않음) · 못 받거나 꼴이 틀리면 바탕 글(오늘 고른 곳 0 · fallback) */
const g36Of = async (X, T) => { const g = n36of(T) != null ? await X.get(D36) : null; return okG(g) ? g : base36(); };
/** 덜 잃은 차례 — {k: {…기록, i: 차례}} · 형세가 없으면 빈 것 */
const rankOf = T => (okSun(T?.sun) && new Set(T.sun.rank.map(r => r.k)).size === 36 ? Object.fromEntries(T.sun.rank.map((r, i) => [r.k, {...r, i: i + 1}])) : {});
const kNo = k => +k.slice(1); // 제 몇 계
/** 돈 — 「196만 1,000원」 · 「4,500원」(억 · 만 자리) */
export const won = v => {
  if (!fin(v)) return '?';
  const a = Math.round(Math.abs(v)), e = Math.floor(a / 1e8), m = Math.floor((a % 1e8) / 1e4), r = a % 1e4;
  return [e ? NF.format(e) + '억' : '', m ? NF.format(m) + '만' : '', r || (!e && !m) ? NF.format(r) : ''].filter(Boolean).join(' ') + '원';
};
/** 늘고 준 말 — 「11만 4,000원 늘었어요」 · 「그대로예요」 */
export const moved = d => (!fin(d) ? '?' : Math.round(d) > 0 ? won(d) + ' 늘었어요' : Math.round(d) < 0 ? won(d) + ' 줄었어요' : '그대로예요');
const SHAPE = Object.freeze({up: '▲', dn: '▼', eq: '―', one: '○', none: '·'});
const SAID = Object.freeze({one: '아직 하루밖에 안 지났어요', none: '아직 산 적이 없어요'});

/** 정산 장부(su21-settle.json) → 산 셈 줄 — {day, k, code, name, buy, now, nowDay, cost, val, one}(지금 = 그 회사 가장 늦은 값 · 산 날 뒤 값이 없으면 아직 하루치) */
export function settleRows(D) {
  if (!D || !Array.isArray(D.buys) || !Array.isArray(D.kinds)) return [];
  const q = Number.isFinite(D.qty) ? D.qty : 10;
  const lv = d => (D.mk && fin(D.mk[d]) && D.mk[d] > 0 ? D.mk[d] : null); // 판 전체가 걸어온 길(주문 1123-2358 · 장부 잣대 1번 「시장과 나란히」)
  const hzOf = (i, dd, buy) => { // 같은 날수로(주문 1124-0226 · 장부 잣대 2번) — 산 뒤 1 · 5 · 20 장날의 값 · 그날 시장(판 전체) · 아직 안 지났으면 null
    const ts = D.hz?.days?.[dd], ps = D.hz?.p?.[i];
    return Array.isArray(ts) && Array.isArray(ps) ? ts.map((t, j) => (typeof t === 'string' && fin(ps[j]) && ps[j] > 0 ? {t, val: ps[j] * q, mv: lv(dd) && lv(t) ? buy * q * lv(t) / lv(dd) : null} : null)) : null; };
  return D.buys.map((b, i) => [b, i]).filter(([b]) => Array.isArray(b) && KKOE.test(D.kinds[b[1]] ?? '') && fin(b[3]) && b[3] > 0).map(([[dd, ki, code, buy], i]) => {
    const [now, nowDay] = Array.isArray(D.now?.[code]) && fin(D.now[code][0]) ? D.now[code] : [buy, dd], [name] = D.co?.[code] ?? [code];
    const l0 = lv(dd), l1 = lv(nowDay); // mv = 같은 날 같은 돈을 판 전체에 고르게 나눠 산 셈의 지금(그 회사 「지금」 날까지) · 길이 없으면 null
    return {day: dd, k: D.kinds[ki], code, name: name ?? code, buy, now, nowDay, cost: buy * q, val: now * q, one: !(nowDay > dd), mv: l0 && l1 ? buy * q * l1 / l0 : null, hz: hzOf(i, dd, buy)};
  });
}
/** 더함 — 산 돈 · 지금 · 늘고 준 돈 · 모양(모두 아직 하루치면 one · 늘고 줆은 반올림한 원으로) */
export function sumOf(rs) {
  const cost = rs.reduce((a, r) => a + r.cost, 0), val = rs.reduce((a, r) => a + r.val, 0), diff = val - cost, one = rs.length > 0 && rs.every(r => r.one);
  return {n: rs.length, days: new Set(rs.map(r => r.day)).size, cost, val, diff, one, st: !rs.length ? 'none' : one ? 'one' : Math.round(diff) > 0 ? 'up' : Math.round(diff) < 0 ? 'dn' : 'eq'};
}
/** 늘고 준 몫(산 돈에 견줘 · 백만에 하나까지) — 하루치 · 산 셈 없음은 null */
export const rateOf = g => (g.n && g.cost > 0 && !g.one ? Math.round((g.val - g.cost) / g.cost * 1e6) : null);
/** 값이 없어 못 센 산 셈 수 — 서른여섯 꾀(정산 자료 miss) · 돈 셈 · 기록장이 같이 씀(주문 1203-0144 · 사장님 2026-12-03(서울) 01:44 「어 적어」 — 물음 「다음으로, 기록장도 값이 없어 못 센 수를 적을까요?」의 답) */
export const missOf = D => K36.reduce((a, k) => a + (Number.isInteger(D?.miss?.[k]) && D.miss[k] > 0 ? D.miss[k] : 0), 0);
/** 꾀마다 — 서른여섯 모두(산 셈이 없는 꾀도) · 수익이 높은 차례(본질 8번 · 주문 1113-2224 「정산표에는 수익율이 높은 순으로」) · 같으면 꾀 차례 · 하루치 · 산 셈 없음은 맨 아래 */
export function settle36(D) {
  const rows = settleRows(D), by = new Map(K36.map(k => [k, []]));
  for (const r of rows) by.get(r.k)?.push(r);
  const K = K36.map(k => ({key: k, ...sumOf(by.get(k))}));
  K.sort((a, b) => (rateOf(a) === null) - (rateOf(b) === null) || (rateOf(b) ?? 0) - (rateOf(a) ?? 0) || K36.indexOf(a.key) - K36.indexOf(b.key));
  const miss = missOf(D);
  return {rows, K, T: sumOf(rows), miss, asOf: typeof D?.asOf === 'string' ? D.asOf : null};
}
const resText = g => (g.st === 'none' ? SAID.none : g.st === 'one' ? SAID.one : moved(g.diff));
const shapeI = st => h('i', {class: 'sj-shp sj-shp-' + st, 'aria-hidden': 'true', text: SHAPE[st] ?? ''});

/* ── 날마다 바뀐 차례(주문 1119-0243 · 사장님 2026-11-19(마카오) 02:43 「그 순위가 매일 매일 어떻게 변화하는지 잡스라면 어떻개 표현할까」 · 02:46 「응」
   — docs/design/settle-rank-2026-11-19/order-0243.txt) — 한 가지만 크게: 맨 위 한 줄(지금 맨 위 · 며칠째) · 줄마다 앞 장날보다 오르내린 칸 · 날짜를 누르면 자리를 바꾸는 위 열 ── */
/** 지난 날 차례(장부가 셈 · D.rk) + 지금 차례(settle36 · 이 쪽과 같은 셈) → {days, order, move(꾀 → 오른 칸 · 앞 날이 없으면 null), top(맨 위 며칠째), prevDay} · 앞 장날이 없으면 null */
export function rankMoves(D, K) {
  const R = D?.rk, today = typeof D?.asOf === 'string' ? D.asOf : null;
  if (!today || !R || !Array.isArray(R.days) || !Array.isArray(R.order) || R.days.length !== R.order.length || !K.some(x => rateOf(x) !== null)) return null;
  const days = [], order = [], ok = o => Array.isArray(o) && o.length === 36 && new Set(o).size === 36 && o.every(j => Number.isInteger(j) && j >= 0 && j < 36);
  R.days.forEach((d, i) => { if (typeof d === 'string' && d < today && ok(R.order[i])) { days.push(d); order.push(R.order[i]); } });
  if (!days.length) return null;
  const cur = K.map(x => K36.indexOf(x.key)), prev = order[order.length - 1];
  days.push(today); order.push(cur);
  let top = 1; for (let i = order.length - 2; i >= 0 && order[i][0] === cur[0]; i--) top++;
  return {days, order, top, prevDay: days[days.length - 2], move: new Map(K.map((x, i) => [x.key, prev.indexOf(K36.indexOf(x.key)) - i]))};
}
/* ── 쌓인 값 꺾은선(주문 1119-0829 · 사장님 2026-11-19(마카오) 08:29 「하루치는 알수 있으나 누적값을 알수가 없다 … 꺽기 그래프는 기존이 되어야 하고
   … 추적 시스템은 정말 소중한 데이타가 된다 … 탈무드에 지혜를 학습해」 · 08:43 「응」 — docs/design/settle-track-2026-11-19/order-0829.txt)
   랍비 아키바의 물방울(하루 한 방울보다 쌓인 값) — 꺾은선이 기본 그림 · 꾀마다 처음 넣은 100원이 날마다 얼마가 됐는지 · 지난 날은 날마다 기록(장부 · 지문으로 이은 줄) · 오늘은 이 쪽이 센 값 ── */
/** {days, w(날마다 꾀 차례대로 100원이 ○원 · 산 셈 없으면 null)} · 지난 날이 없으면 null */
export function trackOf(D, K) {
  const T = D?.tr, today = typeof D?.asOf === 'string' ? D.asOf : null;
  if (!today || !T || !Array.isArray(T.days) || !Array.isArray(T.w) || T.days.length !== T.w.length) return null;
  const days = [], w = [];
  T.days.forEach((d, i) => { const x = T.w[i]; if (typeof d === 'string' && d < today && Array.isArray(x) && x.length === 36) { days.push(d); w.push(x.map(v => (Number.isFinite(v) && v > 0 ? v / 1e4 : null))); } }); // w = 100원이 ○원 × 10000(주문 1119-1317)
  if (!days.length) return null;
  const by = new Map(K.map(x => [x.key, x]));
  days.push(today); w.push(K36.map(k => { const x = by.get(k); return x && x.n && x.cost > 0 ? 100 * x.val / x.cost : null; }));
  return {days, w};
}
/** 쌓인 값 꺾은선 그림 — hi = [[꾀, 'sj-trkt'(먹 진한 선) | 'sj-trkl'(남빛 선)]…] · 나머지 옅은 선 · 점선 = 처음 넣은 100원 · 강조 선 끝 점 */
function trackSvg(TK, hi) {
  const W = 340, H = 200, PX = 10, PT = 12, PB = 12, n = TK.days.length, all = TK.w.flat().filter(v => v != null), on = hi.map(([k]) => k);
  const lo = Math.min(100, ...all), up = Math.max(100, ...all), pad = Math.max(0.15, (up - lo) * 0.1), y0 = lo - pad, y1 = up + pad;
  const x = i => PX + (W - 2 * PX) * i / (n - 1), y = v => PT + (H - PT - PB) * (1 - (v - y0) / (y1 - y0)), f = v => Math.round(v * 10) / 10;
  const pts = j => TK.w.map((r, i) => (r[j] == null ? null : [f(x(i)), f(y(r[j]))])).filter(Boolean);
  const line = (j, cls) => { const p = pts(j); return p.length > 1 ? s('polyline', {points: p.map(q => q.join(',')).join(' '), class: cls}) : null; };
  const g = s('svg', {class: 'sj-trk', viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true', focusable: 'false'});
  g.append(s('path', {d: `M${PX} ${f(y(100))}H${W - PX}`, class: 'sj-trk0'}));
  K36.forEach((k, j) => { if (!on.includes(k)) { const p = line(j, 'sj-trkf'); if (p) g.append(p); } });
  for (const [k, cls] of hi) { const j = K36.indexOf(k), p = line(j, cls), e = pts(j).at(-1); if (p) g.append(p, s('circle', {cx: e[0], cy: e[1], r: 4.2, class: cls + 'e'})); }
  return g;
}
const trackDays2 = TK => h('p', {class: 'sj-trkd', 'aria-hidden': 'true'}, h('span', {text: mday(TK.days[0])}), h('span', {text: mday(TK.days[TK.days.length - 1])}));
/** 쌓인 값 꺾은선(정산 쪽) — 먹 진한 선 = 지금 위 세 꾀 · 남빛 선 = 지금 맨 아래 꾀 · 옅은 선 = 나머지 · 점선 = 처음 넣은 100원 · 글은 그림 밖(크게) */
function trackChart(TK, K, nameOf) {
  const n = TK.days.length, rated = K.filter(g => rateOf(g) !== null), top = rated.slice(0, 3).map(g => g.key), low = rated.length > 3 ? rated[rated.length - 1].key : null;
  const now = k => TK.w[n - 1][K36.indexOf(k)], say = k => '「' + nameOf(k) + '」 100원이 ' + w100(now(k) / 100 - 1);
  return h('figure', {class: 'sj-trkf-box', 'data-days': String(n), 'aria-label': '쌓인 값 꺾은선 · ' + mday(TK.days[0]) + '부터 ' + mday(TK.days[n - 1]) + '까지 · ' + [...top, low].filter(Boolean).map(say).join(' · ')},
    h('p', {class: 'sj-trkh', text: '처음 넣은 100원이 날마다 얼마가 됐는지 이었어요.'}),
    trackSvg(TK, [...(low ? [[low, 'sj-trkl']] : []), ...top.map(k => [k, 'sj-trkt'])]), trackDays2(TK),
    h('ul', {class: 'sj-trkg'}, ...top.map(k => h('li', {'data-m': 'top'}, h('i', {class: 'sj-trks sj-trks-t', 'aria-hidden': 'true'}), h('span', {text: say(k)}))),
      low ? h('li', {'data-m': 'low'}, h('i', {class: 'sj-trks sj-trks-l', 'aria-hidden': 'true'}), h('span', {text: say(low)})) : null),
    h('p', {class: 'sj-trkn', text: '진한 먹 선은 지금 위 세 꾀예요. 남빛 선은 지금 맨 아래 꾀예요.'}),
    h('p', {class: 'sj-trkn', text: '옅은 선은 나머지 꾀예요. 점선은 처음 넣은 100원이에요.'}));
}
/** 이 꾀의 쌓인 값 꺾은선(꾀 쪽 제4장 · 주문 1119-1005 · 사장님 2026-11-19(마카오) 10:05 「응」 — 물음 「꾀 쪽에도 그 꾀의 쌓인 값 꺾은선을 보여 줄까요?」)
 *  먹 진한 선 = 이 꾀 · 옅은 선 = 다른 꾀 서른다섯 · 점선 = 처음 넣은 100원 · 이 꾀에 산 셈이 없으면 그리지 않음 */
export function kkoeTrack(TK, k) {
  const n = TK?.days?.length ?? 0, v = n ? TK.w[n - 1][K36.indexOf(k)] : null;
  if (n < 2 || v == null || TK.w.filter(r => r[K36.indexOf(k)] != null).length < 2) return null;
  return h('figure', {class: 'sj-trkf-box sj-ktrk', 'data-days': String(n), 'aria-label': '이 꾀의 쌓인 값 꺾은선 · ' + mday(TK.days[0]) + '부터 ' + mday(TK.days[n - 1]) + '까지 · 처음 넣은 100원이 지금 ' + w100(v / 100 - 1)},
    h('p', {class: 'sj-trkh', text: '이 꾀의 100원이 날마다 얼마가 됐는지 선으로 이었어요.'}),
    trackSvg(TK, [[k, 'sj-trkt']]), trackDays2(TK),
    h('p', {class: 'sj-trkv', text: '처음 넣은 100원이 지금 ' + w100(v / 100 - 1) + '이에요.'}),
    h('p', {class: 'sj-trkn', text: '진한 선이 이 꾀예요. 옅은 선은 다른 꾀예요. 점선은 처음 넣은 100원이에요.'}));
}
/** 꾀 줄마다 쌓인 값 작은 꺾은선(이미 있는 「한 달 꺾은선」 모양 그대로 — 처음 100원 점선 · 끝 점 늘면 먹 · 줄면 남빛) */
const trackSpark = (TK, k) => { const sp = TK ? TK.w.map(r => r[K36.indexOf(k)]).filter(v => v != null) : []; return sp.length > 1 ? spark(sp, 72, 26, 'sj-stsp') : null; };
/** 오르내린 칸 표 — ▲3 · ▼2 · ―(그대로) */
const mvMark = mv => h('span', {class: 'sj-stm', 'data-m': mv > 0 ? 'up' : mv < 0 ? 'dn' : 'eq', 'aria-hidden': 'true', text: mv > 0 ? '▲' + mv : mv < 0 ? '▼' + -mv : '―'});
const mvSay = mv => (mv > 0 ? '앞 장날보다 ' + mv + '칸 올랐어요' : mv < 0 ? '앞 장날보다 ' + -mv + '칸 내렸어요' : '앞 장날과 같은 자리예요');
/** 맨 위 한 줄 — 지금 맨 위 꾀 · 며칠째(이틀 넘게) 또는 앞 장날 몇 번째였는지 */
export const topSay = (M, nameOf) => {
  const k = K36[M.order[M.order.length - 1][0]], p = M.order[M.order.length - 2].indexOf(K36.indexOf(k));
  return '지금 맨 위는 「' + nameOf(k) + '」예요. ' + (M.top > 1 ? M.top + '일째 맨 위예요.' : mday(M.prevDay) + '에는 ' + (p + 1) + '번째였어요.');
};
/** 날마다 바뀐 차례 — 날짜 단추 · 처음부터 보기 · 위 열(날을 바꾸면 자리를 옮겨 감 · 움직임 줄이기면 바로) */
function rankRace(M, nameOf) {
  const N = 10, last = M.days.length - 1, ol = h('ol', {class: 'sj-drl'});
  const chips = M.days.map((d, i) => h('button', {type: 'button', class: 'sj-drd', 'aria-pressed': i === last ? 'true' : 'false', text: mday(d)}));
  const play = h('button', {type: 'button', class: 'sj-drp', text: '▶ 처음부터 보기'});
  const calm = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const draw = (i, anim) => {
    const was = new Map([...ol.children].map(li => [li.getAttribute('data-k'), li.getBoundingClientRect().top])), pv = i > 0 ? M.order[i - 1] : null;
    const rows = M.order[i].slice(0, N).map((j, r) => { const mv = pv ? pv.indexOf(j) - r : null;
      return h('li', {class: 'sj-drr', 'data-k': K36[j], 'aria-label': (r + 1) + '번째 · ' + nameOf(K36[j]) + (pv ? ' · ' + mvSay(mv) : '')},
        h('span', {class: 'sj-drn', 'aria-hidden': 'true', text: String(r + 1)}), h('b', {class: 'sj-drk', text: nameOf(K36[j])}), pv ? mvMark(mv) : null); });
    ol.replaceChildren(...rows);
    chips.forEach((c, x) => c.setAttribute('aria-pressed', x === i ? 'true' : 'false'));
    if (anim && !calm()) for (const li of rows) { const b = was.get(li.getAttribute('data-k')), a = li.getBoundingClientRect().top;
      li.animate(b == null ? [{opacity: 0, transform: 'translateY(28px)'}, {opacity: 1, transform: 'none'}] : [{transform: 'translateY(' + (b - a) + 'px)'}, {transform: 'none'}], {duration: 560, easing: 'cubic-bezier(.2,.7,.2,1)'}); }
  };
  let tm = null; const stop = () => { if (tm) { clearTimeout(tm); tm = null; } };
  chips.forEach((c, i) => c.addEventListener('click', () => { stop(); draw(i, true); }));
  play.addEventListener('click', () => { stop(); let i = 0; draw(0, true); const go = () => { i++; if (i > last) { tm = null; return; } draw(i, true); tm = setTimeout(go, 1400); }; tm = setTimeout(go, 1400); });
  draw(last, false);
  return h('section', {class: 'sj-sec sj-dr', 'aria-label': '날마다 바뀐 차례', 'data-days': String(M.days.length)},
    head('셈', '둘째 장', h('h2', {class: 'sj-h2'}, h('span', {class: 'sj-brush', text: '날마다 바뀐 차례'}))),
    h('p', {class: 'sj-drt', text: '날짜를 누르면 그날 차례로 바뀌어요. 위 열 가지만 보여요.'}),
    h('div', {class: 'sj-drds'}, ...chips), play, ol);
}

/* ── 쪽 틀 ── */
/** 맨 위 「몇 시 값」 띠(주문 1202-1241) — 작은 머리 「지금 값 · ○월 ○일」 · 큰 글 「오후 1시 1분」(장날 낮 그때 값) 또는 「마지막 값」 · 한 줄 풀이 · 날을 모르면 null */
function whenSec(D) {
  const w = whenOf(D); if (!w) return null;
  return h('section', {class: 'sj-sec sj-when', 'data-live': w.live ? '1' : '0', 'data-day': w.day, 'aria-label': WHEN_T.aria},
    h('p', {class: 'sj-whenk'}, s('svg', {class: 'sj-wheni', viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false'}, s('circle', {cx: 12, cy: 12, r: 9}), s('path', {d: 'M12 7v5l3.5 2'})), h('span', {text: w.kick})),
    h('p', {class: 'sj-whenb'}, h('b', {text: w.big})),
    h('p', {class: 'sj-whens', text: w.say}));
}
/** 사고팔기 멈춤 띠(주문 1209-1418 · 이해한 것 7번 「기록 탭 맨 위에 「사고팔기를 멈췄어요」를 크게」) — 쪽 맨 위 · 큰 글 · 언제부터 · 진짜 장부 · 견주는 장부 · 먹색(빨강 · 파랑 없음) */
function haltSec(E) {
  return h('section', {class: 'sj-sec sj-halt', 'data-day': E.day, 'data-hm': E.hm, 'aria-label': STOP_T.aria},
    h('p', {class: 'sj-haltk'}, s('svg', {class: 'sj-halti', viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false'}, s('rect', {x: 6, y: 5, width: 4, height: 14, rx: 1.5}), s('rect', {x: 14, y: 5, width: 4, height: 14, rx: 1.5})), h('b', {text: STOP_T.big})),
    h('p', {class: 'sj-halts', text: stopFrom(E)}), h('p', {class: 'sj-halts', text: STOP_T.real}), h('p', {class: 'sj-halts', text: STOP_T.cmp}));
}
/** 쪽 하나 — 머리 줄 · main(쪽 이름 data-page) · 이야기 막대 · 탭 · 풀이 없이 남은 어려운 낱말 셈(main data-hard)
 *  halt = 사고팔기 멈춤(주문 1209-1418) — 기록 탭(4) · 견줌(6) 쪽은 정산 자료(when)에서 저절로 · 그 밖은 쪽이 넘김(사고팔 · 판 회사 · 7단 길) */
function frame({title, page, kids, step = null, next = null, tab = -1, rec = null, lc = null, attrs = {}, when = null, halt = null}) {
  const H = halt ?? ((tab === 4 || tab === 6) && when ? stopOf(when) : null);
  const main = h('main', {class: 'sj-page sj-sub', 'data-page': page, ...attrs}, H ? haltSec(H) : null, when ? whenSec(when) : null, ...kids); // when = 정산 자료 — 맨 위 「몇 시 값」 띠(주문 1202-1241)
  const c = main.cloneNode(true); for (const e of c.querySelectorAll('svg, [aria-hidden="true"], [data-proper]')) e.remove();
  const left = hardLeft(c.textContent ?? '', []); main.dataset.hard = String(left.length); main.dataset.hardWords = left.join(','); main.dataset.glossed = '';
  return {title, dom: [topBar(), toolBar(), rec == null ? null : recNav(rec), main, dockNav(step, next), tabNav(tab, lc)].filter(Boolean)}; // 도구 줄(글씨 크게 · 읽어 주기 · 주문 1130-0209) // 기록 탭 쪽은 맨 위 갈래 줄(주문 1124-1942)
}
/** 쪽 머리 — 걸음 · 작은 머리 글 · 큰 제목(도장) · 말씀 · 읽어 줄 한 줄 */
function pageHead({step = null, dd = null, kick, h1, proper = false, seal = null, sealDn = false, quote = null, say = null, pic = null, more = [], top = null}) {
  return h('section', {class: 'sj-sec sj-ph', 'aria-label': h1},
    step ? stepTag(step, dd) : null,
    h('p', {class: 'sj-k', text: kick}),
    top, // 맨 위 표지(주문 1120-0950 — 오늘 세 태세 가운데 이 꾀의 자리)
    h('div', {class: 'sj-today'}, h('h1', {class: 'sj-h1', ...(proper ? {'data-proper': ''} : {})}, h('b', {class: 'sj-land', text: h1})),
      seal ? h('span', {class: 'sj-seal sj-seal-big ' + (sealDn ? 'sj-seal-dn' : 'sj-seal-up'), 'aria-hidden': 'true', text: seal}) : null),
    pic,
    quote ? h('blockquote', {class: 'sj-q'}, h('p', {text: '「' + quote[0] + '」'}), h('cite', {text: quote[1]})) : null,
    say ? h('div', {class: 'sj-says'}, h('p', {class: 'sj-do', 'data-say': '', text: say})) : null, // 손무 얼굴 칸은 첫 쪽에만(주문 1120-0001 · 참모 m02 「되풀이 칸」 — 쪽마다 같은 얼굴 · 그림 뜻을 지우고 말 글만) // 손무가 들려주는 한 줄(이야기의 한 사람) · 맨 위 그림 뜻
    ...more);
}
const goLink = (href, t) => h('a', {class: 'sj-go', href}, h('span', {text: t}), h('i', {'aria-hidden': 'true', text: '›'}));
const gotOf = S => (S?.fetchedAt ? kstText(S.fetchedAt) : null);
/** 자료를 못 받은 쪽 · 없는 쪽 — 같은 판 · 처음으로 */
function missPage(X, title, say, retry = false) { // retry = 자료를 못 받은 쪽 — 큰 제목 「받지 못했어요」 · 다시 받기 단추(주문 1202-1543)
  return frame({title, page: 'miss', tab: -1, lc: X.cur?.()?.code ?? null, attrs: retry ? {'data-retry': ''} : {}, kids: [pageHead({kick: NAME, h1: retry ? '받지 못했어요' : '찾지 못했어요', say}), h('section', {class: 'sj-sec'}, retry ? retryBtn() : null, goLink('#/', '처음으로 · 오늘 시장 보기')), endSec(NEED_DAY)]});
}
const NEED_DAY = '확인 필요';

/* ── 꾀 한 줄(꾀 모음 · 회사 쪽) ── */
function kkoeRow(g, k, r, extra = null) {
  return h('li', {class: 'sj-kr', 'data-k': k, 'data-rank': r ? String(r.i) : null},
    meanCap(PIC[k]), kkoeTile(k, g.name[k], 'sj-kpic', 120, 90), // 그림 뜻 한 줄 → 꾀 그림(주문 1116-1313)
    h('a', {class: 'sj-ka', href: '#/k/' + k, 'aria-label': kNo(k) + '번째 꾀 · ' + g.name[k] + (r ? ' · 오늘 덜 잃은 차례 ' + r.i + '번째' : '')},
      h('span', {class: 'sj-kno', text: kNo(k) + '번째 꾀'}),
      h('span', {class: 'sj-kt'}, h('b', {text: g.name[k]}), h('span', {class: 'sj-khan', text: g.han[k]})),
      r ? h('span', {class: 'sj-krk', text: r.i + '번째'}) : null, h('i', {'aria-hidden': 'true', text: '›'})), // 「○위」 대신 「○번째」(쓰지 않을 말 「1위」 — 수익 순위로 읽히지 않게)
    trSpark(g, k), // 쌓인 값 작은 꺾은선 — 누르지 않아도(주문 1119-1317)
    h('p', {class: 'sj-kmean', text: g.mean[k]}), extra);
}

/* ── 꾀 모음(#/k) ── 요즘 많이 오른 차례(주문 1126-1752 · 사장님 2026-11-26(서울) 17:52 「꾀 탭에서 말이야 여러 꾀가 상황에 꾀를 나타내게 되어 있다 그걸 요즘 상승률 순위에
   순으로 배치하라 1위부터 36위까지 그리고 매일 그 순위에 등락을 화살표로 표기하라 7일 자료를 말이야」 — docs/design/kkoe-rank-2026-11-26/order-1752.txt)
   차례 = 정산 장부(su21-settle.json)에서 꾀마다 처음 넣은 100원이 지금 얼마가 됐는지(정산 쪽과 같은 셈 settle36 — 본질 8번 · 주문 1113-2224 「수익율이 높은 순으로」) · 1등부터 36등(「1위」는 쓰지 않을 말)
   줄마다 앞 장날보다 오르내린 칸(▲ · ▼ · ―) + 지난 7일 날마다 오르내린 칸 · 날마다 차례 = 장부가 적은 차례(D.rk) + 오늘 차례(rankMoves · 정산 쪽과 같음) · 산 셈이 아직 없으면 옛 여섯 묶음 그대로 */
const WEEK = 7;
/** 지난 7일 날마다 오르내린 칸 — [{day, mv}] (mv = 앞 장날 차례 − 그날 차례 · 늘면 오름) · 앞 날이 없으면 null */
export const weekOf = (M, k) => { if (!M || !Array.isArray(M.order) || M.order.length < 2) return null; const j = K36.indexOf(k), rk = M.order.map(o => o.indexOf(j) + 1), out = [];
  for (let i = Math.max(1, rk.length - WEEK); i < rk.length; i++) if (rk[i] > 0 && rk[i - 1] > 0) out.push({day: M.days[i], mv: rk[i - 1] - rk[i]});
  return out.length ? out : null; };
const wkSay = mv => (mv > 0 ? mv + '칸 오름' : mv < 0 ? -mv + '칸 내림' : '그대로');
/* ── 꾀 한 줄 카드(주문 1130-1243 · C04 「꾀 탭 한눈 설계」 제안 1 · 사장님 2026-11-30 승인) — 옛 꾀 줄 하나 359px(그림 뜻 · 꾀 그림 · 이름 · 값 줄 · 7일 줄 · 뜻)를 카드 한 장(약 97px)으로
   카드 한 장 = 누르는 곳 하나(#/k/gNN) · 첫 줄 「1등」 · 이름 · 「114.1원 ›」(늘어난 값 빨강 · 줄어든 값 파랑 — 빨강은 늘어난 값에만) · 둘째 줄 뜻 한 줄(넘치면 「…」)
   · 셋째 줄 쌓인 값 꺾은선(서른여섯 꾀 같은 눈금) · 「7일」 지난 날 세모(숫자 없이) · 오늘 오르내린 칸(▲2 — 주문 1126-1752 「7일 자료 화살표」 그대로)
   꾀 그림 · 그림 뜻 · 꾀 이름 읽기(한자 이름)는 꾀 쪽(#/k/gNN 맨 위 그림 · 말씀 밑 이름)에 그대로 있음 — 지우지 않고 옮김 · 세모는 차례가 오르내린 것에만(돈은 색과 숫자) */
const mvT = mv => (mv > 0 ? '▲' + mv : mv < 0 ? '▼' + -mv : '―'), mvM = mv => (mv > 0 ? 'up' : mv < 0 ? 'dn' : 'eq');
const TRI = Object.freeze({up: 'M1 11L6 2L11 11Z', dn: 'M1 2L11 2L6 11Z', eq: 'M1 6.5H11'});
/** 지난 날 오르내림 — 앞 날들은 세모 그림만(글이 아님 · 숫자 없이) · 오늘은 굵은 글(▲2) · 날마다 data-day · data-mv(검사가 읽음) · 뜻은 카드 이름표(aria-label)에 */
function weekStrip(W) {
  const last = W[W.length - 1], past = W.slice(0, -1);
  return h('span', {class: 'sj-kcw', 'aria-hidden': 'true', 'data-n': String(W.length)},
    h('span', {class: 'sj-kcwk', text: W.length + '일'}),
    past.length ? h('span', {class: 'sj-kcwl'}, ...past.map(w => h('span', {class: 'sj-kcwa', 'data-m': mvM(w.mv), 'data-day': w.day, 'data-mv': mvT(w.mv)},
      s('svg', {viewBox: '0 0 12 13', width: 12, height: 13, 'aria-hidden': 'true', focusable: 'false'}, s('path', {d: TRI[mvM(w.mv)]}))))) : null,
    h('b', {class: 'sj-kcd', 'data-m': mvM(last.mv), 'data-day': last.day, 'data-mv': mvT(last.mv), text: mvT(last.mv)}));
}
/** 카드 꺾은선 바탕 — 정산 쌓인 값(TK · 오늘 값까지 · 카드 값과 같은 셈)이 있으면 그것, 없으면 꾀 칸 쌓인 값(g.tr) · 서른여섯 꾀 같은 눈금 [낮은 값, 높은 값] */
function cardSparks(g, K, TK) {
  const by = new Map(K.map(x => { const j = K36.indexOf(x.key), sp = TK ? TK.w.map(r => r[j]).filter(v => v != null) : trOf(g, x.key) ?? [];
    return [x.key, sp.length > 1 && sp.every(v => fin(v) && v > 0) ? sp : null]; }));
  const all = [...by.values()].filter(Boolean).flat();
  return {of: k => by.get(k) ?? null, rng: all.length ? [Math.min(...all), Math.max(...all)] : null};
}
/* ── 한눈 띠(주문 1130-1243 · C04 제안 2) — 쪽 맨 위: 날 · 가짜 돈 · 한 줄 설명 · 막대 서른여섯(늘어난 꾀 빨강 위 · 줄어든 꾀 파랑 아래 · 차례 그대로) · 「늘어난 꾀 ○ · 줄어든 꾀 ○ ›」
   큰 책 그림 · 긴 말(셈 풀이 · 세모 풀이 · 말씀)은 띠 아래 「이렇게 셌어요」 서랍으로 옮김(지우지 않음) · 「줄어든 꾀 ○ ›」 = 서랍(8등부터)을 열고 첫 줄어든 카드로 내려감(주소는 그대로) */
function glanceBand(K, asOf, w = null) { // w = 맨 위 「몇 시 값」(whenOf · 주문 1202-1248 ①) — 장날 낮이면 띠 날 줄에 그때 시각
  const R = K.filter(x => rateOf(x) !== null), nUp = R.filter(x => x.st === 'up').length, nDn = R.filter(x => x.st === 'dn').length;
  const W = 340, H = 48, PX = 2, ds = R.map(x => rateOf(x) / 1e4), mU = Math.max(0, ...ds), mD = Math.max(0, ...ds.map(d => -d)), sc = mU + mD > 0 ? (H - 6) / (mU + mD) : 0, y0 = 3 + mU * sc;
  const bw = R.length ? (W - 2 * PX) / R.length : 0, f = v => Math.round(v * 10) / 10;
  const svg = s('svg', {class: 'sj-kgb', viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false'});
  svg.append(s('path', {d: `M0 ${f(y0)}H${W}`, class: 'sj-kgb0'}));
  R.forEach((x, i) => { const d = ds[i], hh = Math.max(1.5, Math.abs(d) * sc); svg.append(s('rect', {x: f(PX + i * bw + bw * 0.12), y: f(d >= 0 ? y0 - hh : y0), width: f(bw * 0.76), height: f(hh), rx: 1, class: 'sj-kgbb', 'data-st': x.st})); });
  const low = nDn ? h('button', {type: 'button', class: 'sj-kgdn', text: '줄어든 꾀 ' + nDn + ' ›'}) : h('span', {class: 'sj-kgdn0', text: '줄어든 꾀 0'});
  if (nDn) low.addEventListener('click', e => { const main = e.currentTarget.closest('main'), li = main?.querySelector('section.sj-krank li.sj-krr[data-st="dn"]'); if (!li) return;
    const ol = li.closest('ol'), b = ol?.id ? main.querySelector('button.sj-f7b[aria-controls="' + ol.id + '"]') : null;
    if (b && ol.hasAttribute('data-fold') && !ol.hasAttribute('data-open') && li.getBoundingClientRect().height === 0) b.click(); // 접힌 서랍(8등부터)을 먼저 엶
    li.scrollIntoView({block: 'start'}); li.querySelector('a')?.focus({preventScroll: true}); });
  return h('div', {class: 'sj-kg', 'data-up': String(nUp), 'data-dn': String(nDn)},
    h('p', {class: 'sj-kgd', text: (w?.live ? mday(w.day) + ' ' + w.big + ' 값 · ' : mday(asOf) ? mday(asOf) + ' · ' : '') + '가짜 돈'}),
    h('p', {class: 'sj-kgl', 'data-say': '', text: '꾀마다 처음 넣은 100원이 지금 얼마인지 셌어요.'}),
    h('div', {class: 'sj-kgbox', role: 'img', 'aria-label': '서른여섯 꾀 가운데 늘어난 꾀 ' + nUp + ' · 줄어든 꾀 ' + nDn}, svg),
    h('p', {class: 'sj-kgn'}, h('span', {class: 'sj-kgup', text: '늘어난 꾀 ' + nUp}), low));
}
function rankCard(g, x, i, M, SP) {
  const k = x.key, v = rateOf(x), W = weekOf(M, k), mv = M ? M.move.get(k) : null, sp = SP.of(k), val = v !== null ? w100(v / 1e6) : null;
  const say = [(i + 1) + '등', g.name[k], val ? '처음 넣은 100원이 지금 ' + val : resText(x), mv != null ? mvSay(mv) : null,
    ...(W ? ['지난 ' + W.length + '일 차례', ...W.map(w => (mday(w.day) ?? '') + ' ' + wkSay(w.mv))] : [])].filter(Boolean).join(' · ');
  return h('li', {class: 'sj-krr sj-kc', 'data-k': k, 'data-rank': String(i + 1), 'data-st': x.st},
    h('a', {class: 'sj-kca', href: '#/k/' + k, 'aria-label': say, 'data-sayk': say.replace(/^\d+등 · /, '')}, // data-sayk = 등을 뺀 이름표(줄 세우는 단추가 등만 바꿔 다시 붙임)
      h('span', {class: 'sj-kcr', text: (i + 1) + '등'}),
      h('b', {class: 'sj-kcn', text: g.name[k]}),
      h('span', {class: 'sj-kcv', 'data-st': x.st}, val ? h('span', {class: 'sj-kcvv', text: val}) : null, h('i', {'aria-hidden': 'true', text: '›'})),
      h('span', {class: 'sj-kcm', text: g.mean[k]}),
      h('span', {class: 'sj-kcf'}, sp ? spark(sp, 56, 24, 'sj-kcsp', SP.rng) : null, W ? weekStrip(W) : null, val ? null : h('span', {class: 'sj-kcx', text: resText(x)})),
      h('span', {class: 'sj-kcy', hidden: true}))); // 다른 차례로 세울 때 셋째 줄(그 차례의 까닭 — 줄 세우는 단추가 채움)
}
/* ── 줄 세우는 단추(주문 1130-1243 · C04 제안 3) — 많이 오른 차례(처음) · 덜 잃은 차례(형세 자료 sun.rank · 없는 날 단추 없음) · 오늘 고른 꾀(꾀마다 고른 회사 수 s36n · 0곳은 맨 아래 · 없는 날 단추 없음)
   누르면 주소는 그대로이고 줄만 바뀜 · 카드 셋째 줄이 그 차례의 까닭(「열 번 가운데 ○ 번 잃었어요」 · 「회사 ○곳」)으로 바뀜 · 값(100원이 ○원)은 그대로 · 위 일곱 펼침 · 나머지 서랍도 그대로 */
const SORTS = Object.freeze([['up', '많이 오른 차례'], ['sun', '덜 잃은 차례'], ['pick', '오늘 고른 꾀']]);
function sortBar(ol, K, RB, T) {
  const n36 = n36of(T) != null ? T.s36n : null, sunOk = K36.every(k => Number.isInteger(RB[k]?.i));
  const modes = SORTS.filter(([m]) => m === 'up' || (m === 'sun' && sunOk) || (m === 'pick' && !!n36));
  if (modes.length < 2) return null;
  const base = K.map(x => x.key), pos = new Map(base.map((k, i) => [k, i])), nOf = k => Math.min(7, n36?.[k] ?? 0);
  const orderOf = m => (m === 'sun' ? [...base].sort((a, b) => RB[a].i - RB[b].i) : m === 'pick' ? [...base].sort((a, b) => nOf(b) - nOf(a) || pos.get(a) - pos.get(b)) : base);
  const why = (m, k) => (m === 'sun' ? lose10(RB[k]) ?? '지난 기록이 없어요.' : m === 'pick' ? (nOf(k) > 0 ? '회사 ' + nOf(k) + '곳' : '오늘 고른 회사가 없어요.') : null);
  const bs = modes.map(([m, t]) => h('button', {type: 'button', class: 'sj-ksob', 'data-sort': m, 'aria-pressed': m === 'up' ? 'true' : 'false', text: t}));
  const go = m => {
    const by = new Map([...ol.children].map(li => [li.getAttribute('data-k'), li]));
    orderOf(m).forEach((k, i) => { const li = by.get(k); if (!li) return; ol.append(li);
      const a = li.querySelector('a.sj-kca'), r = li.querySelector('.sj-kcr'), f = li.querySelector('.sj-kcf'), y = li.querySelector('.sj-kcy'), t = why(m, k);
      if (r) r.textContent = (i + 1) + '등';
      if (f) f.hidden = !!t;
      if (y) { y.hidden = !t; y.textContent = t ?? ''; }
      if (a?.dataset.sayk) a.setAttribute('aria-label', (i + 1) + '등 · ' + a.dataset.sayk + (t ? ' · ' + t : '')); });
    ol.setAttribute('data-sort', m);
    bs.forEach(b => b.setAttribute('aria-pressed', b.dataset.sort === m ? 'true' : 'false'));
  };
  bs.forEach(b => b.addEventListener('click', () => go(b.dataset.sort)));
  return h('div', {class: 'sj-kso', role: 'group', 'aria-label': '줄 세우는 법', 'data-n': String(bs.length)}, ...bs);
}
/** 꾀가 회사를 찾는 셈 · 지금 방식(주문 1207-1347 · 사장님 2026-12-07(서울) 13:40 「어떻게 수학적으로 찾는지 각 꾀마다 나열을 해봐 꾀 칸에 말이야 … 지금현재 찾고 있는 방식도 꾀 탭에 지금방식에 저장 시켜줘」 · 13:47 「응」)
 *  꾀 탭 「여러 꾀가 고른 회사 보기」 아래 — 지금 방식 = su-way-now.js WAY_NOW(12월 7일 저장 · 고치지 않음 · 새 방식이 더 못하면 되돌릴 바탕) · 걸음 넷 · 꾀마다 점수 식 서른여섯(서랍) */
export const WAY_T = Object.freeze({h2: '꾀가 회사를 찾는 셈', lead: '365곳 가운데 꾀마다 이렇게 찾아요. 이제 새 방식으로 사요. 지금 방식도 저장해 두고 견줘요.', now: '지금 방식',
  steps: Object.freeze(['소거 열 가지로 믿을 만한 값만 남겨요.', '꾀 뜻을 일곱 쪽에서 맞대 봐요.', '흉내 내 보기를 2천 번 해서 우연이 아닌지 봐요.', '꾀 점수가 높은 곳부터 일곱 곳까지 골라요.']),
  eq: '점수 식의 이름은 365곳 안 차례예요. 더하면 클수록, 빼면 작을수록 점수가 높아요.', back: '새 방식이 더 못하면 이 방식으로 되돌릴 수 있어요.', more: '꾀마다 점수 식 서른여섯 보기',
  nw: '새 방식', nwSub: '지금 이 셈으로 사요', nw1: '지난 기록으로 200만 번 시험해서 꾀마다 셈을 골랐어요.', vol: '사고판 양으로 고르는 다섯 꾀는 지난 기록에 사고판 양이 없어 그대로예요.',
  ch: '셈을 바꿨어요', same: '그대로예요', nwEq: '새 방식 — ', nowEq: '지금 방식 — '});
/** 새 방식 점수 식 글(주문 1207-1347) — 무게를 백으로 나눠 「×89」처럼 · 무게가 모두 같으면 지금 방식처럼 무게 없이 */
export const wayEqW = mx => { if (!Array.isArray(mx) || !mx.length) return null; const ws = mx.map(x => (Number.isFinite(x?.[2]) ? x[2] : 1)), sum = ws.reduce((a, w) => a + w, 0), same = ws.every(w => Math.abs(w - ws[0]) < 1e-9);
  return '점수 = ' + mx.map(([e, d], i) => (d === 1 ? (i ? '+ ' : '') : '− ') + (EQ36[e]?.[2] ?? e) + (same ? '' : ' ×' + Math.max(1, Math.round(ws[i] / sum * 100)))).join(' '); };
/** 오늘 두 방식이 고른 회사(정산 아닌 꾀 칸 자료 su21-s36.json lists · wayNow.lists) — 함께 · 새 방식만 · 지금 방식만(회사 번호 모음) */
export const wayCmp = G => { const L = G?.lists, W = G?.wayNow?.lists; if (!L || !W || G.wayNow.rule !== 's36-v3') return null;
  const codeOf = c => String(c?.code ?? c ?? ''), A = new Set(Object.values(L).flatMap(x => (Array.isArray(x) ? x.map(codeOf) : [])).filter(Boolean)), B = new Set(Object.values(W).flatMap(x => (Array.isArray(x) ? x.map(codeOf) : [])).filter(Boolean));
  const both = [...A].filter(c => B.has(c)).length; return {both, onlyNew: A.size - both, onlyNow: B.size - both}; };
/** 날마다 두 방식이 고른 회사(주문 1207-1847 · 사장님 2026-12-07(서울) 18:47 「응」 — 물음 「다음으로 꾀 탭에서 두 방식이 날마다 고른 회사를 볼 수 있게 할까요?」의 답)
 *  정산 자료 noon(새 방식 오후 2시 · 산 것) · noonW(지금 방식 같은 때 · 적기만 — su21_settle.mjs) · 같은 때 값인 날만 · 새 날 먼저 · 함께 · 새 방식만 · 지금 방식만 · 꾀 셋 이상(산 법 need)이 고른 곳 수 */
export const WAYD_T = Object.freeze({h: '날마다 두 방식이 고른 회사', sub: '오후 2시 고르기', lead: '오후 2시에 두 방식이 고른 회사를 날마다 적어요. 사는 것은 새 방식이에요. 지금 방식은 적기만 해요.',
  none: '12월 8일 오후 2시부터 날마다 적어요.', more: '회사 보기', onlyNew: '새 방식만 고른 회사', onlyNow: '지금 방식만 고른 회사', both: '함께 고른 회사', zero: '없어요',
  vs: '산 곳은 꾀마다 10주씩 그날 오후 3시 바로 전 값에 산 것으로 쳐요. 두 방식 모두 팔지 않고 마지막 값으로 맞대요.', wait: '장이 끝난 뒤 늘고 준 돈을 셈해요.', nw: '새 방식으로 산 곳은', nowIf: '지금 방식이었다면', noBuyNew: '새 방식으로 산 곳은 없어요', noBuyNow: '지금 방식이었다면 산 곳이 없어요', noPx: '값이 아직 없어요'}); // 늘고 준 돈(주문 1207-2030)
export function wayDays(D, need = 3) {
  const N = D?.noon, W = D?.noonW, DY = /^\d{4}-\d{2}-\d{2}$/;
  if (!N || !W || typeof N !== 'object' || typeof W !== 'object') return [];
  const cnt = g => { const m = new Map(); for (const [k, cs] of Object.entries(g && typeof g === 'object' ? g : {})) if (/^g(0[1-9]|[12]\d|3[0-6])$/.test(k) && Array.isArray(cs)) for (const c of new Set(cs.map(String))) if (/^[0-9A-Z]{6}$/.test(c)) m.set(c, (m.get(c) ?? 0) + 1); return m; };
  return Object.keys(W).filter(d => DY.test(d) && N[d] && W[d] && N[d].hm === W[d].hm).sort().reverse().map(d => {
    const a = cnt(N[d].g), b = cnt(W[d].g), buy = m => [...m.values()].filter(n => n >= need).length;
    return {d, hm: N[d].hm, both: [...a.keys()].filter(c => b.has(c)), onlyNew: [...a.keys()].filter(c => !b.has(c)), onlyNow: [...b.keys()].filter(c => !a.has(c)), buyNew: buy(a), buyNow: buy(b)};
  });
}
/** 늘고 준 돈 한 줄(주문 1207-2030) — 정산 자료 wayVs 한쪽 {lots, miss, cost, value, gain} · 산 곳이 없으면 · 값이 아직 없으면 그 말 · 100원 말은 모두 칸에만 */
const wayVsLine = (label, X, key, all = false) => { const st = !X || !(X.lots > 0) ? 'none' : stOfD(X.gain);
  const say = !X || (!(X.lots > 0) && X.miss > 0) ? label + ' ' + WAYD_T.noPx : !(X.lots > 0) ? (key === 'new' ? WAYD_T.noBuyNew : WAYD_T.noBuyNow) : label + ' ' + moved(X.gain);
  return h('p', {class: 'sj-res sj-kwdv', 'data-st': st, 'data-w': key, 'data-gain': X && X.lots > 0 ? String(X.gain) : ''}, st === 'none' ? null : shapeI(st), h('span', {text: say + (all && X && X.lots > 0 && X.cost > 0 ? ' · 100원이 ' + w100(X.value / X.cost - 1) + '이 됐어요' : '')})); };
/** 날마다 두 방식 칸 — 줄마다 날 · 때 · 수 · 꾀 셋 이상 · 서랍(회사 이름 — 이름은 data-proper) */
function wayDaysBox(D) {
  const need = ruleOf(D)?.next?.need ?? 3, R = wayDays(D, need), nm = c => (Array.isArray(D?.co?.[c]) && typeof D.co[c][0] === 'string' && D.co[c][0].trim() ? D.co[c][0].trim() : c);
  const names = cs => cs.map(nm).sort((x, y) => x.localeCompare(y, 'ko')).join(', ');
  const grp = (key, label, cs) => h('p', {class: 'sj-kwdg', 'data-g': key, 'data-n': String(cs.length)}, h('b', {text: label + ' ' + cs.length + '곳'}), cs.length ? h('span', {class: 'sj-kwdn', 'data-proper': '', text: names(cs)}) : h('span', {class: 'sj-kwdn', text: WAYD_T.zero}));
  const V = D?.wayVs && D.wayVs.rule === 'wayvs-v1' && D.wayVs.days && typeof D.wayVs.days === 'object' ? D.wayVs : null; // 늘고 준 돈(주문 1207-2030 · su21_settle.mjs wayVsOf)
  return h('div', {class: 'sj-kwnow sj-kwdays', 'data-n': String(R.length), 'data-need': String(need), 'data-vs': V ? String(V.all?.n ?? 0) : '0'},
    h('p', {class: 'sj-kwh'}, h('b', {text: WAYD_T.h}), h('span', {text: WAYD_T.sub})),
    h('p', {class: 'sj-kweq', text: WAYD_T.lead}),
    ...(R.length ? [h('p', {class: 'sj-kweq sj-kwdvs', text: WAYD_T.vs})] : []),
    ...(V && V.all?.n > 0 ? [h('div', {class: 'sj-kwdall', 'data-n': String(V.all.n)}, h('p', {class: 'sj-kwdd', text: mday(Object.keys(V.days).sort()[0]) + '부터 ' + mday(V.at) + '까지 모두'}),
      wayVsLine(WAYD_T.nw, V.all.new, 'new', true), wayVsLine(WAYD_T.nowIf, V.all.now, 'now', true))] : []),
    R.length ? h('ol', {class: 'sj-kwdl'}, ...R.map(r => h('li', {class: 'sj-kwd', 'data-day': r.d, 'data-both': String(r.both.length), 'data-new': String(r.onlyNew.length), 'data-now': String(r.onlyNow.length), 'data-bn': String(r.buyNew), 'data-bw': String(r.buyNow)},
      h('p', {class: 'sj-kwdd', text: mday(r.d) + '(' + glWk(r.d) + ') ' + hmKo(r.hm)}),
      h('p', {class: 'sj-kweq sj-kwdc', text: '함께 고른 곳 ' + r.both.length + '곳 · 새 방식만 ' + r.onlyNew.length + '곳 · 지금 방식만 ' + r.onlyNow.length + '곳'}),
      h('p', {class: 'sj-kweq sj-kwdb', text: '꾀 ' + (NW_KO[need] ?? need) + ' 이상이 함께 고른 곳은 새 방식 ' + r.buyNew + '곳, 지금 방식 ' + r.buyNow + '곳이에요.'}),
      ...(V?.days?.[r.d] ? [wayVsLine(WAYD_T.nw, V.days[r.d].new, 'new'), wayVsLine(WAYD_T.nowIf, V.days[r.d].now, 'now')] : [h('p', {class: 'sj-kweq sj-kwdw', text: WAYD_T.wait})]),
      h('details', {class: 'sj-drawer sj-kwdx'}, h('summary', {}, h('span', {class: 'sj-s1', text: WAYD_T.more}), chev()),
        grp('new', WAYD_T.onlyNew, r.onlyNew), grp('now', WAYD_T.onlyNow, r.onlyNow), grp('both', WAYD_T.both, r.both)))))
    : h('p', {class: 'sj-kweq sj-kwdnone', text: WAYD_T.none}));
}
const NW_KO = ['영', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
function waySec(g, G36 = null, D = null) {
  const W = WAY_NOW, ks = K36.filter(k => !BY36[k]), nL = ks.filter(k => LEARN36.kinds?.[k] === 'learned').length, cmp = wayCmp(G36);
  const ymd = d => (/^\d{4}-\d{2}-\d{2}$/.test(d ?? '') ? +d.slice(0, 4) + '년 ' + mday(d) : d);
  return h('section', {class: 'sj-sec sj-kway', 'aria-label': WAY_T.h2, 'data-rule': W.rule, 'data-saved': W.saved, 'data-mc': String(W.mc.runs * W.mc.paths), 'data-new': LEARN36.rule, 'data-total': String(LEARN36.total), 'data-learned': String(nL)},
    head('셈', '찾는 법', h('h2', {class: 'sj-h2'}, h('span', {class: 'sj-brush', text: WAY_T.h2}))),
    h('p', {class: 'sj-lead', text: WAY_T.lead}),
    h('div', {class: 'sj-kwnow sj-kwnew'},
      h('p', {class: 'sj-kwh'}, h('b', {text: WAY_T.nw}), h('span', {text: WAY_T.nwSub})),
      h('p', {class: 'sj-kweq sj-kwn1', text: WAY_T.nw1}),
      h('p', {class: 'sj-kweq sj-kwn2', text: ymd(LEARN36.from) + '부터 ' + ymd(LEARN36.to) + '까지의 기록이에요.'}),
      h('p', {class: 'sj-kweq sj-kwn3', text: ks.length + '가지 가운데 ' + nL + '가지는 셈을 바꿨어요. ' + (ks.length - nL) + '가지는 지금 셈이 더 나아 그대로예요.'}),
      h('p', {class: 'sj-kweq sj-kwn4', text: WAY_T.vol}),
      ...(cmp ? [h('p', {class: 'sj-kweq sj-kwcmp', 'data-both': String(cmp.both), 'data-new': String(cmp.onlyNew), 'data-now': String(cmp.onlyNow), text: '오늘 두 방식이 함께 고른 회사는 ' + cmp.both + '곳이에요. 새 방식만 고른 곳은 ' + cmp.onlyNew + '곳, 지금 방식만 고른 곳은 ' + cmp.onlyNow + '곳이에요.'})] : [])),
    h('div', {class: 'sj-kwnow'},
      h('p', {class: 'sj-kwh'}, h('b', {text: WAY_T.now}), h('span', {text: (mday(W.saved) ?? W.saved) + '에 저장했어요'})),
      h('ol', {class: 'sj-kwst'}, ...WAY_T.steps.map((t, i) => h('li', {'data-step': String(i + 1)}, h('span', {class: 'sj-kwsn', text: String(i + 1)}), h('span', {class: 'sj-kwst1', text: t})))),
      h('p', {class: 'sj-kweq', text: WAY_T.eq}), h('p', {class: 'sj-kwbk', text: WAY_T.back})),
    wayDaysBox(D), // 날마다 두 방식이 고른 회사(주문 1207-1847)
    h('details', {class: 'sj-drawer sj-kwmore'}, h('summary', {}, h('span', {class: 'sj-s1', text: WAY_T.more}), chev()),
      h('ol', {class: 'sj-kwl'}, ...K36.map((k, i) => { const ch = LEARN36.kinds?.[k] === 'learned';
        return h('li', {class: 'sj-kwr', 'data-k': k, 'data-way': ch ? 'learned' : 'now'}, h('span', {class: 'sj-kwn', text: String(i + 1)}), h('b', {class: 'sj-kwk', text: g.name?.[k] ?? k}),
          h('span', {class: 'sj-kwt', text: ch ? WAY_T.ch : WAY_T.same}), h('span', {class: 'sj-kwf', text: WAY_T.nwEq + (wayEqW(MIX36[k]) ?? '')}), h('span', {class: 'sj-kwo', text: WAY_T.nowEq + (wayEq(W, k) ?? '')})); }))),
    endSeal('셈'));
}
export async function vKkoeAll(X) {
  const [T, {S}, D] = await Promise.all([load21(X.get), X.base(), Promise.resolve(X.get(DST)).catch(() => null)]), g = await g36Of(X, T);
  const RB = rankOf(T), sun = okSun(T?.sun) ? T.sun : null;
  const ST = D && Array.isArray(D.buys) && Array.isArray(D.kinds) ? settle36(D) : null, K = ST ? ST.K : null, rated = !!K && K.some(x => rateOf(x) !== null), M = rated ? rankMoves(D, K) : null;
  const first = rated ? K[0].key : sun?.rank[0]?.k ?? null, quote = sun?.rankQ?.quote ? [sun.rankQ.quote, '손자병법 ' + (sun.rankQ.pian ?? '')] : null;
  const fig = h('figure', {class: 'sj-ink sj-herofig'}, meanCap(PM.book, 'figcaption'), heroPic('book')), tap = h('p', {class: 'sj-lead', text: rated ? '꾀 칸을 누르면, 그 꾀 그림과 뜻을 자세히 볼 수 있어요.' : '꾀 그림이나 이름을 누르면, 그 꾀를 자세히 볼 수 있어요.'}); // 차례 카드에는 그림이 없고 꾀 쪽에 있음(주문 1130-1243 C04)
  const nW = rated ? Math.max(0, ...K.map(x => weekOf(M, x.key)?.length ?? 0)) : 0, SP = rated ? cardSparks(g, K, trackOf(D, K)) : null; // 카드 꺾은선 — 서른여섯 꾀 같은 눈금
  // 셈 풀이 · 세모 풀이(옛 차례 칸 맨 위 긴 말) — 차례 칸 끝 「이렇게 셌어요」 서랍으로 옮김(주문 1130-1243 C04 제안 2 · 글은 그대로)
  const rule = rated ? h('p', {class: 'sj-rule', text: (ST.rows.length ? mday(ST.rows.map(r => r.day).sort()[0]) + '부터 ' : '') + '날마다 셌어요. ' + buyRule(ruleOf(D), qtyOf(D)) + ' 처음 넣은 100원이 가장 많이 늘어난 꾀가 1등이에요. 날마다 다시 줄을 세워요. 진짜 돈이 아니라 가짜 돈이에요.'}) : null;
  const legend = rated && M ? h('p', {class: 'sj-stmk', text: '▲는 지난 장날보다 차례가 올랐다는 뜻이에요. ▼는 내렸다는 뜻이에요. ―는 그대로예요.' + (nW ? ' 줄마다 지난 ' + nW + '일을 보여 줘요. 왼쪽 끝이 ' + mday(M.days[M.days.length - nW]) + '이에요. 오른쪽 끝이 ' + mday(M.days[M.days.length - 1]) + '이에요.' : '')}) : null;
  const kol = rated ? h('ol', {class: 'sj-krl sj-kcl', 'data-sort': 'up'}, ...K.map((x, i) => rankCard(g, x, i, M, SP))) : null;
  const body = rated ? [h('section', {class: 'sj-sec sj-krank', 'aria-label': '요즘 많이 오른 차례', 'data-n': String(K.length), 'data-days': String(nW)},
      head('차례', '첫째 장', h('h2', {class: 'sj-h2'}, h('span', {class: 'sj-brush', text: '요즘 많이 오른 차례'}))),
      sortBar(kol, K, RB, T), // 줄 세우는 단추(주문 1130-1243 C04 제안 3 · 자료가 없는 차례는 단추 없음)
      ...fold7(kol, (o, n) => (o + 1) + '등부터 ' + n + '등까지 더 보기'), // 꾀 한 줄 카드(주문 1130-1243 C04 제안 1) · 위 일곱 펼침 · 나머지 서랍(주문 1127-1714 그대로)
      fig, // 큰 책 그림은 카드 아래에 그대로 보임 — 꾀 탭 먹그림이 내려 보면 한 번 놂(주문 1116-0209 · 1129-1955 · 검사 ㉖) · 긴 말만 서랍으로
      h('details', {class: 'sj-drawer sj-how sj-kgmore'}, h('summary', {}, h('span', {class: 'sj-s1', text: '이렇게 셌어요'}), chev()), // 옛 맨 위 말씀 · 셈 풀이 · 세모 풀이(주문 1130-1243 C04 제안 2 — 첫 화면에 카드가 보이게 카드 아래 서랍으로)
        h('p', {class: 'sj-lead', text: '삼십육계는 옛날부터 전해 오는 꾀 서른여섯 가지예요. 요즘 많이 오른 차례로 1등부터 36등까지 놓았어요.'}), tap, rule, legend),
      endSeal('차례'))]
    : (() => { const sets = []; for (let i = 0; i < 6; i++) sets.push(K36.slice(i * 6, i * 6 + 6)); // 산 셈이 아직 없는 날 — 옛 여섯 묶음 그대로
      return sets.map((ks, i) => h('section', {class: 'sj-sec sj-kset', 'data-set': String(i + 1), 'aria-label': g.set[ks[0]]},
        head(SETW[i], ORD4[i] + ' 묶음', h('h2', {class: 'sj-h2'}, h('span', {class: 'sj-brush', text: g.set[ks[0]]})), i % 2 === 1),
        h('ol', {class: 'sj-kl'}, ...ks.map(k => kkoeRow(g, k, RB[k]))),
        endSeal(SETW[i]))); })();
  // 첫 쪽에서 옮겨 온 두 칸(주문 1129-1955) — 형세(자료가 없으면 제 바탕 글) → 꾀 칸(진짜 꾀 칸 자료가 첫 쪽과 같은 검사 ok36 을 통과할 때만 · 바탕 글 base36 으로는 그리지 않음)
  const s36 = n36of(T) != null ? await Promise.resolve(X.get(D36)).catch(() => null) : null, G36 = s36 && !s36.fallback && ok36(s36, T) ? s36 : null; // X.get 은 같은 주소를 한 번만 부름(g36Of 와 같은 약속)
  const t36 = T && G36 ? trickSec(G36, T) : null;
  // 꾀 칸의 「서른여섯 꾀 모두 보기」(#/k)는 이 쪽 자신 — 눌러도 주소가 같아 아무 일이 없던 것을, 위 차례(서른여섯 줄) 맨 위로 올려 보여 줌(칸 모양 · 주소는 첫 쪽과 같음)
  t36?.querySelector(':scope > a.sj-all')?.addEventListener('click', e => { const top = e.currentTarget.closest('main')?.querySelector(':scope > section.sj-krank, :scope > section.sj-kset'); if (!top) return; e.preventDefault(); top.scrollIntoView({block: 'start'}); });
  const homeTwo = T ? [sunSec(T), t36] : [];
  const kids = [
    rated ? pageHead({kick: '삼십육계 · 요즘 많이 오른 차례', h1: '병법 서른여섯 가지', seal: '꾀', quote, more: [glanceBand(K, ST.asOf, whenOf(D))]}) // 맨 위 한눈 띠(주문 1130-1243 C04 제안 2) — 큰 책 그림 · 긴 말은 차례 칸 끝 「이렇게 셌어요」 서랍(지우지 않고 옮김)
    : pageHead({kick: '삼십육계 · 여섯 묶음', h1: '병법 서른여섯 가지', seal: '꾀', quote,
      say: '삼십육계는 옛날부터 전해 오는 꾀 서른여섯 가지예요. 여섯 묶음에 꾀가 여섯 가지씩 있어요.' + (sun ? ' 지금 같은 ' + sun.name + '에서 덜 잃은 차례도 함께 적었어요.' : ''),
      more: [fig, tap]}),
    ...body,
    ...homeTwo, // 차례(또는 여섯 묶음) 바로 뒤 · 「여러 꾀가 고른 회사 보기」 앞(주문 1129-1955)
    h('section', {class: 'sj-sec sj-pkin'}, goLink('#/o', '여러 꾀가 고른 회사 보기')), // 주문 1120-0950
    waySec(g, G36, D), // 꾀가 회사를 찾는 셈 · 새 방식 · 지금 방식(주문 1207-1347 — 「여러 꾀가 고른 회사」 아래 · 검사 52 의 차례는 그대로)
    h('p', {class: 'sj-safe sj-sec', text: '꾀 이름과 뜻은 옛 책에 나온 그대로예요. 차례는 지난 기록으로 정했어요. 앞날을 맞히지 않고, 사고팔기를 권하지 않아요.'}),
    endSec(day(T?.asOf?.board), gotOf(S))];
  return frame({title: '서른여섯 꾀', page: 'kkoes', kids, tab: 1, lc: X.cur?.()?.code ?? null,
    next: first ? {href: '#/k/' + first, label: '맨 위 꾀는 어떤 꾀일까?'} : {href: '#/k/g01', label: '첫째 꾀는 어떤 꾀일까?'}});
}

/* ── 꾀 한 가지(#/k/g01 ~ g36) ── */
export async function vKkoe(X, k) {
  if (!KKOE.test(k)) return missPage(X, '꾀', '이 꾀를 찾지 못했어요.');
  const [T, D, {S}] = await Promise.all([load21(X.get), X.get(DST), X.base()]), g = await g36Of(X, T);
  const RB = rankOf(T), r = RB[k] ?? null, sun = okSun(T?.sun) ? T.sun : null, H = sun?.hist ?? null;
  const S3 = sun ? stance3(sun) : null, my = S3 ? STANCES.find(d => S3[d.st]?.k === k) ?? null : null; // 오늘 세 태세 가운데 이 꾀의 자리(주문 1120-0950)
  const L = (Array.isArray(g.lists[k]) ? g.lists[k] : []).filter(c => CODE.test(String(c?.code ?? ''))).slice(0, 7), bd = mday(g.asOf?.board), dd = mday(g.asOf?.data) ?? bd;
  const anySp = L.some(c => sp36(g, c.code)), vol = g.by?.[k] === 'vol';
  const ST = D && Array.isArray(D.buys) ? settle36(D) : null, me = ST?.K.find(x => x.key === k) ?? null, meAt = me ? ST.K.indexOf(me) + 1 : null
  const TK = ST ? trackOf(D, ST.K) : null; // 이 꾀의 쌓인 값(주문 1119-1005)
  const order = sun ? sun.rank.map(x => x.k) : K36, at = order.indexOf(k), prev = at > 0 ? order[at - 1] : null, nxt = at >= 0 && at < order.length - 1 ? order[at + 1] : null;
  const kids = [
    pageHead({step: 2, dd: bd, kick: '삼십육계 ' + kNo(k) + '번째 꾀 · ' + g.set[k], h1: g.name[k], seal: r ? '차례 ' + r.i : '꾀', sealDn: sun?.land === 'fall',
      quote: [g.mean[k], '삼십육계 ' + kNo(k) + '번째 꾀 ' + g.han[k]],
      pic: h('figure', {class: 'sj-ink sj-kfig'}, meanCap(PIC[k], 'figcaption'), kkoePic(k, {w: 390, h: 292, label: g.name[k] + ' 그림'}), storyOl(k)),
      top: my ? h('a', {class: 'sj-kst3', href: '#/', 'data-st': my.st}, h('span', {class: 'sj-tsg', text: my.tag}), h('span', {class: 'sj-kst3t', text: '오늘 ' + sun.name + '의 ' + my.tag + ' 꾀예요. ' + my.say + '로 골랐어요.'}), h('i', {'aria-hidden': 'true', text: '›'})) : null,
      say: sun ? (r?.n ? '한 달로 보면 ' + sun.name + '이에요. 예전에도 이런 시장인 날이 있었어요. 그때 이 꾀는 서른여섯 꾀 가운데 ' + r.i + '번째로 덜 잃었어요.' : '한 달로 보면 ' + sun.name + '이에요. 이 꾀는 지난 기록을 세지 못해서 맨 아래에 놓았어요.') : '오늘 시장 모습은 아직 세지 못했어요. 그래서 꾀를 원래 차례대로 놓았어요.'}),
    h('section', {class: 'sj-sec sj-kway', 'aria-label': '주식에서는 이렇게 골라요'},
      head('법', '첫째 장', h('h2', {class: 'sj-h2'}, h('span', {class: 'sj-brush', text: '주식에서는 이렇게 골라요'}))),
      h('p', {class: 'sj-lead', 'data-say': '', text: g.say[k]}),
      vol ? h('p', {class: 'sj-note', text: '이 꾀는 그날 사고판 양을 알아야 고를 수 있어요.'}) : null,
      funnel36(g, k), // 세 거름을 지난 수(주문 1116-1539 — 소거 · 꾀 뜻 · 흉내 내 보기를 모두 지난 곳만)
      eqBox(k), // 꾀 점수 풀이(주문 1116-2134 — 수학 식 · 정서 식 · 이렇게 해서 찾아낸 회사)
      h('details', {class: 'sj-drawer sj-src'}, h('summary', {}, h('span', {class: 'sj-s1', text: '이름과 고르는 법은 어디서 왔나요'}), chev()),
        h('p', {class: 'sj-note', text: '꾀 이름과 뜻은 옛 책에 나온 그대로예요. 고르는 법은 ' + josa(NAME, '가') + ' 정했어요. 꾀 이야기를 주식 값이 움직이는 모습으로 바꿨어요.'})),
      endSeal('법')),
    h('section', {class: 'sj-sec sj-krec', 'aria-label': '이 꾀의 지난 기록'},
      head('기록', '둘째 장', h('h2', {class: 'sj-h2'}, h('span', {class: 'sj-brush', text: '이 꾀의 지난 기록'})), true),
      ...(r ? rec36(r, true) : [h('p', {class: 'sj-tl sj-tnorec', text: '오늘 시장 모습을 아직 세지 못해서, 지난 기록이 없어요.'})]),
      sun && H ? h('details', {class: 'sj-drawer sj-how'}, h('summary', {}, h('span', {class: 'sj-s1', text: '이렇게 셌어요'}), chev()),
        h('p', {class: 'sj-rule', text: (H.all ? '장이 열린 날로 지난 ' + H.days + '일을 모두 봤어요. ' : '장이 열린 날로 지난 ' + H.days + '일을 봤어요. 그 가운데 오늘처럼 ' + sun.name + '이었던 ' + H.same + '일을 골랐어요. ')
          + '그날마다 이 꾀가 고른 회사 일곱 곳의 닷새 뒤 값을 봤어요.' + (ym(H.from) && ym(H.to) ? ' ' + ym(H.from) + '부터 ' + ym(H.to) + '까지 셌어요.' : '')}),
        h('p', {class: 'sj-note', text: '화살 열 개는 지난 기록을 열 번으로 줄여 그린 거예요. 꺾인 화살이 잃은 때예요.'})) : null,
      h('p', {class: 'sj-safe', text: '지난 기록을 센 것이에요. 앞날을 맞히지 않고, 사고팔기를 권하지 않아요.'}),
      endSeal('기록')),
    h('section', {class: 'sj-sec sj-kco', 'aria-label': '이렇게 해서 찾아낸 회사', 'data-n': String(L.length)}, // 주문 1116-2134 「이헎개 해서 찾아낸 종목이라고 하라」
      head('곳', '셋째 장', h('h2', {class: 'sj-h2'}, h('span', {class: 'sj-brush', text: '이렇게 해서 찾아낸 회사'}), h('span', {class: 'sj-h2n', text: ' ' + L.length + '곳'}))),
      h('p', {class: 'sj-dayl', text: (L.length ? '첫째 장의 식으로 점수를 매겨 찾아낸 회사예요. ' : '') + (dd ? dd + ' 마지막 값으로 골랐어요. ' : '') + (anySp ? '회사 이름 옆 꺾은선은 한 달 동안의 값이에요. 점선은 한 달 전 값이에요. ' : '') + '사도 된다는 뜻이 아니에요.'}),
      L.length ? h('ul', {class: 'sj-chips'}, ...L.map(c => chip(g, c, bd, false))) : h('p', {class: 'sj-tnone', text: g.fallback ? '오늘 꾀가 고른 회사를 아직 받아 오지 못했어요.' : none36(g.why?.[k])}),
      endSeal('곳')),
    me ? h('section', {class: 'sj-sec sj-kst', 'aria-label': '이 꾀 돈 셈', 'data-st': me.st},
      head('셈', '넷째 장', h('h2', {class: 'sj-h2'}, h('span', {class: 'sj-brush', text: '이 꾀 돈 셈'})), true),
      h('p', {class: 'sj-lead', text: (mday(ST.rows.map(x => x.day).sort()[0]) ? mday(ST.rows.map(x => x.day).sort()[0]) + '부터 ' : '') + '날마다 셌어요. ' + buyRule(ruleOf(D), qtyOf(D)) + ' 진짜 돈이 아니에요.'}), // 사는 법 = 한 곳(주문 1202-2048)
      h('dl', {class: 'sj-money'}, h('dt', {text: '산 돈'}), h('dd', {text: won(me.cost)}), h('dt', {text: '지금'}), h('dd', {text: me.n ? won(me.val) : SAID.none})),
      h('p', {class: 'sj-res', 'data-st': me.st}, shapeI(me.st), h('b', {text: resText(me)})),
      TK ? kkoeTrack(TK, k) : null, // 이 꾀의 쌓인 값 꺾은선(주문 1119-1005)
      meAt && rateOf(me) !== null ? h('p', {class: 'sj-note', text: '돈 셈 표에서 서른여섯 꾀 가운데 ' + meAt + '번째예요. 돈이 많이 늘어난 꾀가 위에 있어요.'}) : null,
      goLink('#/r/t', '서른여섯 꾀 돈 셈 보기'),
      endSeal('셈')) : null,
    h('nav', {class: 'sj-sec sj-kpn', 'aria-label': '앞뒤 꾀'},
      prev ? h('a', {class: 'sj-kp', href: '#/k/' + prev}, h('i', {'aria-hidden': 'true', text: '‹'}), h('span', {text: (sun ? at + '번째 · ' : '') + g.name[prev]})) : null,
      nxt ? h('a', {class: 'sj-kp sj-kn', href: '#/k/' + nxt}, h('span', {text: (sun ? (at + 2) + '번째 · ' : '') + g.name[nxt]}), h('i', {'aria-hidden': 'true', text: '›'})) : null,
      goLink('#/k', '서른여섯 꾀 모두 보기')),
    endSec(day(g.asOf?.board ?? T?.asOf?.board), gotOf(S))];
  const c0 = L[0] ?? null;
  return frame({title: g.name[k], page: 'kkoe', attrs: {'data-k': k}, kids, step: 2, tab: 1, lc: X.cur?.()?.code ?? null,
    next: c0 ? {href: '#/c/' + c0.code, k: '3 / 5', label: '이 꾀가 고른 ' + josa(String(c0.name ?? '첫 회사'), '는') + ' 어떤 회사일까?'} : {href: '#/q', k: '4 / 5', label: '사기 전에 한 번 멈출까?'}});
}

/* ── 회사(#/c/<번호>) ── */
/** 한 달 사이 가장 깊이 빠진 때(주문 1117-1120 · 샘플 다 「손실 먼저」) — 그날 마지막 값 21개에서 그때까지 가장 높았던 값 → 그 뒤 가장 낮은 값(셈만 · 앞날 아님) */
export const ddOf = sp => { if (!Array.isArray(sp) || sp.length < 2) return null; let pk = sp[0], best = null;
  for (const v of sp) { if (v > pk) pk = v; const r = v / pk; if (r < 1 && (!best || r < best.r)) best = {r, hi: pk, lo: v}; } return best; };
function ddCard(sp) {
  if (!sp) return null;
  const d = ddOf(sp);
  return h('div', {class: 'sj-loss sj-codd', 'data-dd': d ? String(Math.round(d.r * 1000) / 10) : '100'},
    h('p', {class: 'sj-lossk', text: '▼ 한 달 사이 가장 많이 내린 때'}),
    d ? h('p', {class: 'sj-lossv'}, h('span', {class: 'sj-lossw'}, h('span', {text: '100원이 '}), h('b', {text: w100(d.r - 1)})), h('span', {class: 'sj-lossf', text: won(d.hi) + '에서 ' + won(d.lo) + '까지 내렸어요.'}))
      : h('p', {class: 'sj-lossv'}, h('b', {class: 'sj-lossn', text: '한 달 동안 그 전보다 내린 날이 없어요.'})));
}
/** 회사 쪽 — 날마다 이 회사를 고른 꾀 수 꺾은선(주문 1120-1040 · 사장님 2026-11-20(마카오) 10:40 「응 30분안에 해」 — 물음 「회사 쪽에도 그 회사를 고른 꾀 수 꺾은선을 붙일까요?」)
 *  정산 장부(날마다 적고 고치지 않음) + 오늘 꾀 칸 · 바닥 = 0 · 점마다 그날 꾀 수 · 「추천」이라는 말을 쓰지 않음 */
function coPickBox(days, n) {
  const W = 320, H = 96, PX = 12, PT = 14, PB = 12, m = Math.max(3, ...n), f = v => Math.round(v * 10) / 10, c = n.length;
  const x = i => (c < 2 ? W / 2 : PX + (W - 2 * PX) * i / (c - 1)), y = v => PT + (H - PT - PB) * (1 - v / m);
  const g = s('svg', {class: 'sj-cpk', viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true', focusable: 'false'});
  g.append(s('path', {d: `M${PX} ${f(y(0))}H${W - PX}`, class: 'sj-pksp0'}));
  if (c > 1) g.append(s('polyline', {points: n.map((v, i) => f(x(i)) + ',' + f(y(v))).join(' '), class: 'sj-pksp1'}));
  n.forEach((v, i) => g.append(s('circle', {cx: f(x(i)), cy: f(y(v)), r: i === c - 1 ? 5 : 3.5, class: 'sj-pkspe'})));
  const tot = n.reduce((a, v) => a + v, 0);
  return h('div', {class: 'sj-cpkbox', 'data-days': String(c), 'data-now': String(n[c - 1])},
    h('p', {class: 'sj-pkch', text: '그림 뜻 · 날마다 이 회사를 고른 꾀 수예요. 위로 갈수록 많은 꾀가 골랐어요.'}), g,
    h('p', {class: 'sj-pkcd', 'aria-hidden': 'true'}, h('span', {text: mday(days[0]) ?? ''}), h('span', {text: mday(days[c - 1]) ?? ''})),
    h('p', {class: 'sj-cpkt', text: (c > 1 ? mday(days[0]) + '부터 ' + c + '일 동안 꾀가 모두 ' + tot + '번 골랐어요. ' : '아직 하루치예요. ') + '마지막 날에는 꾀 ' + n[c - 1] + '가지가 골랐어요.'}),
    goLink('#/o', '여러 꾀가 고른 회사 보기'));
}
/* 회사 쪽 「가짜 돈으로 사고판 날」(주문 1201-1450 · 사장님 2026-12-01(서울) 14:50 「응」 — 물음 「회사 쪽에도 가짜 돈으로 그 회사를 산 날과 판 날을 보이게 할까요?」)
   사고 팔기 셈(sell-v1 · 그날 마지막 값 · 10주 · 가짜 돈)에서 이 회사 것만 — 산 날이 늦은 것부터 · 줄마다 꾀 · 들고 있는 것/판 것 · 산 날 · 산 값 · 판 날 · 판 값(들고 있으면 마지막 값) · 며칠 · 늘고 준 돈
   자리 = 맨 위 여섯 칸(C05) 바로 아래 · 고른 꾀 위 · 처음 세 줄 + 「더 보기」 · 회사 쪽은 빨강을 오른 회사 값에만 써서 이 칸 오르내림은 먹색 모양(▲ · ▼ · ―)만 · 없으면 한 줄 */
export const COLED_FIRST = 3;
export const coLedOf = (D, code) => { const TR = D ? sellTrades(D) : null; if (!TR) return null;
  return {q: TR.q, L: [...TR.hold, ...TR.sold].filter(t => t.code === code).sort((a, b) => String(b.d0).localeCompare(String(a.d0)) || String(b.d1).localeCompare(String(a.d1)) || a.k.localeCompare(b.k))}; };
const coLedRow = (t, nameOf, D = null) => { const st = stOfD(t.diff), sold = t.how !== 'h', n = Number.isFinite(t.n) ? t.n : null; // D = 정산 자료(들고 있는 것 값 이름 — 주문 1202-1241)
  return h('li', {class: 'sj-trow sj-colr', 'data-how': t.how, 'data-st': st, 'data-k': t.k, 'data-d0': t.d0},
    h('p', {class: 'sj-trh'}, h('b', {text: nameOf(t.k)}), h('span', {class: 'sj-trk', text: sold ? '판 것' : '들고 있는 것'})),
    h('p', {class: 'sj-trl', 'data-f': 'buy', text: '산 날 ' + mday(t.d0) + ' · 산 값 ' + won(t.p0)}),
    h('p', {class: 'sj-trl', 'data-f': 'sell', text: sold ? '판 날 ' + mday(t.d1) + ' · 판 값 ' + won(t.p1) : heldLab(t.d1, D) + ' ' + won(t.p1)}), // 들고 있으면 그때 값 날은 「지금 값」(맨 위 띠 · 주문 1202-1241)
    h('p', {class: 'sj-trw', 'data-f': 'when', text: atLine(t.hb, sold, t.hs, t.due)}), // 산 때 · 판 때(주문 1204-0557)
    n == null ? null : h('p', {class: 'sj-trl', 'data-f': 'days', text: (sold ? '들고 있은 날 ' : '들고 있는 날 ') + t.days + '일 · ' + (sold ? soldWhy(t.how, n) : '정한 날(' + n + '일째)까지 ' + Math.max(0, n - t.days) + '일')}),
    h('p', {class: 'sj-trr sj-res', 'data-st': st}, shapeI(st), h('b', {text: pctText(t.r)}), pctText(t.r) === moved(t.diff) ? null : h('span', {class: 'sj-trm', text: moved(t.diff)}))); }; // 둘 다 「그대로예요」면 한 번만
function coLedger(D, code, nameOf) {
  const O = coLedOf(D, code); if (!O) return null;
  const {L, q} = O, held = L.filter(t => t.how === 'h').length, sold = L.length - held, m = wkSum(L, q), st = stOfD(m.d);
  const list = h('ol', {class: 'sj-trl0 sj-coll'}), more = h('button', {class: 'sj-trmore sj-colm', type: 'button'});
  let shown = 0;
  const fill = () => { const end = Math.min(L.length, shown + (shown ? TR_STEP : COLED_FIRST)); for (; shown < end; shown++) list.append(coLedRow(L[shown], nameOf, D)); const left = L.length - shown; more.hidden = left <= 0; more.textContent = left > 0 ? Math.min(TR_STEP, left) + '개 더 보기 · 남은 ' + NF.format(left) + '개' : ''; };
  more.addEventListener('click', fill); fill();
  return h('section', {class: 'sj-sec sj-coled', 'data-n': String(L.length), 'data-sold': String(sold), 'aria-label': '가짜 돈으로 사고판 날'},
    head('삼', '가짜 돈 기록장', h('h2', {class: 'sj-h2'}, h('span', {class: 'sj-brush', text: '가짜 돈으로 사고판 날'}), h('span', {class: 'sj-h2n', text: ' ' + NF.format(L.length) + '번'}))),
    L.length ? h('p', {class: 'sj-trl sj-colsum', text: '모두 ' + NF.format(L.length) + '번 · 산 돈 ' + won(m.c) + ' → ' + (held && sold ? '판 돈과 지금 값 ' : sold ? '판 돈 ' : '지금 ') + won(m.v)}) : null,
    L.length ? h('p', {class: 'sj-res sj-res-big sj-colres', 'data-st': st}, shapeI(st), h('b', {text: moved(m.d)})) : null,
    L.length ? list : h('p', {class: 'sj-svnote', text: '가짜 돈으로 이 회사를 산 적이 없어요.'}),
    L.length ? more : null,
    h('p', {class: 'sj-note', text: L.some(t => t.how === 'c') ? '날은 장이 열린 날만 셌어요. 88원 줄은 100원에 산 것이 88원까지 내려온 값이에요. 모두 10주씩 샀다고 쳤어요. 산 때와 판 때는 줄마다 적었어요. 진짜 돈이 아니에요.' : '날은 장이 열린 날만 셌어요. 모두 10주씩 샀다고 쳤어요. 산 때와 판 때는 줄마다 적었어요. 진짜 돈이 아니에요.'})); // 산 때 · 판 때(주문 1204-0557)
}
export async function vCo36(X, code) {
  const [T, co, {S}, D, days, view0] = await Promise.all([load21(X.get), X.get(coUrl(code)), X.base(), Promise.resolve(X.get(DST)).catch(() => null),
    Promise.resolve(X.get(DAYS_URL)).catch(() => null), viewOf(X.get, code).catch(() => null)]), g = await g36Of(X, T), U = await mfOf(X.get).catch(() => null); // 날짜 · 새 판(주문 1130-1243) · 지금 묶음(빈자리 채우기 · 주문 1202-0214)
  const view = view0?.code === code ? view0 : null;
  const DC = dayCounts(D, g.fallback ? null : g), pkN = DC.days.map(d => DC.cnt.get(d).get(code) ?? 0), pkBox = pkN.some(v => v > 0) ? coPickBox(DC.days, pkN) : null; // 날마다 고른 꾀 수(주문 1120-1040)
  const G = g, mine = G ? K36.filter(k => (G.lists[k] ?? []).slice(0, 7).some(c => String(c?.code) === code)) : [];
  const inList = mine.length ? (G.lists[mine[0]] ?? []).find(c => String(c?.code) === code) : null;
  const c = co?.c ?? null, name0 = typeof c?.name === 'string' && c.name ? c.name : typeof inList?.name === 'string' && inList.name ? inList.name : typeof view?.name === 'string' && view.name ? view.name : null;
  const sec0 = typeof c?.i === 'string' && c.i ? c.i : typeof view?.group?.label === 'string' && view.group.label ? view.group.label : null; // 회사 자료에 분야가 없으면 새 판의 쉬운 분야 이름(D04 ⑤)
  const mrow = name0 && sec0 ? null : await mktRow(X.get, code), name = name0 ?? (typeof mrow?.n === 'string' && mrow.n ? mrow.n : null); // 365곳 밖 · 회사 자료가 빈 회사 = 시장 목록 이름(주문 1212-1409)
  if (!name) return missPage(X, '찾지 못했어요', '이 회사를 찾지 못했어요.');
  const sector = sec0 ?? (typeof mrow?.i === 'string' && mrow.i ? mrow.i : null);
  X.setCur?.({code, name, ind: sector});
  const RB = rankOf(T), sun = okSun(T?.sun) ? T.sun : null, sorted = [...mine].sort((a, b) => (RB[a]?.i ?? 99) - (RB[b]?.i ?? 99) || kNo(a) - kNo(b));
  const sp = G ? sp36(G, code) : null, m = monOf(sp), bd = mday(G?.asOf?.board), mk = c?.market === 'KOSDAQ' ? '코스닥(작은 회사 시장)' : c?.market === 'KOSPI' ? '코스피(큰 회사 시장)' : null;
  const kick = [mk, sector ? sectorText(sector) + ' 분야' : null].filter(Boolean).join(' · ') || '회사'; // 「IT서비스」 → 「정보 기술 서비스」(한국어 화면 영어 글자 0 · 주문 1130-1243)
  const SR = seriesOf(co, days, view), X6 = {...coSix(co, view, SR, G?.asOf?.board, sector), RF: refillOf(U, code)}; // 날짜는 하나로(C05 ⑥) · 바탕 날 = 값이 멈춘 회사의 「값을 받지 못한 날」 셈(주문 1201-2119) — 새 판이 새것이면 지금 값 · 어제 · 한 달은 새 판 값
  const line = sp ? h('figure', {class: 'sj-coline', 'data-mon': m ?? 'na', 'aria-label': '한 달 꺾은선 · 한 달 전 ' + won(sp[0]) + ' · ' + (bd ? bd + ' ' : '') + '마지막 값 ' + won(sp[20]) + ' · ' + MONW[m]},
    ridgePic(sp, {down: m === 'dn'}), // 한 달 값 = 산등성이 먹선 · 마지막 봉우리에 작은 성(제4장 성을 살피다)
    h('figcaption', {}, h('span', {text: '한 달 전 ' + won(sp[0])}), h('span', {text: (bd ? bd + ' ' : '') + '마지막 값 ' + won(sp[20])}),
      h('b', {text: '한 달 동안 100원이 ' + w100(sp[20] / sp[0] - 1) + '이 됐어요.'}))) : null;
  const kids = [
    findBox(X.get, {slim: true}), // 회사 찾기 칸 맨 위(주문 1130-1243 · A04 ④ · 회사 이름이나 번호)
    coGlance({name, kick, X6}), // ① 한눈에(옛 쪽 머리 · 성 그림 · 꾀 말 · 한 달 내림 카드는 ⑥ 꾀 칸으로 옮김 — C05 ①)
    coWork(X6), // ② 하는 일
    coMoney(X6, co), // ③ 번 돈 세 해
    coWatch(X6), // ④ 조심할 것 셋(손실 먼저 · 옛 「위험」 자리)
    coPast(X6, SR, code), // ⑤ 지나온 길과 요즘 소식(옛 「미래 전망」 자리 · 앞날은 적지 않음)
    coLedger(D, code, k => G?.name?.[k] ?? kNo(k) + '번째 꾀'), // 가짜 돈으로 사고판 날(주문 1201-1450 — 맨 위 여섯 칸 바로 아래 · 고른 꾀 위)
    h('section', {class: 'sj-sec sj-cok', 'aria-label': '이 회사를 고른 꾀', 'data-n': String(mine.length)}, // ⑥ 그대로 둠(C05 ⑥ — 이 회사를 고른 꾀 → 사기 전에 멈춰요 → 더 알아보기)
      head('꾀', '첫째 장', h('h2', {class: 'sj-h2'}, h('span', {class: 'sj-brush', text: '이 회사를 고른 꾀'}), h('span', {class: 'sj-h2n', text: ' ' + mine.length + '가지'}))),
      h('figure', {class: 'sj-ink sj-herofig'}, meanCap(PM.castle, 'figcaption'), heroPic('castle')), // 성 그림(제4장 성을 살피다 · 옛 쪽 머리에서 옮김)
      h('div', {class: 'sj-says'}, h('p', {class: 'sj-do', 'data-say': '', text: mine.length ? '오늘 서른여섯 꾀 가운데 ' + mine.length + '가지가 이 회사를 골랐어요.' : '오늘은 서른여섯 꾀 가운데 어느 꾀도 이 회사를 고르지 않았어요.'})),
      ddCard(sp), line ? meanCap(PM.ridge) : null, line, // 손실 먼저 — 한 달 사이 가장 깊이 빠진 때(주문 1117-1120) · 산세 그림 뜻은 그림 바로 위
      mine.length && sun ? h('p', {class: 'sj-rule', text: '꾀마다 지난 기록을 적었어요. 지금 같은 ' + sun.name + '에서 덜 잃은 꾀가 위에 있어요.'}) : null,
      pkBox, // 날마다 이 회사를 고른 꾀 수 꺾은선(주문 1120-1040)
      mine.length ? h('ol', {class: 'sj-tricks sj-cotricks'}, ...sorted.map(k => { const r = RB[k] ?? null;
        return h('li', {class: 'sj-tk', 'data-k': k, 'data-rank': r ? String(r.i) : null},
          meanCap(PIC[k]), kkoeTile(k, G.name[k]), // 그림 뜻 한 줄 → 꾀 그림(주문 1116-1313)
          h('a', {class: 'sj-tkh', href: '#/k/' + k, 'aria-label': (r ? '차례 ' + r.i + ' · ' : '') + G.name[k] + ' · 이 꾀 자세히'}, r ? h('span', {class: 'sj-rk' + (r.i <= 3 ? ' sj-rk3' : ''), text: String(r.i)}) : null,
            h('p', {class: 'sj-tn'}, h('b', {text: G.name[k]}), h('span', {text: ' ' + G.han[k]})), h('i', {class: 'sj-tkgo', 'aria-hidden': 'true', text: '›'})),
          ...rec36(r), h('p', {class: 'sj-say', text: G.say[k]})); }))
        : goLink('#/k', '서른여섯 꾀 모두 보기'),
      h('p', {class: 'sj-safe', text: '꾀가 골랐다고 사도 된다는 뜻이 아니에요. 앞날을 맞히지 않고, 사고팔기를 권하지 않아요.'}),
      endSeal('꾀')),
    h('section', {class: 'sj-sec sj-costop', 'aria-label': '사기 전에 한 번 멈춰요'},
      h('a', {class: 'sj-ask', href: '#/q/' + code}, h('b', {text: '사기 전에 한 번 멈춰요'}), h('span', {text: '「왜 사?」 질문 열한 개에 답해 봐요. 내가 사려는 이유부터 적어요.'}))),
    coLinkSec(code, c), // 더 알아보기(주문 1120-1447 — 옛 단계 따져 보기 · 증권사 글은 바깥 고리만 · 뉴스 · 회사 알림 고리는 ⑤ 로 · 주문 1130-1243 차례 = 멈춤 다음)
    endSec(day(G?.asOf?.board ?? T?.asOf?.board), gotOf(S))];
  return frame({title: name, page: 'co', attrs: {'data-code': code}, kids, step: 3, tab: -1, lc: code,
    next: {href: '#/q/' + code, k: '4 / 5', label: '사기 전에 한 번 멈출까?'}});
}

/* ── 정산(#/r/t) — 서른여섯 꾀 표만 ── */
/** 사고 팔기 셈(주문 1125-0049 · 사장님 2026-11-25(서울) 00:40 「이제는 매수 와 매도를 하자 … 그 기준 날짜로 팔고 … 12프로 하락이면 자동으로 팔게 … 오늘까지 한것과 … 매도 기준을 잡고 난 이후애 결과는 어떻게 됐는지 직관적으로 잘보이개 상대 비교」
 *    · 00:49 「어린이도 알수있게 설명과 실제에 심플들을 만들어서 설명칸을 만들고 … 모든 거래는 종가 기준」) — 정산 장부 sell(su21_settle.mjs sellsOf)
 *  사기만 = 오늘까지 한 셈(산 뒤 계속 들고 있음 · 지금 = 가장 늦은 종가) · 사고 팔기 = 같은 산 셈을 새 규칙으로 다시 센 셈(판 것 = 판 종가 · 아직 정한 날 전 = 가장 늦은 종가) */
const S36K = Object.freeze(Array.from({length: 36}, (_, i) => 'g' + String(i + 1).padStart(2, '0')));
const stOfD = d => (!fin(Math.abs(d)) && d !== 0 ? 'none' : Math.round(d) > 0 ? 'up' : Math.round(d) < 0 ? 'dn' : 'eq');
export function sellSum(D) {
  const q = Number.isFinite(D?.qty) ? D.qty : 10, SV = D?.sell;
  if (!SV || !Array.isArray(SV.s) || !Array.isArray(D.buys) || !Array.isArray(D.kinds)) return null;
  const blank = k => ({k, cost: 0, valB: 0, valS: 0, d: 0, c: 0, h: 0, n: 0}), per = new Map(), tot = blank('all');
  D.buys.forEach((b, i) => {
    const x = SV.s[i];
    if (!Array.isArray(b) || !Array.isArray(x) || !KKOE.test(D.kinds[b[1]] ?? '') || !(b[3] > 0) || !(x[2] > 0)) return;
    const k = D.kinds[b[1]], nowV = Array.isArray(D.now?.[b[2]]) && D.now[b[2]][0] > 0 ? D.now[b[2]][0] : b[3], g = per.get(k) ?? blank(k);
    for (const o of [g, tot]) { o.cost += b[3] * q; o.valB += nowV * q; o.valS += x[2] * q; o[x[0]] = (o[x[0]] ?? 0) + 1; o.n++; }
    per.set(k, g);
  });
  return {q, tot, per, days: SV.days ?? {}, ex: Array.isArray(SV.ex) ? SV.ex : [], cut: SV.cut ?? 88, v2: SV.v2 && /^\d{4}-\d{2}-\d{2}$/.test(String(SV.v2.from ?? '')) ? SV.v2 : null}; // v2 = 새 파는 법(주문 1207-2144)
}
/** 두 셈 띠(주문 1202-1655 · 사장님 2026-12-02(서울) 16:55 「더 지혜롭게 더 현명하데 더 슬기롭게 해」 — 물음 「다음으로, 한눈에와 기록장 값이 왜 다른지 한 줄씩 붙일까요?」의 답)
 *  같은 가짜 돈(같은 날 · 같은 회사 · 같은 값에 산 것)을 두 가지로 센 값 — 사고 팔기 셈(정한 날 · 88원 줄에 판 셈 = 한눈에 「모두 합친 값」) · 사기만 셈(하나도 안 판 셈 = 기록장 · 돈 셈 「지금」)
 *  한 곳(sellSum)에서 셈 · 이 쪽 셈에 「이 쪽 셈」 · 두 셈 차이 · 산 돈은 같음 · 자세한 견줌은 돈 셈 「사기만 · 사고 팔기」 칸 · 값은 먹색(빨강 0 — 수익 자랑 아님) */
export const TWO_T = Object.freeze({head: '같은 가짜 돈을 두 가지로 셌어요', aria: '두 가지 셈', sell: '사고 팔기 셈', sellSub: '정한 날에 판 셈', buy: '사기만 셈', buySub: '하나도 안 판 셈', cur: '이 쪽 셈', go: '두 셈 견줌 자세히 보기',
  tag: '사기만 셈이에요. 판 것도 팔지 않았다고 쳤어요. 아래 견줌 칸에 사고 팔기 셈이 있어요.'});
export const twoDiff = (T, wonF = won) => { const g = T.valS - T.valB; return Math.round(g) === 0 ? '두 셈이 같아요. 산 돈은 ' + wonF(T.cost) + '이에요.' : '두 셈은 ' + wonF(Math.abs(g)) + ' 달라요. 산 돈은 ' + wonF(T.cost) + '으로 같아요.'; };
function twoSumSec(SV, cur) {
  if (!SV?.tot?.n) return null;
  const T = SV.tot, row = (m, name, sub, v) => h('li', {class: 'sj-t2r' + (m === cur ? ' sj-t2on' : ''), 'data-m': m},
    h('p', {class: 'sj-t2n'}, h('b', {text: name}), m === cur ? h('span', {class: 'sj-t2cur', text: TWO_T.cur}) : null),
    h('p', {class: 'sj-t2s', text: sub}), h('p', {class: 'sj-t2v', text: won(v)}));
  return h('section', {class: 'sj-t2', 'data-cur': cur, 'aria-label': TWO_T.aria},
    h('p', {class: 'sj-t2k', text: TWO_T.head}),
    h('ul', {class: 'sj-t2l'}, row('sell', TWO_T.sell, TWO_T.sellSub, T.valS), row('buy', TWO_T.buy, TWO_T.buySub, T.valB)),
    h('p', {class: 'sj-t2d', text: twoDiff(T)}),
    goLink('#/r/t', TWO_T.go));
}
/** 연습 장부(주문 1205-1646 · 사장님 2026-12-05(서울) 16:46 「좋아 그렇게 먼저 해봐」 — 물음 「이렇게 두 장부로 한 달 동안 적어 볼까요?」의 답) — 정산 자료 shadow(su21_settle.mjs shadowOf)
 *  12월 7일부터 같은 날 · 같은 회사 · 같은 값에 산 것을 두 가지로 판 셈 — 진짜 장부(지금 법) · 연습 장부(1등 법 · 주문 1208-0557 — 옛 「가장 높았던 값에서 100원당 5원」은 그만둠) · 진짜 장부는 그대로 · 견주기만
 *  값은 먹색(두 셈 띠와 같은 틀 · 수익 자랑 아님) · 아직 산 것이 없으면 언제부터 적는지만 */
export const SHADOW_T = Object.freeze({head: '연습 장부 · 1등 법으로 팔기', aria: '연습 장부', real: '진짜 장부', realSub: '정한 날에 팔고, 12프로나 오른 뒤 5프로 내리면 팔아요', // 새 파는 법(주문 1207-2144)
  sh: '연습 장부', shSub: '1등 법 — 내리면 조금씩 팔고, 오르면 40장날까지 들고 가요', keep: '진짜 장부는 바꾸지 않고, 나란히 적어 견줘요.'}); // 연습 장부 = 1등 법(주문 1208-0557)
export const shadowWait = from => mday(from) + ' 오후 3시 바로 전에 산 것부터 나란히 적어요. ' + SHADOW_T.keep;
export const shadowSay = (S, from) => mday(from) + '부터 산 ' + NF.format(S.n) + '번을 두 가지로 셌어요. 100원당 10원 넘게 잃은 것은 진짜 장부 ' + NF.format(S.real.big) + '번, 연습 장부 ' + NF.format(S.shadow.big) + '번이에요. ' + SHADOW_T.keep;
function shadowSec(D) {
  const X = D?.shadow; if (!X || X.rule !== 'r04-v1' || typeof X.from !== 'string') return null; // 1등 법(주문 1208-0557)
  const S = X.sum, row = (m, name, sub, o) => h('li', {class: 'sj-t2r', 'data-m': m}, h('p', {class: 'sj-t2n'}, h('b', {text: name})), h('p', {class: 'sj-t2s', text: sub}), h('p', {class: 'sj-t2v', text: moved(o?.won)}));
  return h('section', {class: 'sj-sh2', 'aria-label': SHADOW_T.aria, 'data-n': String(S?.n ?? 0)},
    h('p', {class: 'sj-t2k', text: SHADOW_T.head}),
    S?.n ? h('ul', {class: 'sj-t2l'}, row('real', SHADOW_T.real, SHADOW_T.realSub, S.real), row('shadow', SHADOW_T.sh, SHADOW_T.shSub, S.shadow)) : null,
    h('p', {class: 'sj-t2d', text: S?.n ? shadowSay(S, X.from) : shadowWait(X.from)}));
}
const svBar = (m, label, d, mx) => { // 붓 막대 — 가운데 줄에서 늘면 오른쪽(먹) · 줄면 왼쪽(남빛) · 그림 속 값(글은 밖) · 인라인 꾸밈 없음(보안 규칙 style-src 'self')
  const st = stOfD(d), f = mx > 0 ? Math.min(1, Math.abs(d) / mx) : 0, w = 100 * f;
  return h('div', {class: 'sj-svbr', 'data-m': m, 'data-st': st},
    h('span', {class: 'sj-svbl', text: label}),
    s('svg', {class: 'sj-svtrack', viewBox: '0 0 200 18', preserveAspectRatio: 'none', 'aria-hidden': 'true'},
      s('rect', {class: 'sj-svtr', x: 0, y: 0, width: 200, height: 18}),
      s('rect', {class: 'sj-svfill', x: (st === 'dn' ? 100 - w : 100).toFixed(2), y: 3, width: w.toFixed(2), height: 12}),
      s('rect', {class: 'sj-svmid', x: 99, y: 0, width: 2, height: 18})),
    h('span', {class: 'sj-svbv', text: moved(d)}));
};
function svCompare(SV, nameOf) {
  const T = SV.tot, dB = T.valB - T.cost, dS = T.valS - T.cost, gap = dS - dB, mx = Math.max(Math.abs(dB), Math.abs(dS));
  const card = (m, title, sub, d, val, extra) => h('div', {class: 'sj-svcard', 'data-m': m, 'data-st': stOfD(d)},
    h('p', {class: 'sj-svt'}, h('b', {text: title}), h('span', {text: sub})),
    h('p', {class: 'sj-svbig sj-res', 'data-st': stOfD(d)}, shapeI(stOfD(d)), h('b', {text: moved(d)})),
    h('p', {class: 'sj-svl', text: '산 돈 ' + won(T.cost)}), h('p', {class: 'sj-svl', text: val}), extra ?? null);
  const kd = S36K.map(k => SV.per.get(k)).filter(Boolean), mxK = Math.max(0, ...kd.flatMap(g => [Math.abs(g.valB - g.cost), Math.abs(g.valS - g.cost)]));
  return h('section', {class: 'sj-sec sj-sv', 'aria-label': '사기만과 사고 팔기 견줌', 'data-n': String(T.n)},
    head('견줌', '사고 팔기', h('h2', {class: 'sj-h2'}, h('span', {class: 'sj-brush', text: '사기만 · 사고 팔기'}))),
    h('p', {class: 'sj-rule', text: '같은 날, 같은 회사를, 같은 값에 샀어요. 파는 법만 달라요.'}),
    h('div', {class: 'sj-svc'},
      card('buy', '사기만', '오늘까지 한 셈', dB, '지금 ' + won(T.valB)),
      card('sell', '사고 팔기', '새 규칙으로 다시 센 셈', dS, '판 돈과 남은 것 ' + won(T.valS), h('p', {class: 'sj-svl', text: '판 것 ' + NF.format(T.d + T.c + (T.v ?? 0) + (T.t ?? 0) + (T.o ?? 0)) + '번 · 들고 있는 것 ' + NF.format(T.h) + '번'}))),
    h('figure', {class: 'sj-svfig', 'aria-label': '두 셈의 늘고 준 돈'}, svBar('buy', '사기만', dB, mx), svBar('sell', '사고 팔기', dS, mx),
      h('figcaption', {class: 'sj-svcap', text: '가운데 줄보다 오른쪽은 늘어난 돈, 왼쪽은 줄어든 돈이에요.'})),
    h('p', {class: 'sj-svsay', 'data-say': '', text: Math.round(gap) === 0 ? '두 셈이 같아요.' : '사고 팔기 셈이 사기만 셈보다 ' + won(Math.abs(gap)) + (gap > 0 ? ' 더 많아요.' : ' 더 적어요.')}),
    h('p', {class: 'sj-svnote', text: '정한 날에 판 것은 ' + NF.format(T.d) + '번이에요. 88원 줄에서 판 것은 ' + NF.format(T.c) + '번이에요. ' + (T.t ? '가장 높았던 값에서 내려와 판 것은 ' + NF.format(T.t) + '번이에요. ' : '') + (T.v ? '「내릴 것 같다」로 판 것은 ' + NF.format(T.v) + '번이에요. ' : '') + (T.o ? '사장님 말씀으로 판 것은 ' + NF.format(T.o) + '번이에요. ' : '') + '판 돈으로 다시 사지 않아요. 아직 정한 날이 안 온 것도 있어요. 그것은 지금 값으로 셌어요.'}), // 「지금 값」 = 맨 위 띠(주문 1202-1241)
    h('div', {class: 'sj-svgo'}, goLink('#/l/s', '판 회사 낱낱이 보기'), goLink('#/l/b', '산 회사 낱낱이 보기')), // 주문 1125-1144
    h('details', {class: 'sj-svk'}, h('summary', {class: 'sj-svks'}, h('span', {text: '꾀마다 견줘 보기'}), h('span', {class: 'sj-svksn', text: kd.length + '가지'})),
      h('ol', {class: 'sj-svkl'}, ...kd.map(g => h('li', {class: 'sj-svkr', 'data-k': g.k},
        h('p', {class: 'sj-svkn'}, h('b', {text: nameOf(g.k)}), h('span', {text: (SV.days[g.k] ?? '?') + '일째에 팔아요'})),
        svBar('buy', '사기만', g.valB - g.cost, mxK), svBar('sell', '사고 팔기', g.valS - g.cost, mxK))))));
}
const SV_STEPS = Object.freeze([
  ['buy', '사요', null], // 글 = 사는 법 한 곳 buyRule(정산 자료 buy5 · 주문 1202-2048) — 옛 판은 손으로 적음(주문 1128-2046 · 1129-0018 · 쉬운 말 주문 1129-1340)
  ['count', '날을 세요', '산 다음 장날이 1일째예요. 꾀마다 파는 날이 정해져 있어요.'],
  // 새 파는 법(주문 1207-2144 · 사장님 2026-12-07(서울) 21:11 「… 아롬 매도 기준을 플랫폼에 기재 …」 · 21:44 「응」) — 파는 기준 넷과 한 시간마다 보는 것을 모두 이 칸에 적음
  ['hour', '한 시간마다 봐요', '장날 아침 9시부터 오후 4시까지 한 시간마다 값을 봐요. 아래 네 가지 가운데 먼저 닿는 것으로 팔아요.'],
  ['cut', '12프로 내리면 팔아요', '산 값보다 12프로 내려가면 바로 그 값에 팔아요. 100원에 샀으면 88원이에요.'],
  ['top', '오른 뒤 5프로 내리면 팔아요', '산 뒤 오른 적이 있으면 가장 높았던 값을 기억해요. 그 값보다 5프로 내려가면 바로 팔아요. 번 것을 지키는 법이에요.'],
  ['day', '정한 날에 팔아요', '정한 날이 되면 그날 아침 9시 시초가로 팔아요. 올랐든 안 올랐든 팔아요. 시초가는 장이 열릴 때 처음 정해지는 값이에요.'], // 주문 1204-0557 — 12월 4일부터(그 전은 그날 마지막 값)
  ['down', '「내릴 것 같다」면 팔아요', '사장님이 「내릴 것 같다」를 누르면 다음 장날 아침 9시에 팔아요. 산 꾀가 다섯 이하인 회사만이에요.']]);
/** 새 파는 법 글(주문 1207-2144) — 팔 차례 한 줄 */
export const SELL2_T = Object.freeze({deal: '장날 한 시간마다 값을 봐요. 산 값보다 12프로 내려가면 바로 팔아요. 오른 뒤 가장 높았던 값보다 5프로 내려가도 바로 팔아요. 파는 날이 오기 전이라도 그때 팔아요.'});
/** 사고판 때 한 줄(주문 1204-0557 · 새 파는 법 주문 1207-2144 — 정산 자료 sell.v2.from) */
export const sellWhen = D => (/^\d{4}-\d{2}-\d{2}$/.test(String(D?.sell?.v2?.from ?? '')) ? '12월 4일부터는 오후 3시 바로 전에 사요. ' + mday(D.sell.v2.from) + '부터는 한 시간마다 값을 보고 팔아요.' : '12월 4일부터는 오후 3시 바로 전에 사고, 아침 9시 시초가에 팔아요.');
/** 새 파는 법 이 칸 끝 두 줄(주문 1207-2144) — 더 사기 묶음 · 언제부터(정산 자료 sell.v2.from) */
export const svV2 = v2 => (/^\d{4}-\d{2}-\d{2}$/.test(String(v2?.from ?? '')) ? ['더 사기로 산 것은 정한 날이 없어요. 나머지 세 가지로 팔아요.', mday(v2.from) + '부터 이렇게 팔아요. 그 전에 판 것은 그때 법 그대로예요.'] : []);
const SV_ICON = Object.freeze({buy: 'M5 12h14M12 5v14', count: 'M7 4v4M17 4v4M4 9h16M5 6h14v14H5zM9 13h2M13 13h2M9 17h2', day: 'M5 13l4 4L19 7', cut: 'M4 7l6 6 4-4 6 6M20 10v5h-5', hour: 'M12 7v5l3 2M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0', top: 'M4 18l5-9 4 5 3-6 4 10', down: 'M12 4v15M6 13l6 6 6-6'});
const svIcon = k => s('svg', {class: 'sj-svic', viewBox: '0 0 24 24', 'aria-hidden': 'true'}, s('path', {d: SV_ICON[k] ?? '', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}));
function svExPic(e, buy, cutAt) { // 산 날부터 판 날까지 종가 꺾은선 — 산 날 동그라미 · 판 날 네모 · 88원 줄(점선)
  const pts = e.ser.map(([, v], i) => [i, v]).filter(([, v]) => v > 0), W = 300, H = 120, L = 14, R = 14, Tp = 14, B = 14;
  const vs = [...pts.map(([, v]) => v), buy, ...(cutAt ? [cutAt] : [])], lo = Math.min(...vs), hi = Math.max(...vs), n = Math.max(1, e.ser.length - 1);
  const x = i => L + (W - L - R) * i / n, y = v => (hi === lo ? H / 2 : Tp + (H - Tp - B) * (hi - v) / (hi - lo));
  const last = pts[pts.length - 1];
  return s('svg', {class: 'sj-svpic', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': '산 날부터 판 날까지 값 꺾은선'},
    s('line', {class: 'sj-svbuyl', x1: L, x2: W - R, y1: y(buy).toFixed(1), y2: y(buy).toFixed(1)}),
    cutAt ? s('line', {class: 'sj-svcutl', x1: L, x2: W - R, y1: y(cutAt).toFixed(1), y2: y(cutAt).toFixed(1)}) : null,
    s('polyline', {class: 'sj-svln', points: pts.map(([i, v]) => x(i).toFixed(1) + ',' + y(v).toFixed(1)).join(' ')}),
    s('circle', {class: 'sj-svb0', cx: x(0).toFixed(1), cy: y(buy).toFixed(1), r: 7}),
    last ? s('rect', {class: 'sj-svs1', x: (x(last[0]) - 7).toFixed(1), y: (y(last[1]) - 7).toFixed(1), width: 14, height: 14, rx: 2}) : null);
}
function svExplain(SV, D, nameOf) {
  const byN = new Map(); for (const k of S36K) { const n = SV.days[k]; if (n) byN.set(n, (byN.get(n) ?? 0) + 1); }
  const KIND = {up: '정한 날에 팔았더니 올라 있었어요', flat: '정한 날에 팔았더니 내려 있었어요', cut: '88원 줄 밑으로 내려 바로 팔았어요'};
  const exs = SV.ex.map(e => {
    const b = D.buys[e.i], x = SV.s?.[e.i] ?? D.sell?.s?.[e.i];
    if (!Array.isArray(b) || !Array.isArray(x)) return null;
    const [dd, ki, code, buy, hb] = b, k = D.kinds[ki], co = D.co?.[code]?.[0] ?? code, cutAt = Math.ceil(buy * SV.cut / 100), d = (x[2] - buy) * SV.q;
    const open9 = x[4] === '09:00', pv = open9 ? (e.ser ?? []).filter(([, v]) => v > 0).slice(-2)[0] ?? null : null; // 9시 시초가에 판 것(주문 1204-0557) · 88원 줄 밑으로 끝난 날 = 판 날 바로 앞 종가
    return h('li', {class: 'sj-svex', 'data-kind': e.kind, 'data-k': k},
      h('p', {class: 'sj-svexh'}, h('b', {text: KIND[e.kind] ?? ''})),
      svExPic(e, buy, e.kind === 'cut' ? cutAt : null),
      h('p', {class: 'sj-svexl', text: mday(dd) + ', 「' + nameOf(k) + '」 꾀가 ' + josa(co, '를') + ' 골랐어요. ' + (hb === '14:59' ? '오후 3시 바로 전 값 ' : '그날 마지막 값 ') + won(buy) + '에 10주 샀어요.'}),
      e.kind === 'cut'
        ? h('p', {class: 'sj-svexl', text: SV.v2 && x[1] >= SV.v2.from ? x[3] + '일째인 ' + mday(x[1]) + ' ' + (x[4] === '09:00' ? '아침 9시 시초가' : x[4] === '15:30' ? '장 끝 값' : (hmKo(x[4]) ?? '') + ' 값') + ' ' + won(x[2]) + '이 88원 줄인 ' + won(cutAt) + '보다 낮아서 바로 팔았어요.' // 새 파는 법(주문 1207-2144)
          : open9 && pv ? mday(pv[0]) + ', 마지막 값이 ' + won(pv[1]) + '이었어요. 88원 줄인 ' + won(cutAt) + '보다 낮았어요. 그래서 ' + x[3] + '일째인 ' + mday(x[1]) + ' 아침 9시 시초가 ' + won(x[2]) + '에 팔았어요.'
          : x[3] + '일째인 ' + mday(x[1]) + ', 마지막 값이 ' + won(x[2]) + '이었어요. 88원 줄인 ' + won(cutAt) + '보다 낮아서 바로 팔았어요.'})
        : h('p', {class: 'sj-svexl', text: '이 꾀는 ' + (SV.days[k] ?? x[3]) + '일째에 팔아요. ' + x[3] + '일째인 ' + mday(x[1]) + ', ' + (open9 ? '아침 9시 시초가 ' : '마지막 값 ') + won(x[2]) + '에 팔았어요.'}),
      h('p', {class: 'sj-svexr sj-res', 'data-st': stOfD(d)}, shapeI(stOfD(d)), h('b', {text: moved(d)})));
  }).filter(Boolean);
  return h('section', {class: 'sj-sec sj-svx', 'aria-label': '사고 팔기 설명칸'},
    head('설명', '사고 팔기', h('h2', {class: 'sj-h2'}, h('span', {class: 'sj-brush', text: '이렇게 사고 팔아요'}))),
    h('ol', {class: 'sj-svstep'}, ...SV_STEPS.map(([ic, t, say], i) => h('li', {class: 'sj-svst', 'data-step': String(i + 1)}, svIcon(ic), h('b', {text: (i + 1) + '. ' + t}), h('span', {text: say ?? buyRule(ruleOf(D), qtyOf(D))})))), // 1. 사요 = 사는 법 한 곳(주문 1202-2048)
    ...svV2(SV.v2).map(t => h('p', {class: 'sj-svnote sj-svv2', text: t})), // 새 파는 법(주문 1207-2144) — 더 사기 묶음 · 언제부터
    h('details', {class: 'sj-drawer sj-svmore'}, h('summary', {}, h('span', {class: 'sj-s1', text: '꾀마다 파는 날과 실제 보기'}), chev()), // 네 걸음만 펼치고 나머지는 서랍(주문 1127-1922 · 다음 정리 ⑤)
    h('div', {class: 'sj-svdays', 'aria-label': '꾀마다 파는 날'}, h('p', {class: 'sj-svdt', text: '꾀마다 파는 날'}),
      h('ul', {class: 'sj-svdl'}, ...[...byN.entries()].sort((a, b) => a[0] - b[0]).map(([n, c]) => h('li', {class: 'sj-svdr'}, h('b', {text: n + '일째'}), h('span', {text: '꾀 ' + c + '가지'})))),
      h('p', {class: 'sj-svdn', text: '파는 날은 지난 기록으로 정했어요. 그 꾀가 고른 회사가 오른 뒤 절반이 끝난 날이에요. 기록이 모자란 꾀는 4일째에 팔아요. 아무렇게나 고른 회사와 같은 날이에요.'})),
    exs.length ? h('h3', {class: 'sj-svh3', text: '실제 보기'}) : null,
    exs.length ? h('ol', {class: 'sj-svexs'}, ...exs) : h('p', {class: 'sj-svnote', text: '아직 판 셈이 없어요. 정한 날이 지나면 실제 보기가 생겨요.'}),
    exs.length ? h('p', {class: 'sj-svlg', text: '동그라미는 산 날, 네모는 판 날이에요. 가로줄은 산 값이고, 점선은 88원 줄이에요.'}) : null,
    h('p', {class: 'sj-svnote', text: '정한 날에 9시 시초가 기록이 빠질 때가 있어요. 거래가 멈춘 날이 그래요. 그러면 다음 장날 9시 시초가로 팔아요.'}))); // 주문 1204-0557
}
/** 산 회사 · 판 회사(주문 1125-1144 · 사장님 2026-11-25(서울) 11:44 「기록 탭에 말이야 그안안 탭을 두개 만들어줘 매수한종목 매동한 종목 그리고 언제 얼망에 매수해고 매도 했는지 그래서 보유기간은 몇일이였고 몇프로에 변동이 있었으며 수익은 어땠는지」)
 *  사고 팔기 셈(sell-v1 · 종가) 낱건 — 산 회사 = 아직 들고 있는 것('h') · 판 회사 = 판 것('d' 정한 날 · 'c' 88원 줄)
 *  줄마다 회사 · 꾀 · 산 날 · 산 값 · 판 날 · 판 값(들고 있으면 가장 늦은 종가) · 들고 있은 날(장날) · 변동(프로) · 늘고 준 돈(10주) · 판 까닭 · 새것 먼저 · 처음 일곱 개 · 「더 보기」마다 서른 개씩(주문 1127-1922) */
export function sellTrades(D) {
  const SV = D?.sell, q = Number.isFinite(D?.qty) ? D.qty : 10;
  if (!SV || !Array.isArray(SV.s) || !Array.isArray(D.buys) || !Array.isArray(D.kinds)) return null;
  const hold = [], sold = [];
  D.buys.forEach((b, i) => {
    const x = SV.s[i];
    if (!Array.isArray(b) || !Array.isArray(x) || !KKOE.test(D.kinds[b[1]] ?? '') || !(b[3] > 0) || !(x[2] > 0)) return;
    const k = D.kinds[b[1]], t = {i, k, code: b[2], co: D.co?.[b[2]]?.[0] ?? b[2], d0: b[0], p0: b[3], how: x[0], d1: x[1], p1: x[2], days: x[3], n: SV.days?.[k] ?? null, diff: (x[2] - b[3]) * q, r: x[2] / b[3] - 1,
      hb: typeof b[4] === 'string' ? b[4] : null, hs: x[0] !== 'h' && typeof x[4] === 'string' ? x[4] : null, due: x[0] === 'h' && (x[5] === 'c' || x[5] === 'd' || x[5] === 'v') ? x[5] : null}; // 산 때 · 판 때 · 팔 차례(주문 1204-0557 · v = 「내릴 것 같다」 주문 1205-2005)
    (x[0] === 'h' ? hold : sold).push(t);
  });
  const newer = key => (a, b) => String(b[key]).localeCompare(String(a[key])) || a.k.localeCompare(b.k) || a.code.localeCompare(b.code);
  hold.sort(newer('d0')); sold.sort(newer('d1'));
  const sum = L => ({n: L.length, up: L.filter(t => Math.round(t.diff) > 0).length, dn: L.filter(t => Math.round(t.diff) < 0).length, diff: L.reduce((a, t) => a + t.diff, 0), cost: L.reduce((a, t) => a + t.p0 * q, 0), days: L.length ? L.reduce((a, t) => a + t.days, 0) / L.length : 0});
  return {q, hold, sold, H: sum(hold), S: sum(sold), cut: SV.cut ?? 88};
}
export const pctText = r => { const v = Math.round(r * 1000) / 10; return !Number.isFinite(v) ? '' : v > 0 ? v.toFixed(1) + '프로 올랐어요' : v < 0 ? (-v).toFixed(1) + '프로 내렸어요' : '그대로예요'; };
const TR_STEP = 30, TR_FIRST = FOLD7; // 처음엔 일곱 줄(주문 1127-1922 · 같은 틀 「위 일곱」) · 「더 보기」마다 서른 줄
/** 회사 줄 값 꺾은선(주문 1127-2306) — 산 날부터 판 날(들고 있으면 가장 늦은 종가 날)까지 그 회사 종가 · 점선 = 산 값 · 끝 점 · 오르면 빨강 · 내리면 파랑 · 종가가 둘 넘을 때만 */
export function trPxOf(PX, t) {
  const d = PX?.d, c = PX?.c?.[t.code]; if (!Array.isArray(d) || !Array.isArray(c)) return null;
  const i0 = d.indexOf(t.d0), i1 = d.indexOf(t.d1); if (i0 < 0 || i1 < i0) return null;
  const pts = []; for (let i = i0; i <= i1; i++) if (fin(c[i]) && c[i] > 0) pts.push([i - i0, c[i]]);
  return pts.length >= 2 ? {n: i1 - i0, pts} : null;
}
function trPxLine(PX, t) {
  const S = trPxOf(PX, t); if (!S) return null;
  const vs = [...S.pts.map(([, v]) => v), t.p0], lo = Math.min(...vs), hi = Math.max(...vs), span = hi - lo || 1, st = stOfD(t.diff);
  const X = i => 6 + (S.n ? i / S.n : 0) * 288, Y = v => 40 - (v - lo) / span * 32, [lx, lv] = S.pts[S.pts.length - 1];
  return s('svg', {class: 'sj-trsp', 'data-st': st, 'data-n': String(S.pts.length), viewBox: '0 0 300 48', preserveAspectRatio: 'none', role: 'img',
      'aria-label': t.co + ' 값 꺾은선 — ' + mday(t.d0) + ' ' + won(S.pts[0][1]) + '부터 ' + mday(t.d1) + ' ' + won(lv) + '까지 · 점선은 산 값 ' + won(t.p0)},
    s('line', {class: 'sj-trspb', x1: 6, x2: 294, y1: Y(t.p0).toFixed(1), y2: Y(t.p0).toFixed(1)}),
    s('path', {class: 'sj-trspl', d: S.pts.map(([i, v], j) => (j ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join(' ')}),
    s('path', {class: 'sj-trspd', d: 'M' + X(lx).toFixed(1) + ' ' + Y(lv).toFixed(1) + ' h0.01'}));
}
/* 사고판 줄을 누르면 그 회사 쪽(주문 1201-1538 · 사장님 2026-12-01(서울) 15:38 「응」 — 물음 「기록 탭 「산 회사 · 판 회사」 줄도 누르면 회사 쪽이 열리게 할까요?」)
   줄 머리(회사 이름 · 꾀 · 꺾쇠 ›)가 회사 쪽 고리(#/c/번호 · 48 넘게) · 줄 몸 어디를 눌러도 같은 곳 · 꺾은선(svg)은 줄 바로 아래 그대로(검사 · 짜임) · 「꾀 한 가지 사고판 회사」 쪽(#/l/k/…)도 같은 줄 */
function trRow(t, mode, nameOf, PX = null, D = null) { // D = 정산 자료(들고 있는 것 값 이름 — 주문 1202-1241)
  const st = stOfD(t.diff), sold = mode === 's', go = '#/c/' + t.code;
  const li = h('li', {class: 'sj-trow sj-trgo', 'data-how': t.how, 'data-st': st, 'data-i': String(t.i), 'data-code': t.code},
    h('p', {class: 'sj-trh'}, h('a', {class: 'sj-trha', href: go}, h('b', {'data-proper': '', text: t.co}), h('span', {class: 'sj-trk', text: nameOf(t.k)}), h('i', {'aria-hidden': 'true', text: '›'}))), // 회사 이름 = 남의 이름(영어판에서도 그대로 · 주문 1127-2320) · 회사 쪽 고리(주문 1201-1538)
    h('p', {class: 'sj-trr sj-res', 'data-st': st}, shapeI(st), h('b', {text: pctText(t.r)}), h('span', {class: 'sj-trm', text: moved(t.diff)})), // 쉬운 줄(주문 1207-0117) — 늘고 준 돈을 회사 이름 바로 아래
    h('p', {class: 'sj-trl', 'data-f': 'buy', text: '산 날 ' + mday(t.d0) + ' · 산 값 ' + won(t.p0)}),
    h('p', {class: 'sj-trl', 'data-f': 'sell', text: sold ? '판 날 ' + mday(t.d1) + ' · 판 값 ' + won(t.p1) : heldLab(t.d1, D) + ' ' + won(t.p1)}), // 들고 있으면 그때 값 날은 「지금 값」(맨 위 띠 · 주문 1202-1241)
    trPxLine(PX, t), // 그 회사 값 꺾은선(주문 1127-2306)
    h('details', {class: 'sj-drawer sj-trd'}, h('summary', {}, h('span', {class: 'sj-s1', text: '자세히'}), chev()), // 산 때 · 판 때 · 날수는 서랍 안(주문 1207-0117 — 지우지 않고 접음)
      h('p', {class: 'sj-trw', 'data-f': 'when', text: atLine(t.hb, sold, t.hs, t.due)}), // 산 때 · 판 때(주문 1204-0557)
      h('p', {class: 'sj-trl', 'data-f': 'days', text: (sold ? '들고 있은 날 ' : '들고 있는 날 ') + t.days + '일 · ' + (sold ? soldWhy(t.how, t.n) : '정한 날(' + t.n + '일째)까지 ' + Math.max(0, t.n - t.days) + '일')})));
  li.addEventListener('click', e => { if (!e.target?.closest?.('a, details')) location.hash = go; }); // 줄 몸을 눌러도 회사 쪽(주문 1201-1538) · 「자세히」 서랍은 그 자리에서 열림(주문 1207-0117)
  return li;
}
export async function vTrades(X, mode = 's') {
  const [D, T, {S}] = await Promise.all([X.get(DST), load21(X.get), X.base()]), G = await g36Of(X, T), nameOf = k => G.name[k] ?? kNo(k) + '번째 꾀';
  const sold = mode === 's', title = sold ? '판 회사' : '산 회사', TR = D ? sellTrades(D) : null;
  if (!TR) return missPage(X, title, '사고 팔기 기록장을 받지 못했어요. 잠시 뒤 다시 열어 주세요.', true);
  const L = sold ? TR.sold : TR.hold, M = sold ? TR.S : TR.H, st = stOfD(M.diff);
  const list = h('ol', {class: 'sj-trl0', 'aria-label': title + ' 목록'}), more = h('button', {class: 'sj-trmore', type: 'button'});
  let shown = 0;
  const fill = () => { const end = Math.min(L.length, shown + (shown ? TR_STEP : TR_FIRST)); for (; shown < end; shown++) list.append(trRow(L[shown], mode, nameOf, D?.sell?.px, D)); const left = L.length - shown; more.hidden = left <= 0; more.textContent = left > 0 ? Math.min(TR_STEP, left) + '개 더 보기 · 남은 ' + NF.format(left) + '개' : ''; };
  more.addEventListener('click', fill); fill();
  const kids = [
    pageHead({kick: '기록 · ' + (sold ? '판 회사' : '산 회사'), h1: sold ? '무엇을 팔았나요?' : '무엇을 샀나요?', seal: sold ? '팖' : '삼', sealDn: st === 'dn', // 물음 넷처럼 쉽게(주문 1207-0117 · 사장님 2026-12-07(서울) 01:14 「니가 말한 것도 처리하고」)
      say: sold ? '판 회사예요. 판 날이 늦은 것부터 적었어요.' : '사서 아직 들고 있는 회사예요. 산 날이 늦은 것부터 적었어요.',
      more: [h('p', {class: 'sj-trbig', text: NF.format(M.n) + (sold ? '번 팔았어요' : '번 들고 있어요')}), // 큰 답 하나(주문 1207-0117)
        h('p', {class: 'sj-res sj-res-big', 'data-st': st}, shapeI(st), h('b', {text: (sold ? '판 것 모두 ' : '지금 값으로 모두 ') + moved(M.diff)})),
        h('details', {class: 'sj-drawer sj-trsumd'}, h('summary', {}, h('span', {class: 'sj-s1', text: '숫자 더 보기'}), chev()), // 묶음 숫자는 서랍 안(주문 1207-0117 — 지우지 않고 접음)
        h('dl', {class: 'sj-money sj-trsum', 'data-st': st}, // 회사 수 · 그대로 · 지금 값 모두(판 돈 모두) · 판 까닭(주문 1126-2137 · 일꾼 50명이 찾은 빈 곳)
        h('dt', {text: sold ? '판 것' : '들고 있는 것'}), h('dd', {text: NF.format(M.n) + '번 · ' + NF.format(new Set(L.map(t => t.code)).size) + '곳'}),
        h('dt', {text: '오른 · 내린 · 그대로'}), h('dd', {text: NF.format(M.up) + '번 · ' + NF.format(M.dn) + '번 · ' + NF.format(M.n - M.up - M.dn) + '번'}),
        h('dt', {text: sold ? '들고 있은 날' : '들고 있는 날'}), h('dd', {text: '보통 ' + (Math.round(M.days * 10) / 10) + '일'}),
        h('dt', {text: '산 돈'}), h('dd', {text: won(M.cost)}),
        h('dt', {text: sold ? '판 돈 모두' : '지금 값 모두'}), h('dd', {text: won(L.reduce((x, t) => x + t.p1 * TR.q, 0))}),
        ...(sold ? (W => [h('dt', {text: '정한 날 · 88원 줄 밑' + (W.t ? ' · 가장 높았던 값' : '') + (W.v ? ' · 내릴 것 같다' : '') + (W.o ? ' · 사장님 말씀' : '')}), h('dd', {text: NF.format(W.d) + '번 · ' + NF.format(W.c) + '번' + (W.t ? ' · ' + NF.format(W.t) + '번' : '') + (W.v ? ' · ' + NF.format(W.v) + '번' : '') + (W.o ? ' · ' + NF.format(W.o) + '번' : '')})])(whyCount(L)) : [])), // 가장 높았던 값 = 새 파는 법 ②(주문 1207-2144)
        h('p', {class: 'sj-note', text: '날은 장이 열린 날만 셌어요. ' + (sold ? '88원 줄은 100원에 산 것이 88원까지 내려온 값이에요. ' : '') + '모두 10주씩 샀다고 쳤어요. 산 때와 판 때는 줄마다 적었어요. 진짜 돈이 아니에요.'}))]}), // 산 때 · 판 때(주문 1204-0557)
    h('section', {class: 'sj-sec sj-tr', 'data-mode': sold ? 's' : 'b', 'data-n': String(L.length), 'aria-label': title + ' 낱낱이'},
      head(sold ? '팖' : '삼', sold ? '판 것' : '산 것', h('h2', {class: 'sj-h2'}, h('span', {class: 'sj-brush', text: sold ? '판 날이 늦은 것부터' : '산 날이 늦은 것부터'}), h('span', {class: 'sj-h2n', text: ' ' + NF.format(L.length) + '번'}))),
      L.length ? list : h('p', {class: 'sj-svnote', text: sold ? '아직 판 회사가 없어요.' : '지금 들고 있는 회사가 없어요.'}),
      L.length ? more : null),
    endSec(day(T?.asOf?.board), gotOf(S))];
  return frame({title, page: sold ? 'sold' : 'held', kids, tab: 4, rec: sold ? 7 : 6, next: {href: '#/r/t', label: '두 셈 견줌도 볼까?'}, when: sold ? null : D, halt: stopOf(D)}); // 산 회사만 맨 위 「몇 시 값」 띠(판 회사는 판 날 마지막 값뿐 · 주문 1202-1241)
}
/* ── 7단 사고판 기록(#/l/t · 주문 1127-1457 · 사장님 2026-11-27(서울) 14:57 「그리고 기록을 누르면 어떤 종목들 매매했고 얼마에 사서 얼마에 매도해서 얼마 수익났는지도 하고 7단 클릭 구조로 만들어」
   · docs/design/record-2026-11-27/order-1457.txt) — 1단 기록 → 2단 판 것 · 들고 있는 것 → 3단 꾀 → 4단 업종 → 5단 종목 → 6단 사고판 건 → 7단 한 건(산 값 · 판 값 · 수익)
   단마다 누르는 줄(48 넘게) · 위에 일곱 단 길(지금 단 · 앞 단은 눌러 돌아감) · 줄마다 몇 번 · 산 돈 → 판 돈(들고 있으면 지금 값) · 수익(▲ 빨강 · ▼ 파랑 · 프로 · 원)
   차례 = 수익률 높은 차례(같으면 이름 차례) · 사고 팔기 셈(sell-v1 · 종가 · 10주 · 가짜 돈) · 「매수 · 매도」는 「산 · 판」 ── */
export const WK7 = Object.freeze(['기록', '판 것 · 들고 있는 것', '꾀', '분야', '회사', '사고판 건', '한 건']);
const wkHref = segs => '#/l/t' + segs.map(x => '/' + encodeURIComponent(x)).join('');
export const wkSum = (L, q) => { const c = L.reduce((a, t) => a + t.p0 * q, 0), v = L.reduce((a, t) => a + t.p1 * q, 0); return {n: L.length, c, v, d: v - c, r: c > 0 ? v / c - 1 : 0}; };
const wkInd = D => c => (typeof D?.co?.[c]?.[1] === 'string' && D.co[c][1].trim()) || '그 밖 분야';
const wkRes = m => { const st = stOfD(m.d); return h('span', {class: 'sj-wkg sj-res', 'data-st': st}, shapeI(st), h('b', {text: glRateT(m.r)}), h('span', {class: 'sj-wkgm', text: moved(m.d)})); };
function wkRow(href, title, sub, m, held) {
  return h('li', {class: 'sj-wki', 'data-st': stOfD(m.d)}, h('a', {class: 'sj-wkrow', href},
    h('span', {class: 'sj-wkt'}, h('b', {'data-proper': sub ? '' : null, text: title}), sub ? h('span', {class: 'sj-wks', text: sub}) : null), // sub(회사 번호)가 있으면 title = 회사 이름(남의 이름)
    h('span', {class: 'sj-wkm', text: NF.format(m.n) + '번 · 산 돈 ' + won(m.c) + ' → ' + (held ? '지금 ' : '판 돈 ') + won(m.v)}),
    wkRes(m), h('i', {class: 'sj-wkgo', 'aria-hidden': 'true', text: '›'})));
}
/** 묶기 — L 을 key 로 나눠 [key, 묶음, 셈] · 수익률 높은 차례(같으면 이름 차례) */
const wkGroup = (L, key, q, name) => { const m = new Map(); for (const t of L) { const k = key(t); if (!m.has(k)) m.set(k, []); m.get(k).push(t); }
  return [...m.entries()].map(([k, G]) => [k, G, wkSum(G, q)]).sort((a, b) => b[2].r - a[2].r || String(name(a[0])).localeCompare(String(name(b[0])))); };
export async function vWalk(X, rest = '') {
  const [D, T, {S}] = await Promise.all([X.get(DST), load21(X.get), X.base()]), G = await g36Of(X, T), nameOf = k => G.name[k] ?? kNo(k) + '번째 꾀';
  const TR = D ? sellTrades(D) : null;
  if (!TR) return missPage(X, '7단 사고판 기록', '사고 팔기 기록장을 받지 못했어요. 잠시 뒤 다시 열어 주세요.', true);
  const q = TR.q, ind = wkInd(D), seg = String(rest ?? '').split('/').filter(Boolean).map(x => { try { return decodeURIComponent(x); } catch { return x; } }).slice(0, 5);
  const [st, k, iv, code, ix] = seg, held = st === 'h';
  // 단마다 거르기 — 맞는 것이 없으면 그 앞 단까지만
  const LV = [[...TR.sold, ...TR.hold]];
  if (st === 's' || st === 'h') LV.push(held ? TR.hold : TR.sold);
  if (LV.length === 2 && k != null && KKOE.test(k)) LV.push(LV[1].filter(t => t.k === k));
  if (LV.length === 3 && iv != null) LV.push(LV[2].filter(t => ind(t.code) === iv));
  if (LV.length === 4 && code != null) LV.push(LV[3].filter(t => t.code === code));
  if (LV.length === 5 && ix != null) LV.push(LV[4].filter(t => String(t.i) === ix));
  while (LV.length > 1 && !LV[LV.length - 1].length) LV.pop();
  const lv = LV.length - 1, segs = seg.slice(0, lv), L = LV[lv]; // lv 0 = 2단(판 것 · 들고 있는 것 고르기) … lv 5 = 7단(한 건)
  const coOf = c => D.co?.[c]?.[0] ?? c, labels = [st === 'h' ? '들고 있는 것' : '판 것', lv >= 2 ? nameOf(k) : '', lv >= 3 ? iv : '', lv >= 4 ? coOf(code) : '', lv >= 5 && L[0] ? mday(L[0].d0) + ' 산 것' : ''];
  const step = lv + 2, hrefs = Array.from({length: 6}, (_, i) => wkHref(seg.slice(0, i)));
  const path = h('ol', {class: 'sj-wkp', 'aria-label': '일곱 단 길 — 지금 ' + step + '단'},
    ...WK7.map((w, i) => { const on = i + 1 === step, done = i + 1 < step, t = (i + 1) + '단 ' + (i >= 1 && i <= lv ? labels[i - 1] : w);
      return h('li', {class: on ? 'sj-wkon' : done ? 'sj-wkdone' : 'sj-wknext', 'aria-current': on ? 'step' : null}, done ? h('a', {href: i === 0 ? '#/l/a' : hrefs[i - 1], text: t}) : h('span', {text: t})); }));
  const all = wkSum(L, q);
  let body;
  if (lv === 0) body = h('ol', {class: 'sj-wkl'}, wkRow(wkHref(['s']), '판 것', '정한 날이 되거나 값이 내려 판 것', wkSum(TR.sold, q), false), wkRow(wkHref(['h']), '들고 있는 것', '아직 들고 있는 것(지금 값으로 셈)', wkSum(TR.hold, q), true)); // 「지금 값」 = 맨 위 띠의 몇 시 값(주문 1202-1241)
  else if (lv === 1) body = h('ol', {class: 'sj-wkl'}, ...wkGroup(L, t => t.k, q, nameOf).map(([kk, , m]) => wkRow(wkHref([st, kk]), nameOf(kk), null, m, held)));
  else if (lv === 2) body = h('ol', {class: 'sj-wkl'}, ...wkGroup(L, t => ind(t.code), q, x => x).map(([x, , m]) => wkRow(wkHref([st, k, x]), x, null, m, held)));
  else if (lv === 3) body = h('ol', {class: 'sj-wkl'}, ...wkGroup(L, t => t.code, q, coOf).map(([c, , m]) => wkRow(wkHref([st, k, iv, c]), coOf(c), c, m, held)));
  else if (lv === 4) body = h('ol', {class: 'sj-wkl'}, ...[...L].sort((a, b) => String(b.d0).localeCompare(String(a.d0)) || a.i - b.i).map(t => wkRow(wkHref([st, k, iv, code, String(t.i)]), mday(t.d0) + ' 산 것', held ? (isLiveDay(t.d1, D) ? '지금까지' : mday(t.d1) + ' 마지막 값까지') : mday(t.d1) + ' 판 것', wkSum([t], q), held)));
  else { const t = L[0], m = wkSum([t], q);
    body = h('div', {class: 'sj-wk1'},
      h('dl', {class: 'sj-wkdl'},
        h('dt', {text: '회사'}), h('dd', {'data-proper': '', text: coOf(t.code) + ' · ' + t.code}),
        h('dt', {text: '꾀 · 분야'}), h('dd', {text: nameOf(t.k) + ' · ' + ind(t.code)}),
        h('dt', {text: '산 날 · 산 값'}), h('dd', {text: mday(t.d0) + ' · 한 주 ' + won(t.p0)}),
        h('dt', {text: '산 돈'}), h('dd', {text: won(t.p0 * q) + '(' + q + '주)'}),
        h('dt', {text: held ? '지금 값' : '판 날 · 판 값'}), h('dd', {text: (held ? heldLab(t.d1, D) : mday(t.d1)) + ' · 한 주 ' + won(t.p1)}),
        h('dt', {text: held ? '지금 값 모두' : '판 돈'}), h('dd', {text: won(t.p1 * q) + '(' + q + '주)'}),
        h('dt', {text: held ? '들고 있는 날' : '들고 있은 날'}), h('dd', {text: t.days + '일 · ' + (held ? '정한 날(' + t.n + '일째)까지 ' + Math.max(0, t.n - t.days) + '일' : soldWhy(t.how, t.n))})), // 판 까닭 한 곳(주문 1205-2005 — 「내릴 것 같다」 v)
      h('p', {class: 'sj-trw', 'data-f': 'when', text: atLine(t.hb, !held, t.hs, t.due)}), // 산 때 · 판 때(주문 1204-0557)
      h('p', {class: 'sj-wkbig', 'data-st': stOfD(m.d)}, h('span', {class: 'sj-wkbk', text: '늘고 준 돈'}), wkRes(m))); }
  const title = step + '단 · ' + (lv === 0 ? '판 것 · 들고 있는 것' : labels[lv - 1]);
  const kids = [
    h('section', {class: 'sj-sec sj-wk', 'data-lv': String(step), 'data-n': String(L.length), 'aria-label': '7단 사고판 기록'},
      h('p', {class: 'sj-k', text: '기록 · 7단 사고판 기록'}),
      h('h1', {class: 'sj-wkh1', text: title}),
      path,
      lv < 5 ? h('p', {class: 'sj-wksum'}, h('span', {text: (lv === 0 ? '모두 ' : '이 안에 ') + NF.format(all.n) + '번 · 산 돈 ' + won(all.c) + ' → ' + (lv === 0 ? '판 돈과 지금 값 ' : held ? '지금 ' : '판 돈 ') + won(all.v)}), wkRes(all)) : null,
      lv < 5 ? h('p', {class: 'sj-gllead', text: (lv === 0 ? '눌러서 한 단씩 들어가요. ' : '') + (lv < 4 ? '산 돈보다 많이 늘어난 차례예요.' : '산 날이 늦은 것부터예요.')}) : null,
      body,
      lv > 0 ? h('a', {class: 'sj-go sj-wkback', href: hrefs[lv - 1]}, h('span', {text: '한 단 위로'}), h('i', {'aria-hidden': 'true', text: '›'})) : null,
      h('p', {class: 'sj-note', text: '오르면 빨강 ▲, 내리면 파랑 ▼이에요. 모두 10주씩 샀다고 쳤어요. ' + sellWhen(D) + ' 진짜 돈이 아니에요.'})), // 주문 1204-0557 · 새 파는 법(주문 1207-2144)
    endSec(day(T?.asOf?.board), gotOf(S))];
  return frame({title: '7단 사고판 기록', page: 'walk', kids, tab: 4, rec: 99, next: lv < 5 ? null : {href: '#/l/t', label: '처음 단으로 볼까?'}, when: lv === 0 || held ? D : null, halt: stopOf(D)}); // 판 것 길은 띠 없음(판 값뿐 · 주문 1202-1241)
}
/* ── 한눈에(#/l/a · 주문 1125-2101 · 사장님 2026-11-25(서울) 20:52 「전체 투자 자산, 수익률, 자산 배분, 기간별 추이까지 한 화면에서 … 어떠한 꾀가 많이 골랐던 업종이 어떠한 분야였는지 그림으로도 한 눈에」 · 21:01 「응 한시간 이내 만들어」) ──
 *  사고 팔기 셈(sell-v1 · 종가 · 10주) 모두 — 들인 돈 · 지금 값(판 돈 + 들고 있는 회사 가장 늦은 종가) · 늘고 준 돈 · 프로
 *  지금 값 나눔 = 들고 있는 회사 업종별 + 판 돈(동그라미) · 지나온 흐름 = 쌓인 장부 전체(tt · 사기만 셈 · 기간 고르기) · 꾀마다 고른 업종(모든 산 셈 번수 · 막대 = 가장 많이 · 두 번째 · 나머지)
 *  업종 색 = 들고 있는 값 큰 업종 여덟(같으면 고른 번수 · 이름 차례) · 나머지는 「그 밖 업종」 회색 · 빨강 없음 · 그림 속 글 없음(글은 밖) · 인라인 꾸밈 없음 */
const GL_COL = Object.freeze(['#20323A', '#2F7F86', '#D99A00', '#5B6FB5', '#7FB08F', '#A07A4A', '#8A6FB0', '#4F9A6B']), GL_ETC = '#B9C6CA', GL_CASH = '#E6D9B8', GL_ETCN = '그 밖 업종', GL_K1 = '#20323A', GL_K2 = '#2F7F86';
export const glIeyo = w => { const c = String(w ?? '').trim().slice(-1).charCodeAt(0); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 === 0 ? '예요' : '이에요'; }; // 받침 없으면 「예요」
export const glShare = (a, b) => (b > 0 ? Math.round(a / b * 100) : 0);
export function glanceOf(D) {
  const TR = sellTrades(D); if (!TR) return null;
  const q = TR.q, all = [...TR.hold, ...TR.sold], indOf = code => (typeof D.co?.[code]?.[1] === 'string' && D.co[code][1].trim()) || GL_ETCN;
  const cost = all.reduce((a, t) => a + t.p0 * q, 0), cash = TR.sold.reduce((a, t) => a + t.p1 * q, 0), held = TR.hold.reduce((a, t) => a + t.p1 * q, 0), val = cash + held;
  const pickN = new Map(); for (const t of all) { const i = indOf(t.code); pickN.set(i, (pickN.get(i) ?? 0) + 1); }
  const heldV = new Map(); for (const t of TR.hold) { const i = indOf(t.code); heldV.set(i, (heldV.get(i) ?? 0) + t.p1 * q); } // 색 차례 = 들고 있는 값 큰 업종 → 고른 번수 → 이름
  const top = [...pickN.keys()].filter(i => i !== GL_ETCN).sort((a, b) => (heldV.get(b) ?? 0) - (heldV.get(a) ?? 0) || pickN.get(b) - pickN.get(a) || a.localeCompare(b)).slice(0, GL_COL.length);
  const keyOf = i => (top.includes(i) ? i : GL_ETCN), colOf = i => (top.includes(i) ? GL_COL[top.indexOf(i)] : GL_ETC);
  const byInd = new Map(); for (const t of TR.hold) { const k = keyOf(indOf(t.code)); byInd.set(k, (byInd.get(k) ?? 0) + t.p1 * q); }
  const parts = [...top.filter(i => byInd.has(i)).map(i => ({name: i, v: byInd.get(i), col: colOf(i)})), ...(byInd.has(GL_ETCN) ? [{name: GL_ETCN, v: byInd.get(GL_ETCN), col: GL_ETC}] : []), ...(cash > 0 ? [{name: '판 돈', v: cash, col: GL_CASH, cash: true}] : [])];
  const per = new Map(); for (const t of all) { const m = per.get(t.k) ?? {n: 0, raw: new Map(), seg: new Map()}; const i = indOf(t.code); m.n++; m.raw.set(i, (m.raw.get(i) ?? 0) + 1); m.seg.set(keyOf(i), (m.seg.get(keyOf(i)) ?? 0) + 1); per.set(t.k, m); }
  const kk = [...per.keys()].sort().map(k => { const m = per.get(k), L = [...m.raw.entries()].filter(([i]) => i !== GL_ETCN).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])), best = L[0] ?? null, next = L[1] ?? null, rest = m.n - (best?.[1] ?? 0) - (next?.[1] ?? 0);
    return {k, n: m.n, best, next, segs: [...(best ? [{name: best[0], c: best[1], col: GL_K1}] : []), ...(next ? [{name: next[0], c: next[1], col: GL_K2}] : []), ...(rest > 0 ? [{name: '나머지 업종', c: rest, col: GL_ETC}] : [])]}; }); // 막대 = 그 꾀가 가장 많이 고른 업종(진한 색) · 두 번째(청록) · 나머지(회색)
  return {q, cost, val, cash, held, diff: val - cost, r: cost > 0 ? val / cost - 1 : 0, n: all.length, nHold: TR.hold.length, nSold: TR.sold.length, parts, top, kk};
}
/* 꾀별 나눔 서른여섯 꾀 모두(주문 1127-0938 · 사장님 2026-11-27(서울) 09:38 「지금은 몇개만 표현했다 36개 모두를 표기 하라」 · docs/design/record-2026-11-27/order-0938.txt)
   색 = 여섯 집안(먹 · 청록 · 금 · 남 · 쑥 · 밤) × 여섯 단(진함 → 옅음) — 지금 값 큰 차례로 집안을 돌려 이웃 조각은 늘 다른 집안 · 첫 여섯은 옛 색 그대로 · 빨강 없음 */
const GL_FAM = Object.freeze([['#20323A', '#3B5562', '#56717E', '#7690A0', '#9CB2BE', '#C3D3DA'], ['#2F7F86', '#4B959B', '#68AAAF', '#88BFC3', '#ABD3D6', '#CDE6E8'], ['#D99A00', '#E2AC2E', '#E8BD59', '#EECD84', '#F3DDAD', '#F8EDD4'],
  ['#5B6FB5', '#7383C1', '#8C99CD', '#A6AFDA', '#C1C8E6', '#DDE1F2'], ['#7FB08F', '#93BDA1', '#A7CAB3', '#BCD7C5', '#D0E4D7', '#E5F1E9'], ['#A07A4A', '#B08E63', '#C0A27D', '#D0B798', '#DFCCB4', '#EFE3D3']]);
export const GL_COL36 = Object.freeze(Array.from({length: 36}, (_, j) => GL_FAM[j % 6][Math.floor(j / 6)]));
const GL_PALE = new Set(GL_FAM.flatMap(f => f.slice(3))); // 옅은 단 — 이름표 점에 테두리(흰 바탕에서도 보이게)
const glDot = col => s('svg', {class: 'sj-gldot', viewBox: '0 0 10 10', 'aria-hidden': 'true'}, s('rect', {x: 0.5, y: 0.5, width: 9, height: 9, rx: 4.5, fill: col, ...(GL_PALE.has(col) ? {stroke: '#7690A0', 'stroke-width': 1} : {})}));
const GL_LIGHT = new Set([GL_ETC, GL_CASH, '#7FB08F', '#D99A00', ...GL_FAM.flatMap((f, i) => (i === 2 || i === 4 ? f : f.slice(2)))]); // 밝은 조각 위 숫자는 먹색
export const glWonS = v => { const a = Math.abs(v); return a >= 1e8 ? (Math.round(a / 1e6) / 100).toFixed(2) + '억' : a >= 1e4 ? NF.format(Math.round(a / 1e4)) + '만' : NF.format(Math.round(a)); }; // 동그라미 가운데 줄인 값(14.48억 · 7,575만)
function glDonut(parts) { // 동그라미(보내 주신 본보기 그대로 — 조각 · 조각 안 몫 숫자 · 가운데 총 자산은 글로 겹침) · 12시에서 시계 방향 · 140 × 140 그대로(글 17 그대로 보이게)
  const tot = parts.reduce((a, x) => a + x.v, 0), R = 54, C = 2 * Math.PI * R; let at = 0;
  const arcs = [], labs = [];
  for (const x of parts) {
    const f = tot > 0 ? x.v / tot : 0, len = f * C, gap = parts.length > 1 && len > 3 ? 2 : 0, mid = (at + len / 2) / C * 2 * Math.PI - Math.PI / 2, sh = glShare(x.v, tot);
    arcs.push(s('circle', {cx: 70, cy: 70, r: R, fill: 'none', stroke: x.col, 'stroke-width': 28, transform: 'rotate(-90 70 70)', 'stroke-dasharray': Math.max(0, len - gap).toFixed(2) + ' ' + (C - len + gap).toFixed(2), 'stroke-dashoffset': (-at).toFixed(2), 'data-part': x.name}));
    if (sh >= 8) labs.push(s('text', {class: 'sj-pfsl' + (GL_LIGHT.has(x.col) ? ' sj-pfsl-dk' : ''), x: (70 + R * Math.cos(mid)).toFixed(1), y: (70 + R * Math.sin(mid)).toFixed(1), 'text-anchor': 'middle', 'dominant-baseline': 'central', 'aria-hidden': 'true', text: String(sh)}));
    at += len;
  }
  return s('svg', {class: 'sj-gldo', viewBox: '0 0 140 140', width: 140, height: 140, role: 'img', 'aria-label': '나눔 — ' + parts.map(x => x.name + ' ' + glShare(x.v, tot) + '프로').join(' · ')}, s('circle', {cx: 70, cy: 70, r: R, fill: 'none', stroke: '#EEF3F2', 'stroke-width': 28}), ...arcs, ...labs);
}
export const GL_SPAN = Object.freeze([['1개월', 21], ['3개월', 63], ['6개월', 126], ['1년', 250]]); // 본보기 그대로 넷 · 앞 기간보다 쌓인 날이 많아야 누를 수 있음
const GL_SPANT = Object.freeze({'1개월': '한 달', '3개월': '석 달', '6개월': '여섯 달', '1년': '1년'}); // 단추 글만 쉬운 말(주문 1129-1340) — data-span 은 그대로
export const glPp = r => { const v = Math.round(r * 1000) / 10; return (v > 0 ? '+' : v < 0 ? '-' : '') + Math.abs(v).toFixed(1) + '프로'; }; // 눈금 글(+1.0프로 · 0.0프로 · -2.5프로)
export function glTT(D) { const T = D?.sell?.tt; if (!T || !Array.isArray(T.days)) return []; return T.days.map((d, i) => [d, T.c?.[i], T.v?.[i]]).filter(([d, c, v]) => typeof d === 'string' && fin(c) && c > 0 && fin(v)).map(([d, c, v]) => [d, v / c - 1]); }
function glTrend(D) { // 최근 수익률 추이(보내 주신 본보기 그대로 — 제목 · 기간 넷 한 덩이 · 끝 값 말풍선 · 왼쪽 눈금 셋 · 옅은 가로줄 · 점 찍은 꺾은선과 밑 칠 · 아래 날짜) — 사고 팔기 셈 날마다(sell.tt)
  // 점 누르기(주문 1127-1705 · 사장님 2026-11-27(서울) 17:05 「어」 — 「다음은 꺾은선의 점을 누르면 그날 숫자가 뜨게 할까요?」의 답 · docs/design/record-2026-11-27/order-1705.txt)
  //   그림을 누르면 가장 가까운 장날 · 「앞 장날 · 뒤 장날」 단추(48 넘게) — 고른 날에 세로 줄 · 큰 점 · 아래 칸에 그날 수익률(▲ 빨강 · ▼ 파랑) · 늘고 준 돈 · 처음엔 마지막 날
  // 아래 칸 말을 날마다 카드와 같게(주문 1203-1942 · 사장님 2026-12-03(서울) 19:42 「응」 — 물음 「다음으로, 꺾은선 점을 누를 때 나오는 칸도 같은 말로 맞출까요?」의 답 · 앞 주문 1203-1415 기승전결 카드)
  //   「산 돈보다」 → 「산 돈 모두보다」 · 옛 「산 돈 ○ · 그날 값 ○」 한 줄 → 들고 있는 것의 값 · 산 돈 모두 · 판 돈 모두 세 줄(카드와 같은 셈 glDays — hv + sW − c = 늘고 준 돈) · 「그날 값」 낱말 0
  const T = D?.sell?.tt, P = !T || !Array.isArray(T.days) ? [] : T.days.map((d, i) => [d, T.c?.[i], T.v?.[i]]).filter(([d, c, v]) => typeof d === 'string' && fin(c) && c > 0 && fin(v)).map(([d, c, v]) => [d, v / c - 1, c, v]);
  const byD = new Map(glDays(D).map(x => [x.d, x])); // 날마다 카드와 같은 셈(판 돈 모두 · 들고 있는 것의 값)
  if (P.length < 2) return h('section', {class: 'sj-sec sj-pftr', 'data-n': String(P.length)}, h('h2', {class: 'sj-pfh2', text: '요즘 돈이 걸어온 길'}), h('p', {class: 'sj-gllead', text: '아직 쌓인 날이 이틀이 안 돼요.'}));
  const svg = s('svg', {class: 'sj-gltrs', viewBox: '0 0 300 150', preserveAspectRatio: 'none', 'aria-hidden': 'true'}), yl = h('div', {class: 'sj-pfy', 'aria-hidden': 'true'}), xl = h('div', {class: 'sj-pfx'}), last = h('p', {class: 'sj-pflast sj-res'}), cap = h('p', {class: 'sj-gltrc'});
  const prev = h('button', {class: 'sj-glpkb', type: 'button', 'data-go': '-1', text: '‹ 앞 장날'}), next = h('button', {class: 'sj-glpkb', type: 'button', 'data-go': '1', text: '뒤 장날 ›'}), dayB = h('b', {class: 'sj-glpkd'});
  const pkh = h('p', {class: 'sj-glpkh'}), pkt = h('p', {class: 'sj-glpkt'}), pick = h('div', {class: 'sj-glpk', 'aria-live': 'polite'}, h('div', {class: 'sj-glpkn', role: 'group', 'aria-label': '그날 보기'}, prev, dayB, next), pkh, pkt);
  let L = P, sel = 0, X = () => 0, Y = () => 0;
  const mark = () => { // 고른 날 — 세로 줄 · 큰 점 · 아래 칸
    svg.querySelectorAll('.sj-glpkl, .sj-glpkc').forEach(e => e.remove());
    const [d, r, c, v] = L[sel], x = X(sel).toFixed(1), y = Y(r).toFixed(1), st = stOfD(v - c);
    svg.append(s('line', {class: 'sj-glpkl', x1: x, x2: x, y1: 0, y2: 150}), s('path', {class: 'sj-glpkc', d: 'M' + x + ' ' + y + ' l0 0'}));
    pick.dataset.day = d; pick.dataset.i = String(sel);
    dayB.textContent = mday(d) + '(' + glWk(d) + ')';
    pkh.replaceChildren(h('span', {class: 'sj-glpkk', text: GLD_T.fC + '보다'}), h('span', {class: 'sj-wkg sj-res', 'data-st': st}, shapeI(st), h('b', {text: glRateT(r)}), h('span', {class: 'sj-wkgm', text: moved(v - c)})));
    const yd = byD.get(d), row = (f, lab, w) => h('span', {class: 'sj-glpkr', 'data-f': f, text: lab + ' ' + won(w)}); // 날마다 카드와 같은 이름 · 같은 차례(기 들고 있는 것의 값 → 승 산 돈 모두 · 판 돈 모두)
    pkt.replaceChildren(...(yd ? [row('hv', GLD_T.fH, yd.hv), row('cb', GLD_T.fC, c), row('cs', GLD_T.fS, yd.sW)] : [row('cb', GLD_T.fC, c)]));
    prev.disabled = sel <= 0; next.disabled = sel >= L.length - 1;
  };
  const go = i => { sel = Math.max(0, Math.min(L.length - 1, i)); mark(); };
  prev.addEventListener('click', () => go(sel - 1)); next.addEventListener('click', () => go(sel + 1));
  svg.addEventListener('click', e => { const q = svg.getBoundingClientRect(); if (!(q.width > 0)) return; const x = (e.clientX - q.left) / q.width * 300; go(L.length > 1 ? Math.round((x - 5) / 290 * (L.length - 1)) : 0); });
  const draw = ([t, n]) => {
    L = P.slice(-(n + 1)); const vs = L.map(x => x[1]), mx = Math.max(-Math.min(0, ...vs), Math.max(0, ...vs)) || 0.01, y0 = -mx * 1.15, y1 = mx * 1.15; // 0 을 가운데에 — 가운데 눈금 「0.0프로」 = 점선(주문 1126-2137 · 일꾼 19 「점선이 0이라는데 눈금은 −0.7」)
    X = i => (L.length > 1 ? i / (L.length - 1) * 290 + 5 : 150); Y = v => 146 - (v - y0) / (y1 - y0) * 142;
    const pts = L.map((x, i) => [X(i).toFixed(1), Y(x[1]).toFixed(1)]), line = pts.map(([x, y], i) => (i ? 'L' : 'M') + x + ' ' + y).join(' ');
    svg.replaceChildren(s('rect', {class: 'sj-gltrbg', x: 0, y: 0, width: 300, height: 150}), ...[4, 75, 146].map(y => s('line', {class: 'sj-pfgrid', x1: 0, x2: 300, y1: y, y2: y})), s('line', {class: 'sj-gltr100', x1: 0, x2: 300, y1: Y(0).toFixed(1), y2: Y(0).toFixed(1)}),
      s('path', {class: 'sj-pfarea', d: line + ' L' + pts[pts.length - 1][0] + ' 150 L' + pts[0][0] + ' 150 Z'}), s('path', {class: 'sj-gltrp', d: line, 'data-n': String(L.length)}),
      ...pts.map(([x, y], i) => s('path', {class: 'sj-pfdot' + (i === pts.length - 1 ? ' sj-pfdot-end' : ''), d: 'M' + x + ' ' + y + ' l0 0'})));
    yl.replaceChildren(...[y1, (y0 + y1) / 2, y0].map(v => h('span', {text: glPp(v)})));
    xl.replaceChildren(...[L[0][0], L[Math.floor((L.length - 1) / 2)][0], L[L.length - 1][0]].map(d => h('span', {text: mday(d)})));
    const r = L[L.length - 1][1], st = stOfD(Math.round(r * 1000));
    last.dataset.st = st; last.replaceChildren(shapeI(st), h('b', {text: glPp(r)}));
    cap.textContent = mday(L[0][0]) + '부터 ' + mday(L[L.length - 1][0]) + '까지 · 장날 ' + L.length + '일 · ' + mday(L[L.length - 1][0]) + ' ' + pctText(r);
    for (const b of btns) b.setAttribute('aria-pressed', b.dataset.span === t ? 'true' : 'false');
    go(L.length - 1); // 기간을 바꾸면 마지막 날부터
  };
  const btns = GL_SPAN.map(([t, n], j) => { const on = j === 0 || P.length - 1 > GL_SPAN[j - 1][1], b = h('button', {class: 'sj-glsp', type: 'button', 'data-span': t, text: GL_SPANT[t] ?? t, disabled: on ? null : ''}); if (on) b.addEventListener('click', () => draw([t, n])); return b; });
  draw(GL_SPAN[0]);
  return h('section', {class: 'sj-sec sj-pftr', 'data-n': String(P.length), 'aria-label': '요즘 돈이 걸어온 길'},
    h('div', {class: 'sj-pftrhd'}, h('h2', {class: 'sj-pfh2', text: '요즘 돈이 걸어온 길'}), h('div', {class: 'sj-glsps', role: 'group', 'aria-label': '동안 고르기'}, ...btns)),
    last, h('div', {class: 'sj-pfch'}, yl, svg, h('i', {class: 'sj-pfxs', 'aria-hidden': 'true'}), xl), cap, pick,
    h('p', {class: 'sj-gllead', text: '꾀 서른여섯이 사고판 것을 날마다 모두 합쳤어요. 산 돈보다 몇 프로 늘고 줄었는지 그렸어요. 점선이 0이에요. 그림의 점을 누르면 그날 숫자가 나와요. 「앞 장날」 「뒤 장날」을 눌러도 돼요. 긴 동안 단추는 날이 더 쌓이면 눌려요.'}));
}
/* ── 날마다 보기 · 총 보유 금액 · 보유 종목(주문 1126-2137 · 사장님 2026-11-26(서울) 21:37 「총 매수 금액은 표기 되어 있는대 총 보유 금액은 표기가 되어 있지 않아 그리고 몇종목 보유하고 있는지
   수자가 나타나지 않고 있고 날짜별 표기와 기타등등은 에이전트 50개 가동해서 뭐가 더 필요한지 찾아내서 더 채워라」 — docs/design/record-2026-11-26/order-2137.txt · 일꾼 50명의 답 rec50-sum.md)
   날마다 = 장부가 날마다 적은 sell.tt(c 그날까지 들인 돈 · v 그날 값 모두 = 들고 있는 것 그날 종가 + 판 돈) + 그날 산 것 · 판 것 · 그날 끝에 들고 있는 것(번 · 곳) · 새 날이 위 · 처음 다섯 날 + 「더 보기」
   늘어난 날도 줄어든 날도 같은 크기 · 같은 모양(▲ · ▼ · ―) · 가장 좋은 날 뽐내기 없음 · 가짜 돈 · 앞날을 맞히지 않음 ── */
const GL_WK = '일월화수목금토';
export const glWk = d => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(d ?? '')); return m ? GL_WK[new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).getUTCDay()] : ''; };
/** [{d, c, v, g = v − c, dg = 앞 장날보다 바뀐 g(첫날 null), nBuy, nSell, nHeld, cHeld(곳), buyW · sellW = 그날 산 돈 · 그날 판 돈, sW = 판 돈 모두, hv = 들고 있는 것의 값}] · 날 차례(옛 날 → 새 날)
 *  그날 산 돈 = 그날 산 것마다 산 값 × 주 수 · 그날 판 돈 = 그날 판 것마다 판 값 × 주 수(주문 1201-0251 · 사장님 2026-12-01(서울) 02:51 「하루 매수한 금액 그리고 하로 매도한 금액 표기 되게 하라」)
 *  판 돈 모두(sW) = 그날까지 판 것마다 판 값 × 주 수 · 들고 있는 것의 값(hv) = 그날 값 모두(v) − 판 돈 모두 = 그날 끝에 들고 있는 것을 그날 마지막 값으로 센 돈(주문 1203-1415 기 · 승)
 *  그래서 셈은 늘 hv + sW − c = g(결) — 화면 네 덩이가 같은 숫자에서 나옴 */
export function glDays(D) {
  const TR = sellTrades(D), T = D?.sell?.tt;
  if (!TR || !T || !Array.isArray(T.days)) return [];
  const all = [...TR.hold, ...TR.sold], R = T.days.map((d, i) => [d, T.c?.[i], T.v?.[i]]).filter(([d, c, v]) => typeof d === 'string' && fin(c) && c > 0 && fin(v));
  const cntOf = (L, f) => { const m = new Map(); for (const t of L) { const hm = t[f] ?? '15:30'; m.set(hm, (m.get(hm) ?? 0) + 1); } return m; }; // 그날 산 때 · 판 때(주문 1204-0557 — 때가 없는 옛 자료는 그날 마지막 값)
  return R.map(([d, c, v], j) => {
    const held = all.filter(t => t.d0 <= d && (t.how === 'h' || t.d1 > d)), sW = TR.sold.filter(t => t.d1 <= d).reduce((a, t) => a + t.p1 * TR.q, 0), B = all.filter(t => t.d0 === d), S = TR.sold.filter(t => t.d1 === d);
    return {d, c, v, g: v - c, dg: j ? (v - c) - (R[j - 1][2] - R[j - 1][1]) : null, nBuy: all.filter(t => t.d0 === d).length, nSell: TR.sold.filter(t => t.d1 === d).length, nHeld: held.length, cHeld: new Set(held.map(t => t.code)).size, sW, hv: v - sW,
      buyW: all.filter(t => t.d0 === d).reduce((a, t) => a + t.p0 * TR.q, 0), sellW: TR.sold.filter(t => t.d1 === d).reduce((a, t) => a + t.p1 * TR.q, 0),
      B, S, atB: atDay('buy', cntOf(B, 'hb')), atS: atDay('sell', cntOf(S, 'hs')), q: TR.q, nm: c => (Array.isArray(D.co?.[c]) && typeof D.co[c][0] === 'string' && D.co[c][0].trim() ? D.co[c][0].trim() : c)}; // 누르면 회사마다 산 돈 · 판 돈(주문 1201-1021)
  });
}
const GL_DAY0 = 5; // 처음 보이는 날 수(새 날부터) — 나머지는 「더 보기」
const glVs = (lab, v) => (Math.round(v) === 0 ? lab + '과 같아요' : lab + '보다 ' + moved(v)); // 「앞 장날보다 ○원 늘었어요」 · 같으면 「앞 장날과 같아요」
/* 날마다 카드 기승전결(주문 1203-1415 · 사장님 2026-12-03(서울) 14:15 「산돈 판돈이 지금까지 총액인지 오늘인지 헷갈리고 그리고 현재 보유중인 보유값이 얼마인지 이런부분이 정리정돈이 제대로 되어있지 않아
   그래서 기승전결려 제대로 표현하고 더 스마트힌 표현방법으로 할수있도록 공부해서 움직이는 도식화로 만ㄷㄹ어 에이전트 50개 만ㄷㄹ어서 학습시키고」 · 14:23 「응」 — docs/design/money-flow-2026-12-03/order-1415.txt · 일꾼 50명 agents50.md)
   기 그날 끝에 들고 있는 것(곳 · 번 · 그 값) → 승 처음부터 그날까지 모두(산 돈 모두 · 판 돈 모두) → 전 그날 하루만(그날 산 돈 · 그날 판 돈 · 누르면 회사마다) → 결 그래서(산 돈 모두보다 늘거나 준 돈 · 그림 · 셈 한 줄 · 앞 장날보다)
   숫자 앞에 늘 범위 낱말 · 「그날 값」 낱말은 카드에서 뺌(일꾼 50) · 가장 큰 숫자는 결 하나 · 그 다음 기의 값(일꾼 28 · 36) · 앞 장날보다는 작게(일꾼 38) · 늘어도 줄어도 같은 크기 · 같은 움직임(일꾼 46) */
const GLD_T = Object.freeze({hold: '그날 끝에 들고 있는 것', cum: '처음부터 그날까지 모두', day: '그날 하루만', so: '그래서', tag: ['기', '승', '전', '결'],
  co: '그날 사고판 회사 보기', calc: '들고 있는 것의 값과 판 돈 모두를 더한 뒤, 산 돈 모두를 뺐어요.',
  fC: '산 돈 모두', fUp: '늘어난 돈', fDn: '줄어든 돈', fEq: '늘거나 준 돈', fS: '판 돈 모두', fH: '들고 있는 것의 값', fig: '돈 흐름 그림이에요. 누르면 다시 움직여요.'});
const gldSo = g => (Math.round(g) === 0 ? GLD_T.fC + '와 같아요' : GLD_T.fC + '보다 ' + moved(g)); // 「산 돈 모두보다 ○원 늘었어요」 · 같으면 「산 돈 모두와 같아요」
/** 결 그림 — 가로로 눕힌 폭포 세 줄(일꾼 18 · 49): ① 산 돈 모두(회색 · 0에서) ② 늘어난 돈(빨강 · 산 돈 모두 끝에서 떠 있음) 또는 줄어든 돈(파랑) ③ 판 돈 모두 + 들고 있는 것의 값(두 조각 · 0에서)
 *  눈금은 0에서 max(산 돈 모두, 판 돈 모두 + 들고 있는 것의 값) · 그림 속 숫자 없음(숫자는 글에 · aria-hidden — 일꾼 27 · 35 · 48) · 인라인 꾸밈 없음(크기는 viewBox 셈 · 보안 규칙 style-src 'self')
 *  누르면 다시 움직임(단추 · 48 넘게) · 맨 위 카드만 화면에 들어올 때 한 번 저절로(glFigPlay) · 움직임 줄이기면 정지 그림 · 소리 · 반짝임 · 숫자 올라가기 없음(일꾼 22 · 34 · 46) */
const GF_W = 1000;
function glFig(x) {
  const mx = Math.max(x.c, x.v, 1), u = v => Math.max(0, Math.min(GF_W, v / mx * GF_W)), f = n => n.toFixed(1), st = stOfD(x.g);
  const cX = u(x.c), vX = u(x.v), sX = u(Math.min(x.sW, x.v)), k2 = st === 'up' || st === 'dn' ? st : 'eq', w2 = k2 === 'eq' ? 0 : Math.max(4, Math.abs(vX - cX)); // 늘거나 준 돈이 아주 작아도 실 한 올(4/1000)은 보임
  const bar = (...kids) => s('svg', {class: 'sj-gfs', viewBox: `0 0 ${GF_W} 18`, preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false'}, ...kids);
  const seg = (k, r, a, w, o = 'l') => s('rect', {class: 'sj-gfb', 'data-k': k, 'data-r': String(r), 'data-o': o, x: f(a), y: 1, width: f(Math.max(0, w)), height: 16});
  const guide = () => s('rect', {class: 'sj-gfg', x: f(Math.max(0, Math.min(GF_W - 2, cX - 1))), y: 0, width: 2, height: 18}); // 산 돈 모두 끝 금(흐린 회색 · 막대 뒤)
  const key = (k, t) => h('span', {class: 'sj-gfk'}, h('i', {class: 'sj-gfsw', 'data-k': k, 'aria-hidden': 'true'}), h('span', {text: t}));
  const row = (r, lab, svg) => h('span', {class: 'sj-gfr', 'data-r': String(r)}, h('span', {class: 'sj-gfl'}, ...lab), svg);
  const b = h('button', {class: 'sj-gldfig', type: 'button', 'data-st': st, 'aria-label': GLD_T.fig},
    row(1, [key('c', GLD_T.fC)], bar(seg('c', 1, 0, cX))),
    row(2, [key(k2, k2 === 'up' ? GLD_T.fUp : k2 === 'dn' ? GLD_T.fDn : GLD_T.fEq)], bar(guide(), seg(k2, 2, k2 === 'dn' ? cX - w2 : cX, w2, k2 === 'dn' ? 'r' : 'l'))), // 줄면 산 돈 모두 끝에서 왼쪽으로 자람
    row(3, [key('s', GLD_T.fS), h('span', {class: 'sj-gfp', 'aria-hidden': 'true', text: '+'}), key('h', GLD_T.fH)], bar(guide(), seg('s', 3, 0, sX), seg('h', 4, sX, vX - sX),
      sX > 0 && vX - sX > 0 ? s('rect', {class: 'sj-gfgap', x: f(sX - 1.5), y: 0, width: 3, height: 18}) : null))); // 두 조각 사이 흰 틈(넓이 셈은 그대로)
  b.addEventListener('click', () => { b.classList.remove('sj-gf-go', 'sj-gf-wait'); void b.getBoundingClientRect(); b.classList.add('sj-gf-go'); }); // 누르면 처음부터 다시
  return b;
}
/** 맨 위 카드 그림만 — 화면에 60프로 넘게 들어오면 한 번 움직이고 지켜보기를 끝냄(일꾼 47 · 49) · 지켜보기가 없거나 움직임 줄이기면 그대로 정지 그림 */
function glFigPlay(ol) {
  const b = ol.querySelector(':scope > li.sj-gldr .sj-gldfig'); if (!b) return;
  try { if (typeof IntersectionObserver !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches) return; } catch { return; }
  b.classList.add('sj-gf-wait');
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); b.classList.remove('sj-gf-wait'); b.classList.add('sj-gf-go'); } }, {threshold: 0.6});
  io.observe(b);
}
const gldBlock = (i, f, label, ...kids) => h('div', {class: 'sj-gldk', 'data-f': f}, h('p', {class: 'sj-gldkh'}, h('b', {class: 'sj-gldkt', text: GLD_T.tag[i]}), h('span', {text: label})), ...kids);
/** 그날 산 것 · 판 것을 회사마다 묶음 — [{code, name, n(번), amt(돈)}] · 돈 많은 차례(같으면 이름 차례) */
export const GL_FLOW0 = 10; // 누르면 처음 보이는 회사 수(돈 많은 차례)
export const glFlowCo = (L, amt, name) => { const m = new Map(); for (const t of L) { const o = m.get(t.code) ?? {code: t.code, name: name(t.code), n: 0, amt: 0}; o.n++; o.amt += amt(t); m.set(t.code, o); } return [...m.values()].sort((a, b) => b.amt - a.amt || a.name.localeCompare(b.name, 'ko')); };
/* 날마다 카드의 「그날 산 돈 · 그날 판 돈」 줄 — 누르면 그날 산 회사 · 판 회사마다 몇 번 · 산 돈 · 판 돈(주문 1201-1021 · 사장님 2026-12-01(서울) 10:21 「그라고 그곳을 클릭하면 매수매도한 금액이 나오도록 해」)
   산 돈 = 산 값 × 주 수 · 판 돈 = 판 값 × 주 수 · 회사 이름은 남의 이름(영어판에서도 그대로) · 펼칠 때 한 번만 그림 */
export const GL_COTAP = '회사 줄을 누르면 그 회사 쪽이 열려요.'; // 회사 줄 누르기 알림 한 줄(주문 1201-1144)
/* 회사 줄 = 회사 쪽 고리(#/c/번호 · 주문 1201-1144 · 사장님 2026-12-01(서울) 11:44 「응」 — 물음 「목록에서 회사 이름을 누르면 그 회사 쪽이 열리게 할까요?」)
   줄 하나가 통째로 고리(48 넘게 · 꺾쇠 ›) · 빈 칸(null)은 넣지 않음 — 회사가 열 곳 아래인 날은 「더 보기」가 없어 「null」 글이 붙던 것을 고침 */
/* 회사 쪽에서 뒤로 오면 보던 날 카드가 열린 채 그 자리로(주문 1201-1316 · 사장님 2026-12-01(서울) 13:16 「응」 — 물음 「보던 카드가 열린 채 그 자리로 오게 할까요?」)
   회사 줄을 누를 때 지금 쪽 기록(history.state)에 적음 — 날 · 회사 번호 · 산 것/판 것 · 그 줄이 화면에서 있던 높이 · 「더 보기」를 편 목록
   그 기록은 그 쪽 기록에만 붙어서 뒤로 올 때(또는 그 쪽을 새로 고칠 때)만 씀 · 탭으로 새로 오면 기록이 없어 맨 위부터 · 휴대폰 저장소는 쓰지 않음 */
const GL_BACK_DAY = /^\d{4}-\d{2}-\d{2}$/, GL_BACK_CODE = /^[0-9A-Z]{6}$/;
const glBackOf = () => { try { const g = history.state?.gld; return g && GL_BACK_DAY.test(g.day) && GL_BACK_CODE.test(g.code) && (g.f === 'buy' || g.f === 'sell') && Number.isFinite(g.top) ? {day: g.day, code: g.code, f: g.f, top: g.top, more: Array.isArray(g.more) ? g.more.filter(f => f === 'buy' || f === 'sell') : []} : null; } catch { return null; } };
const glBackKeep = (day, a, body) => { try {
  const code = a.closest('li')?.dataset.code, f = a.closest('ol')?.dataset.f;
  if (!GL_BACK_DAY.test(day) || !GL_BACK_CODE.test(code ?? '') || (f !== 'buy' && f !== 'sell')) return;
  const more = [...body.querySelectorAll('ol.sj-gldxl')].filter(o => +o.dataset.n > GL_FLOW0 && !o.nextElementSibling?.matches('button.sj-gldxm')).map(o => o.dataset.f); // 「더 보기」를 편 목록
  history.replaceState({...(history.state ?? {}), gld: {day, code, f, top: Math.round(a.getBoundingClientRect().top), more}}, '');
} catch { /* 적지 못하면 그냥 맨 위부터 */ } };
/** 쪽이 화면에 붙은 뒤(쪽 그리기가 맨 위로 올린 다음) 그 줄을 누를 때 있던 높이로 — 0.3초 뒤 한 번 더 맞춤(그 사이 손으로 내리지 않았을 때만) */
const glBackScroll = (sec, st) => {
  const at = () => sec.querySelector('li.sj-gldr[data-day="' + st.day + '"] ol.sj-gldxl[data-f="' + st.f + '"] > li[data-code="' + st.code + '"] > a.sj-gldxa') ?? sec.querySelector('li.sj-gldr[data-day="' + st.day + '"] details.sj-gldx');
  const put = () => { const a = at(); if (a) window.scrollBy(0, a.getBoundingClientRect().top - st.top); return a; };
  let n = 0; const go = () => { if (!sec.isConnected) { if (++n < 200) setTimeout(go, 50); return; }
    requestAnimationFrame(() => { if (!put()) return; const y = window.scrollY; setTimeout(() => { if (Math.abs(window.scrollY - y) < 2) put(); }, 300); }); };
  setTimeout(go, 0);
};
function glDayFlow(x, back = null) {
  const body = h('div', {class: 'sj-gldxb'});
  const part = (label, L, lab, amt) => { const co = glFlowCo(L, amt, x.nm), li = o => h('li', {'data-code': o.code}, h('a', {class: 'sj-gldxa', href: '#/c/' + o.code}, h('b', {'data-proper': '', text: o.name}), h('span', {text: NF.format(o.n) + '번 · ' + lab + ' ' + won(o.amt)}), h('i', {'aria-hidden': 'true', text: '›'})));
    if (!co.length) return [h('p', {class: 'sj-gldxh', text: '그날 ' + label + ' 0번 · 0곳'}), h('p', {class: 'sj-gldxn', text: '그날 ' + label + '이 없어요.'})];
    const ol = h('ol', {class: 'sj-gldxl', 'data-f': lab === '산 돈' ? 'buy' : 'sell', 'data-n': String(co.length)}, ...co.slice(0, GL_FLOW0).map(li)); // 돈 많은 열 곳 먼저 · 나머지는 단추로
    const more = co.length > GL_FLOW0 ? h('button', {class: 'sj-gldmore sj-gldxm', type: 'button', text: '나머지 ' + NF.format(co.length - GL_FLOW0) + '곳 더 보기'}) : null;
    more?.addEventListener('click', () => { ol.append(...co.slice(GL_FLOW0).map(li)); more.remove(); });
    return [h('p', {class: 'sj-gldxh', text: '그날 ' + label + ' ' + NF.format(L.length) + '번 · ' + NF.format(co.length) + '곳'}), ol, more]; };
  const d = h('details', {class: 'sj-gldx', 'data-day': x.d},
    h('summary', {}, h('span', {class: 'sj-gldt', 'data-f': 'flow', text: GLD_T.co}), chev()), body); // 돈은 위 두 줄(그날 산 돈 · 그날 판 돈) — 펴는 이름표는 안에 무엇이 있는지(주문 1203-1415 · 일꾼 37)
  const build = () => { if (!body.childElementCount) body.append(...[x.B.length || x.S.length ? h('p', {class: 'sj-gldxn sj-gldxt', text: GL_COTAP}) : null,
    ...part('산 것', x.B, '산 돈', t => t.p0 * x.q), ...part('판 것', x.S, '판 돈', t => t.p1 * x.q)].filter(Boolean)); };
  d.addEventListener('toggle', () => { if (d.open) build(); });
  body.addEventListener('click', e => { const a = e.target?.closest?.('a.sj-gldxa'); if (a) glBackKeep(x.d, a, body); }); // 회사 줄을 누르면 뒤로 올 자리를 적음(주문 1201-1316)
  if (back?.day === x.d) { d.open = true; build(); for (const f of back.more) body.querySelector('ol.sj-gldxl[data-f="' + f + '"] + button.sj-gldxm')?.click(); } // 뒤로 오면 그 날 카드를 열고 편 목록도 펴 둠
  return d;
}
function glDaySec(R, D = null) { // D = 정산 자료 — 맨 위 날이 장날 낮 그때 값이면 한 줄(주문 1202-1241)
  if (!R.length) return null;
  const L = [...R].reverse(), ol = h('ol', {class: 'sj-gldl'}), more = h('button', {class: 'sj-gldmore', type: 'button'});
  const back0 = glBackOf(), back = back0 && L.some(x => x.d === back0.day) ? back0 : null; // 회사 쪽에서 뒤로 온 때만(주문 1201-1316)
  const row = x => { const st = stOfD(x.g), sd = x.dg == null ? null : stOfD(x.dg);
    return h('li', {class: 'sj-gldr', 'data-day': x.d, 'data-st': st},
      h('p', {class: 'sj-gldh'}, h('b', {text: mday(x.d) + '(' + glWk(x.d) + ')'})),
      gldBlock(0, 'hold', GLD_T.hold, // 기 — 그날 끝에 들고 있는 것과 그 값(옛 「들고 있는 것 ○번(○곳)」 · 주문 1126-2137 몇 종목)
        h('p', {class: 'sj-gldt', 'data-f': 'n', text: '회사 ' + NF.format(x.cHeld) + '곳 · 산 것 ' + NF.format(x.nHeld) + '번'}),
        h('p', {class: 'sj-gldv', 'data-f': 'hv', text: '그 값 ' + won(x.hv)})),
      gldBlock(1, 'cum', GLD_T.cum, // 승 — 처음부터 그날까지 쌓인 돈(옛 「산 돈 ○」은 쌓인 돈인지 그날 돈인지 헷갈림)
        h('p', {class: 'sj-gldt', 'data-f': 'cb', text: GLD_T.fC + ' ' + won(x.c)}),
        h('p', {class: 'sj-gldt', 'data-f': 'cs', text: GLD_T.fS + ' ' + won(x.sW)})),
      gldBlock(2, 'day', GLD_T.day, // 전 — 그날 하루만(주문 1201-0251) · 누르면 그날 회사마다 산 돈 · 판 돈(주문 1201-1021) · 뒤로 오면 열린 채(주문 1201-1316)
        h('p', {class: 'sj-gldt', 'data-f': 'db', text: '그날 산 돈 ' + won(x.buyW) + ' · ' + NF.format(x.nBuy) + '번'}),
        x.atB ? h('p', {class: 'sj-gldw', 'data-f': 'dbw', text: x.atB}) : null, // 그날 산 때(주문 1204-0557 — 「오후 3시 바로 전에 샀어요」)
        h('p', {class: 'sj-gldt', 'data-f': 'ds', text: '그날 판 돈 ' + won(x.sellW) + ' · ' + NF.format(x.nSell) + '번'}),
        x.atS ? h('p', {class: 'sj-gldw', 'data-f': 'dsw', text: x.atS}) : null, // 그날 판 때(「아침 9시 시초가에 팔았어요」)
        glDayFlow(x, back)),
      gldBlock(3, 'so', GLD_T.so, // 결 — 산 돈 모두보다 늘거나 준 돈(크게 · 늘면 빨강 ▲ · 줄면 파랑 ▼) · 그림 · 셈 한 줄 · 앞 장날보다(작게)
        h('p', {class: 'sj-gldg sj-res', 'data-st': st}, shapeI(st), h('span', {text: gldSo(x.g)})),
        glFig(x),
        h('p', {class: 'sj-gldc', text: GLD_T.calc}),
        sd ? h('p', {class: 'sj-gldd', 'data-st': sd}, shapeI(sd), h('span', {text: glVs('앞 장날', x.dg)})) : h('p', {class: 'sj-gldd', text: '첫날이에요'}))); };
  let shown = 0;
  const fill = all => { const end = all ? L.length : Math.min(L.length, GL_DAY0); for (; shown < end; shown++) ol.append(row(L[shown])); const left = L.length - shown; more.hidden = left <= 0; more.textContent = left > 0 ? '남은 ' + NF.format(left) + '날 더 보기' : ''; };
  more.addEventListener('click', () => fill(true)); fill(!!back && L.findIndex(x => x.d === back.day) >= GL_DAY0); // 보던 날이 처음 다섯 날 밖이면 모두 펴 둠(주문 1201-1316)
  glFigPlay(ol); // 맨 위(새 날) 카드 그림만 한 번 저절로(주문 1203-1415)
  const short = R.length < 20 ? ' 아직 기록이 ' + NF.format(R.length) + '일뿐이에요. 그래서 오르고 내린 것이 우연일 수 있어요.' : '';
  const sec = h('section', {class: 'sj-sec sj-glday', 'data-n': String(R.length), 'aria-label': '날마다 보기'},
    h('h2', {class: 'sj-pfh2', text: '날마다 보기'}),
    h('p', {class: 'sj-gllead', text: '장이 열린 날마다 센 값이에요. 그날 마지막 값으로 셌어요. 새 날이 위예요.' + short}),
    h('p', {class: 'sj-gllead sj-gldlead', text: '칸마다 기승전결 차례예요. 그림을 누르면 돈 흐름이 다시 움직여요.'}), // 주문 1203-1415
    isLiveDay(R[R.length - 1]?.d, D) ? h('p', {class: 'sj-gllead sj-glnow', text: '맨 위 ' + mday(D.live.day) + '은 ' + whenHm(D.live.hm) + ' 값이에요. 장이 끝난 뒤 마지막 값으로 바뀌어요.'}) : null,
    ol, more,
    h('p', {class: 'sj-gllead', text: '모두 가짜 돈이에요. 앞날을 맞히지 않아요.'})); // 옛 「그날 값」 풀이 — 낱말을 카드에서 뺐으니 풀이도 뺌(셈은 카드마다 한 줄 · 주문 1203-1415)
  if (back) glBackScroll(sec, back); // 그 줄이 있던 높이로(주문 1201-1316)
  return sec;
}
/* 꾀별 이름표 한 줄(주문 1127-1137 · 사장님 2026-11-27(서울) 11:37 「매수한 비중이라고 표기하고 그래서 수익률이 얼마인지도 표기하라」 · docs/design/record-2026-11-27/order-1137.txt)
   윗줄 = 점 · 꾀 이름 · 「산 비중 ○프로」(모든 산 돈 가운데 그 꾀가 쓴 몫 · 동그라미 조각과 같은 셈) · 아랫줄 = 「산 돈 ○원」 · 「수익률 ▲ ○프로」(그 꾀의 지금 값 ÷ 산 돈 − 1)
   「매수」는 사이트 규칙대로 「산」 · 오른 것도 내린 것도 같은 크기 · 같은 모양(▲ · ▼ · ―)
   주문 1127-1244(사장님 2026-11-27(서울) 12:44 「배치를 수익률순으로 하고 수익은 빨강 화살펴 내림은 파랑으로 해」 · docs/design/record-2026-11-27/order-1244.txt) — 차례 = 수익률 높은 차례 · 오름 ▲ 과 그 프로 = 빨강 · 내림 ▼ 과 그 프로 = 파랑(이 줄에만 · 사장님 말씀) */
export const GL_KCAP = Object.freeze(['서른여섯 꾀 모두예요. 돈이 많이 늘어난 꾀가 위예요.', '산 몫은 모든 산 돈 가운데 그 꾀가 쓴 몫이에요.', '「100원이」는 그 꾀가 쓴 100원이 지금 얼마인지예요. 판 것은 판 돈으로 셌어요.', '꾀 줄을 누르면 그 꾀가 사고판 회사가 나와요.']); // 세 줄(한 줄씩 끊어 「산 몫」이 갈라지지 않게) · 쉬운 말(주문 1129-1340)
const glW100 = r => ((1000 + Math.round(r * 1000)) / 10).toFixed(1) + '원'; // 「100원이 108.2원」 — 오르내림 모양(▲ · ▼ · ―)은 앞 · 같은 반올림(주문 1129-1340)
export const glRateT = r => Math.abs(Math.round(r * 1000) / 10).toFixed(1) + '프로'; // 「2.5프로」 — 오르내림은 앞 모양(▲ · ▼ · ―)으로
/* ── 꾀마다 수익률 추이(주문 1127-1412 · 사장님 2026-11-27(서울) 14:12 「꾀별로 꺾은선 그래프를 만들어 자료를 수집한 날부터 지금까지 수익률 변화를 꺾은선 그래프로 36개 전부 다해」 · docs/design/record-2026-11-27/order-1412.txt)
   자료 = 장부가 날마다 꾀마다 적은 sell.tk(산 돈 c · 그날 값 v — tt 와 같은 날 · 같은 셈 · 꾀를 모두 더하면 tt) · 그날 수익률 = v ÷ c − 1
   그림 서른여섯 = 이름표와 같은 차례(수익률 높은 차례) · 눈금은 서른여섯 모두 같음(가장 크게 움직인 꾀에 맞춤 · 크기를 견줄 수 있게) · 가운데 점선 = 0
   오른 꾀 = 빨강 꺾은선 · 내린 꾀 = 파랑(주문 1127-1244 와 같은 색) · 첫 산 날 전은 그리지 않음 · 그림 속 글 없음(글은 밖 · 17 넘게) ── */
const glPctS = v => { const a = Math.round(v * 1000) / 10; return (a % 1 === 0 ? a.toFixed(0) : a.toFixed(1)) + '프로'; }; // 눈금 글(10프로 · 2.5프로)
export function glKSeries(D, keys) { // → {days, mx, S: [{k, r: [날마다 수익률 | null]}]} · 자료가 없으면 null
  const T = D?.sell?.tt, K = D?.sell?.tk;
  if (!T || !K || !Array.isArray(T.days) || T.days.length < 2 || !Array.isArray(K.k) || K.k.length !== 36 || !Array.isArray(K.c) || !Array.isArray(K.v)) return null;
  const at = new Map(K.k.map((k, j) => [k, j]));
  const S = keys.map(k => { const j = at.get(k); return {k, r: T.days.map((d, i) => { const c = j == null ? null : K.c[j]?.[i], v = j == null ? null : K.v[j]?.[i]; return fin(c) && c > 0 && fin(v) ? v / c - 1 : null; })}; });
  const top = Math.max(0, ...S.flatMap(o => o.r.filter(v => v != null).map(v => Math.abs(v))));
  const mx = [0.01, 0.02, 0.03, 0.05, 0.1, 0.15, 0.2, 0.3, 0.5, 1, 2, 5, 10].find(s => s >= top) ?? Math.ceil(top);
  return {days: T.days, mx, S};
}
/** 꾀 한 가지 사고판 회사(주문 1127-2155 · 사장님 2026-11-27(서울) 21:55 「여기를 클릭하면 어떤 종목을 매수 매도 했고 지금 보유하고 있는 종목들이 나오게 하고 언제 사고 얼마에 사서 얼마가 됐는지 그리고 꺾은선 그래프로 나오게 하고 수익이 높은 순으로 배열해라」)
 *  #/l/k/g01 — 한눈에 꾀 줄을 누르면 · 맨 위 = 이 꾀 모두(산 돈 · 지금 값 · 수익률) · 꺾은선 = 이 꾀 날마다 수익률(sell.tk) · 줄 = 판 것 + 들고 있는 것을 수익률 높은 차례(같으면 늘어난 돈 · 산 날 늦은 차례) · 위 일곱 + 더 보기 */
export const ktrRows = (TR, k) => [...TR.sold.map(t => ({t, m: 's'})), ...TR.hold.map(t => ({t, m: 'b'}))].filter(x => x.t.k === k)
  .sort((a, b) => b.t.r - a.t.r || b.t.diff - a.t.diff || String(b.t.d0).localeCompare(String(a.t.d0)) || a.t.i - b.t.i);
function ktrChart(D, k, name) {
  const G = glKSeries(D, [k]); if (!G) return null;
  const r = G.S[0].r, N = G.days.length, pts = r.map((v, i) => (v == null ? null : [i, v])).filter(Boolean); if (pts.length < 2) return null;
  const top = Math.max(...pts.map(([, v]) => Math.abs(v))), mx = [0.01, 0.02, 0.03, 0.05, 0.1, 0.15, 0.2, 0.3, 0.5, 1, 2, 5, 10].find(x => x >= top) ?? Math.ceil(top);
  const X = i => 8 + i / (N - 1) * 304, Y = v => 64 - v / mx * 56, last = pts[pts.length - 1][1], st = stOfD(Math.round(last * 1000));
  const d = pts.map(([i, v], j) => (j ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join(' ');
  return h('section', {class: 'sj-sec sj-ktc', 'data-k': k, 'data-st': st, 'data-n': String(pts.length), 'data-mx': String(mx)},
    h('h2', {class: 'sj-pfh2', text: '이 꾀가 걸어온 길'}),
    h('p', {class: 'sj-gllead', text: '날마다 이 꾀의 산 돈이 몇 프로 늘거나 줄었는지 이은 꺾은선이에요. 맨 위가 +' + glRateT(mx) + '예요. 점선이 0이에요. 맨 아래가 -' + glRateT(mx) + '예요.'}),
    s('svg', {class: 'sj-ktcs', 'data-st': st, viewBox: '0 0 320 128', preserveAspectRatio: 'none', role: 'img', 'aria-label': name + ' 날마다 번 몫 — ' + mday(G.days[0]) + '부터 ' + mday(G.days[N - 1]) + '까지 · 끝 ' + (last < 0 ? '-' : '+') + glRateT(last)},
      s('rect', {class: 'sj-ktcb', x: 0, y: 0, width: 320, height: 128, rx: 10}),
      s('line', {class: 'sj-ktcz', x1: 8, x2: 312, y1: 64, y2: 64}),
      s('path', {class: 'sj-ktcp', d}),
      s('path', {class: 'sj-ktcd', d: 'M' + X(pts[pts.length - 1][0]).toFixed(1) + ' ' + Y(last).toFixed(1) + ' h0.01'})),
    h('p', {class: 'sj-glkr sj-res sj-ktcr', 'data-st': st}, h('span', {class: 'sj-glkrl', text: mday(G.days[N - 1]) + '에는'}), shapeI(st), h('b', {text: glRateT(last)})),
    h('p', {class: 'sj-gllead', text: '가로는 ' + mday(G.days[0]) + '부터 ' + mday(G.days[N - 1]) + '까지 장날 ' + N + '일이에요. 오르면 빨강, 내리면 파랑이에요.'}));
}
export async function vKkoeTr(X, k) {
  const [D, T, {S}] = await Promise.all([X.get(DST), load21(X.get), X.base()]), G = await g36Of(X, T), nameOf = kk => G.name[kk] ?? kNo(kk) + '번째 꾀';
  const TR = D ? sellTrades(D) : null;
  if (!TR || !K36.includes(k)) return missPage(X, '꾀 사고판 회사', '이 꾀의 사고 팔기 기록장을 찾지 못했어요. 한눈에 쪽에서 다시 눌러 주세요.');
  const name = nameOf(k), L = ktrRows(TR, k), q = TR.q, cost = L.reduce((a, x) => a + x.t.p0 * q, 0), val = L.reduce((a, x) => a + x.t.p1 * q, 0), diff = val - cost, st = stOfD(diff);
  const nS = L.filter(x => x.m === 's').length, nH = L.length - nS;
  const kids = [
    pageHead({kick: '기록 · 꾀 사고판 회사', h1: name, seal: '꾀', sealDn: st === 'dn',
      say: '이 꾀가 사고판 회사예요. 아직 들고 있는 회사도 있어요. 산 돈보다 많이 늘어난 차례로 놓았어요.',
      more: L.length ? [h('dl', {class: 'sj-money sj-trsum sj-ktsum', 'data-st': st},
          h('dt', {text: '판 것 · 들고 있는 것'}), h('dd', {text: NF.format(nS) + '번 · ' + NF.format(nH) + '번'}),
          h('dt', {text: '산 돈'}), h('dd', {text: won(cost)}),
          h('dt', {text: '판 돈과 지금 값'}), h('dd', {text: won(val)})),
        h('p', {class: 'sj-res sj-res-big', 'data-st': st}, shapeI(st), h('b', {text: '산 돈보다 ' + (cost > 0 ? glRateT(val / cost - 1) : '0.0프로') + ' · ' + moved(diff)})),
        h('p', {class: 'sj-note', text: '모두 10주씩 샀다고 쳤어요. 산 때와 판 때는 줄마다 적었어요. 진짜 돈이 아니에요. 들고 있는 것은 지금 값으로 셌어요.'})] : []}), // 산 때 · 판 때(주문 1204-0557) // 「지금 값」 = 맨 위 띠(주문 1202-1241)
    ktrChart(D, k, name),
    h('section', {class: 'sj-sec sj-tr sj-ktl', 'data-k': k, 'data-n': String(L.length), 'aria-label': name + ' 사고판 회사'},
      h('h2', {class: 'sj-pfh2', text: '사고판 회사 · 들고 있는 회사'}),
      L.length ? h('p', {class: 'sj-gllead', text: '산 돈보다 많이 늘어난 차례예요. 줄마다 산 날과 산 값이 있어요. 판 날과 판 값도 있어요. 아직 들고 있으면 지금 값이에요.'}) : null,
      ...(L.length ? fold7(h('ol', {class: 'sj-trl0', 'aria-label': name + ' 사고판 회사 목록'}, ...L.map(x => trRow(x.t, x.m, nameOf, D?.sell?.px, D))), (o, n) => '나머지 ' + (n - o) + '개 더 보기')
        : [h('p', {class: 'sj-tnone', text: '이 꾀는 아직 산 회사가 없어요. 억지로 채우지 않았어요.'})]),
      h('a', {class: 'sj-go', href: '#/k/' + k}, h('span', {text: '이 꾀는 어떤 꾀일까?'}), h('i', {'aria-hidden': 'true', text: '›'}))),
    h('p', {class: 'sj-safe sj-sec', text: '지난 기록을 센 것이에요. 앞날을 맞히지 않고, 사고팔기를 권하지 않아요.'}),
    endSec(day(T?.asOf?.board), gotOf(S))];
  return frame({title: name + ' · 사고판 회사', page: 'ktr', kids, tab: 4, rec: 0, next: {href: '#/l/a', label: '한눈에 쪽으로 돌아갈까?'}, when: D});
}
function glKTrends(D, P) { // P = 꾀별 이름표 차례(kParts)
  const G = glKSeries(D, P.map(x => x.k)); if (!G) return null;
  const N = G.days.length, X = i => 5 + i / (N - 1) * 140, Y = v => 32 - v / G.mx * 28, nm = new Map(P.map(x => [x.k, x.name]));
  const card = ({k, r}) => {
    const pts = r.map((v, i) => (v == null ? null : [X(i).toFixed(1), Y(v).toFixed(1)])).filter(Boolean), last = [...r].reverse().find(v => v != null) ?? null;
    const st = last == null ? 'none' : stOfD(Math.round(last * 1000)), name = nm.get(k) ?? k;
    return h('li', {class: 'sj-kglc', 'data-k': k, 'data-st': st, 'data-n': String(pts.length)},
      h('p', {class: 'sj-kglh', text: name}),
      last == null ? h('p', {class: 'sj-glkr sj-kglr', text: '산 적 없음'}) : h('p', {class: 'sj-glkr sj-res sj-kglr', 'data-st': st}, h('span', {class: 'sj-kglrl', text: '100원이 '}), shapeI(st), h('b', {text: glW100(last)})),
      s('svg', {class: 'sj-kgls', viewBox: '0 0 150 64', preserveAspectRatio: 'none', role: 'img', 'aria-label': name + ' 날마다 번 몫 — ' + mday(G.days[0]) + '부터 ' + mday(G.days[N - 1]) + '까지' + (last == null ? ' · 산 적 없음' : ' · 끝 ' + glPp(last))},
        s('rect', {class: 'sj-kglb', x: 0, y: 0, width: 150, height: 64}), s('line', {class: 'sj-kglz', x1: 0, x2: 150, y1: 32, y2: 32}),
        ...(pts.length ? [s('path', {class: 'sj-kglp', d: pts.map(([x, y], i) => (i ? 'L' : 'M') + x + ' ' + y).join(' ')}), s('path', {class: 'sj-kgld', d: 'M' + pts[pts.length - 1][0] + ' ' + pts[pts.length - 1][1] + ' l0 0'})] : [])));
  };
  return h('section', {class: 'sj-sec sj-kgl', 'data-n': String(G.S.length), 'data-mx': String(G.mx), 'aria-label': '꾀마다 돈이 걸어온 길'},
    h('h2', {class: 'sj-pfh2', text: '꾀마다 돈이 걸어온 길'}),
    h('p', {class: 'sj-gllead', text: '꾀마다 처음 산 날부터 그렸어요. 돈이 많이 늘어난 꾀가 위예요.'}),
    h('p', {class: 'sj-gllead sj-kglk', text: '그림 서른여섯 개 모두 눈금이 같아요. 맨 위가 +' + glPctS(G.mx) + ', 점선이 0, 맨 아래가 -' + glPctS(G.mx) + '예요.'}),
    h('p', {class: 'sj-gllead sj-kglx', text: '가로는 ' + mday(G.days[0]) + '부터 ' + mday(G.days[N - 1]) + '까지 장날 ' + NF.format(N) + '일이에요.'}),
    h('ol', {class: 'sj-kgll'}, ...G.S.map(card)),
    h('p', {class: 'sj-gllead', text: '오른 꾀는 빨강, 내린 꾀는 파랑이에요. 모두 그날 마지막 값으로 센 가짜 돈이에요.'}));
}
/* 업종별 이름표 한 줄(주문 1127-1554 · 사장님 2026-11-27(서울) 15:54 「어 붙여」 — 「업종별 분포에도 무엇의 비중인지 이름을 붙일까요?」의 답 · docs/design/record-2026-11-27/order-1554.txt)
   윗줄 = 점 · 이름 · 「지금 값 비중 ○프로」(총 평가 금액 = 들고 있는 것 + 판 돈 에서 그 칸의 몫) · 아랫줄 = 「지금 값 ○원」(판 돈 칸은 「판 돈 ○원」) · 칸은 그대로(큰 업종 넷 + 그 밖 업종 + 판 돈) */
export const GL_ICAP = Object.freeze(['들고 있는 회사를 하는 일로 나눴어요. 큰 넷과 「그 밖 업종」, 그리고 판 돈이에요.', '지금 값 몫은 모두 합친 값에서 그 칸이 차지하는 몫이에요.', '모두 합친 값은 들고 있는 것과 판 돈을 더한 값이에요.']); // 쉬운 말(주문 1129-1340)
function glIRow(x, tot) {
  return h('li', {class: 'sj-gllegi sj-glil', 'data-part': x.name}, glDot(x.col), h('b', {text: x.name}),
    h('span', {class: 'sj-pfsh', text: '지금 값 몫 ' + glShare(x.v, tot) + '프로'}),
    h('span', {class: 'sj-pfam', text: (x.cash ? '판 돈 ' : '지금 값 ') + glWonS(x.v) + '원'}));
}
function glKRow(x, tot) {
  const r = x.v > 0 ? x.now / x.v - 1 : null, st = r == null ? 'none' : stOfD(Math.round(r * 1000));
  return h('li', {class: 'sj-gllegi sj-glkl', 'data-part': x.name, 'data-k': x.k, 'data-st': st},
    h('a', {class: 'sj-glka', href: '#/l/k/' + x.k, 'aria-label': x.name + ' · 이 꾀가 사고판 회사 보기'}), // 꾀 줄을 누르면 그 꾀가 사고판 회사(주문 1127-2155) — 줄 모양은 그대로 · 줄 전체가 누르는 곳
    glDot(x.col), h('b', {text: x.name}),
    h('span', {class: 'sj-pfsh', text: '산 몫 ' + glShare(x.v, tot) + '프로'}),
    h('p', {class: 'sj-glkm'}, h('span', {class: 'sj-pfam', text: '산 돈 ' + glWonS(x.v) + '원'}),
      r == null ? h('span', {class: 'sj-glkr', text: '산 적 없음'}) : h('span', {class: 'sj-glkr sj-res', 'data-st': st}, h('span', {class: 'sj-glkrl', text: '100원이'}), shapeI(st), h('b', {text: glW100(r)}))));
}
// 「지금」 풀이 한 줄(주문 1202-1033) — 「그때와 지금」 칸 밖(영어판 짝 시험 su-note.test 가 그 칸 글만 셈 · 조각 글이 섞이지 않게 · 주문 1202-1241 때 옮김)
const hmKo = hm => { const m = /^(\d{2}):(\d{2})$/.exec(hm ?? ''); if (!m) return null; const H = +m[1], M = +m[2]; return (H < 12 ? '오전 ' : '오후 ') + (H % 12 || 12) + '시' + (M ? ' ' + M + '분' : ''); };
export const nowNote = (D, old) => (D?.live && mday(D.live.day) && hmKo(D.live.hm) ? '「지금」은 ' + mday(D.live.day) + ' 값이에요. ' + hmKo(D.live.hm) + '에 받았어요. 장이 열린 날은 한 시간마다 새로 셈해요.' : old);
/** 기록 탭 세 쪽(한눈에 · 기록장 · 돈 셈) 끝 칸 한 틀(주문 1202-2259 · 사장님 2026-12-02(서울) 22:59 「어 맞춰라」 — 물음 「다음으로, 한눈에 맨 아래 날짜 줄을 기록장과 같게 맞출까요?」의 답)
 *   조사 날짜 = 정산 장부 끝 날(D.asOf · 없으면 첫 쪽 판 날) · 「지금」 줄 = 장날 낮 그때 시각(nowNote) · 장 뒤 NOW_OLD 한 말
 *   옛 판: 한눈에만 첫 쪽 판 날 · 「지금」 줄 없음 · 기록장 · 돈 셈 「지금」 줄 말씨 둘(「가장 새」 · 「가장 최근」 — 스마트 진화 360 a08-1 · 심판 H) */
export const NOW_OLD = '「지금」은 그 회사의 가장 새 마지막 값이에요. 산 뒤에 값이 아직 없으면 하루밖에 안 지난 것으로 적어요.';
const recEnd = (D, T, S) => endSec(D?.asOf ? day(D.asOf) : day(T?.asOf?.board), gotOf(S), nowNote(D, NOW_OLD));
/* ── 그때와 지금(주문 1130-1243 · 사장님 2026-11-30(서울) 12:43 · 13:23 「어 맞아」 — 박승혁 님 「과거 기록(지난 주가와 판단을 지금과 견줌)」 · prep36 C08)
   자리 = 한눈에 7단 길 바로 아래(맨 위는 주문 1127-1457 「기록을 누르면 바로 7단 길」) · 가짜 돈 주머니 위
   그날 오늘의 꾀(su21.json sunLog — 첫 쪽에 적힌 그대로) × 그 꾀가 그날 고른 회사(정산 장부 산 셈 · settleRows) — 셈은 su-note-core.js thenNowOf
   그 뒤 값이 있는 날만 · 기록 없는 날은 채우지 않음 · 처음 = 가장 옛 기록(결과를 보고 고르지 않음) · 「‹ 지난 기록」 「다음 기록 ›」
   줄 = 회사 / 「○월 ○일 · ○번째 꾀가 고름」 / 「그날 ○원 → 지금 ○원」 · 많이 내린 것부터 · 내린 줄은 모두 보임(나머지는 「더 보기」)
   모든 회사와 비교 — 같은 날 같은 돈을 모든 회사에 나눠 넣었으면(장부 길 mk · 장부 맨 위 「모든 회사에 나눠 넣었으면」과 같은 말) · 오름 ▲ 빨강 · 내림 ▼ 파랑(7단 길과 같은 꼴 sj-wkg)
   회사 이름은 남의 이름(data-proper) · 「%」 0 · 영어판: 글 조각마다 짝(su-en-dict.js — 날 · 원은 su-en.js 가 바꿈) ── */
/** 「지금」 풀이 한 줄(주문 1202-1033 · 사장님 2026-12-02 10:33 「… 정산을 6시에만 한ㄴ데 매시간 하는걸로변경해」 — 장날 9:01 ~ 16:01 한 시간마다 지금 시장 값 · su21_settle.mjs liveOf)
 *  정산 자료에 live 가 있으면 받은 날 · 때 · 「한 시간마다」 · 없으면 옛 글 그대로(사고팔기 · 장부는 종가 그대로) */
const TN_OPEN = 3; // 처음 보이는 줄 수(내린 줄이 더 많으면 내린 줄은 모두)
const tnSt = v => (v < 100 ? 'dn' : v > 100 ? 'up' : 'eq');
function thenNowSec(D, T) {
  const G = thenNowOf(Array.isArray(T?.sunLog?.rows) ? T.sunLog.rows : [], settleRows(D));
  const sec = h('section', {class: 'sj-sec sj-tn', 'aria-label': '그때와 지금', 'data-n': String(G.length)},
    h('h2', {class: 'sj-pfh2', text: '그때와 지금'}), h('p', {class: 'sj-gllead', text: '그날 「오늘의 꾀」가 고른 회사를 지금 값과 비교해요. 기록한 날만 보여 줘요.'}));
  if (!G.length) { sec.append(h('p', {class: 'sj-gllead sj-tnnone', text: '아직 비교할 기록이 없어요. 억지로 채우지 않았어요.'})); return sec; }
  const dayB = h('b', {class: 'sj-tnd'}), body = h('div', {class: 'sj-tnb', 'aria-live': 'polite'});
  const prev = h('button', {class: 'sj-tnp', type: 'button', 'data-go': '-1', text: '‹ 지난 기록'}), next = h('button', {class: 'sj-tnp', type: 'button', 'data-go': '1', text: '다음 기록 ›'});
  const won0 = v => NF.format(Math.round(v)) + '원';
  const row = (r, nowDay) => h('li', {class: 'sj-tnr', 'data-st': r.st, 'data-code': r.code, 'data-day': r.day, 'data-k': r.k, 'data-buy': String(r.buy), 'data-now': String(r.now)},
    h('p', {class: 'sj-tnh'}, h('b', {'data-proper': '', text: r.name})), // 회사 → 그날 · 꾀 → 값(휴대폰 한 줄에 다 안 들어가 세 줄 · 오르내림은 회사 줄 오른쪽)
    h('p', {class: 'sj-tnk'}, h('span', {text: mday(r.day)}), h('span', {text: ' · '}), h('span', {text: kNo(r.k) + '번째 꾀'}), h('span', {text: '가 고름'})), // 조각마다 영어 짝(「Nov 20 · Ploy No. 14’s pick」)
    h('p', {class: 'sj-tnv'}, h('span', {text: '그날 '}), h('b', {text: won0(r.buy)}), h('span', {text: ' '}), h('span', {class: 'sj-tnto'}, h('span', {text: '→ 지금 '}), h('b', {text: won0(r.now)})), // 「→ 지금 ○원」은 한 덩이(좁은 휴대폰에서 값과 떨어지지 않게 · 앞 빈칸은 덩이 밖 — 그 자리에서 줄을 바꿈)
      r.nowDay !== nowDay ? h('span', {class: 'sj-tnx', text: ' · ' + mday(r.nowDay) + ' 마지막 값'}) : null),
    r.st === 'eq' ? h('span', {class: 'sj-tng sj-tneq', text: '그대로'}) : h('span', {class: 'sj-wkg sj-tng', 'data-st': r.st}, shapeI(r.st), h('b', {text: won0(Math.abs(r.diff))}))); // 오르내림은 줄 오른쪽 위(글 차례는 회사 → 값 → 오르내림)
  let at = 0;
  const show = i => {
    at = Math.max(0, Math.min(G.length - 1, i)); const g = G[at], open = Math.max(TN_OPEN, g.dn), ol = h('ol', {class: 'sj-tnl', 'aria-label': '그날 고른 회사'}, ...g.rows.map(r => row(r, g.nowDay)));
    let fold = null;
    if (g.rows.length > open + 1) { // 한 줄만 남으면 접지 않음
      const L = [...ol.children].slice(open), say = () => '나머지 ' + L.length + '곳 더 보기';
      L.forEach(li => { li.hidden = true; });
      fold = h('button', {class: 'sj-f7b sj-tnf', type: 'button', 'aria-expanded': 'false', text: say()});
      fold.addEventListener('click', () => { const on = fold.getAttribute('aria-expanded') !== 'true'; L.forEach(li => { li.hidden = !on; }); fold.setAttribute('aria-expanded', String(on)); fold.textContent = on ? '다시 접기' : say(); });
    }
    dayB.textContent = mday(g.day);
    sec.dataset.day = g.day; sec.dataset.k = g.k;
    body.replaceChildren(...[
      h('ul', {class: 'sj-tnc', 'aria-label': '내린 곳 · 오른 곳 · 그대로'}, ...[['dn', '내린 곳', g.dn], ['up', '오른 곳', g.up], ['eq', '그대로', g.eq]].map(([f, t, n]) => h('li', {'data-f': f}, h('span', {text: t}), h('b', {text: String(n)})))),
      h('p', {class: 'sj-tnnow'}, h('span', {text: '지금은 '}), h('span', {text: mday(g.nowDay) + ' 마지막 값이에요.'})),
      ol, fold,
      g.n ? h('dl', {class: 'sj-tnm', 'data-n': String(g.n)},
        h('div', {'data-f': 'pick', 'data-st': tnSt(g.pick100), 'data-v': String(g.pick100)}, h('dt', {text: '이 꾀가 고른 곳에 넣었으면'}), h('dd', {text: w100Text(g.pick100)})),
        h('div', {'data-f': 'mkt', 'data-st': tnSt(g.mkt100), 'data-v': String(g.mkt100)}, h('dt', {text: '모든 회사에 나눠 넣었으면'}), h('dd', {text: w100Text(g.mkt100)}))) : null,
      h('p', {class: 'sj-gllead sj-tnmk', text: g.n ? (g.n < g.rows.length ? '같은 날 같은 돈으로 쳤어요. 모든 회사 값이 있는 곳만 비교했어요.' : '같은 날 같은 돈으로 쳤어요.') : '모든 회사 값은 아직 없어요.'})].filter(Boolean)); // replaceChildren 은 null 을 글로 씀 — 빈 칸은 빼고
    prev.disabled = at <= 0; next.disabled = at >= G.length - 1;
  };
  prev.addEventListener('click', () => show(at - 1)); next.addEventListener('click', () => show(at + 1));
  sec.append(h('div', {class: 'sj-tnn', role: 'group', 'aria-label': '기록한 날 고르기', 'data-days': G.map(g => g.day).join(' ')}, ...(G.length > 1 ? [prev, dayB, next] : [dayB])), body);
  show(0);
  return sec;
}
export async function vGlance(X) {
  const [D, T, {S}] = await Promise.all([X.get(DST), load21(X.get), X.base()]), G = await g36Of(X, T), nameOf = k => G.name[k] ?? kNo(k) + '번째 꾀';
  const A = D ? glanceOf(D) : null;
  if (!A || !A.n) return missPage(X, '한눈에', '사고 팔기 장부를 받지 못했어요. 잠시 뒤 다시 열어 주세요.', true);
  const st = stOfD(A.diff);
  // 꾀별 나눔(본보기의 「상품별 분포」) — 서른여섯 꾀 모두(주문 1127-0938) · 꾀마다 산 돈(조각 · 산 비중) + 지금 값(들고 있는 것 + 판 돈 → 수익률)(주문 1127-1137)
  const TR = sellTrades(D), byK = new Map(), byKV = new Map(); for (const t of [...TR.hold, ...TR.sold]) { byK.set(t.k, (byK.get(t.k) ?? 0) + t.p0 * TR.q); byKV.set(t.k, (byKV.get(t.k) ?? 0) + t.p1 * TR.q); }
  const nCo = new Set(TR.hold.map(t => t.code)).size, DY = glDays(D), d1 = DY.length > 1 ? DY[DY.length - 1] : null, asOf = DY.length ? DY[DY.length - 1].d : typeof D.asOf === 'string' ? D.asOf : null; // 보유 종목 · 날마다 · 앞 장날 · 기준 날(주문 1126-2137)
  const kRate = k => ((byK.get(k) ?? 0) > 0 ? (byKV.get(k) ?? 0) / byK.get(k) - 1 : null); // 꾀 수익률 = 지금 값 ÷ 산 돈 − 1(산 적 없으면 null)
  const kTop = K36.map(k => [k, byK.get(k) ?? 0, kRate(k)]).sort((a, b) => (a[2] == null) - (b[2] == null) || (b[2] ?? 0) - (a[2] ?? 0) || K36.indexOf(a[0]) - K36.indexOf(b[0])), kParts = kTop.map(([k, v], j) => ({name: nameOf(k), v, now: byKV.get(k) ?? 0, col: GL_COL36[j], k})); // 서른여섯 꾀 모두 — 수익률 높은 차례(같으면 꾀 차례 · 산 적 없는 꾀는 맨 끝 0원)(주문 1127-0938 · 1127-1137 「매수한 비중」 = 산 돈 몫 · 1127-1244 「배치를 수익률순으로」)
  const iTop = A.parts.filter(x => !x.cash && x.name !== GL_ETCN).sort((a, b) => b.v - a.v), iEtc = A.parts.filter(x => x.name === GL_ETCN).reduce((a, x) => a + x.v, 0) + iTop.slice(4).reduce((a, x) => a + x.v, 0), cashP = A.parts.find(x => x.cash);
  const iParts = [...iTop.slice(0, 4), ...(iEtc > 0 ? [{name: GL_ETCN, v: iEtc, col: GL_ETC}] : []), ...(cashP ? [cashP] : [])]; // 업종도 여섯 칸 — 큰 업종 넷 + 그 밖 업종 + 판 돈
  const VIEWS = {k: {label: '꾀마다 나눠 보기', parts: kParts}, i: {label: '분야마다 나눠 보기', parts: iParts}};
  const insight = view => { const P = VIEWS[view].parts, tot = P.reduce((a, x) => a + x.v, 0), cash = P.find(x => x.cash), big = [...P].filter(x => !x.cash && !/^그 밖/.test(x.name)).sort((a, b) => b.v - a.v)[0];
    return view === 'k' ? (big ? '산 돈이 가장 큰 꾀는 「' + big.name + '」' + glIeyo(big.name) + '. 모든 산 돈의 ' + glShare(big.v, tot) + '프로예요.' : '')
      : (cash ? '지금 값의 ' + glShare(cash.v, tot) + '프로는 판 돈이에요. ' : '') + (big ? '들고 있는 회사 가운데는 ' + josa(big.name, '이') + ' 가장 커요.' : ''); };
  const box = h('div', {class: 'sj-pfdo'}), leg = h('ul', {class: 'sj-glleg'}), legCap = h('p', {class: 'sj-gllegcap'}), ins = h('b', {class: 'sj-pfinb'}), sec = h('section', {class: 'sj-sec sj-pf sj-glal', 'aria-label': '가짜 돈 주머니'});
  const show = view => { const P = VIEWS[view].parts, tot = P.reduce((a, x) => a + x.v, 0);
    box.replaceChildren(glDonut(P), h('div', {class: 'sj-pfctr', 'aria-hidden': 'true'}, h('span', {text: '모두 합친 값'}), h('b', {text: glWonS(A.val)}), h('span', {class: 'sj-pfctrr', 'data-st': st, text: ({up: '▲', dn: '▼'}[st] ?? '') + glPp(A.r)})));
    leg.replaceChildren(...P.map(x => (view === 'k' ? glKRow(x, tot) : glIRow(x, tot)))); // 업종별도 이름표(주문 1127-1554)
    legCap.hidden = false; { const C = view === 'k' ? GL_KCAP : GL_ICAP; legCap.replaceChildren(...C.map((x, i) => h('span', {text: x + (i < C.length - 1 ? ' ' : '')}))); } // 업종별도 머리말(주문 1127-1554)
    ins.textContent = insight(view); sec.dataset.view = view;
    for (const b of segB) b.setAttribute('aria-pressed', b.dataset.view === view ? 'true' : 'false'); };
  const segB = Object.entries(VIEWS).map(([v, o]) => { const b = h('button', {class: 'sj-pfsb', type: 'button', 'data-view': v, text: o.label}); b.addEventListener('click', () => show(v)); return b; });
  const seg = h('div', {class: 'sj-pfseg', role: 'group', 'aria-label': '나눔 고르기'}, ...segB);
  sec.append(
    h('div', {class: 'sj-pfhd'}, h('h1', {class: 'sj-pfh1'}, h('span', {text: '가짜 돈 주머니'}), s('svg', {class: 'sj-pfi', viewBox: '0 0 20 20', 'aria-hidden': 'true'}, s('circle', {cx: 10, cy: 10, r: 8.5}), s('path', {d: 'M10 9v5.5M10 5.8v.2'}))),
      h('div', {class: 'sj-pftot'}, h('span', {class: 'sj-pftl', text: '모두 합친 값'}), h('b', {class: 'sj-pfval sj-glval', text: won(A.val)}),
        h('p', {class: 'sj-res sj-glres', 'data-st': st}, shapeI(st), h('b', {text: moved(A.diff)})), h('p', {class: 'sj-glpct', 'data-st': st}, h('b', {text: pctText(A.r)})),
        d1 ? h('p', {class: 'sj-res sj-glday1', 'data-st': stOfD(d1.dg)}, shapeI(stOfD(d1.dg)), h('span', {text: glVs('앞 장날', d1.dg)})) : null)),
    asOf ? h('p', {class: 'sj-glasof', text: mday(asOf) + '(' + glWk(asOf) + ') ' + (isLiveDay(asOf, D) ? whenHm(D.live.hm) + ' 값으로 셌어요' : '마지막 값으로 셌어요') + ' · 모두 가짜 돈이에요'}) : null, // 장날 낮은 그때 시각(주문 1202-1241)
    twoSumSec(sellSum(D), 'sell'), // 두 셈 띠 — 이 쪽 = 사고 팔기 셈(주문 1202-1655)
    h('dl', {class: 'sj-glsum'}, // 지금 들고 있는 것 값 · 들고 있는 회사 · 판 돈 · 산 돈(주문 1126-2137 · 쉬운 말 주문 1129-1340 · 한 이름 「산 돈」 주문 1202-1919)
      h('div', {class: 'sj-glsc', 'data-f': 'held'}, h('dt', {text: '지금 들고 있는 것 값'}), h('dd', {text: won(A.held)}), h('dd', {class: 'sj-glss', text: '들고 있는 ' + NF.format(A.nHold) + '번을 지금 값으로'})), // 「지금 값」 = 맨 위 띠(주문 1202-1241)
      h('div', {class: 'sj-glsc', 'data-f': 'cos'}, h('dt', {text: '들고 있는 회사'}), h('dd', {text: NF.format(nCo) + '곳'}), h('dd', {class: 'sj-glss', text: '같은 회사를 여러 번 산 것은 한 곳으로 셌어요'})),
      h('div', {class: 'sj-glsc', 'data-f': 'cash'}, h('dt', {text: '판 돈'}), h('dd', {text: won(A.cash)}), h('dd', {class: 'sj-glss', text: '판 것 ' + NF.format(A.nSold) + '번'})),
      h('div', {class: 'sj-glsc', 'data-f': 'cost'}, h('dt', {text: '산 돈'}), h('dd', {text: won(A.cost)}), h('dd', {class: 'sj-glss', text: '산 것 ' + NF.format(A.n) + '번'}))),
    h('ul', {class: 'sj-glsplit', 'aria-label': '늘고 준 돈 나눠 보기'}, // 들고 있는 것 · 판 것 · 모두 — 같은 크기(줄어든 것을 숨기지 않음)
      ...[['hold', '들고 있는 것', TR.H.diff, '산 돈 ' + won(TR.H.cost) + ' → 지금 ' + won(A.held), '오른 것 ' + NF.format(TR.H.up) + '번 · 내린 것 ' + NF.format(TR.H.dn) + '번 · 그대로 ' + NF.format(TR.H.n - TR.H.up - TR.H.dn) + '번'],
        ['sold', '판 것', TR.S.diff, '산 돈 ' + won(TR.S.cost) + ' → 판 돈 ' + won(A.cash), (W => '정한 날에 판 것 ' + NF.format(W.d) + '번 · 88원 줄 밑으로 판 것 ' + NF.format(W.c) + '번' + (W.t ? ' · 가장 높았던 값에서 판 것 ' + NF.format(W.t) + '번' : '') + (W.v ? ' · 「내릴 것 같다」로 판 것 ' + NF.format(W.v) + '번' : '') + (W.o ? ' · 사장님 말씀으로 판 것 ' + NF.format(W.o) + '번' : ''))(whyCount(TR.sold))], // 사장님 말씀(주문 1209-1355)
        ['all', '모두', A.diff, '들고 있는 것과 판 것을 더했어요', null]].map(([f, k, v, l1, l2]) => { const t = stOfD(v);
        return h('li', {class: 'sj-glsr', 'data-f': f, 'data-st': t}, h('b', {class: 'sj-glsrk', text: k}), h('p', {class: 'sj-res sj-glsrv', 'data-st': t}, shapeI(t), h('span', {text: moved(v)})),
          h('p', {class: 'sj-glsrs', text: l1}), l2 ? h('p', {class: 'sj-glsrs', text: l2}) : null); })),
    h('div', {class: 'sj-pfbody'}, box, legCap, leg),
    h('a', {class: 'sj-pfin', href: '#/l/b'}, s('svg', {class: 'sj-pfini', viewBox: '0 0 24 24', 'aria-hidden': 'true'}, s('path', {d: 'M4 20V14M9 20V10M14 20V12M19 20V6', 'stroke-width': 3, 'stroke-linecap': 'round'})), h('span', {class: 'sj-pfint'}, ins, h('span', {text: '들고 있는 회사를 낱낱이 볼까요?'})), h('i', {'aria-hidden': 'true', text: '›'})),
    h('p', {class: 'sj-note', text: '산 것 ' + NF.format(A.n) + '번 · 들고 있는 것 ' + NF.format(A.nHold) + '번 · 판 것 ' + NF.format(A.nSold) + '번. 모두 10주씩 샀다고 친 가짜 돈이에요. ' + sellWhen(D)})); // 주문 1204-0557 · 새 파는 법(주문 1207-2144)
  show('k');
  const keys = [{name: '그 꾀가 가장 많이 고른 분야', col: GL_K1}, {name: '두 번째로 많이 고른 분야', col: GL_K2}, {name: '나머지 분야', col: GL_ETC}];
  const kkRow = r => h('li', {class: 'sj-glk', 'data-k': r.k, 'data-n': String(r.n)},
    h('p', {class: 'sj-glkh'}, h('b', {text: nameOf(r.k)}), h('span', {class: 'sj-glkn', text: NF.format(r.n) + '번 샀어요'})),
    s('svg', {class: 'sj-glkb', viewBox: '0 0 300 20', preserveAspectRatio: 'none', 'aria-hidden': 'true'}, ...(() => { let x = 0; return r.segs.map(g => { const w = g.c / r.n * 300, e = s('rect', {x: x.toFixed(2), y: 0, width: Math.max(0, w - (r.segs.length > 1 ? 1.5 : 0)).toFixed(2), height: 20, rx: 3, fill: g.col, 'data-part': g.name}); x += w; return e; }); })()),
    h('p', {class: 'sj-glkt', text: r.best ? '가장 많이 고른 분야는 ' + r.best[0] + glIeyo(r.best[0]) + ' · ' + NF.format(r.n) + '번 가운데 ' + NF.format(r.best[1]) + '번' : '하는 일을 모르는 회사만 샀어요'}),
    r.next ? h('p', {class: 'sj-glk2', text: '두 번째는 ' + r.next[0] + glIeyo(r.next[0]) + ' · ' + NF.format(r.next[1]) + '번'}) : null);
  const walk = h('section', {class: 'sj-sec sj-wk sj-wkin', 'data-lv': '1', 'aria-label': '7단 사고판 기록'}, // 기록을 누르면 바로 7단 길(주문 1127-1457 · 1단 기록 → 2단 판 것 · 들고 있는 것 …)
    h('h2', {class: 'sj-pfh2', text: '7단 사고판 기록'}),
    h('p', {class: 'sj-gllead', text: '어떤 회사를 얼마에 사서 얼마에 팔았는지 봐요. 누를 때마다 한 단씩 들어가요. 판 것, 꾀, 분야, 회사, 사고판 것, 한 번 차례예요.'}),
    h('ol', {class: 'sj-wkl'}, wkRow('#/l/t/s', '판 것', '정한 날이 되거나 값이 내려 판 것', wkSum(TR.sold, TR.q), false), wkRow('#/l/t/h', '들고 있는 것', '아직 들고 있는 것(지금 값으로 셈)', wkSum(TR.hold, TR.q), true)));
  const kids = [kidSec(D, 'glance'), walk, thenNowSec(D, T), seg, sec, glTrend(D), glKTrends(D, kParts), glDaySec(DY, D), // 어린이 말 사고파는 법 = 기록 탭 맨 위(주문 1205-2005 ⑨) // 그때와 지금 = 7단 길 바로 아래(주문 1130-1243) // 꾀마다 수익률 추이(주문 1127-1412) · 날마다 보기(주문 1126-2137)
    h('section', {class: 'sj-sec sj-glkk', 'data-n': String(A.kk.length), 'aria-label': '꾀마다 많이 고른 분야'},
      h('h2', {class: 'sj-pfh2', text: '꾀마다 많이 고른 분야'}),
      h('p', {class: 'sj-gllead', text: '막대 하나가 꾀 하나예요. 진한 칸이 길면, 그 꾀가 한 분야를 많이 고른 거예요.'}),
      h('ul', {class: 'sj-glleg'}, ...keys.map(x => h('li', {class: 'sj-gllegi'}, glDot(x.col), h('b', {text: x.name})))),
      ...fold7(h('ol', {class: 'sj-glks'}, ...A.kk.map(kkRow)), (o, n) => '나머지 꾀 ' + (n - o) + '가지 더 보기')), // 위 일곱만(주문 1127-1922 · 다음 정리 ③)
    recEnd(D, T, S)]; // 끝 칸 = 기록장 · 돈 셈과 한 틀(주문 1202-2259)
  return frame({title: '한눈에', page: 'glance', kids, tab: 4, rec: 0, next: {href: '#/l/b', label: '산 회사도 볼까?'}, when: D});
}
/* ── 두 장부 · 오늘 단추 · 어린이 말 사고파는 법(주문 1205-2005 · 사장님 2026-12-05(서울) 20:05 「아니 한달뒤가 아니라 매일 매일 대조하는 장부를 기록 창에 직관적으로 보이게 만들고 내가 오후 3시에 매수 버튼을 클릭하개 만들어 …
   그리고 어린이도 알수 있게 매수 매도 기준을 기록창에 기재해」 · 20:09 「응」) — 셈은 su-view-core.js 한 곳 · 자료 = 정산 자료 two · up · view(su21_settle.mjs twoOf · viewPass)
   단추 = /api/su-view(lib/atlas11/su-view.mjs — 읽기는 누구나 · 쓰기는 비번 네 자리(주문 1206-0359) 또는 사장님 열쇠 · 비번 · 열쇠 글은 이 휴대폰에만 · 서버는 지문만) · 단추 셋은 먹색(빨강은 오른 값 · 파랑은 내린 값에만) · 검사 check_su 70 ── */
const KID_IC = Object.freeze({
  pick: [['circle', {cx: 13, cy: 13, r: 8}], ['path', {d: 'M19 19l9 9'}], ['path', {d: 'M9.5 13l2.5 2.5 4.5-5'}]],
  buy: [['path', {d: 'M4 11h24l-3 14H7z'}], ['path', {d: 'M11 11l4-6M21 11l-4-6'}], ['path', {d: 'M16 15v6M13 18h6'}]],
  btn: [['rect', {x: 2, y: 9, width: 8, height: 14, rx: 2}], ['rect', {x: 12, y: 9, width: 8, height: 14, rx: 2}], ['rect', {x: 22, y: 9, width: 8, height: 14, rx: 2}], ['path', {d: 'M6 19v-6M4 15l2-2 2 2M14 16h4M26 13v6M24 17l2 2 2-2'}]],
  sell: [['circle', {cx: 11, cy: 16, r: 7}], ['path', {d: 'M11 12v8M8.5 14.5h4.5'}], ['path', {d: 'M20 16h9M25 12l4 4-4 4'}]],
  two: [['rect', {x: 3, y: 6, width: 12, height: 20, rx: 1.5}], ['rect', {x: 17, y: 6, width: 12, height: 20, rx: 1.5}], ['path', {d: 'M6 11h6M6 15h6M6 19h4M20 11h6M20 15h6M20 19h4'}]]});
const kidIcon = ic => s('svg', {class: 'sj-kidic', viewBox: '0 0 32 32', 'aria-hidden': 'true', focusable: 'false'}, ...(KID_IC[ic] ?? []).map(([t, a]) => s(t, a)));
const VIEW_IC = Object.freeze({up: 'M12 19V6M6 11l6-6 6 6', flat: 'M5 12h14', down: 'M12 5v13M6 13l6 6 6-6'});
const viewIcon = v => s('svg', {class: 'sj-vbi', viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false'}, s('path', {d: VIEW_IC[v] ?? ''}));
/** 「가장 높았던 값에서 100원당 5원」 그림 — 값이 오르다 가장 높은 곳(동그라미)에서 점선까지 내려오면 판 곳(네모) */
function kidTrail() {
  const P = [[12, 74], [52, 60], [92, 44], [132, 22], [172, 34], [204, 48]];
  return h('figure', {class: 'sj-kidfig'},
    s('svg', {class: 'sj-kidtr', viewBox: '0 0 220 90', role: 'img', 'aria-label': '값이 오르다 가장 높았던 값에서 내려오면 파는 그림'},
      s('line', {class: 'sj-kidcut', x1: 8, x2: 212, y1: 46, y2: 46}),
      s('polyline', {class: 'sj-kidln', points: P.map(p => p.join(',')).join(' ')}),
      s('circle', {class: 'sj-kidpk', cx: 132, cy: 22, r: 6}),
      s('rect', {class: 'sj-kidsl', x: 198, y: 42, width: 12, height: 12, rx: 2})),
    h('figcaption', {class: 'sj-kidcap'}, h('span', {text: '동그라미는 가장 높았던 값이에요.'}), h('span', {text: '점선까지 내려오면 네모에서 팔아요.'})));
}
/** 어린이도 아는 사고파는 법(⑨) — 걸음 다섯 · 걸음마다 그림 · 단추 셋 · 높은 값에서 5원 그림 · mode glance = 한눈에 맨 위(두 장부 쪽 고리) · two = 두 장부 쪽 */
function kidSec(D, mode = 'two') {
  const K = kidSteps(ruleOf(D), qtyOf(D)), halt = stopOf(D); // 멈춘 때(주문 1209-1418) — 「지금은 멈췄어요. 다시 하면 이렇게 사고팔아요.」
  return h('section', {class: 'sj-sec sj-kid', 'data-mode': mode, 'data-halt': halt ? '1' : '0', 'aria-label': KID_T.aria},
    h('h2', {class: 'sj-pfh2', text: KID_T.head}),
    h('p', {class: 'sj-gllead', text: halt ? STOP_T.kid : KID_T.lead}),
    h('ol', {class: 'sj-kids'}, ...K.map((x, i) => h('li', {class: 'sj-kidst', 'data-ic': x.ic, 'data-step': String(i + 1)},
      kidIcon(x.ic),
      h('div', {class: 'sj-kidb'},
        h('p', {class: 'sj-kidt'}, h('span', {class: 'sj-kidno', 'aria-hidden': 'true', text: String(i + 1)}), h('b', {text: x.t})),
        ...x.L.map(t => h('p', {class: 'sj-kidp', text: t})),
        x.B ? h('ul', {class: 'sj-kidbs'}, ...x.B.map(b => h('li', {class: 'sj-kidbi', 'data-v': b.v}, h('p', {class: 'sj-kidbt'}, viewIcon(b.v), h('b', {text: b.t})), ...b.L.map(t => h('p', {class: 'sj-kidp', text: t}))))) : null,
        x.ic === 'sell' ? kidTrail() : null)))),
    mode === 'glance' ? h('p', {class: 'sj-kidn', text: KID_T.upNote}) : null,
    mode === 'glance' ? goLink('#/l/w', KID_T.go) : null);
}
/** 오늘 단추 칸 — 서버 때(한국 시각)로 모습 다섯 · 비번 네 자리(주문 1206-0359) 또는 옛 사장님 열쇠가 맞는 휴대폰에서만 단추 셋(48 넘게 · 누른 것 aria-pressed)
 *  · 비번은 한 번 맞게 넣으면 이 휴대폰에 남음(PIN_LS) · 옛 열쇠(편지 여는 밤과 같은 이름 OWNER_LS)가 든 휴대폰도 그대로 */
function viewBtnSec(halt = null) { // halt = 사고팔기 멈춤(주문 1209-1418) — 단추는 그대로(적기만) · 「사고팔기를 멈춰서 눌러도 사고팔지 않아요.」
  const say = h('p', {class: 'sj-vbs', text: BTN_T.load}), now = h('p', {class: 'sj-vbn', hidden: true}), msg = h('p', {class: 'sj-vbm', 'aria-live': 'polite', hidden: true});
  const btns = VIEWS.map(v => h('button', {class: 'sj-vbb', type: 'button', 'data-v': v, 'aria-pressed': 'false'}, viewIcon(v), h('span', {class: 'sj-vbbt'}, h('b', {text: VIEW_NAME[v]}), h('span', {class: 'sj-vbbd', text: VIEW_DO[v][0]}))));
  const row = h('div', {class: 'sj-vbr', role: 'group', 'aria-label': BTN_T.head, hidden: true}, ...btns);
  const inp = h('input', {class: 'sj-vbk', type: 'password', inputmode: 'numeric', pattern: '[0-9]*', maxlength: '4', autocomplete: 'off', enterkeyhint: 'done', 'aria-label': BTN_T.keyIn, placeholder: BTN_T.keyIn}); // 숫자 자판 · 네 자리까지
  const kgo = h('button', {class: 'sj-vbkb', type: 'button', text: BTN_T.keyGo}), kmsg = h('p', {class: 'sj-vbkm', 'aria-live': 'polite', hidden: true});
  const kbox = h('details', {class: 'sj-vbkd', hidden: true}, h('summary', {class: 'sj-vbks'}, h('span', {text: BTN_T.key}), chev()), h('p', {class: 'sj-vbkn', text: BTN_T.keySay}), h('div', {class: 'sj-vbkr'}, inp, kgo), kmsg);
  const sec = h('section', {class: 'sj-sec sj-vb', 'data-state': 'load', 'data-owner': '0', 'data-halt': halt ? '1' : '0', 'aria-label': BTN_T.aria}, h('h2', {class: 'sj-pfh2', text: BTN_T.head}), halt ? h('p', {class: 'sj-vbhalt', text: STOP_T.btn}) : null, say, row, now, msg, kbox);
  let st = null, owner = false, mem = null; // mem = 저장소가 없을 때 이 쪽을 여는 동안만 쥔 비번
  const keyOf = () => { try { return localStorage.getItem(OWNER_LS) || null; } catch { return null; } };
  const pinOf = () => { if (mem) return mem; try { const p = localStorage.getItem(PIN_LS); return PIN_RE.test(p ?? '') ? p : null; } catch { return null; } };
  const forget = () => { mem = null; try { localStorage.removeItem(PIN_LS); } catch { /* 저장소 없음 */ } }; // 남은 비번이 더는 맞지 않을 때(비번이 바뀜)
  const tell = (el, t) => { el.textContent = t ?? ''; el.hidden = !t; };
  const paint = () => {
    sec.dataset.state = st.state; sec.dataset.owner = owner ? '1' : '0'; sec.dataset.day = st.day ?? ''; sec.dataset.v = st.chosen ?? '';
    const open = st.state === 'open';
    tell(say, st.state === 'fail' ? BTN_T.fail : st.state === 'off' ? BTN_T.off : st.state === 'wait' ? btnWait(st.open, st.close) : st.state === 'done' ? (st.chosen ? btnDone(st.chosen) : BTN_T.noneDone) : owner ? btnUntil(st.close) + ' ' + BTN_T.last : BTN_T.owner);
    tell(now, open ? (st.chosen ? btnNow(st.chosen) : BTN_T.none) : owner ? BTN_T.have : ''); // 단추가 닫힌 때도 열쇠가 든 휴대폰이면 한 줄(주문 1206-0004)
    row.hidden = !(open && owner); kbox.hidden = owner; // 열쇠 넣는 칸 = 열쇠가 맞다고 확인되지 않은 휴대폰이면 늘(단추가 닫힌 때도 미리 넣어 둠 — 주문 1206-0004)
    for (const b of btns) b.setAttribute('aria-pressed', String(b.dataset.v === st.chosen));
  };
  const ask = (path, init = {}) => { const p = pinOf(), k = keyOf(); return fetch(VIEW_API + path, {cache: 'no-store', ...init, headers: {'content-type': 'application/json', ...(p ? {'x-atlas-pin': p} : {}), ...(k ? {'x-atlas-owner': k} : {})}}); };
  const load = async () => {
    try { const r = await fetch(VIEW_API, {cache: 'no-store'}); st = btnState(r.ok ? await r.json() : null); } catch { st = btnState(null); }
    owner = false;
    if (pinOf() || keyOf()) { try { const r = await ask('/me'); owner = r.status === 200; if (r.status === 403 && pinOf()) forget(); } catch { owner = false; } } // 모습과 상관없이 맞대 봄(주문 1206-0004 · 비번 1206-0359)
    paint();
  };
  for (const b of btns) b.addEventListener('click', async () => {
    if (!st || st.state !== 'open' || !owner) return;
    for (const x of btns) x.disabled = true;
    try {
      const r = await ask('', {method: 'POST', body: JSON.stringify({v: b.dataset.v})});
      if (r.status === 200) { const j = await r.json(); st = {...st, chosen: VIEWS.includes(j?.v) ? j.v : st.chosen}; tell(msg, btnSaved(st.chosen, st.close)); }
      else if (r.status === 409) { st = {...st, state: 'done'}; tell(msg, BTN_T.closed); }
      else if (r.status === 403) { owner = false; tell(msg, BTN_T.keyBad); }
      else tell(msg, BTN_T.sent);
    } catch { tell(msg, BTN_T.sent); }
    for (const x of btns) x.disabled = false;
    paint();
  });
  inp.addEventListener('input', () => { const v = inp.value.replace(/\D/g, '').slice(0, 4); if (v !== inp.value) inp.value = v; }); // 숫자만 · 네 자리까지
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); kgo.click(); } }); // 자판의 「완료」로도 넣음
  kgo.addEventListener('click', async () => {
    const k = inp.value.replace(/\D/g, ''); if (!k) return;
    if (!PIN_RE.test(k)) { tell(kmsg, BTN_T.keyShort); return; }
    kgo.disabled = true;
    try {
      const r = await fetch(VIEW_API + '/me', {cache: 'no-store', headers: {'x-atlas-pin': k}});
      if (r.status === 200) { mem = k; try { localStorage.setItem(PIN_LS, k); } catch { /* 저장소 없음 — 이 쪽을 여는 동안만 */ } inp.value = ''; owner = true; tell(kmsg, ''); tell(msg, st?.state === 'open' ? BTN_T.keyOk : BTN_T.keyOkLater); }
      else { if (r.status === 403) inp.value = ''; tell(kmsg, r.status === 403 ? BTN_T.keyBad : BTN_T.keyNo); } // 틀리면 칸을 비움(첫 화면 비번 칸과 같음)
    } catch { tell(kmsg, BTN_T.keyNo); }
    kgo.disabled = false; if (st) paint();
  });
  load();
  return sec;
}
/** 날마다 두 장부 — 맨 위(가장 늦은 날 · 산 것 · 산 돈 · 진짜 · 연습 · 차이) · 날마다 줄(새 날 먼저 · 단추 · 진짜 · 연습 · 차이 · 위 일곱) */
function twoSec(D) {
  const R = twoRows(D), last = R[0] ?? null;
  const pair = (m, name, sub, d = null) => { const t = d == null ? 'none' : stOfD(d); return h('li', {class: 'sj-twc', 'data-m': m, 'data-st': t}, h('p', {class: 'sj-twcn'}, h('b', {text: name})), h('p', {class: 'sj-twcs', text: sub}), d == null ? null : h('p', {class: 'sj-res sj-twcv', 'data-st': t}, shapeI(t), h('b', {text: moved(d)}))); }; // d 없음 = 아직 적은 날이 없음(두 장부 이름과 파는 법만)
  const side = (m, k, d) => { const t = stOfD(d); return h('p', {class: 'sj-res sj-twrx', 'data-m': m, 'data-st': t}, h('span', {class: 'sj-twrk', text: k}), shapeI(t), h('b', {text: moved(d)})); };
  const row = r => h('li', {class: 'sj-twr', 'data-d': r.d, 'data-v': r.v ?? ''},
    h('p', {class: 'sj-twrh'}, h('b', {text: mday(r.d) + '(' + glWk(r.d) + ')'}), h('span', {class: 'sj-twrv', 'data-v': r.v ?? '', text: r.v ? '단추 · ' + VIEW_NAME[r.v] : '단추 안 누름'})),
    h('p', {class: 'sj-twrc', text: twoCount(r.n, r.c, won)}),
    h('div', {class: 'sj-twrl'}, side('real', TWO_W.real, r.dR), side('shadow', TWO_W.shadow, r.dS)),
    h('p', {class: 'sj-twrg', text: gapSay(r.gap, won)}));
  return h('section', {class: 'sj-sec sj-tw', 'data-n': String(R.length), 'aria-label': TWO_W.aria},
    h('h2', {class: 'sj-pfh2', text: TWO_W.head}),
    ...(last ? [h('p', {class: 'sj-twd', text: mday(last.d) + '(' + glWk(last.d) + ')까지 셌어요'}), h('p', {class: 'sj-twct', text: twoCount(last.n, last.c, won)}),
      h('ul', {class: 'sj-twcl'}, pair('real', TWO_W.real, TWO_W.realSub, last.dR), pair('shadow', TWO_W.shadow, TWO_W.shadowSub, last.dS)),
      h('p', {class: 'sj-twg', 'data-say': '', text: gapSay(last.gap, won)}), ...fold7(h('ol', {class: 'sj-twl'}, ...R.map(row)), (o, n) => '지난 날 ' + (n - o) + '줄 더 보기')]
      : [h('p', {class: 'sj-twg', text: TWO_W.wait}), h('ul', {class: 'sj-twcl'}, pair('real', TWO_W.real, TWO_W.realSub), pair('shadow', TWO_W.shadow, TWO_W.shadowSub))]),
    h('p', {class: 'sj-note', text: TWO_W.note}));
}
/** 만약 눌렀다면(주문 1206-1423) — 11월 13일 ~ 12월 4일 장날마다 「오를 것 같다」를 눌렀다고 친 두 장부 · 맨 위(가장 늦은 날 · 두 장부 산 돈 · 늘고 준 돈 · 100원마다 견줌) · 날마다 줄(새 날 먼저 · 위 일곱)
 *  진짜 장부 = 더 사기 · 연습 장부 = 같은 회사를 꾀마다 10주(보통 사기) · 둘 다 가장 높았던 값에서 100원당 5원 내려오면 팖 · 정산 자료 ifup(su21_settle.mjs ifUpOf) */
function ifSec(D) {
  const F = ifOf(D); if (!F) return null;
  const R = F.rows, last = R[0];
  const pair = (m, name, subs, n, c, d) => { const t = stOfD(d); return h('li', {class: 'sj-twc', 'data-m': m, 'data-st': t}, h('p', {class: 'sj-twcn'}, h('b', {text: name})), ...subs.map(s => h('p', {class: 'sj-twcs', text: s})), h('p', {class: 'sj-twcs sj-ifc', text: twoCount(n, c, won)}), h('p', {class: 'sj-res sj-twcv', 'data-st': t}, shapeI(t), h('b', {text: moved(d)}))); };
  const side = (m, k, n, c, d) => { const t = stOfD(d); return [h('p', {class: 'sj-twrc', 'data-m': m, text: k + ' · ' + twoCount(n, c, won)}), h('p', {class: 'sj-res sj-twrx', 'data-m': m, 'data-st': t}, shapeI(t), h('b', {text: moved(d)}))]; };
  const row = r => h('li', {class: 'sj-twr sj-ifr', 'data-d': r.d, 'data-buy': r.buy ? '1' : '0'},
    h('p', {class: 'sj-twrh'}, h('b', {text: mday(r.d) + '(' + glWk(r.d) + ')'}), h('span', {class: 'sj-twrv', 'data-v': r.buy ? 'up' : '', text: r.buy ? IF_T.tag : IF_T.none})),
    h('div', {class: 'sj-twrl'}, ...side('real', IF_T.realK, r.n1, r.c1, r.d1), ...side('shadow', IF_T.shadowK, r.n2, r.c2, r.d2)),
    h('p', {class: 'sj-twrg', text: ifGap(r.gap)}));
  return h('section', {class: 'sj-sec sj-tw sj-if', 'data-n': String(R.length), 'aria-label': IF_T.aria},
    h('h2', {class: 'sj-pfh2', text: IF_T.head}),
    h('p', {class: 'sj-twd sj-iflead', text: ifLead(F.from, F.to)}), h('p', {class: 'sj-twd', text: ifPick(F.need)}),
    h('p', {class: 'sj-twd', text: mday(last.d) + '(' + glWk(last.d) + ')까지 셌어요'}),
    h('ul', {class: 'sj-twcl'}, pair('real', IF_T.real, ifRealSub(F), last.n1, last.c1, last.d1), pair('shadow', IF_T.shadow, ifShadowSub(F), last.n2, last.c2, last.d2)),
    h('p', {class: 'sj-twg', 'data-say': '', text: ifGap(last.gap)}), h('p', {class: 'sj-twd', text: IF_T.why}),
    ...fold7(h('ol', {class: 'sj-twl'}, ...R.map(row)), (o, n) => '지난 날 ' + (n - o) + '줄 더 보기'),
    h('p', {class: 'sj-note', text: IF_T.note}));
}
/** 더 사기 묶음 — 회사마다 들고 있는 묶음(산 날마다 주 수 · 산 값 · 가장 높았던 값 · 이 값이거나 더 낮아지면 팖 · 늘고 준 돈) · 판 묶음은 서랍 */
function upSec(D) {
  const U = upOf(D); if (!U) return null;
  const card = o => { const d = o.val - o.cost, t = stOfD(d);
    return h('li', {class: 'sj-upc', 'data-code': o.code, 'data-q': String(o.q), 'data-due': o.due ?? '', 'data-line': String(o.line)},
      h('p', {class: 'sj-trh'}, h('a', {class: 'sj-trha', href: '#/c/' + o.code}, h('b', {'data-proper': '', text: o.name}), h('i', {'aria-hidden': 'true', text: '›'}))),
      h('p', {class: 'sj-upl', text: upHead(o.q, o.cost)}),
      h('ul', {class: 'sj-uprs'}, ...o.rows.map(r => h('li', {class: 'sj-upr', text: upRowT(r)}))),
      h('p', {class: 'sj-upl', text: upPeak(o.peak)}),
      h('p', {class: 'sj-upl sj-upline', text: o.due === 'v' ? UP_T.due : upLine(o.line)}),
      h('p', {class: 'sj-res sj-upv', 'data-st': t}, shapeI(t), h('b', {text: moved(d)}))); };
  const soldRow = o => { const d = o.val - o.cost, t = stOfD(d);
    return h('li', {class: 'sj-upc sj-ups1', 'data-code': o.code, 'data-how': o.how}, h('p', {class: 'sj-trh'}, h('b', {'data-proper': '', text: o.name})), h('p', {class: 'sj-upl', text: upHead(o.q, o.cost)}), h('p', {class: 'sj-upl', text: upSoldT(o)}), h('p', {class: 'sj-res sj-upv', 'data-st': t}, shapeI(t), h('b', {text: moved(d)}))); };
  return h('section', {class: 'sj-sec sj-ups', 'data-n': String(U.n), 'data-open': String(U.open.length), 'aria-label': UP_T.aria},
    h('h2', {class: 'sj-pfh2', text: UP_T.head}),
    h('p', {class: 'sj-gllead', text: U.n ? UP_T.say : UP_T.none}),
    U.open.length ? h('ol', {class: 'sj-upl0'}, ...U.open.map(card)) : null,
    U.sold.length ? h('details', {class: 'sj-drawer sj-upsd'}, h('summary', {}, h('span', {class: 'sj-s1', text: UP_T.sold + ' ' + U.sold.length + '개'}), chev()), h('ol', {class: 'sj-upl0'}, ...U.sold.map(soldRow))) : null);
}
export async function vTwo(X) {
  const [D, T, {S}] = await Promise.all([X.get(DST), load21(X.get), X.base()]);
  if (!D || !Array.isArray(D.buys) || !Array.isArray(D.kinds)) return missPage(X, '두 장부', '두 장부 기록을 받지 못했어요. 잠시 뒤 다시 열어 주세요.', true);
  const kids = [
    pageHead({kick: '가짜 돈 기록장 · 두 장부', h1: '두 장부', seal: '견', say: '진짜 장부와 연습 장부를 날마다 견줘요. 사고팔기를 권하지 않아요.'}),
    viewBtnSec(stopOf(D)), twoSec(D), ifSec(D), upSec(D), kidSec(D, 'two'), // ifSec = 만약 눌렀다면(주문 1206-1423)
    h('p', {class: 'sj-safe sj-sec', text: '지난 기록을 센 것이에요. 앞날을 맞히지 않아요. 사고팔기를 권하지 않아요.'}),
    recEnd(D, T, S)];
  return frame({title: '두 장부', page: 'two', kids, tab: 4, rec: 1, next: {href: '#/l', label: '기록장도 볼까?'}, when: D});
}
/** 파는 줄 여섯(주문 1206-1715 · 사장님 2026-12-06(서울) 17:15 · 17:39 「응」) — 기록 탭 갈래 「파는 줄」(#/l/c) · 셈 = 정산 자료 cut6(su21_settle.mjs cut6Of) · 화면 셈 = su-view-core.js cut6Of
 *  에이전트 100개 잡스 눈(docs/design/cut6-2026-12-06/agents100.md) — 맨 위 한 문장 · 줄 차례 고정(96.5원 → 86.5원 · 88원 줄은 제자리 · 「지금 진짜 장부」 표) · 큰 돈 하나(12월 4일 장 끝부터 늘고 준 돈) · 전날보다 ▲▼ 빨강 · 파랑
 *  · 판 것 · 들고 있는 것 · 줄 밑이라 다음 장날 아침에 팔 것 · 누르면 날마다(새 날 먼저) · 꺾은선 · 표 · 100원마다는 뺌 · 첫날은 「12월 7일 장이 끝나면 첫 줄이 나와요」 */
function cut6Sec(D) {
  const C = cut6Of(D);
  if (!C) return h('section', {class: 'sj-sec sj-c6', 'data-n': '0', 'aria-label': CUT_T.aria}, h('h2', {class: 'sj-pfh2', text: CUT_T.head}), h('p', {class: 'sj-gllead', text: CUT_T.none}));
  const at = C.days.length - 1, dayT = d => mday(d) + '(' + glWk(d) + ')';
  const res = (cls, st, kid) => h('p', {class: 'sj-res ' + cls, 'data-st': st}, st === 'none' ? null : shapeI(st), kid);
  const card = r => { const pl = r.pl[at], dd = r.dd[at], t = stOfD(pl), td = dd == null ? 'none' : stOfD(dd);
    return h('li', {class: 'sj-c6c' + (r.ref ? ' sj-c6ref' : ''), 'data-line': String(r.line), 'data-st': t, 'data-pl': String(Math.round(pl)), 'data-dd': dd == null ? '' : String(Math.round(dd)), 'data-next': String(r.next.c), 'data-sold': String(r.sold[at]), 'data-held': String(r.held[at])},
      h('p', {class: 'sj-c6n'}, h('b', {text: cutName(r.line)}), r.ref ? h('span', {class: 'sj-c6tag', text: CUT_T.base}) : null),
      res('sj-c6v', t, h('b', {text: moved(pl)})), res('sj-c6dd', td, h('span', {text: cutDd(dd)})),
      h('p', {class: 'sj-c6k', text: cutCount(r.sold[at], r.held[at])}), h('p', {class: 'sj-c6k sj-c6nx', text: cutNext(r.next.c)}),
      h('details', {class: 'sj-drawer sj-c6d'}, h('summary', {}, h('span', {class: 'sj-s1', text: CUT_T.day}), chev()),
        h('ol', {class: 'sj-c6l'}, ...C.days.map((d, i) => [d, i]).reverse().map(([d, i]) => { const s1 = stOfD(r.pl[i]), s2 = r.dd[i] == null ? 'none' : stOfD(r.dd[i]);
          return h('li', {class: 'sj-c6r', 'data-d': d}, h('p', {class: 'sj-c6rd', text: dayT(d)}), res('sj-c6rv', s1, h('b', {text: moved(r.pl[i])})), res('sj-c6dd', s2, h('span', {text: cutDd(r.dd[i])}))); })))); };
  return h('section', {class: 'sj-sec sj-c6', 'data-n': String(C.days.length), 'aria-label': CUT_T.aria},
    h('h2', {class: 'sj-pfh2', text: CUT_T.head}),
    h('p', {class: 'sj-c6lead', 'data-say': '', text: cutBest(C)}),
    h('p', {class: 'sj-twd', text: CUT_T.past}), h('p', {class: 'sj-twd', text: cutFrom(C.from)}), h('p', {class: 'sj-twd', text: dayT(C.days[at]) + '까지 셌어요'}), h('p', {class: 'sj-twd', text: cutLead(D?.sell?.v2?.from)}), // 새 파는 법(주문 1207-2144) — 그날부터 줄마다 한 시간마다 봄
    h('ol', {class: 'sj-c6cl'}, ...C.rows.map(card)),
    ...CUT_T.note.map(t => h('p', {class: 'sj-note', text: t})));
}
export async function vCut6(X) {
  const [D, T, {S}] = await Promise.all([X.get(DST), load21(X.get), X.base()]);
  if (!D || !Array.isArray(D.buys) || !Array.isArray(D.kinds)) return missPage(X, '파는 줄', CUT_T.none, true);
  const kids = [
    pageHead({kick: '가짜 돈 기록장 · 파는 줄', h1: '파는 줄 여섯', seal: '줄', say: '파는 줄만 바꾼 여섯 장부를 날마다 견줘요. 사고팔기를 권하지 않아요.'}),
    cut6Sec(D),
    h('p', {class: 'sj-safe sj-sec', text: '지난 기록을 센 것이에요. 앞날을 맞히지 않아요. 사고팔기를 권하지 않아요.'}),
    recEnd(D, T, S)];
  return frame({title: '파는 줄', page: 'cut6', kids, tab: 4, rec: 8, next: {href: '#/l/w', label: '두 장부도 볼까?'}, when: D});
}
/** 칸(주문 1208-0056 · 사장님 2026-12-08(서울) 00:56 「탭을 하나더 만들어 … 칸 이라고 이름을 정해! … 11월13일부터 너가 매수 매도한 모든 종목을 지금 변경하는 기준으로 … 날짜별 수익율을 나태내고 종합값을 또 찾아내봐」 · 01:12 「응」)
 *  기록 탭 맨 끝 갈래 「칸」(#/l/k) · 자료 su/data/su21-kan.json(su_kan.mjs kanOf — 진짜 장부가 산 셈을 새 파는 법으로 처음부터 판 셈 · 파는 법 주문 1208-0100)
 *  맨 위 모두 합친 값(새 파는 법으로 · 지금 장부 나란히) → 날마다(새 날 먼저 · 100원이 얼마 · 늘고 준 돈 · 그날 늘고 준 돈 · 판 수) → 산 날마다 → 판 까닭 → 이렇게 셌어요 · 빨강 = 늘어남 · 파랑 = 줄어듦 */
export const DKAN = '/su/data/su21-kan.json';
export const KAN_T = Object.freeze({aria: '칸', kick: '가짜 돈 기록장 · 칸', h1: '칸', say: '새 파는 법을 첫날부터 썼다면 어땠을지 다시 셌어요. 사고팔기를 권하지 않아요.',
  none: '칸 셈이 아직 없어요. 잠시 뒤 다시 열어 주세요.', sum: '모두 합친 값', kan: '새 파는 법으로', real: '지금 장부', cost: '산 돈', val: '판 돈과 남은 것',
  day: '날마다', dayLead: '새 날이 먼저예요. 그날 장이 끝난 값으로 셌어요.', that: '그날', by: '산 날마다', byLead: '그날 산 것이 지금 얼마인지 셌어요.', bought: '산 것',
  why: '판 까닭', how: '이렇게 셌어요', whyD: '정한 날에 판 것', whyC: '12프로 내려 판 것', whyT: '가장 높은 값에서 5프로 내려 판 것', whyA: '그 가운데 함께 판 것', whyV: '「내릴 것 같다」로 판 것', whyH: '들고 있는 것',
  same: '두 셈이 같아요.',
  steps: Object.freeze(['11월 13일부터 꾀가 산 것을 모두 다시 셌어요.', '산 날과 산 값은 지금 장부와 같아요. 파는 것만 새 법으로 셌어요.', '장날마다 9시 값, 한 시간마다 받은 값, 그날 마지막 값을 차례로 봤어요.',
    '12월 4일 전 9시 값은 9시 1분쯤 받은 값이에요. 없는 날은 9시를 건너뛰었어요.', '9시 값이 없는 옛날 정한 날은 그날 마지막 값에 팔았어요.', '한 시간마다 받은 값은 11월 18일부터 있어요.', '검사가 따로 처음부터 다시 세고 1만 번 맞대 봐요.'])});
export const kanVs = (g, rg) => (Math.round(g - rg) === 0 ? KAN_T.same : '새 파는 법이 지금 장부보다 ' + won(Math.abs(g - rg)) + (g > rg ? ' 더 많아요.' : ' 더 적어요.'));
export const kan100 = (v, c) => '100원이 ' + w100(v / c - 1);
/** 칸 자료 꼴 — 날 줄 길이가 모두 같고 합친 값이 있으면 그대로 · 아니면 null */
export const kanOk = K => (K && K.rule === 'kan-v1' && Array.isArray(K.days) && K.days.length && ['c', 'v', 'rv', 'ns', 'rns'].every(k => Array.isArray(K[k]) && K[k].length === K.days.length) && K.tot && fin(K.tot.c) && Array.isArray(K.by) ? K : null);
function kanSec(K) {
  const L = K.days.length - 1, T = K.tot, g = T.v - T.c, rg = T.rv - T.c, dayT = d => mday(d) + '(' + glWk(d) + ')';
  const res = (cls, v, ...kid) => { const st = stOfD(v); return h('p', {class: 'sj-res ' + cls, 'data-st': st}, shapeI(st), ...kid); };
  const card = (m, title, v, cnt) => h('li', {class: 'sj-c6c sj-kanc', 'data-m': m, 'data-g': String(Math.round(v - T.c)), 'data-st': stOfD(v - T.c)},
    h('p', {class: 'sj-c6n'}, h('b', {text: title})), res('sj-c6v', v - T.c, h('b', {text: moved(v - T.c)})),
    h('p', {class: 'sj-c6k', text: kan100(v, T.c)}), h('p', {class: 'sj-c6k', text: KAN_T.cost + ' ' + won(T.c)}), h('p', {class: 'sj-c6k', text: KAN_T.val + ' ' + won(v)}),
    h('p', {class: 'sj-c6k', text: NF.format(cnt.sold) + '번 팔았어요'}), h('p', {class: 'sj-c6k', text: NF.format(cnt.held) + '번 들고 있어요'}));
  const sold = r => r.nd + r.nc + r.nt + r.nv;
  const rows = K.days.map((d, i) => [d, i]).reverse().map(([d, i]) => { const gi = K.v[i] - K.c[i], dg = i ? gi - (K.v[i - 1] - K.c[i - 1]) : null;
    return h('li', {class: 'sj-c6r sj-kanr', 'data-d': d, 'data-v': String(K.v[i]), 'data-c': String(K.c[i]), 'data-rv': String(K.rv[i]), 'data-ns': String(K.ns[i])},
      h('p', {class: 'sj-c6rd', text: dayT(d)}), h('p', {class: 'sj-c6k', text: kan100(K.v[i], K.c[i])}), res('sj-c6rv', gi, h('b', {text: moved(gi)})),
      dg == null ? null : res('sj-c6dd', dg, h('span', {class: 'sj-kanl', text: KAN_T.that}), h('span', {text: moved(dg)})),
      h('p', {class: 'sj-c6k', text: NF.format(K.ns[i]) + '번 팔았어요'}),
      h('p', {class: 'sj-c6k sj-kanrl'}, h('span', {text: KAN_T.real}), h('span', {text: kan100(K.rv[i], K.c[i])}))); });
  const byRows = [...K.by].reverse().map(([d, n, c, v, rv]) => h('li', {class: 'sj-c6r sj-kanb', 'data-d': d, 'data-n': String(n), 'data-c': String(c), 'data-v': String(v), 'data-rv': String(rv)},
    h('p', {class: 'sj-c6rd', text: dayT(d)}), h('p', {class: 'sj-c6k', text: NF.format(n) + '번 샀어요'}), res('sj-c6rv', v - c, h('b', {text: kan100(v, c)})),
    h('p', {class: 'sj-c6k sj-kanrl'}, h('span', {text: KAN_T.real}), h('span', {text: kan100(rv, c)}))));
  const why = [[KAN_T.whyD, T.nd, 'd'], [KAN_T.whyC, T.nc, 'c'], [KAN_T.whyT, T.nt, 't'], [KAN_T.whyA, T.na, 'a'], [KAN_T.whyV, T.nv, 'v'], [KAN_T.whyH, T.nh, 'h']];
  return [
    h('section', {class: 'sj-sec sj-c6 sj-kan', 'data-n': String(K.days.length), 'aria-label': KAN_T.sum},
      h('h2', {class: 'sj-pfh2', text: KAN_T.sum}),
      h('p', {class: 'sj-c6lead', 'data-say': '', text: kanVs(g, rg)}),
      h('p', {class: 'sj-twd', text: dayT(K.days[0]) + '부터 셌어요'}), h('p', {class: 'sj-twd', text: dayT(K.days[L]) + '까지 셌어요'}),
      h('ol', {class: 'sj-c6cl sj-kancl'}, card('kan', KAN_T.kan, T.v, {sold: sold(T), held: T.nh}), card('real', KAN_T.real, T.rv, {sold: sold(T.r), held: T.r.nh}))),
    h('section', {class: 'sj-sec sj-c6 sj-kand', 'data-n': String(K.days.length), 'aria-label': KAN_T.day},
      h('h2', {class: 'sj-pfh2', text: KAN_T.day}), h('p', {class: 'sj-twd', text: KAN_T.dayLead}), h('ol', {class: 'sj-c6l sj-kanl'}, ...rows)),
    h('section', {class: 'sj-sec sj-c6 sj-kanby', 'data-n': String(K.by.length), 'aria-label': KAN_T.by},
      h('h2', {class: 'sj-pfh2', text: KAN_T.by}), h('p', {class: 'sj-twd', text: KAN_T.byLead}), h('ol', {class: 'sj-c6l sj-kanbl'}, ...byRows)),
    h('section', {class: 'sj-sec sj-c6 sj-kanw', 'aria-label': KAN_T.why},
      h('h2', {class: 'sj-pfh2', text: KAN_T.why}),
      h('ul', {class: 'sj-q4rs sj-kanwl'}, ...why.map(([t, n, k]) => h('li', {class: 'sj-q4r', 'data-f': k, 'data-v': String(n)}, h('span', {class: 'sj-q4rl'}, h('span', {text: t})), h('b', {class: 'sj-q4rv', text: NF.format(n) + '번'}))))),
    h('section', {class: 'sj-sec sj-c6 sj-kanh', 'aria-label': KAN_T.how},
      h('h2', {class: 'sj-pfh2', text: KAN_T.how}), ...KAN_T.steps.map(t => h('p', {class: 'sj-note', text: t})))];
}
export async function vKan(X) {
  const [K0, D, T, {S}] = await Promise.all([Promise.resolve(X.get(DKAN)).catch(() => null), Promise.resolve(X.get(DST)).catch(() => null), load21(X.get), X.base()]), K = kanOk(K0);
  if (!K) return missPage(X, KAN_T.h1, KAN_T.none, true);
  const kids = [pageHead({kick: KAN_T.kick, h1: KAN_T.h1, seal: '칸', say: KAN_T.say}), ...kanSec(K),
    h('p', {class: 'sj-safe sj-sec', text: '지난 기록을 센 것이에요. 앞날을 맞히지 않아요. 사고팔기를 권하지 않아요.'}), recEnd(D ?? {asOf: K.asOf}, T, S)];
  return frame({title: KAN_T.h1, page: 'kan', kids, tab: 4, rec: 9, next: {href: '#/l/c', label: '파는 줄도 볼까?'}, when: D});
}
/** 견줌(주문 1208-0557 · 사장님 2026-12-08(서울) 05:57 「응 상대비교 할수 있도록 챕을 만들어 직관적우로 볼수 있게 해라 잡스라면 애플이라면 어떻개 만들었겠는가 학습하고 최고에 방식을 찾아 만들어라」 · 06:00 「응」)
 *  아래 탭 여섯째 「견줌」(#/l/g · 주문 1208-1303 — 처음엔 기록 탭 맨 끝 갈래) · 자료 su/data/su21-gyeon.json(su_gyeon.mjs gyOf — 칸과 같은 산 셈 · 같은 값으로 1등 법을 11월 13일부터 · now = 칸 지금 법)
 *  애플처럼(사람이 「지금 누가 앞서나」를 한눈에 — 활동 겨루기 · 주식 앱 꺾은선 · 날씨 앱 맨 위 한 문장) — 맨 위 한 문장 → 두 점수 칸(앞선 쪽 표시) → 두 줄 달리기 그림(누르면 그날 값)
 *    → 날마다(눌러서 펼침) → 두 법 → 이렇게 셌어요 · 빨강 = 늘어남 · 파랑 = 줄어듦 · 선 색은 먹(1등 법) · 옅은 먹(지금 법) — 늘고 줆과 섞지 않음 */
export const DGY = '/su/data/su21-gyeon.json';
export const GY_T = Object.freeze({aria: '견줌', kick: '가짜 돈 기록장 · 견줌', h1: '견줌', say: '같은 날 산 것을 두 법으로 팔았다면 누가 더 버는지 나란히 봐요. 사고팔기를 권하지 않아요.',
  none: '견줌 셈이 아직 없어요. 잠시 뒤 다시 열어 주세요.', now: '지금 법', one: '1등 법', ahead: '앞서요', same: '두 법이 같아요.', cost: '산 돈', val: '판 돈과 남은 것',
  race: '날마다 달리기', raceLead: '그날 장이 끝난 값으로 100원이 얼마인지 그렸어요. 그림을 누르면 그날 값이 나와요.', base: '가운데 점선이 100원이에요.',
  day: '날마다', dayOpen: '날마다 보기', dayLead: '새 날이 먼저예요.', rules: '두 법', how: '이렇게 셌어요', gap: '차이',
  nowL: Object.freeze(['꾀가 정한 날 아침 9시에 팔아요.', '산 값보다 12프로 내리면 팔아요.', '오른 뒤 가장 높은 값에서 5프로 내리면 팔아요. 그 회사는 다른 꾀 것까지 모두 팔아요.', '「내릴 것 같다」를 누르면 다음 장날 아침 9시에 팔아요.']),
  oneL: Object.freeze(['1만 원에 샀다면 9,545원 아래부터 조금씩 팔아요. 8,635원이면 다 팔아요. 하루 3프로 출렁이던 회사예요.', '많이 출렁이던 회사는 조금 일찍, 잔잔하던 회사는 조금 늦게 팔기 시작해요.',
    '하루 6프로 넘게 출렁이던 회사는 산 다음 장날 아침 9시에 팔아요.', '오르면 정한 날에도 팔지 않고, 40장날째 장 끝까지 들고 가요.']),
  steps: Object.freeze(['11월 13일부터 꾀가 산 것을 두 법으로 처음부터 다시 셌어요.', '산 날과 산 값은 두 법이 같아요. 파는 것만 달라요.', '값은 칸과 같아요. 9시 값, 한 시간마다 받은 값, 그날 마지막 값을 차례로 봤어요.',
    '1등 법은 산 다음 장날부터 봐요. 들고 있는 것은 그날 마지막 값으로 셌어요.', '출렁임은 산 날까지 60장날 값으로 한 번 셌어요. 그 뒤로 바꾸지 않아요.', '1등 법은 파는 법 서른여섯에서 1등 한 법이에요.',
    '연습 장부도 12월 7일부터 1등 법으로 팔아요.', '검사가 따로 처음부터 다시 세요.'])});
export const gy100 = (v, c) => Math.round(v / c * 1000) / 10;
/** 맨 위 한 문장 — a = 1등 법 100원이 · b = 지금 법 100원이(소수 한 자리) */
export const gyVs = (a, b) => { const d = Math.round((a - b) * 10) / 10; return !d ? GY_T.same : (d > 0 ? GY_T.one : GY_T.now) + '이 100원에 ' + Math.abs(d).toFixed(1).replace(/\.0$/, '') + '원 더 벌었어요.'; };
export const gyOk = G => (G && G.rule === 'r04-v1' && Array.isArray(G.days) && G.days.length && ['c', 'v', 'now', 'ns'].every(k => Array.isArray(G[k]) && G[k].length === G.days.length) && G.tot && fin(G.tot.c) ? G : null);
const GYW = 340, GYH = 190, GYP = 14;
function gyRace(G) {
  const n = G.days.length, A = G.v.map((v, i) => v / G.c[i] * 100), B = G.now.map((v, i) => v / G.c[i] * 100), f = v => Math.round(v * 10) / 10;
  const lo0 = Math.min(100, ...A, ...B), hi0 = Math.max(100, ...A, ...B), pad = Math.max(0.6, (hi0 - lo0) * 0.12), lo = lo0 - pad, hi = hi0 + pad;
  const x = i => (n < 2 ? GYW / 2 : GYP + (GYW - 2 * GYP) * i / (n - 1)), y = v => GYH - GYP - (GYH - 2 * GYP) * (v - lo) / (hi - lo);
  const g = s('svg', {class: 'sj-gyc', viewBox: `0 0 ${GYW} ${GYH}`, 'aria-hidden': 'true', focusable: 'false'});
  g.append(s('path', {class: 'sj-gy0', d: `M${GYP} ${f(y(100))}H${GYW - GYP}`}));
  const line = (P, cls) => (n > 1 ? s('polyline', {class: cls, points: P.map((v, i) => f(x(i)) + ',' + f(y(v))).join(' ')}) : null);
  for (const el of [line(B, 'sj-gyln0'), line(A, 'sj-gyln1')]) if (el) g.append(el);
  g.append(s('circle', {class: 'sj-gye0', cx: f(x(n - 1)), cy: f(y(B[n - 1])), r: 4.5}), s('circle', {class: 'sj-gye1', cx: f(x(n - 1)), cy: f(y(A[n - 1])), r: 5.5}));
  const mk = s('g', {class: 'sj-gymk', 'aria-hidden': 'true'}); g.append(mk);
  const read = h('p', {class: 'sj-gyread', 'aria-live': 'polite'});
  const show = i => { mk.replaceChildren(s('path', {class: 'sj-gymkl', d: `M${f(x(i))} ${GYP - 4}V${GYH - GYP}`}), s('circle', {class: 'sj-gymk0', cx: f(x(i)), cy: f(y(B[i])), r: 6}), s('circle', {class: 'sj-gymk1', cx: f(x(i)), cy: f(y(A[i])), r: 7}));
    read.textContent = mday(G.days[i]) + '(' + glWk(G.days[i]) + ') · ' + GY_T.one + ' 100원이 ' + f(A[i]) + '원 · ' + GY_T.now + ' ' + f(B[i]) + '원';
    read.setAttribute('data-d', G.days[i]); read.setAttribute('data-a', String(f(A[i]))); read.setAttribute('data-b', String(f(B[i]))); g.setAttribute('data-i', String(i)); };
  const pick = ev => { const r = g.getBoundingClientRect(); if (!r.width) return; const vx = (ev.clientX - r.left) / r.width * GYW; let best = 0, bd = Infinity; for (let i = 0; i < n; i++) { const dd = Math.abs(x(i) - vx); if (dd < bd) { bd = dd; best = i; } } show(best); };
  g.addEventListener('pointerdown', e => { pick(e); try { g.setPointerCapture(e.pointerId); } catch { /* 못 잡으면 누른 것만 */ } });
  g.addEventListener('pointermove', e => { if (e.buttons) pick(e); });
  show(n - 1);
  const key = (m, name, v) => h('li', {class: 'sj-gyk', 'data-m': m}, h('span', {class: 'sj-gyks', 'aria-hidden': 'true'}), h('span', {text: name}), h('b', {text: f(v) + '원'}));
  return [h('ul', {class: 'sj-gykl', 'aria-label': GY_T.race}, key('one', GY_T.one, A[n - 1]), key('now', GY_T.now, B[n - 1])),
    h('div', {class: 'sj-gycw', role: 'img', 'aria-label': GY_T.race + ' — ' + mday(G.days[0]) + '부터 ' + mday(G.days[n - 1]) + '까지 · ' + GY_T.one + ' 100원이 ' + f(A[n - 1]) + '원 · ' + GY_T.now + ' ' + f(B[n - 1]) + '원'}, g),
    h('p', {class: 'sj-gyax'}, h('span', {text: mday(G.days[0])}), h('span', {text: mday(G.days[n - 1])})), read];
}
function gySec(G) {
  const L = G.days.length - 1, T = G.tot, a = gy100(T.v, T.c), b = gy100(T.now, T.c), lead = Math.round((a - b) * 10) / 10, dayT = d => mday(d) + '(' + glWk(d) + ')';
  const res = (cls, v, ...kid) => { const st = stOfD(v); return h('p', {class: 'sj-res ' + cls, 'data-st': st}, shapeI(st), ...kid); };
  const card = (m, title, v, on) => h('li', {class: 'sj-c6c sj-gyc6' + (on ? ' sj-gyon' : ''), 'data-m': m, 'data-v': String(Math.round(v)), 'data-st': stOfD(v - T.c)},
    h('p', {class: 'sj-c6n'}, h('b', {text: title}), on ? h('span', {class: 'sj-gyah', text: GY_T.ahead}) : null),
    res('sj-c6v sj-gy100', v - T.c, h('b', {text: kan100(v, T.c)}))); // 한 칸에 숫자 하나(「100원이 ○원」 — 잡스 판 28)
  const rows = G.days.map((d, i) => [d, i]).reverse().map(([d, i]) => { const ai = gy100(G.v[i], G.c[i]), bi = gy100(G.now[i], G.c[i]), gi = Math.round((ai - bi) * 10) / 10;
    return h('li', {class: 'sj-c6r sj-gyr', 'data-d': d, 'data-a': String(ai), 'data-b': String(bi), 'data-c': String(G.c[i])},
      h('p', {class: 'sj-c6rd', text: dayT(d)}), h('p', {class: 'sj-c6k sj-kanrl'}, h('span', {text: GY_T.one}), h('span', {text: '100원이 ' + ai + '원'})),
      h('p', {class: 'sj-c6k sj-kanrl'}, h('span', {text: GY_T.now}), h('span', {text: '100원이 ' + bi + '원'})),
      res('sj-c6rv', gi, h('span', {class: 'sj-kanl', text: GY_T.gap}), h('b', {text: !gi ? '같아요' : GY_T.one + ' ' + (gi > 0 ? '+' : '−') + Math.abs(gi).toFixed(1).replace(/\.0$/, '') + '원'}))); });
  const rule = (m, title, L2) => h('li', {class: 'sj-c6c sj-gyrl', 'data-m': m}, h('p', {class: 'sj-c6n'}, h('b', {text: title})), ...L2.map(t => h('p', {class: 'sj-c6k', text: t})));
  return [
    h('section', {class: 'sj-sec sj-c6 sj-gy', 'data-n': String(G.days.length), 'aria-label': GY_T.h1},
      h('p', {class: 'sj-gylead', 'data-say': '', text: gyVs(a, b)}),
      h('p', {class: 'sj-twd', text: dayT(G.days[0]) + '부터 ' + dayT(G.days[L]) + '까지 셌어요'}),
      h('ol', {class: 'sj-c6cl sj-gycl'}, card('one', GY_T.one, T.v, lead > 0), card('now', GY_T.now, T.now, lead < 0)),
      h('p', {class: 'sj-twd', text: '꾀가 산 ' + NF.format(T.n) + '번을 두 법으로 셌어요.'})),
    h('section', {class: 'sj-sec sj-c6 sj-gyrace', 'aria-label': GY_T.race},
      h('h2', {class: 'sj-pfh2', text: GY_T.race}), h('p', {class: 'sj-twd', text: GY_T.raceLead}), ...gyRace(G), h('p', {class: 'sj-note', text: GY_T.base})),
    h('section', {class: 'sj-sec sj-c6 sj-gyd', 'data-n': String(G.days.length), 'aria-label': GY_T.day},
      h('details', {class: 'sj-gydd'}, h('summary', {class: 'sj-gysum', text: GY_T.dayOpen}), h('p', {class: 'sj-twd', text: GY_T.dayLead}), h('ol', {class: 'sj-c6l sj-gyl'}, ...rows))),
    h('section', {class: 'sj-sec sj-c6 sj-gyrs', 'aria-label': GY_T.rules},
      h('h2', {class: 'sj-pfh2', text: GY_T.rules}), h('ol', {class: 'sj-c6cl sj-gycl'}, rule('one', GY_T.one + ' · ' + (G.name ?? ''), GY_T.oneL), rule('now', GY_T.now, GY_T.nowL))),
    h('section', {class: 'sj-sec sj-c6 sj-gyh', 'aria-label': GY_T.how},
      h('details', {class: 'sj-gydd'}, h('summary', {class: 'sj-gysum', text: GY_T.how}), ...GY_T.steps.map(t => h('p', {class: 'sj-note', text: t}))))];
}
export async function vGyeon(X) {
  const [G0, D, T, {S}] = await Promise.all([Promise.resolve(X.get(DGY)).catch(() => null), Promise.resolve(X.get(DST)).catch(() => null), load21(X.get), X.base()]), G = gyOk(G0);
  if (!G) return missPage(X, GY_T.h1, GY_T.none, true);
  const kids = [pageHead({kick: GY_T.kick, h1: GY_T.h1, seal: '겨', say: GY_T.say}), ...gySec(G),
    h('p', {class: 'sj-safe sj-sec', text: '지난 기록을 센 것이에요. 앞날을 맞히지 않아요. 사고팔기를 권하지 않아요.'}), recEnd(D ?? {asOf: G.asOf}, T, S)];
  return frame({title: GY_T.h1, page: 'gyeon', kids, tab: 6, next: {href: '#/l/k', label: '칸도 볼까?'}, when: D}); // 아래 탭 여섯째 「견줌」(주문 1208-1303 — 기록 갈래 줄 없음)
}
/** 꾸준(주문 1209-0841 · 사장님 2026-12-09(서울) 08:41 「이자료를 지금 6개 탭이밚아 7번째 택을 만들어서 직관적이면서도 상세한 도식화로 … 어린이도 쉽게 판별하고 아이큐 90도 딱보면 알수 있게 …」 · 08:44 「응」)
 *  아래 탭 일곱째 「꾸준」(#/l/j) · 자료 su/data/su21-steady.json(su_steady.mjs steadyAll — 꾀 서른여섯이 고른 회사를 고른 날 장 끝 값에 샀다고 보고 팔지 않고 들고 있었다면 그린 꺾은선
 *    · 꾸준함 = 날마다 오른 크기 평균 ÷ 출렁임 · 큰 차례 · prev = 전 장날 자리) · 앞선 물음 1209-0823 · 1209-0834(사장님 「매도 와 상관없이 가장 안정적인 상승 그래프를 그린 것이 어떤 꾀 였냐」)
 *  참모 서른여섯(11단계) · 샘플 셋(줄과 꺾은선 · 막대 순위표 · 두 선과 계단)에서 모은 좋은 점 — 맨 위 큰 답과 「지난 기록」 띠(접지 않음) → 1위 · 36위 두 선 견주기(같은 눈금)
 *    → 한 줄 뜻 → 서른여섯 줄(차례 동그라미 · 이름 · 꾸준함 막대(오른 꾀만) · ▲ ▼ 100원이 · 같은 눈금 작은 꺾은선) · 누르면 그 자리에서 펼침(큰 꺾은선 · 떨어진 폭 · 오른 날 · 고른 회사 · 전 장날 자리 · 고르는 회사)
 *    → 이렇게 셌어요 · 빨강 = 100원보다 오른 꾀 · 파랑 = 내린 꾀(색만 말고 ▲ ▼ 글자도) · 메달 · 왕관 · 별점 없음(지난 모양 차례일 뿐) */
export const DSJ = '/su/data/su21-steady.json';
export const KJ_T = Object.freeze({kick: '가짜 돈 기록장 · 꾸준', h1: '꾸준', say: '팔지 않고 들고 있었다면 어느 꾀가 덜 흔들리며 올랐는지 차례로 봐요. 사고팔기를 권하지 않아요.',
  none: '꾸준 셈이 아직 없어요. 잠시 뒤 다시 열어 주세요.', top: '가장 꾸준히 오른 꾀', notMoney: '번 돈 순서가 아니라 덜 흔들린 순서예요.', past: '지난 기록이에요. 앞날을 맞히지 않아요.',
  mean: '꾸준은 덜 흔들리며 오른 정도예요. 선이 곧게 오를수록 위예요.', vs: '이렇게 달라요', up: '덜 흔들리며 올랐어요', dn: '흔들리며 내렸어요', low: '가장 덜 꾸준했어요',
  rose: '오른 꾀', fell: '내린 꾀', list: '서른여섯 차례', tap: '줄을 누르면 자세히 나와요.', cut: '여기서부터는 내린 꾀예요', base: '점선이 100원이에요. 모든 꺾은선이 같은 눈금이에요.',
  how: '이렇게 셌어요', few: '고른 회사가 적어 차례가 쉽게 바뀌어요.', pick: '고르는 회사', upW: '오름', dnW: '내림', hi: '맨 위', lo: '맨 아래', // 「1위」는 쓰지 않을 말(site/next/words.js) — 맨 위 · 맨 아래 · ○번째
  steps: Object.freeze(['11월 13일부터 꾀마다 날마다 고른 회사를 모두 셌어요.', '고른 날 장 끝 값에 샀다고 보고, 팔지 않고 들고 있었다고 셌어요.', '회사마다 같은 돈을 넣었어요. 같은 회사를 또 고르면 따로 셌어요.',
    '날마다 오른 크기의 평균을 출렁인 크기로 나눠 꾸준함을 셌어요.', '꾸준함이 큰 차례예요. 같으면 100원이 더 큰 쪽이 위예요.', '빨강은 100원보다 오른 꾀, 파랑은 내린 꾀예요.', '그날 장 끝 값이 들어오면 새로 세어요.', '검사가 따로 처음부터 다시 세요.'])});
export const kjOk = G => (G && G.rule === 'steady-v1' && Array.isArray(G.days) && G.days.length >= 2 && Array.isArray(G.rows) && G.rows.length === 36
  && G.rows.every((r, i) => r && r.rank === i + 1 && Array.isArray(r.I) && r.I.length === G.days.length && r.I.every(fin) && fin(r.end) && fin(r.sh) && fin(r.mdd)) ? G : null);
const kjSt = r => (r.end > 100 ? 'up' : r.end < 100 ? 'dn' : 'eq'), kjF = v => (Math.round(v * 10) / 10).toFixed(1), kjP = v => (Math.round(v * 1000) / 10).toFixed(1);
/** 같은 눈금 — 서른여섯 꺾은선 모두와 100원 */
export function kjScale(G) { const all = G.rows.flatMap(r => r.I), lo0 = Math.min(100, ...all), hi0 = Math.max(100, ...all), pad = Math.max(0.5, (hi0 - lo0) * 0.06); return {lo: lo0 - pad, hi: hi0 + pad}; }
function kjPts(I, w, hh, p, sc) { const n = I.length, x = i => (n < 2 ? w / 2 : p + (w - 2 * p) * i / (n - 1)), y = v => hh - p - (hh - 2 * p) * (v - sc.lo) / (sc.hi - sc.lo), f = v => Math.round(v * 10) / 10; return {x, y, pts: I.map((v, i) => f(x(i)) + ',' + f(y(v))).join(' ')}; }
function kjSpark(r, sc, w = 96, hh = 40) {
  const {y, pts} = kjPts(r.I, w, hh, 3, sc), g = s('svg', {class: 'sj-kjsp', viewBox: `0 0 ${w} ${hh}`, 'aria-hidden': 'true', focusable: 'false'});
  g.append(s('path', {class: 'sj-kj0', d: `M3 ${Math.round(y(100) * 10) / 10}H${w - 3}`}), s('polyline', {class: 'sj-kjln', 'data-st': kjSt(r), points: pts}));
  return g;
}
function kjHero(G, sc) {
  const a = G.rows[0], b = G.rows[G.rows.length - 1], W2 = 340, H2 = 200, P2 = 14, f = v => Math.round(v * 10) / 10;
  const A = kjPts(a.I, W2 - 52, H2, P2, sc), B2 = kjPts(b.I, W2 - 52, H2, P2, sc);
  const g = s('svg', {class: 'sj-kjhero', viewBox: `0 0 ${W2} ${H2}`, 'aria-hidden': 'true', focusable: 'false'});
  g.append(s('path', {class: 'sj-kj0', d: `M${P2} ${f(A.y(100))}H${W2 - 52 - P2}`}),
    s('polyline', {class: 'sj-kjln sj-kjdraw', 'data-st': kjSt(b), points: B2.pts, pathLength: 1}), s('polyline', {class: 'sj-kjln sj-kjdraw sj-kjtop', 'data-st': kjSt(a), points: A.pts, pathLength: 1}),
    s('text', {class: 'sj-kjv', 'data-st': kjSt(a), x: W2 - 48, y: f(A.y(a.I[a.I.length - 1]) + 6), text: kjF(a.end)}), s('text', {class: 'sj-kjv', 'data-st': kjSt(b), x: W2 - 48, y: f(B2.y(b.I[b.I.length - 1]) + 6), text: kjF(b.end)}));
  const key = (r, at, say) => h('li', {class: 'sj-kjkey', 'data-st': kjSt(r), 'data-rank': String(r.rank)}, h('span', {class: 'sj-kjud', 'aria-hidden': 'true', text: kjSt(r) === 'dn' ? '▼' : kjSt(r) === 'up' ? '▲' : ''}),
    h('b', {text: at}), h('span', {class: 'sj-kjkn', text: r.name}), h('span', {class: 'sj-kjks', text: say}));
  return h('figure', {class: 'sj-kjfig'}, h('figcaption', {class: 'sj-pfh2', text: KJ_T.vs}),
    h('div', {class: 'sj-kjhw', role: 'img', 'aria-label': [KJ_T.vs, KJ_T.hi, a.name, '100원이 ' + kjF(a.end) + '원', KJ_T.lo, b.name, '100원이 ' + kjF(b.end) + '원'].join(' · ')}, g),
    h('ul', {class: 'sj-kjkeys'}, key(a, KJ_T.hi, KJ_T.up), key(b, KJ_T.lo, kjSt(b) === 'dn' ? KJ_T.dn : KJ_T.low)), h('p', {class: 'sj-note', text: KJ_T.base}));
}
function kjBar(r, mx) { // 꾸준함 막대 — 오른 꾀만(내린 꾀는 막대 대신 ▼ 내림) · 가장 꾸준한 꾀 = 가득
  const g = s('svg', {class: 'sj-kjbar', viewBox: '0 0 100 10', preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false'});
  g.append(s('rect', {class: 'sj-kjbar0', x: 0, y: 0, width: 100, height: 10, rx: 5}), s('rect', {class: 'sj-kjbar1', x: 0, y: 0, width: Math.max(3, Math.round(Math.max(0, r.sh) / mx * 1000) / 10), height: 10, rx: 5}));
  return g;
}
function kjRow(r, sc, mx, G, nm, say) {
  const st = kjSt(r), name = nm[r.id] ?? r.name ?? r.id, big = (() => { const {y, pts} = kjPts(r.I, 340, 150, 12, sc); const g = s('svg', {class: 'sj-kjbig', viewBox: '0 0 340 150', 'aria-hidden': 'true', focusable: 'false'});
    g.append(s('path', {class: 'sj-kj0', d: `M12 ${Math.round(y(100) * 10) / 10}H328`}), s('polyline', {class: 'sj-kjln', 'data-st': st, points: pts})); return g; })();
  const prev = Number.isInteger(r.prev) ? (r.prev === r.rank ? '전 장날에도 ' : '전 장날에는 ') + r.prev + '번째였어요.' : null; // 그 전 장날까지 같은 셈의 차례(월요일이면 금요일)
  return h('li', {class: 'sj-kjli'}, h('details', {class: 'sj-kjr', name: 'sj-kj', 'data-id': r.id, 'data-rank': String(r.rank), 'data-st': st, 'data-end': kjF(r.end), 'data-sh': String(r.sh), 'data-mdd': kjP(r.mdd), 'data-up': String(r.up), 'data-n': String(r.n)},
    h('summary', {class: 'sj-kjs', 'aria-label': [name, r.rank + '번째', '100원이 ' + kjF(r.end) + '원'].join(' · ')}, // 이름 먼저(「○번째 · …」는 아래 탭 이름표 꼴이라 영어판이 Tab ○ 으로 읽음)
      h('span', {class: 'sj-kjk', 'data-st': st, text: String(r.rank)}),
      h('span', {class: 'sj-kjn'}, h('b', {class: 'sj-kjnm', text: name}),
        h('span', {class: 'sj-kjm'}, st === 'dn' ? null : kjBar(r, mx), h('span', {class: 'sj-kjud', 'data-st': st, text: (st === 'dn' ? '▼ ' : st === 'up' ? '▲ ' : '') + kjF(r.end) + '원'}))),
      kjSpark(r, sc)),
    h('div', {class: 'sj-kjd'}, h('div', {class: 'sj-kjbw', role: 'img', 'aria-label': [name, mday(G.days[0]) + '부터 ' + mday(G.days[G.days.length - 1]) + '까지', '100원이 ' + kjF(r.end) + '원'].join(' · ')}, big),
      h('p', {class: 'sj-gyax'}, h('span', {text: mday(G.days[0])}), h('span', {text: mday(G.days[G.days.length - 1])})),
      h('ul', {class: 'sj-kjfacts'}, h('li', {'data-k': 'end', text: '100원이 ' + kjF(r.end) + '원'}), h('li', {'data-k': 'mdd', text: '가장 크게 떨어진 폭은 ' + kjP(r.mdd) + '프로예요.'}),
        h('li', {'data-k': 'up', text: r.nd + '번 가운데 ' + r.up + '번 올랐어요.'}), h('li', {'data-k': 'n', text: '고른 회사는 ' + NF.format(r.n) + '곳이에요.'}), prev ? h('li', {'data-k': 'prev', text: prev}) : null),
      say[r.id] ? h('p', {class: 'sj-twd'}, h('b', {text: KJ_T.pick}), ' ', h('span', {text: say[r.id]})) : null,
      r.n < 60 ? h('p', {class: 'sj-note', text: KJ_T.few}) : null)));
}
export function kjSec(G, nm = {}, say = {}) {
  const sc = kjScale(G), mx = Math.max(1e-9, ...G.rows.map(r => r.sh)), a = G.rows[0], L = G.days.length - 1, dayT = d => mday(d) + '(' + glWk(d) + ')';
  const items = []; let cut = false;
  for (const r of G.rows) { if (!cut && kjSt(r) === 'dn') { cut = true; items.push(h('li', {class: 'sj-kjcut', 'aria-hidden': 'true'}, h('span', {class: 'sj-kjud', 'data-st': 'dn', text: '▼'}), h('span', {text: KJ_T.cut}))); } items.push(kjRow(r, sc, mx, G, nm, say)); }
  return [
    h('section', {class: 'sj-sec sj-kj', 'aria-label': KJ_T.top},
      h('p', {class: 'sj-kjlk', text: KJ_T.top}), h('p', {class: 'sj-kjln1', 'data-say': '', 'data-id': a.id, text: nm[a.id] ?? a.name ?? a.id}),
      h('div', {class: 'sj-kjband'}, h('p', {text: KJ_T.notMoney}), h('p', {text: KJ_T.past})),
      h('p', {class: 'sj-twd', text: dayT(G.days[0]) + '부터 ' + dayT(G.days[L]) + '까지 셌어요'}),
      h('p', {class: 'sj-kjcnt'}, h('span', {class: 'sj-kjud', 'data-st': 'up', text: '▲'}), h('span', {text: KJ_T.rose}), h('b', {text: String(G.up)}), h('span', {class: 'sj-kjud', 'data-st': 'dn', text: '▼'}), h('span', {text: KJ_T.fell}), h('b', {text: String(G.down)}))),
    h('section', {class: 'sj-sec sj-kj sj-kjvs', 'aria-label': KJ_T.vs}, kjHero({...G, rows: G.rows.map(r => ({...r, name: nm[r.id] ?? r.name ?? r.id}))}, sc), h('p', {class: 'sj-kjmean', text: KJ_T.mean})),
    h('section', {class: 'sj-sec sj-kj sj-kjlist', 'aria-label': KJ_T.list, 'data-n': String(G.rows.length)},
      h('h2', {class: 'sj-pfh2', text: KJ_T.list}), h('p', {class: 'sj-twd', text: KJ_T.tap}), h('ol', {class: 'sj-kjl'}, ...items)),
    h('section', {class: 'sj-sec sj-kj sj-kjhow', 'aria-label': KJ_T.how},
      h('details', {class: 'sj-gydd'}, h('summary', {class: 'sj-gysum', text: KJ_T.how}), ...KJ_T.steps.map(t => h('p', {class: 'sj-note', text: t}))))];
}
/** 꾀 일곱 새 장부(주문 1211-0150 · 사장님 2026-12-11(서울) 01:41 · 01:50 「총 2570개 종목중에 이 7가지에 꾀에 가까운 365개에 종목을 우선적으로 발굴해 단 만원 이하에 종목은 제외 …」 · 01:55 「응」
 *  — docs/design/pick7-2026-12-11/order-0150.txt) · 꾸준 탭 맨 위 칸 · 자료 su/data/su-pick7.json(scripts/atlas11/next/su_pick7.mjs p7Ledger)
 *  한눈에 판(주문 1212-0402 · 사장님 2026-12-12(서울) 04:02 「너가 한작업이 회면에 직관적으로 보이지가 않아 헷갈려 정말 직선적으로 보이게 만들어」 · 05:04 「응 2시간 이내에 작업해」)
 *  큰 한 줄(한 일 — 「12월 11일(금) 21곳을 샀어요.」) → 다섯 장날 곧은 선 → 산 돈 · 지금 값 · 번 돈 → 꾀마다 산 회사(누르지 않아도 꾀마다 회사 셋 · 회사마다 번 돈 · 산 값 → 지금)
 *  → 꾀마다 작은 접이(날마다 · 고른 11곳 가운데 남은 3곳) → 어떻게 골랐나요(2,557곳 → 1만 원 넘는 곳 → 365곳 → 11 → 3)
 *  빨강 = 늘어남 · 파랑 = 줄어듦(▲ ▼ 글자도) · 회사 이름은 남의 이름(data-proper) · 가짜 돈 · 사고팔기를 권하지 않음 · 결측은 「아직」(0 으로 채우지 않음) */
export const DP7 = '/su/data/su-pick7.json';
export const P7_T = Object.freeze({h: '꾀 일곱 새 장부', none: '아직 산 것이 없어요.', allDone: '다섯 장날 모두 샀어요. 팔지 않고 들고 있어요.', cost: '산 돈', value: '지금 값', gain: '번 돈',
  daily: '날마다', notYet: '아직 안 샀어요', wait3: '오후 3시 바로 전 값에 사요.', kept: '남음', how: '어떻게 골랐나요', mc: '100만 번 흉내', el: '소거법 100만 번',
  track: '다섯 장날', lotsH: '꾀마다 산 회사', kinds7: '꾀 일곱', more1: '고른 11곳 보기', more2: '날마다 · 고른 11곳 보기',
  st: Object.freeze({done: '다 샀어요', picked: '골랐어요', wait: '기다려요'}),
  e11: Object.freeze(['11곳은 여러 각도로 100만 번 흉내 내서 골랐어요.', '소거법 100만 번으로 하나씩 빼서 3곳만 남겼어요.']),
  f: Object.freeze(['코스피와 코스닥 모든 회사예요.', '값이 1만 원 이하인 곳과 기록이 1년이 안 되는 곳을 빼요.', '꾀 일곱에 가장 가까운 곳을 추려요.', '꾀마다 11곳을 골라요. 여러 각도로 흉내 내 봐요.', '꾀마다 3곳만 남겨요. 하나씩 빼요.']),
  f2: '1만 원 넘는 곳',
  notes: Object.freeze(['오후 2시 값으로 고르고, 오후 3시 바로 전 값에 사요.', '하루 돈을 산 곳마다 같은 돈으로 나눠요.', '산 회사는 팔지 않고 들고 있어요.', '고르는 셈은 장날마다 한 번만 해요.', '옛날 사는 법은 멈춘 그대로예요.']),
  // 둘째 판(주문 1214-1655 · 사장님 2026-12-14(서울) 16:55 · 17:00 「응 맞아」 — 12월 15일부터 · 매주 평일 장날마다 이어 감)
  v2: Object.freeze({track: '이번 주 장날', off: '쉬는 날', mc: '회사마다 500만 번 흉내', lens: '서른여섯 가지 따지기', el: '소거법 100만 번', more1: '후보 보기', more2: '날마다 · 후보 보기',
    e: Object.freeze(['후보는 꾀마다 40곳까지예요. 오를 가능성이 큰 365곳에서 그 꾀에 가까운 차례로 골라요.', '서른여섯 가지로 따져서, 소거법 100만 번으로 하나씩 빼고 3곳만 남겼어요.']),
    f: Object.freeze(['코스피와 코스닥 모든 회사예요.', '오후 2시 값이 없거나 1만 원 이하인 곳, 기록이 1년이 안 되는 곳을 빼요.', '회사마다 500만 번 흉내 내고 서른여섯 가지로 따져서, 오를 가능성이 큰 곳을 추려요.', '꾀마다 가까운 곳을 40곳까지 골라요.', '꾀마다 3곳만 남겨요. 하나씩 빼요.']),
    notes: Object.freeze(['오후 2시 값으로 고르고, 오후 3시 바로 전 값에 사요.', '하루 돈을 산 곳마다 같은 돈으로 나눠요.', '산 회사는 팔지 않고 들고 있어요.', '평일 장날마다 매주 이어서 골라요.', '12월 14일까지는 꾀 일곱에 가까운 365곳에서 꾀마다 11곳을 골랐어요.'])})});
const P7_V2 = 'pick7-v2', p7v2 = P => P?.rule === P7_V2;
/** 맨 위 한 줄 — 첫 판은 다섯 장날 6억 원 · 둘째 판은 장날마다 하루 돈 */
export const p7Lead = P => (P.weekly ? '장날마다 가짜 돈 ' + won(P.perDay) + '으로 꾀마다 3곳을 사요.' : '가짜 돈 ' + won(P.money) + '을 다섯 장날에 나눠 사요.');
const P7DAY = /^\d{4}-\d{2}-\d{2}$/;
/** 자료 꼴 — 아직 고른 날이 없으면 none(기다리는 모습) · 틀리면 null(칸을 그리지 않음) */
export const p7Ok = P => {
  if (!P || P.schema !== 'su-pick7-1' || !['pick7-v1', P7_V2].includes(P.rule) || !Array.isArray(P.week) || P.week.length !== 5 || !P.week.every(d => P7DAY.test(d)) || !Array.isArray(P.kinds) || P.kinds.length !== 7 || !P.kinds.every(k => NM36[k]) || !(fin(P.money) || P.weekly === true) || !fin(P.perDay)) return null;
  if (P.none) return P;
  const okLot = x => x && P.kinds.includes(x.k) && /^\d{6}$/.test(x.c ?? '') && typeof x.name === 'string' && P7DAY.test(x.d ?? '') && (x.done ? fin(x.px) && x.px > 0 && Number.isInteger(x.q) && x.q > 0 && fin(x.cost) && fin(x.now) && fin(x.value) && fin(x.gain) : x.q === 0 && x.cost === 0);
  const okSum = v => v && Number.isInteger(v.n) && fin(v.cost) && fin(v.value) && fin(v.gain) && (v.pro === null || fin(v.pro));
  return Array.isArray(P.sealed) && P.sealed.every(d => P7DAY.test(d)) && Array.isArray(P.days) && Array.isArray(P.lots) && P.lots.every(okLot) && okSum(P.total)
    && P.kinds.every(k => okSum(P.byKind?.[k]) && Array.isArray(P.byKind[k].line) && P.byKind[k].line.every(r => Array.isArray(r) && typeof r[0] === 'string' && fin(r[1]) && fin(r[2]) && (r[3] === null || fin(r[3])))) ? P : null;
};
const p7St = v => (Math.round(v) > 0 ? 'up' : Math.round(v) < 0 ? 'dn' : 'eq'), p7Ar = st => (st === 'up' ? '▲ ' : st === 'dn' ? '▼ ' : '');
const p7Pro = v => (Math.round(Math.abs(v) * 10) / 10).toFixed(1) + '프로';
const p7Dw = d => mday(d) + '(' + glWk(d) + ')';
/** 「오후 3시 1분」 · 「오전 10시」 */
const p7Hm = hm => { const hh = +hm.slice(0, 2), mm = +hm.slice(3, 5); return (hh < 12 ? '오전 ' : '오후 ') + (hh % 12 || 12) + '시' + (mm ? ' ' + mm + '분' : ''); };
/** 번 돈 한 줄 — 「▲ 74만원 · 0.6프로」 */
export const p7Gain = (g, pro) => { const st = p7St(g); return p7Ar(st) + won(Math.abs(g)) + (fin(pro) ? ' · ' + p7Pro(pro) : ''); };
/** 맨 위 큰 한 줄 — 한 일(산 것) · 아직 고르기 전이면 첫 고를 때 · 골랐고 3시를 기다리면 그 일 */
export function p7Big(P) {
  if (P.none || !P.sealed.length) return p7Dw(P.next ?? P.week[0]) + ' 오후 2시 값으로 처음 골라요.';
  const wait = P.days.find(x => x.bought < x.n);
  if (wait) return p7Dw(wait.d) + ' 고른 ' + NF.format(wait.n) + '곳을 오후 3시 바로 전 값에 사요.';
  if (!P.next) return P7_T.allDone;
  const last = P.days[P.days.length - 1]; // 가장 늦게 산 장날(앞 장날은 곧은 선의 칠한 점)
  return p7Dw(last.d) + ' ' + NF.format(last.bought) + '곳을 샀어요.';
}
/** 큰 한 줄 아래 — 다 산 뒤 다음 고를 때 */
export const p7Next = P => (!P.none && P.sealed.length && P.next && !P.days.find(x => x.bought < x.n) ? '다음은 ' + p7Dw(P.next) + ' 오후 2시에 골라요.' : null);
/** 지금 값 때 — 「지금 값은 12월 11일 장 끝 값이에요.」 · 「… 오후 3시 1분 값이에요.」 */
export const p7At = at => { const m = /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2})$/.exec(String(at ?? '')); return m ? '지금 값은 ' + mday(m[1]) + ' ' + (m[2] === '15:30' ? '장 끝 값' : p7Hm(m[2]) + ' 값') + '이에요.' : null; };
/** 다섯 장날 차례 — [{d, st}] · done = 그날 고른 곳을 다 샀음 · picked = 골랐고 아직 3시 바로 전 값을 기다림 · wait = 아직 안 고름 */
export const p7Days = P => P.week.map(d => { const x = (P.days ?? []).find(y => y.d === d); return {d, st: x ? (x.bought >= x.n ? 'done' : 'picked') : (P.off ?? []).includes(d) ? 'off' : 'wait'}; });
function p7Funnel(P) {
  // 첫 줄 = 그날 고르기가 실제로 센 모든 회사(funnel.universe.all) — 없을 때만 화면 자료 all(주문 1214-1655 · 12-15 스스로 확인: 숫자만 된 번호만 세어 2,529 로 적고 실제 2,557 에서 골랐음 · 틀림 장부 330)
  const F = P.funnel, all = fin(F?.universe?.all) ? F.universe.all : fin(P.all) ? P.all : null;
  const v2 = p7v2(F ?? P), V = P7_T.v2, n11 = F ? P.kinds.reduce((a, k) => a + (F.cands?.[k]?.length ?? 0), 0) : v2 ? 280 : 77, n3 = F ? P.kinds.reduce((a, k) => a + (F.three?.[k]?.length ?? 0), 0) : 21;
  const rows = v2 ? [[all, V.f[0], []], [F ? F.universe?.in : null, V.f[1], []], [F ? F.pool : P.pool, V.f[2], [V.mc, V.lens, V.el]], [n11, V.f[3], []], [n3, V.f[4], [V.lens, V.el]]]
    : [[all, P7_T.f[0], []], [F ? F.universe?.in : null, P7_T.f[1], []], [F ? F.pool : P.pool, P7_T.f[2], [P7_T.mc, P7_T.el]], [n11, P7_T.f[3], [P7_T.mc]], [n3, P7_T.f[4], [P7_T.el]]];
  const top = Math.log10(Math.max(10, all ?? 2557));
  return h('ol', {class: 'sj-p7f'}, ...rows.map(([n, say, tags], i) => {
    const w = fin(n) && n > 0 ? Math.max(4, Math.round(Math.log10(Math.max(1, n)) / top * 1000) / 10) : 100;
    const bar = s('svg', {class: 'sj-p7fbar', viewBox: '0 0 100 8', preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false'});
    bar.append(s('rect', {class: 'sj-p7fb0', x: 0, y: 0, width: 100, height: 8, rx: 4}), s('rect', {class: 'sj-p7fb1', x: 0, y: 0, width: w, height: 8, rx: 4}));
    return h('li', {class: 'sj-p7fi', 'data-n': fin(n) ? String(n) : ''}, h('b', {class: 'sj-p7fn', text: fin(n) ? NF.format(n) + '곳' : P7_T.f2}), bar, h('p', {class: 'sj-p7ft', text: say}),
      tags.length ? h('p', {class: 'sj-p7tags'}, ...tags.map(t => h('span', {class: 'sj-p7tag', text: t}))) : null);
  }));
}
/** 산 회사 한 줄 — 이름 · 번 돈(빨강 늘어남 · 파랑 줄어듦) / 산 값 → 지금(아직 안 샀으면 3시 바로 전 값에 사요) */
function p7Lot(x) {
  const gst = x.done ? p7St(x.gain) : 'none';
  return h('li', {class: 'sj-p7lot', 'data-c': x.c, 'data-d': x.d, 'data-done': x.done ? '1' : '0'},
    h('p', {class: 'sj-p7l1'}, h('b', {class: 'sj-p7co', 'data-proper': '', text: x.name}), h('span', {class: 'sj-p7lg', 'data-st': gst, text: x.done ? p7Ar(gst) + won(Math.abs(x.gain)) : P7_T.notYet})),
    x.done ? h('p', {class: 'sj-p7lt'}, h('span', {text: '산 값 ' + won(x.px)}), ' ', h('span', {text: '→ 지금 ' + won(x.now)})) : h('p', {class: 'sj-p7lt', text: P7_T.wait3})); // 좁은 화면은 화살표 앞에서만 줄바꿈
}
/** 꾀 한 덩이 — 번호 · 이름 · 꾀 번 돈 → 산 회사(늘 펼침 · 산 날이 둘 넘으면 날 이름표) → 작은 접이(날마다 · 고른 11곳) */
function p7Row(P, k, i) {
  const B = P.byKind?.[k] ?? {n: 0, cost: 0, value: 0, gain: 0, pro: null, line: []}, st = B.n ? p7St(B.gain) : 'none', L = (P.lots ?? []).filter(x => x.k === k), F = P.funnel ?? null;
  const ds = [...new Set(L.map(x => x.d))].sort();
  const lots = ds.flatMap(d => [...(ds.length > 1 ? [h('li', {class: 'sj-p7lday', 'data-d': d, text: mday(d) + ' 산 것'})] : []), ...L.filter(x => x.d === d).map(p7Lot)]);
  const daily = B.line.map(r => { const m = /^(\d{4}-\d{2}-\d{2})(?: (\d{2}:\d{2}))?$/.exec(r[0]), gst = p7St(r[1] - r[2]);
    return h('li', {'data-d': r[0]}, h('span', {class: 'sj-p7dd', text: m ? mday(m[1]) + (m[2] ? ' ' + p7Hm(m[2]) : '') : r[0]}), h('span', {class: 'sj-p7dv', 'data-st': gst, text: p7Ar(gst) + (fin(r[3]) ? p7Pro(r[3]) : won(Math.abs(r[1] - r[2])))})); });
  const e11 = F?.cands?.[k] ?? [], keep = new Set(F?.three?.[k] ?? []), more = daily.length > 1 || e11.length > 0, v2 = p7v2(F), V = P7_T.v2;
  return h('li', {class: 'sj-p7li', 'data-k': k, 'data-st': st, 'data-n': String(B.n)},
    h('div', {class: 'sj-p7hd'}, h('span', {class: 'sj-p7no', text: String(i + 1)}),
      h('span', {class: 'sj-p7n'}, h('b', {class: 'sj-p7nm', text: NM36[k]}), h('span', {class: 'sj-p7v', 'data-st': st, text: B.n ? p7Gain(B.gain, B.pro) : P7_T.notYet}))),
    lots.length ? h('ul', {class: 'sj-p7lots'}, ...lots) : null,
    more ? h('details', {class: 'sj-p7more', 'data-k': k}, h('summary', {class: 'sj-p7ms', text: daily.length > 1 ? (v2 ? V.more2 : P7_T.more2) : (v2 ? V.more1 : P7_T.more1)}),
      daily.length > 1 ? h('h3', {class: 'sj-p7h3', text: P7_T.daily}) : null, daily.length > 1 ? h('ol', {class: 'sj-p7dl'}, ...daily) : null,
      e11.length ? h('h3', {class: 'sj-p7h3', text: mday(F.day) + ' ' + NF.format(e11.length) + '곳 가운데 남은 ' + NF.format(keep.size) + '곳'}) : null,
      e11.length ? h('ol', {class: 'sj-p7e'}, ...e11.map(x => h('li', {'data-c': x.c, 'data-keep': keep.has(x.c) ? '1' : '0'}, h('b', {'data-proper': '', text: x.name}), keep.has(x.c) ? h('span', {class: 'sj-p7tag', text: P7_T.kept}) : null))) : null,
      e11.length ? h('p', {class: 'sj-note', text: (v2 ? V.e : P7_T.e11)[0]}) : null, e11.length ? h('p', {class: 'sj-note', text: (v2 ? V.e : P7_T.e11)[1]}) : null) : null);
}
/** 꾀 일곱 새 장부 칸 — 한눈에 판 */
export function p7Sec(P) {
  const T = P.total ?? {n: 0, cost: 0, value: 0, gain: 0, pro: null}, at = p7At(P.at), nx = p7Next(P), anyLot = (P.lots ?? []).length > 0;
  const money = T.cost > 0 ? h('ul', {class: 'sj-p7m'}, h('li', {'data-k': 'cost'}, h('span', {class: 'sj-p7mk', text: P7_T.cost}), h('b', {class: 'sj-p7mv', text: won(T.cost)})),
    h('li', {'data-k': 'value'}, h('span', {class: 'sj-p7mk', text: P7_T.value}), h('b', {class: 'sj-p7mv', text: won(T.value)})),
    h('li', {'data-k': 'gain'}, h('span', {class: 'sj-p7mk', text: P7_T.gain}), h('b', {class: 'sj-p7mv', 'data-st': p7St(T.gain), text: p7Gain(T.gain, T.pro)}))) : null;
  // 다섯 장날 곧은 선 — 점 하나가 장날 하나(칠함 = 다 샀어요 · 가운데 점 = 골랐어요 · 빈 동그라미 = 기다려요) · 날 글은 숫자만(「일」은 화면 글꼴 쪽 · 영어판은 숫자 그대로)
  const track = h('ol', {class: 'sj-p7track', 'aria-label': P.weekly ? P7_T.v2.track : P7_T.track}, ...p7Days(P).map(x => h('li', {'data-d': x.d, 'data-st': x.st, 'aria-label': p7Dw(x.d) + ' ' + (x.st === 'off' ? P7_T.v2.off : P7_T.st[x.st])},
    h('span', {class: 'sj-p7dot', 'aria-hidden': 'true'}), h('span', {class: 'sj-p7tk', 'aria-hidden': 'true', text: String(+x.d.slice(8, 10))}))));
  return h('section', {class: 'sj-sec sj-p7', 'aria-label': P7_T.h, 'data-sealed': String(P.sealed?.length ?? 0)},
    h('h2', {class: 'sj-p7h', text: P7_T.h}),
    h('p', {class: 'sj-p7lead', text: p7Lead(P)}),
    h('p', {class: 'sj-p7big', text: p7Big(P)}),
    track, nx ? h('p', {class: 'sj-p7next', text: nx}) : null,
    money ?? (P.none || !P.sealed.length ? null : h('p', {class: 'sj-p7lead', text: P7_T.none})), money && at ? h('p', {class: 'sj-p7at', text: at}) : null,
    h('h3', {class: 'sj-p7h3 sj-p7lh', text: anyLot ? P7_T.lotsH : P7_T.kinds7}),
    h('ol', {class: 'sj-p7l'}, ...P.kinds.map((k, i) => p7Row(P, k, i))),
    h('details', {class: 'sj-gydd sj-p7how'}, h('summary', {class: 'sj-gysum', text: P7_T.how}), p7Funnel(P), ...(p7v2(P.funnel ?? P) ? P7_T.v2.notes : P7_T.notes).map(t => h('p', {class: 'sj-note', text: t}))));
}
export async function vSteady(X) {
  const [G0, D, T, {S}, P0] = await Promise.all([Promise.resolve(X.get(DSJ)).catch(() => null), Promise.resolve(X.get(DST)).catch(() => null), load21(X.get), X.base(), Promise.resolve(X.get(DP7)).catch(() => null)]), G = kjOk(G0), P7 = p7Ok(P0);
  if (!G) return missPage(X, KJ_T.h1, KJ_T.none, true);
  const kids = [pageHead({kick: KJ_T.kick, h1: KJ_T.h1, seal: '꾸', say: KJ_T.say}), ...(P7 ? [p7Sec(P7)] : []), ...kjSec(G, NM36, SAY36),
    h('p', {class: 'sj-safe sj-sec', text: '지난 기록을 센 것이에요. 앞날을 맞히지 않아요. 사고팔기를 권하지 않아요.'}), recEnd(D ?? {asOf: G.asOf}, T, S)];
  return frame({title: KJ_T.h1, page: 'steady', kids, tab: 7, next: {href: '#/l/g', label: '견줌도 볼까?'}, when: D}); // 아래 탭 일곱째 「꾸준」(주문 1209-0841 — 기록 갈래 줄 없음)
}
/** 웃음 탭(주문 1216-0036 · 사장님 2026-12-16(서울) 00:36 「탭을 한나더 만들어 웃음 이라고 그래서 매일 그 웃음꾀 에서 3개졸목 찾아서 매일 1억 2펀씩 매수해 5일동안」
 *  — 앞 주문 1215-1135 분석에서 오를 때도 내릴 때도 번 꾀 = 웃음 속 칼 · docs/design/smile-2026-12-16/order-0036.txt) · 아래 탭 여덟째 #/l/u
 *  자료 su/data/su-smile.json(scripts/atlas11/next/su_smile.mjs smLedger · 고르기 su_smile.py) — 장날 닷새(12월 16 · 17 · 18 · 21 · 22일) 오후 2시 값으로 웃음 속 칼 앞 3곳
 *  → 그날 3시 바로 전 값에 하루 1억 2천만 원을 3곳에 같은 돈으로 · 팔지 않음 · 꾸준 탭 「꾀 일곱 새 장부」와 같은 꼴(큰 한 줄 → 닷새 곧은 선 → 산 돈 · 지금 값 · 번 돈 → 산 회사 → 후보 보기 → 어떻게 골랐나요)
 *  빨강 = 늘어남 · 파랑 = 줄어듦 · 회사 이름은 남의 이름(data-proper) · 가짜 돈 · 사고팔기를 권하지 않음 · 결측은 「아직」 */
export const DSM = '/su/data/su-smile.json';
export const SM_T = Object.freeze({h1: '웃음', kick: '웃음 속 칼 장부', say: '웃음 속 칼이 날마다 고른 3곳을 사요.', h: '웃음 속 칼 장부',
  means: '웃음 속 칼은 한 달 동안 오르다가 지난 닷새 동안 내린 회사를 골라요.', track: '장날 닷새', lotsH: '산 회사', pickH: '고른 회사', more: '후보 보기', allDone: '닷새 모두 샀어요. 팔지 않고 들고 있어요.',
  miss: '웃음 장부를 아직 못 받았어요.', e: '후보는 웃음 속 칼이 고른 7곳까지예요. 꾀 점수가 큰 앞 3곳을 사요.', yet: '아직', zero: '고른 곳이 없어서 사지 않았어요.',
  f: Object.freeze(['코스피와 코스닥 모든 회사예요.', '오후 2시 값이 없거나 1만 원 이하인 곳, 기록이 1년이 안 되는 곳을 빼요.', '웃음 속 칼 뜻에 맞고 거름을 모두 지난 곳이에요.', '꾀 점수가 큰 차례로 7곳까지 골라요.', '앞 3곳을 사요.']),
  notes: Object.freeze(['오후 2시 값으로 고르고, 오후 3시 바로 전 값에 사요.', '하루 돈을 산 곳마다 같은 돈으로 나눠요.', '산 회사는 팔지 않고 들고 있어요.', '12월 16일부터 장날 닷새 동안 사요.', '2025년 1월부터 지난 기록으로 셌을 때, 장이 오를 때도 내릴 때도 번 꾀예요.'])});
/** 빗대어 탭(주문 1228-1554 · 사장님 2026-12-28(서울) 15:54 「웃음 옆에다 테이블을 하나 만들어빗대서 라고빗대서 그래서 꾀 중 이 지금 일등하고 있는빗서를 웃음처럼
 *  하루에 일 100,000,002 천씩 그렇게 사」 · 12-29 00:04 「맞아」 — docs/design/bit-2026-12-29/order-1554.txt) · 아래 탭 아홉째 #/l/v · 웃음과 같은 꼴 · 자료 su/data/su-bit.json
 *  꾀 탭 많이 오른 차례 12월 28일 1등 빗대어 꾸짖기(g26) · 장날 닷새(12월 29 · 30일 · 1월 4 · 5 · 6일) · 하루 1억 2천만 원 · 앞 3곳 · 팔지 않음 */
export const DBT = '/su/data/su-bit.json';
export const BT_T = Object.freeze({h1: '빗대어', kick: '빗대어 꾸짖기 장부', say: '빗대어 꾸짖기가 날마다 고른 3곳을 사요.', h: '빗대어 꾸짖기 장부',
  means: '빗대어 꾸짖기는 같은 일을 하는 회사들이 한 달 동안 내릴 때, 혼자 버틴 회사를 골라요.', track: '장날 닷새', lotsH: '산 회사', pickH: '고른 회사', more: '후보 보기', allDone: '닷새 모두 샀어요. 팔지 않고 들고 있어요.',
  miss: '빗대어 장부를 아직 못 받았어요.', e: '후보는 빗대어 꾸짖기가 고른 7곳까지예요. 꾀 점수가 큰 앞 3곳을 사요.', yet: '아직', zero: '고른 곳이 없어서 사지 않았어요.',
  f: Object.freeze(['코스피와 코스닥 모든 회사예요.', '오후 2시 값이 없거나 1만 원 이하인 곳, 기록이 1년이 안 되는 곳을 빼요.', '빗대어 꾸짖기 뜻에 맞고 거름을 모두 지난 곳이에요.', '꾀 점수가 큰 차례로 7곳까지 골라요.', '앞 3곳을 사요.']),
  notes: Object.freeze(['오후 2시 값으로 고르고, 오후 3시 바로 전 값에 사요.', '하루 돈을 산 곳마다 같은 돈으로 나눠요.', '산 회사는 팔지 않고 들고 있어요.', '12월 29일부터 장날 닷새 동안 사요.', '연말과 새해 첫날은 장이 쉬어서 끝날은 1월 6일이에요.', '12월 28일 꾀 탭 많이 오른 차례에서 1등이던 꾀예요.'])});
/** 장부 둘의 꼴 — 웃음 · 빗대어(같은 셈 · 같은 화면 꼴 · 글만 다름) */
export const SMC = Object.freeze({schema: 'su-smile-1', rule: 'smile-v1', kind: 'g10', T: SM_T, data: DSM, seal: '웃', page: 'smile', tab: 8, next: Object.freeze({href: '#/l/j', label: '꾸준도 볼까?'})});
export const BTC = Object.freeze({schema: 'su-bit-1', rule: 'bit-v1', kind: 'g26', T: BT_T, data: DBT, seal: '빗', page: 'bit', tab: 9, next: Object.freeze({href: '#/l/u', label: '웃음도 볼까?'})});
/** 자료 꼴 — 아직 고른 날이 없으면 none · 틀리면 null(쪽에 「못 받았어요」) */
export const smOk = (P, C = SMC) => {
  if (!P || P.schema !== C.schema || P.rule !== C.rule || P.kind !== C.kind || !Array.isArray(P.week) || P.week.length !== 5 || !P.week.every(d => P7DAY.test(d)) || !fin(P.perDay) || P.three !== 3) return null;
  if (P.none) return Array.isArray(P.sealed) ? P : null;
  const okLot = x => x && /^\d{6}$/.test(x.c ?? '') && typeof x.name === 'string' && P7DAY.test(x.d ?? '') && (x.done ? fin(x.px) && x.px > 0 && Number.isInteger(x.q) && x.q > 0 && fin(x.cost) && fin(x.now) && fin(x.value) && fin(x.gain) : x.q === 0 && x.cost === 0);
  const T = P.total;
  return Array.isArray(P.sealed) && P.sealed.every(d => P.week.includes(d)) && Array.isArray(P.days) && Array.isArray(P.lots) && P.lots.every(okLot)
    && T && Number.isInteger(T.n) && fin(T.cost) && fin(T.value) && fin(T.gain) && (T.pro === null || fin(T.pro)) ? P : null;
};
/** 큰 한 줄 — 꾀 일곱 새 장부와 같은 말(그날 한 일 · 3시를 기다리면 그 일 · 닷새를 다 샀으면 그 말) */
export function smBig(P, T = SM_T) {
  if (P.none || !P.sealed.length) return p7Dw(P.next ?? P.week[0]) + ' 오후 2시 값으로 처음 골라요.';
  const wait = P.days.find(x => x.bought < x.n);
  if (wait) return p7Dw(wait.d) + ' 고른 ' + NF.format(wait.n) + '곳을 오후 3시 바로 전 값에 사요.';
  if (!P.next) return T.allDone;
  const last = P.days[P.days.length - 1];
  if (!last.n) return p7Dw(last.d) + ' ' + T.zero; // 꾀가 고른 곳이 없던 날(모자라면 모자란 대로 · 채우지 않음)
  return p7Dw(last.d) + ' ' + NF.format(last.bought) + '곳을 샀어요.';
}
export const smNext = P => (!P.none && P.sealed.length && P.next && !P.days.find(x => x.bought < x.n) ? '다음은 ' + p7Dw(P.next) + ' 오후 2시에 골라요.' : null);
export const smDays = P => P.week.map(d => { const x = (P.days ?? []).find(y => y.d === d); return {d, st: x ? (x.bought >= x.n ? 'done' : 'picked') : 'wait'}; });
function smFunnel(P, T = SM_T) {
  const F = P.funnel, U = F?.universe ?? {}, Z = F?.funnel ?? {};
  const rows = [[U.all, T.f[0]], [U.in, T.f[1]], [Z.all, T.f[2]], [F?.cands?.length, T.f[3]], [F?.three?.length, T.f[4]]];
  const top = Math.log10(Math.max(10, fin(U.all) ? U.all : 2557));
  return h('ol', {class: 'sj-p7f sj-smf'}, ...rows.map(([n, say]) => {
    const w = fin(n) && n > 0 ? Math.max(4, Math.round(Math.log10(Math.max(1, n)) / top * 1000) / 10) : 0; // 아직 모르는 수는 막대 0(꽉 찬 막대로 보이지 않게)
    const bar = s('svg', {class: 'sj-p7fbar', viewBox: '0 0 100 8', preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false'});
    bar.append(s('rect', {class: 'sj-p7fb0', x: 0, y: 0, width: 100, height: 8, rx: 4}), s('rect', {class: 'sj-p7fb1', x: 0, y: 0, width: w, height: 8, rx: 4}));
    return h('li', {class: 'sj-p7fi', 'data-n': fin(n) ? String(n) : ''}, h('b', {class: 'sj-p7fn', text: fin(n) ? NF.format(n) + '곳' : T.yet}), bar, h('p', {class: 'sj-p7ft', text: say}));
  }));
}
/** 웃음 속 칼 장부 칸(빗대어 꾸짖기 장부도 같은 꼴 · T0 = 글) — 한눈에 판 */
export function smSec(P, T0 = SM_T) {
  const SM_T = T0; // 이 칸의 글(웃음 · 빗대어)
  const T = P.total ?? {n: 0, cost: 0, value: 0, gain: 0, pro: null}, at = p7At(P.at), nx = smNext(P), L = P.lots ?? [], F = P.funnel ?? null;
  const money = T.cost > 0 ? h('ul', {class: 'sj-p7m'}, h('li', {'data-k': 'cost'}, h('span', {class: 'sj-p7mk', text: P7_T.cost}), h('b', {class: 'sj-p7mv', text: won(T.cost)})),
    h('li', {'data-k': 'value'}, h('span', {class: 'sj-p7mk', text: P7_T.value}), h('b', {class: 'sj-p7mv', text: won(T.value)})),
    h('li', {'data-k': 'gain'}, h('span', {class: 'sj-p7mk', text: P7_T.gain}), h('b', {class: 'sj-p7mv', 'data-st': p7St(T.gain), text: p7Gain(T.gain, T.pro)}))) : null;
  const track = h('ol', {class: 'sj-p7track', 'aria-label': SM_T.track}, ...smDays(P).map(x => h('li', {'data-d': x.d, 'data-st': x.st, 'aria-label': p7Dw(x.d) + ' ' + P7_T.st[x.st]},
    h('span', {class: 'sj-p7dot', 'aria-hidden': 'true'}), h('span', {class: 'sj-p7tk', 'aria-hidden': 'true', text: String(+x.d.slice(8, 10))}))));
  const ds = [...new Set(L.map(x => x.d))].sort().reverse(); // 가장 늦게 산 날이 맨 위 · 아직 3시를 기다리는 날은 「고른 것」
  const lots = ds.flatMap(d => [h('li', {class: 'sj-p7lday', 'data-d': d, text: mday(d) + (L.filter(x => x.d === d).every(x => x.done) ? ' 산 것' : ' 고른 것')}), ...L.filter(x => x.d === d).map(p7Lot)]);
  const cands = F?.cands ?? [], keep = new Set(F?.three ?? []);
  return h('section', {class: 'sj-sec sj-p7 sj-sm', 'aria-label': SM_T.h, 'data-sealed': String(P.sealed?.length ?? 0)},
    h('h2', {class: 'sj-p7h', text: SM_T.h}),
    h('p', {class: 'sj-p7lead', text: '장날마다 가짜 돈 ' + won(P.perDay) + '으로 3곳을 사요.'}),
    h('p', {class: 'sj-p7big', text: smBig(P, SM_T)}),
    track, nx ? h('p', {class: 'sj-p7next', text: nx}) : null,
    money ?? (P.none || !P.sealed.length ? null : h('p', {class: 'sj-p7lead', text: P7_T.none})), money && at ? h('p', {class: 'sj-p7at', text: at}) : null,
    lots.length ? h('h3', {class: 'sj-p7h3 sj-p7lh', text: L.some(x => x.done) ? SM_T.lotsH : SM_T.pickH}) : null, lots.length ? h('ul', {class: 'sj-p7lots sj-smlots'}, ...lots) : null,
    cands.length ? h('details', {class: 'sj-gydd sj-smmore'}, h('summary', {class: 'sj-gysum', text: SM_T.more}), // 「어떻게 골랐나요」와 같은 접이 꼴(칸 끝 화살표)
      h('h3', {class: 'sj-p7h3', text: mday(F.day) + ' ' + NF.format(cands.length) + '곳 가운데 남은 ' + NF.format(keep.size) + '곳'}),
      h('ol', {class: 'sj-p7e'}, ...cands.map(x => h('li', {'data-c': x.c, 'data-keep': keep.has(x.c) ? '1' : '0'}, h('b', {'data-proper': '', text: x.name}), keep.has(x.c) ? h('span', {class: 'sj-p7tag', text: P7_T.kept}) : null))),
      h('p', {class: 'sj-note', text: SM_T.e})) : null,
    h('details', {class: 'sj-gydd sj-p7how sj-smhow'}, h('summary', {class: 'sj-gysum', text: P7_T.how}), smFunnel(P, SM_T), ...SM_T.notes.map(t => h('p', {class: 'sj-note', text: t}))));
}
/** 장부 쪽 — C = SMC(웃음 · 아래 탭 여덟째) · BTC(빗대어 · 아래 탭 아홉째) */
async function vLedger3(X, C) {
  const T = C.T, [P0, D] = await Promise.all([Promise.resolve(X.get(C.data)).catch(() => null), Promise.resolve(X.get(DST)).catch(() => null)]), P = smOk(P0, C);
  if (!P) return missPage(X, T.h1, T.miss, true);
  const kids = [pageHead({kick: T.kick, h1: T.h1, seal: C.seal, say: T.say}), h('p', {class: 'sj-sec sj-smmean', text: T.means}), smSec(P, T),
    h('p', {class: 'sj-safe sj-sec', text: '지난 기록을 센 것이에요. 앞날을 맞히지 않아요. 사고팔기를 권하지 않아요.'})];
  return frame({title: T.h1, page: C.page, kids, tab: C.tab, next: {...C.next}, when: D});
}
export const vSmile = X => vLedger3(X, SMC); // 아래 탭 여덟째 「웃음」(주문 1216-0036)
export const vBit = X => vLedger3(X, BTC); // 아래 탭 아홉째 「빗대어」(주문 1228-1554)
/** 기록 창 「물음 넷」(주문 1206-2154 · 사장님 2026-12-06(서울) 21:54 「응」 — 물음 「다음으로 이 판대로 기록 창을 만들까요?」의 답 · 고른 판 docs/design/rec-2026-12-06/order-2055.txt)
 *  아래 탭 「기록」(#/l/q) 첫 쪽 — 카드 다섯: ① 얼마 벌었나요?(큰 돈 · 앞 장날보다 · 판 것에서 · 들고 있는 것에서) ② 무엇을 샀나요? ③ 무엇을 팔았나요?(그날 판 것 · 가장 많이 번 것 · 가장 많이 잃은 것)
 *  ④ 파는 줄마다 어땠나요?(「3.5프로 내리면」 ~ 「13.5프로 내리면」 일곱 줄 · 정산 자료 sell.c7 · 12프로 = 지금 장부) ⑤ 다른 기록 · 돈은 만 원 아래를 버림(「7,556만원」) · 빨강 = 늘어남 · 파랑 = 줄어듦 · 맨 위 갈래 줄 없음 */
export const Q4_T = Object.freeze({money: '얼마 벌었나요?', buy: '무엇을 샀나요?', sell: '무엇을 팔았나요?', line: '파는 줄마다 어땠나요?', more: '다른 기록',
  sum: '두 줄을 더하면 번 돈이에요. 들고 있는 것은 아직 안 판 것이에요.', goMoney: '돈 셈 자세히', goBuy: '산 회사 보기', goSell: '판 회사 보기', goLine: '파는 줄 날마다 보기',
  best: '가장 많이 번 것', worst: '가장 많이 잃은 것', least: '가장 적게 번 것', lineSay: '그 줄로 팔았다면 번 돈이에요.', ref: '지금 장부', noLine: '파는 줄 셈이 아직 없어요.',
  links: Object.freeze([['기록장', '#/l'], ['두 장부', '#/l/w'], ['따져 보기', '#/l/d'], ['일지', '#/j'], ['한눈에', '#/l/a']])});
/** 만 원 아래를 버린 돈 — 「7,556만원」 · 만 원이 안 되면 그대로(「4,500원」) */
export const q4Won = v => (!fin(v) ? '?' : Math.abs(v) >= 1e4 ? won(Math.trunc(v / 1e4) * 1e4) : won(v));
export const q4Sgn = v => (!fin(v) ? '?' : (Math.round(v) > 0 ? '+' : Math.round(v) < 0 ? '−' : '') + q4Won(v));
export const q4Drop = L => String(Math.round((100 - L) * 10) / 10); // 96.5원 줄 → 「3.5」 · 88원 줄 → 「12」
export const q4LineName = L => q4Drop(L) + '프로 내리면';
export const q4DayVs = (prev, dg) => (Math.round(dg) === 0 ? mday(prev) + '과 같아요' : mday(prev) + '보다 ' + q4Won(dg) + ' ' + (dg > 0 ? '늘었어요' : '줄었어요'));
/** 물음 넷 자료 — 정산 자료 하나로(sellTrades · glDays 와 같은 셈) · 없으면 null */
export function q4Of(D) {
  const TR = sellTrades(D); if (!TR || !(TR.hold.length + TR.sold.length)) return null;
  const DY = glDays(D), last = DY[DY.length - 1] ?? null, prev = DY.length > 1 ? DY[DY.length - 2] : null, q = TR.q;
  const total = TR.H.diff + TR.S.diff, names = []; for (const t of last?.B ?? []) if (!names.includes(t.co)) names.push(t.co);
  const bySold = [...TR.sold].sort((a, b) => b.diff - a.diff || String(b.d1).localeCompare(String(a.d1)) || a.code.localeCompare(b.code));
  const C = D?.sell?.c7, okC = C && C.rule === 'cut7-v1' && Array.isArray(C.rows) && C.rows.length === 7 && C.rows.every(r => fin(r?.line) && fin(r?.g));
  return {first: DY[0]?.d ?? null, last: last?.d ?? null, nDays: DY.length, total, n: TR.hold.length + TR.sold.length,
    sold: {n: TR.sold.length, g: TR.S.diff}, held: {n: TR.hold.length, g: TR.H.diff},
    day: last ? {d: last.d, prev: prev?.d ?? null, dg: last.dg, nBuy: last.nBuy, names, nSell: last.nSell, sellG: (last.S ?? []).reduce((a, t) => a + t.diff, 0)} : null,
    best: bySold[0] ? {name: bySold[0].co, g: bySold[0].diff} : null, worst: bySold.length > 1 ? {name: bySold[bySold.length - 1].co, g: bySold[bySold.length - 1].diff} : null,
    lines: okC ? C.rows.map(r => ({line: r.line, g: r.g, ns: r.ns, nh: r.nh, ref: r.line === (C.base ?? 88)})) : null, q};
}
function q4Sec(Q) {
  const res = (cls, v, kid) => { const st = stOfD(v); return h('p', {class: 'sj-res ' + cls, 'data-st': st}, shapeI(st), kid); };
  const row = (f, lab, v, name = null) => h('li', {class: 'sj-q4r', 'data-f': f, 'data-v': String(Math.round(v))}, h('span', {class: 'sj-q4rl'}, h('span', {text: lab}), name ? h('b', {'data-proper': '', text: name}) : null), h('b', {class: 'sj-q4rv', 'data-st': stOfD(v), text: q4Sgn(v)}));
  const card = (q, title, ...kids) => h('section', {class: 'sj-sec sj-q4c', 'data-q': q, 'aria-label': title}, h('h2', {class: 'sj-q4h', text: title}), ...kids);
  const max = Q.lines ? Math.max(1, ...Q.lines.map(r => Math.abs(r.g))) : 1;
  const bar = g => { const st = stOfD(g), w = Math.max(0, Math.min(1000, Math.abs(g) / max * 1000));
    return s('svg', {class: 'sj-q4bar', 'data-st': st, viewBox: '0 0 1000 16', preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false'}, s('rect', {class: 'sj-q4bt', x: 0, y: 0, width: 1000, height: 16, rx: 8}), w > 0 ? s('rect', {class: 'sj-q4bf', x: 0, y: 0, width: w.toFixed(1), height: 16, rx: 8}) : null); };
  const W = Q.worst && Q.worst.g < 0 ? Q4_T.worst : Q4_T.least;
  return [
    card('money', Q4_T.money,
      res('sj-q4big', Q.total, h('b', {text: q4Won(Q.total)})),
      Q.day?.prev && fin(Q.day.dg) ? res('sj-q4day', Q.day.dg, h('span', {text: q4DayVs(Q.day.prev, Q.day.dg)})) : null,
      h('ul', {class: 'sj-q4rs'}, row('sold', '판 것 ' + NF.format(Q.sold.n) + '번에서', Q.sold.g), row('held', '들고 있는 것 ' + NF.format(Q.held.n) + '번에서', Q.held.g)),
      h('p', {class: 'sj-q4note', text: Q4_T.sum}), goLink('#/r/t', Q4_T.goMoney)),
    card('buy', Q4_T.buy,
      h('p', {class: 'sj-q4mid', text: NF.format(Q.n) + '번 샀어요'}),
      Q.day ? h('p', {class: 'sj-q4note sj-q4day1'}, h('span', {text: mday(Q.day.d) + '에 산 것 ' + NF.format(Q.day.nBuy) + '번'}), Q.day.names.length ? h('span', {class: 'sj-q4co', 'data-proper': '', text: Q.day.names.slice(0, 3).join(' · ')}) : null) : null,
      goLink('#/l/b', Q4_T.goBuy)),
    card('sell', Q4_T.sell,
      h('p', {class: 'sj-q4mid', text: NF.format(Q.sold.n) + '번 팔았어요'}),
      h('ul', {class: 'sj-q4rs'}, Q.day ? row('day', mday(Q.day.d) + '에 판 것 ' + NF.format(Q.day.nSell) + '번', Q.day.sellG) : null,
        Q.best ? row('best', Q4_T.best, Q.best.g, Q.best.name) : null, Q.worst ? row('worst', W, Q.worst.g, Q.worst.name) : null),
      goLink('#/l/s', Q4_T.goSell)),
    card('line', Q4_T.line,
      h('p', {class: 'sj-q4note', text: Q.lines ? Q4_T.lineSay : Q4_T.noLine}),
      Q.lines ? h('ol', {class: 'sj-q4ls'}, ...Q.lines.map(r => h('li', {class: 'sj-q4l' + (r.ref ? ' sj-q4ref' : ''), 'data-line': String(r.line), 'data-g': String(Math.round(r.g)), 'data-ns': String(r.ns), 'data-nh': String(r.nh)},
        h('p', {class: 'sj-q4lh'}, h('span', {class: 'sj-q4ln'}, h('b', {text: q4LineName(r.line)}), r.ref ? h('span', {class: 'sj-q4tag', text: Q4_T.ref}) : null), h('b', {class: 'sj-q4rv', 'data-st': stOfD(r.g), text: q4Sgn(r.g)})),
        bar(r.g)))) : null,
      goLink('#/l/c', Q4_T.goLine)),
    card('more', Q4_T.more, h('nav', {class: 'sj-q4more', 'aria-label': Q4_T.more}, ...Q4_T.links.map(([t, href]) => h('a', {class: 'sj-q4mb', href, text: t}))))];
}
export async function vQ4(X) {
  const [D, T, {S}] = await Promise.all([X.get(DST), load21(X.get), X.base()]), Q = D ? q4Of(D) : null;
  if (!Q) return missPage(X, '기록', '사고 팔기 장부를 받지 못했어요. 잠시 뒤 다시 열어 주세요.', true);
  const kids = [
    pageHead({kick: '가짜 돈 기록장', h1: '기록', seal: '넷', say: Q.first && Q.last ? mday(Q.first) + '부터 ' + mday(Q.last) + '까지 장날 ' + NF.format(Q.nDays) + '일을 셌어요.' : null}),
    ...q4Sec(Q),
    h('p', {class: 'sj-safe sj-sec', text: '지난 기록을 센 것이에요. 앞날을 맞히지 않아요. 사고팔기를 권하지 않아요.'}),
    recEnd(D, T, S)];
  return frame({title: '기록', page: 'rec4', kids, tab: 4, when: D});
}
export async function vSettle36(X) {
  const [D, T, {S}] = await Promise.all([X.get(DST), load21(X.get), X.base()]), G = await g36Of(X, T), nameOf = k => G.name[k] ?? kNo(k) + '번째 꾀';
  if (!D || !Array.isArray(D.buys) || !Array.isArray(D.kinds)) return missPage(X, '돈 셈', '돈 셈 기록장을 받지 못했어요. 잠시 뒤 다시 열어 주세요.', true);
  const ST = settle36(D), {K, T: TT, rows} = ST, first = rows.map(r => r.day).sort()[0] ?? null, rated = K.some(x => rateOf(x) !== null), M = rankMoves(D, K), TK = trackOf(D, K); // M = 날마다 바뀐 차례(주문 1119-0243) · TK = 쌓인 값(주문 1119-0829)
  const mx = Math.max(0, ...K.map(rateOf).filter(v => v !== null).map(Math.abs));
  const dn = K.filter(x => x.st === 'dn').sort((a, b) => a.diff - b.diff);
  const SVS = sellSum(D); // 사고 팔기(주문 1125-0049) — 자료에 sell 이 없으면 null(옛 자료 · 보이지 않음)
  const bar = x => brushBar(rateOf(x), mx); // 붓 막대 — 늘면 오른쪽 먹 획 · 줄면 왼쪽 남빛 획(주문 1116-0118)
  const kids = [
    pageHead({kick: '돈 셈 · 가짜 돈으로 해 본 셈', h1: '서른여섯 꾀 돈 셈', seal: '셈', sealDn: TT.st === 'dn', pic: h('figure', {class: 'sj-ink sj-herofig'}, meanCap(PM.ledger, 'figcaption'), heroPic('ledger')),
      say: (first ? mday(first) + '부터 셌어요. ' : '') + buyRule(ruleOf(D), qtyOf(D)) + ' 진짜 돈이 아니에요. 돈이 줄어든 꾀도 숨기지 않아요.', // 사는 법 = 한 곳(주문 1202-2048)
      more: [h('dl', {class: 'sj-money sj-money-big', 'data-st': TT.st}, h('dt', {text: '산 돈'}), h('dd', {text: won(TT.cost)}), h('dt', {text: '지금'}), h('dd', {text: TT.n ? won(TT.val) : SAID.none})),
        h('p', {class: 'sj-res sj-res-big', 'data-st': TT.st}, shapeI(TT.st), h('b', {text: resText(TT)})),
        h('p', {class: 'sj-note', text: (first ? mday(first) + '부터 · ' : '') + '산 횟수 ' + NF.format(rows.length) + '번 · 고른 날 ' + NF.format(TT.days) + '일' + (ST.miss ? ' · 값이 없어 못 센 ' + NF.format(ST.miss) + '번' : '') + (liveOfD(D) ? ' · ' + mday(D.live.day) + ' ' + whenHm(D.live.hm) + ' 값까지' : ST.asOf ? ' · ' + mday(ST.asOf) + ' 값까지' : '')}),
        SVS ? h('p', {class: 'sj-t2tag', text: TWO_T.tag}) : null]}), // 장날 낮은 그때 시각까지(주문 1202-1241) · 이 쪽 = 사기만 셈(주문 1202-1655)
    ...(SVS ? [svCompare(SVS, nameOf), svExplain(SVS, D, nameOf)] : []), // 사고 팔기 견줌 · 설명칸(주문 1125-0049)
    shadowSec(D), // 연습 장부 — 1등 법으로 팔기를 진짜 장부와 나란히(주문 1205-1646 → 1208-0557)
    h('section', {class: 'sj-sec sj-st36', 'aria-label': '꾀마다 돈 셈', 'data-n': String(K.length)},
      head('셈', '첫째 장', h('h2', {class: 'sj-h2'}, h('span', {class: 'sj-brush', text: '꾀마다 돈 셈'}), h('span', {class: 'sj-h2n', text: ' ' + K.length + '가지'}))),
      h('p', {class: 'sj-rule', text: rated ? '산 돈에 비해 많이 늘어난 꾀가 맨 위예요. 날마다 다시 줄을 세워요. 줄어든 꾀도 숨기지 않아요.' : '아직 하루밖에 안 지나서 꾀 차례대로 놓았어요. 하루가 더 지나면 많이 늘어난 꾀가 맨 위로 가요.'}),
      h('p', {class: 'sj-loss', 'data-say': '', text: dn.length ? '돈이 줄어든 꾀는 ' + dn.length + '가지예요. 가장 많이 줄어든 꾀는 「' + nameOf(dn[0].key) + '」로, ' + won(-dn[0].diff) + ' 줄었어요.' : '돈이 줄어든 꾀는 아직 없어요.'}),
      TK ? trackChart(TK, K, nameOf) : null, // 쌓인 값 꺾은선 — 기본 그림(주문 1119-0829)
      M ? h('p', {class: 'sj-st1', text: topSay(M, nameOf)}) : null, // 맨 위 한 줄(주문 1119-0243)
      M ? h('p', {class: 'sj-stmk', text: '▲는 앞 장날보다 오른 칸, ▼는 내린 칸이에요.'}) : null,
      meanCap(PM.bars), // 붓 막대 그림 뜻 — 줄 맨 위 한 번(주문 1116-1313)
      ...fold7(h('ol', {class: 'sj-stl'}, ...K.map((x, i) => h('li', {class: 'sj-str', 'data-k': x.key, 'data-st': x.st},
        h('a', {class: 'sj-sta', href: '#/k/' + x.key, 'aria-label': (i + 1) + '번째 · ' + nameOf(x.key) + ' · ' + resText(x) + (M ? ' · ' + mvSay(M.move.get(x.key)) : '')},
          h('span', {class: 'sj-stn', text: String(i + 1)}), h('b', {class: 'sj-stk', text: nameOf(x.key)}), M ? mvMark(M.move.get(x.key)) : null, h('i', {'aria-hidden': 'true', text: '›'})),
        h('p', {class: 'sj-stv'}, h('span', {text: '산 돈 ' + won(x.cost)}), h('span', {class: 'sj-res', 'data-st': x.st}, shapeI(x.st), h('span', {text: resText(x)})), trackSpark(TK, x.key)), // 줄마다 쌓인 값 작은 꺾은선(주문 1119-0829)
        bar(x)))), (o, n) => (o + 1) + '번째부터 ' + n + '번째까지 더 보기'),
      h('div', {class: 'sj-sttot', 'data-st': TT.st}, h('b', {text: '모두'}), h('span', {text: '산 돈 ' + won(TT.cost)}), h('span', {class: 'sj-res', 'data-st': TT.st}, shapeI(TT.st), h('span', {text: resText(TT)}))),
      h('p', {class: 'sj-safe', text: '가짜 돈으로 지난 기록을 센 표예요. 앞날을 맞히지 않고, 사고팔기를 권하지 않아요.'}),
      endSeal('셈')),
    M ? rankRace(M, nameOf) : null, // 날마다 바뀐 차례(주문 1119-0243)
    recEnd(D, T, S)]; // 끝 칸 = 한눈에 · 기록장과 한 틀(주문 1202-2259 — 옛 「지금」 줄 말씨 「가장 최근 … 셈해요」)
  return frame({title: '돈 셈', page: 'settle', kids, tab: 4, rec: 3, lc: X.cur?.()?.code ?? null, next: {href: '#/k', label: '서른여섯 꾀는 어떤 꾀일까?'}, when: D});
}
/* ── 장부(#/l · 탭 「장부」 · 주문 1120-1705 · 사장님 2026-11-20(마카오) 17:05 「그동안 날짜별로 어떤종목을 … 얼마나 … 그래서 어떻게 됐는지 그래프와 데이타로 … 하단에 … 탭을 만들어서 한눈에 …
   이름이 너무 길어 … 적당한 이름 … 그동안 약 8억 정도를 … 모든 거래내역 추적하고 기록하는 것이다」) — 정산 장부(su21-settle.json)의 모든 산 셈을 날마다 · 회사마다
   한 가지만 크게: 쌓인 산 돈(점선)과 그 지금 값(실선) 꺾은선 → 날마다 산 돈 막대(점 = 그날 산 것의 지금 값) → 날마다 산 회사(손실 먼저) → 회사마다 모은 장부(산 돈 차례 · 수익 차례 아님)
   가짜 돈 · 진짜 돈 아님 · 「%」 0 · 줄어든 것을 숨기지 않음 · 앞날을 맞히지 않음 · 사고팔기를 권하지 않음 ── */
const LDW = 320, LDH = 150, LDP = 12, LDK = 'su-ledger-pick'; // LDK = 거르개 고른 것 기억 이름(이 휴대폰 localStorage · 주문 1120-1935)
/** 누르면 그날 숫자(주문 1120-2041 · 사장님 20:41 「어 그렇게 해」 — 「장부 꺾은선을 누르면 그날 숫자가 뜨게 할까요?」의 답)
 *  그림을 누르거나 손가락으로 끌면 가장 가까운 날을 골라 세로 줄 · 점으로 표시하고 그림 아래 큰 글 한 줄(HTML · 17px 넘게)로 그날 숫자 · 처음은 마지막 날
 *  세로로 쓸어 넘기는 것은 그대로(touch-action pan-y) · 글은 읽어 주기에도 바로 알림(aria-live) */
function ledTap(g, n, xOf, marks, say, cls) {
  const mk = s('g', {class: 'sj-ldmk', 'aria-hidden': 'true'}), read = h('p', {class: 'sj-ldread ' + cls, 'aria-live': 'polite'}), f = v => Math.round(v * 10) / 10;
  g.append(mk);
  const show = i => { mk.replaceChildren(s('path', {class: 'sj-ldmkl', d: `M${f(xOf(i))} ${LDP - 4}V${LDH - LDP}`}), ...marks(i)); const t = say(i); read.textContent = t.text;
    for (const [k, v] of Object.entries(t.data)) read.setAttribute('data-' + k, String(v)); g.setAttribute('data-i', String(i)); };
  const pick = ev => { const r = g.getBoundingClientRect(); if (!r.width) return; const vx = (ev.clientX - r.left) / r.width * LDW; let best = 0, bd = Infinity;
    for (let i = 0; i < n; i++) { const dd = Math.abs(xOf(i) - vx); if (dd < bd) { bd = dd; best = i; } } show(best); };
  g.addEventListener('pointerdown', e => { pick(e); try { g.setPointerCapture(e.pointerId); } catch { /* 못 잡으면 누른 것만 */ } });
  g.addEventListener('pointermove', e => { if (e.buttons) pick(e); });
  show(n - 1);
  return read;
}
function ledCum(L) {
  const D = L.days, hi = Math.max(1, ...D.map(d => Math.max(d.cumCost, d.cumVal))) * 1.05, f = v => Math.round(v * 10) / 10;
  const x = i => (D.length < 2 ? LDW / 2 : LDP + (LDW - 2 * LDP) * i / (D.length - 1)), y = v => LDH - LDP - (LDH - 2 * LDP) * v / hi;
  const g = s('svg', {class: 'sj-ldc sj-ldtap', viewBox: `0 0 ${LDW} ${LDH}`, 'aria-hidden': 'true', focusable: 'false'});
  g.append(s('path', {class: 'sj-ld0', d: `M${LDP} ${f(y(0))}H${LDW - LDP}`}));
  if (D.length > 1) { g.append(s('polyline', {class: 'sj-ldval', points: D.map((d, i) => f(x(i)) + ',' + f(y(d.cumVal))).join(' ')})); g.append(s('polyline', {class: 'sj-ldcost', points: D.map((d, i) => f(x(i)) + ',' + f(y(d.cumCost))).join(' ')})); } // 점선을 위에(두 선이 거의 겹쳐도 둘 다 보이게)
  const e = D[D.length - 1]; g.append(s('circle', {class: 'sj-ldce', cx: f(x(D.length - 1)), cy: f(y(e.cumCost)), r: 4})); g.append(s('circle', {class: 'sj-ldve' + (e.cumVal < e.cumCost ? ' sj-lddn' : ''), cx: f(x(D.length - 1)), cy: f(y(e.cumVal)), r: 5}));
  const oneTo = i => D.slice(0, i + 1).every(d => d.one);
  const read = ledTap(g, D.length, x, i => [s('circle', {class: 'sj-ldmkc', cx: f(x(i)), cy: f(y(D[i].cumCost)), r: 6}), s('circle', {class: 'sj-ldmkv' + (D[i].cumVal < D[i].cumCost ? ' sj-lddn' : ''), cx: f(x(i)), cy: f(y(D[i].cumVal)), r: 7})],
    i => ({text: (mday(D[i].day) ?? D[i].day) + '까지 산 돈 ' + won(D[i].cumCost) + ' · 그 돈의 지금 값 ' + won(D[i].cumVal) + ' · ' + ledRes(D[i].cumCost, D[i].cumVal, oneTo(i)),
      data: {day: D[i].day, cost: Math.round(D[i].cumCost), val: Math.round(D[i].cumVal)}}), 'sj-ldreadc');
  return [g, read];
}
function ledBars(L) {
  const D = L.days, hi = Math.max(1, ...D.map(d => Math.max(d.cost, d.val))) * 1.08, f = v => Math.round(v * 10) / 10, n = D.length, slot = (LDW - 2 * LDP) / Math.max(1, n), bw = Math.min(34, slot * 0.6);
  const y = v => LDH - LDP - (LDH - 2 * LDP) * v / hi, g = s('svg', {class: 'sj-ldb sj-ldtap', viewBox: `0 0 ${LDW} ${LDH}`, 'aria-hidden': 'true', focusable: 'false'}), cxOf = i => LDP + slot * (i + 0.5);
  g.append(s('path', {class: 'sj-ld0', d: `M${LDP} ${f(y(0))}H${LDW - LDP}`}));
  D.forEach((d, i) => { const cx = cxOf(i);
    g.append(s('rect', {class: 'sj-ldbar', x: f(cx - bw / 2), y: f(y(d.cost)), width: f(bw), height: f(Math.max(1, y(0) - y(d.cost))), rx: 3}));
    g.append(s('circle', {class: 'sj-lddot' + (d.val < d.cost ? ' sj-lddn' : ''), cx: f(cx), cy: f(y(d.val)), r: 5})); });
  const read = ledTap(g, n, cxOf, i => [s('rect', {class: 'sj-ldmkb', x: f(cxOf(i) - bw / 2 - 3), y: f(y(D[i].cost) - 3), width: f(bw + 6), height: f(Math.max(1, y(0) - y(D[i].cost)) + 3), rx: 5})],
    i => ({text: (mday(D[i].day) ?? D[i].day) + ' · 그날 산 돈 ' + won(D[i].cost) + ' · 그것의 지금 값 ' + won(D[i].val) + ' · ' + ledRes(D[i].cost, D[i].val, D[i].one),
      data: {day: D[i].day, cost: Math.round(D[i].cost), val: Math.round(D[i].val)}}), 'sj-ldreadb');
  return [g, read];
}
const ledSt = (cost, val, one) => (one ? 'one' : Math.round(val - cost) > 0 ? 'up' : Math.round(val - cost) < 0 ? 'dn' : 'eq');
/** 장부 맨 위 칸 「100원을 넣었다면」(주문 1123-2358 · 1124-0226 · 1124-0336 — 사장님 2026-11-24(서울) 03:35 「너 말이 글이 헷갈리게 어렵게 표현하고 있어 바보도 알수 있게 해」 · 03:36 「그래 더 쉽게 해」)
 *  장부 머리 「늘고 줆」 바로 아래 — 큰 세 줄(우리 장부는 지금 ○원이에요 · 모든 회사에 나눠 넣었으면 ○원이에요 · 우리가 ○원 더 많아요) · 사고 나서 며칠 뒤? · 가장 나빴던 날 · 아직 일러요
 *  한 줄에 한 가지 · 원 단위 · 만든 이름 0 · 「%」 0 · 줄어든 것을 숨기지 않음 */
function judgeBox(RW, tt) {
  const J = judgeOf(RW, tt), L3 = judgeLines(J), SA = sameAgeOf(RW);
  const items = [['사고 나서 며칠 뒤?', SA.map(sameText)],
    ['가장 나빴던 날', J.deep ? (mday(J.deep.day) ?? J.deep.day) + ', ' + Math.round(J.deep.r) + '원이에요.' : '아직 몰라요.'],
    ['아직 일러요', J.early ? '아직 ' + J.days + '일치뿐이에요. ' + JUDGE_DAYS + '일치가 모일 때까지 지켜봐야 해요.' : J.days + '일치가 모였어요.']];
  return h('div', {class: 'sj-judge', role: 'group', 'aria-label': '100원을 넣었다면', 'data-rule': J.rule, 'data-st': J.st ?? 'none', 'data-r': J.r === null ? '' : String(Math.round(J.r)),
    'data-rm': J.rm === null ? '' : String(Math.round(J.rm)), 'data-d': J.d === null ? '' : String(J.d), 'data-n': String(J.n), 'data-deep': J.deep ? J.deep.day + ' ' + Math.round(J.deep.r) : '',
    'data-days': String(J.days), 'data-early': J.early ? '1' : '0'},
    h('p', {class: 'sj-jk', text: '100원을 넣었다면'}),
    h('p', {class: 'sj-jbig', 'data-say': '', text: L3.ours}),
    h('p', {class: 'sj-jbig', text: L3.all}),
    L3.cmp ? h('p', {class: 'sj-jbig sj-jcmp', text: L3.cmp}) : null,
    h('ul', {class: 'sj-jl'}, ...items.map(([k, v]) => h('li', Array.isArray(v) ? {class: 'sj-jsame', 'data-same': SA.map(x => x.k + ':' + (x.n ? Math.round(x.r) : '') + ':' + (x.n && x.rm !== null ? Math.round(x.rm) : '')).join('|')} : {},
      h('b', {text: k}), Array.isArray(v) ? h('span', {class: 'sj-jsv'}, ...v.map(t => h('span', {class: 'sj-jsl', text: t}))) : h('span', {text: v})))),
    h('p', {class: 'sj-jn', text: '「모든 회사」는 이 사이트가 늘 보는 튼튼한 회사들을 다 합친 거예요.'}));
}
const ledRes = (cost, val, one) => (one ? SAID.one : moved(val - cost));
export async function vLedger(X) {
  const [D, T, {S}] = await Promise.all([X.get(DST), load21(X.get), X.base()]), G = await g36Of(X, T), nameOf = k => G.name[k] ?? kNo(k) + '번째 꾀';
  if (!D || !Array.isArray(D.buys) || !Array.isArray(D.kinds)) return missPage(X, '기록장', '돈 셈 기록장을 받지 못했어요. 잠시 뒤 다시 열어 주세요.', true);
  const q = Number.isFinite(D.qty) ? D.qty : 10, RW = settleRows(D), L = ledgerOf(RW, q), TT = L.T, st = TT.days ? ledSt(TT.cost, TT.val, TT.one) : 'none', first = L.days[0]?.day ?? null, miss = missOf(D); // 못 센 수 = 돈 셈과 한 셈(주문 1203-0144)
  const dn = L.cos.filter(c => !c.one && Math.round(c.val - c.cost) < 0).sort((a, b) => (a.val - a.cost) - (b.val - b.cost)), last = L.days[L.days.length - 1] ?? null;
  const filtSec = () => { // 거르개 열여덟(주문 1120-1817 · 사장님 18:17 「날짜별 이익별 꾀별 많은순 수익율 필터를 18가지로 … 잡스라면」) — 묶음 넷 · 고르면 아래 줄이 바로 바뀜 · 처음은 손실 먼저
    const P = {...LEDGER_PICK0}, chips = [], list = h('div', {class: 'sj-ldlist', 'aria-live': 'polite'}), sum = h('p', {class: 'sj-ldsum'}), mk = h('p', {class: 'sj-ldmk'});
    // 고른 것 기억(주문 1120-1935 · 사장님 19:35 「어 그렇게 해」 — 「거르개에서 고른 것을 다음에 열어도 그대로 두게 할까요?」의 답) — 이 휴대폰에만 · 못 읽으면 처음대로(줄어든 돈 먼저)
    try { const sv = JSON.parse(localStorage.getItem(LDK) ?? 'null'); if (sv && typeof sv === 'object') for (const g of Object.keys(LEDGER_PICK0)) if (typeof sv[g] === 'string') P[g] = sv[g]; } catch { /* 저장소 없음 */ }
    Object.assign(P, ledgerView([], P).pick); // 모르는 값은 처음 값으로
    const keepP = () => { try { localStorage.setItem(LDK, JSON.stringify(P)); } catch { /* 저장소 없음 — 이번만 */ } };
    const press = () => { for (const c of chips) c.setAttribute('aria-pressed', P[c.dataset.g] === c.dataset.v ? 'true' : 'false'); };
    const lab = (L, v) => (L.find(x => x[0] === v) ?? L[0])[1];
    const r100 = x => (x.cost > 0 ? (100 * x.val / x.cost).toFixed(1).replace(/\.0$/, '') + '원' : '?');
    const row = (x, kind) => { const st = ledSt(x.cost, x.val, x.one), isK = kind === 'k';
      return h('li', {class: 'sj-ldr', 'data-key': x.key, 'data-st': st},
        h('a', {class: 'sj-lda', href: isK ? '#/k/' + x.key : '#/c/' + x.key}, isK ? h('b', {text: nameOf(x.key)}) : h('b', {'data-proper': '', text: x.name}), h('i', {'aria-hidden': 'true', text: '›'})),
        h('p', {class: 'sj-ldv'}, h('span', {text: (kind === 'day' ? x.times * q + '주 · 꾀 ' + x.times + '가지' : x.days + '날 · ' + x.times + '번 · ' + x.times * q + '주') + ' · 산 돈 ' + won(x.cost) + ' → 지금 ' + won(x.val)}),
          h('span', {class: 'sj-res', 'data-st': st}, shapeI(st), h('span', {text: ledRes(x.cost, x.val, x.one) + (x.one ? '' : ' · 100원이 ' + r100(x))})))); };
    const draw = () => {
      const V = ledgerView(RW, P), T = V.T, n = V.groups ? V.groups.reduce((s, g) => s + g.items.length, 0) : V.items.length;
      sum.textContent = [lab(LEDGER_VIEWS, P.view), lab(LEDGER_SPANS, P.span), lab(LEDGER_RES, P.res), lab(LEDGER_SORTS, P.sort)].join(' · ') + ' — '
        + (V.groups ? V.groups.length + '날 · ' + n + '줄' : P.view === 'k' ? '꾀 ' + n + '가지' : '회사 ' + n + '곳') + (n ? ' · 산 돈 ' + won(T.cost) + ' → 지금 ' + won(T.val) : '')
      ; mk.textContent = n ? judgeTail(T) : ''; mk.hidden = !mk.textContent; mk.setAttribute('data-mk', mk.textContent); // 모든 회사와 견줌(주문 1123-2358 · 1124-0336 쉬운 말 — 거르개를 고를 때마다 · 한 줄에 한 가지)
      for (const [k, v] of Object.entries(P)) list.setAttribute('data-' + k, v);
      list.setAttribute('data-n', String(n)); list.setAttribute('data-cost', String(Math.round(T.cost))); list.setAttribute('data-val', String(Math.round(T.val)));
      if (!n) { list.replaceChildren(h('p', {class: 'sj-tnone', text: '고른 거르개에 맞는 줄이 없어요. 억지로 채우지 않았어요.'})); return; }
      if (V.groups) { const op = Math.max(0, V.groups.findIndex(g => g.items.some(x => !x.one))); // 처음 펼친 날 = 값이 움직인 가장 새 날(마지막 날은 아직 하루치뿐일 때가 많음)
        list.replaceChildren(...V.groups.map((g, i) => { const gs = ledSt(g.cost, g.val, g.items.every(x => x.one));
        return h('details', {class: 'sj-ldd', 'data-day': g.day, 'data-n': String(g.items.length), 'data-st': gs, open: i === op || null},
          h('summary', {}, h('span', {class: 'sj-ldds'}, h('b', {text: mday(g.day) ?? g.day}), h('span', {text: '회사 ' + g.items.length + '곳 · ' + g.times + '번 · 산 돈 ' + won(g.cost)})),
            h('span', {class: 'sj-res', 'data-st': gs}, shapeI(gs), h('span', {text: ledRes(g.cost, g.val, gs === 'one')})), chev()),
          ...fold7(h('ol', {class: 'sj-ldl'}, ...g.items.map(x => row(x, 'day'))), (o, n) => '나머지 ' + (n - o) + '줄 더 보기', 20)); })); return; }
      const TOP = 40, xs = V.items;
      list.replaceChildren(h('ol', {class: 'sj-ldl sj-ldl1'}, ...xs.slice(0, TOP).map(x => row(x, P.view))),
        xs.length > TOP ? h('details', {class: 'sj-drawer sj-ldmore'}, h('summary', {}, h('span', {class: 'sj-s1', text: '나머지 ' + (xs.length - TOP) + '줄도 펼치기'}), chev()), h('ol', {class: 'sj-ldl'}, ...xs.slice(TOP).map(x => row(x, P.view)))) : null);
    };
    const grp = (g, label, opts) => h('div', {class: 'sj-ldfg', role: 'group', 'aria-label': label + ' — ' + opts.length + '가지', 'data-g': g}, h('p', {class: 'sj-ldfl', text: label}),
      h('div', {class: 'sj-ldcs'}, ...opts.map(([v, t]) => { const b = h('button', {class: 'sj-ldchip', type: 'button', 'data-g': g, 'data-v': v, 'aria-pressed': P[g] === v ? 'true' : 'false', text: t});
        b.addEventListener('click', () => { P[g] = v; press(); keepP(); draw(); }); chips.push(b); return b; })));
    const reset = h('button', {class: 'sj-ldreset', type: 'button', 'aria-label': '거르개를 처음대로 — 날짜별 · 모두 · 모두 · 줄어든 돈 먼저', text: '처음대로'});
    reset.addEventListener('click', () => { Object.assign(P, LEDGER_PICK0); press(); keepP(); draw(); });
    const sec = h('section', {class: 'sj-sec sj-ldf', 'aria-label': '거르개 열여덟', 'data-rule': 'ledger-filter-v1'},
      head('거', '둘째 장', h('h2', {class: 'sj-h2'}, h('span', {class: 'sj-brush', text: '거르개 열여덟'}))),
      h('p', {class: 'sj-rule', text: '보기, 동안, 결과, 차례에서 하나씩 골라요. 고르면 아래 줄이 바로 바뀌어요. 고른 것은 이 휴대폰이 기억해요. 다음에 열어도 그대로예요. 처음에는 줄어든 돈이 큰 것부터 보여요. 줄어든 것도 숨기지 않아요.'}),
      grp('view', '보기', LEDGER_VIEWS),
      h('details', {class: 'sj-drawer sj-ldfmore', 'data-n': String(LEDGER_SPANS.length + LEDGER_RES.length + LEDGER_SORTS.length)}, h('summary', {}, h('span', {class: 'sj-s1', text: '거르개 더 보기 — 동안 · 결과 · 차례'}), chev()), // 자주 쓰는 「보기」 셋만 펼치고 나머지 열다섯은 서랍(주문 1127-1922 · 일꾼 100명 다음 정리 ①) · 고른 것은 아래 한 줄에 늘 보임
        grp('span', '동안', LEDGER_SPANS), grp('res', '결과', LEDGER_RES), grp('sort', '차례', LEDGER_SORTS)),
      h('div', {class: 'sj-ldsumr'}, sum, reset), mk, list, endSeal('거'));
    draw(); return sec;
  };
  const findSec = () => { // 장부에서 회사 찾기(주문 1120-1804) — 이름 · 번호를 쓰면 그 회사를 산 날을 모두(날 · 꾀 · 주 · 산 값 → 지금)
    const inp = h('input', {class: 'sj-findi sj-ldfi', type: 'search', name: 'q', placeholder: '회사 이름이나 번호', 'aria-label': '기록장에서 회사 찾기 — 이름이나 번호', enterkeyhint: 'search', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false'});
    const base = '이 기록장에 적힌 회사 ' + NF.format(TT.cos) + '곳에서 찾아요. 한 글자만 써도 찾아요.', note = h('p', {class: 'sj-findn', text: base}), out = h('div', {class: 'sj-ldfo', 'aria-live': 'polite'});
    const one = c => { const ts = tradesOf(RW, c.code), cs = ledSt(c.cost, c.val, c.one);
      return h('div', {class: 'sj-ldfc', 'data-code': c.code, 'data-n': String(ts.length)},
        h('a', {class: 'sj-lda', href: '#/c/' + c.code}, h('b', {'data-proper': '', text: c.name}), h('i', {'aria-hidden': 'true', text: '›'})),
        h('p', {class: 'sj-ldv'}, h('span', {text: c.days + '날 · ' + c.times + '번 · ' + c.qty + '주 · 산 돈 ' + won(c.cost) + ' → 지금 ' + won(c.val)}),
          h('span', {class: 'sj-res', 'data-st': cs}, shapeI(cs), h('span', {text: ledRes(c.cost, c.val, c.one)}))),
        h('ol', {class: 'sj-ldt'}, ...ts.map(t => h('li', {'data-day': t.day, 'data-k': t.k}, h('b', {text: mday(t.day) ?? t.day}),
          h('span', {text: '「' + nameOf(t.k) + '」 · ' + q + '주 · 산 값 ' + won(t.buy) + ' → 지금 ' + won(t.now)})))));
    };
    const run = () => { const v = inp.value.trim(); if (!v) { out.replaceChildren(); note.textContent = base; return; }
      const hits = ledFind(L, v); out.replaceChildren(...hits.map(one)); note.textContent = hits.length ? '이 회사를 산 날을 모두 적었어요. 오래된 날이 위에 있어요.' : '「' + v + '」 — 이 장부에는 없는 회사예요.'; };
    inp.addEventListener('input', run);
    const form = h('form', {class: 'sj-findf', role: 'search', 'aria-label': '기록장에서 회사 찾기'}, inp);
    form.addEventListener('submit', e => { e.preventDefault(); run(); });
    return h('section', {class: 'sj-sec sj-ldfind', 'aria-label': '기록장에서 회사 찾기', 'data-n': String(TT.cos)},
      head('찾', '이름으로', h('h2', {class: 'sj-h2'}, h('span', {class: 'sj-brush', text: '회사로 찾기'}))), form, note, out, endSeal('찾'));
  };
  const kids = [
    pageHead({kick: '가짜 돈 기록장 · 꾀가 산 모든 회사', h1: '기록장', seal: '장', sealDn: st === 'dn', pic: h('figure', {class: 'sj-ink sj-herofig'}, meanCap(PM.ledger, 'figcaption'), heroPic('ledger')),
      say: (first ? mday(first) + '부터 날마다 적었어요. ' : '날마다 적었어요. ') + '서른여섯 꾀가 고른 회사를 ' + q + '주씩 샀다고 쳤어요. ' + (miss ? '값이 없어 못 센 것이 ' + NF.format(miss) + '번 있어요.' : '하루도 빠짐없이 적었어요. 값이 없어 못 센 것은 없어요.') + ' 진짜 돈이 아니에요. 돈이 줄어든 것도 숨기지 않아요.', // 「빠짐없이」는 못 센 것이 0일 때만(주문 1203-0144)
      more: [h('dl', {class: 'sj-money sj-money-big', 'data-st': st}, h('dt', {text: '산 돈'}), h('dd', {text: won(TT.cost)}), h('dt', {text: '지금'}), h('dd', {text: TT.days ? won(TT.val) : SAID.none})),
        h('p', {class: 'sj-res sj-res-big', 'data-st': st}, shapeI(st), h('b', {text: TT.days ? ledRes(TT.cost, TT.val, TT.one) : SAID.none})),
        TT.days ? judgeBox(RW, D.tt) : null, // 판정 한 줄(주문 1123-2358) — 시장과 나란히 · 가장 깊이 빠진 때 · 아직 일러요
        h('p', {class: 'sj-loss', 'data-say': '', text: dn.length ? '돈이 줄어든 회사는 ' + dn.length + '곳이에요. 가장 많이 줄어든 회사는 「' + dn[0].name + '」로, ' + won(dn[0].cost - dn[0].val) + ' 줄었어요.' : '아직 돈이 줄어든 회사는 없어요.'}),
        h('p', {class: 'sj-note', text: (first ? mday(first) + '부터 · ' : '') + '산 날 ' + TT.days + '일 · 산 횟수 ' + NF.format(TT.buys) + '번 · 회사 ' + NF.format(TT.cos) + '곳' + (miss ? ' · 값이 없어 못 센 ' + NF.format(miss) + '번' : '')}), // 돈 셈 작은 줄과 같은 꼴(주문 1203-0144)
        twoSumSec(sellSum(D), 'buy')]}), // 두 셈 띠 — 이 쪽 = 사기만 셈(주문 1202-1655)
    TT.cos ? findSec() : null, // 장부에서 회사 찾기(주문 1120-1804) — 머리 바로 아래
    h('section', {class: 'sj-sec sj-ldg', 'aria-label': '날마다 산 돈', 'data-rule': L.rule, 'data-days': String(TT.days), 'data-cost': String(Math.round(TT.cost)), 'data-val': String(Math.round(TT.val))},
      head('돈', '첫째 장', h('h2', {class: 'sj-h2'}, h('span', {class: 'sj-brush', text: '날마다 산 돈'}))),
      TT.days ? h('p', {class: 'sj-rule sj-ldtip', text: '꺾은선이나 막대를 누르면 그날 숫자가 아래에 떠요. 손가락으로 옆으로 끌어도 돼요.'}) : null,
      TT.days ? h('figure', {class: 'sj-ldfig', 'aria-label': '지금까지 산 돈과 그 돈의 지금 값 꺾은선 · 산 돈 ' + won(TT.cost) + ' · 지금 ' + won(TT.val) + ' · 누르면 그날 숫자'}, ledCum(L),
        h('figcaption', {}, h('span', {class: 'sj-ldk sj-ldkc', text: '점선 = 지금까지 산 돈 ' + won(TT.cost)}), h('span', {class: 'sj-ldk sj-ldkv', text: '실선 = 그 돈의 지금 값 ' + won(TT.val)}))) : null,
      TT.days ? h('figure', {class: 'sj-ldfig', 'aria-label': '날마다 산 돈 막대 · 점은 그날 산 것의 지금 값 · 막대를 누르면 그날 숫자'}, ledBars(L),
        h('figcaption', {}, h('span', {text: '막대 = 그날 산 돈'}), h('span', {text: '점 = 그날 산 것의 지금 값'}), h('span', {text: (mday(first) ?? '') + ' → ' + (mday(last?.day) ?? '')}))) : null,
      TT.days ? null : h('p', {class: 'sj-tnone', text: SAID.none}),
      endSeal('돈')),
    TT.days ? filtSec() : null, // 거르개 열여덟(주문 1120-1817) — 날마다 · 회사마다 줄을 한곳에
    h('p', {class: 'sj-safe sj-sec', text: '가짜 돈으로 지난 기록을 적은 기록장이에요. 앞날을 맞히지 않고, 사고팔기를 권하지 않아요.'}),
    recEnd(D, T, S)]; // 끝 칸 = 한눈에 · 돈 셈과 한 틀(주문 1202-2259)
    return frame({title: '기록장', page: 'ledger', kids, tab: 4, rec: 2, lc: X.cur?.()?.code ?? null, next: {href: '#/r/t', label: '꾀마다 돈 셈은 어떻게 됐을까?'}, when: D});
}

/* ── 오름 날수(#/l/d · 장부 옆 · 주문 1124-0432 — 사장님 2026-11-24(서울) 04:32 「어 그래」(물음 「이 분석 창을 사이트 장부 옆에 넣어 볼까요?」의 답) · 04:39 「1시간내에 작업 마무리해」
   분석 주문 1124-0354(03:54 「이런 하락 장에서 … 상승하는 꾀들이 대체 몇일이나 지속 되는지 … 몬테카를로 방식과 소거법 … 36가지의 도표」)
   내리는 시장인 날 꾀가 고른 일곱 회사가 다음 장날 올랐으면 산 값 위에 며칠 머물렀는지 · 아무렇게나 고른 일곱과 견줌 · 하나씩 빼 보기
   셈 scripts/atlas11/next/su21_fall.py → su/data/su21-fall.json · 지난 기록만 · 앞날을 맞히지 않음 · 사고팔기를 권하지 않음 · 「%」 0 ── */
const FALLD = '/su/data/su21-fall.json';
const okFall = F => !!F && F.rule === 'fall36-v1' && Array.isArray(F.rows) && F.rows.length === 36 && !!F.steps && !!F.rand && Array.isArray(F.rand.share);
const dn1 = v => (v == null ? '?' : String(Math.round(v * 10) / 10));
/* 머스크 판(주문 1124-1625 · 사장님 2026-11-24(서울) 16:25 「분석이 직관적이지 않고 그래 … 에이전트 100명 만들어서 공부 한뒤 머스크라면 어떻게 만들 것인지 해서 만들어」 · 16:29 「1시간안에 작업 다 해」)
   에이전트 100명 공부 → 지운 것: 하나씩 빼 보기 칸 · 띠와 점 그림 · 막대 다섯 칸 서른여섯 장
   남긴 것: 물음 하나 · 답 하나(가운데 날 「절반은 ○일 안에」 — 잣대 먼저) · 그림 하나(열 번 가운데 몇 번이 아직 산 값 위 — 점 열 개 두 줄 · 이 꾀 대 아무렇게나) · 꾀 고르기 하나 · 꾀 목록(무리별 · 제○계 차례) · 접힌 「어떻게 셌나요?」
   무리 = 두 번 견줘 두 번 다 같은 쪽일 때만 「뚜렷하게」(sure) — 한 줄 답과 목록이 같은 수 */
const FALL_DAYS = ['이틀째', '닷새째', '열흘째', '스무 날째'];
/** 산 날 뒤 이틀째 · 닷새째 · 열흘째 · 스무 날째에도 산 값 위였던 몫(열 번에 몇 번) — 칸 b = [1일 · 2~4일 · 5~9일 · 10~19일 · 스무 날 내내] */
const svOf = (b, n) => [1, 2, 3, 4].map(k => (n ? Math.round(10 * b.slice(k).reduce((x, y) => x + y, 0) / n) : 0));
const svRand = sh => [1, 2, 3, 4].map(k => Math.round(sh.slice(k).reduce((x, y) => x + y, 0)));
const dcOf = r => (r.cls === 'long' || r.cls === 'short' ? (r.sure ? r.cls : 'like') : r.cls);
const FALL_CO = ['long', 'like', 'short', 'few', 'none'];
const FALL_CLS = {long: '아무렇게나 고른 것보다 뚜렷하게 오래 버텼어요', like: '아무렇게나 고른 것과 뚜렷한 차이가 없었어요', short: '아무렇게나 고른 것보다 뚜렷하게 빨리 끝났어요', few: '오른 날이 적어 아직 가를 수 없어요', none: '사고판 주식 수 기록이 없어 셀 수 없어요'};
const FALL_GH = {long: '더 오래 버틴 꾀', like: '차이가 없던 꾀', short: '빨리 끝난 꾀', few: '아직 가를 수 없는 꾀', none: '셀 수 없는 꾀'};
/** 점 열 개 한 줄 — 칠한 점 = 아직 산 값 위 */
const dots10 = (n, cls) => h('span', {class: 'sj-fdots ' + cls, 'aria-hidden': 'true'}, ...Array.from({length: 10}, (_, i) => h('i', {class: i < n ? 'on' : 'off'})));
export async function vFall(X) {
  const [F, T, {S}] = await Promise.all([X.get(FALLD).catch(() => null), load21(X.get), X.base()]), G = await g36Of(X, T), nameOf = k => G.name[k] ?? kNo(k) + '번째 꾀';
  if (!okFall(F)) return missPage(X, '따져 보기', '따져 본 기록을 받지 못했어요. 잠시 뒤 다시 열어 주세요.', true);
  const st = F.steps, rd = F.rand, rows = F.rows, cnt = rows.filter(r => ['long', 'like', 'short'].includes(r.cls)).sort((a, b) => kNo(a.k) - kNo(b.k));
  const allB = cnt.reduce((a, r) => a.map((x, i) => x + r.b[i]), [0, 0, 0, 0, 0]), allN = cnt.reduce((a, r) => a + r.rose, 0), randSv = svRand(rd.share), nLike = st.counted - st.sureLong - st.sureShort;
  const pickOf = k => { const r = cnt.find(x => x.k === k);
    return r ? {k, name: kNo(k) + '번째 꾀 ' + nameOf(k), me: '이 꾀', sv: svOf(r.b, r.rose), n: r.rose, dc: dcOf(r), med: r.median} : {k: 'all', name: '꾀 ' + cnt.length + '가지 모두', me: '꾀 모두', sv: svOf(allB, allN), n: allN, dc: null, med: null}; };
  const ans = h('div', {class: 'sj-judge sj-fans', role: 'group', 'aria-label': '한 줄 답', 'data-rule': F.rule, 'data-rm': String(rd.median)},
    h('p', {class: 'sj-jk', text: '한 줄 답'}),
    h('p', {class: 'sj-fhero'}, h('span', {text: '오른 뒤 절반은 '}), h('b', {text: dn1(rd.median) + '일'}), h('span', {text: ' 안에 끝나요.'})),
    h('p', {class: 'sj-jn', text: '아무렇게나 고른 회사로 센 잣대예요.'}),
    h('p', {class: 'sj-jbig', text: '꾀 ' + st.counted + '가지 가운데 ' + nLike + '가지는 이 잣대와 뚜렷한 차이가 없었어요.'}),
    h('p', {class: 'sj-jbig', text: st.sureLong ? '뚜렷하게 더 오래 버틴 꾀는 ' + st.sureLong + '가지예요.' : '뚜렷하게 더 오래 버틴 꾀는 없었어요.'}),
    h('p', {class: 'sj-jbig', text: st.sureShort ? '뚜렷하게 빨리 끝난 꾀는 ' + st.sureShort + '가지예요.' : '뚜렷하게 빨리 끝난 꾀는 없었어요.'}));
  // 그림 하나 — 고른 꾀 대 아무렇게나 · 열 번 가운데 몇 번이 아직 산 값 위
  const sel = h('select', {class: 'sj-fsel', 'aria-label': '꾀 고르기'}, h('option', {value: 'all', text: '꾀 ' + cnt.length + '가지 모두'}),
    ...cnt.map(r => h('option', {value: r.k, text: kNo(r.k) + '번째 꾀 ' + nameOf(r.k)})));
  const box = h('div', {class: 'sj-fbox', 'aria-live': 'polite'});
  const draw = k => { const P = pickOf(k);
    box.replaceChildren(
      h('p', {class: 'sj-fpick', 'data-k': P.k, 'data-n': String(P.n), 'data-sv': P.sv.join(' '), 'data-rsv': randSv.join(' ')}, h('b', {text: P.name}), h('span', {text: ' 오른 날 ' + NF.format(P.n) + '번'})),
      h('ol', {class: 'sj-fdl'}, ...FALL_DAYS.map((w, i) => h('li', {class: 'sj-fd'},
        h('p', {class: 'sj-fdw', text: w + ', 열 번에 몇 번이 산 값 위?'}),
        h('p', {class: 'sj-fdr sj-fme'}, h('span', {class: 'sj-fdn', text: P.me}), dots10(P.sv[i], 'me'), h('b', {text: P.sv[i] + '번'})),
        h('p', {class: 'sj-fdr sj-frnd'}, h('span', {class: 'sj-fdn', text: '아무렇게나'}), dots10(randSv[i], 'rnd'), h('span', {class: 'sj-fdc', text: randSv[i] + '번'}))))),
      h('p', {class: 'sj-fverd', text: P.dc ? FALL_CLS[P.dc] + '.' : '꾀를 하나 고르면, 그 꾀가 아무렇게나 고른 것과 어땠는지 나와요.'})); };
  draw('all');
  sel.addEventListener('change', () => draw(sel.value));
  const picSec = h('section', {class: 'sj-sec sj-fpic', 'aria-label': '열 번 가운데 몇 번이 버텼나'},
    head('날', '첫째 장', h('h2', {class: 'sj-h2'}, h('span', {class: 'sj-brush', text: '열 번 가운데 몇 번이 버텼나'}))),
    h('p', {class: 'sj-rule', text: '점 열 개가 열 번이에요. 칠한 점이 산 값보다 아직 높은 것이에요. 꾀를 고르면 그림이 바뀌어요.'}),
    sel, box, endSeal('날'));
  // 꾀 목록 — 무리별 · 제○계 차례 · 누르면 위 그림이 그 꾀로
  const row = r => { const c = dcOf(r), go = ['long', 'like', 'short'].includes(c);
    const kids = [h('span', {class: 'sj-kno', text: kNo(r.k) + '번째'}), h('b', {text: nameOf(r.k)}), h('span', {class: 'sj-fw', text: go || (c === 'few' && r.median != null) ? '보통 ' + dn1(r.median) + '일' : c === 'few' ? '오른 날 ' + r.rose + '번' : '자료 없음'})]; // 적은 꾀도 날수(주문 1130-1128 · 사장님 2026-11-30(서울) 11:28 「이거 평균 일수 찾아내라」)
    if (!go) return h('div', {class: 'sj-frow sj-frow0', 'data-k': r.k, 'data-cls': c}, ...kids);
    const b = h('button', {type: 'button', class: 'sj-frow', 'data-k': r.k, 'data-cls': c}, ...kids);
    b.addEventListener('click', () => { sel.value = r.k; draw(r.k); picSec.scrollIntoView({behavior: 'smooth', block: 'start'}); });
    return b; };
  const listSec = h('section', {class: 'sj-sec sj-flist', 'aria-label': '꾀마다 보기', 'data-n': String(rows.length)},
    head('꾀', '둘째 장', h('h2', {class: 'sj-h2'}, h('span', {class: 'sj-brush', text: '꾀마다 보기'})), true),
    h('p', {class: 'sj-rule', text: '보통은 가운데 날이에요. 꾀를 누르면 위 그림이 그 꾀로 바뀌어요.'}),
    ...FALL_CO.map(c => { const rr = rows.filter(r => dcOf(r) === c).sort((a, b) => kNo(a.k) - kNo(b.k)); return rr.length ? h('div', {class: 'sj-fgrp', 'data-cls': c, 'data-n': String(rr.length)},
      h('h3', {class: 'sj-fgh', text: FALL_GH[c] + ' ' + rr.length + '가지'}), h('div', {class: 'sj-frows'}, ...rr.map(row))) : null; }),
    endSeal('꾀'));
  const how = h('section', {class: 'sj-sec sj-fhow'},
    h('details', {class: 'sj-drawer sj-how'}, h('summary', {}, h('span', {class: 'sj-s1', text: '어떻게 셌나요?'}), chev()),
      h('p', {class: 'sj-rule', text: '내리는 시장인 날만 셌어요. ' + day(F.fallFrom) + '부터 ' + day(F.fallTo) + '까지 ' + F.fallDays + '날이에요.'}),
      h('p', {class: 'sj-rule', text: '그날 꾀가 고른 일곱 회사를 봤어요. 다음 장날 오른 회사만 셌어요. 산 값보다 높은 채로 며칠 갔는지 셌어요.'}),
      h('p', {class: 'sj-rule', text: '같은 날 아무렇게나 고른 일곱 회사도 똑같이 셌어요. 이것이 견줄 잣대예요.'}),
      h('p', {class: 'sj-rule', text: '아무렇게나 고르기를 ' + NF.format(F.sims) + '번 해서 견줬어요. 붙어 있는 날을 빼고 한 번 더 견줬어요. 두 번 다 같은 쪽일 때만 뚜렷하다고 적었어요.'}),
      h('p', {class: 'sj-rule', text: '꾀 ' + st.counted + '가지를 한꺼번에 견줬어요. 그러면 우연으로도 ' + dn1(st.chance) + '가지쯤은 한쪽으로 나와요.'}),
      h('p', {class: 'sj-rule', text: '오른 날이 ' + F.minRose + '번이 안 되는 꾀가 ' + st.few + '가지예요. 이 꾀는 아직 가르지 않았어요.' + (st.none ? ' 사고판 주식 수 기록이 없는 꾀가 ' + st.none + '가지예요. 이 꾀는 셀 수 없었어요.' : '')}),
      F.vol?.from ? h('p', {class: 'sj-rule', text: '사고판 주식 수는 ' + day(F.vol.from) + '부터 받은 기록으로 셌어요.'}) : null));
  const kids = [
    pageHead({kick: '따져 보기 · 지난 기록', h1: '오른 꾀, 며칠 버틸까', seal: '날',
      say: '시장이 내리던 날들을 봤어요. 다음 날 오른 회사만 봤어요. 산 값보다 높게 며칠 갔는지 셌어요.', more: [ans]}),
    picSec, listSec, how,
    h('p', {class: 'sj-safe sj-sec', text: '지난 기록을 센 것이에요. 앞날을 맞히지 않고, 사고팔기를 권하지 않아요.'}),
    endSec(day(F.asOf), gotOf(S))];
  return frame({title: '따져 보기', page: 'fall', kids, tab: 4, rec: 4, lc: X.cur?.()?.code ?? null, next: {href: '#/l', label: '기록장도 볼까?'}});
}
export {chev};

/* ── 여러 꾀가 고른 회사(#/o · 주문 1120-0950 · 사장님 2026-11-20(마카오) 09:50 「36가지 종목 중 많이 추천된 순서대로 정리 … 별도의 분석 페이지 … 데이터 추적 시스템 … 꺾은선 그래프」)
   「추천 횟수」 = 그날 그 회사를 고른 꾀의 수(화면 글 「꾀 ○가지가 골랐어요」) · 날마다 기록은 정산 장부(올리기 작업이 장 끝난 날마다 적음 · 고치지 않음) · 오늘은 꾀 칸 자료
   줄마다 손실 먼저(한 달 가운데 가장 낮을 때 → 지금) · 차례는 고른 꾀 수(수익 차례 아님) · 「%」 0 · 앞날을 맞히지 않음 · 사고팔기를 권하지 않음 ── */
const PKC = ['sj-pkl1', 'sj-pkl2', 'sj-pkl3', 'sj-pkl4', 'sj-pkl5']; // 선 다섯 — 굵기 · 점선 모양이 서로 다름(색만으로 가르지 않음)
/** 날마다 고른 꾀 수 작은 꺾은선(회사 한 줄) — 바닥 = 0 · 끝 점 */
function pickSpark(n, hi) {
  const W = 120, H = 40, P = 5, m = Math.max(3, hi), f = v => Math.round(v * 10) / 10;
  const x = i => (n.length < 2 ? W / 2 : P + (W - 2 * P) * i / (n.length - 1)), y = v => P + (H - 2 * P) * (1 - v / m);
  const g = s('svg', {class: 'sj-pksp', viewBox: `0 0 ${W} ${H}`, width: W, height: H, 'aria-hidden': 'true', focusable: 'false'});
  g.append(s('path', {d: `M${P} ${f(y(0))}H${W - P}`, class: 'sj-pksp0'}));
  if (n.length > 1) g.append(s('polyline', {points: n.map((v, i) => f(x(i)) + ',' + f(y(v))).join(' '), class: 'sj-pksp1'}));
  g.append(s('circle', {cx: f(x(n.length - 1)), cy: f(y(n[n.length - 1])), r: 4, class: 'sj-pkspe'}));
  return g;
}
/** 많이 고른 다섯 곳의 날마다 꾀 수(큰 꺾은선) — 선마다 모양이 다름 · 이름은 그림 밖 글로 */
function pickChart(P) {
  const R = P.rows.slice(0, 5), n = P.days.length, W = 340, H = 190, PX = 14, PT = 12, PB = 14, hi = Math.max(3, ...R.flatMap(r => r.n)), f = v => Math.round(v * 10) / 10;
  const x = i => (n < 2 ? W / 2 : PX + (W - 2 * PX) * i / (n - 1)), y = v => PT + (H - PT - PB) * (1 - v / hi);
  const g = s('svg', {class: 'sj-pkc', viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true', focusable: 'false'});
  for (let v = 0; v <= hi; v += Math.max(1, Math.round(hi / 3))) g.append(s('path', {d: `M${PX} ${f(y(v))}H${W - PX}`, class: v ? 'sj-pkcg' : 'sj-pkc0'}));
  R.forEach((r, j) => { if (n > 1) g.append(s('polyline', {points: r.n.map((v, i) => f(x(i)) + ',' + f(y(v))).join(' '), class: PKC[j]}));
    g.append(s('circle', {cx: f(x(n - 1)), cy: f(y(r.n[n - 1])), r: 4.5, class: PKC[j] + 'e'})); });
  return h('div', {class: 'sj-pkcbox', 'data-days': String(n)},
    h('p', {class: 'sj-pkch', text: '그림 뜻 · 선 하나가 회사 하나예요. 위로 갈수록 많은 꾀가 골랐어요.'}), g,
    h('p', {class: 'sj-pkcd', 'aria-hidden': 'true'}, h('span', {text: mday(P.days[0]) ?? ''}), h('span', {text: mday(P.days[n - 1]) ?? ''})),
    h('ul', {class: 'sj-pkcl'}, ...R.map((r, j) => h('li', {'data-j': String(j + 1)}, h('i', {class: 'sj-pkck ' + PKC[j] + 'k', 'aria-hidden': 'true'}), h('span', {'data-proper': '', text: r.name}), h('span', {text: ' · 오늘 꾀 ' + r.now + '가지'})))),
    n < 2 ? h('p', {class: 'sj-note', text: '아직 하루치예요. 장이 끝난 날마다 한 점씩 늘어요.'}) : null);
}
/* ── 사고팔 탭(주문 1128-1501 · 사장님 2026-11-28(서울) 15:01 「가운데 테이블 … 두 개의 탭」 · 16:09 「꾀 옆 그리고 멈춤 사이에 탭을 만들어 그곳에 넣어」 · 16:11 「7개 종목만 사는 게 아니라 꾀별로 다 사는 거잖아 … 이것부터 정의하고」)
 *  살 차례 = 주문 1128-2046(20:46 「앞으로 매수 조건을 꾀가 5가지 이상만 있는 조건에 종목을 매수 한다」 · 21:31 「맞아」) — 같은 날 서른여섯 꾀 가운데 다섯 이상이 고른 회사만 · 그 회사를 고른 꾀마다 10주씩(꾀 여섯이면 60주)
 *    · 11월 30일부터 장날 오후 1시 값으로 고른 꾀(정산 su21-settle.json noon · 주문 1129-0018 · 거래량 꾀 다섯 뺌)에서 꾀 다섯 이상 회사를 그날 종가로 삼 · 오후 2시 카톡 · 고른 꾀가 많은 회사부터 · 줄마다 고른 꾀 이름 · 회사를 누르면 「왜 사?」
 *  팔 차례 = 장부가 들고 있는 것 가운데 다음 장날이 정한 날인 것 모두(그날 종가로 팖 · sell-v1) · 88원 이하로 마치면 정한 날 전이라도 팖 — 회사마다 지금 값 · 낮은 것부터(손실 먼저)
 *    · 꾀 묶음마다 「왜 팔아요?」(주문 1129-0724 · 사장님 2026-11-29(서울) 07:24 「왜 매도 하는지 그 이유를 기재해」 — sellWhy · 산 날 · 며칠째 · 정한 날이 나온 지난 기록 · 그래서) */
const dv = r => h('b', {class: 'sj-dv', 'data-m': r > 100.04 ? 'up' : r < 99.95 ? 'dn' : 'eq', text: w100(r / 100 - 1)});
const NUMW = Object.freeze({3: '셋', 4: '넷', 5: '다섯', 6: '여섯', 7: '일곱', 8: '여덟', 9: '아홉'});
export {BUY5}; // 한 곳(su-buy-core.js · 주문 1202-2048) — 옛 줄: 주문 1130-1529 — 12월 1일 오후 1시 고르기부터 꾀 셋 이상(su21_settle.mjs BUY3_FROM · BUY3_NEED) // su21_settle.mjs BUY5_FROM · BUY5_NEED · BUY5_ON 과 같음(정산 자료 buy5 가 있으면 그것) · on noon = 오후 1시에 고른 회사를 그날 종가로(주문 1129-0018)
/** 오후 1시 꾀(정산 자료 noon 가장 늦은 날) → buy5Of 가 받는 꼴 {kinds, name, lists} · 회사 이름은 정산 자료 co */
export function noonOf(D, g) {
  const days = D?.noon && typeof D.noon === 'object' && !Array.isArray(D.noon) ? Object.keys(D.noon).filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d) && D.noon[d]?.g).sort() : [], day = days.at(-1) ?? null;
  if (!day || !g || !Array.isArray(g.kinds)) return null;
  const r = D.noon[day], nm = c => (Array.isArray(D.co?.[c]) && typeof D.co[c][0] === 'string' && D.co[c][0].trim() ? D.co[c][0].trim() : c);
  return {day, hm: typeof r.hm === 'string' ? r.hm : null, kn: Object.values(r.g).filter(L => Array.isArray(L) && L.length).length, g: {kinds: g.kinds, name: g.name, lists: Object.fromEntries(Object.entries(r.g).map(([k, cs]) => [k, (Array.isArray(cs) ? cs : []).map(c => ({code: String(c), name: nm(String(c))}))]))}};
}
const hmSay = hm => { const m = /^(\d{2}):(\d{2})$/.exec(hm ?? ''); if (!m) return '1시'; const h = +m[1] % 12 || 12; return h + '시' + (+m[2] ? ' ' + (+m[2]) + '분' : ''); };
export function buy5Of(g, need = BUY5.need) {
  if (!g || !Array.isArray(g.kinds)) return null;
  const by = new Map();
  for (const k of g.kinds) {
    if (!/^g(0[1-9]|[12]\d|3[0-6])$/.test(k) || typeof g.name?.[k] !== 'string') continue;
    const seen = new Set();
    for (const c of Array.isArray(g.lists?.[k]) ? g.lists[k] : []) {
      const code = String(c?.code ?? ''); if (!/^[0-9A-Z]{6}$/.test(code) || seen.has(code)) continue; seen.add(code);
      (by.get(code) ?? by.set(code, {code, name: typeof c?.name === 'string' && c.name.trim() ? c.name.trim() : code, ks: []}).get(code)).ks.push(k);
    }
  }
  const G = [...by.values()].filter(x => x.ks.length >= need).sort((a, b) => b.ks.length - a.ks.length || (a.code < b.code ? -1 : 1));
  return {G, n: G.reduce((a, x) => a + x.ks.length, 0), all: by.size, need};
}
export function sellGroups(D) {
  const sl = D?.sell, B = D?.buys, K = D?.kinds; if (!sl || !Array.isArray(sl.s) || !Array.isArray(B) || !Array.isArray(K)) return null;
  const by = new Map(), C = []; let hold = 0;
  // 다음 장날이 며칠째 — 셈이 닿은 마지막 장날(sell.to · 판 날 뒤 장 중 그날일 수 있음) 다음 장날 = 장날 줄(sell.px.d)에서 산 날부터 센 날수(주문 1204-0557) · 옛 자료는 가장 늦은 종가 날 다음(x[3] + 1)
  const PD = Array.isArray(sl.px?.d) ? sl.px.d : [], iTo = PD.indexOf(sl.to ?? D.asOf), kNext = (b, x) => { const i0 = PD.indexOf(b[0]); return iTo >= 0 && i0 >= 0 && i0 <= iTo ? iTo + 1 - i0 : Number.isInteger(x[3]) ? x[3] + 1 : null; };
  B.forEach((b, i) => { const x = sl.s[i], k = Array.isArray(b) ? K[b[1]] : null; if (!Array.isArray(x) || x[0] !== 'h' || !(b[3] > 0) || !fin(x[2]) || !/^g(0[1-9]|[12]\d|3[0-6])$/.test(String(k))) return; hold++;
    const nm = Array.isArray(D.co?.[b[2]]) && typeof D.co[b[2]][0] === 'string' ? D.co[b[2]][0] : b[2];
    if (x[5] === 'c' || x[5] === 'd' || x[5] === 'v') { C.push({code: b[2], name: nm, r: x[2] / b[3] * 100, d: b[0], k, due: x[5]}); return; } // v = 「내릴 것 같다」(주문 1205-2005) // 다음 장날 9시 시초가에 마저 팖(88원 줄 밑으로 끝남 · 정한 날 시초가 없음 — 주문 1204-0557)
    const n = Number.isInteger(sl.days?.[k]) ? sl.days[k] : null; if (n == null || kNext(b, x) !== n) return;
    (by.get(k) ?? by.set(k, []).get(k)).push({code: b[2], name: nm, r: x[2] / b[3] * 100, d: b[0]}); });
  const baseOf = k => (['own', 'vol', 'few'].includes(sl.base?.[k]) ? sl.base[k] : null); // 정한 날의 바탕(정산 자료 sell.base · 주문 1129-0724)
  const G = [...by.entries()].map(([k, L]) => ({k, n: sl.days[k], base: baseOf(k), L: L.sort((a, b) => a.r - b.r || (a.code < b.code ? -1 : 1))})).sort((a, b) => a.L[0].r - b.L[0].r || (a.k < b.k ? -1 : 1));
  return {G, n: G.reduce((a, x) => a + x.L.length, 0), hold, C: C.sort((a, b) => a.r - b.r || (a.code < b.code ? -1 : 1)), CC: [...C.reduce((m, c) => { const o = m.get(c.code); if (o) o.n++; else m.set(c.code, {...c, n: 1}); return m; }, new Map()).values()], asOf: sl.to ?? D.asOf ?? null, rand: Number.isInteger(sl.rand) ? sl.rand : null, basis: sl.basis && typeof sl.basis === 'object' ? sl.basis : null};
}
/** 팔 차례 「왜 팔아요?」(주문 1129-0724 · 사장님 2026-11-29(서울) 07:24 「왜 매도 하는지 그 이유를 기재해」)
 *  파는 날을 정한 법은 목록 위 한 칸(SELL_HOW) · 꾀 묶음마다 두 문장 = 산 날과 다음 장날이 며칠째 · 그 날수가 나온 까닭(정산 자료 sell.base · rand)
 *  정한 날 = 장부 규칙 sell-v1(분석 su21-fall.json fall36-v1 의 굳힌 판 sell.basis · 시장이 내리던 날 · 다음 장날 오른 때 산 값 위에 머문 날수의 가운데 · 반 날은 올림)
 *    · 분석 쪽(#/l/d)은 올릴 때마다 새 자료로 다시 세어 날수가 다를 수 있음 — 그래서 「그때 기록」 · 굳힌 날 · 다를 수 있다는 줄을 적음
 *    · own = 그 꾀를 셈(절반이 그 날수를 못 넘김) · vol(거래량 꾀 — 셀 자료 없음) · few(오른 날 서른 번 아래) = 아무렇게나 고른 회사의 가운데(rand) · 바탕이 없는 옛 자료는 「이 꾀가 정한 날」
 *  지난 기록과 장부 규칙만 — 앞날을 맞히지 않고 사고팔기를 권하지 않음 */
export const sellHow = (rand, bs = null) => { const B = bs && /^\d{4}-\d{2}-\d{2}$/.test(bs.from ?? '') && /^\d{4}-\d{2}-\d{2}$/.test(bs.to ?? '') && Number.isInteger(bs.days) && /^\d{4}-\d{2}-\d{2}$/.test(bs.fixed ?? '') ? bs : null; // 굳힌 판(정산 자료 sell.basis)
  return ['시장이 내리던 지난 날들을 봤어요. 그날 꾀가 고른 회사를 셌어요.', ...(B ? ['센 날은 ' + day(B.from) + '부터 ' + day(B.to) + '까지 ' + B.days + '날이에요.'] : []), '산 다음 장날에 오른 것만 봤어요. 산 값보다 높게 며칠 버텼는지 셌어요.', '꾀마다 절반이 못 넘긴 날수를 찾았어요. 그 날수를 파는 날로 정했어요.',
    ...(Number.isInteger(rand) ? ['기록이 없거나 적은 꾀는 ' + rand + '일째에 팔아요. 아무렇게나 고른 회사의 날수예요.'] : []), ...(B ? ['이 날수는 ' + mday(B.fixed) + '에 정했어요. 새 기록이 와도 바꾸지 않아요.'] : []), '파는 날이 되면 올랐든 안 올랐든 팔아요. 그날 아침 9시 시초가로 팔아요.', // 주문 1204-0557
    ...(B ? ['「어떻게 셌는지」 쪽은 날마다 새 기록으로 다시 세요. 그래서 날수가 조금 다를 수 있어요.'] : [])]; };
export function sellWhy(x) {
  const n = x.n, ds = [...new Set(x.L.map(c => c.d))].sort().map(mday).filter(Boolean);
  return [(ds.length ? ds.join(' · ') + '에 샀어요. ' : '') + '다음 장날이 ' + n + '일째예요.',
    x.base === 'own' ? '그때 기록을 봤어요. 이 꾀가 고른 회사는 올라도 절반이 ' + n + '일을 못 버텼어요.'
      : x.base === 'vol' ? '이 꾀는 사고판 주식 수를 봐요. 그래서 셀 기록이 없어요. 아무렇게나 고른 회사의 날수를 썼어요.'
      : x.base === 'few' ? '오른 날이 서른 번이 안 돼요. 그래서 아무렇게나 고른 회사의 날수를 썼어요.' : '이 꾀가 정한 날이에요.'];
}
/** 미리 찾은 예비 후보(주문 1207-0851 · 사장님 2026-12-07(서울) 08:51 「아니야 사는 거는 지금처럼 사 다만 살 예정일 후보만 먼저 발굴해 놓는 거야 알겠지?」 — 주문 1207-0328 화면을 바로잡음)
 *  정산 자료 pre.lists(su21_settle.mjs PRE — 사는 날마다 그 이틀 전 장날 낮에 꾀가 고른 회사 모두를 꾀 수 · 같으면 지난 기록 차례로) → 사는 날이 오늘이나 그 뒤인 줄 앞 둘(없으면 가장 늦은 줄)
 *  살 차례 맨 아래 칸 — 줄마다 고른 날 › 예비 후보 n곳 › 사는 날 · 큰 「n곳」 · 회사 모두(차례 · 이름 · 꾀 수 점) · 이 줄로는 사지 않음(사는 것은 위 그날 법) · 차례는 꾀 수와 지난 기록으로 센 것(앞날을 맞히지 않음) */
export const PRE_T = Object.freeze({head: '미리 찾은 예비 후보', lead: '사는 날 이틀 전에 꾀가 고른 회사를 모두 예비 후보로 적어요.', how: '꾀가 많이 고른 회사가 위예요. 같으면 지난 기록이 높은 회사가 위예요. 점 하나가 꾀 하나예요.', found: '찾았어요', cand: '예비 후보', day: '사는 날'});
export const preNot = (h, need) => '예비 후보로 사지는 않아요. 사는 날 오후 ' + h + '시에 꾀 ' + need + ' 이상이 고른 회사를 사요.';
export function preShown(D, today) {
  const L = (Array.isArray(D?.pre?.lists) ? D.pre.lists : []).filter(x => x && /^\d{4}-\d{2}-\d{2}$/.test(x.pick ?? '') && /^\d{4}-\d{2}-\d{2}$/.test(x.buy ?? '') && Array.isArray(x.rows) && x.rows.length).sort((a, b) => (a.buy < b.buy ? -1 : a.buy > b.buy ? 1 : 0));
  const up = L.filter(x => x.buy >= today).slice(0, 2);
  return up.length ? up : L.slice(-1);
}
/** 사는 날에 실제로 산 회사(주문 1207-1241 · 사장님 2026-12-07(서울) 12:41 「응 1시간 이내로 작업 하라」 — 물음 「사는 날에 예비 후보 가운데 실제로 산 곳을 표시할까요?」의 답)
 *  정산 자료 꾀 장부(buys · 꾀 g01 ~ g36) + 「오를 것 같다」 날 더 사기 묶음(up.rows)에서 그날 산 회사 번호 모음 */
export function preGot(D, day) {
  const K = Array.isArray(D?.kinds) ? D.kinds : [], KR = /^g(0[1-9]|[12]\d|3[0-6])$/, got = new Set();
  for (const b of Array.isArray(D?.buys) ? D.buys : []) if (Array.isArray(b) && b[0] === day && KR.test(String(K[b[1]] ?? ''))) got.add(String(b[2]));
  for (const r of Array.isArray(D?.up?.rows) ? D.up.rows : []) if (Array.isArray(r) && r[0] === day) got.add(String(r[1]));
  return got;
}
export const preGotSay = (n, out, on) => (on ? '이 가운데 ' + n + '곳을 샀어요.' + (out > 0 ? ' 예비 후보 밖에서 산 곳은 ' + out + '곳이에요.' : '') : '사는 날 오후 3시 바로 전에 사면 산 곳에 「샀어요」를 붙여요.');
function preSec(D, x, i, on) {
  const N = x.rows.length, mx = Math.max(5, ...x.rows.map(r => (Number.isInteger(r?.[1]) ? r[1] : 0)));
  const nmC = c => (Array.isArray(D?.co?.[c]) && typeof D.co[c][0] === 'string' && D.co[c][0].trim() ? D.co[c][0].trim() : c);
  const G = preGot(D, x.buy), gOn = G.size > 0, nG = x.rows.filter(r => G.has(String(r[0]))).length; // 사는 날에 실제로 산 곳(주문 1207-1241)
  const row = (r, j) => h('li', {class: 'sj-prer', 'data-code': String(r[0]), 'data-n': String(r[1]), 'data-i': String(j + 1), 'data-got': G.has(String(r[0])) ? '1' : '0'},
    h('span', {class: 'sj-pren', text: String(j + 1)}), h('a', {class: 'sj-prea', href: '#/q/' + r[0], 'aria-label': nmC(r[0]) + ' — 사기 전에 「왜 사?」'}, h('b', {'data-proper': '', text: nmC(r[0])})),
    ...(G.has(String(r[0])) ? [h('span', {class: 'sj-preb', text: '샀어요'})] : []),
    h('span', {class: 'sj-predot', 'aria-hidden': 'true'}, ...Array.from({length: mx}, (_, k) => h('i', {class: k < r[1] ? 'on' : 'off'}))));
  const st = (on1, b, s) => h('p', {class: 'sj-prest' + (on1 ? ' on' : '')}, h('b', {text: b}), h('span', {text: s}));
  return h('section', {class: 'sj-pre', id: 'sj-pre' + (i + 1), 'data-pick': x.pick, 'data-buy': x.buy, 'data-n': String(N), 'data-at': x.at === 'day' ? 'day' : 'plan', hidden: !on},
    h('div', {class: 'sj-pref'}, st(true, mday(x.pick) ?? x.pick, PRE_T.found), h('span', {class: 'sj-prear', 'aria-hidden': 'true', text: '›'}), st(false, N + '곳', PRE_T.cand), h('span', {class: 'sj-prear', 'aria-hidden': 'true', text: '›'}), st(false, mday(x.buy) ?? x.buy, PRE_T.day)),
    h('p', {class: 'sj-prek', text: N + '곳'}),
    h('p', {class: 'sj-ttl sj-prew', text: (mday(x.buy) ?? x.buy) + ' 사는 날의 예비 후보예요.'}),
    h('p', {class: 'sj-ttl sj-pregs', 'data-got': String(nG), 'data-out': String(gOn ? G.size - nG : 0), text: preGotSay(nG, G.size - nG, gOn)}), // 사는 날에 실제로 산 곳(주문 1207-1241)
    h('ol', {class: 'sj-preo'}, ...x.rows.map(row)));
}
export async function vDeal(X) {
  const [T, D, {S}] = await Promise.all([load21(X.get), X.get(DST).catch(() => null), X.base()]), g = await g36Of(X, T), gg = g.fallback ? null : g, nm = k => g.name?.[k] ?? k;
  const R5 = ruleOf(D), NO = noonOf(D, gg), HALT = stopOf(D); // 법 = 한 곳(su-buy-core.js ruleOf · 주문 1202-2048) · HALT = 사고팔기 멈춤(주문 1209-1418 — 살 차례는 꾀가 고른 회사만 · 예비 후보 칸 없음 · 팔 차례는 들고 있는 수와 멈춤 한 줄)
  const hr12 = hm => { const m = /^(\d{2}):\d{2}$/.exec(hm ?? ''); return m ? (+m[1] % 12 || 12) : null; };
  const nextH = hr12(R5.pick && /^\d{4}-\d{2}-\d{2}$/.test(String(R5.pick.from ?? '')) ? R5.pick.hm : null) ?? 1, noH = hr12(NO?.hm) ?? nextH; // 다음에 고르는 때(주문 1205-0808 — 12월 7일부터 오후 2시) · 이번에 고른 때
  const at3 = d => !!R5.at && /^\d{4}-\d{2}-\d{2}$/.test(String(R5.at.from ?? '')) && typeof d === 'string' && d >= R5.at.from; // 그날 오후 3시 바로 전 값으로 사나(주문 1204-0557)
  // 그날 법(주문 1130-1529 — 12월 1일부터 꾀 셋 이상 · 11월 30일은 다섯) · 고른 날이 아직 없으면 오늘 법
  const needAt = d => (R5.next && /^\d{4}-\d{2}-\d{2}$/.test(String(R5.next.from ?? '')) && Number.isInteger(R5.next.need) && typeof d === 'string' && d >= R5.next.from ? R5.next.need : R5.need);
  const NEED = needAt(NO?.day ?? new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10)), B = buy5Of(NO?.g ?? null, NEED), V = sellGroups(D), bd = mday(gg?.asOf?.board), sd = mday(V?.asOf), nw = n => NUMW[n] ?? String(n);
  const chipS = c => h('li', {}, h('a', {class: 'sj-dc', href: '#/c/' + c.code, 'aria-label': c.name + ' — 회사 쪽'}, h('b', {'data-proper': '', text: c.name}), h('span', {class: 'sj-dcv'}, h('span', {text: ' 100원이 '}), dv(c.r))));
  const row5 = (x, i) => h('li', {class: 'sj-dg', 'data-code': x.code, 'data-n': String(x.ks.length)},
    h('p', {class: 'sj-dgh'}, h('span', {class: 'sj-dgn', text: String(i + 1)}), h('a', {class: 'sj-dc', href: '#/q/' + x.code, 'aria-label': x.name + ' — 사기 전에 「왜 사?」'}, h('b', {'data-proper': '', text: x.name})),
      h('span', {class: 'sj-dgs', text: '꾀 ' + x.ks.length + '가지가 골랐어요' + (HALT ? '' : ' · 꾀마다 10주씩 모두 ' + x.ks.length * 10 + '주')})),
    h('p', {class: 'sj-dgk'}, h('span', {class: 'sj-dgkl', text: '고른 꾀 '}), h('span', {text: x.ks.map(nm).join(' · ')})));
  const groupS = (x, i) => h('li', {class: 'sj-dg', 'data-k': x.k, 'data-n': String(x.L.length), 'data-r': String(Math.round(x.L[0].r * 100) / 100)},
    h('p', {class: 'sj-dgh'}, h('span', {class: 'sj-dgn', text: String(i + 1)}), h('b', {class: 'sj-dgt', text: nm(x.k)}), h('span', {class: 'sj-dgs', text: x.L.length + '곳 · 다음 장날이 ' + x.n + '일째'})),
    h('p', {class: 'sj-dgy', 'data-why': x.base ?? '', 'data-days': String(x.n), 'data-buy': [...new Set(x.L.map(c => c.d))].sort().join(',')}, // 왜 팔아요?(주문 1129-0724)
      h('b', {class: 'sj-dgyh', text: '왜 팔아요?'}), ...sellWhy(x).map(t => h('span', {class: 'sj-dgyl', text: ' ' + t}))),
    h('ul', {class: 'sj-dgl'}, ...x.L.map(chipS)));
  const b1 = h('button', {type: 'button', class: 'sj-ttb', role: 'tab', id: 'sj-dt1', 'aria-selected': 'true', 'aria-controls': 'sj-dp1', text: '살 차례'});
  const b2 = h('button', {type: 'button', class: 'sj-ttb', role: 'tab', id: 'sj-dt2', 'aria-selected': 'false', 'aria-controls': 'sj-dp2', text: '팔 차례'});
  const TODAY = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10), PL = preOf(D) ? preShown(D, TODAY) : []; // 미리 찾은 예비 후보(주문 1207-0851 — 화면에만 · 살 차례 맨 아래)
  const preTabs = PL.map((x, i) => h('button', {type: 'button', class: 'sj-pretb', role: 'tab', id: 'sj-pret' + (i + 1), 'aria-selected': String(i === 0), 'aria-controls': 'sj-pre' + (i + 1), text: (mday(x.buy) ?? x.buy) + ' 후보'}));
  const preSecs = PL.map((x, i) => preSec(D, x, i, i === 0));
  preTabs.forEach((b, i) => b.addEventListener('click', () => { preTabs.forEach((c, j) => c.setAttribute('aria-selected', String(i === j))); preSecs.forEach((s, j) => { s.hidden = i !== j; }); }));
  const preBox = PL.length && !HALT ? h('div', {class: 'sj-prebox', 'data-rule': 'pre-v2', 'data-lists': String(PL.length)},
    h('p', {class: 'sj-preh', text: PRE_T.head}), h('p', {class: 'sj-ttl', text: PRE_T.lead}), h('p', {class: 'sj-ttl', text: preNot(nextH, nw(needAt(PL[0].buy)))}), h('p', {class: 'sj-ttl', text: PRE_T.how}),
    ...(PL.length > 1 ? [h('div', {class: 'sj-prets', role: 'tablist', 'aria-label': '사는 날'}, ...preTabs)] : []), ...preSecs) : null;
  const p1 = h('div', {class: 'sj-ttp', role: 'tabpanel', id: 'sj-dp1', 'aria-labelledby': 'sj-dt1', 'data-n': B ? String(B.n) : '', 'data-co': B ? String(B.G.length) : '', 'data-all': B ? String(B.all) : '', 'data-need': String(NEED), 'data-day': NO?.day ?? '', 'data-kn': NO ? String(NO.kn) : ''},
    ...(HALT ? [h('p', {class: 'sj-ttl sj-tthalt', text: STOP_T.buy})] : []), // 사고팔기 멈춤(주문 1209-1418)
    ...(NO && B ? [h('p', {class: 'sj-ttl', text: (mday(NO.day) ? mday(NO.day) + ' ' : '') + '오후 ' + hmSay(NO.hm) + ' 값으로 고른 회사예요. 꾀 ' + nw(NEED) + ' 이상이 함께 고른 회사만 적었어요.' + (HALT ? '' : ' ' + (at3(NO.day) ? '그날 오후 3시 바로 전 값으로 사요.' : '그날 마지막 값으로 사요.') + ' 고른 꾀마다 10주씩 사요.')}), // 주문 1204-0557
      ...(!HALT && D?.view?.days?.[NO.day] === 'up' ? [h('p', {class: 'sj-ttl sj-ttup', text: '이날은 「오를 것 같다」를 눌렀어요. 꾀마다 10주 대신 더 사기로 사요.'})] : []), // 오후 단추(주문 1205-2005) — 더 사기 묶음은 두 장부 쪽
      ...(HALT ? [] : [h('p', {class: 'sj-ttl', text: B.G.length ? B.G.length + '곳을 모두 ' + B.n + '번 사요. 고른 꾀가 ' + nw(NEED - 1) + ' 이하인 회사 ' + (B.all - B.G.length) + '곳은 사지 않아요.' : '고른 꾀가 ' + nw(NEED - 1) + ' 이하인 회사 ' + B.all + '곳은 사지 않아요.'})]),
      h('p', {class: 'sj-ttl', text: '오후 ' + noH + '시에는 꾀 다섯을 빼고 골라요. 그 다섯은 사고판 주식 수를 보는 꾀예요. 회사를 고른 꾀는 ' + NO.kn + '가지예요. ' + (noH === nextH ? '다음에도' : '다음부터는') + ' 장날 오후 ' + nextH + '시에 골라요.'}), // 주문 1205-0808
      ...(B.G.length ? [h('p', {class: 'sj-ttl', text: '고른 꾀가 많은 회사가 맨 위예요. 회사를 누르면 「왜 사?」 질문으로 가요.'}), h('ol', {class: 'sj-dgo'}, ...B.G.map(row5))]
        : [h('p', {class: 'sj-ttw', text: '이날은 꾀 ' + nw(NEED) + ' 이상이 함께 고른 회사가 없어요.' + (HALT ? '' : ' 그래서 사지 않아요.')})])]
      : [h('p', {class: 'sj-ttl sj-tt5', text: '이 규칙은 ' + (mday(R5.from) || R5.from) + '부터 써요. 그 전에는 장이 끝난 뒤에 꾀가 회사를 골랐어요. 고른 회사를 그날 마지막 값으로 모두 샀어요.'}),
        h('p', {class: 'sj-ttw', text: (mday(R5.from) || R5.from) + '부터는 장날 오후 ' + nextH + '시에 꾀가 회사를 골라요. ' + (HALT ? '' : '꾀 ' + nw(NEED) + ' 이상이 함께 고른 회사만 사요. ' + (at3(new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10)) ? '그날 오후 3시 바로 전 값으로 사요.' : '그날 마지막 값으로 사요.') + ' ') + '아직 고른 날이 없어요.'})]), preBox); // 멈춘 때(주문 1209-1418)는 사는 글 없음 // 미리 찾은 예비 후보 = 살 차례 맨 아래(주문 1207-0851)
  const p2 = h('div', {class: 'sj-ttp', role: 'tabpanel', id: 'sj-dp2', 'aria-labelledby': 'sj-dt2', hidden: true, 'data-n': V ? String(HALT ? 0 : V.n) : '', 'data-hold': V ? String(V.hold) : '', 'data-halt': HALT ? '1' : '0'},
    ...(!V ? [h('p', {class: 'sj-ttw', text: '가짜 돈 기록장을 받지 못했어요. 억지로 채우지 않았어요.'})]
      : HALT ? [h('p', {class: 'sj-ttl', text: stopHold(sd, V.hold)}), h('p', {class: 'sj-ttl sj-tthalt', text: STOP_T.sell})] // 사고팔기 멈춤(주문 1209-1418) — 파는 날 · 파는 법 글 없음
      : [h('p', {class: 'sj-ttl', text: (sd ? sd + '에 ' : '') + '가짜 돈으로 들고 있는 것은 ' + V.hold + '개예요. 그 가운데 ' + V.n + '개는 다음 장날이 파는 날이에요. 그날 아침 9시 시초가로 팔아요.'}), // 주문 1204-0557
        h('p', {class: 'sj-ttl', text: D?.sell?.v2 ? SELL2_T.deal : '100원에 산 것이 그날 88원까지 내려가 끝나면 팔아요. 파는 날이 오기 전이라도 다음 장날 아침 9시 시초가로 팔아요. 잃는 돈이 너무 커지지 않게 정한 규칙이에요.'}), // 주문 1204-0557 · 새 파는 법(주문 1207-2144)
        ...(V.n ? [h('div', {class: 'sj-dgyt', 'data-rand': V.rand == null ? '' : String(V.rand)}, h('p', {class: 'sj-dgyth', text: '파는 날은 이렇게 정했어요'}), ...sellHow(V.rand, V.basis).map(t => h('p', {class: 'sj-dgytl', text: t})),
            h('a', {class: 'sj-dgya', href: '#/l/d', text: '어떻게 셌는지 보기'})),
          h('p', {class: 'sj-ttl', text: '꾀마다 「왜 팔아요?」를 적었어요. 지금 값이 낮은 것부터예요.'}), h('ol', {class: 'sj-dgo'}, ...V.G.map(groupS))]
          : [h('p', {class: 'sj-ttw', text: '다음 장날이 파는 날인 것이 없어요.'})]),
        ...(V.C?.length ? [h('div', {class: 'sj-dgc', 'data-n': String(V.C.length)}, h('p', {class: 'sj-dgyth', text: '다음 장날 아침 9시 시초가에 마저 파는 것 ' + V.C.length + '개'}), // 주문 1204-0557
          ...(V.C.some(c => c.due === 'c') ? [h('p', {class: 'sj-dgytl', text: '88원 줄 밑으로 끝난 것이에요.'})] : []), ...(V.C.some(c => c.due === 'd') ? [h('p', {class: 'sj-dgytl', text: '정한 날에 9시 시초가가 없어 아직 못 판 것이에요.'})] : []), ...(V.C.some(c => c.due === 'v') ? [h('p', {class: 'sj-dgytl', text: '「내릴 것 같다」를 눌러 다음 장날 파는 것이에요.'})] : []),
          h('ul', {class: 'sj-dgl'}, ...V.CC.map(c => h('li', {}, h('a', {class: 'sj-dc', href: '#/c/' + c.code, 'aria-label': c.name + ' — 회사 쪽'}, h('b', {'data-proper': '', text: c.name}), h('span', {class: 'sj-dcv'}, h('span', {text: ' 100원이 '}), dv(c.r)), c.n > 1 ? h('span', {class: 'sj-dcv', text: ' · ' + c.n + '번'}) : null)))))] : [])])); // 회사마다 한 칸(여러 꾀가 산 회사는 「· ○번」 · 값은 가장 낮은 것)
  const show = n => { b1.setAttribute('aria-selected', String(n === 1)); b2.setAttribute('aria-selected', String(n === 2)); p1.hidden = n !== 1; p2.hidden = n !== 2; };
  b1.addEventListener('click', () => show(1)); b2.addEventListener('click', () => show(2));
  const kids = [
    pageHead({kick: '가짜 돈 기록장', h1: '사고팔 차례', seal: '장', say: '가짜 돈 기록장이 하는 일이에요. 내 돈으로 사고팔기를 권하지 않아요.'}),
    h('section', {class: 'sj-sec sj-deal', 'aria-label': '살 차례와 팔 차례'}, h('div', {class: 'sj-tts', role: 'tablist', 'aria-label': '살 차례와 팔 차례'}, b1, b2), p1, p2),
    h('p', {class: 'sj-safe sj-sec', text: '지난 기록을 센 것이에요. 앞날을 맞히지 않아요. 사고팔기를 권하지 않아요.'}),
    endSec(day(gg?.asOf?.board ?? T?.asOf?.board), gotOf(S))];
  return frame({title: '사고팔 차례', page: 'deal', kids, tab: 5, lc: X.cur?.()?.code ?? null, next: {href: '#/q', label: '사기 전에 멈추고 물어볼까?'}, halt: HALT});
}
export async function vPicks(X) {
  const [T, D, {S}] = await Promise.all([load21(X.get), X.get(DST).catch(() => null), X.base()]), g = await g36Of(X, T);
  const P = picksOf(D, g.fallback ? null : g), hi = Math.max(3, ...P.rows.flatMap(r => r.n)), bd = mday(g.asOf?.board);
  const row = (r, i) => { const ml = monthLow(sp36(g, r.code));
    return h('li', {class: 'sj-pk', 'data-code': r.code, 'data-now': String(r.now)},
      h('a', {class: 'sj-pka', href: '#/c/' + r.code},
        h('span', {class: 'sj-pkno', 'aria-hidden': 'true', text: String(i + 1)}),
        h('span', {class: 'sj-pkt'}, h('b', {'data-proper': '', text: r.name}), r.sec ? h('span', {class: 'sj-pksec', text: r.sec}) : null),
        h('i', {'aria-hidden': 'true', text: '›'})),
      h('p', {class: 'sj-pkn'}, h('b', {text: '꾀 ' + r.now + '가지가 골랐어요.'}), h('span', {text: P.days.length > 1 ? ' 지난 ' + P.days.length + '일 동안 모두 ' + r.total + '번 골랐어요.' : ''})),
      pickSpark(r.n, hi),
      ml ? h('p', {class: 'sj-pkm'}, h('span', {class: 'sj-pkml', text: '한 달 가운데 가장 낮을 때 100원이 ' + w100(ml.low)}), h('span', {class: 'sj-pkmn', text: '지금 100원이 ' + w100(ml.now)})) : null); };
  const kids = [
    pageHead({kick: '서른여섯 꾀 · 함께 고른 회사', h1: '여러 꾀가 고른 회사', seal: '곳',
      say: '서른여섯 꾀는 날마다 회사를 골라요. 한 회사를 여러 꾀가 함께 고르기도 해요. 오늘 많은 꾀가 고른 회사부터 모았어요.'}),
    findBox(X.get), // 회사 찾기(주문 1120-1447 · 사장님 14:47 「원하는 회사명이나 종목명을 직접 검색할 수 있는 검색창」)
    h('section', {class: 'sj-sec sj-pks', 'aria-label': '오늘 여러 꾀가 고른 회사', 'data-n': String(P.rows.length), 'data-rule': P.rule},
      head('곳', '첫째 장', h('h2', {class: 'sj-h2'}, h('span', {class: 'sj-brush', text: '오늘 여러 꾀가 고른 회사'}), h('span', {class: 'sj-h2n', text: ' ' + P.rows.length + '곳'}))),
      h('p', {class: 'sj-dayl', text: (bd ? bd + ' 마지막 값으로 고른 회사예요. ' : '') + '꾀 두 가지 넘게 고른 곳만 적었어요. 꺾은선은 날마다 고른 꾀 수예요.'}),
      ...(P.rows.length ? fold7(h('ol', {class: 'sj-pkl'}, ...P.rows.map(row)), (o, n) => '나머지 ' + (n - o) + '곳 더 보기') : [h('p', {class: 'sj-tnone', text: '오늘은 꾀 두 가지 넘게 고른 회사가 없어요. 억지로 채우지 않았어요.'})]),
      endSeal('곳')),
    P.rows.length ? h('section', {class: 'sj-sec sj-pkg', 'aria-label': '날마다 고른 꾀 수'},
      head('선', '둘째 장', h('h2', {class: 'sj-h2'}, h('span', {class: 'sj-brush', text: '날마다 고른 꾀 수'})), true),
      pickChart(P),
      h('details', {class: 'sj-drawer sj-how'}, h('summary', {}, h('span', {class: 'sj-s1', text: '이렇게 셌어요'}), chev()),
        h('p', {class: 'sj-rule', text: (mday(P.from) ? mday(P.from) + '부터 ' : '') + '장이 끝나는 날마다 기록장에 적었어요. 서른여섯 꾀가 고른 회사를 적어요. 한 번 적은 날은 고치지 않아요.'}),
        h('p', {class: 'sj-rule', text: '한 회사를 꾀 여러 가지가 고르면 그 꾀 수를 셌어요. 날이 지날수록 꺾은선에 점이 하나씩 늘어요.'})),
      endSeal('선')) : null,
    h('p', {class: 'sj-safe sj-sec', text: '여러 꾀가 골랐다고 오르는 것은 아니에요. 지난 기록을 센 것이에요. 앞날을 맞히지 않고, 사고팔기를 권하지 않아요.'}),
    endSec(day(g.asOf?.board ?? T?.asOf?.board), gotOf(S))];
  return frame({title: '여러 꾀가 고른 회사', page: 'picks', kids, tab: 2, lc: X.cur?.()?.code ?? null, next: {href: '#/k', label: '서른여섯 꾀 모두 볼까?'}});
}
