#!/usr/bin/env node
// 큐피트 정산 장부(주문 1112-1728 · 사장님 2026-11-12 17:28 「정산 페이지를 하나 만들어 테이블 하나 더 만들어 그럼 탭이 여섯 개가 되겠지 그래가지고 말이야
//   거기에 일 이 삼 등 매일 사 그담에 불 장인 것도 사고 모든 여덟 개를 종류별로 업종별로 다 사는거별로 분류 별별로」 · 17:30 「어」 — docs/design/settle-2026-11-12/order-1728.txt)
//   여덟 묶음을 고른 날 마지막 값으로 회사마다 10주씩 산 셈(가짜 돈 · 진짜 돈이 오가지 않음) · 산 뒤에는 팔지 않고 들고 있다고 침 · 같은 회사가 여러 묶음 · 여러 날에 들면 그때마다 따로 산 셈
//   묶음 차례: 1 · 2 · 3등(top3) · 불장 · 꽃이 될 · 돈이 몰리는 · 조용한데 힘이 모이는(quiet) · 불장이 될 듯 · 꽃이 될 듯 · 돈이 몰릴 듯
//   목록 — top3 = <su>/su21-book.json(1 · 2 · 3등 달력과 같은 날 · 같은 값) · 여섯 = reports/atlas11/su21/days.json(지난 날 replay = 지금 고르는 법으로 다시 센 기록 · 그 뒤 kept = 그날 적은 기록)
//          · quiet = 이 장부(그날 su21.json 넷째 창 일곱 · 처음 적은 날부터 · 올리기 작업만 씀)
//   값 — 회사마다 날마다 그날 마지막 값: 달력 장부 값(su21-book.json px) → 저장된 판(reports/atlas11/su21/boards/<날>.json.gz close) → 오늘 판(board.json close · 21 값은 su21.json cd 날이 판과 같을 때만)
//        · 한 번 적은 값은 고치지 않음(장부 px) · 지금 = 그 회사 값 줄의 오늘 판 날까지 가장 늦은 값 · 값이 없는 산 셈은 세지 않고 수만 남김(miss)
//   주문 1112-2042(사장님 2026-11-12 20:42 「자 정산을 오늘 부터 한다 그동안에 기록은 다 지운다」 · 11-13 08:55 「뭐해」 — docs/design/settle-2026-11-12/order-2042.txt)
//     첫날 START = 11월 12일 판 · 그 전 날 산 셈 · 값 · 조용한 힘 · 이름은 장부에서 지움(다시 센 지난 날도) · 조용한 힘은 su21 판 날 = 오늘 판 날일 때만 적음(묵은 su21 로 지난 날을 적지 않음)
//     · 달력(1 · 2 · 3등 · 조용한 힘)은 그대로(그 장부는 이 파일이 쓰지 않음)
//   주문 1113-2033(특징 열하나 · t11)은 주문 1113-2224 로 뺌 — 장부의 t11 기록은 지움(cut.t11)
//   주문 1113-2224(사장님 2026-11-13 22:24 「11 가지로 하지 말고 36가지 유형으로 … 손자병법을 적용해서 … 정산하고 연결해봐 36 가지가 다 7가지 정산까지 다 나누게」 · 22:26 「그래」
//     · 22:27 「정산표에는 수익율이 높은 순으로」 — docs/design/s36-2026-11-13/order-2224.txt)
//     손자병법 서른여섯 꾀 묶음(<su>/su21-s36.json · su21_s36.py · 일곱 곳씩)을 그날 판 날 = 셈한 자료 날일 때 장부(s36)에 꾀마다 한 번 적고 10주씩 산 셈 · 묶음 이름 g01 ~ g36
//     여덟 묶음과 따로 셈(화면은 표 둘 · 맨 위 「지금까지」는 여덟 그대로 · 서른여섯 표는 수익률 높은 차례 — 화면이 셈)
//   주문 1114-0802(사장님 2026-11-14 08:02 「… 그중에서 36개 정도 겹치는 그 종목을 별도로 또 … 또 폴더 또 만들어 그래도 똑같이 만들어」 · 08:06 「맞아」 — docs/design/s36-2026-11-13/order-0802.txt)
//     겹친 곳(<su>/su21-s36.json ovl — 첫 화면 마흔세 묶음 가운데 세 묶음 이상에 든 회사 · 날마다 수가 다름)을 꾀와 같은 때(그날 판 날 = 셈한 자료 날) 장부(ovl)에 하루 한 번 적고 10주씩 산 셈
//     · 묶음 이름 ovl(KINDS 맨 뒤 — 앞 묶음 차례는 그대로) · 며칠째도 꾀와 같은 셈 · 화면은 정산 쪽 표 하나 더(여덟 · 서른여섯과 따로 셈)
//   쓰는 곳: reports/atlas11/su21/settle.json(장부 — 올리기 작업 site · daily · evening 만 --keep) · <su>/su21-settle.json(화면)
//   쓰는 법: node scripts/atlas11/next/su21_settle.mjs --su <dist/su/data> --board <board.json> --days <reports/atlas11/su21/days.json> --book <reports/atlas11/su21/settle.json>
//            [--boards <reports/atlas11/su21/boards>] [--keep] [--out <파일>]
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto'; // 날마다 기록 지문(주문 1119-0829)
import {fileURLToPath} from 'node:url';
import {calendarOf, runOf} from './su21_days.mjs'; // 며칠째 셈(주문 1114-0151 — 42칸과 같은 셈)
import {okBars} from '../../../lib/atlas11/su-bars.mjs'; // 사고팔기 때 값 파일 꼴(주문 1204-0557)
import {kanOf, storedSnaps, KAN} from './su_kan.mjs'; // 칸(주문 1208-0056 — 새 파는 법을 11월 13일부터 썼다면 · 화면 자료 su21-kan.json)
import {gyOf, gyVal, sigOf, histOf, readSigs, GY} from './su_gyeon.mjs'; // 견줌 · 1등 법(주문 1208-0557 — 같은 산 셈을 1등 법으로 · 연습 장부도 1등 법 · 화면 자료 su21-gyeon.json)
import {steadyAll} from './su_steady.mjs'; // 꾸준(주문 1209-0841 — 꾀 서른여섯이 고른 회사를 팔지 않고 들고 있었다면 그린 꺾은선 · 꾸준함 차례 · 화면 자료 su21-steady.json)
import {compareWays} from './way_compare.mjs'; // 날마다 두 방식이 산 곳 늘고 준 돈(주문 1207-2030 — 12월 14일 견줌과 같은 법)

export const SCHEMA = 'su21-settle-1', BOOK_SCHEMA = 'su21-settle-book-1', QTY = 10;
/** 판 전체 하루 몫을 적을 때 셀 회사가 이만큼은 있어야 함(주문 1123-2358) */
export const MK_MIN = 100;
/** 정산 첫날(주문 1112-2042 「정산을 오늘 부터 한다」 — 받은 날 11월 12일 판) */
export const START = '2026-11-12';
/** 손자병법 서른여섯 꾀(주문 1113-2224 · su21_s36.py KINDS 차례 = 삼십육계 차례 1 ~ 36) */
export const S36 = Object.freeze(Array.from({length: 36}, (_, i) => 'g' + String(i + 1).padStart(2, '0')));
/** 묶음 — 여덟(앞 · 차례 그대로) 뒤에 서른여섯 꾀(g01 ~ g36) · 맨 뒤에 겹친 곳(ovl · 주문 1114-0802)을 붙임 */
export const OVL = 'ovl';
export const KINDS = Object.freeze(['top3', 'hot', 'bloom', 'money', 'quiet', 'hotNext', 'bloomNext', 'moneyNext', ...S36, OVL]);
/** 꾀 다섯 이상만 사기(주문 1128-2046 · 사장님 2026-11-28(서울) 20:46 「앞으로 매수 조건을 꾀가 5가지 이상만 있는 조건에 종목을 매수 한다」 · 21:31 「맞아」 — docs/design/buy5-2026-11-28/order-2046.txt)
 *  11월 30일 종가부터 — 같은 날(한 판) 서른여섯 꾀 가운데 다섯 이상이 고른 회사만 산 셈 · 사는 양은 그대로 꾀마다 10주(꾀 여섯이 고르면 60주) · 꾀 넷 이하가 고른 회사는 안 삼
 *  고르는 때 = 장날 오후 1시(주문 1129-0018 · 사장님 2026-11-29(서울) 00:18 「꾀를 고를 시각을 오후 1시로 변경하고 말이야 매수할 종목 카톡은 2시에 보내고 3시에 찾아낸 종목을 당일 종가로 매수 하게 하자」 · 00:21 「응」
 *    — docs/design/noon-pick-2026-11-29/order-0018.txt · 옛 판 주문 1128-2351 「다음 장날 종가」는 이것으로 바뀜)
 *    su21.py 가 지금 시장 값(13:00 ~ 13:59)으로 다시 센 서른여섯 꾀(거래량 꾀 다섯은 뺌) = su21-s36.json noon → 장부 noon 에 그날 처음 한 번 적음 → 그날 종가로 삼
 *    11월 30일부터 · 장이 끝난 뒤 고른 꾀(s36)는 지금처럼 모두 적지만(여러 꾀가 고른 회사 · 며칠째 · 꾀 기록 자료) 11월 30일 판부터는 사지 않음
 *  파는 날(꾀마다 정한 날 · 산 다음 장날이 1일째)과 88원 규칙은 그대로(sell-v1) · 지난 기록과 들고 있는 것은 그대로(11월 27일 판까지는 지금껏처럼 그날 종가로 꾀가 고른 회사 모두)
 *  장부(s36)에는 지금처럼 꾀가 고른 회사를 모두 적음(값도 모두 적음) — 사는 셈(siteSettle)만 바꿈 · 다른 묶음(조용한 힘 · 겹친 곳 따위)은 그대로 */
/** 고르는 때를 오후 2시로(주문 1205-0808 · 사장님 2026-12-05(서울) 08:08 「장이 끝나고 고르지말고 2시에 골라서 당일 매수하는전햑느로 변경해봐」 · 08:11 물음 「살 회사를 고르는 때를 낮 1시에서 2시로 바꿔라.」 · 08:19 「그래 이렇게 변경해」
 *    — docs/design/pick2-2026-12-05/order-0808.txt) — 12월 7일(월) 고르기부터 지금 시장 값(14:00 ~ 14:59)으로 다시 센 꾀를 적음 · 그날 오후 3시 바로 전 값으로 삼(그대로) · 12월 4일까지 적은 오후 1시 꾀는 그대로 */
export const PICK_FROM = '2026-12-07', PICK_HM = '14:00', NOON_HM2 = /^14:[0-5]\d$/;
/** 지금 방식이 오후 2시에 따로 고른 곳(주문 1207-1542 · 사장님 2026-12-07(서울) 15:42 「응」 — 물음 「다음으로 한 주 뒤에 두 방식 가운데 어느 쪽이 나았는지 견줘서 보고할까요?」의 답)
 *  su21-s36.json noon.way(su21.py 가 같은 오후 2시 값으로 지금 방식 s36-v3 — su21_s36_now.py — 을 따로 셈) → 장부 noonW 에 그날 처음 한 번(새 방식 noon 과 같은 때 값일 때만) · 사지는 않음
 *  12월 8일부터(새 방식으로 사는 첫날 · 주문 1207-1347) · 값을 적는 회사(need)에 넣어 그날 값 · 9시 시초가 · 3시 바로 전 값도 적음 → 한 주 뒤 같은 법으로 견줌(scripts/atlas11/next/way_compare.mjs)
 *  꼴이 틀린 날은 버림(장부 꼴 맞대기 okSettle 에 넣지 않음 — 이 칸이 틀려 장부 전체를 새로 쓰는 일이 없게) */
export const WAY_RULE = 's36-v3', WAYW_FROM = '2026-12-08';
/** 빠진 날 낮 꾀 채우기(주문 1214-2209 · 사장님 2026-12-14(서울) 22:09 「더 정확허게 해」 · 12-15 00:52 「더 현명하게 해」 — 물음 「오늘 빠진 오후 2시 꾀를 … 채울까요?」의 답)
 *  reports/atlas11/su21/noon-fill.json(scripts/atlas11/next/noon_redo.py — su21.py 낮 꾀 칸을 그날 판 · 그날 앞 장날까지 종가 · 오후 2시 정각 값 · 판 날로 되돌린 몸집으로 그대로 다시 센 것)
 *  → 장부에 그날 낮 꾀가 없을 때만 한 번(먼저 적은 날은 그대로 · 고치지 않음) · 오후 2시로 고른 날(12월 7일)부터 · 판 날까지(지난 날만 — 그날 장중은 지금 시장 값으로 위 ①'' 가 함)
 *  · 새 방식 낮 꾀(noon)는 s36-v4 일 때만 · 지금 방식(noonW)은 12월 8일부터 s36-v3 일 때만 · 어떻게 셌는지(fill)를 그 날 칸에 남김(화면 자료에는 그 날 꼴 그대로) */
export const FILL_RULE = 's36-v4';
const fillMeta = f => Object.fromEntries(Object.entries(f && typeof f === 'object' && !Array.isArray(f) ? f : {}).filter(([k, v]) => /^[a-z]{2,8}$/.test(k) && typeof v === 'string' && v.length <= 400));
const fillG = g => { const o = {}; for (const k of S36) { const cs = [...new Set((Array.isArray(g?.[k]) ? g[k] : []).map(String).filter(c => CODE.test(c)))]; if (cs.length) o[k] = cs; } return o; };
export function fillNoon(B, fill, {start = START, asOf = null} = {}) {
  const added = [];
  for (const [d, f] of Object.entries(fill && typeof fill === 'object' && !Array.isArray(fill) ? fill : {}).sort(([a], [b]) => (a < b ? -1 : 1))) {
    if (!DAY.test(d) || d < start || d < PICK_FROM || !DAY.test(asOf ?? '') || d > asOf || B.noon?.[d] || !f || typeof f !== 'object' || !noonHmOk(d, f.hm) || f.noon?.rule !== FILL_RULE) continue;
    const g = fillG(f.noon?.g), meta = fillMeta(f.fill);
    if (!Object.keys(g).length || !meta.made) continue;
    (B.noon ??= {})[d] = {hm: f.hm, at: typeof f.at === 'string' ? f.at : null, g, fill: meta}; added.push(d);
    const gw = fillG(f.way?.g);
    if (d >= WAYW_FROM && f.way?.rule === WAY_RULE && Object.keys(gw).length && !B.noonW?.[d]) (B.noonW ??= {})[d] = {hm: f.hm, at: typeof f.at === 'string' ? f.at : null, rule: WAY_RULE, g: gw, fill: meta};
  }
  if (added.length) { B.noon = Object.fromEntries(Object.keys(B.noon).sort().map(d => [d, B.noon[d]])); if (B.noonW) B.noonW = Object.fromEntries(Object.keys(B.noonW).sort().map(d => [d, B.noonW[d]])); }
  return added;
}
/** 그날 고른 때가 맞나 — 12월 7일부터 14:00 ~ 14:59 · 그 전은 13:00 ~ 13:59 */
export const noonHmOk = (d, hm) => (typeof d === 'string' && d >= PICK_FROM ? NOON_HM2 : NOON_HM).test(String(hm ?? ''));
export const BUY5_FROM = '2026-11-30', BUY5_NEED = 5, BUY5_ON = 'noon', NOON_HM = /^13:[0-5]\d$/; // 첫 사는 날 · 꾀 수 · 오후 1시에 고른 회사를 그날 종가로 · 고르는 때(13:00 ~ 13:59)
/** 꾀 셋 이상(주문 1130-1529 · 사장님 2026-11-30(서울) 15:29 「살 종목이 꾀가 겹치는 5가지가 겹쳐야 매수할 종목이잖라 / 꾀가 3가지 겹치는걸로 수정 해」
 *  — docs/design/buy3-2026-11-30/order-1529.txt) — 12월 1일 오후 1시 고르기부터 그날 꾀 셋 이상이 함께 고른 회사를 삼(꾀마다 10주 · 그날 종가 · 파는 법 그대로)
 *  11월 30일은 오후 2시 카톡으로 이미 알린 대로 꾀 다섯 이상 그대로(지난 기록은 고치지 않음) */
export const BUY3_FROM = '2026-12-01', BUY3_NEED = 3;
/** 그날 사는 데 필요한 꾀 수 — 12월 1일부터 셋 · 그 전(11월 30일)은 다섯 */
export const needOf = d => (typeof d === 'string' && d >= BUY3_FROM ? BUY3_NEED : BUY5_NEED);
/** 사고팔기 때(주문 1204-0557 · 사장님 2026-12-04(서울) 05:57 「그러면 이제부터 마수 매도를 가장 유릴한 시간에 몯 하게 시스템을 수정하라 그리고 매수 매도 시간을 기록 하라」 · 06:02 「응」
 *    — docs/design/time-2026-12-04/order-0557.txt · 셈 바탕 = 같은 1년 364곳 하루 여덟 때: 주문 1204-0421 사는 때(3시 바로 전이 그날 종가보다 가장 쌈) · 1204-0519 파는 때(9시 시초가가 가장 비쌈))
 *  12월 4일부터: 오후 1시 꾀가 고른 회사(noon)를 그날 오후 3시 바로 전 값(장부 p3 — 14:59 봉까지 마지막 값)으로 삼 · 정한 날이 되면 그날 아침 9시 시초가(장부 op — 그날 첫 봉 시가)로 팖
 *    · 100원에 산 것이 88원이거나 더 낮게 끝난 날(종가)은 다음 장날 아침 9시 시초가로 팖 · 지금 들고 있는 것도 12월 4일부터 파는 것은 9시 시초가 · 12월 3일까지 끝난 거래는 그대로(종가)
 *    · 3시 값을 못 받은 날은 그날 종가로 사고 때를 15:30 으로 적음 · 9시 시초가가 없는 날(거래가 멈춘 날 · 값을 못 받은 날)은 그날 팔지 않고 다음 장날 9시 시초가
 *  값 = 「지금 시장 받기」(atlas11-su-now.yml) 다음 걸음 su_bars.mjs 가 네이버 분봉(한국거래소만)에서 받은 reports/atlas11/su-now/bars/<날>.json → 장부 op · p3(한 번 적은 값은 고치지 않음)
 *  장부 기록: 산 셈 [날, 묶음, 번호, 값, 산 때 'HH:MM'] · 판 셈 [how, 날, 값, 며칠째, 판 때 'HH:MM'] — 꾀(g01 ~ g36)만 · 다른 묶음은 그대로 종가(때 없음) */
export const TIME_FROM = '2026-12-04', TIME_RULE = 'time-v1', BUY_HM = '14:59', SELL_HM = '09:00', CLOSE_HM = '15:30';
/** 오후 단추 셋(주문 1205-2005 · 사장님 2026-12-05(서울) 20:05 「내가 오후 3시에 매수 버튼을 클릭하개 만들어 요즘 상승할곳이냐 횡보할것이냐 하락 것이냐를 그래서 하락한다면 가지고 있는 종목중 꾀가 5개 이하는 종목은 다음날 시초가에 팔고
 *    횡보일것 같으면 지금 과 같이 해 그리고 지금 분석한 파라미딩 매수법을 적용시켜」 · 20:09 「응」 — docs/design/view-2026-12-05/order-2005.txt)
 *  12월 7일부터 장날 14:00 ~ 15:20 에 사장님이 누른 것(lib/atlas11/su-view.mjs · 올리기 작업이 reports/atlas11/su21/view.json 에 받아 적음 · 안 누른 날 = flat)
 *  · up(오를 것 같다) = 그날 꾀 셋 넘게 겹친 회사를 꾀마다 10주 대신 「더 사기」로 — 묶음이 없으면 회사마다 first 주 · 다른 날 열린 묶음이 있고 그날 산 값이 바로 앞에 산 값보다 높으면 add 주 더
 *      더 사기 묶음은 처음 산 뒤 가장 높았던 값(산 값 포함)에서 100원당 drop 원 넘게(같아도) 내려온 때 그 값에 모두 팖('t') · 정한 날 없음 · 값을 보는 때 하루 여덟(9시 · 10 ~ 14시 지금 시장 받기 · 2시 59분 · 종가)
 *  · flat(옆으로 갈 것 같다) = 지금과 같이
 *  · down(내릴 것 같다) = 그날 전에 산 것 가운데 그날 끝에 들고 있는 것을 회사마다 모아 산 꾀(다른 꾀 수 · 더 사기 묶음은 그 묶음을 산 날 고른 꾀)를 셈 · down 개 이하면 다음 장날 9시 시초가에 팖('v') · 그날 새로 산 것은 지금처럼
 *  장부 기록: 더 사기 묶음 = site.up {rows: [[날, 번호, 산 값, 산 때, 주 수, [꾀 차례…]]], s: [판 셈]} · 꾀 장부(buys)와 섞지 않음 · 판 까닭 t(높은 값에서 내려옴) · v(내릴 것 같다) */
export const VIEW = Object.freeze({rule: 'view-v1', from: '2026-12-07', views: Object.freeze(['up', 'flat', 'down']), down: 5, first: 10, add: 5, drop: 5, slots: Object.freeze(['10', '11', '12', '13', '14'])});
/** 미리 찾은 예비 후보(주문 1207-0851 · 사장님 2026-12-07(서울) 08:51 「아니야 사는 거는 지금처럼 사 다만 살 예정일 후보만 먼저 발굴해 놓는 거야 알겠지?」
 *    — 주문 1207-0328(03:28 「응」 · 위 3분의 2를 이틀 뒤에 삼)을 바로잡음: 사는 법은 그대로(장날 낮 꾀 셋 이상 · 그날 오후 3시 바로 전 값) · 예비 후보는 화면에만 · docs/design/pre-2026-12-07/order-0851.txt)
 *  사는 날(12월 7일부터)마다 그 이틀 전 장날 낮(12월 4일까지는 오후 1시 · 12월 7일부터 오후 2시) 꾀가 고른 회사 모두 = 예비 후보(noon · 거래량 꾀 다섯 뺌)
 *    → 꾀가 많이 고른 회사부터 · 같으면 고른 꾀의 지난 기록(꾀 장부 — 고른 날 전 장날까지 산 것 · 그때 판 값이나 그때 값 ÷ 산 값 · 100원이 몇 원 · 꾀마다 하나 · 고른 꾀들의 평균 · 기록 없는 꾀는 빼고 다 없으면 100원)이 높은 회사부터 · 같으면 번호 차례
 *    · 이 줄로는 사지 않음(꾀 장부 buys 그대로) · 장날 = 장 달력(rolling-calendar sessions)이 덮으면 그것 · 아니면 장부 값 날 · 그 밖은 토 · 일 뺀 날
 *  화면 자료 pre {rule, from, lag, lists: [{pick, hm, buy, at: day | plan, n, rows: [[번호, 꾀 수, 지난 기록]]}]} */
