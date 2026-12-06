#!/usr/bin/env node
// 오늘 살 회사 카톡(주문 1128-2342 · 사장님 2026-11-28(서울) 23:42 「뭘 매수할 예정인지 내 카톡으로 메세지 보내는 시스템 구축해」
//   · 23:51 「… 오후 1시에 카톡으로 당일 매수할 종목을 …」 · 2026-11-29(서울) 00:18 「꾀를 고를 시각을 오후 1시로 변경하고 말이야 매수할 종목 카톡은 2시에 보내고
//   3시에 찾아낸 종목을 당일 종가로 매수 하게 하자」 · 00:21 「응」 — 주문 1129-0018 · docs/design/noon-pick-2026-11-29/)
//   장날 오후 1시 — 지금 시장 값(13:00 ~ 13:59)으로 꾀가 다시 고름(su21.py noon · 거래량 꾀 다섯 뺌) → 장부(reports/atlas11/su21/settle.json noon)에 그날 처음 한 번 적힘
//   → 오후 2시 이 글로 알림 → 장부는 그날 종가로 삼(su21_settle.mjs BUY5_ON noon · 꾀 다섯 이상 · 꾀마다 10주)
//   · 12월 4일부터 그날 오후 3시 바로 전 값으로 삼(주문 1204-0557 · su21_settle.mjs TIME_FROM · 바뀐 첫날 한 줄)
//   · 12월 7일부터 오후 2시 값(14:00 ~ 14:59)으로 고름 → 카톡은 고른 뒤(평일 오후 2시 반쯤 · 주문 1205-0808 · su21_settle.mjs PICK_FROM · 바뀐 첫날 한 줄)
//   카톡 「나에게 보내기」 글 묶음(한 통 200자 안)을 JSON 한 줄로 냄 — 보내기는 예약 작업의 카톡 도구가 함 · 이 파일은 글만 만듦(kakao_digest.mjs 와 같은 꼴)
//   상태: buy(살 회사 있음) · none(꾀 다섯 이상이 고른 회사 없음 — 그렇다고 한 통) · holiday(장이 쉬는 날 — 0통)
//         · wait(오늘 오후 1시 꾀가 아직 장부에 없음 — 0통 · 예약 작업이 기다렸다 다시 부름) · miss(--final 로 불렀는데도 없음 — 그렇다고 한 통)
//   쓰는 법: node scripts/atlas11/orders/buy_kakao.mjs [--day YYYY-MM-DD(기본 오늘 · 한국 날)] [--final] [--ledger 파일] [--cal 파일] [--ops 파일] [--sample]
//   글은 쉬운 말 · 수익률 없음 · 앞날을 맞히지 않고 사고팔기를 권하지 않는다는 줄 · 장부는 가짜 돈
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {BUY5_FROM, BUY5_NEED, BUY3_FROM, needOf, pick5, S36, TIME_FROM, PICK_FROM, PRE, START, listsOf, readViews, siteSettle} from '../next/su21_settle.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
export const MAX = 200, LINK = 'aaa7377.com/su/#/d';
const DAY = /^\d{4}-\d{2}-\d{2}$/, WD = ['일', '월', '화', '수', '목', '금', '토'];
const NUMW = {3: '셋', 4: '넷', 5: '다섯', 6: '여섯', 7: '일곱', 8: '여덟', 9: '아홉'};
const readJson = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };

/** 한국 날 YYYY-MM-DD(한국은 서머타임 없음) */
export const kstDay = (ms = Date.now()) => new Date(ms + 9 * 3600e3).toISOString().slice(0, 10);
/** 「11/30 월」 */
export const mdw = d => { const [y, m, dd] = d.split('-').map(Number); return `${m}/${dd} ${WD[new Date(Date.UTC(y, m - 1, dd)).getUTCDay()]}`; };
/** 그날 고르는 때 말 — 12월 7일부터 「오후 2시」 · 그 전은 「오후 1시」(주문 1205-0808) */
export const pickSay = d => (typeof d === 'string' && d >= PICK_FROM ? '오후 2시' : '오후 1시');
/** 「13:03」 → 「오후 1시 3분」 */
export const hmSay = hm => { const m = /^(\d{2}):(\d{2})$/.exec(hm ?? ''); if (!m) return '오후 1시'; const h = +m[1]; return `${h < 12 ? '오전' : '오후'} ${h % 12 || 12}시${+m[2] ? ' ' + (+m[2]) + '분' : ''}`; };

