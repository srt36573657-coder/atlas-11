/**
 * 사고팔기 때 값(주문 1204-0557 · 사장님 2026-12-04(서울) 05:57 「그러면 이제부터 마수 매도를 가장 유릴한 시간에 몯 하게 시스템을 수정하라 그리고 매수 매도 시간을 기록 하라」
 *   · 06:02 「응」 — docs/design/time-2026-12-04/order-0557.txt · 셈 바탕 주문 1204-0421(사는 때 — 3시 바로 전이 가장 쌈) · 1204-0519(파는 때 — 9시 시초가가 가장 비쌈))
 *
 * 받은 글(네이버 증권 분봉 · 한국거래소만 — 넥스트레이드 값이 섞이지 않음 · scripts/atlas11/collect_krx_close.mjs 와 같은 원천)을 읽는 법만 둔다 — 받기 · 적기는 scripts/atlas11/next/su_bars.mjs
 *   https://api.stock.naver.com/chart/domestic/item/{번호}/minute?startDateTime=YYYYMMDDHHMM&endDateTime=YYYYMMDDHHMM
 *   봉 이름(localDateTime)은 그 분이 시작하는 때 — 2026-09-29 원문(reports/atlas11/probe/deep/naver-minute-005930.json): 15:19 봉 다음이 15:30 봉(종가 단일가)이고 15:20 봉이 없음
 *     → 15:19 봉 = 15:19:00 ~ 15:19:59 체결(연속 매매는 15:20 에 끝남)
 *   ① 9시 시초가 = 그날 첫 봉(보통 09:00 봉 · 장이 늦게 연 날은 연 때 봉)의 openPrice — 시가 단일가로 정해진 첫 값(일봉 openPrice 는 넥스트레이드 8시 값이 섞여 쓰지 않음 · 9/29 일봉 265,500 · 한국거래소 266,000)
 *   ② 3시 바로 전 값 = 14:59 봉(14:59:00 ~ 14:59:59 체결)까지 가장 늦은 봉의 currentPrice — 오후 3시 전에 마지막으로 거래된 값
 * 지키는 것: 결측을 0 으로 채우지 않는다 · 모양이 다르면 null(쓰지 않음) · 그날 봉만 · 앞날을 맞히지 않는다 · 사고팔기를 권하지 않는다
 */