export const PRE = Object.freeze({rule: 'pre-v2', from: '2026-12-07', lag: 2});
/** 단추 자료 파일(reports/atlas11/su21/view.json · {schema, days: {날: {v, at}}}) → {날: v} — 12월 7일부터 · 꼴이 맞는 것만 */
export function readViews(f) {
  const j = readJson(f), out = {};
  const days = j && typeof j === 'object' && j.days && typeof j.days === 'object' && !Array.isArray(j.days) ? j.days : {};
  for (const d of Object.keys(days).sort()) if (DAY.test(d) && d >= VIEW.from && VIEW.views.includes(days[d]?.v)) out[d] = days[d].v;
  return out;
}
/** 그날 꾀 다섯 이상이 고른 회사 — x = 그날 묶음 목록 {묶음: [번호…]} · 꾀마다 한 번만 셈 */
export function pick5(x, need = BUY5_NEED) {
  const n = new Map();
  for (const k of S36) for (const c of new Set(Array.isArray(x?.[k]) ? x[k] : [])) if (CODE.test(c ?? '')) n.set(c, (n.get(c) ?? 0) + 1);
  return new Set([...n].filter(([, v]) => v >= need).map(([c]) => c));
}
/** 예비 후보 줄 세우기(주문 1207-0328 · 1207-0851) — g = 그날 꾀가 고른 것 {꾀: [번호…]} · rec = 꾀마다 지난 기록 {꾀: 100원이 몇 원} → [{code, ks, n, w}] 꾀 수 많은 것부터 · 같으면 w 높은 것부터 · 같으면 번호 차례 */
export function preRank(g, rec = {}) {
  const by = new Map();
  for (const k of S36) for (const c of new Set(Array.isArray(g?.[k]) ? g[k] : [])) if (CODE.test(c ?? '')) (by.get(c) ?? by.set(c, []).get(c)).push(k);
  const rows = [...by].map(([code, ks]) => { const ws = ks.map(k => rec?.[k]).filter(fin); return {code, ks, n: ks.length, w: ws.length ? ws.reduce((a, v) => a + v, 0) / ws.length : 100}; });
  return rows.sort((a, b) => b.n - a.n || b.w - a.w || (a.code < b.code ? -1 : a.code > b.code ? 1 : 0));
}
/** 고른 날 d 부터 장날 k 뒤 — 장 달력(sessions)이 덮으면 그것 · 아니면 장부 값 날(td) · 그 밖은 토 · 일 뺀 날(holidays 뺌) */
export function nextSession(d, k, td = [], sessions = [], holidays = {}) {
  if (!DAY.test(d ?? '') || !(k >= 1)) return null;
  const S = Array.isArray(sessions) ? sessions.filter(x => DAY.test(x)) : [];
  if (S.length && d >= S[0]) { const i = S.findIndex(x => x > d); if (i >= 0 && i + k - 1 < S.length) return S[i + k - 1]; }
  const T = Array.isArray(td) ? td : [], j = T.indexOf(d);
  if (j >= 0 && j + k < T.length) return T[j + k];
  let x = new Date(d + 'T00:00:00Z'), n = 0;
  while (n < k) { x = new Date(x.getTime() + 864e5); const s = x.toISOString().slice(0, 10), wd = x.getUTCDay(); if (wd !== 0 && wd !== 6 && !holidays?.[s]) n++; }
  return x.toISOString().slice(0, 10);
}
/** 꾀마다 지난 기록(주문 1207-0328 · 1207-0851) — 고른 날 d 전 장날까지 산 것(꾀 g01 ~ g36) · 그때(d 전 장날까지) 판 값이나 들고 있는 값 ÷ 산 값 → {꾀: 100원이 몇 원} · 파는 셈은 장부 sellOne 그대로 */
export function kkoeRec(B, buys, d, start = START) {
  const td = tradeDays(B, null, start).filter(x => x < d), at = new Map(td.map((x, i) => [x, i])), q = Number.isInteger(B?.qty) && B.qty > 0 ? B.qty : QTY, per = {};
  for (const b of buys) {
    const [bd, ki, code, buy, hm] = b, k = KINDS[ki], n = SELL_DAYS[k];
    if (!(bd < d) || !n || !fin(buy) || !at.has(bd)) continue;
    const x = sellOne(B?.px?.[code], td, at.get(bd), buy, n, {op: B?.op?.[code], from: TIME_FROM, at0: hm === BUY_HM});
    if (!Array.isArray(x) || !fin(x[2])) continue;
    const m = (per[k] ??= {c: 0, v: 0}); m.c += buy * q; m.v += x[2] * q;
  }
  return Object.fromEntries(Object.entries(per).filter(([, m]) => m.c > 0).map(([k, m]) => [k, 100 * m.v / m.c]));
}
const SIX =['hot', 'bloom', 'money', 'hotNext', 'bloomNext', 'moneyNext'];
const DAY = /^\d{4}-\d{2}-\d{2}$/, CODE = /^[0-9A-Z]{6}$/;
const fin = v => typeof v === 'number' && Number.isFinite(v) && v > 0;
const readJson = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
const readGz = f => { try { return JSON.parse(zlib.gunzipSync(fs.readFileSync(f)).toString('utf8')); } catch { return null; } };

export const emptySettle = () => ({schema: BOOK_SCHEMA, qty: QTY, note: '정산 장부 — 조용한 힘 일곱(그날 판) · 서른여섯 꾀 일곱씩(그날 판) · 겹친 곳(그날 판) · 회사마다 날마다 마지막 값 · 한 번 적은 날 · 값은 고치지 않음', quiet: {}, s36: {}, ovl: {}, noon: {}, px: {}, co: {}});
/** 지금 방식 오후 2시 칸(주문 1207-1542) — 꼴이 맞는 날만 남김(첫날 전 · 틀린 꼴은 버림 · 장부 전체는 비우지 않음) */
export const okNoonW = (W, start = START) => Object.fromEntries(Object.entries(W && typeof W === 'object' && !Array.isArray(W) ? W : {})
  .filter(([d, r]) => DAY.test(d) && d >= start && !!r && typeof r === 'object' && noonHmOk(d, r.hm) && r.rule === WAY_RULE && !!r.g && typeof r.g === 'object' && !Array.isArray(r.g)
    && Object.entries(r.g).every(([k, cs]) => S36.includes(k) && Array.isArray(cs) && cs.length > 0 && cs.every(c => CODE.test(c))))
  .sort(([a], [b]) => (a < b ? -1 : 1)));
/** 날마다 두 방식이 산 곳 늘고 준 돈(주문 1207-2030 · 사장님 2026-12-07(서울) 20:30 「응」 — 물음 「이 칸에 두 방식이 산 곳이 날마다 얼마나 늘고 줄었는지도 보여 드릴까요?」의 답)
 *  way_compare.mjs compareWays 와 같은 법(주문 1207-1542 에 12월 7일 미리 정함) — 그날 꾀 셋 이상이 함께 고른 곳 · 꾀마다 10주 · 그날 오후 3시 바로 전 값(없으면 그날 마지막 값) · 판 날(asOf)까지 가장 늦은 마지막 값으로 맞댐 · 팔지 않음
 *  날 = 장부 noonW 가운데 12월 8일부터 · 새 방식 낮 꾀와 같은 때 값 · 판 날까지(그날 마지막 값이 오기 전 날은 뺌) → {rule, at, need, qty, days: {날: {new, now}}, all: {new, now, n}} | null */
export function wayVsOf(B, asOf, start = START) {
  if (!DAY.test(asOf ?? '')) return null;
  const W = okNoonW(B?.noonW, start), days = Object.keys(W).filter(d => d >= WAYW_FROM && d <= asOf && B?.noon?.[d]?.hm === W[d].hm).sort();
  if (!days.length) return null;
  const side = X => ({lots: X.lots, miss: X.miss, cost: X.cost, value: X.value, gain: X.gain, up: X.up, down: X.down, per100: X.per100});
  const days1 = Object.fromEntries(days.map(d => { const C = compareWays(B, {from: d, to: d, at: asOf, need: BUY3_NEED, qty: QTY}); return [d, {new: side(C.new), now: side(C.now)}]; }));
  const A = compareWays(B, {from: days[0], to: days[days.length - 1], at: asOf, need: BUY3_NEED, qty: QTY});
  return {rule: 'wayvs-v1', at: asOf, need: BUY3_NEED, qty: QTY, days: days1, all: {new: side(A.new), now: side(A.now), n: A.days.length}};
}
/** 장부 꼴 맞대기 */
export function okSettle(B) {
  return !!B && B.schema === BOOK_SCHEMA && B.qty === QTY && B.quiet && typeof B.quiet === 'object' && B.px && typeof B.px === 'object' && B.co && typeof B.co === 'object'
    && Object.entries(B.quiet).every(([d, cs]) => DAY.test(d) && Array.isArray(cs) && cs.every(c => CODE.test(c)))
    && Object.entries(B.px).every(([c, m]) => CODE.test(c) && m && typeof m === 'object' && Object.entries(m).every(([d, v]) => DAY.test(d) && fin(v)))
    && (B.t11 == null || typeof B.t11 === 'object') // 주문 1113-2033 의 옛 기록(읽으면 지움)
    && (B.s36 == null || (typeof B.s36 === 'object' && Object.entries(B.s36).every(([d, x]) => DAY.test(d) && x && typeof x === 'object'
      && Object.entries(x).every(([k, cs]) => S36.includes(k) && Array.isArray(cs) && cs.every(c => CODE.test(c))))))
    && (B.ovl == null || (typeof B.ovl === 'object' && Object.entries(B.ovl).every(([d, cs]) => DAY.test(d) && Array.isArray(cs) && cs.every(c => CODE.test(c))))) // 겹친 곳(주문 1114-0802)
    && (B.mk == null || (typeof B.mk === 'object' && Object.entries(B.mk).every(([d, f]) => DAY.test(d) && fin(f)))) // 판 전체 하루 몫(주문 1123-2358)
    && (B.noon == null || (typeof B.noon === 'object' && Object.entries(B.noon).every(([d, r]) => DAY.test(d) && r && typeof r === 'object' && noonHmOk(d, r.hm) && r.g && typeof r.g === 'object'
      && Object.entries(r.g).every(([k, cs]) => S36.includes(k) && Array.isArray(cs) && cs.every(c => CODE.test(c)))))); // 오후 1시 꾀(주문 1129-0018)
}
const indOf = c => c?.group?.industry ?? c?.group?.label ?? c?.ind ?? null;

/** 날마다 묶음 목록 — {날: {묶음: [번호…]}} · 여섯은 days.json(그날 판 날이 없고 su21 이 그 판이면 그날 su21 목록) · top3 = 달력 장부 · quiet = 장부 */
export function listsOf({days, sbook, su, suNext, quiet, s36 = {}, ovl = {}, start = START}) {
  const out = {}, put = (d, k, cs) => { if (!DAY.test(d ?? '') || d < start || !Array.isArray(cs) || !cs.length) return; ((out[d] ??= {})[k] = cs.filter(c => CODE.test(c))); };
  for (const [d, x] of Object.entries(days?.days ?? {})) for (const k of SIX) put(d, k, x?.lists?.[k]);
  const sd = su?.asOf?.board;
  if (DAY.test(sd ?? '') && !days?.days?.[sd]) for (const k of SIX) put(sd, k, ((k.endsWith('Next') ? suNext?.lists?.[k] ?? su?.lists?.[k] : su?.lists?.[k]) ?? []).map(c => c.code));
  for (const x of sbook?.days ?? []) put(x.board, 'top3', [...(x.picks ?? [])].sort((a, b) => a.place - b.place).map(p => p.code));
  for (const [d, cs] of Object.entries(quiet ?? {})) put(d, 'quiet', cs);
  for (const [d, x] of Object.entries(s36 ?? {})) for (const k of S36) put(d, k, x?.[k]); // 서른여섯 꾀(주문 1113-2224)
  for (const [d, cs] of Object.entries(ovl ?? {})) put(d, OVL, cs); // 겹친 곳(주문 1114-0802)
  return Object.fromEntries(Object.keys(out).sort().map(d => [d, out[d]]));
}

/** 장부 한 걸음 — 조용한 힘 그날 일곱 · 이름 · 업종 · 값 적기 · {book, added, cut}(들어온 장부는 바꾸지 않음)
 *  su = su21.json · board = 오늘 판(board.json) · stored = {날: 저장된 판} · sbook = su21-book.json · days = days.json · start = 정산 첫날 */
export function stepSettle(book0, {su, suNext, board, stored = {}, sbook, days, s36 = null, start = START, cal = [], bars = {}, fill = null}) { // fill = 빠진 날 낮 꾀(noon-fill.json days · 주문 1214-2209) // cal = 장이 열린 날(atlas/data/days.json dates · 판 전체 하루 몫의 21 장날 — 주문 1123-2358) · bars = 사고팔기 때 값(storedBars · 주문 1204-0557)
  const B = JSON.parse(JSON.stringify(okSettle(book0) ? book0 : emptySettle()));
  B.s36 ??= {}; B.ovl ??= {};
  let added = null, added36 = [], addedO = null, addedN = null, addedW = null, addedF = [];
  // ⓪ 첫날 전 기록은 지움(주문 1112-2042) — 조용한 힘 · 값(이름은 ② 뒤에 쓰는 회사만 남김)
  const cut = {quiet: Object.keys(B.quiet).filter(d => d < start).length, px: Object.values(B.px).reduce((a, m) => a + Object.keys(m).filter(d => d < start).length, 0)};
  if (B.t11) { cut.t11 = Object.keys(B.t11).length; delete B.t11; } // 주문 1113-2224 「11 가지로 하지 말고」 — 특징 열하나 기록은 지움
  B.quiet = Object.fromEntries(Object.entries(B.quiet).filter(([d]) => d >= start));
  B.s36 = Object.fromEntries(Object.entries(B.s36).filter(([d]) => d >= start));
  B.ovl = Object.fromEntries(Object.entries(B.ovl).filter(([d]) => d >= start));
  B.noon = Object.fromEntries(Object.entries(B.noon ?? {}).filter(([d]) => d >= start));
  B.noonW = okNoonW(B.noonW, start); // 지금 방식 오후 2시(주문 1207-1542) — 꼴이 틀린 날은 버림
  for (const code of Object.keys(B.px)) { B.px[code] = Object.fromEntries(Object.entries(B.px[code]).filter(([d]) => d >= start)); if (!Object.keys(B.px[code]).length) delete B.px[code]; }
  // ① 조용한 힘 일곱 — 그날 판(su21.json asOf.board)으로 한 번 적음(먼저 적은 날은 그대로) · su21 판 날 = 오늘 판 날일 때만(묵은 su21 로 지난 날을 적지 않음 — 11-13 08:59 묵은 판이 11월 6일을 적은 일)
  const sd = su?.asOf?.board, q = (su?.lists?.quiet ?? []).map(c => c?.code).filter(c => CODE.test(c ?? ''));
  if (DAY.test(sd ?? '') && sd >= start && sd === board?.asOf && q.length && !B.quiet[sd]) { B.quiet[sd] = q; added = sd; B.quiet = Object.fromEntries(Object.keys(B.quiet).sort().map(d => [d, B.quiet[d]])); }
  // ①' 서른여섯 꾀(주문 1113-2224) — su21-s36.json 판 날 = 셈한 자료 날 = 오늘 판 날일 때만 · 꾀마다 그날 처음 빈 목록이 아닐 때 한 번(거래량 다섯은 받은 때만 차므로 꾀마다 따로)
  const td = s36?.asOf?.board;
  if (s36?.rule && DAY.test(td ?? '') && td >= start && td === board?.asOf && s36?.asOf?.data === td) {
    for (const k of S36) {
      const cs = (s36.lists?.[k] ?? []).map(x => x?.code).filter(c => CODE.test(c ?? ''));
      if (cs.length && !B.s36[td]?.[k]) { (B.s36[td] ??= {})[k] = cs; added36.push(k); }
    }
    B.s36 = Object.fromEntries(Object.keys(B.s36).sort().map(d => [d, B.s36[d]]));
    // 겹친 곳(주문 1114-0802) — 같은 날 조건 · 그날 처음 빈 목록이 아닐 때 한 번(먼저 적은 날은 그대로)
    const oc = (s36.ovl?.rule && Array.isArray(s36.ovl.list) ? s36.ovl.list : []).map(x => x?.code).filter(c => CODE.test(c ?? ''));
    if (oc.length && !B.ovl[td]) { B.ovl[td] = oc; addedO = td; B.ovl = Object.fromEntries(Object.keys(B.ovl).sort().map(d => [d, B.ovl[d]])); }
  }
  // ①'' 낮 꾀(주문 1129-0018 · 12월 7일부터 오후 2시 — 주문 1205-0808) — su21-s36.json noon(지금 시장 13:00 ~ 13:59 · 12월 7일부터 14:00 ~ 14:59 값으로 다시 센 서른여섯 꾀 · 거래량 꾀 다섯 뺌) · 판 날 뒤의 장중 날 · 11월 30일부터 · 그날 처음 한 번(먼저 적은 날은 그대로 · 고치지 않음)
  const nn = s36?.noon;
  if (nn && typeof nn === 'object' && DAY.test(nn.day ?? '') && nn.day >= start && nn.day >= BUY5_FROM && nn.day > (board?.asOf ?? '') && noonHmOk(nn.day, nn.hm) && nn.lists && typeof nn.lists === 'object' && !B.noon[nn.day]) {
    const g = {}; for (const k of S36) { const cs = [...new Set((Array.isArray(nn.lists[k]) ? nn.lists[k] : []).map(String).filter(c => CODE.test(c)))]; if (cs.length) g[k] = cs; }
    B.noon[nn.day] = {hm: nn.hm, at: typeof nn.at === 'string' ? nn.at : null, g}; addedN = nn.day;
    B.noon = Object.fromEntries(Object.keys(B.noon).sort().map(d => [d, B.noon[d]]));
  }
  // ①''' 지금 방식 오후 2시(주문 1207-1542) — su21-s36.json noon.way · 새 방식 낮 꾀를 적은 그 때 값(hm 같음)일 때만 · 12월 8일부터 · 그날 처음 한 번(고치지 않음) · 사지는 않음
  const nw = nn?.way;
  if (nn && DAY.test(nn.day ?? '') && nn.day >= start && nn.day >= WAYW_FROM && B.noon[nn.day] && B.noon[nn.day].hm === nn.hm && nw && nw.rule === WAY_RULE && nw.lists && typeof nw.lists === 'object' && !B.noonW[nn.day]) {
    const g = {}; for (const k of S36) { const cs = [...new Set((Array.isArray(nw.lists[k]) ? nw.lists[k] : []).map(String).filter(c => CODE.test(c)))]; if (cs.length) g[k] = cs; }
    if (Object.keys(g).length) { B.noonW[nn.day] = {hm: nn.hm, at: typeof nn.at === 'string' ? nn.at : null, rule: WAY_RULE, g}; addedW = nn.day; B.noonW = Object.fromEntries(Object.keys(B.noonW).sort().map(d => [d, B.noonW[d]])); }
  }
  addedF = fillNoon(B, fill, {start, asOf: board?.asOf ?? null}); // ①'''' 빠진 날 낮 꾀 채우기(주문 1214-2209) — 그 날 칸이 없을 때만 한 번
  const L = listsOf({days, sbook, su, suNext, quiet: B.quiet, s36: B.s36, ovl: B.ovl, start});
  const need = new Set([...Object.values(L).flatMap(x => Object.values(x).flat()), ...Object.values(B.noon).flatMap(r => Object.values(r.g ?? {}).flat()), ...Object.values(B.noonW).flatMap(r => Object.values(r.g ?? {}).flat())]); // 오후 1시 꾀가 고른 회사도 값 · 이름을 적음(그날 종가로 사려면)
  for (const code of Object.keys(B.co)) if (!need.has(code)) { delete B.co[code]; cut.co = (cut.co ?? 0) + 1; }
  // ② 이름 · 업종 — 오늘 판 → 저장된 판(늦은 날 먼저) → 그대로
  const co = new Map((board?.companies ?? []).map(c => [c.code, c]));
  for (const code of need) {
    const c = co.get(code) ?? Object.keys(stored).sort().reverse().map(d => (stored[d]?.companies ?? []).find(x => x?.code === code)).find(Boolean);
    if (c?.name) B.co[code] = [String(c.name), indOf(c) ?? B.co[code]?.[1] ?? null];
  }
  // ③ 값 — 한 번 적은 값은 그대로(??=)
  const mark = (code, d, v) => { if (!need.has(code) || !DAY.test(d ?? '') || d < start || !fin(v)) return; (B.px[code] ??= {})[d] ??= v; };
  for (const [code, ser] of Object.entries(sbook?.px ?? {})) for (const [d, v] of (Array.isArray(ser) ? ser : Object.entries(ser ?? {}))) mark(code, d, v);
  for (const [d, b] of Object.entries(stored)) for (const c of b?.companies ?? []) if (c?.date === d) mark(c.code, d, c.close);
  const cd = [su?.lists ?? {}, suNext?.lists ?? {}].flatMap(x => Object.values(x).flat()).find(x => Array.isArray(x?.cd) && x.cd.length === 21 && x.cd[20] === board?.asOf)?.cd ?? null;
  for (const c of board?.companies ?? []) {
    if (c?.date === board?.asOf) mark(c.code, c.date, c.close);
    if (cd && Array.isArray(c.c) && c.c.length === 21 && c.cFrom === cd[0] && c.date === cd[20]) cd.forEach((d, j) => mark(c.code, d, c.c[j]));
  }
  for (const code of Object.keys(B.px)) B.px[code] = Object.fromEntries(Object.entries(B.px[code]).sort(([a], [b]) => a.localeCompare(b)));
  B.px = Object.fromEntries(Object.keys(B.px).sort().map(c => [c, B.px[c]]));
  B.co = Object.fromEntries(Object.keys(B.co).sort().map(c => [c, B.co[c]]));
  // ③' 사고팔기 때 값(주문 1204-0557) — 9시 시초가(op) · 3시 바로 전 값(p3) · 12월 4일부터 · 값을 적는 회사(need)만 · 한 번 적은 값은 고치지 않음(??=)
  //    꼴이 틀린 줄은 버림(장부 꼴 맞대기 okSettle 에 넣지 않음 — 이 두 칸이 틀려 장부 전체를 새로 쓰는 일이 없게)
  const xm = m => Object.fromEntries(Object.entries(m && typeof m === 'object' && !Array.isArray(m) ? m : {}).filter(([c, x]) => CODE.test(c) && x && typeof x === 'object' && !Array.isArray(x))
    .map(([c, x]) => [c, Object.fromEntries(Object.entries(x).filter(([d, v]) => DAY.test(d) && d >= TIME_FROM && fin(v)))]).filter(([, x]) => Object.keys(x).length));
  B.op = xm(B.op); B.p3 = xm(B.p3);
  const addX = (k, code, d, v) => { if (need.has(code) && DAY.test(d) && d >= TIME_FROM && fin(v)) (B[k][code] ??= {})[d] ??= v; };
  for (const [d, x] of Object.entries(bars ?? {})) { for (const [code, v] of Object.entries(x?.o ?? {})) addX('op', code, d, v); for (const [code, v] of Object.entries(x?.t ?? {})) addX('p3', code, d, v); }
  for (const k of ['op', 'p3']) { B[k] = Object.fromEntries(Object.keys(B[k]).sort().map(c => [c, Object.fromEntries(Object.entries(B[k][c]).sort(([a], [b]) => a.localeCompare(b)))])); if (!Object.keys(B[k]).length && book0?.[k] == null) delete B[k]; } // 값이 처음 올 때까지 칸을 만들지 않음
  // ④ 판 전체 하루 몫(주문 1123-2358 · 사장님 2026-11-23(서울) 23:58 「너 맘대로 해」 — 장부 잣대 1번 「시장과 나란히」 · docs/design/sonja-ledger11-2026-11-23/brief.md)
  //    그날 판 우량주를 같은 돈으로 고르게 나눠 든 셈의 하루 몫 = 회사마다 「그 전 장날 값 → 그날 값」의 평균 · 첫날 뒤 날마다 한 번 적음(먼저 적은 날은 그대로 · 고치지 않음)
  //    오늘 판 21날 값(c · 날은 su21 cd)으로 셈 · 하루에 30% 넘게 움직인 값(쪼개기 · 합치기)은 뺌 · 회사 100곳 넘을 때만
  B.mk = Object.fromEntries(Object.entries(B.mk ?? {}).filter(([d, f]) => DAY.test(d) && d > start && fin(f)));
  //    21 장날 = 장이 열린 날(cal)에서 판 날까지 21날 → 없으면 su21 cd(2026-11-24 올림 두 번 장부 mk 가 빔 — su21.json 목록 첫 cd 는 한 회사의 날(180640 · 10-23 ~ 11-23 · 쉰 날이 있어
  //    판 cFrom 10-26 과 다름)이라 거의 모든 회사가 빠짐 · 장이 열린 날을 먼저 씀)
  const calCd = (() => { const T = [...new Set((Array.isArray(cal) ? cal : []).filter(d => DAY.test(d ?? '')))].sort(), i = T.lastIndexOf(board?.asOf ?? ''); return i >= 20 ? T.slice(i - 20, i + 1) : null; })();
  const cdM = [calCd, cd].find(x => Array.isArray(x) && x.length === 21 && x[20] === board?.asOf) ?? null;
  if (cdM) {
    const cd = cdM;
    for (let j = 1; j < 21; j++) {
      const d = cd[j];
      if (!DAY.test(d ?? '') || d <= start || B.mk[d] != null) continue;
      const xs = [];
      for (const c of board?.companies ?? []) {
        if (!Array.isArray(c?.c) || c.c.length !== 21 || c.cFrom !== cd[0] || c.date !== cd[20] || !fin(c.c[j]) || !fin(c.c[j - 1])) continue;
        const r = c.c[j] / c.c[j - 1];
        if (r > 0.7 && r < 1.3) xs.push(r);
      }
      if (xs.length >= MK_MIN) B.mk[d] = Math.round(xs.reduce((s, x) => s + x, 0) / xs.length * 1e6) / 1e6;
    }
  }
  B.mk = Object.fromEntries(Object.keys(B.mk).sort().map(d => [d, B.mk[d]]));
  if (!Object.keys(B.noonW).length && book0?.noonW == null) delete B.noonW; // 지금 방식 오후 2시 — 처음 적을 때까지 칸을 만들지 않음(주문 1207-1542)
  return {book: B, added, added36, addedO, addedN, addedW, addedF, lists: L, cut};
}