/** 그날이 장이 여는 날인가 — true · false · null(모름)
 *  ① 장 달력(public/data/rolling-calendar.json)이 그날까지 덮으면 그 sessions ② 오늘 매일 작업 기록(reports/atlas11/operations/latest.json)의 1_calendar session ③ 토 · 일은 쉼 */
export function isSession(day, {cal = null, ops = null} = {}) {
  const wd = new Date(day + 'T00:00:00Z').getUTCDay();
  if (wd === 0 || wd === 6) return false;
  if (cal && Array.isArray(cal.sessions) && DAY.test(cal.coverageEnd ?? '') && day <= cal.coverageEnd && day >= (cal.coverageStart ?? '')) return cal.sessions.includes(day);
  const s = (ops?.dayKST === day && Array.isArray(ops?.steps)) ? ops.steps.find(x => x?.step === '1_calendar') : null;
  if (s && typeof s.session === 'boolean' && s.day === day) return s.session;
  return null;
}

/** 오후 1시 꾀 하나({hm, g: {꾀: [번호…]}})에서 꾀 다섯 이상이 고른 회사 — [{code, name, n}] · 고른 꾀가 많은 회사부터(같으면 번호 차례 — 사고팔 탭과 같은 차례) */
export function buyList(B, r, need = BUY5_NEED) {
  const g = r?.g;
  if (!g || typeof g !== 'object') return null;
  const ok = pick5(g, need), cnt = new Map();
  for (const k of S36) for (const c of new Set(Array.isArray(g[k]) ? g[k] : [])) if (ok.has(c)) cnt.set(c, (cnt.get(c) ?? 0) + 1);
  const rows = [...cnt].map(([code, n]) => ({code, name: Array.isArray(B.co?.[code]) && typeof B.co[code][0] === 'string' && B.co[code][0].trim() ? B.co[code][0].trim() : code, n}))
    .sort((a, b) => b.n - a.n || (a.code < b.code ? -1 : 1));
  return {rows, kn: S36.filter(k => Array.isArray(g[k]) && g[k].length).length, lots: rows.reduce((a, x) => a + x.n, 0)};
}

/** 줄들을 한 통 200자 안으로 묶음 — 둘째 통부터 「📋 이어서」 */
export function pack(lines, max = MAX) {
  const out = []; let cur = '';
  for (const l of lines) {
    if (cur && (cur + '\n' + l).length > max) { out.push(cur.replace(/\n+$/, '')); cur = l === '' ? '📋 이어서' : '📋 이어서\n' + l; continue; }
    cur = cur ? cur + '\n' + l : l;
  }
  if (cur) out.push(cur.replace(/\n+$/, ''));
  return out;
}