export const BARS_SCHEMA = 'atlas11-su-bars-1';
export const BARS_ORIGIN = 'https://api.stock.naver.com';
export const BARS_SRC = BARS_ORIGIN + '/chart/domestic/item/{번호}/minute';
/** 첫 창 · 다음 창들(30분씩) — 시초가는 앞에서부터 · 3시 바로 전 값은 3시에서 거꾸로 */
export const OPEN_WIN = Object.freeze(['0900', '0910']), PRE3_WIN = Object.freeze(['1440', '1500']);
/** 오후 2시 바로 전 값(주문 1211-0150 — 꾀 일곱 새 장부가 고르는 값) = 13:59 봉까지 가장 늦은 봉의 currentPrice · 찾는 창 13:40 ~ 14:00 다음은 30분씩 거꾸로 09:00 까지 */
export const PRE2_WIN = Object.freeze(['1340', '1400']), PRE2_LAST = '1359';
export const PRE3_LAST = '1459', DAY_FIRST = '0900', DAY_LAST = '1520'; // 3시 바로 전 = 14:59 봉까지 · 연속 매매 09:00 ~ 15:20
const DAY = /^\d{4}-\d{2}-\d{2}$/, HHMM = /^\d{4}$/;
const ymd = d => String(d).replaceAll('-', '');
export const barUrl = (code, day, from, to) => `${BARS_ORIGIN}/chart/domestic/item/${encodeURIComponent(code)}/minute?startDateTime=${ymd(day)}${from}&endDateTime=${ymd(day)}${to}`;
const mins = s => +s.slice(0, 2) * 60 + +s.slice(2, 4), hhmm = m => String(Math.floor(m / 60)).padStart(2, '0') + String(m % 60).padStart(2, '0');
/** 시초가를 찾는 창 — 09:00 ~ 09:10 다음은 30분씩 15:20 까지 */
export const openWins = () => { const out = [[...OPEN_WIN]]; for (let a = mins(OPEN_WIN[1]); a < mins(DAY_LAST); a += 30) out.push([hhmm(a), hhmm(Math.min(a + 30, mins(DAY_LAST)))]); return out; };
/** 3시 바로 전 값을 찾는 창 — 14:40 ~ 15:00 다음은 30분씩 거꾸로 09:00 까지 */
export const pre3Wins = () => { const out = [[...PRE3_WIN]]; for (let b = mins(PRE3_WIN[0]); b > mins(DAY_FIRST); b -= 30) out.push([hhmm(Math.max(b - 30, mins(DAY_FIRST))), hhmm(b)]); return out; };
export const pre2Wins = () => { const out = [[...PRE2_WIN]]; for (let b = mins(PRE2_WIN[0]); b > mins(DAY_FIRST); b -= 30) out.push([hhmm(Math.max(b - 30, mins(DAY_FIRST))), hhmm(b)]); return out; };
const pos = v => { const n = typeof v === 'string' ? Number(v.replace(/,/g, '')) : Number(v); return Number.isFinite(n) && n > 0 ? n : null; };
/** 받은 글 → 그날 봉 [{t: 'HHMM', open, close}] (시각 차례) · 글이 배열이 아니면 null · 거래량이 0 인 봉 · 값이 이상한 봉은 뺌 */
export function barsOf(text, day) {
  if (!DAY.test(day ?? '')) return null;
  let rows; try { rows = JSON.parse(text); } catch { return null; }
  if (!Array.isArray(rows)) return null;
  const d = ymd(day), out = [];
  for (const r of rows) {
    const t = String(r?.localDateTime ?? '');
    if (!/^\d{14}$/.test(t) || t.slice(0, 8) !== d) continue;
    const close = pos(r.currentPrice), open = pos(r.openPrice) ?? close, vol = r.accumulatedTradingVolume;
    if (close == null || (vol != null && !(Number(vol) > 0))) continue;
    out.push({t: t.slice(8, 12), open, close});
  }
  return out.sort((a, b) => (a.t < b.t ? -1 : a.t > b.t ? 1 : 0));
}
const hm = t => t.slice(0, 2) + ':' + t.slice(2, 4);
/** 9시 시초가 → {p, t: 'HH:MM'} | null — 그날 연속 매매 때(09:00 ~ 15:19 봉) 가장 이른 봉의 openPrice */
export function openOf(text, day) {
  const B = barsOf(text, day); if (!B) return null;
  const b = B.find(x => x.t >= DAY_FIRST && x.t < DAY_LAST);
  return b ? {p: b.open, t: hm(b.t)} : null;
}
/** 3시 바로 전 값 → {p, t: 'HH:MM'} | null — 09:00 ~ 14:59 봉 가운데 가장 늦은 봉의 currentPrice */
export function pre3Of(text, day) {
  const B = barsOf(text, day); if (!B) return null;
  const L = B.filter(x => x.t >= DAY_FIRST && x.t <= PRE3_LAST);
  const b = L[L.length - 1];
  return b ? {p: b.close, t: hm(b.t)} : null;
}
/** 오후 2시 바로 전 값 → {p, t: 'HH:MM'} | null — 09:00 ~ 13:59 봉 가운데 가장 늦은 봉의 currentPrice(주문 1211-0150) */
export function pre2Of(text, day) {
  const B = barsOf(text, day); if (!B) return null;
  const L = B.filter(x => x.t >= DAY_FIRST && x.t <= PRE2_LAST);
  const b = L[L.length - 1];
  return b ? {p: b.close, t: hm(b.t)} : null;
}
/** 적은 파일 꼴 맞대기 — {o: {번호: [값, 'HH:MM']}, t: {…}, w: {…}(오후 2시 바로 전 · 있을 때만)} */
export const okPart = m => !!m && typeof m === 'object' && !Array.isArray(m) && Object.entries(m).every(([c, v]) => /^[0-9A-Z]{6}$/.test(c) && Array.isArray(v) && pos(v[0]) != null && /^\d{2}:\d{2}$/.test(String(v[1] ?? '')));
export const okBars = j => !!j && j.schema === BARS_SCHEMA && DAY.test(j.day ?? '') && okPart(j.o ?? {}) && okPart(j.t ?? {}) && okPart(j.w ?? {});
export {HHMM};