/** 화면 자료 — 산 셈(날 · 묶음 · 번호 · 산 값) · 지금(회사마다 오늘 판 날까지 가장 늦은 값 · 그 날) · 묶음 첫날 · 다시 센 날 끝 · 못 센 수 */
export function siteSettle(B, L, asOf, days, start = START, X = null) { // X = {view: {날: up | flat | down}, hours: storedHours} — 오후 단추 셋(주문 1205-2005 · 없으면 지금처럼)
  const SE = Array.isArray(X?.stop) ? X.stop.filter(E => DAY.test(E?.day ?? '') && /^\d{2}:\d{2}$/.test(E?.hm ?? '')) : [], halt = (d, hm) => stopAt(SE, d, hm); // 사고팔기 멈춤(주문 1209-1418) — X.stop(올리기 셈은 STOP.ev · 시험은 넣을 때만)
  let nStop = 0; // 멈춰서 안 산 산 셈 수(꾀 장부 · 여덟 묶음 · 겹친 곳)
  const V = Object.fromEntries(Object.entries(X?.view ?? {}).filter(([d]) => !halt(d, BUY_HM))), upC = {}; // upC = 오를 것 같다 날 더 사기 고를 곳 {날: [{code, px, hm, kis}]} · 멈춘 뒤 단추는 듣지 않음(그날 2시 59분부터 드는 단추 — 주문 1209-1418)
  const buys = [], miss = Object.fromEntries(KINDS.map(k => [k, 0])), from = {}, now = {}, pk = {}; // pk = 장이 끝난 뒤 꾀가 고른 곳(11월 30일 판부터 — 꾀 산 셈은 오후 1시 꾀 다섯 이상만이라 「여러 꾀가 고른 회사」 · 회사 쪽 날마다 꾀 수는 이것으로 셈)
  // 사고팔기 셈이 닿는 날(주문 1204-0557) — 판 날 뒤라도 9시 시초가 · 3시 바로 전 값을 받은 장날(장 중 그날)까지: 아침 9시에 판 것 · 오후 3시 바로 전에 산 것을 그날 바로 적음
  const xd = [...new Set([B?.op, B?.p3].flatMap(m => Object.values(m ?? {}).flatMap(x => Object.keys(x ?? {}))))].filter(d => DAY.test(d) && d >= TIME_FROM).sort();
  const to = asOf && xd.length && xd[xd.length - 1] > asOf ? xd[xd.length - 1] : asOf;
  for (const [d, x] of Object.entries(L)) {
    if (asOf && d > asOf) continue;
    const late = d >= BUY5_FROM; // 이 판부터는 장이 끝난 뒤 고른 꾀로 사지 않음 — 오후 1시 꾀 다섯 이상만 그날 종가로(주문 1128-2046 · 1129-0018 · 아래)
    if (late) { const g = Object.fromEntries(S36.filter(k => Array.isArray(x[k]) && x[k].length).map(k => [k, [...x[k]]])); if (Object.keys(g).length) pk[d] = g; }
    KINDS.forEach((k, i) => {
      if (late && S36.includes(k)) return;
      for (const code of x[k] ?? []) {
        if (halt(d, CLOSE_HM)) { nStop++; continue; } // 멈춘 뒤 장 끝에 살 것(주문 1209-1418)
        const v = B.px?.[code]?.[d];
        if (!fin(v)) { miss[k]++; continue; }
        buys.push(S36.includes(k) ? [d, i, code, v, CLOSE_HM] : [d, i, code, v]); from[k] ??= d; // 꾀는 산 때를 적음(주문 1204-0557 — 장이 끝난 뒤 고른 꾀는 그날 종가 15:30)
      }
    });
  }
  // 오후 1시 꾀 다섯 이상(주문 1129-0018) — 그날 종가로 고른 꾀마다 10주(장부 값이 있을 때 · 장이 아직이면 다음 셈에)
  const noon = Object.fromEntries(Object.entries(B.noon ?? {}).filter(([d, r]) => DAY.test(d) && d >= start && d >= BUY5_FROM && r?.g).sort(([a], [b]) => (a < b ? -1 : 1)).map(([d, r]) => [d, {hm: r.hm, g: r.g}]));
  // 지금 방식 오후 2시(주문 1207-1847 · 사장님 2026-12-07(서울) 18:47 「응」 — 물음 「꾀 탭에서 두 방식이 날마다 고른 회사를 볼 수 있게 할까요?」의 답) — 장부 noonW 가운데 새 방식 낮 꾀와 같은 때 값인 날만 · 화면 자료에만(사지 않음)
  const noonW = Object.fromEntries(Object.entries(okNoonW(B.noonW, start)).filter(([d, r]) => d >= WAYW_FROM && noon[d] && noon[d].hm === r.hm).map(([d, r]) => [d, {hm: r.hm, g: r.g}]));
  // 12월 4일부터 그날 오후 3시 바로 전 값(장부 p3 · 주문 1204-0557) — 3시 값을 못 받은 날은 그날 종가(산 때 15:30) · 둘 다 없으면 아직 안 삼(다음 셈에)
  for (const [d, r] of Object.entries(noon)) {
    if (to && d > to) continue;
    const ok5 = pick5(r.g, needOf(d)), late = d >= TIME_FROM; // 12월 1일부터 꾀 셋 이상(주문 1130-1529)
    for (const k of S36) { const i = KINDS.indexOf(k);
      for (const code of new Set(Array.isArray(r.g[k]) ? r.g[k] : [])) {
        if (!ok5.has(code)) continue;
        const p3 = late ? B.p3?.[code]?.[d] : null, v = fin(p3) ? p3 : B.px?.[code]?.[d];
        if (halt(d, late && fin(p3) ? BUY_HM : CLOSE_HM)) { nStop++; continue; } // 멈춘 뒤 살 것(주문 1209-1418) — 산다면 살 때(3시 바로 전 값이 있으면 2시 59분 · 없으면 장 끝)
        if (!fin(v)) { if (!(asOf && d > asOf)) miss[k]++; continue; } // 판 날 뒤 장 중 그날(오후 3시 전) — 아직 안 산 것이지 값이 없는 것이 아님(못 센 수에 넣지 않음)
        if (V[d] === 'up' && d >= VIEW.from) { const L0 = (upC[d] ??= []), c0 = L0.find(c => c.code === code) ?? (L0.push({code, px: v, hm: fin(p3) ? BUY_HM : CLOSE_HM, kis: []}), L0[L0.length - 1]); c0.kis.push(i); continue; } // 오를 것 같다 — 꾀마다 10주 대신 더 사기(주문 1205-2005)
        buys.push([d, i, code, v, fin(p3) ? BUY_HM : CLOSE_HM]); from[k] ??= d; } }
  }
  // 미리 찾은 예비 후보(주문 1207-0851) — 고른 날마다 줄 세움(꾀 수 · 같으면 지난 기록 · 같으면 번호) · 장날 둘 뒤(사는 날)의 예비 후보 · 화면에만(이 줄로는 사지 않음 — 사는 것은 위 그날 꾀 셋 이상)
  //   사는 날이 아직 안 온 줄도 적음(at plan — 장 달력으로 센 사는 날) · 지난 기록은 고른 날 전 장날까지(고른 때 이미 아는 것만 — 줄이 나중에 바뀌지 않음)
  const PF = DAY.test(String(X?.preFrom ?? '')) ? X.preFrom : PRE.from; // 예비 후보 첫 사는 날(X.preFrom = 시험)
  const tdA = tradeDays(B, to, start), sess = Array.isArray(X?.sessions) ? X.sessions : [], hol = X?.holidays && typeof X.holidays === 'object' ? X.holidays : {};
  const pre = {rule: PRE.rule, from: PF, lag: PRE.lag, lists: []};
  for (const [d, r] of Object.entries(noon)) {
    const D = nextSession(d, PRE.lag, tdA, sess, hol);
    if (!D || D < PF) continue;
    const rows = preRank(r.g, kkoeRec(B, buys, d, start)), got = tdA.includes(D) && !(to && D > to);
    pre.lists.push({pick: d, hm: r.hm, buy: D, at: got ? 'day' : 'plan', n: rows.length, rows: rows.map(x => [x.code, x.n, Math.round(x.w * 100) / 100])});
  }
  buys.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)); // 날 차례(같은 날은 넣은 차례 그대로)
  for (const code of new Set([...buys.map(b => b[2]), ...Object.values(upC).flatMap(L0 => L0.map(c => c.code))])) { // 더 사기 회사도 「지금」(주문 1205-2005)
    const last = Object.entries(B.px?.[code] ?? {}).filter(([d]) => !asOf || d <= asOf).sort(([a], [b]) => a.localeCompare(b)).pop();
    if (last) now[code] = [last[1], last[0]]; // 종가가 아직 하나도 없는 회사(3시 바로 전에 처음 산 날)는 「지금」을 적지 않음 — 화면은 산 값
  }
  const replay = Object.entries(days?.days ?? {}).filter(([d, x]) => x?.how === 'replay' && d >= start).map(([d]) => d).sort();
  const prevP = Object.keys(noon).filter(d => d < PICK_FROM).sort().pop() ?? null; // 오후 1시에 고른 마지막 날(주문 1205-0808 — 사는 법 글 「12월 4일까지는 오후 1시에 골랐어요」)
  const prevT = Object.keys(noon).filter(d => d < TIME_FROM).sort().pop() ?? null; // 그날 종가로 산 마지막 날(사는 법 글 「12월 3일까지는 그날 마지막 값으로 샀어요」 · 주문 1204-0557)
  const sell = sellsOf(B, buys, to, start, X ? {view: V, hours: X.hours ?? {}, upC, ticks: X.ticks ?? {}, ...(X.kan ? {kan: X.kan} : {}), ...(X.gy ? {gy: X.gy} : {}), ...(Array.isArray(X.own) ? {own: X.own} : {})} : null), up = sell.up ?? null; delete sell.up; // ticks = 새 파는 법 한 시간 값(주문 1207-2144) // 오후 단추 셋(주문 1205-2005) — 더 사기 묶음 · 내릴 때 팔기는 사고 팔기와 한 번에 셈
  const view = X ? {rule: VIEW.rule, from: VIEW.from, down: VIEW.down, first: VIEW.first, add: VIEW.add, drop: VIEW.drop, days: Object.fromEntries(Object.entries(V).filter(([d, v]) => DAY.test(d) && d >= VIEW.from && VIEW.views.includes(v)))} : null;
  return {schema: SCHEMA, qty: B.qty, asOf: asOf ?? null, ...(to !== asOf ? {tradeTo: to} : {}), start, kinds: [...KINDS], from, replayTo: replay[replay.length - 1] ?? null,
    co: Object.fromEntries([...new Set([...buys.map(b => b[2]), ...Object.values(pk).flatMap(g => Object.values(g).flat()), ...Object.values(noon).flatMap(r => Object.values(r.g).flat()), ...Object.values(noonW).flatMap(r => Object.values(r.g).flat())])].sort().map(c => [c, B.co[c] ?? [c, null]])), buys,
    buy5: {from: BUY5_FROM, need: BUY5_NEED, on: BUY5_ON, next: {from: BUY3_FROM, need: BUY3_NEED}, at: {from: TIME_FROM, hm: BUY_HM, prev: prevT}, pick: {from: PICK_FROM, hm: PICK_HM, prev: prevP}}, pre, pk, noon, noonW, wayVs: wayVsOf(B, asOf, start), now, miss, mk: mkLevels(B, asOf, start), hz: horizons(B, buys, asOf, start), sell, ...(X ? {up, view} : {}), ...(Array.isArray(X?.stop) ? {stop: {rule: STOP.rule, ev: SE.map(e => ({id: e.id ?? null, day: e.day, hm: e.hm})), n: nStop}} : {})}; // stop = 사고팔기 멈춤(주문 1209-1418 — 화면 「사고팔기를 멈췄어요」 · 검사 79 · n = 멈춰서 안 산 산 셈 수) // sell = 사고 팔기(주문 1125-0049) · at = 오후 3시 바로 전 값으로 사기(주문 1204-0557)
}
/** 사고 팔기(주문 1125-0049 · 사장님 2026-11-25(서울) 00:40 「이제는 매수 와 매도를 하자 · 매수는 지금처럼 하고 매도는 꾀에서 오르는 기준을 잡았잖아 그 기준 날짜로 팔고 … 매수 할때보다 12프로 하락이면 자동으로 팔게」
 *    · 00:45 「숫자로 이야기해봐」 · 00:49 「그래 이렇게 하고 … 모든 거래는 종가 기준으로 거래를 하는 것이다」 — docs/design/sell-2026-11-25/order-0049.txt)
 *  사는 것은 지금 그대로(꾀가 고른 날 종가로 10주) · 산 다음 장날 = 1일째 · 날마다 그날 종가를 봄(종가가 없는 날은 건너뛰고 장날 수만 셈)
 *  ① 100원에 산 것이 88원 이하로 마감하면 그날 종가로 팜('c' · 12프로 내림) ② 꾀마다 정한 날(SELL_DAYS)이 되면 올랐든 안 올랐든 그날 종가로 팜('d')
 *  ③ 아직 정한 날이 안 왔으면 들고 있음('h' · 가장 늦은 종가 · 산 날 뒤 종가가 없으면 산 값) · 판 돈은 다시 사지 않음
 *  정한 날 = 분석 쪽(su21-fall.json fall36-v1 · 2024-05-30 ~ 2026-08-05 내리는 장 173날) 꾀마다 「오른 뒤 절반이 끝나는 날」(가운데 날수 · 반 날은 다음 날로 올림)
 *    · 고른 것이 없거나(거래량 자료 없음 g08 · g13 · g19 · g29 · g32) 오른 날이 30번 아래(g33)인 꾀 = 아무렇게나 고른 회사의 가운데 4일째 · 이 표는 굳힘(sell-v1 · 분석을 다시 세도 안 바뀜) */
export const SELL_RULE = 'sell-v1', SELL_CUT = 88;
/** 파는 줄 여섯(주문 1206-1715 · 사장님 2026-12-06(서울) 17:15 「매도기분을 3.5 그리고 5.5 그리고 7.5 그리고 9.5그리고 11.5 그리고 13.5를 총 6가지를 대입해 기록창안에 탭을만들어 이렇게 했을 경우 앞으로 어떤 값들이 나오는지 추적하는 시스템 구춛하라 …」 · 17:39 「응」)
 *  100원에 산 것이 96.5 · 94.5 · 92.5 · 90.5 · 88.5 · 86.5원 이하로 끝나면 다음 장날 아침 9시 시초가에 팖 — 나머지(산 셈 · 정한 날 · 내릴 것 같다)는 진짜 장부와 같음
 *  출발 = 12월 4일 장이 끝난 때(그때 들고 있던 꾀 장부 산 셈은 그날 종가가 출발 값 · 뒤에 산 것은 산 값) · 진짜 장부는 88원 줄 그대로(base · 견줌) · 더 사기 묶음은 파는 줄을 안 써서 넣지 않음 */
export const CUT6 = Object.freeze({rule: 'cut6-v1', from: '2026-12-04', lines: Object.freeze([96.5, 94.5, 92.5, 90.5, 88.5, 86.5]), base: SELL_CUT});
/** 파는 줄 일곱 지난 기록(주문 1206-2154 · 사장님 2026-12-06(서울) 21:54 「응」 — 물음 「다음으로 이 판대로 기록 창을 만들까요?」의 답 · 기록 창 「물음 넷」 ④ 파는 줄마다 어땠나요?)
 *  첫날부터 그 줄로 팔았다면 — 100원에 산 것이 96.5 · 94.5 · 92.5 · 90.5 · 88.5 · 88 · 86.5원 이하로 끝나면 팖(옛 셈 날 = 그날 종가 · 12월 4일부터 = 다음 장날 9시 시초가) · 정한 날 · 「내릴 것 같다」는 진짜 장부와 같음
 *  88원 줄 = 진짜 장부(s) 그대로 · 꾀 장부 산 셈만 · 10주 · 화면 이름은 「3.5프로 내리면」(100 − 줄) */
export const C7 = Object.freeze({rule: 'cut7-v1', lines: Object.freeze([96.5, 94.5, 92.5, 90.5, 88.5, 88, 86.5])});
export const SELL_DAYS = Object.freeze({g01: 4, g02: 6, g03: 6, g04: 4, g05: 3, g06: 6, g07: 4, g08: 4, g09: 7, g10: 7, g11: 5, g12: 6, g13: 4, g14: 6, g15: 5, g16: 9, g17: 4, g18: 5,
  g19: 4, g20: 4, g21: 3, g22: 7, g23: 8, g24: 8, g25: 5, g26: 4, g27: 7, g28: 4, g29: 4, g30: 3, g31: 4, g32: 4, g33: 4, g34: 6, g35: 5, g36: 6});
/** 정한 날의 바탕(주문 1129-0724 · 사장님 2026-11-29(서울) 07:24 「왜 매도 하는지 그 이유를 기재해」 — 팔 차례에 꾀마다 까닭을 적음 · 위 표와 같이 굳힘)
 *  own = 그 꾀 지난 기록의 가운데 날(반 날은 올림) · vol = 거래량을 보는 꾀라 셀 자료가 없음 · few = 오른 날이 서른 번 아래
 *  vol · few 는 아무렇게나 고른 회사의 가운데 날 SELL_RAND(fall36-v1 rand.median 4) */
export const SELL_RAND = 4;
/** 정한 날이 나온 셈(굳힌 판 · 2026-11-25 01:05 sell-v1) — 분석 fall36-v1 의 그때 판(site/su/data/su21-fall.json · 자료 asOf 2026-10-13 · 시장이 내리던 날 2024-05-30 ~ 2026-08-05 · 173날)
 *  사이트를 올릴 때마다 분석 쪽(#/l/d)은 새 자료로 다시 세므로 날수가 다를 수 있음 — 팔 차례는 이 굳힌 판으로 까닭을 적음(주문 1129-0724) */