/** 이틀 전에 찾은 예비 후보 줄(주문 1207-0328) — 장부로 정산 셈(su21_settle.mjs siteSettle · 꾀 산 셈 · 지난 기록 · 줄 세우기 그대로)을 다시 해 pre.lists 를 받음 */
export function preListsOf(B, {cal = null, view = {}} = {}) {
  const L = listsOf({s36: B?.s36 ?? {}, ovl: B?.ovl ?? {}, quiet: B?.quiet ?? {}});
  const site = siteSettle(B, L, null, null, START, {view, hours: {}, sessions: Array.isArray(cal?.sessions) ? cal.sessions : [], holidays: cal?.holidays && typeof cal.holidays === 'object' ? cal.holidays : {}});
  return Array.isArray(site?.pre?.lists) ? site.pre.lists : [];
}
const md2 = d => `${+d.slice(5, 7)}월 ${+d.slice(8, 10)}일`;
/** 예비 후보 법 카톡(주문 1207-0328) — 오늘 사는 줄(이틀 전에 찾음 · 위 3분의 2) · 앞 다섯 곳 · 오늘 새로 찾은 줄(사는 날) */
function buildPre({B, day, cal, sample, final, view}) {
  const head = `📋 손자병법 오늘 살 회사${sample ? ' [보기]' : ''} · ${mdw(day)}`, tail = ['가짜 돈 장부예요. 앞날을 맞히지 않고, 사고팔기를 권하지 않아요.', '자세히 · ' + LINK];
  const lists = preListsOf(B, {cal, view}), T = lists.find(x => x.buy === day), F = lists.find(x => x.pick === day), nm = c => (Array.isArray(B.co?.[c]) && typeof B.co[c][0] === 'string' && B.co[c][0].trim() ? B.co[c][0].trim() : c);
  if (!F && !final) return {ok: true, day, hm: null, state: 'wait', n: 0, lots: 0, kn: 0, messages: [], why: '오늘 ' + pickSay(day) + ' 꾀가 아직 장부에 없음(오늘 찾은 예비 후보 줄을 함께 알림)'};
  const lines = [head];
  if (day === PRE.from) lines.push('오늘부터 이틀 전에 찾은 회사를 사요. 전에는 그날 꾀 셋 이상이 고른 회사를 샀어요.');
  if (!T) lines.push('오늘 살 줄을 장부에서 못 찾았어요. 그래서 오늘은 사지 않아요.');
  else {
    const top = T.rows.slice(0, T.k), lots = top.reduce((a, r) => a + r[1], 0);
    lines.push(`오늘 오후 3시 바로 전에 ${T.k}곳을 사요.`, `${md2(T.pick)}에 찾은 예비 후보 ${T.n}곳 가운데 위의 ${T.k}곳이에요.`, `고른 꾀마다 10주씩, 모두 ${lots}번 사요.`, '');
    top.slice(0, 5).forEach((r, i) => lines.push(`${i + 1}. ${nm(r[0])} · 꾀 ${r[1]}`));
    if (T.k > 5) lines.push(`나머지 ${T.k - 5}곳은 사이트에 있어요.`);
  }
  if (F) lines.push('', `오늘 ${pickSay(day)}에 찾은 예비 후보 ${F.n}곳은 ${md2(F.buy)}에 위의 ${F.k}곳을 사요.`);
  return {ok: true, day, hm: F?.hm ?? null, state: T ? 'buy' : 'none', n: T?.k ?? 0, lots: T ? T.rows.slice(0, T.k).reduce((a, r) => a + r[1], 0) : 0, kn: 0, pre: {buy: T ? {pick: T.pick, n: T.n, k: T.k} : null, found: F ? {buy: F.buy, n: F.n, k: F.k} : null}, messages: pack([...lines, '', ...tail])};
}
/** 카톡 글 묶음 — {ok, day, hm, state, n, lots, kn, messages} */
export function buildKakao({B, day, cal = null, ops = null, sample = false, final = false, need = needOf(day), from = BUY5_FROM, view = {}}) { // 꾀 수 = 그날 법(12월 1일부터 셋 · 주문 1130-1529)
  const nw = NUMW[need] ?? need, head = `📋 손자병법 오늘 살 회사${sample ? ' [보기]' : ''} · ${mdw(day)}`, tail = ['가짜 돈 장부예요. 앞날을 맞히지 않고, 사고팔기를 권하지 않아요.', '자세히 · ' + LINK];
  if (isSession(day, {cal, ops}) === false) return {ok: true, day, hm: null, state: 'holiday', n: 0, lots: 0, kn: 0, messages: []};
  if (day >= PRE.from) return buildPre({B, day, cal, sample, final, view}); // 12월 7일부터 이틀 전에 찾은 예비 후보(주문 1207-0328)
  const r = B?.noon?.[day], L = buyList(B, r, need);
  if (!L) {
    if (!final) return {ok: true, day, hm: null, state: 'wait', n: 0, lots: 0, kn: 0, messages: [], why: '오늘 ' + pickSay(day) + ' 꾀가 아직 장부에 없음'};
    return {ok: true, day, hm: null, state: 'miss', n: 0, lots: 0, kn: 0, messages: [head + '\n오늘 ' + pickSay(day) + ' 꾀가 아직 장부에 오지 않아서 살 회사를 못 셌어요.']};
  }
  const lines = [head];
  if (day < from) lines.push(`${mdw(from).split(' ')[0]}부터 이렇게 사요.`);
  if (day === BUY3_FROM && need === needOf(day)) lines.push(`오늘부터 꾀 ${nw} 이상이면 사요. 전에는 꾀 다섯 이상이었어요.`); // 바뀐 첫날 한 줄(주문 1130-1529)
  if (day === TIME_FROM) lines.push('오늘부터 오후 3시 바로 전 값으로 사요. 전에는 종가로 샀어요.'); // 바뀐 첫날 한 줄(주문 1204-0557)
  if (day === PICK_FROM) lines.push('오늘부터 오후 2시 값으로 골라요. 전에는 오후 1시에 골랐어요.'); // 바뀐 첫날 한 줄(주문 1205-0808)
  if (!L.rows.length) {
    lines.push(`${hmSay(r.hm)} 값으로 꾀 ${nw} 이상이 함께 고른 회사가 없어요. 그래서 오늘은 사지 않아요.`, `거래량을 보는 꾀 다섯은 빼고, 꾀 ${L.kn}가지가 골랐어요.`);
    return {ok: true, day, hm: r.hm, state: 'none', n: 0, lots: 0, kn: L.kn, messages: pack([...lines, '', ...tail])};
  }
  lines.push(`${hmSay(r.hm)} 값으로 꾀 ${nw} 이상이 함께 고른 회사 ${L.rows.length}곳이에요.`, day >= TIME_FROM ? '오늘 오후 3시 바로 전 값으로, 고른 꾀마다 10주씩 사요.' : '오늘 종가로, 고른 꾀마다 10주씩 사요.', ''); // 주문 1204-0557
  L.rows.forEach((x, i) => lines.push(`${i + 1}. ${x.name} · 꾀 ${x.n}`));
  lines.push('', `모두 ${L.lots}번 사요.`, `거래량을 보는 꾀 다섯은 빼고, 꾀 ${L.kn}가지가 골랐어요.`);
  return {ok: true, day, hm: r.hm, state: 'buy', n: L.rows.length, lots: L.lots, kn: L.kn, messages: pack([...lines, ...tail])};
}

function main() {
  const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
  const day = arg('--day', kstDay());
  if (!DAY.test(day)) { console.log(JSON.stringify({ok: false, why: '날 꼴이 아님 ' + day})); process.exit(2); }
  const B = readJson(arg('--ledger', path.join(ROOT, 'reports/atlas11/su21/settle.json')));
  if (!B || typeof B.s36 !== 'object') { console.log(JSON.stringify({ok: false, day, why: '장부를 못 읽음'})); process.exit(1); }
  const cal = readJson(arg('--cal', path.join(ROOT, 'public/data/rolling-calendar.json'))), ops = readJson(arg('--ops', path.join(ROOT, 'reports/atlas11/operations/latest.json')));
  const view = readViews(arg('--view', path.join(ROOT, 'reports/atlas11/su21/view.json'))); // 오후 단추(주문 1205-2005 · 「오를 것 같다」 날은 더 사기 — 꾀 지난 기록에서 빠짐 · 사이트 셈과 같게)
  console.log(JSON.stringify(buildKakao({B, day, cal, ops, sample: a.includes('--sample'), final: a.includes('--final'), view})));
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