export const SELL_BASIS = Object.freeze({rule: 'fall36-v1', asOf: '2026-10-13', from: '2024-05-30', to: '2026-08-05', days: 173, fixed: '2026-11-25'});
export const SELL_BASE = Object.freeze(Object.fromEntries(Object.keys(SELL_DAYS).map(k => [k, ['g08', 'g13', 'g19', 'g29', 'g32'].includes(k) ? 'vol' : k === 'g33' ? 'few' : 'own'])));
/** 산 셈 하나 — px = 그 회사 {날: 종가} · tdays = 장날(차례) · i0 = 산 날 차례 · buy = 산 값 · n = 정한 날 → [how, 날, 값, 며칠째]
 *  T = 사고팔기 때(주문 1204-0557 · 없으면 옛 셈 그대로 — 모두 종가) {op: 그 회사 {날: 9시 시초가}, from: 이 날부터 9시 시초가로 팖, at0: 3시 바로 전에 산 것(산 날 종가로도 88원 줄을 봄)}
 *   · from 앞 날 = 옛 셈(그날 종가로 봄 · 88원 줄 · 정한 날 모두 그날 종가로 팖) · from 뒤 날 = 정한 날이 되면 그날 9시 시초가 · 88원 줄 밑으로 끝난 날 다음 장날 9시 시초가
 *   · 9시 시초가가 없는 날(거래가 멈춘 날 · 값을 못 받은 날)은 그날 팔지 않고 다음 장날 · 판 셈 = [how, 날, 값, 며칠째, 판 때 'HH:MM'(09:00 · 15:30)]
 *   · 들고 있음 = [h, 가장 늦은 종가 날, 그 값, 며칠째] · 다음 장날 9시 시초가에 팔 차례가 정해졌으면 [h, 날, 값, 며칠째, null, 'c'(88원 줄) | 'd'(정한 날)]
 *  T.v2 = 새 파는 법(주문 1207-2144 · 아래 SELL2) {from, drop, tk: 그 회사 {날: [[때 'HH:MM', 값], …]}(storedTicks)} — from 날부터 한 시간마다 봄
 *   · 판 셈 = ['c'(산 값보다 cut 아래) | 't'(오른 뒤 가장 높았던 값보다 drop 아래) | 'd'(정한 날 9시), 날, 값, 며칠째, 때 'HH:MM'] · 들고 있음은 위와 같음(팔 차례는 'd' 만) */
/** 새 파는 법(주문 1207-2144 · 사장님 2026-12-07(서울) 21:11 「매도를 말이야 지금 9시에만 하고 있잖아 구러지 말고 1시간 간격으로 감시체계를 잡아서 마이너스 12프로가 되면 매도 해
 *    그런데 매도에 기준이 매수가에 마이너스 12프로아고 고점에서는 5프로 마이너스면 매도는 하눈체계로 변경하고 아롬 매도 기준을 플랫폼에 기재 해뫃도롣 해라」
 *    · 21:36 「아니 이것도 하면서 두가지도 하는거야」(정한 날도 그대로) · 21:44 「응」 — docs/design/sell2-2026-12-07/order-2144.txt)
 *  from 날부터 장날마다 값을 보는 때 = 아침 9시(9시 시초가 · 장부 op) → 10시 ~ 3시(지금 시장 받기 그때 값 · storedTicks · 10:00 ~ 15:29 받은 것 모두) → 장 끝(그날 마지막 값 · 장부 px · 15:30)
 *  ① 산 값보다 12프로(cut 88 · 88원 줄) 아래로 내려가면(같아도) 그때 그 값에 바로 팖('c')
 *  ② 산 뒤 가장 높았던 값이 산 값보다 높아진 뒤(오른 뒤) 그 값보다 5프로(drop) 아래로 내려가면(같아도) 그때 그 값에 바로 팖('t')
 *     · 가장 높았던 값 = 산 값에서 시작 · from 앞 날은 그날 마지막 값 · from 뒤 날은 본 값 모두(9시 · 한 시간마다 · 장 끝)
 *  ③ 꾀마다 정한 날이 되면 그날 9시 시초가에 팖('d' · 지금과 같음) — 9시 시초가가 없으면(거래가 멈춘 날 · 값을 못 받은 날) 다음 장날 9시 · 그 사이에도 ① ② 를 봄
 *  ④ 「내릴 것 같다」는 viewPass 가 다음 장날 9시로 앞당김(지금과 같음) · 넷 가운데 먼저 닿는 것으로 팖(같은 때면 ③ → ① → ②)
 *  from 앞 날 판 셈은 그대로(옛 셈 — 지금까지 판 기록은 고치지 않음) · 옛 셈이 정한 「다음 장날 9시 88원 줄 팔 차례」는 from 날부터 ① 로 봄
 *  3시 바로 전에 산 날(from 뒤)은 산 뒤 값(3시 1분 받기 · 장 끝)만 봄 · 그날 마지막 값으로 산 것은 다음 장날부터 · 더 사기 묶음 = viewPass(① ② ④ · 정한 날 없음 · 산 값 = 주 수로 고른 값)
 *  from = 다 만들고 검사한 다음 장날(사장님 말씀 9번) · 파는 줄 여섯 · 일곱도 같은 법(줄만 다름) · 연습 장부 · 만약 눌렀다면은 그대로 */
/** 모두 팔기(주문 1208-0100 · 사장님 2026-12-08(서울) 01:00 「… 상승폭은 한계를 두지 않는거야 고점에서 5프로가 떨어지면 그 종목은 모두 매도 하는 거야」 · 01:05 「아니야 꾀가 정한날 매도 하는거야」
 *    · 01:12 「응」 — docs/design/kan-2026-12-08/order-0100.txt) — rule sell-v3 = sell-v2 + all
 *  ② 로 판 때('t' · 오른 뒤 가장 높았던 값보다 5프로 아래) 그때 같은 회사를 들고 있는 다른 산 셈도 모두 그때 그 값에 팖('t') — allSell */
export const SELL2 = Object.freeze({rule: 'sell-v3', from: '2026-12-08', cut: SELL_CUT, drop: 5, open: SELL_HM, close: CLOSE_HM, tick: Object.freeze(['10:00', '15:30']), all: true});
export function sellOne(px, tdays, i0, buy, n, T = null) {
  if (i0 == null || !fin(buy) || !(n >= 1)) return null;
  const from = T && DAY.test(T.from ?? '') ? T.from : null, op = from ? T.op : null;
  const cut = from && fin(T.cut) && T.cut > 0 && T.cut < 100 ? T.cut : SELL_CUT; // 파는 줄(주문 1206-1715 · 파는 줄 여섯) — from 뒤 날에만 · 앞 날(옛 셈)은 늘 88원 줄 · 없으면 88원 줄 그대로
  const cutOld = T?.all && fin(T.cut) && T.cut > 0 && T.cut < 100 ? T.cut : SELL_CUT; // 파는 줄 일곱 지난 기록(주문 1206-2154) — all 이면 옛 셈 날도 그 줄 · 아니면 늘 88원 줄
  const V2 = from && T.v2 && DAY.test(T.v2.from ?? '') ? T.v2 : null, f2 = V2 ? V2.from : null, drop = fin(V2?.drop) && V2.drop > 0 && V2.drop < 100 ? V2.drop : SELL2.drop; // 새 파는 법(주문 1207-2144)
  let lastD = null, lastV = null, lastK = 0, due = null, peak = buy;
  const top = v => { if (fin(v) && v > peak) peak = v; }; // 산 뒤 가장 높았던 값 — f2 앞 날은 그날 마지막 값
  const see2 = (t, k, v, hm) => { // 새 파는 법 한 번 보기 — ① 산 값보다 cut 아래 · ② 오른 뒤 가장 높았던 값보다 drop 아래 · 아니면 가장 높았던 값을 새로 씀
    if (!fin(v)) return null;
    lastD = t; lastV = v; lastK = k;
    if (v * 100 <= buy * cut) return ['c', t, v, k, hm];
    if (peak > buy && v * 100 <= peak * (100 - drop)) return ['t', t, v, k, hm];
    if (v > peak) peak = v;
    return null;
  };
  const rest2 = (t, k, after) => { // 10시 ~ 3시 받은 값 → 장 끝 값 · after = 이 때 뒤만(3시 바로 전에 산 날 '14:59')
    for (const [hm, v] of Array.isArray(V2.tk?.[t]) ? V2.tk[t] : []) { if (after && !(hm > after)) continue; const r = see2(t, k, v, hm); if (r) return r; }
    return see2(t, k, px?.[t], CLOSE_HM);
  };
  const t0 = tdays[i0];
  if (f2 && t0 >= f2) { if (T.at0) { const r = rest2(t0, 0, BUY_HM); if (r) return r; } } // 새 파는 법 날에 3시 바로 전에 산 것 — 그날 산 뒤 값
  else if (from && T.at0) { const v0 = px?.[t0]; if (fin(v0)) { lastD = t0; lastV = v0; if (t0 >= from && v0 * 100 <= buy * cut) due = 'c'; top(v0); } } // 3시 바로 전에 산 날 종가
  for (let k = 1; i0 + k < tdays.length; k++) {
    const t = tdays[i0 + k];
    if (f2 && t >= f2) { // 새 파는 법(주문 1207-2144)
      if (due === 'c') due = null; // 옛 셈 「다음 장날 9시 88원 줄 팔 차례」 — 이날부터는 ① 로 봄
      if (!due && k >= n) due = 'd';
      if (due === 'd') { if (fin(op?.[t])) return ['d', t, op[t], k, SELL_HM]; } // ③ 정한 날 9시(시초가가 없으면 다음 장날 · 그 사이 ① ②)
      else { const r = see2(t, k, op?.[t], SELL_HM); if (r) return r; } // 9시 시초가
      const r = rest2(t, k, null); if (r) return r;
      continue;
    }
    if (from && t >= from) {
      if (!due && k >= n) due = 'd';
      if (due && fin(op?.[t])) return [due, t, op[t], k, SELL_HM];
      const v = px?.[t];
      if (!fin(v)) continue;
      lastD = t; lastV = v; lastK = k; top(v);
      if (!due && v * 100 <= buy * cut) due = 'c';
      continue;
    }
    const v = px?.[t];
    if (!fin(v)) continue;
    lastD = t; lastV = v; lastK = k;
    if (v * 100 <= buy * cutOld) return from ? ['c', t, v, k, CLOSE_HM] : ['c', t, v, k];
    if (k >= n) return from ? ['d', t, v, k, CLOSE_HM] : ['d', t, v, k];
    top(v);
  }
  if (due === 'c' && V2?.end && !(tdays[tdays.length - 1] >= f2)) due = null; // 새 파는 법 첫날 앞에서 셈이 끝남(올린 밤) — 옛 셈 「다음 장날 9시 88원 줄」 팔 차례 대신 그날 9시부터 ① 로 봄(sellsOf 만 · end)
  return due ? ['h', lastD ?? t0, lastV ?? buy, lastK, null, due] : ['h', lastD ?? t0, lastV ?? buy, lastK];
}
/** 모두 팔기(주문 1208-0100 · 위 SELL2.all) — buys = 산 셈 · s = 판 셈(sellOne · 「내릴 것 같다」까지 고친 것 · 이 함수가 고침) · at = 장날 → 차례 · from = 이 날부터 판 ② 만
 *  ② 로 판 산 셈('t')을 때 차례(날 → 때)로 봄 → 같은 회사 다른 산 셈 가운데 그때 들고 있는 것(그 때 앞에 산 것 · 그 때 뒤에 팔 것 · 들고 있음) = 그때 그 값에 't'
 *  · 앞에서 함께 판 산 셈은 제 ② 를 다시 보지 않음(그 셈은 이미 판 것) · 같은 때에 판 것은 그대로 · 산 때 = 산 셈 5번째(14:59 · 15:30) · 판 때 = 판 셈 5번째 → [함께 판 산 셈 차례…] */
export function allSell(buys, s, at, from = SELL2.from) {
  const tm = (d, hm) => d + ' ' + (hm ?? CLOSE_HM), byC = new Map(), out = [];
  buys.forEach((b, i) => { if (Array.isArray(b) && Array.isArray(s[i])) { if (!byC.has(b[2])) byC.set(b[2], []); byC.get(b[2]).push(i); } });
  const ev = s.map((x, i) => [x, i]).filter(([x]) => Array.isArray(x) && x[0] === 't' && DAY.test(x[1] ?? '') && x[1] >= from).sort(([a, i], [b, j]) => tm(a[1], a[4]).localeCompare(tm(b[1], b[4])) || i - j);
  for (const [x, i] of ev) {
    if (s[i] !== x) continue; // 앞에서 함께 판 산 셈
    const T = tm(x[1], x[4]);
    for (const j of byC.get(buys[i][2]) ?? []) {
      const y = s[j], b = buys[j];
      if (j === i || !(tm(b[0], b[4]) < T) || (y[0] !== 'h' && !(tm(y[1], y[4]) > T))) continue; // 그때 앞에 산 것 · 그때 뒤에 팔 것만
      s[j] = ['t', x[1], x[2], at.get(x[1]) - at.get(b[0]), x[4]]; out.push(j);
    }
  }
  return out;
}
/** 사장님 모두 팔기(주문 1209-1355 · 사장님 2026-12-09(서울) 13:55 「지금 매수한 종목을 모두 매도 하라」 · 14:01 「응」 — docs/design/sellall-2026-12-09/order-1355.txt)
 *  말씀하신 때(ev day · hm)에 진짜 장부가 들고 있던 꾀 장부 산 셈(그때 앞에 산 것 · 그때 뒤에 팔 셈이었거나 아직 들고 있음)을 그 뒤 첫 값에 모두 팖('o')
 *  첫 값 = 그 회사의 그때 뒤 값 가운데 가장 이른 것 — 그날 한 시간 값(14:01 받기부터) → 그날 장 끝 → 다음 장날 9시 시초가 → 한 시간 값 → 장 끝 …(값이 없는 회사는 값이 생기는 첫 때)
 *  · 그 첫 값까지(같은 때 포함) 제 법(① 12프로 · ② 오른 뒤 5프로 · ③ 정한 날 · ④ 내릴 것 같다 · 모두 팔기)으로 판 것은 그대로 · 며칠째 = 산 날부터 판 날까지 장날 수
 *  · 더 사기 묶음(그때 0줄) · 연습 장부 · 견줌 · 칸 · 파는 줄 여섯 · 일곱(88원 줄 = 진짜 장부 빼고) · 만약 눌렀다면 = 견주는 장부라 그대로(이해한 것 5번 · 13:01 마카오 「응」) */
export const OWN = Object.freeze({rule: 'own-v1', ev: Object.freeze([Object.freeze({id: '1209-1355', day: '2026-12-09', hm: '13:55'})])});
/** 사고팔기 멈춤(주문 1209-1418 · 사장님 2026-12-09(서울) 14:18 「그리고 매수 매도 다 중단해」 — docs/design/sellall-2026-12-09/order-1418.txt)
 *  말씀하신 때(ev day · hm) 뒤에 살 셈은 모두 사지 않음(꾀 장부 · 여덟 묶음 · 겹친 곳 — 견주는 장부도 같은 산 셈이라 새로 사지 않음) · 그 뒤에 할 오늘 단추(그날 2시 59분부터 듦)는 듣지 않음(더 사기 · 내릴 것 같다 0)
 *  · 진짜 장부는 바로 앞 사장님 모두 팔기(1209-1355)로 들고 있는 것이 없음 · 견주는 장부가 이미 들고 있다고 친 것은 제 법대로 셈을 이어감 · 꾀가 고르는 것(noon · pk · 예비 후보)과 꾸준은 그대로
 *  · 다시 하라고 하실 때까지(끝 때 없음) */
export const STOP = Object.freeze({rule: 'stop-v1', ev: Object.freeze([Object.freeze({id: '1209-1418', day: '2026-12-09', hm: '14:18'})])});
/** 멈춘 때인가 — ev = 멈춤 말씀 [{day, hm}] · d · hm = 살 때(날 · 'HH:MM') */
export const stopAt = (ev, d, hm) => Array.isArray(ev) && ev.some(E => DAY.test(E?.day ?? '') && /^\d{2}:\d{2}$/.test(E?.hm ?? '') && String(d) + ' ' + String(hm ?? CLOSE_HM) > E.day + ' ' + E.hm);
/** buys · s(이 함수가 고침) · tdays = 장날 · B = 장부(px 장 끝 · op 9시) · tkOf = 회사 → {날: [[때, 값]]}(한 시간 값) · ev = 말씀 → [판 산 셈 차례…] */
export function ownSell(buys, s, tdays, B, tkOf, ev = OWN.ev) {
  const at = new Map(tdays.map((d, i) => [d, i])), out = [];
  for (const E of ev) {
    if (!DAY.test(E?.day ?? '') || !/^\d{2}:\d{2}$/.test(E?.hm ?? '')) continue;
    const T = E.day + ' ' + E.hm, got = new Map();
    const first = code => { // 그때 뒤 첫 값 [날, 때, 값] | null(아직 없음)
      if (got.has(code)) return got.get(code);
      let r = null;
      for (const d of tdays) {
        if (d < E.day) continue;
        const obs = [[SELL_HM, B?.op?.[code]?.[d]], ...(tkOf(code)?.[d] ?? []), [CLOSE_HM, B?.px?.[code]?.[d]]].filter(([hm, v]) => typeof hm === 'string' && fin(v) && v > 0 && d + ' ' + hm > T).sort((a, c) => a[0].localeCompare(c[0]));
        if (obs.length) { r = [d, obs[0][0], obs[0][1]]; break; }
      }
      got.set(code, r); return r;
    };
    buys.forEach((b, i) => {
      const x = s[i];
      if (!Array.isArray(b) || !Array.isArray(x) || !at.has(b[0]) || !(b[0] + ' ' + (b[4] ?? CLOSE_HM) < T)) return; // 그때 앞에 산 것만
      const f = first(b[2]); if (!f) return; // 그 뒤 값이 아직 없음 — 다음 셈에
      if (x[0] !== 'h' && x[1] + ' ' + (x[4] ?? CLOSE_HM) <= f[0] + ' ' + f[1]) return; // 첫 값까지 제 법으로 판 것은 그대로
      s[i] = ['o', f[0], f[2], at.get(f[0]) - at.get(b[0]), f[1]]; out.push(i);
    });
  }
  return out;
}
/** 산 셈마다 사고 팔기 — 꾀(g01 ~ g36)가 산 셈만(다른 묶음은 null) · 장날 = 장부 값 날 ∪ 판 전체 하루 몫 날(horizons 와 같음)
 *  {rule, cut, days, s: [산 셈 차례대로 [how, 날, 값, 며칠째] | null], ex: 실제 보기 셋(정한 날 바로 그날 판 것 — 오른 것 · 안 오른 것 / 88원 줄에서 판 것 · 종가가 하루도 안 빠진 것 · 가장 이른 산 날 · 꾀 차례 · 번호 차례로 하나씩 · 산 날부터 판 날까지 종가)} */
/** 장날 = 장부 값 날 ∪ 판 전체 하루 몫 날(첫날 뒤 · 판 날까지) — 사고 팔기 · 다음 장날 사기가 같은 장날을 씀 */
//   · 사고팔기 때 값 날(장부 op · p3 — 주문 1204-0557)도 장날 — 판 날 뒤 장 중 그날(9시에 판 것 · 3시 바로 전에 산 것)
export const tradeDays = (B, asOf, start = START) => [...new Set([...[B?.px, B?.op, B?.p3].flatMap(M => Object.values(M ?? {}).flatMap(m => Object.keys(m ?? {}))), ...Object.keys(B?.mk ?? {})])].filter(d => DAY.test(d) && d >= start && (!asOf || d <= asOf)).sort();
export function sellsOf(B, buys, asOf, start = START, X = null) { // X = 오후 단추 셋(주문 1205-2005) {view, hours, upC, ticks} — 더 사기 묶음 · 내릴 때 팔기(없으면 지금처럼) · ticks = 새 파는 법 한 시간 값(주문 1207-2144 · storedTicks)
  const tdays = tradeDays(B, asOf, start);
  const at = new Map(tdays.map((d, i) => [d, i])), lastT = tdays[tdays.length - 1] ?? null;
  const TK = Object.fromEntries(Object.entries(X?.ticks && typeof X.ticks === 'object' ? X.ticks : {}).filter(([d, L]) => DAY.test(d) && d >= SELL2.from && lastT && d <= lastT && Array.isArray(L))); // 새 파는 법(주문 1207-2144) — 셈이 닿은 장날까지
  const tkC = new Map(), tkOf = code => { if (!tkC.has(code)) tkC.set(code, Object.fromEntries(Object.entries(TK).map(([d, L]) => [d, L.filter(([, pm]) => fin(pm?.[code])).map(([hm, pm]) => [hm, pm[code]])]).filter(([, a]) => a.length))); return tkC.get(code); };
  const T0 = (code, hm, more = null) => ({op: B?.op?.[code], from: TIME_FROM, at0: hm === BUY_HM, v2: {from: SELL2.from, drop: SELL2.drop, tk: tkOf(code), end: true}, ...(more ?? {})}); // 산 셈 하나 셈 때(사고팔기 때 · 새 파는 법)
  const XV = X ? {...X, sell2: {from: SELL2.from, tk: TK}} : null; // 더 사기 묶음도 새 파는 법
  delete XV?.kan;
  const s = buys.map(([d, ki, code, buy, hm]) => { const n = SELL_DAYS[KINDS[ki]]; return n ? sellOne(B?.px?.[code], tdays, at.get(d), buy, n, T0(code, hm)) : null; });
  const VP = XV ? viewPass(B, buys, s, tdays, XV) : null; // 내릴 것 같다 = 꾀 장부 판 셈을 다음 장날 9시로 앞당김(s 를 고침) · 오를 것 같다 = 더 사기 묶음(따로)
  const AL = allSell(buys, s, at); // 모두 팔기(주문 1208-0100) — ② 로 판 때 같은 회사를 들고 있는 다른 산 셈도 그때 팖(s 를 고침)
  const EV = Array.isArray(X?.own) ? X.own : [], OW = ownSell(buys, s, tdays, B, tkOf, EV); // 사장님 모두 팔기(주문 1209-1355) — 말씀하신 때 들고 있던 것을 그 뒤 첫 값에 팖(s 를 고침 · 파는 줄 여섯 · 일곱 다른 줄은 그대로) · 말씀 = X.own(올리기 셈은 OWN.ev · 시험은 넣을 때만)
  const order = s.map((x, i) => [x, i]).filter(([x]) => x).sort(([, a], [, b]) => buys[a][0].localeCompare(buys[b][0]) || buys[a][1] - buys[b][1] || buys[a][2].localeCompare(buys[b][2]));
  const full = i => { const [d, , code] = buys[i], i0 = at.get(d), i1 = at.get(s[i][1]); return i0 != null && i1 != null && tdays.slice(i0, i1 + 1).every(t => fin(B?.px?.[code]?.[t])); }; // 보기는 종가가 하루도 안 빠진 것만
  const pick = f => order.find(([x, i]) => f(x, buys[i]) && full(i))?.[1] ?? null;
  const onDay = (x, b) => x[0] === 'd' && x[3] === SELL_DAYS[KINDS[b[1]]]; // 정한 날 바로 그날 판 것
  const ex = [['up', (x, b) => onDay(x, b) && x[2] > b[3]], ['flat', (x, b) => onDay(x, b) && x[2] <= b[3]], ['cut', x => x[0] === 'c']].map(([kind, f]) => {
    const i = pick(f); if (i == null) return null;
    const [d, , code] = buys[i], i0 = at.get(d), i1 = at.get(s[i][1]);
    return {kind, i, ser: tdays.slice(i0, i1 + 1).map(t => [t, fin(B?.px?.[code]?.[t]) ? B.px[code][t] : null])};
  }).filter(Boolean);
  // 날마다 사고 팔기 셈 모두(주문 1125-2248 · 한눈에 「수익률 추이」) — 장날마다 그날까지 산 것의 산 돈(c) · 값(v: 판 것 = 판 값 · 아직 들고 있음 = 그날까지 가장 늦은 종가 · 없으면 산 값) · 서른여섯 꾀만 · 10주
  // 꾀마다 날마다(주문 1127-1412 · 사장님 2026-11-27(서울) 14:12 「꾀별로 꺾은선 그래프를 만들어 자료를 수집한 날부터 지금까지 수익률 변화를 꺾은선 그래프로 36개 전부 다해」)
  //   tk = {k: 서른여섯 꾀, c: [꾀마다 [날마다 산 돈]], v: [꾀마다 [날마다 값]]} — tt 와 같은 날 · 같은 셈을 꾀마다 나눔(그날까지 산 셈이 없는 꾀는 null) · 꾀를 모두 더하면 tt 와 같음
  const tt = {days: [], c: [], v: []}, tk = {k: [...S36], c: S36.map(() => []), v: S36.map(() => [])}, kAt = new Map(S36.map((k, j) => [KINDS.indexOf(k), j])), lastPx = new Map();
  for (const t of tdays) {
    let c = 0, v = 0, n = 0; const cK = S36.map(() => 0), vK = S36.map(() => 0);
    buys.forEach(([d, ki, code, buy], i) => {
      const x = s[i]; if (!x || !(buy > 0) || d > t) return;
      const px = B?.px?.[code]?.[t]; if (fin(px)) lastPx.set(i, px);
      const cb = buy * QTY, vb = (x[0] !== 'h' && x[1] <= t ? x[2] : lastPx.get(i) ?? buy) * QTY, j = kAt.get(ki);
      c += cb; v += vb; n++;
      if (j != null) { cK[j] += cb; vK[j] += vb; }
    });
    if (n) { tt.days.push(t); tt.c.push(Math.round(c)); tt.v.push(Math.round(v)); S36.forEach((_, j) => { tk.c[j].push(cK[j] > 0 ? Math.round(cK[j]) : null); tk.v[j].push(cK[j] > 0 ? Math.round(vK[j]) : null); }); }
  }
  // 회사마다 날마다 종가(주문 1127-2306 · 사장님 2026-11-27(서울) 23:06 「그래 1시간 안에 작업 해」 — 「회사 줄마다 그 회사 값 꺾은선도 작게 붙여 볼까요?」의 답)
  //   px = {d: 장날(start 부터), c: {회사: [날마다 종가 | null]}} — 산 셈이 있는 회사만 · 화면은 산 날부터 판 날(들고 있으면 가장 늦은 날)까지 이어 그림
  const px = {d: [...tdays], c: Object.fromEntries([...new Set([...buys.filter((b, i) => s[i]).map(b => b[2]), ...(VP?.rows ?? []).map(r => r[1])])].sort().map(code => [code, tdays.map(t => (fin(B?.px?.[code]?.[t]) ? B.px[code][t] : null))]))};
  // 사고팔기 때 값(주문 1204-0557) — 꾀가 산 회사의 9시 시초가(op) · 3시 바로 전 값(p3) · 12월 4일부터 · 산 값 · 판 값을 화면과 검사가 따로 맞대게
  const xo = M => Object.fromEntries(Object.keys(px.c).filter(c => M?.[c]).map(c => [c, Object.fromEntries(Object.entries(M[c]).filter(([d, v]) => d >= TIME_FROM && (!asOf || d <= asOf) && fin(v)))]).filter(([, x]) => Object.keys(x).length));
  const out = {rule: SELL_RULE, cut: SELL_CUT, days: {...SELL_DAYS}, base: {...SELL_BASE}, rand: SELL_RAND, basis: {...SELL_BASIS}, time: {rule: TIME_RULE, from: TIME_FROM, buy: BUY_HM, sell: SELL_HM, close: CLOSE_HM}, to: tdays[tdays.length - 1] ?? null, s, ex, tt, tk, px, op: xo(B?.op), p3: xo(B?.p3), ...(VP ? {up: {rule: VIEW.rule, drop: VIEW.drop, rows: VP.rows, s: VP.s, pk: VP.pk}} : {})}; // to = 셈이 닿은 마지막 장날(팔 차례 「다음 장날」의 바탕 — 주문 1204-0557)
  out.v2 = {rule: SELL2.rule, from: SELL2.from, cut: SELL2.cut, drop: SELL2.drop, open: SELL2.open, close: SELL2.close, all: SELL2.all, al: AL.length};
  out.own = {rule: OWN.rule, ev: EV.map(e => ({...e})), n: OW.length}; // 사장님 모두 팔기(주문 1209-1355) — 화면 판 까닭 · 검사 ㊲ 가 따로 다시 셈 · n = 이 말씀으로 판 산 셈 수 // 새 파는 법(주문 1207-2144) — 화면 「이렇게 사고 팔아요」 · 검사가 따로 다시 셈 · all = 모두 팔기(주문 1208-0100) · al = 함께 판 산 셈 수
  // 파는 줄 여섯(주문 1206-1715) — 같은 산 셈 · 같은 정한 날 · 같은 「내릴 것 같다」로 파는 줄만 바꿔 따로 셈(진짜 장부 s 는 그대로 · 화면 자료에는 cut6Of 가 줄인 것만 · 이것은 JSON 에 안 씀)
  //   · 새 파는 법 날(주문 1207-2144)부터는 줄마다 한 시간마다 봄 · 오른 뒤 5프로 내림도 같음(줄만 다름)
  Object.defineProperty(out, 's6', {value: CUT6.lines.map(L => { const sL = buys.map(([d, ki, code, buy, hm]) => { const n = SELL_DAYS[KINDS[ki]]; return n ? sellOne(B?.px?.[code], tdays, at.get(d), buy, n, T0(code, hm, {cut: L})) : null; }); if (XV) viewPass(B, buys, sL, tdays, XV); allSell(buys, sL, at); return sL; }), enumerable: false}); // 모두 팔기도 줄마다(주문 1208-0100)
  // 파는 줄 일곱 지난 기록(주문 1206-2154 · 기록 창 물음 넷 ④) — 첫날부터 그 줄로 팔았다면 · 88원 줄 = 진짜 장부 s 그대로 · 줄마다 늘고 준 돈(판 것 = 판 값 · 들고 있음 = 가장 늦은 값) · 판 수 · 들고 있는 수
  const c7s = []; // 줄마다 판 셈(JSON 에는 안 씀) — 장 중 그때 값으로 줄마다 늘고 준 돈을 다시 셀 때 applyLive 가 씀(주문 1207-1125)
  out.c7 = {rule: C7.rule, lines: [...C7.lines], base: SELL_CUT, from: tt.days[0] ?? null, to: tt.days[tt.days.length - 1] ?? null, rows: C7.lines.map(L => {
    const sL = L === SELL_CUT ? s : buys.map(([d, ki, code, buy, hm]) => { const n = SELL_DAYS[KINDS[ki]]; return n ? sellOne(B?.px?.[code], tdays, at.get(d), buy, n, T0(code, hm, {cut: L, all: true})) : null; });
    if (XV && L !== SELL_CUT) viewPass(B, buys, sL, tdays, XV);
    if (L !== SELL_CUT) allSell(buys, sL, at); // 모두 팔기(주문 1208-0100) — 88원 줄 = s(위에서 이미)
    c7s.push(sL); // 88원 줄 = 진짜 장부 s 그 배열(applyLive 가 「들고 있음」을 그때 값으로 바꾸는 바로 그것)
    let c = 0, v = 0, ns = 0, nh = 0;
    buys.forEach(([, , , buy], i) => { const x = sL[i]; if (!x || !(buy > 0) || !(x[2] > 0)) return; c += buy * QTY; v += x[2] * QTY; if (x[0] === 'h') nh++; else ns++; });
    return {line: L, g: Math.round(v - c), ns, nh}; })};
  Object.defineProperty(out.c7, 'sl', {value: c7s, enumerable: false});
  // 한 시간 값(주문 1207-2144) — 새 파는 법 날에 든 산 셈(진짜 장부 · 파는 줄 여섯 · 일곱) · 더 사기 묶음이 본 회사 · 날만 · {d: {날: [때…]}, c: {회사: {날: [때마다 값 | null]}}} — 검사 check_su 가 따로 다시 셈
  const need = new Map(), want = (code, d0, x) => {
    if (!Array.isArray(x) || !CODE.test(code ?? '') || !DAY.test(d0 ?? '') || !lastT) return;
    const a = d0 > SELL2.from ? d0 : SELL2.from, z = x[0] === 'h' ? lastT : x[1];
    for (const d of Object.keys(TK)) if (d >= a && d <= z) { if (!need.has(code)) need.set(code, new Set()); need.get(code).add(d); }
  };
  buys.forEach((b, i) => { if (!Array.isArray(b)) return; want(b[2], b[0], s[i]); for (const sL of [...out.s6, ...c7s]) want(b[2], b[0], sL?.[i]); });
  (VP?.rows ?? []).forEach((r, i) => want(r[1], r[0], VP.s[i]));
  const hrD = {}, hrC = {};
  for (const code of [...need.keys()].sort()) for (const d of [...need.get(code)].sort()) { hrD[d] ??= TK[d].map(([hm]) => hm); (hrC[code] ??= {})[d] = TK[d].map(([, pm]) => (fin(pm?.[code]) ? pm[code] : null)); }
  out.hr = {d: Object.fromEntries(Object.keys(hrD).sort().map(d => [d, hrD[d]])), c: hrC};
  // 칸(주문 1208-0056) — 같은 산 셈을 새 파는 법으로 11월 13일부터 처음부터 판 셈(진짜 장부 s 는 그대로 · JSON 에는 안 씀 → main 이 su21-kan.json)
  if (X?.kan) Object.defineProperty(out, 'kan', {value: kanOf({B, buys, real: s, tdays, nOf: ki => SELL_DAYS[KINDS[ki]] ?? 0, ticks: X.kan.ticks, nine: X.kan.nine,
    vp: XV ? s2 => viewPass(B, buys, s2, tdays, XV) : null, all: (s2, from) => allSell(buys, s2, at, from)}), enumerable: false});
  // 견줌 · 1등 법(주문 1208-0557) — 칸과 같은 산 셈 · 같은 장날 · 같은 값으로 1등 법을 11월 13일부터 처음부터 판 셈(JSON 에는 안 씀 → main 이 su21-gyeon.json · 연습 장부 shadowOf 가 12월 7일부터 씀)
  if (X?.kan && X?.gy) Object.defineProperty(out, 'gy', {value: gyOf({B, buys, tdays, nOf: ki => SELL_DAYS[KINDS[ki]] ?? 0, ticks: X.kan.ticks, nine: X.kan.nine, sig: X.gy.sig, kan: out.kan}), enumerable: false});
  return out;
}
/** 오후 단추 셋 셈 한 곳(주문 1205-2005) — 장날을 차례로 걸으며 더 사기 묶음과 내릴 때 팔기를 함께 셈(서로 맞물림: 내릴 때 판 묶음은 다음 오를 날 새 묶음 · 묶음도 산 꾀 수에 듦)
 *  B = 장부(px 종가 · op 9시 시초가 · p3 3시 바로 전) · buys = 꾀 장부 산 셈 · s = 그 판 셈(sellOne — 내릴 때 팔기로 고침) · tdaysT = 사고팔기 장날 · X = {view, hours, upC}
 *  하루 차례: 9시(내릴 때 팔 차례인 묶음은 시초가에 팖 · 아니면 높은 값에서 내려왔나) → 10 ~ 14시 → 2시 59분(내려왔나 → 그다음 오를 날 더 사기 · 처음 사기 — 그때 판 회사는 그때 다시 사지 않음)
 *    → 종가(오늘 산 묶음도 봄 · 2시 59분 값이 없던 회사는 본 뒤 종가에 삼) → 그날 끝 내릴 것 같다면 회사마다 산 꾀 수
 *  → {rows: [[날, 번호, 산 값, 산 때, 주 수, [꾀 차례…]]], s: [판 셈 [how(t · v), 날, 값, 며칠째, 때] | 들고 있음 ['h', 가장 늦은 날, 그 값, 며칠째, 때 | null, 'v'?]], pk: {들고 있는 회사: 가장 높았던 값}}
 *  sell2 = 새 파는 법(주문 1207-2144) {from, tk: storedTicks} — from 날부터 묶음도 한 시간마다 봄: 9시 → 10시 ~ 2시 받은 값 → 2시 59분 더 사기(이때는 보지 않음) → 3시 받은 값 → 장 끝
 *    · 고른 산 값(산 값 × 주 수 합 ÷ 주 수)보다 12프로 아래(같아도) 'c' · 가장 높았던 값이 고른 산 값보다 높아진 뒤 그 값보다 5프로 아래(같아도) 't' · 「내릴 것 같다」 'v' · 정한 날 없음 */
export function viewPass(B, buys, s, tdaysT, {view: V = {}, hours: H = {}, upC = {}, from = VIEW.from, sell2 = null} = {}) { // from = 걷기 시작하는 날(만약 눌렀다면 · 주문 1206-1423 — 없으면 VIEW.from 그대로)
  const atT = new Map(tdaysT.map((d, i) => [d, i]));
  const days = [...new Set([...tdaysT.filter(d => d >= from), ...Object.keys(H ?? {}).filter(d => DAY.test(d) && d >= from)])].sort();
  const atU = new Map(days.map((d, i) => [d, i])), rows = [], us = [], pos = new Map();
  const PX = c => B?.px?.[c], OP = c => B?.op?.[c], P3 = c => B?.p3?.[c];
  const kOf = (t, d0) => atU.get(t) - atU.get(d0);
  const sellPos = (p, t, v, how, hm) => { for (const r of p.rows) us[r] = [how, t, v, kOf(t, rows[r][0]), hm]; pos.delete(p.code); };
  const see = (p, t, v, hm) => { // 그 때 값을 봄 — 가장 높았던 값에서 100원당 drop 원 넘게(같아도) 내려왔으면 모두 팖 · 아니면 가장 높았던 값을 새로 씀
    if (!fin(v)) return false;
    p.lastD = t; p.lastV = v; p.lastHm = hm;
    if (v * 100 <= p.peak * (100 - VIEW.drop)) { sellPos(p, t, v, 't', hm); return true; }
    if (v > p.peak) p.peak = v;
    return false;
  };
  const buy = (t, c, soldNow) => { // c = {code, px, hm, kis} · 열린 묶음(다른 날 산 것)이 있으면 값이 바로 앞에 산 값보다 높을 때만 add 주 · 없으면 first 주
    const p = pos.get(c.code);
    if (p) {
      if (p.due !== 'v' && atU.get(p.first) < atU.get(t) && c.px > p.last) { // 내릴 때 팔 차례인 묶음(9시 시초가를 기다림)에는 더 사지 않음
        const r = rows.push([t, c.code, c.px, c.hm, VIEW.add, [...c.kis]]) - 1;
        p.rows.push(r); p.last = c.px; if (c.px > p.peak) p.peak = c.px; for (const k of c.kis) p.kis.add(k); p.lastD = t; p.lastV = c.px; p.lastHm = c.hm;
      }
      return;
    }
    if (soldNow.has(c.code)) return;
    const r = rows.push([t, c.code, c.px, c.hm, VIEW.first, [...c.kis]]) - 1;
    pos.set(c.code, {code: c.code, rows: [r], peak: c.px, last: c.px, kis: new Set(c.kis), first: t, due: null, lastD: t, lastV: c.px, lastHm: c.hm});
  };
  const f2 = sell2 && DAY.test(sell2.from ?? '') ? sell2.from : null, TK = sell2?.tk && typeof sell2.tk === 'object' ? sell2.tk : {}; // 새 파는 법(주문 1207-2144)
  const avgOf = p => { let c = 0, q = 0; for (const r of p.rows) { c += rows[r][2] * rows[r][4]; q += rows[r][4]; } return q > 0 ? c / q : 0; }; // 고른 산 값
  const see2 = (p, t, v, hm) => { // 새 파는 법 한 번 보기 — 고른 산 값보다 12프로 아래 'c' · 오른 뒤 가장 높았던 값보다 5프로 아래 't' · 아니면 가장 높았던 값을 새로 씀
    if (!fin(v)) return false;
    p.lastD = t; p.lastV = v; p.lastHm = hm;
    const a = avgOf(p);
    if (v * 100 <= a * SELL2.cut) { sellPos(p, t, v, 'c', hm); return true; }
    if (p.peak > a && v * 100 <= p.peak * (100 - SELL2.drop)) { sellPos(p, t, v, 't', hm); return true; }
    if (v > p.peak) p.peak = v;
    return false;
  };
  for (const t of days) {
    if (f2 && t >= f2) { // 새 파는 법(주문 1207-2144) — 그날 끝 「내릴 것 같다」는 아래 같은 셈
      const tk = Array.isArray(TK[t]) ? TK[t] : [], cands = V[t] === 'up' ? (upC[t] ?? []) : [], soldC = new Set();
      for (const p of [...pos.values()]) { // 9시 → 10시 ~ 2시(2시 59분 앞)
        if (p.due === 'v') { if (fin(OP(p.code)?.[t])) sellPos(p, t, OP(p.code)[t], 'v', SELL_HM); continue; } // 시초가가 없는 날은 다음 장날
        if (see2(p, t, OP(p.code)?.[t], SELL_HM)) continue;
        for (const [hm, pm] of tk) { if (!(hm < BUY_HM)) break; if (see2(p, t, pm?.[p.code], hm)) break; }
      }
      for (const c of cands) if (c.hm === BUY_HM) buy(t, c, new Set()); // 2시 59분 더 사기 · 처음 사기(새 파는 법은 이때 값을 보지 않음 — 아침에 판 회사는 새 묶음)
      for (const p of [...pos.values()]) { if (p.due === 'v') continue; for (const [hm, pm] of tk) { if (!(hm > BUY_HM)) continue; if (see2(p, t, pm?.[p.code], hm)) break; } } // 3시 받은 값(오늘 산 묶음도)
      for (const p of [...pos.values()]) if (p.due !== 'v' && see2(p, t, PX(p.code)?.[t], CLOSE_HM)) soldC.add(p.code); // 장 끝
      for (const c of cands) if (c.hm === CLOSE_HM) buy(t, c, soldC); // 2시 59분 값이 없던 회사 — 그날 마지막 값에 삼
    } else {
    for (const p of [...pos.values()]) { // 9시 · 10 ~ 14시
      if (p.due === 'v') { if (fin(OP(p.code)?.[t])) sellPos(p, t, OP(p.code)[t], 'v', SELL_HM); continue; } // 시초가가 없는 날(거래가 멈춘 날 · 값을 못 받은 날)은 다음 장날
      if (see(p, t, OP(p.code)?.[t], SELL_HM)) continue;
      for (const hh of VIEW.slots) if (see(p, t, H?.[t]?.[hh]?.[p.code], hh + ':00')) break;
    }
    const sold59 = new Set(), soldC = new Set(), cands = V[t] === 'up' ? (upC[t] ?? []) : [];
    for (const p of [...pos.values()]) if (p.due !== 'v' && see(p, t, P3(p.code)?.[t], BUY_HM)) sold59.add(p.code); // 2시 59분
    for (const c of cands) if (c.hm === BUY_HM) buy(t, c, sold59);
    for (const p of [...pos.values()]) if (p.due !== 'v' && see(p, t, PX(p.code)?.[t], CLOSE_HM)) soldC.add(p.code); // 종가(오늘 2시 59분에 산 묶음도)
    for (const c of cands) if (c.hm === CLOSE_HM) buy(t, c, soldC); // 2시 59분 값이 없던 회사 — 그날 종가에 삼(그 종가는 산 값이라 내려왔나 보지 않음)
    }
    if (V[t] !== 'down') continue;
    const held = new Map(), g = code => held.get(code) ?? (held.set(code, {kis: new Set(), lots: [], ups: []}), held.get(code));
    buys.forEach((b, i) => { const x = s[i]; if (!Array.isArray(b) || !Array.isArray(x) || !S36.includes(KINDS[b[1]]) || !(b[0] < t) || (x[0] !== 'h' && x[1] <= t)) return; const e = g(b[2]); e.kis.add(b[1]); e.lots.push(i); });
    for (const p of pos.values()) if (p.first < t) { const e = g(p.code); for (const k of p.kis) e.kis.add(k); e.ups.push(p); }
    for (const [code, e] of held) {
      if (e.kis.size > VIEW.down) continue;
      for (const p of e.ups) p.due = 'v';
      const t2 = e.lots.length ? tdaysT.find(d => d > t && fin(OP(code)?.[d])) ?? null : null;
      for (const i of e.lots) {
        const x = s[i], b = buys[i];
        if (t2) { if (x[0] !== 'h' && (x[1] < t2 || (x[1] === t2 && x[4] === SELL_HM))) continue; s[i] = ['v', t2, OP(code)[t2], atT.get(t2) - atT.get(b[0]), SELL_HM]; } // 원래 파는 때가 같거나 더 이르면 그대로
        else if (x[0] === 'h' && x[5] !== 'c' && x[5] !== 'd') s[i] = ['h', x[1], x[2], x[3], null, 'v']; // 다음 장날 9시에 팔 차례
      }
    }
  }
  const pk = {}; // 들고 있는 묶음마다 가장 높았던 값(화면 「이 값이거나 더 낮아지면 팔아요」 = 가장 높았던 값 × (100 − drop) ÷ 100)
  for (const p of pos.values()) { pk[p.code] = p.peak; for (const r of p.rows) us[r] = p.due === 'v' ? ['h', p.lastD, p.lastV, kOf(p.lastD, rows[r][0]), null, 'v'] : ['h', p.lastD, p.lastV, kOf(p.lastD, rows[r][0]), p.lastHm]; }
  return {rows, s: us, pk};
}
/** 같은 날수로 재기(주문 1124-0226 · 사장님 2026-11-24(서울) 02:26 「어 1시간 이내에 작업 해봐」 — 「다음에는 2번 「같은 날수로 재기」를 넣어 볼까요?」의 답 · 장부 잣대 2번)
 *  산 셈마다 산 날 뒤 1 · 5 · 20 장날의 값(그 회사의 그날까지 가장 늦은 값 · 판 날 뒤는 안 셈) — 「지금」은 산 날마다 지난 날수가 달라 견주기 어려움
 *  {ks, days: {산 날: [하루 뒤 날 · 닷새 뒤 날 · 스무 날 뒤 날 | null]}, p: [산 셈 차례대로 [값 | null × 3]]} · 장날 = 장부 값 날 ∪ 판 전체 하루 몫 날(mkLevels 와 같음) */
export const HZ_KS = Object.freeze([1, 5, 20]);
export function horizons(B, buys, asOf, start = START) {
  const tdays = [...new Set([...Object.values(B?.px ?? {}).flatMap(m => Object.keys(m ?? {})), ...Object.keys(B?.mk ?? {})])].filter(d => DAY.test(d) && d >= start && (!asOf || d <= asOf)).sort();
  const at = new Map(tdays.map((d, i) => [d, i])), days = {};
  for (const [d] of buys) days[d] ??= HZ_KS.map(k => { const i = at.get(d); return i == null || i + k >= tdays.length ? null : tdays[i + k]; });
  const last = (code, t) => { let v = null, vd = ''; for (const [x, y] of Object.entries(B?.px?.[code] ?? {})) if (x <= t && fin(y) && x > vd) { vd = x; v = y; } return v; };
  return {ks: [...HZ_KS], days, p: buys.map(([d, , code]) => days[d].map(t => (t ? last(code, t) : null)))};
}
/** 판 전체가 걸어온 길(주문 1123-2358 · 장부 잣대 1번) — 장날마다 첫날 = 1 에서 하루 몫을 곱해 온 값 {날: 값} · 장날은 장부 값 날 ∪ 하루 몫 날
 *  하루 몫이 빠진 장날을 만나면 거기서 멈춤(그 뒤 날은 견주지 않음 · 화면은 그 줄을 시장과 견주지 않음) */
export function mkLevels(B, asOf, start = START) {
  const mk = B?.mk ?? {}, days = [...new Set([...Object.values(B?.px ?? {}).flatMap(m => Object.keys(m ?? {})), ...Object.keys(mk)])].filter(d => DAY.test(d) && d >= start && (!asOf || d <= asOf)).sort();
  const out = {};
  let lv = 1;
  for (const [i, d] of days.entries()) {
    if (i) { if (!fin(mk[d])) break; lv *= mk[d]; }
    out[d] = Math.round(lv * 1e6) / 1e6;
  }
  return out;
}
/** 쌓인 장부 전체(주문 1123-2358 · 장부 잣대 3번 「가장 깊이 빠진 때」) — 날마다 서른여섯 꾀를 모두 더한 「100원이 ○원 × 10000」(그날까지 값 · trackSite 와 같은 셈 · 산 셈 없으면 null) */
export const trackTotal = (lines, days) => { const A = trackAll(lines, days), sum = xs => xs.reduce((s, x) => s + (x ?? 0), 0);
  return {days: A.map(d => d.day), w: A.map(d => { const c = sum(d.c), v = sum(d.v); return c > 0 ? Math.round(v / c * 1e6) : null; })}; };

/** 날마다 쌓인 값(주문 1119-0829 · 사장님 2026-11-19(마카오) 08:29 「하루치는 알수 있으나 누적값을 알수가 없다 … 꺽기 그래프는 기존이 되어야 하고 이 지금 만드는
 *    추적 시스템은 정말 소중한 데이타가 된다 … 탈무드에 지혜를 학습해」 · 08:43 「응」 — docs/design/settle-track-2026-11-19/order-0829.txt)
 *  서른여섯 꾀를 첫 산 날부터 장부 값이 있는 날마다(판 날까지) 그날까지 산 셈 · 그날까지 가장 늦은 값으로 셈 — 화면 settle36(su-sonja-kkoe.js)과 같은 셈
 *  → [{day, c(산 돈 · 원), v(그날 센 돈 · 원), r(늘어난 몫 · 백만에 하나 · 하루치 · 산 셈 없음은 null), o(차례 — 꾀 차례 번호 0 ~ 35)}…] · 산 셈 없는 꾀는 c · v 도 null */
export function trackDays(B, S) {
  const kk = (S?.kinds ?? []).map((k, i) => [k, i]).filter(([k]) => /^g(0[1-9]|[12]\d|3[0-6])$/.test(k)), at = new Map(kk.map(([, i], j) => [i, j]));
  const q = Number.isFinite(S?.qty) ? S.qty : QTY, buys = (S?.buys ?? []).filter(b => Array.isArray(b) && at.has(b[1]) && fin(b[3]) && b[3] > 0);
  if (kk.length !== 36 || !buys.length) return [];
  const asOf = S?.asOf ?? null, first = buys.reduce((m, b) => (b[0] < m ? b[0] : m), buys[0][0]);
  const days = [...new Set(Object.values(B?.px ?? {}).flatMap(p => Object.keys(p ?? {})))].filter(d => DAY.test(d) && d >= first && (!asOf || d <= asOf)).sort();
  const last = (code, d) => { let v = null, vd = null; for (const [x, y] of Object.entries(B?.px?.[code] ?? {})) if (x <= d && fin(y) && (vd === null || x > vd)) { vd = x; v = y; } return [v, vd]; };
  return days.map(d => {
    const g = kk.map(() => ({cost: 0, val: 0, n: 0, one: true}));
    for (const [bd, ki, code, buy] of buys) {
      if (bd > d) continue;
      const [v, vd] = last(code, d), x = g[at.get(ki)], now = v ?? buy, nd = v == null ? bd : vd; // 화면 settleRows 와 같음 — 그날까지 값이 없으면 산 값 · 하루치
      x.cost += buy * q; x.val += now * q; x.n++; x.one = x.one && !(nd > bd);
    }
    const r = g.map(x => (x.n && x.cost > 0 && !x.one ? Math.round((x.val - x.cost) / x.cost * 1e6) : null));
    const o = g.map((x, j) => j).sort((a, b) => (r[a] === null) - (r[b] === null) || (r[b] ?? 0) - (r[a] ?? 0) || a - b);
    return {day: d, c: g.map(x => (x.n ? Math.round(x.cost) : null)), v: g.map(x => (x.n ? Math.round(x.val) : null)), r, o};
  });
}
/** 날마다 바뀐 차례(주문 1119-0243 · 02:43 「그 순위가 매일 매일 어떻게 변화하는지」 · 02:46 「응」 — docs/design/settle-rank-2026-11-19/order-0243.txt)
 *  쌓인 값(trackDays) 가운데 차례를 셀 꾀가 하나라도 있는 날(모두 하루치인 날은 뺌) → {days, order} */
export const rankOf = T => { const R = T.filter(d => d.r.some(x => x !== null)); return {days: R.map(d => d.day), order: R.map(d => d.o)}; };
export const rank36 = (B, S) => rankOf(trackDays(B, S));

/** 날마다 기록(주문 1119-0829) — reports/atlas11/su21/settle-track.jsonl · 한 줄 = 하루 · 올리기 작업만 덧붙임
 *  탈무드에서 배운 셋: 랍비 아키바의 물방울(아보트 데랍비 나탄 6 — 하루 한 방울보다 쌓인 값) · 「정직하게 거래했나 · 때를 정해 배웠나」(샤바트 31a — 같은 때에 적고 고치지 않음)
 *  · 「복은 달고 재고 센 것에 있지 않다」(바바 메찌아 42a — 하루 오르내림은 작게)
 *  지킬 것: 한 번 적은 줄은 고치지 않음(마지막 적은 날 뒤의 날만 덧붙임) · 줄마다 앞 줄 지문 p 와 제 지문 h(sha256) — 한 줄이라도 고치면 지문이 끊겨 드러남
 *  · 지문이 끊긴 기록에는 덧붙이지 않음(화면에 broken) · 지금 다시 센 값이 적은 줄과 다르면 고치지 않고 diff 로 알림 */
export const TRACK = 'settle-track-1', ZERO = '0'.repeat(64);
export const trackHash = L => crypto.createHash('sha256').update(JSON.stringify([L.day, L.at, L.rule, L.c, L.v, L.r, L.o, L.p])).digest('hex');
export function sealTrack(lines, days, at) {
  const out = [...lines], added = [];
  for (const d of days) {
    const prev = out.length ? out[out.length - 1] : null;
    if (prev && !(d.day > prev.day)) continue;
    const L = {day: d.day, at, rule: TRACK, c: d.c, v: d.v, r: d.r, o: d.o, p: prev ? prev.h : ZERO};
    L.h = trackHash(L); out.push(L); added.push(d.day);
  }
  return {lines: out, added};
}
/** 지문 확인 → 끊긴 줄 번호(0부터) — 제 지문 · 앞 줄 지문 · 날 차례 */
export const checkTrack = lines => lines.flatMap((L, i) => (L?.h === trackHash(L) && L.p === (i ? lines[i - 1].h : ZERO) && (!i || L.day > lines[i - 1].day) ? [] : [i]));
/** 적은 줄과 지금 다시 센 값이 다른 날(고치지 않고 알리기만) */
export const trackDiff = (lines, days) => { const m = new Map(days.map(d => [d.day, d])), J = JSON.stringify; return lines.filter(L => m.has(L.day) && (J(m.get(L.day).c) !== J(L.c) || J(m.get(L.day).v) !== J(L.v) || J(m.get(L.day).r) !== J(L.r))).map(L => L.day); };
/** 기록 읽기 — 없으면 [] · 못 읽으면 null */
export const readTrack = f => { try { return fs.readFileSync(f, 'utf8').split('\n').filter(x => x.trim()).map(x => JSON.parse(x)); } catch (e) { return e?.code === 'ENOENT' ? [] : null; } };
/** 적은 줄 + 그 뒤 날은 지금 센 값(아직 안 적은 날 · 올리기 작업이 아닐 때) */
export const trackAll = (lines, days) => { const end = lines.length ? lines[lines.length - 1].day : ''; return [...lines, ...days.filter(d => d.day > end)]; };
/** 화면 자료 tr — days · w(100원이 ○원 × 10000 · 정수 · 산 셈 없으면 null — 쪽이 센 오늘 값과 소수 첫째 자리까지 같게(주문 1119-1317)) · sealed(마지막 적은 날) */
export const trackSite = (lines, days) => { const A = trackAll(lines, days);
  return {days: A.map(d => d.day), w: A.map(d => d.c.map((c, j) => (c && d.v[j] != null ? Math.round(d.v[j] / c * 1e6) : null))), sealed: lines.length ? lines[lines.length - 1].day : null}; };
const kstMin = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 16) + '+09:00';

/** 첫 쪽 기록(주문 1119-1151 · 사장님 2026-11-19(마카오) 11:51 「어제의 주식상황은 이랬고 오늘의 주식상황은 이렇게 변화가 있다 … 기록을 해주어야 하고 … 어제는 이런 병법으로 대처를 했고
 *    오늘은 이런 병법」 — docs/design/sonja-yday-2026-11-19/order-1151.txt) — reports/atlas11/su21/sun-track.jsonl · 한 줄 = 장이 끝난 하루(장중 값 · 굳지 않은 날은 적지 않음)
 *  그날 시장 모습(땅) · 그날 첫 쪽에 실은 꾀(첫 쪽 nowPick 과 같은 법 — 꾀 셋 첫째 · 없으면 덜 잃은 차례 첫째) · 앞 줄 지문 p · 제 지문 h · 한 번 적은 줄은 고치지 않음 */
export const SUN_TRACK = 'sun-track-1', LANDS5 = Object.freeze(['fall', 'shake', 'rise', 'narrow', 'calm']);
export const sunHash = L => crypto.createHash('sha256').update(JSON.stringify([L.day, L.at, L.rule, L.land, L.k, L.win, L.p])).digest('hex');
export const sunPick = x => { const w = (x?.win3?.ks ?? []).filter(k => S36.includes(k)), r = (x?.rank ?? []).map(q => q?.k).filter(k => S36.includes(k)); return w.length ? {k: w[0], win: true} : r.length ? {k: r[0], win: false} : null; };
export function sealSun(lines, x, at) {
  const last = lines.length ? lines[lines.length - 1] : null, pk = sunPick(x);
  if (!x || x.prov !== false || !DAY.test(x.day ?? '') || !LANDS5.includes(x.land) || !pk || (last && !(x.day > last.day))) return {lines, added: null};
  const L = {day: x.day, at, rule: SUN_TRACK, land: x.land, k: pk.k, win: pk.win, p: last ? last.h : ZERO}; L.h = sunHash(L);
  return {lines: [...lines, L], added: x.day};
}
export const checkSun = lines => lines.flatMap((L, i) => (L?.h === sunHash(L) && L.p === (i ? lines[i - 1].h : ZERO) && (!i || L.day > lines[i - 1].day) ? [] : [i]));

/** 며칠째(주문 1114-0151 · 사장님 2026-11-14 01:51 「지금 이렇게 301 게 이게 며칠째 이렇게 됐는지도 좀 기록 하게 해 봐」)
 *  장부의 서른여섯 꾀 · 조용한 힘 기록(그날 판마다 한 번 적은 목록)으로 오늘 목록 회사마다 {days, found, since} — 42칸(su21_days.mjs)과 같은 셈
 *  · 며칠째 = 오늘부터 거꾸로 장이 열린 날마다 그 묶음에 들어 있던 날 수(오늘 포함) · 판이 빠진 날은 앞뒤 기록에 모두 들어 있으면 이어진 것 · 첫 발견 = 이어진 날 맨 앞 · since = 기록 첫날까지 이어짐
 *  trade = 장이 열린 날(atlas/data/days.json dates) · today = 오늘 판 날 */
export function runsOf(B, trade, today) {
  const rec36 = {days: Object.fromEntries(Object.entries(B?.s36 ?? {}).map(([d, x]) => [d, {lists: x}]))};
  const recQ = {days: Object.fromEntries(Object.entries(B?.quiet ?? {}).map(([d, cs]) => [d, {lists: {quiet: cs}}]))};
  const recO = {days: Object.fromEntries(Object.entries(B?.ovl ?? {}).map(([d, cs]) => [d, {lists: {[OVL]: cs}}]))}; // 겹친 곳(주문 1114-0802)
  const s36 = {}, quiet = {}, ovl = {}, ok = DAY.test(today ?? '');
  const cal36 = ok ? calendarOf(trade, rec36, today) : [], calQ = ok ? calendarOf(trade, recQ, today) : [], calO = ok ? calendarOf(trade, recO, today) : [];
  const run36 = (k, c) => (ok && CODE.test(c ?? '') ? runOf(rec36, cal36, today, k, c) : null), runQ = c => (ok && CODE.test(c ?? '') ? runOf(recQ, calQ, today, 'quiet', c) : null);
  const runO = c => (ok && CODE.test(c ?? '') ? runOf(recO, calO, today, OVL, c) : null);
  for (const k of S36) for (const c of B?.s36?.[today]?.[k] ?? []) (s36[k] ??= {})[c] = run36(k, c);
  for (const c of B?.quiet?.[today] ?? []) quiet[c] = runQ(c);
  for (const c of B?.ovl?.[today] ?? []) ovl[c] = runO(c);
  return {s36, quiet, ovl, run36, runQ, runO, from36: Object.keys(B?.s36 ?? {}).sort()[0] ?? null, fromQ: Object.keys(B?.quiet ?? {}).sort()[0] ?? null, fromO: Object.keys(B?.ovl ?? {}).sort()[0] ?? null};
}
/** 화면 자료에 며칠째를 붙임 — su21-s36.json 꾀마다 회사 · su21.json 조용한 힘(그 파일 판 날 = 오늘 판 날일 때만) · 붙인 수
 *  오늘 든 것 = 화면 목록(그날 다시 센 목록 — 장부 그날 목록은 처음 적은 것이라 다를 수 있음) · 지난 날 = 장부 기록 */
export function markRuns(R, g, su, today) {
  let n36 = 0, nq = 0, no = 0;
  if (g && g.asOf?.board === today) {
    for (const k of S36) for (const c of g.lists?.[k] ?? []) { const r = R.run36(k, c?.code); if (r) { Object.assign(c, r); n36++; } }
    g.daysFrom = R.from36;
    if (g.ovl && Array.isArray(g.ovl.list) && R.runO) { for (const c of g.ovl.list) { const r = R.runO(c?.code); if (r) { Object.assign(c, r); no++; } } g.ovl.daysFrom = R.fromO; } // 겹친 곳(주문 1114-0802)
  }
  if (su && su.asOf?.board === today) { for (const c of su.lists?.quiet ?? []) { const r = R.runQ(c?.code); if (r) { Object.assign(c, r); nq++; } } su.quietDays = {from: R.fromQ}; }
  return {n36, nq, no};
}

/** 저장된 판 — {날: 판}(파일 이름 날 = 판 asOf 일 때만) */
export function storedBoards(dir) {
  const out = {};
  let fs0 = []; try { fs0 = fs.readdirSync(dir).filter(f => /^\d{4}-\d{2}-\d{2}\.json\.gz$/.test(f)); } catch { return out; }
  for (const f of fs0.sort()) { const d = f.slice(0, 10), b = readGz(path.join(dir, f)); if (b?.asOf === d && Array.isArray(b.companies)) out[d] = b; }
  return out;
}

/** 사고팔기 때 값 파일(주문 1204-0557 · reports/atlas11/su-now/bars/<날>.json — su_bars.mjs) → {날: {o: {번호: 9시 시초가}, t: {번호: 3시 바로 전 값}}}
 *  12월 4일부터 · 파일 이름 날 = 자료 날 · 꼴이 맞는 파일만(lib/atlas11/su-bars.mjs okBars) */
export function storedBars(dir) {
  const out = {};
  let fs0 = []; try { fs0 = fs.readdirSync(dir).filter(f => /^\d{4}-\d{2}-\d{2}\.json$/.test(f)); } catch { return out; }
  for (const f of fs0.sort()) {
    const d = f.slice(0, 10), j = readJson(path.join(dir, f));
    if (d < TIME_FROM || !okBars(j) || j.day !== d) continue;
    out[d] = {o: Object.fromEntries(Object.entries(j.o).map(([c, v]) => [c, v[0]])), t: Object.fromEntries(Object.entries(j.t).map(([c, v]) => [c, v[0]]))};
  }
  return out;
}

/** 지금 시장 값(주문 1202-1033 · reports/atlas11/su-now/latest.json — 「지금 시장 받기」가 장날 9:01 ~ 16:01 한 시간마다 365곳 그때 값을 받음)
 *  → {day, hm, p} — 판 날(asOf)보다 새 장날 값일 때만(판이 그날 종가를 받으면 종가가 앞섬) · 꼴이 틀리면 null */
export function liveOf(j, asOf) {
  const p = j?.prices?.p;
  if (!p || typeof p !== 'object' || Array.isArray(p) || !DAY.test(j?.day ?? '') || !/^\d{2}:\d{2}$/.test(j?.hm ?? '') || (j.prices.day != null && j.prices.day !== j.day)) return null;
  return asOf && j.day <= asOf ? null : {day: j.day, hm: j.hm, p};
}
/** 화면 「지금」을 지금 시장 값으로(그 회사 가장 새 종가 날보다 새 날 값 · 0 넘는 수일 때만) — 바꾼 회사 수 · 장부 · 날마다 기록 · 사고팔기 · 산 값은 그대로 종가(주문 1125-0049 「모든 거래는 종가 기준」) */
export function applyLive(site, live) {
  let n = 0;
  for (const [code, cur] of Object.entries(site?.now ?? {})) {
    const v = live?.p?.[code];
    if (!fin(v) || !(v > 0) || !Array.isArray(cur) || !(live.day > cur[1])) continue;
    site.now[code] = [v, live.day]; n++;
  }
  // 사고 팔기 셈의 「들고 있음」도 같은 값으로(「사기만」 · 「사고 팔기」 견줌이 같은 때 값 — 미리 보기 1/11 검사 ㊲) · 판 것(88원 줄 · 정한 날)은 그대로 종가 · 며칠째도 그대로
  //   · 그날 오후 3시 바로 전에 산 것(산 날 뒤 종가가 아직 없어 날 = 그날)도 그때 값으로(주문 1204-0557) · 팔 차례 표시(뒤 칸)는 그대로
  const S = site?.sell?.s;
  if (n && Array.isArray(S) && Array.isArray(site?.buys)) site.buys.forEach((b, i) => { const x = S[i], cur = site.now?.[b?.[2]]; if (Array.isArray(x) && x[0] === 'h' && Array.isArray(cur) && cur[1] === live.day && live.day >= x[1]) S[i] = ['h', live.day, cur[0], x[3], ...x.slice(4)]; });
  // 더 사기 묶음(주문 1205-2005)의 「들고 있음」도 같은 값으로 — 판 것은 그대로 · 팔 차례 표시(뒤 칸)는 그대로
  const US = site?.up?.s;
  if (n && Array.isArray(US) && Array.isArray(site?.up?.rows)) site.up.rows.forEach((r, i) => { const x = US[i], cur = site.now?.[r?.[1]]; if (Array.isArray(x) && x[0] === 'h' && Array.isArray(cur) && cur[1] === live.day && live.day >= x[1]) US[i] = ['h', live.day, cur[0], x[3], ...x.slice(4)]; });
  // 회사 줄 값 꺾은선(sell.px · 주문 1127-2306)도 그때 값 한 점 더 — 들고 있는 줄이 「○월 ○일 마지막 값」과 같은 날 · 같은 값에서 끝남(판 줄은 판 날에서 끝나 그대로)
  //   · 그날이 이미 장날 줄 끝에 있으면(9시 시초가 · 3시 바로 전 값을 받은 날 — 주문 1204-0557) 한 점 더 붙이지 않고 그날 빈 값만 그때 값으로
  const PX = site?.sell?.px;
  if (n && Array.isArray(PX?.d) && PX.c && typeof PX.c === 'object') {
    if (live.day > (PX.d.at(-1) ?? '')) { PX.d.push(live.day); for (const [code, arr] of Object.entries(PX.c)) if (Array.isArray(arr)) arr.push(fin(live.p?.[code]) ? live.p[code] : null); }
    else if (live.day === PX.d.at(-1)) for (const [code, arr] of Object.entries(PX.c)) if (Array.isArray(arr) && arr.length === PX.d.length && arr[arr.length - 1] == null && fin(live.p?.[code])) arr[arr.length - 1] = live.p[code];
  }
  // 수익률 추이(sell.tt · 꾀마다 sell.tk · 주문 1125-2248 · 1127-1412)도 그때 한 점 더 — 끝 점 = 총 평가 금액 · 꾀 이름표 줄과 같은 셈(판 것 = 판 값 · 들고 있음 = 그때 값 · 없으면 마지막 종가)
  //   · 그날이 이미 끝 점이면(주문 1204-0557) 끝 점을 그때 값으로 다시 셈
  const TT = site?.sell?.tt, TK = site?.sell?.tk;
  if (n && Array.isArray(TT?.days) && Array.isArray(TT.c) && Array.isArray(TT.v) && live.day >= (TT.days.at(-1) ?? '') && Array.isArray(S) && Array.isArray(site?.buys)) {
    const q = Number.isFinite(site.qty) ? site.qty : QTY, ks = Array.isArray(TK?.k) ? TK.k : [], kAt = new Map(ks.map((k, j) => [(site.kinds ?? []).indexOf(k), j]));
    let c = 0, v = 0, m = 0; const cK = ks.map(() => 0), vK = ks.map(() => 0);
    site.buys.forEach((b, i) => { const x = S[i]; if (!Array.isArray(b) || !Array.isArray(x) || !(b[3] > 0) || b[0] > live.day) return; const cb = b[3] * q, vb = x[2] * q, j = kAt.get(b[1]); c += cb; v += vb; m++; if (j != null) { cK[j] += cb; vK[j] += vb; } });
    if (m) {
      const same = TT.days.at(-1) === live.day, put = (arr, val) => { if (!Array.isArray(arr)) return; if (same) arr[arr.length - 1] = val; else arr.push(val); };
      if (!same) TT.days.push(live.day);
      put(TT.c, Math.round(c)); put(TT.v, Math.round(v));
      if (Array.isArray(TK?.c) && Array.isArray(TK?.v)) ks.forEach((_, j) => { put(TK.c[j], cK[j] > 0 ? Math.round(cK[j]) : null); put(TK.v[j], cK[j] > 0 ? Math.round(vK[j]) : null); });
    }
  }
  // 파는 줄 일곱(sell.c7 · 기록 창 물음 넷 ④ · 주문 1206-2154)도 그때 값으로(주문 1207-1125 · 사장님 2026-12-07(서울) 11:25 「응」 — 장 중 진짜 사이트 검사 73 가) 걸림)
  //   · 줄마다 「들고 있음」 = 그때 값(진짜 장부 「들고 있음」과 같은 셈 · 88원 줄 = 「얼마 벌었나요?」 큰 수) · 판 것 · 판 수 · 들고 있는 수는 그대로 · 줄마다 판 셈이 없으면(옛 자료) 그대로
  const R7 = site?.sell?.c7, S7 = R7?.sl;
  if (n && Array.isArray(R7?.rows) && Array.isArray(S7) && S7.length === R7.rows.length && Array.isArray(site?.buys))
    R7.rows.forEach((r, j) => { const sL = S7[j]; if (!Array.isArray(sL)) return; let c = 0, v = 0;
      site.buys.forEach((b, i) => { const x = sL[i], buy = b?.[3]; if (!Array.isArray(x) || !(buy > 0) || !(x[2] > 0)) return; const cur = site.now?.[b[2]];
        c += buy * QTY; v += (x[0] === 'h' && Array.isArray(cur) && cur[1] === live.day && live.day >= x[1] ? cur[0] : x[2]) * QTY; });
      r.g = Math.round(v - c); });
  return n;
}

/** 그때 모든 회사 고른 평균(주문 1202-1033) — 판 날 종가가 있는 회사의 그때 값 ÷ 종가(0.7 ~ 1.3 · 장부 mk 와 같은 거름 · MK_MIN 곳 넘을 때만) · 아니면 null */
export function liveMk(board, live) {
  const xs = [];
  for (const c of Array.isArray(board?.companies) ? board.companies : []) {
    const v = live?.p?.[c?.code];
    if (c?.date !== board.asOf || !fin(c.close) || !fin(v)) continue;
    const r = v / c.close; if (r > 0.7 && r < 1.3) xs.push(r);
  }
  return xs.length >= MK_MIN ? Math.round(xs.reduce((s, x) => s + x, 0) / xs.length * 1e6) / 1e6 : null;
}

/** 연습 장부(주문 1205-1646 · 사장님 2026-12-05(서울) 16:46 「좋아 그렇게 먼저 해봐」 → 주문 1208-0557 · 2026-12-08(서울) 06:00 「응」 — 물음 「다음으로 연습 장부를 1등 법으로 바꿔 날마다 견줘 볼까요?」의 답)
 *  사는 것은 진짜 장부와 같음(12월 7일부터 꾀가 산 셈 그대로) · 파는 것만 1등 법 「비탈 손절 끝까지 들기」(su_gyeon.mjs gyOne — 견줌 셈 sell.gy 의 그 산 셈 그대로 · 칸과 같은 값 · 같은 때)
 *    · 옛 연습 장부(trail5-v1 · 가장 높았던 값에서 100원당 5원)는 그만둠 — 12월 8일부터 진짜 장부가 같은 줄(sell-v3)을 써서 두 장부가 거의 같아졌음
 *  진짜 장부 · 날마다 기록은 바꾸지 않음 · 화면은 견주기만(su-sonja-kkoe.js shadowSec · 두 장부 쪽) */
export const SHADOW = Object.freeze({rule: GY.rule, from: '2026-12-07', big: 10, name: GY.name});
const HOUR_SLOTS = Object.freeze(['10', '11', '12', '13', '14']); // 더 사기 묶음이 보는 한 시간 값(storedHours)
/** 지금 시장 받기 파일(reports/atlas11/su-now/<날>/<시분>.json) → {날: {시: {번호: 그때 값}}} — SHADOW.from 부터 · 그 시(10 ~ 14시)의 첫 파일 · 2시 59분 앞 · 꼴이 맞는 것만 */
export function storedHours(dir, from = SHADOW.from) {
  const out = {};
  let ds = []; try { ds = fs.readdirSync(dir).filter(f => DAY.test(f) && f >= from); } catch { return out; }
  for (const d of ds.sort()) {
    let fl = []; try { fl = fs.readdirSync(path.join(dir, d)).filter(f => /^\d{4}\.json$/.test(f)).sort(); } catch { continue; }
    const m = {};
    for (const f of fl) {
      const j = readJson(path.join(dir, d, f)), hm = j?.hm, p = j?.prices?.p;
      if (j?.day !== d || typeof hm !== 'string' || !/^\d{2}:\d{2}$/.test(hm) || hm >= BUY_HM || !p || typeof p !== 'object' || Array.isArray(p) || (j.prices.day != null && j.prices.day !== d)) continue;
      const hh = hm.slice(0, 2); if (!HOUR_SLOTS.includes(hh) || m[hh]) continue;
      m[hh] = Object.fromEntries(Object.entries(p).filter(([c, v]) => CODE.test(c) && fin(v) && v > 0));
    }
    if (Object.keys(m).length) out[d] = m;
  }
  return out;
}
/** 새 파는 법 한 시간 값(주문 1207-2144) — 지금 시장 받기 파일(reports/atlas11/su-now/<날>/<시분>.json · 장날 9:01 ~ 16:01 한 시간마다) → {날: [[때 'HH:MM', {번호: 그때 값}], …]}(때 차례)
 *  from(SELL2.from) 부터 · 10:00 ~ 15:29 에 받은 것 모두(9시 = 장부 9시 시초가 · 장 끝 = 장부 그날 마지막 값) · 그날 값인 것만(prices.day) · 꼴이 맞는 것만 · 같은 때 두 번이면 처음 것 */
export function storedTicks(dir, from = SELL2.from) {
  const out = {};
  let ds = []; try { ds = fs.readdirSync(dir).filter(f => DAY.test(f) && f >= from); } catch { return out; }
  for (const d of ds.sort()) {
    let fl = []; try { fl = fs.readdirSync(path.join(dir, d)).filter(f => /^\d{4}\.json$/.test(f)).sort(); } catch { continue; }
    const L = [], seen = new Set();
    for (const f of fl) {
      const j = readJson(path.join(dir, d, f)), hm = j?.hm, p = j?.prices?.p;
      if (j?.day !== d || typeof hm !== 'string' || !/^\d{2}:\d{2}$/.test(hm) || hm < SELL2.tick[0] || hm >= SELL2.tick[1] || seen.has(hm) || !p || typeof p !== 'object' || Array.isArray(p) || (j.prices.day != null && j.prices.day !== d)) continue;
      seen.add(hm); L.push([hm, Object.fromEntries(Object.entries(p).filter(([c, v]) => CODE.test(c) && fin(v) && v > 0))]);
    }
    if (L.length) out[d] = L.sort((a, b) => a[0].localeCompare(b[0]));
  }
  return out;
}
/** 연습 장부 모두 — site = siteSettle 뒤(지금 값 applyLive 까지 한 뒤) · site.sell.gy = 견줌 셈(1등 법 · 산 셈마다 gyOne)
 *  → {rule, name, from, big, days, s: [산 셈 차례대로 1등 법 판 셈 | null], sum: {n, real: {won, big, sold}, shadow: {…}}}
 *  견줌 = SHADOW.from 부터 꾀가 산 셈 · 남은 돈 = (판 값 또는 지금 값 − 산 값) × 주 수(1등 법은 판 조각 + 남은 몫) · big = 100원당 big 원 넘게 잃은 셈 · sold = 다 판 셈 · 검사 check_su 69 */
export function shadowOf(B, site, H, to) {
  const q = Number.isFinite(site?.qty) ? site.qty : QTY, buys = Array.isArray(site?.buys) ? site.buys : [], G = site?.sell?.gy;
  const tdays = [...new Set([...tradeDays(B, to), ...Object.keys(H ?? {}).filter(d => DAY.test(d) && d >= START)])].sort();
  const s = buys.map((b, i) => (Array.isArray(b) && DAY.test(b[0] ?? '') && b[0] >= SHADOW.from && Array.isArray(G?.s?.[i]) ? G.s[i] : null));
  const real = Array.isArray(site?.sell?.s) ? site.sell.s : [], sum = {n: 0, real: {won: 0, big: 0, sold: 0}, shadow: {won: 0, big: 0, sold: 0}};
  buys.forEach((b, i) => {
    const y = s[i], x = real[i]; if (!Array.isArray(y) || !Array.isArray(x) || !(b[3] > 0) || !(x[2] > 0) || !(y[2] > 0)) return;
    sum.n++;
    for (const [o, z] of [[sum.real, x], [sum.shadow, y]]) { o.won += (z[2] - b[3]) * q; if (z[2] * 100 < b[3] * (100 - SHADOW.big)) o.big++; if (z[0] !== 'h') o.sold++; }
  });
  (site?.up?.rows ?? []).forEach((r, i) => { // 더 사기 묶음(주문 1205-2005) — 두 장부 모두에 같은 값으로 듦(연습 장부도 진짜와 같은 팔기)
    const y = site.up.s?.[i]; if (!Array.isArray(r) || !Array.isArray(y) || !(r[2] > 0) || !(y[2] > 0) || !(r[0] >= SHADOW.from)) return;
    sum.n++;
    for (const o of [sum.real, sum.shadow]) { o.won += (y[2] - r[2]) * r[4]; if (y[2] * 100 < r[2] * (100 - SHADOW.big)) o.big++; if (y[0] !== 'h') o.sold++; }
  });
  sum.real.won = Math.round(sum.real.won); sum.shadow.won = Math.round(sum.shadow.won);
  return {rule: SHADOW.rule, name: SHADOW.name, from: SHADOW.from, big: SHADOW.big, days: tdays.filter(d => d >= SHADOW.from), s, sum};
}

/** 날마다 두 장부(주문 1205-2005 · 사장님 「매일 매일 대조하는 장부를 기록 창에 직관적으로 보이게」) — 12월 7일부터 산 것(꾀 장부 + 더 사기 묶음)을 그날 끝 값으로 진짜 · 연습 두 가지로 셈
 *  값 = 판 것은 판 값 · 들고 있는 것은 그날까지 가장 늦은 종가(마지막 날 들고 있는 것은 판 셈의 값 — 장 중 그날이면 두 장부 모두 화면 「지금」 그때 값) · 없으면 산 값 · 산 돈은 두 장부가 같음
 *  → {rule, from, days, view: [그날 누른 단추 | null], n: [그날까지 산 셈 수], c: [산 돈], real: [진짜 장부 값], shadow: [연습 장부 값]} */
export function twoOf(B, site, to) {
  const from = VIEW.from, q = Number.isFinite(site?.qty) ? site.qty : QTY, items = [];
  (site?.buys ?? []).forEach((b, i) => { const x = site.sell?.s?.[i], y = site.shadow?.s?.[i]; if (!Array.isArray(b) || !S36.includes(KINDS[b[1]]) || !(b[0] >= from) || !(b[3] > 0) || !Array.isArray(x) || !Array.isArray(y)) return; items.push({d: b[0], code: b[2], buy: b[3], q, x, y}); });
  (site?.up?.rows ?? []).forEach((r, i) => { const x = site.up.s?.[i]; if (!Array.isArray(r) || !Array.isArray(x) || !(r[2] > 0) || !(r[0] >= from)) return; items.push({d: r[0], code: r[1], buy: r[2], q: r[4], x, y: x}); });
  const days = [...new Set([...tradeDays(B, to, from), ...items.map(it => it.d), ...(DAY.test(site?.live?.day ?? '') ? [site.live.day] : [])])].filter(d => d >= from).sort(), last = days[days.length - 1] ?? null;
  const closeAt = (code, t, d0, buy) => { let bd = null, bv = buy; for (const [dd, v] of Object.entries(B?.px?.[code] ?? {})) if (dd >= d0 && dd <= t && fin(v) && (bd === null || dd > bd)) { bd = dd; bv = v; } return bv; };
  const lv = DAY.test(site?.live?.day ?? '') ? site.live.day : null, liveV = code => (lv && Array.isArray(site?.now?.[code]) && site.now[code][1] === lv && fin(site.now[code][0]) ? site.now[code][0] : null); // 장 중 그날 = 두 장부 모두 그때 값(같은 값)
  const val = (it, z, t) => (Array.isArray(z[6]) ? gyVal(z, t, t === last && z[0] === 'h' ? (t === lv ? liveV(it.code) ?? z[7] : z[7]) : closeAt(it.code, t, it.d, it.buy)) // 연습 장부 1등 법(주문 1208-0557) — 판 조각 + 남은 몫
    : z[0] !== 'h' && z[1] <= t ? z[2] : t === last && z[0] === 'h' ? (t === lv ? liveV(it.code) ?? z[2] : z[2]) : closeAt(it.code, t, it.d, it.buy));
  const out = {rule: VIEW.rule, from, days: [], view: [], n: [], c: [], real: [], shadow: []};
  for (const t of days) {
    const L = items.filter(it => it.d <= t); if (!L.length) continue;
    out.days.push(t); out.view.push(site?.view?.days?.[t] ?? null); out.n.push(L.length);
    out.c.push(Math.round(L.reduce((a, it) => a + it.buy * it.q, 0)));
    out.real.push(Math.round(L.reduce((a, it) => a + val(it, it.x, t) * it.q, 0)));
    out.shadow.push(Math.round(L.reduce((a, it) => a + val(it, it.y, t) * it.q, 0)));
  }
  return out;
}

/** 파는 줄 여섯 모두(주문 1206-1715) — site = siteSettle 뒤(지금 값까지) · s6 = sellsOf 가 센 줄마다 판 셈(JSON 에는 안 씀) · 진짜 장부 판 셈 site.sell.s 는 88원 줄(견줌)
 *  고를 곳 = 서른여섯 꾀가 산 셈 가운데 12월 4일 장이 끝난 때 들고 있던 것 + 그 뒤에 산 것(더 사기 묶음은 파는 줄을 안 써서 뺌) · 모든 줄이 같은 산 셈(12월 4일 9시까지 판 것은 줄마다 같음)
 *  출발 값 = 12월 4일 장이 끝난 때 들고 있던 것은 그날까지 가장 늦은 종가(없으면 산 값) · 뒤에 산 것은 산 값 · 값 = 판 것은 판 값 · 들고 있는 것은 그날까지 가장 늦은 종가(마지막 날은 판 셈 값 · 장 중 그날은 그때 값 — 두 장부와 같은 셈)
 *  → {rule, from, lines, base, q, days, live, n: [그날까지 든 셈 수], b: [출발 값 합], rows: [{line, v: [값 합], sold: [그날까지 판 수], next: {c, d, v}}], ref: 88원 줄(같은 꼴), it: [[산 셈 번호, 출발 값]], z: [줄마다 {it 차례: 판 셈(진짜 장부와 다른 것만)}]}
 *  next = 마지막 날 들고 있는 것 가운데 다음 장날 아침 9시에 팔 차례(c 줄 밑 · d 정한 날 · v 내릴 것 같다) · 검사 check_su 72 가 buys · sell.px · sell.op 로 따로 다시 셈 */
export function cut6Of(B, site, to, s6 = site?.sell?.s6) {
  const from = CUT6.from, q = Number.isFinite(site?.qty) ? site.qty : QTY, buys = Array.isArray(site?.buys) ? site.buys : [], real = Array.isArray(site?.sell?.s) ? site.sell.s : [];
  if (!Array.isArray(s6) || s6.length !== CUT6.lines.length) return null;
  const closeAt = (code, t, d0, buy) => { let bd = null, bv = buy; for (const [dd, v] of Object.entries(B?.px?.[code] ?? {})) if (dd >= d0 && dd <= t && fin(v) && (bd === null || dd > bd)) { bd = dd; bv = v; } return bv; };
  const items = [];
  buys.forEach((b, i) => {
    if (!Array.isArray(b) || !S36.includes(KINDS[b[1]]) || !DAY.test(b[0] ?? '') || !(b[3] > 0)) return;
    const x = real[i]; if (!Array.isArray(x) || !(x[0] === 'h' || x[1] > from)) return; // 12월 4일 장이 끝난 때 들고 있던 것 · 그 뒤에 산 것
    const zs = s6.map(sL => sL?.[i]); if (!zs.every(Array.isArray)) return;
    items.push({i, d: b[0], code: b[2], buy: b[3], e: b[0] > from ? b[0] : from, b0: b[0] > from ? b[3] : closeAt(b[2], from, b[0], b[3]), zs, x});
  });
  const lv = DAY.test(site?.live?.day ?? '') ? site.live.day : null;
  const days = [...new Set([...tradeDays(B, to, from), ...items.map(it => it.e), ...(lv ? [lv] : [])])].filter(d => d >= from).sort(), last = days[days.length - 1] ?? null;
  if (!last) return null;
  const liveV = code => (lv && Array.isArray(site?.now?.[code]) && site.now[code][1] === lv && fin(site.now[code][0]) ? site.now[code][0] : null);
  const val = (it, z, t) => (z[0] !== 'h' && z[1] <= t ? z[2] : t === last && z[0] === 'h' ? (t === lv ? liveV(it.code) ?? z[2] : z[2]) : closeAt(it.code, t, it.d, it.buy));
  const n = days.map(t => items.filter(it => it.e <= t).length), b = days.map(t => Math.round(items.reduce((a, it) => a + (it.e <= t ? it.b0 * q : 0), 0)));
  const row = (line, pick) => ({line, v: days.map(t => Math.round(items.reduce((a, it) => a + (it.e <= t ? val(it, pick(it), t) * q : 0), 0))),
    sold: days.map(t => items.filter(it => it.e <= t && pick(it)[0] !== 'h' && pick(it)[1] <= t).length),
    next: Object.fromEntries(['c', 'd', 'v'].map(k => [k, items.filter(it => pick(it)[0] === 'h' && pick(it)[5] === k).length]))});
  const same = (a, c) => JSON.stringify(a) === JSON.stringify(c);
  return {rule: CUT6.rule, from, lines: [...CUT6.lines], base: CUT6.base, q, days, live: lv && days.includes(lv) ? lv : null, n, b,
    rows: CUT6.lines.map((line, j) => row(line, it => it.zs[j])), ref: row(CUT6.base, it => it.x),
    it: items.map(it => [it.i, it.b0]), z: CUT6.lines.map((_, j) => Object.fromEntries(items.map((it, k) => [k, it.zs[j]]).filter(([, z], k) => !same(z, items[k].x))))};
}

/** 만약 눌렀다면(주문 1206-1423 · 사장님 2026-12-06(서울) 14:23 「… 실제 장물은 13일부터 있었고 … 그러지 말고 11월 13일부터 그 따라고 치고 그냥 계속 그 내가 올랐다는 거 눌렀다 라고 치고 그렇게 1번 정도를 2개 정도를 만들어 봐」
 *    · 14:28 「응」(11월 13일 ~ 12월 4일 장날 열여섯 날 · 날마다 「오를 것 같다」를 눌렀다고 침 · 두 장부 · 「만약 눌렀다면」 칸 따로 · 다른 쪽 기록은 그대로)
 *    · 14:30 「응」(지금 규칙 그대로면 두 장부가 같아져 연습 장부만 「같은 날 꾀 셋 이상이 고른 회사를 꾀마다 10주 · 가장 높았던 값에서 100원당 5원 내려오면 팖」) — docs/design/ifup-2026-12-06/order-1423.txt)
 *  고를 곳 = 그날 꾀 셋 이상이 고른 회사(11월 29일까지 = 장이 끝난 뒤 고른 꾀 목록 lists · 11월 30일부터 = 오후 1시 꾀 noon) · 산 값 = 그날 진짜 장부가 산 때 값(12월 3일까지 종가 · 12월 4일부터 3시 바로 전 · 없으면 종가)
 *  진짜 장부(더 사기) = viewPass 한 곳(처음 10주 · 다른 날 또 고르고 값이 바로 앞에 산 값보다 높으면 5주 더 · 가장 높았던 값에서 100원당 5원 넘게(같아도) 내려오면 모두 팖)
 *  연습 장부(보통 사기) = 같은 회사를 꾀마다 10주 · 산 셈마다 가장 높았던 값에서 100원당 5원 넘게(같아도) 내려오면 팖(trailOne · 정한 날 · 88원 줄 없음 — 사는 법만 견줌)
 *  값을 보는 때 = 받은 값만(12월 3일까지는 종가뿐 · 12월 4일은 9시 시초가 · 3시 바로 전 · 종가) · 마지막 날 들고 있는 것은 그날 종가
 *  진짜 장부 · 연습 장부 · 날마다 기록 · 장부 파일은 바꾸지 않음(따로 셈 · 화면 = 두 장부 쪽 「만약 눌렀다면」 칸) · 검사 check_su 71 이 cand · px · op · p3 로 따로 다시 셈 */
export const IFUP = Object.freeze({rule: 'ifup-v1', from: '2026-11-13', to: '2026-12-04', need: 3, first: VIEW.first, add: VIEW.add, drop: VIEW.drop, q: QTY});
/** 산 셈 하나(보통 사기) — 가장 높았던 값(산 값 포함)에서 100원당 drop 원 넘게(같아도) 내려오면 그 때 값에 팖 · 하루 차례 9시 시초가 → 3시 바로 전 → 종가(받은 값만) · 3시 바로 전에 산 날은 그날 종가도 봄
 *  → ['t', 날, 값, 며칠째, 때] | ['h', 가장 늦은 날, 그 값, 며칠째, 때] */
export function trailOne(px, op, p3, tdays, i0, buy, at0, drop = IFUP.drop) {
  if (i0 == null || !fin(buy) || !(buy > 0)) return null;
  let peak = buy, lastD = tdays[i0], lastV = buy, lastK = 0, lastHm = at0 ? BUY_HM : CLOSE_HM;
  const see = (t, k, v, hm) => { if (!fin(v) || !(v > 0)) return null; lastD = t; lastV = v; lastK = k; lastHm = hm; if (v * 100 <= peak * (100 - drop)) return ['t', t, v, k, hm]; if (v > peak) peak = v; return null; };
  if (at0) { const r = see(tdays[i0], 0, px?.[tdays[i0]], CLOSE_HM); if (r) return r; }
  for (let k = 1; i0 + k < tdays.length; k++) {
    const t = tdays[i0 + k], r = see(t, k, op?.[t], SELL_HM) ?? see(t, k, p3?.[t], BUY_HM) ?? see(t, k, px?.[t], CLOSE_HM);
    if (r) return r;
  }
  return ['h', lastD, lastV, lastK, lastHm];
}
/** 만약 눌렀다면 모두 — B = 장부 · L = 날마다 꾀 목록(stepSettle lists) → {…IFUP, days, n1, c1, v1, n2, c2, v2, tdays, cand, up: {rows, s, pk}, px, op, p3} | null
 *  n · c · v = 그날까지 산 셈 수 · 산 돈 · 값(판 것 = 판 값 · 들고 있는 것 = 그날까지 가장 늦은 종가 · 없으면 산 값) — 1 = 진짜 장부(더 사기) · 2 = 연습 장부(보통 사기)
 *  cand = {날: [[번호, 산 값, 산 때, [꾀 차례…]]]} · px · op · p3 = 고른 회사 {번호: [tdays 마다 값 | null]}(검사가 따로 다시 셈) */
export function ifUpOf(B, L) {
  const tdays = tradeDays(B, IFUP.to, IFUP.from);
  if (!tdays.length) return null;
  const upC = {}, b2 = [], cand = {};
  for (const d of tdays) {
    const x = d < BUY5_FROM ? L?.[d] : B?.noon?.[d]?.g;
    if (!x || typeof x !== 'object') continue;
    const ok = pick5(x, IFUP.need), m = new Map();
    for (const k of S36) { const i = KINDS.indexOf(k);
      for (const code of new Set(Array.isArray(x[k]) ? x[k] : [])) {
        if (!ok.has(code)) continue;
        const p3 = d >= TIME_FROM ? B?.p3?.[code]?.[d] : null, v = fin(p3) ? p3 : B?.px?.[code]?.[d];
        if (!fin(v) || !(v > 0)) continue;
        const hm = fin(p3) ? BUY_HM : CLOSE_HM;
        if (!m.has(code)) m.set(code, {code, px: v, hm, kis: []});
        m.get(code).kis.push(i); b2.push([d, i, code, v, hm]);
      } }
    if (m.size) { upC[d] = [...m.values()]; cand[d] = upC[d].map(c => [c.code, c.px, c.hm, [...c.kis]]); }
  }
  const P = viewPass(B, [], [], tdays, {view: Object.fromEntries(tdays.map(d => [d, 'up'])), hours: {}, upC, from: IFUP.from}); // 더 사기 = 오후 단추 셋과 같은 셈 한 곳
  const at = new Map(tdays.map((d, i) => [d, i]));
  const s2 = b2.map(([d, , code, buy, hm]) => trailOne(B?.px?.[code], B?.op?.[code], B?.p3?.[code], tdays, at.get(d), buy, hm === BUY_HM));
  const closeAt = (code, t, d0, buy) => { let bd = null, bv = buy; for (const [dd, v] of Object.entries(B?.px?.[code] ?? {})) if (dd >= d0 && dd <= t && fin(v) && (bd === null || dd > bd)) { bd = dd; bv = v; } return bv; };
  const val = (it, t) => (it.z[0] !== 'h' && it.z[1] <= t ? it.z[2] : closeAt(it.code, t, it.d, it.buy));
  const I1 = P.rows.map((r, i) => ({d: r[0], code: r[1], buy: r[2], q: r[4], z: P.s[i]})).filter(it => Array.isArray(it.z));
  const I2 = b2.map((b, i) => ({d: b[0], code: b[2], buy: b[3], q: IFUP.q, z: s2[i]})).filter(it => Array.isArray(it.z));
  const sum = (L0, f) => Math.round(L0.reduce((a, it) => a + f(it), 0));
  const out = {...IFUP, days: [], n1: [], c1: [], v1: [], n2: [], c2: [], v2: []};
  for (const t of tdays) {
    const a = I1.filter(it => it.d <= t), b = I2.filter(it => it.d <= t);
    if (!a.length && !b.length) continue;
    out.days.push(t); out.n1.push(a.length); out.c1.push(sum(a, it => it.buy * it.q)); out.v1.push(sum(a, it => val(it, t) * it.q));
    out.n2.push(b.length); out.c2.push(sum(b, it => it.buy * it.q)); out.v2.push(sum(b, it => val(it, t) * it.q));
  }
  const codes = [...new Set(Object.values(cand).flatMap(L0 => L0.map(c => c[0])))].sort();
  const ser = M => Object.fromEntries(codes.map(c => [c, tdays.map(t => (fin(M?.[c]?.[t]) ? M[c][t] : null))]).filter(([, a]) => a.some(v => v !== null))); // 종가 = 장날마다 칸
  const few = M => Object.fromEntries(codes.map(c => [c, Object.fromEntries(tdays.filter(t => fin(M?.[c]?.[t])).map(t => [t, M[c][t]]))]).filter(([, o]) => Object.keys(o).length)); // 9시 · 3시 바로 전 = 받은 날만(12월 4일부터)
  return {...out, tdays, cand, up: {rows: P.rows, s: P.s, pk: P.pk}, px: ser(B?.px), op: few(B?.op), p3: few(B?.p3)};
}

function main() {
  const a = process.argv.slice(2), arg = k => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : null; };
  const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
  const su = arg('--su'), boardF = arg('--board'), daysF = arg('--days'), bookF = arg('--book'), keep = a.includes('--keep'), calF = arg('--cal'); // --cal = 장이 열린 날(atlas/data/days.json · 며칠째 — 주문 1114-0151)
  const boardsDir = arg('--boards') ?? path.join(ROOT, 'reports/atlas11/su21/boards'), out = arg('--out') ?? (su ? path.join(su, 'su21-settle.json') : null);
  if (!su || !boardF || !daysF || !bookF) { console.error('--su · --board · --days · --book 이 필요함'); process.exit(2); }
  const S = readJson(path.join(su, 'su21.json')), N = readJson(path.join(su, 'su21-next.json')), board = readJson(boardF), days = readJson(daysF), sbook = readJson(path.join(su, 'su21-book.json'));
  const s36 = readJson(path.join(su, 'su21-s36.json')); // 서른여섯 꾀(주문 1113-2224 · su21.py 가 씀 · 없으면 그날은 적지 않음)
  if (!board || !Array.isArray(board.companies)) { console.error('판을 못 읽음'); process.exit(1); }
  const stored = storedBoards(boardsDir), cal = calF ? readJson(calF)?.dates ?? [] : []; // 장이 열린 날(판 전체 하루 몫 21 장날 · 며칠째)
  const bars = storedBars(arg('--bars') ?? path.join(ROOT, 'reports/atlas11/su-now/bars')); // 사고팔기 때 값(주문 1204-0557 · 지금 시장 받기 다음 걸음이 적음)
  const fillF = arg('--fill') ?? path.join(path.dirname(bookF), 'noon-fill.json'), FILL = readJson(fillF); // 빠진 날 낮 꾀(주문 1214-2209 · 없으면 채우지 않음)
  const {book, added, added36, addedO, addedN, addedW, addedF, lists, cut} = stepSettle(readJson(bookF), {su: S, suNext: N, board, stored, sbook, days, s36, cal, bars, fill: FILL?.schema === 'su21-noon-fill-1' ? FILL.days : null});
  // 오후 단추 셋(주문 1205-2005) — 사장님이 누른 것(올리기 작업이 받아 적은 파일) · 지금 시장 받기 한 시간 값(더 사기 묶음 · 연습 장부가 같이 씀)
  const H = storedHours(arg('--hours') ?? path.join(ROOT, 'reports/atlas11/su-now')), V = readViews(arg('--view') ?? path.join(ROOT, 'reports/atlas11/su21/view.json'));
  const TKS = storedTicks(arg('--hours') ?? path.join(ROOT, 'reports/atlas11/su-now')); // 새 파는 법 한 시간 값(주문 1207-2144) — 진짜 장부 · 더 사기 묶음 · 파는 줄 여섯 · 일곱
  const RC = readJson(arg('--rcal') ?? path.join(ROOT, 'public/data/rolling-calendar.json')); // 장 달력(주문 1207-0328 · 1207-0851 — 예비 후보의 사는 날 · 장날 둘 뒤)
  const hrDir = arg('--hours') ?? path.join(ROOT, 'reports/atlas11/su-now'), KANX = {ticks: storedSnaps(hrDir, KAN.tick[0], KAN.tick[1], KAN.from), nine: storedSnaps(hrDir, KAN.nine[0], KAN.nine[1], KAN.from, KAN.opFrom)}; // 칸(주문 1208-0056) — 11월 13일부터 받아 둔 한 시간 값 · 12월 4일 앞 9시 값
  // 견줌 · 1등 법(주문 1208-0557) — σ = 산 날까지 60장날 흔들림 · 굳힌 표(reports/atlas11/su21/gyeon-sig.json)에 있으면 그 값 · 없으면 지금 60날 값(view/stocks closes60) + 장부 마지막 값으로 셈(올리기 작업만 표에 덧붙임)
  const sigF = path.join(path.dirname(bookF), 'gyeon-sig.json'), SIG = readSigs(sigF), sigNew = {}, stocksDir = arg('--stocks') ?? path.join(path.dirname(boardF), 'stocks'), hC = new Map();
  const sigFn = (d, code) => { const k = d + '|' + code; if (fin(SIG[k])) return SIG[k]; if (fin(sigNew[k])) return sigNew[k]; if (!hC.has(code)) hC.set(code, histOf(code, {coDir: arg('--co'), cal, stocksDir, px: book?.px?.[code]})); return (sigNew[k] = sigOf(hC.get(code), d)); }; // --co = 긴 값(처음 표를 만들 때만)
  const site = siteSettle(book, lists, board.asOf, days, START, {view: V, hours: H, ticks: TKS, kan: KANX, gy: {sig: sigFn}, own: OWN.ev, stop: STOP.ev, sessions: Array.isArray(RC?.sessions) ? RC.sessions : [], holidays: RC?.holidays && typeof RC.holidays === 'object' ? RC.holidays : {}});
  // 날마다 기록(주문 1119-0829) — 올리기 작업(--keep)만 덧붙임 · 지문이 끊겼으면 덧붙이지 않음 · 화면은 적은 줄 + 아직 안 적은 날(지금 센 값)
  const trackF = path.join(path.dirname(bookF), 'settle-track.jsonl'), T0 = readTrack(trackF), TD = trackDays(book, site), broken = T0 === null ? -1 : checkTrack(T0).length;
  let T = T0 ?? [], sealed = [];
  if (keep && T0 !== null && broken === 0) { const s = sealTrack(T0, TD, kstMin()); T = s.lines; sealed = s.added; if (sealed.length) fs.appendFileSync(trackF, T.slice(T0.length).map(L => JSON.stringify(L)).join('\n') + '\n'); }
  const A = trackAll(T, TD), diff = trackDiff(T, TD);
  site.rk = rankOf(A); // 날마다 바뀐 차례(주문 1119-0243) — 적은 줄 차례 그대로
  site.tr = {...trackSite(T, TD), broken, diff}; // 쌓인 값 꺾은선(주문 1119-0829)
  site.tt = trackTotal(T, TD); // 쌓인 장부 전체(주문 1123-2358 · 장부 잣대 3번 「가장 깊이 빠진 때」)
  // 한 시간마다 지금 값(주문 1202-1033 · 사장님 2026-12-02(서울) 10:33 「그리고 지금 정산을 6시에만 한ㄴ데 매시간 하는걸로변경해」) — 장부 · 날마다 기록 · 사고팔기를 다 센 뒤 화면 「지금」만
  const live = liveOf(arg('--now') ? readJson(arg('--now')) : null, board.asOf), nLive = live ? applyLive(site, live) : 0;
  if (nLive) { // 「모든 회사에 나눠 넣었으면」 줄도 그때 값으로 한 칸 더(판 회사 그때 값 ÷ 판 날 종가의 고른 평균 — 장부 mk 와 같은 셈 · 장부에는 적지 않음)
    site.live = {day: live.day, hm: live.hm, n: nLive};
    const r = liveMk(board, live); if (r && fin(site.mk?.[board.asOf]) && site.mk[live.day] == null) site.mk[live.day] = Math.round(site.mk[board.asOf] * r * 1e6) / 1e6;
  }
  // 연습 장부(주문 1205-1646) — 진짜 장부와 지금 값까지 다 센 뒤 · 같은 산 셈을 「가장 높았던 값에서 100원당 5원 내려오면 팖」으로 따로 셈 · 장부(--keep)에는 적지 않음
  site.shadow = shadowOf(book, site, H, site.tradeTo ?? board.asOf);
  site.two = twoOf(book, site, site.tradeTo ?? board.asOf); // 날마다 두 장부(주문 1205-2005) — 진짜 · 연습 · 그날 누른 단추
  site.cut6 = cut6Of(book, site, site.tradeTo ?? board.asOf); // 파는 줄 여섯(주문 1206-1715) — 같은 산 셈을 파는 줄만 바꿔 셈(12월 4일 장 끝부터 · 장부에는 적지 않음)
  site.ifup = ifUpOf(book, lists); // 만약 눌렀다면(주문 1206-1423) — 11월 13일 ~ 12월 4일 날마다 「오를 것 같다」를 눌렀다고 친 두 장부(따로 셈 · 장부에는 적지 않음)
  if (out) fs.writeFileSync(out, JSON.stringify(site) + '\n');
  if (out && site.sell?.kan) fs.writeFileSync(path.join(path.dirname(out), 'su21-kan.json'), JSON.stringify({...site.sell.kan, asOf: board.asOf}) + '\n'); // 칸(주문 1208-0056) — 화면 #/l/k · 검사 76
  if (out && site.sell?.gy) fs.writeFileSync(path.join(path.dirname(out), 'su21-gyeon.json'), JSON.stringify({...site.sell.gy, asOf: board.asOf}) + '\n'); // 견줌(주문 1208-0557) — 화면 #/l/g · 검사 77
  const steady = steadyAll({B: book, to: board.asOf}); // 꾸준(주문 1209-0841) — 장부 s36 · px(장 끝 값)만 · 화면 #/l/j · 검사 78
  if (out && steady) fs.writeFileSync(path.join(path.dirname(out), 'su21-steady.json'), JSON.stringify({...steady, asOf: board.asOf}) + '\n');
  if ((keep || arg('--sig-out')) && Object.keys(sigNew).length) { const all = {...sigNew, ...SIG}, f = arg('--sig-out') ?? sigF, tmp = f + '.tmp' + process.pid; fs.writeFileSync(tmp, JSON.stringify({schema: 'su21-gyeon-sig-1', rule: GY.rule, note: '산 날 σ — 한 번 적으면 바꾸지 않음(주문 1208-0557)', sig: Object.fromEntries(Object.keys(all).sort().map(k => [k, all[k]]))}, null, 0) + '\n'); fs.renameSync(tmp, f); } // 굳힌 σ — 있던 값이 먼저 · --sig-out = 처음 표 만들기
  if (keep) { const tmp = bookF + '.tmp' + process.pid; fs.writeFileSync(tmp, JSON.stringify(book, null, 1) + '\n'); fs.renameSync(tmp, bookF); }
  // 며칠째(주문 1114-0151) — 서른여섯 꾀(su21-s36.json) · 조용한 힘(su21.json)에 회사마다 days · found · since
  const trade = calF ? readJson(calF)?.dates ?? [] : [], R = runsOf(book, trade, board.asOf), w = (f, o) => { const tmp = f + '.tmp' + process.pid; fs.writeFileSync(tmp, JSON.stringify(o)); fs.renameSync(tmp, f); };
  const M = markRuns(R, s36, S, board.asOf);
  // 꾀 칸 쌓인 값(주문 1119-1317 · 13:17 「꾀 칸을 보면 눌러야 꺽기 그래프가 나와 바로 보이게 해」) — 첫 쪽 · 꾀 모음 꾀 칸이 누르지 않아도 그리게 꾀 칸 자료에 tr(정산 쪽과 같은 값)
  const trK = {days: site.tr.days, w: site.tr.w};
  if (s36 && typeof s36 === 'object' && JSON.stringify(s36.tr ?? null) !== JSON.stringify(trK)) { s36.tr = trK; M.n36 = M.n36 || 1; }
  if (M.n36 || M.no) w(path.join(su, 'su21-s36.json'), s36);
  // 첫 쪽 기록(주문 1119-1151) — 올리기 작업만 · 장이 끝난 날만 · 지문이 끊기면 덧붙이지 않음 · 첫 쪽은 su21.json sunLog(마지막 일곱 줄)로 어제 꾀를 씀
  const sunF = path.join(path.dirname(bookF), 'sun-track.jsonl'), U0 = readTrack(sunF), sunBroken = U0 === null ? -1 : checkSun(U0).length;
  let U = U0 ?? [], sunAdded = null;
  if (keep && U0 !== null && sunBroken === 0) { const s = sealSun(U0, S?.sun, kstMin()); U = s.lines; sunAdded = s.added; if (sunAdded) fs.appendFileSync(sunF, JSON.stringify(U[U.length - 1]) + '\n'); }
  const sunLog = {broken: sunBroken, rows: U.slice(-7).map(L => ({day: L.day, land: L.land, k: L.k, win: L.win}))};
  if (S && typeof S === 'object' && JSON.stringify(S.sunLog ?? null) !== JSON.stringify(sunLog)) { S.sunLog = sunLog; M.nq = M.nq || 1; }
  if (M.nq) w(path.join(su, 'su21.json'), S);
  const nk = Object.fromEntries(KINDS.map(k => [k, site.buys.filter(b => KINDS[b[1]] === k).length]));
  const nUp = site.up?.rows?.length ?? 0, nV = Object.keys(site.view?.days ?? {}).length, nVs = (site.sell?.s ?? []).filter(x => Array.isArray(x) && (x[0] === 'v' || x[5] === 'v')).length; // 오후 단추 셋(주문 1205-2005)
  console.log(`정산 장부 — 날 ${Object.keys(lists).length} · 산 셈 ${site.buys.length}번(${KINDS.map(k => k + ' ' + nk[k]).join(' · ')}) · 값 없음 ${Object.values(site.miss).reduce((x, y) => x + y, 0)} · 저장된 판 ${Object.keys(stored).length} · 판 ${board.asOf}`
    + ' · 첫날 ' + START + (cut.quiet || cut.px || cut.co ? ` · 첫날 전 기록 지움(조용한 힘 ${cut.quiet}날 · 값 ${cut.px}개 · 이름 ${cut.co ?? 0}곳)` : '') + (cut.t11 ? ` · 특징 열하나 기록 지움(${cut.t11}날)` : '')
    + (added ? ' · 조용한 힘 새로 적음 ' + added : '') + (added36.length ? ' · 서른여섯 꾀 새로 적음 ' + board.asOf + '(' + added36.length + '꾀)' : ' · 서른여섯 꾀 새로 적은 꾀 0(판 ' + (s36?.asOf?.board ?? '없음') + ' · 자료 ' + (s36?.asOf?.data ?? '없음') + ')')
    + (addedO ? ' · 겹친 곳 새로 적음 ' + addedO + '(' + book.ovl[addedO].length + '곳)' : '')
    + (addedN ? ' · 낮 꾀 새로 적음 ' + addedN + ' ' + book.noon[addedN].hm + '(꾀 ' + Object.keys(book.noon[addedN].g).length + '가지)' : '')
    + (addedW ? ' · 지금 방식 낮 꾀 새로 적음 ' + addedW + ' ' + book.noonW[addedW].hm + '(꾀 ' + Object.keys(book.noonW[addedW].g).length + '가지 · 사지 않음)' : '')
    + (addedF.length ? ' · 빠진 날 낮 꾀 채움 ' + addedF.map(d => d + ' ' + book.noon[d].hm + '(꾀 ' + Object.keys(book.noon[d].g).length + '가지' + (book.noonW?.[d]?.fill ? ' · 지금 방식 ' + Object.keys(book.noonW[d].g).length + '가지' : '') + ')').join(' · ') : '')
    + ' · 첫 쪽 기록 ' + U.length + '줄' + (sunAdded ? '(새로 ' + sunAdded + ')' : '') + (sunBroken ? ' · 첫 쪽 기록 지문 끊김 ' + sunBroken : '') + ' · 날마다 기록 ' + T.length + '줄' + (sealed.length ? '(새로 ' + sealed.join(' · ') + ')' : '') + (broken ? ' · 지문 끊김 ' + broken : '') + (diff.length ? ' · 다시 센 값 다름 ' + diff.join(' · ') : '') + (keep ? ' · 장부 씀' : ' · 장부 안 씀(올리기 작업 아님)') + ' · 며칠째 꾀 ' + M.n36 + '곳 · 조용한 힘 ' + M.nq + '곳 · 겹친 곳 ' + M.no + '곳'
    + ' · 사고팔기 때 값 ' + Object.keys(bars).length + '날(9시 시초가 ' + Object.values(book.op ?? {}).reduce((a, m) => a + Object.keys(m).length, 0) + ' · 3시 바로 전 ' + Object.values(book.p3 ?? {}).reduce((a, m) => a + Object.keys(m).length, 0) + ')' + (site.tradeTo ? ' · 사고팔기 셈 ' + site.tradeTo + '까지' : ''));
  console.log(`사고팔기 멈춤 — ${(site.stop?.ev ?? []).map(e => e.day + ' ' + e.hm).join(' · ') || '없음'} 뒤 안 산 산 셈 ${site.stop?.n ?? 0}번 · 사장님 모두 팔기 ${site.sell?.own?.n ?? 0}번`);
  console.log(`오후 단추 셋 — 누른 날 ${nV} · 더 사기 ${nUp}줄 · 내릴 때 판 셈 ${nVs} · 두 장부 ${site.two?.days?.length ?? 0}날`
    + ` · 만약 눌렀다면 ${site.ifup?.days?.length ?? 0}날(더 사기 ${site.ifup?.up?.rows?.length ?? 0}줄 · 보통 사기 ${site.ifup?.n2?.[site.ifup.n2.length - 1] ?? 0}번)`);
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
