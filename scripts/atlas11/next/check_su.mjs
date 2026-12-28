#!/usr/bin/env node
// 수르 두 길 검사(/su/ · site/su/ · 주문 2049 — 사장님 2026-11-03 15:49(+04) 「무엇을 클릭하면 그 연관된곳으로 명확하게 이동되서 그 정보를 제공해야」)
//   쓰는 법: node scripts/atlas11/next/check_su.mjs --base http://127.0.0.1:8826 [--pw /opt/node-tools/] [--out 결과.json]
//     다른 쪽 검사와 같은 꼴(--all · --limit · --shard 를 받기만 함 — 짧아서 늘 모두 돎)
//   ① 누르면 그것이 나옴 — 처음 쪽 줄마다 눌러 그 회사 쪽(큰 제목 = 줄의 회사 이름) · 회사 쪽 업종 단추 → 그 업종 쪽(큰 제목 = 업종 이름 + 업종) · 업종 쪽 첫 회사 → 그 회사
//   ② 고리는 새 판 길뿐 — #/ · #/b · #/k · #/r · #/p · #/c/<번호> · #/k|r|p/<번호> · #/i/<업종> · /next/ · /next/#/why/<번호> (설명 쪽 · 바깥 · 선물 · 카톡 · 신 · 스승 0 · 주문 1238 새 판이 길 넷을 더함)
//   ③ 줄이 자료와 같음 — 꽃이 될 회사(오늘 고른 회사 · 없는 날 가장 가까운 회사 + 「가까운 곳」 · 고른 회사가 아니라는 말) · 돈이 몰린 회사(한 달 앞선 업종 셋의 대장)를 이 검사가 자료에서 따로 셈
//   ④ 왜 여기 있나 — 가까운 회사 쪽에 「맞은 조건」 · 「안 맞은 조건」 · 돈이 몰린 회사 쪽에 「돈이 몰린 회사예요」 · 그림 글(한 달 %)이 회사 자료와 같음
//   ⑤ 세 폭(320 · 360 · 390): 가로 넘침 0 · 글 17px 넘게 · 누르는 것 48 × 48 넘게 · 화면 오류 0 · 모든 쪽 맨 위 안전 문장 · 쓰지 않을 말 · 망치는 길 0(이름 빼고)
//   ⑥ 처음 쪽 길이 3 화면 안(390 × 844 — 두 칸만)
//   ⑧ 「왜 사?」 답하기(주문 1506 · #/q/<번호>) — 열한 질문 끝까지 · 결과 판정 · 매매일지 기록 한 줄 · 쪽 규칙
//      · 주문 1114-1306 ④ · ① — 누른 답으로 판정을 따로 셈 · 「떨어지면? → 안 정함」은 바로 쉬어 + 안내 한 줄 · 「좋아」 판정 이름 0 · 옛 기록 이름은 새 이름으로 · 판정 칸 차례 · 한 달 뒤 값 「100원이 ○원」
//   ⑨ 주문 1616(사장님 2026-11-04 11:16(+04) 「첫 장부터 끝 장까지 전부 새로 짜라」) — 다음 단추 일곱 번에 끝(여덟 화면 · 걸음 표시 1~8) · 탭 넷 기승전결 차례 · 쪽마다 맨 위 큰 값 → 큰 그림 → 중간 값 → … → 맨 아래 출처와 조사 날짜
//      · 첫 화면의 그림 넓이 50% 넘게 · 움직이는 그림 둘 넘게 · 큰 값의 여섯 칸(빈 칸 = 「확인 필요」) · 중간 값 · 자세한 값마다 여섯 칸 · 기록 서랍 여섯 · 그림 수 셈
//   ⑦ 첫 화면이 된 뒤(사장님 2026-11-03 18:33(+04) 「응」): 처음 쪽 본질 세 줄(essence.js 그대로 · 회사 수 · 받은 때 = home-summary) · 지금 수르 고리(#/w/ · #/s/ · ?lang=)는 /next/ 로 이어짐 · ?v= · 다른 표는 그대로 · 느린 4G 가장 큰 그림 2.5초 안
//   실패가 하나라도 있으면 끝 코드 1
import fs from 'node:fs/promises';
import {createRequire} from 'node:module';
import {screenHits, ruinHits} from '../../../site/next/words.js'; // 화면 낱말 · 망치는 길(수익 자랑 gainHits 는 보내는 글 잣대 — 화면 %는 사실 글)
import {essenceData, essenceLines} from '../../../site/next/essence.js'; // 본질 세 줄(첫 화면)
import {START as SETTLE_START} from './su21_settle.mjs';
const STOP_CK = Object.freeze([{id: '1209-1418', day: '2026-12-09', hm: '14:18'}]), stopCk = (d, hm) => STOP_CK.some(E => String(d) + ' ' + String(hm ?? '15:30') > E.day + ' ' + E.hm); // 사고팔기 멈춤(주문 1209-1418 · 사장님 2026-12-09(서울) 14:18 「그리고 매수 매도 다 중단해」) — 이 검사가 따로 아는 말씀 · 그 뒤 살 때(날 · 때)면 참
import {allSell} from './su21_settle.mjs'; // 모두 팔기(주문 1208-0100 — 검사 76 이 1만 번 맞댐)
import {gyOne} from './su_gyeon.mjs'; // 견줌 · 1등 법(주문 1208-0557 — 검사 77 이 1만 번 맞댐)
import {steadyAll} from './su_steady.mjs'; // 꾸준(주문 1209-0841 — 검사 78 이 1000번 맞댐)
import {fetchJSON, netSummary, guard} from './net.mjs'; // 서버 막힘 지킴(주문 1213-1951 — 자료는 막히면 기다렸다 다시 · 막힌 파일의 화면 오류 줄은 맡았다가 끝에 다시 받아 봄)
import {checkP7} from './check_p7.mjs';
import {checkSmile, CKB} from './check_smile.mjs'; // 웃음 탭(주문 1216-0036) · 빗대어 탭(주문 1228-1554 — 같은 검사 · CKB) // 꾀 일곱 새 장부(주문 1211-0150 — 검사 80 · 자료 · 고른 셈 따로 다시 · 화면 · 영어판)
import {kanOne} from './su_kan.mjs'; // 칸(주문 1208-0056 — 검사 76 이 1만 번 맞댐) // 정산 첫날(주문 1112-2042 「정산을 오늘 부터 한다 그동안에 기록은 다 지운다」)
import * as S36C from '../../../site/su/su-sonja-36.js'; // 서른여섯 꾀 바탕 글(= su21_s36.py --defs · 시험 su-settle.test.mjs 가 맞댐) — 꾀 칸 자료가 없는 날 쪽이 쓰는 글과 맞댐(주문 1115-2328)
import * as MEANC from '../../../site/su/su-sonja-mean.js'; // 그림 뜻 한 줄(주문 1116-1313 — 그림마다 맨 위 · 글만)
import * as STORYC from '../../../site/su/su-sonja-story.js'; // 그림 속 이야기 네 막(주문 1117-0102 — 꾀 쪽 큰 그림 바로 아래 · 글만)

const argv = process.argv.slice(2);
const arg = (k, d) => { const i = argv.indexOf(k); return i >= 0 && argv[i + 1] != null && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
const require = createRequire(String(arg('--pw', process.env.PW_DIR || '/opt/node-tools/')).replace(/\/?$/, '/'));
const {chromium} = require('playwright');
const base = String(arg('--base', 'http://127.0.0.1:8826')).replace(/\/$/, ''), OUT = arg('--out', null);
const R = {schema: 'su-check-1', at: new Date().toISOString(), base, counts: {pass: 0, fail: 0}, fails: [], m: {}};
const check = (ok, name, why = '') => { if (ok) R.counts.pass++; else { R.counts.fail++; R.fails.push([name, String(why).slice(0, 300)]); console.log('실패', name, why ? '— ' + String(why).slice(0, 300) : ''); } };
const SAFE = '지난 기록만 보여 줘요. 앞날을 맞히지 않고 사고팔기를 권하지 않아요.';
const LINK_OK = /^(https:\/\/finance\.naver\.com\/item\/(news|coinfo)\.naver\?code=[0-9A-Z]{6}|#\/|#\/[kqpjoldm]|#\/l\/[abcdgjkqsuvw]|#\/[cqp]\/[0-9A-Z]{6}|#\/q\/all|#\/k\/g(0[1-9]|[12]\d|3[0-6])|#\/r\/t|#\/gift|\/next\/|\/next\/\?lang=en|\/next\/#\/(why|share|gift|me|jinhwa|find)(\/[0-9A-Z]{6})?|\/hello\.html|https:\/\/shin-yxy\.gino\.im\/|\/next\/\?(lang=en&)?su=[a-z]+#\/(?!(talk|surge|cal|today)(\/|$))[\w\/.%-]*|\/(hello|letter|invite|privacy)\.html\?su=[a-z]+(#[\w-]+)?|\/su\/privacy\.html(#[\w-]+)?)$/; // 웃음 탭 #/l/u(주문 1216-0036) · 주문 1115-2328 — 손자병법 길뿐: 첫 쪽 #/ · 꾀 모음 #/k · 사고팔 #/d(주문 1128-1609) · 꾀 #/k/g01 ~ g36 · 회사 #/c/<번호> · 멈춤 #/q(/<번호>) · #/p · 일지 #/j · 정산 #/r/t · 선물 · /next/ 옛 쪽(찾기 · 고객센터 …) · 지운 쪽(#/b · #/m · #/n · #/s · #/f · #/r · #/r/<서랍> · #/i/<업종> · #/c/<번호>/more · t · y)으로 가는 고리 0 // 주문 1114-1306 ⑧ · ② — 옛 기능 쪽 #/g · 닫히는 옛 쪽(#/talk · #/surge · #/cal · #/today)과 /atlas/ 화면으로 가는 고리 0

/** 판 까닭 글(주문 1205-2005 — 「내릴 것 같다」 v · 화면 su-view-core.js soldWhy 와 같은 뜻을 이 검사가 따로 적음) */
const whyM = (how, n) => ({c: '88원 줄 밑으로 내려 팔았어요', v: '「내릴 것 같다」를 눌러 다음 장날 팔았어요', t: '가장 높았던 값에서 내려와 팔았어요', o: '사장님 말씀으로 모두 팔았어요'})[how] ?? '정한 날(' + n + '일째)에 팔았어요'; // o = 사장님 모두 팔기(주문 1209-1355)
const whyN = L => ({d: L.filter(t => t.how === 'd').length, c: L.filter(t => t.how === 'c').length, v: L.filter(t => t.how === 'v').length, t: L.filter(t => t.how === 't').length, o: L.filter(t => t.how === 'o').length}); // o = 사장님 모두 팔기(주문 1209-1355) // t = 새 파는 법 ②(주문 1207-2144 · 오른 뒤 5프로)
/** 자료에서 따로 셈(화면 코드 site/su/su-data.js 를 쓰지 않음) */
const J = u => fetchJSON(base + u, u); // 막힘(429 · 5xx · 진짜 사이트 403 · 망 끊김)이면 기다렸다 다시(주문 1213-1951 — 12-13 ㉕ 다) 회사 파일 403) · 404 같은 보통 답은 지금처럼 바로 Error(주소 + 번호)
// 장 중 값을 받지 않게(자료와 맞대는 검사 — 판 값 그대로 · 404 대신 「값 없음」 답이라 화면 오류 글이 생기지 않음) — 주문 0806
const QUIET = ctx => ctx.route('**/api/price*', r => r.fulfill({status: 200, contentType: 'application/json', body: JSON.stringify({schema: 'su-price-1', day: '0000-00-00', status: 'closed', items: {}})}));
/** 「%」 대신 쓰는 말(주문 1114-1306 · 화면 코드 su-data.js won100 · more100 을 쓰지 않고 따로 셈) — 31.93 → 「100원이 131.9원」 · 8.87 → 「100원에 8.9원 더」 */
const won100Of = v => (Number.isFinite(v) ? '100원이 ' + (Math.round((100 + v) * 10) / 10).toLocaleString('ko-KR', {maximumFractionDigits: 1}) + '원' : '?');
const more100Of = v => { if (!Number.isFinite(v)) return '?'; const a = Math.abs(v); return '100원에 ' + (a < 10 ? a.toFixed(1) : String(Math.round(a))) + '원 ' + (v >= 0 ? '더' : '덜'); };
/** 회사 쪽 한 달 줄의 바탕(주문 0806) — 42칸 판 값(첫 페이지 spOf 잣대: 21개 · 끝 값 = 그날 현재가)이면 board · 아니면 null(옛 길 co.line) — 화면 코드를 쓰지 않고 따로 셈 */
const S21 = {};
async function lineWant(code) {
  if (!S21.T) [S21.T, S21.N, S21.H] = await Promise.all([J('/su/data/su21.json').catch(() => null), J('/su/data/su21-next.json').catch(() => null), J('/atlas/data/home.json').catch(() => null)]);
  const K6 = ['hot', 'bloom', 'money', 'hotNext', 'moneyNext', 'bloomNext'], day = S21.T?.asOf?.board;
  const bd = [...K6.flatMap(k => S21.T?.lists?.[k] ?? []), ...K6.flatMap(k => S21.N?.lists?.[k] ?? [])].find(x => x?.code === code && Number.isFinite(x.close) && x.close > 0 && x.date === day);
  if (!(bd && Array.isArray(bd.c) && bd.c.length === 21 && bd.c.every(v => Number.isFinite(v) && v > 0) && bd.c[20] === bd.close)) return null;
  const co = await J('/atlas/data/co/' + code + '.json').catch(() => null), mk = co?.c?.market === 'KOSDAQ' ? 'KOSDAQ' : 'KOSPI';
  const rows = (S21.H?.idx?.[mk]?.rows ?? []).filter(r => Array.isArray(r) && typeof r[0] === 'string' && Number.isFinite(r[1]) && r[1] > 0), have = new Map(rows.map(r => [r[0], r[1]]));
  let cd = Array.isArray(bd.cd) && bd.cd.length === 21 && bd.cd[20] === bd.date && (!bd.cFrom || bd.cd[0] === bd.cFrom) ? bd.cd : null;
  if (!cd && bd.cFrom) { const ds = rows.map(r => r[0]).filter(x => x >= bd.cFrom && x <= bd.date); if (ds.length === 21 && ds[0] === bd.cFrom && ds[20] === bd.date) cd = ds; }
  return {v: bd.c, cd, from: cd ? cd[0] : bd.cFrom ?? null, to: bd.date, idx: !!cd && cd.every(d => have.has(d)), last: bd.c[20] / bd.c[0] * 100 - 100, it: bd};
}
/** 회사 쪽 여섯 칸 바람 값(주문 1130-1243 · 검사 ㉛ 나) · 다) · 55) — 이 검사가 자료로 따로 셈(화면 코드 su-coval-core.js 를 쓰지 않음)
 *  값 줄 = co(날짜 = /atlas/data/days.json 의 k0 번째부터) 앞쪽 + 새 판 /data/atlas11/view/stocks/<번호>.json 60날(겹친 날은 새 판 값 · 새 판이 옛것이면 co 그대로) · 1년 = 값 252개
 *  → {view0, src, nowT, dateT, m, moveT, yk, loT, hiT, n, now, hi, lo, drop, spans, fin, shrinkT, debt, news, warnT, sector, products} */
const CO6 = {};
async function co6Want(code) {
  CO6.days ??= J('/atlas/data/days.json').catch(() => null); CO6.mf ??= J('/su/data/view/manifest.json').catch(() => null); CO6.mkt ??= J('/atlas/data/mkt.json').catch(() => null); // 시장 목록 분야(365곳 밖 · 회사 자료가 빈 회사 · 주문 1212-1409)
  const [co, days, mf, mkt] = await Promise.all([J('/atlas/data/co/' + code + '.json').catch(() => null), CO6.days, CO6.mf, CO6.mkt]);
  const key = 'stocks/' + code + '.json', v0 = mf?.files && Object.hasOwn(mf.files, key) ? await J('/su/data/view/' + key).catch(() => null) : null, view = v0?.code === code ? v0 : null;
  const F = v => typeof v === 'number' && Number.isFinite(v), NFk = new Intl.NumberFormat('ko-KR'), won = v => NFk.format(Math.round(v)) + '원', DY = /^\d{4}-\d{2}-\d{2}$/;
  const md = (d, ref) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(d ?? '')); return m ? (ref && String(ref).slice(0, 4) !== m[1] ? m[1] + '년 ' : '') + +m[2] + '월 ' + +m[3] + '일' : null; };
  const p100 = r => (100 * (1 + r)).toFixed(1).replace(/\.0$/, '') + '원', eok = v => { const a = Math.abs(v); return (v < 0 ? '잃음 ' : '') + (a >= 10000 ? (a / 10000).toFixed(1).replace(/\.0$/, '') + '조 원' : NFk.format(Math.round(a)) + '억 원'); };
  const cl = Array.isArray(co?.close) ? co.close : [], D = Array.isArray(days?.dates) ? days.dates : null, dated = !!D && Number.isInteger(co?.k0) && co.k0 >= 0 && cl.length > 0 && co.k0 + cl.length === D.length;
  let ps = cl.map((c, i) => [dated ? D[co.k0 + i] : null, c]).filter(([d, c]) => F(c) && c > 0 && (!dated || DY.test(d ?? ''))), src = 'co';
  const cLast = dated ? ps.at(-1)?.[0] ?? null : DY.test(String(co?.c?.priceDate ?? '').slice(0, 10)) ? String(co.c.priceDate).slice(0, 10) : null;
  const vm = new Map(); for (const r of Array.isArray(view?.closes60) ? view.closes60 : []) if (DY.test(r?.date ?? '') && F(r.close) && r.close > 0) vm.set(r.date, r.close);
  const vp = [...vm].sort((a, b) => (a[0] < b[0] ? -1 : 1));
  if (!(vp.length < 2 || (ps.length && cLast && vp.at(-1)[0] <= cLast) || (ps.length >= 2 && !cLast))) {
    if (dated && ps.length && vp[0][0] <= cLast) { const head = ps.filter(([d]) => d < vp[0][0]); ps = [...head, ...vp]; src = head.length ? 'mix' : 'view'; } else { ps = vp; src = 'view'; } }
  const secT = x => (x ? String(x).trim().replace(/IT\s?/g, '정보 기술 ').replace(/\s+/g, ' ').trim() : null); // 「IT서비스」 → 「정보 기술 서비스」(한국어 화면 영어 글자 0)
  const n = ps.length, c = ps.map(x => x[1]), d = ps.map(x => x[0]), out = {view0: view, src, n, still: (() => { // 값이 멈춘 회사(주문 1201-2119) — 끝에서 같은 값이 20번 장날 넘게 → 그 값이 처음 나온 날
    if (n <= 20) return null; let j = n - 1; while (j > 0 && c[j - 1] === c[n - 1]) j--; return n - 1 - j >= 20 ? {since: d[j] ?? null, sinceT: d[j] ? md(d[j], d[n - 1]) + '부터 같은 값이에요.' : null, got: DY.test(String(view?.date ?? '')) ? view.date : null, gotT: DY.test(String(view?.date ?? '')) ? md(view.date, d[n - 1]) + ' 뒤로는 값을 받지 못했어요.' : null, lastDay: d[n - 1] ?? null} : null; })(), sector: secT((typeof co?.c?.i === 'string' && co.c.i) || (typeof view?.group?.label === 'string' && view.group.label) || (typeof mkt?.companies?.[code]?.i === 'string' && mkt.companies[code].i) || null), products: co?.c?.products ?? null};
  if (n >= 2) {
    const now = c[n - 1], prev = c[n - 2], day = d[n - 1], gap = src !== 'co' && view?.prevGap === true && view?.prevDate === d[n - 2], mv = now - prev, base = gap ? md(d[n - 2], day) : null;
    const old = !base && !!day && day !== new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); // 값 날이 오늘(한국 날)이 아니면 「그날」(주문 1202-1248 ②)
    Object.assign(out, {now, nowT: won(now), dateT: day ? md(day) + ' 마지막 값이에요.' : '', m: mv > 0 ? 'up' : mv < 0 ? 'dn' : 'eq',
      moveT: old ? (!mv ? '그날은 값이 그대로였어요.' : '그날 ' + won(Math.abs(mv)) + (mv > 0 ? ' 올랐어요.' : ' 내렸어요.')) : !mv ? (base ? base + '과 같아요.' : '어제와 같아요.') : (base ? base + '보다 ' : '어제보다 ') + won(Math.abs(mv)) + (mv > 0 ? ' 올랐어요.' : ' 내렸어요.')});
    const k = Math.max(0, n - 252); let lo = k, hi = k, pk = k, a = k, b = k, r = 0;
    for (let i = k + 1; i < n; i++) { if (c[i] < c[lo]) lo = i; if (c[i] > c[hi]) hi = i; if (c[i] > c[pk]) pk = i; const x = c[i] / c[pk] - 1; if (x < r) { r = x; a = pk; b = i; } }
    const yname = n - 1 - k >= 250 ? '1년' : '지난 ' + (n - 1 - k) + '번 장날';
    Object.assign(out, {yk: yname + ' 동안', lo: c[lo], hi: c[hi], loT: won(c[lo]), hiT: won(c[hi]),
      drop: r < 0 ? {title: yname + ' 동안 가장 많이 떨어진 때', v: p100(r), lines: [(md(d[a], day) ? md(d[a], day) + ' ' : '') + won(c[a]) + '에서', (md(d[b], day) ? md(d[b], day) + ' ' : '') + won(c[b]) + '까지 내렸어요.']} : {title: yname + ' 동안 가장 많이 떨어진 때', v: '', lines: ['떨어진 날이 없었어요.']},
      spans: [['1주', 5], ['1달', 20], ['1년', 251]].filter(([, x]) => n > x).map(([kk, x]) => { const rr = now / c[n - 1 - x] - 1, mm = Math.round(rr * 1000); return [kk, '100원이 ' + p100(rr), mm > 0 ? 'up' : mm < 0 ? 'dn' : 'eq']; })});
  }
  const FN = co?.fin, rows = FN && Array.isArray(FN.years) ? FN.years.map((y, i) => ({y: String(y ?? ''), t: String(y ?? '').slice(0, 4), rev: F(FN.rev?.[i]) ? FN.rev[i] : null, op: F(FN.op?.[i]) ? FN.op[i] : null, net: F(FN.net?.[i]) ? FN.net[i] : null, debt: F(FN.debt?.[i]) ? FN.debt[i] : null}))
    .filter(x => /^\d{4}(?:\.\d{1,2})?$/.test(x.y) && (x.rev != null || x.op != null || x.net != null)).sort((x, y) => (x.t < y.t ? -1 : x.t > y.t ? 1 : 0)) : [];
  out.fin = ['rev', 'op', 'net'].map(kk => [kk, rows.filter(x => x[kk] != null).map(x => [x.t, eok(x[kk])])]).filter(([, a2]) => a2.length);
  const shr = rows.filter((x, i) => i && ['rev', 'op', 'net'].some(kk => rows[i - 1][kk] != null && x[kk] != null && x[kk] < rows[i - 1][kk])).map(x => x.t + '년');
  out.shrinkT = rows.length >= 2 ? '줄어든 해 · ' + (shr.length ? shr.join(', ') : '없어요') : '';
  out.debt = rows.filter(x => x.debt != null && x.debt >= 0).map(x => [x.t + '년', NFk.format(Math.round(x.debt)) + '원']);
  const cx = view?.context && typeof view.context === 'object' ? view.context : null, ds = arr => (Array.isArray(arr) ? arr.map(x => String(x?.publishedAt ?? '').slice(0, 10)).filter(x => DY.test(x)).sort() : []);
  out.news = cx ? [['news', cx.news], ['notes', cx.disclosures]].map(([kk, arr]) => { const q = ds(arr); return [kk, q.length + '개', q.length ? md(q.at(-1), d[n - 1]) + '까지' : '없어요']; }) : [];
  const wd = cx ? ds((cx.disclosures ?? []).filter(x => /투자주의|투자경고|투자위험|단기과열|매매거래정지|관리종목|상장폐지|상장적격성|정리매매/.test(String(x?.title ?? '')) && !/\([^()]*우[A-C]?\)\s*$/.test(String(x?.title ?? '')))) : [];
  out.warnT = wd.length ? '덧붙임 주식 시장이 조심하라고 알린 적이 있어요. 가장 늦은 날은 ' + md(wd.at(-1), d[n - 1]) + '이에요.' : '';
  out.titles = cx ? [...(cx.news ?? []), ...(cx.disclosures ?? [])].map(x => String(x?.title ?? '').trim()).filter(x => x.length >= 8) : [];
  return out;
}
/** 꺾은선 꼴 — 점마다 높이를 제 가장 낮은 · 높은 점 사이 0 ~ 1 로(두 그림의 크기가 달라도 같은 값이면 같은 꼴) */
const shapeOf = pts => { const ys = pts.map(q => q[1]), lo = Math.min(...ys), hi = Math.max(...ys); return ys.map(y => (hi - lo > 1e-9 ? (y - lo) / (hi - lo) : 0)); };
const ptsOf = (s, re) => [...String(s ?? '').matchAll(re)].map(m => [+m[1], +m[2]]);
const sameShape = (a, b) => a.length === b.length && a.length > 1 && a.every((y, i) => Math.abs(y - b[i]) <= 0.02);
const SUM = await J('/next/data/home-summary.json').catch(() => null);
const ESS = essenceLines(essenceData({summary: SUM}));
// 주문 1115-2328(사장님 2026-11-15(마카오) 22:28 「어고쳐」 — 「다른 쪽들도 병법 서른여섯 가지에 맞게 고칠까요?」의 답) — 길 다섯 화면(오늘 → 꾀 → 회사 → 「왜 사?」 → 내 매매일지)
//   이 검사가 자료에서 따로 고름: 둘째 화면 꾀 FK = 형세 덜 잃은 차례 맨 위(형세가 없으면 g01) · 셋째 화면 회사 FC = 그 꾀가 고른 첫 곳(없으면 「왜 사?」로 바로)
const T0 = await J('/su/data/su21.json').catch(() => null), G0 = await J('/su/data/su21-s36.json').catch(() => null);
const K36A = Array.from({length: 36}, (_, i) => 'g' + String(i + 1).padStart(2, '0'));
// 세 태세 셈(주문 1120-0728 — 이 검사가 su21.json sun.rank 로 따로 셈 · 화면 코드 su-stance.js 를 부르지 않음) — 첫 쪽 세 태세 칸은 지웠고(주문 1126-1748) 꾀 쪽 표지(㉚)가 이 셈과 맞는지 봄
const stanceWant = SS => { const F = v => typeof v === 'number' && Number.isFinite(v); if (!SS || SS.rule !== 'sun-v1' || !Array.isArray(SS.rank)) return null;
  const mn = Number.isInteger(SS.minN) && SS.minN > 0 ? SS.minN : Number.isInteger(SS.win3?.minN) && SS.win3.minN > 0 ? SS.win3.minN : 20;
  const ok = SS.rank.filter(r => /^g\d\d$/.test(r?.k ?? '') && Number.isInteger(r.n) && r.n >= mn && Number.isInteger(r.lose) && r.lose >= 0 && r.lose <= r.n && F(r.avg) && F(r.worst) && r.worst <= r.avg);
  if (!ok.length) return {none: true};
  const pos = new Map(ok.map((r, i) => [r.k, i])), R = new Map(ok.map(r => [r.k, r]));
  const def = (SS.win3?.rule === 'win3-v1' && Array.isArray(SS.win3.ks) ? SS.win3.ks : []).find(k => pos.has(k)) ?? ok[0].k;
  const cand = ok.filter(r => r.k !== def && (!F(r.exp) || r.lose <= r.exp)), lr = r => r.lose / r.n;
  let att = null; for (const r of cand) if (r.avg > 0 && (!att || r.avg > att.avg || (r.avg === att.avg && lr(r) < lr(att)))) att = r;
  const rest = cand.filter(r => r !== att), L = [...rest].sort((a, b) => lr(a) - lr(b) || pos.get(a.k) - pos.get(b.k)), A = [...rest].sort((a, b) => b.avg - a.avg || pos.get(a.k) - pos.get(b.k));
  let mid = null, best = Infinity; for (const r of rest) { const s2 = L.indexOf(r) + A.indexOf(r); if (s2 < best) { best = s2; mid = r; } }
  return {none: false, ks: [def, mid?.k ?? null, att?.k ?? null], R}; };
const sun0 = T0?.sun?.rule === 'sun-v1' && Array.isArray(T0.sun.rank) && T0.sun.rank.length === 36 && new Set(T0.sun.rank.map(r => r?.k)).size === 36 && T0.sun.rank.every(r => K36A.includes(r.k) && Number.isInteger(r.n)) && ['fall', 'shake', 'rise', 'narrow', 'calm'].includes(T0.sun.land) && Number.isInteger(T0.sun.m?.n) && T0.sun.m.n > 0;
const FK = sun0 ? T0.sun.rank[0].k : 'g01';
const SN0 = !!T0?.s36n && typeof T0.s36n === 'object' && Object.values(T0.s36n).length === 36 && Object.values(T0.s36n).every(x => Number.isInteger(x) && x >= 0); // 쪽은 이 수가 있을 때만 꾀 칸 자료를 받음
const FC = SN0 ? (Array.isArray(G0?.lists?.[FK]) ? G0.lists[FK] : []).find(c => /^[0-9A-Z]{6}$/.test(c?.code ?? '') && typeof c.name === 'string') ?? null : null;
// 지운 쪽(주문 1115-2328) — 옛 고리로 오면 첫 쪽 · 주소 #/
const GONE = ['#/b', '#/m/fall', '#/n', '#/s', '#/f', '#/r', '#/r/m', '#/r/w', '#/r/d', '#/r/y', '#/r/k', '#/r/i', '#/r/c', '#/r/s', '#/r/n', '#/r/005930', '#/i/' + encodeURIComponent('반도체'), '#/c/005930/more', '#/c/005930/t', '#/c/005930/y/hot', '#/g', '#/g/hot']; // 주문 1130-1243 — #/m 은 명심 쪽(멈춤 탭 안 · 검사 56)이라 지운 쪽에서 뺌 · 옛 땅 지도 #/m/<땅> 은 그대로 지운 쪽
R.m.data = {fk: FK, fc: FC?.name ?? null, sun: sun0};

const browser = await chromium.launch(process.env.PW_EXE ? {executablePath: process.env.PW_EXE} : {});
/** 서버 막힘 지킴(주문 1213-1951 · net.mjs blockGuard) — 브라우저 칸마다 막힌 응답을 적음 · 화면 오류 줄 가운데 막힘으로 생긴 「Failed to load resource」 한 줄은 맡아 둠(BG.hold) → 끝에 다시 받아 봄 */
const BG = guard(browser, base); // 새 칸 · 새 쪽마다 지킴(주문 1213-2359 — 막힌 쪽 열기는 쉬고 다시 엶 · net.mjs guard)
const URL_OF = hash => `${base}/su/?v=${Date.now()}${hash}`;
const more = p => p.evaluate(() => { for (const d of document.querySelectorAll('#su main > details.su-more, #su main > details.sj-more')) d.open = true; }); // 손자병법 첫 쪽(주문 1115-1706)의 「자세히」도 // 신문 짜임 「자세히」 서랍을 엶 — 그 안 목록 · 단추를 누르는 길(주문 1023 [2] 3 · 4 — 기능은 서랍 안에 그대로)
/** 쪽 열기 — 받은 문서에 #su 가 없으면(진짜 사이트가 다른 쪽 · 오류 쪽을 줌) 그 모습을 R.m.reopen 에 남기고 3초 뒤 두 번까지 다시 엶
 *  (주문 0510 — 진짜 사이트 검사 3/11 · 4/11 에서 「왜?」 쪽 하나가 #su 없이 열려 검사 도구가 멈춤 · 미리 보기 검사는 같은 자료로 실패 0) */
const open = async (p, hash) => {
  for (let i = 0; i < 3; i++) {
    const res = await p.goto(URL_OF(hash), {waitUntil: 'networkidle'}).catch(e => ({err: String(e?.message ?? e).slice(0, 160)}));
    await p.waitForFunction(() => !document.querySelector('#su .su-boot'), null, {timeout: 20000}).catch(() => {});
    await p.waitForFunction(() => !document.querySelector('#su main > .su-hero[data-wait], #su main > .sj-s36[data-wait], #su main.sj-page[data-wait]'), null, {timeout: 15000}).catch(() => {}); // 손자병법 첫 쪽 꾀 칸 자리(주문 1115-1706)
    await p.waitForTimeout(250);
    if (await p.evaluate(() => !!document.getElementById('su')).catch(() => false)) return;
    (R.m.reopen ??= []).push({hash, try: i + 1, status: typeof res?.status === 'function' ? res.status() : null, err: res?.err ?? null, url: p.url().slice(0, 160), title: (await p.title().catch(() => '')).slice(0, 80),
      body: (await p.evaluate(() => (document.body?.innerText ?? '').slice(0, 160)).catch(() => ''))});
    await p.waitForTimeout(3000);
  }
};
const settle = async (p, name = null) => { await p.waitForFunction(() => !document.querySelector('#su .su-boot'), null, {timeout: 20000}).catch(() => {}); await p.waitForFunction(() => !document.querySelector('#su main > .su-hero[data-wait], #su main > .sj-s36[data-wait], #su main.sj-page[data-wait]'), null, {timeout: 15000}).catch(() => {}); /* 큰 그림 자리가 채워질 때까지(주문 1023 — 글 먼저 · 그림 뒤) */ if (name) await p.waitForFunction(n => (document.querySelector('#su h1')?.innerText ?? '').replace(/\s+/g, ' ').trim() === n, name, {timeout: 10000}).catch(() => {}); await p.waitForTimeout(300); }; // 누른 뒤 새 쪽이 그려질 때까지(큰 제목이 바뀜 · 10초 안)
/** 화면 재기 — 넘침 · 작은 글 · 작은 누름 · 고리 · 글 · 큰 제목 */
const measure = p => p.evaluate(() => {
  const v = document.getElementById('su'), out = {w: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, small: [], tiny: [], links: [], text: '', h1: '', screens: +(document.documentElement.scrollHeight / innerHeight).toFixed(2)};
  if (!v) return {...out, nosu: (location.href + ' · ' + document.title + ' · ' + (document.body?.innerText ?? '').slice(0, 120)).slice(0, 300)}; // #su 없는 쪽 — 멈추지 않고 실패로 적음(주문 0510)
  const vis = e => { const r = e.getBoundingClientRect(); if (!r.width || !r.height) return false; if (e.closest('details:not([open]) > :not(summary)')) return false; /* 닫힌 서랍 안은 안 보임(크롬은 닫힌 details 안에도 자리를 셈 — 신문 짜임 「자세히」) */ for (let x = e; x && x !== document.body; x = x.parentElement) { const s = getComputedStyle(x); if (s.display === 'none' || s.visibility === 'hidden') return false; } return true; };
  for (const a of v.querySelectorAll('a[href], button')) { if (!vis(a)) continue; const r = a.getBoundingClientRect(); out.links.push(a.getAttribute('href') ?? '(단추)'); if (r.width < 47.5 || r.height < 47.5) out.small.push(`${(a.innerText || '').trim().slice(0, 30)} ${Math.round(r.width)}×${Math.round(r.height)}`); }
  const w = document.createTreeWalker(v, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) { const t = n.textContent.trim(); if (!t || !n.parentElement || !vis(n.parentElement)) continue; const fs = parseFloat(getComputedStyle(n.parentElement).fontSize); if (fs < 16.95) out.tiny.push(`${t.slice(0, 24)} ${fs}px`); }
  const c = v.cloneNode(true); for (const e of c.querySelectorAll('[data-proper]')) e.remove(); out.text = c.innerText ?? c.textContent;
  out.h1 = (v.querySelector('h1')?.innerText ?? '').replace(/\s+/g, ' ').trim();
  return out;
});
const pageRules = (m, where) => {
  if (m.nosu) { check(false, where + ' 쪽이 열림(#su)', m.nosu); return; }
  check(m.w <= m.cw, where + ' 가로 넘침', `${m.w} > ${m.cw}`);
  check(!m.tiny.length, where + ' 글 17px 넘게', m.tiny.slice(0, 4).join(' / '));
  check(!m.small.length, where + ' 누르는 것 48 × 48', m.small.slice(0, 4).join(' / '));
  const bad = m.links.filter(h => h !== '(단추)' && !LINK_OK.test(h));
  check(!bad.length, where + ' 고리 다섯 꼴뿐(설명 · 바깥 · 선물 · 카톡 0)', bad.slice(0, 5).join(' '));
  check(m.text.includes(SAFE), where + ' 안전 문장', '');
  const hits = [...screenHits(m.text), ...ruinHits(m.text)].map(x => x.word ?? x);
  check(!hits.length, where + ' 쓰지 않을 말 0', JSON.stringify(hits).slice(0, 120));
};

for (const width of [390, 360, 320]) {
  const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
  await QUIET(ctx); // 판 값과 맞대는 검사(장 중에도 같은 답)
  const p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
  p.on('console', m => { if (m.type() === 'error' && !BG.hold(m)) errs.push(m.text().slice(0, 200)); });
  const W = '[' + width + '] ';
  // 처음 쪽
  await open(p, '#/');
  const m0 = await measure(p); pageRules(m0, W + '처음');
  if (width === 390) { R.m.home = {screens: m0.screens, links: m0.links.length}; const gone0 = await p.evaluate(() => document.querySelectorAll('#su main > section.sj-s36, #su main > section.sj-sun, #su main > section.sj-cover').length); check(m0.screens <= 2 && gone0 === 0, W + '처음 쪽 두 화면 안(주문 1129-1955 「처음 쪽은 휴대폰 두 화면」 — 서른여섯 꾀는 꾀 탭으로 옮김 · 옛 잣대: 16 화면 안 · 서른여섯 꾀 칸이 있으면 31 화면 안(주문 1115-1706 손자병법 첫 쪽 — 샘플 사 「줄 사이 넉넉히」 · 지금 일곱과 될 듯 일곱을 한 줄씩 위아래로 놓아 꾀 칸이 없을 때 이 컴퓨터 15.1 화면 · 옛 두 줄 그림 판 7.8 을 바꿈 · 꾀 칸이 있으면 이 컴퓨터 지어 낸 자료 23.6 화면) · (주문 1114-0802 「겹치는 그 종목을 별도로 … 또 폴더」 — 꾀 칸 맨 위에 겹친 곳 한 묶음(이 컴퓨터 35곳 · 28.09 화면 · 진짜 사이트와 차이 0.3 화면) · 곳 수가 날마다 달라 세 화면 남김 · 주문 1114-0004 「36 까지 … 종류별로 다 모아가지고 그 총 개수를 정리」 — 꾀마다 일곱 곳 252곳을 그림 아래에 더해 열 화면쯤 늘림 · 진짜 사이트 19.28 화면 · 주문 1114-0151 단추마다 「○일째」를 붙여 이 컴퓨터 21.58 · 진짜 사이트 22.44 화면 · 주문 1114-0325 「모든곳에 꺽기 그래프도 종목마다」 — 단추마다 한 달 꺾은선을 넣고 한 줄에 둘 · 두 줄 칸으로 바꿔 이 컴퓨터 25.86 화면 — 꾀마다 칸 줄이 넷으로 같아 이름 길이로 바뀌지 않음 · 진짜 사이트와 이 컴퓨터 차이 0.9 화면을 더해 두 화면 남김) (주문 1616 — 그림이 화면 대부분이라 그림만큼 길어짐 · 주문 1807·1833 「정보를 빼지 마라」 — 숫자마다 「그래서」 · 낱말 풀이 · 여섯 칸 지도 · 숨기지 않는 네 칸으로 한 화면 반 늘림 · 주문 1112-0253 쉬운 판 「칸 하나 읽는 법」 · 「될 듯은」 풀이로 0.3 화면 늘림 · 받은 자료와 글꼴에 따라 0.3 화면 오감)', String(m0.screens) + ' 화면 · 형세 · 꾀 칸 ' + gone0); }
  const ess = await p.evaluate(() => [1, 2, 3].map(i => document.querySelector(`#su [data-ess="${i}"]`)?.textContent ?? null));
  check(JSON.stringify(ess) === JSON.stringify(ESS), W + '처음 쪽 본질 세 줄 = essence.js', JSON.stringify(ess).slice(0, 200));
  if (width === 390) {
    // 지금 수르 고리 · 말 · 카톡 표 → /next/ 로 이어짐 · 수르 두 길 길과 다른 표는 그대로
    for (const [q, hh, want] of [['', '#/w/005930', /^\/next\/$/], ['', '#/why', /^\/next\/$/], ['?lang=en', '#/', /^\/(next|atlas)\/$/], ['?v=1', '#/', /^\/su\/$/], ['?fbclid=x', '#/', /^\/su\/$/]]) {
      await p.goto(`${base}/su/${q}${hh}`, {waitUntil: 'networkidle'}).catch(() => {}); await p.waitForTimeout(800);
      const u = new URL(p.url());
      check(want.test(u.pathname) && (want.source.includes('su') || u.hash === hh || hh === '#/'), W + '고리 이어짐 ' + (q + hh || '(빈)'), u.pathname + u.search + u.hash);
    }
  }
  { // 주문 1115-1843 · 1115-2328 — 처음 쪽 = 병법 서른여섯만 · 옛 21곳 · 불장 · 꽃이 될 · 돈이 몰리는 칸과 그 말 0
    const T21 = await J('/su/data/su21.json');
    // 주문 1115-1843(사장님 2026-11-15(마카오) 17:43 「… 기존애 돈모리는곳 불장 꽃은 다 삭제 하고 병법 36가지 만 표현 되개 해야 한다」 · 17:46 「응」)
    //   처음 쪽 = 손자병법 판(표지 → 형세 보고 → 꾀 차례) · 불장 · 꽃이 될 · 돈이 몰리는(지금 · 될 듯) · 조용한 힘 · 1 · 2 · 3등 · 이름이 오른 회사 · 칸 읽는 법 · 두 단추 · 겹친 곳 = 0 · 그 말도 0(꾀 이름 · 풀이 글 밖)
    const g0 = await p.evaluate(() => { const M = document.querySelector('#su main.sj-page'); if (!M) return null; const c = M.cloneNode(true); for (const e of c.querySelectorAll('section.sj-s36, [data-proper]')) e.remove(); /* 사장님 글(남의 글 표시 — 주식 격언 열 가지 「돈이 몰리는 업종에서만」 · 주문 1120-2116)은 지운 칸 말이 아님 */
      return {parts: M.querySelectorAll('a.sj-row, a.sj-up3a, section.sj-grp, section.sj-quiet, section.sj-count, section.sj-up3, section.sj-how, nav.sj-mode, .sj-ov').length, words: (c.textContent.match(/불장|꽃이 될|돈이 몰리|돈이 몰릴|조용한데 힘이|될 듯/g) ?? []), art: document.querySelectorAll('#su .sj-cover, #su img.sj-art, #su main.sj-page > section.sj-sun, #su main.sj-page > section.sj-s36').length}; }); // 주문 1129-1955 — 표지 · 형세 · 서른여섯 꾀는 첫 쪽에서 뺌(꾀 탭으로)
    check(!!g0 && g0.parts === 0 && g0.words.length === 0 && g0.art === 0, W + '처음 쪽 = 병법 서른여섯만 — 불장 · 꽃이 될 · 돈이 몰리는(지금 · 될 듯) · 조용한 힘 · 1 · 2 · 3등 칸 0 · 그 말 0(주문 1115-1843) · 표지 · 형세 · 서른여섯 꾀 칸 0(주문 1129-1955 — 꾀 탭으로 옮김)', JSON.stringify(g0));
    check(await p.evaluate(() => { const m = document.querySelector('#su main.sj-page[data-page="sonja"]'), k = m ? [...m.children] : []; return !!m && k.length === 10 && ['sj-jh', 'sj-jkk', 'sj-jst', 'sj-mkt', 'sj-mind', 'sj-jend', 'sj-jmore', 'sj-more', 'sj-jsafe', 'sj-end'].every((c, i) => !!k[i]?.classList.contains(c)) && !document.querySelector('#su main > .su-hero'); }), W + '처음 쪽 = 손자병법 판(주문 1130-1243 사장님 13:23 「어 맞아」 차례: 오늘 → 그림 카드(오늘의 꾀) → 사기 전에 멈춤 → 지금 시장 → 격언 → 끝 한 줄 · 옛 1129-1955 두 화면 판: 오늘 → 사기 전에 멈춤 → 지금 시장 → 격언 → 오늘의 꾀 → 끝 한 줄 → 오늘 더 보기 → 자세히 → 안전 한 줄 → 끝 줄 · 옛 차례: 주문 1115-1706 — 표지 → 형세 보고 · 옛 그림 칸 0 · 주문 1120-2116 — 격언 열 가지 족자 · 주문 1126-1249 — 오늘의 꾀 한 장 · 주문 1126-1544 — 직원 본보기 칸은 「오늘 더 보기」 안 · 주문 1128-0755 잡스 판 차례: 오늘 → 격언 → 오늘의 땅 → 오늘의 꾀 → 덜 잃은 꾀 셋 → 사기 전에 멈춤 → 안전 한 줄 → 오늘 더 보기 → 표지 → 형세)', '');
    R.m.t21 = {listed: T21?.counts?.listed ?? null, board: T21?.asOf?.board ?? null};
  }
  // 주문 1115-2328(사장님 22:28 「어고쳐」) — 사이트 모든 쪽 = 병법 서른여섯만: 지운 쪽은 옛 고리로 와도 첫 쪽(주소도 #/) · 옛 회사 고리 #/k/<번호> 는 그 회사 쪽
  if (width === 390) {
    const bad = [];
    for (const hh of GONE) {
      await open(p, hh); await p.waitForTimeout(150);
      const g = await p.evaluate(() => ({hash: location.hash, page: document.querySelector('#su main')?.getAttribute('data-page') ?? '', h1: (document.querySelector('#su h1')?.innerText ?? '').replace(/\s+/g, ' ').trim(),
        old: document.querySelectorAll('#su .su-hero, #su .su-fcard, #su [data-feat], #su [data-road], #su .su-drawer').length, text: (() => { const v = document.getElementById('su'); let t = v?.innerText ?? ''; for (const e of v ? v.querySelectorAll('[data-proper]') : []) { const x = e.innerText; if (x) t = t.split(x).join(' '); } return t; })()})); // 사장님 글(남의 글 표시)은 뺌(주문 1120-2116)
      if (!(g.hash === '#/' && g.page === 'sonja' && g.h1 === m0.h1 && g.old === 0 && !/불장|꽃이 될|돈이 몰|조용한데 힘이/.test(g.text))) bad.push(hh + ' → ' + g.hash + ' ' + g.page + ' ' + g.h1.slice(0, 12));
    }
    check(!bad.length, W + '⑨ 지운 쪽 ' + GONE.length + '곳(옛 처음 · 땅 지도 · 될 듯 21곳 · 조용한 힘 · 친구에게 · 기록 · 달마다 · 못 된 까닭 · 날마다 · 해마다 · 한국 시장 · 투자자 · 달력 · 업종 · 회사 자세히 · 1 · 2 · 3등 · 「왜?」 · 옛 기능) — 옛 고리로 오면 첫 쪽 · 주소 #/ · 옛 칸 · 그 말 0(주문 1115-2328)', bad.slice(0, 4).join(' / '));
    if (FC) { await open(p, '#/k/' + FC.code); const g = await p.evaluate(() => ({hash: location.hash, page: document.querySelector('#su main')?.getAttribute('data-page') ?? ''}));
      check(g.hash === '#/c/' + FC.code && g.page === 'co', W + '⑨ 옛 회사 고리 #/k/<번호> → 그 회사 쪽(주문 1115-2328)', JSON.stringify(g)); }
  }
  { // 주문 1115-2328 — 새 쪽마다 쪽 규칙(넘침 0 · 글 17px · 누름 48 · 고리 꼴 · 안전 문장 · 쓰지 않을 말 0)
    for (const hh of ['#/k', '#/k/' + FK, ...(FC ? ['#/c/' + FC.code] : []), '#/r/t']) { await open(p, hh); pageRules(await measure(p), W + '손자병법 판 ' + hh); }
  }
  if (width === 390) { // 「왜 사?」 답하기(주문 1506) — 열한 질문을 하나씩 답하면 결과 판정 · 매매일지에 같은 열쇠 · 같은 꼴로 한 줄 · 질문 쪽과 결과 쪽도 쪽 규칙 그대로
    // 주문 1114-1306 ④ · ① — 판정은 이 검사가 누른 답(모양 ● 0 · ▲ 1 · ■ 2 · 답 글)으로 따로 셈 · 「떨어지면? → 안 정함」은 바로 쉬어 + 큰 값 밑 「그래서」 줄에 안내 한 줄 · 판정 이름 셋에 「좋아」 없음
    //   · 옛 기록(판정 글 「좋아, 정해 둔 대로만」 둘 — 한 달 지나 「했어」 · 아직 안 물음)도 매매일지에 새 이름 · 한 달 뒤 값 셋 = 「100원이 ○원」(이 검사가 자료에서 따로 셈) · 판정 칸 차례 쉬어 → 반만 → 준비됨 · 칸마다 센 수
    // 주문 1115-2328 — 「왜 사?」를 여는 회사 = 길의 셋째 화면 회사(첫 꾀가 고른 첫 곳 · 옛 꽃 · 돈 줄은 지움)
    const qc = FC?.code ?? null, qn = FC?.name ?? null, KEYW = 'atlas:godori-why';
    const WV = ['준비됐어, 정해 둔 대로만', '반만 준비됐어', '오늘은 쉬어 가자'], WV_OLD = '좋아, 정해 둔 대로만', SELL_SAY = '팔 곳을 정하기 전에는 사지 않아요.', NEEDT = '확인 필요';
    const WREST = [[3, '거의 다·빌린 돈'], [6, '안 정함'], [8, '곧']]; // 쉬어 가는 답(질문 자리 · 답 글 — 4번 · 7번 · 9번)
    const wantV = got => { const pt = got.map(a => ({'●': 0, '▲': 1, '■': 2})[a.shape] ?? NaN), sc = pt.reduce((a, b) => a + b, 0), reds = pt.filter(x => x === 2).length, stop = WREST.some(([q, t]) => got[q]?.label === t);
      return {v: stop || sc >= 12 || reds >= 4 ? WV[2] : sc >= 6 ? WV[1] : WV[0], stop, sell: got[6]?.label === '안 정함', sc, reds}; };
    // 옛 기록 — 장 스무 번이 지난 날 · 옛 판정 이름 · 하나는 「했어」 답함(한 달 뒤 값 셋을 이 검사가 자료에서 따로 셈 — 이 회사 · 코스피 · 모든 회사 가운데 값) · 하나는 아직 안 물음(맨 위 「한 달 전 약속」)
    const DD = (await J('/atlas/data/days.json').catch(() => null))?.dates ?? [], HOMEJ = await J('/atlas/data/home.json').catch(() => null), MEDJ = await J('/next/data/median20.json').catch(() => null);
    const COJ = qc ? await J('/atlas/data/co/' + qc + '.json').catch(() => null) : null, KX = HOMEJ?.idx?.KOSPI;
    const KM = new Map((Array.isArray(KX?.rows) ? KX.rows : []).filter(x => Array.isArray(x)).map(x => [x[0], x[1]])); if (typeof KX?.date === 'string' && KX.close > 0 && !KM.has(KX.date)) KM.set(KX.date, KX.close);
    const medOf = (a, b) => { const r = (Array.isArray(MEDJ?.rows) ? MEDJ.rows : []).find(x => Array.isArray(x) && x[0] === a && x[1] === b); return r && Number.isFinite(r[2]) ? r[2] : null; };
    let ks = -1; for (let k = DD.length - 21; k >= Math.max(0, DD.length - 120); k--) if (KM.has(DD[k]) && KM.has(DD[k + 20]) && medOf(DD[k], DD[k + 20]) != null) { ks = k; break; }
    if (ks < 0 && DD.length > 20) ks = DD.length - 21;
    const grow = (a, b) => (a > 0 && b > 0 ? (b / a - 1) * 100 : null), ccl = Array.isArray(COJ?.close) ? COJ.close : null, ck0 = Number.isInteger(COJ?.k0) ? COJ.k0 : 0, lv = v => (v == null ? NEEDT : won100Of(v));
    const oldOf = (days, o = {}) => ({at: new Date(Date.now() - days * 864e5).toISOString(), asOf: DD[ks], code: qc, name: qn, price: ccl?.[ks - ck0] ?? null, day: DD[ks], answers: new Array(11).fill(0), score: 2, reds: 1, verdict: WV_OLD,
      groups: {이유: 2, 돈: 0, 때: 0, 마음: 0}, bigDay: null, why: null, promise: null, picks: [], ...o});
    const seeds = ks < 0 ? [] : [oldOf(45, {kept: {a: 'yes', at: new Date(Date.now() - 5 * 864e5).toISOString()}}), oldOf(44)];
    const seedLv = ks < 0 ? null : [...(qc ? [lv(grow(ccl?.[ks - ck0], ccl?.[ks + 20 - ck0]))] : []), lv(grow(KM.get(DD[ks]), KM.get(DD[ks + 20]))), lv(medOf(DD[ks], DD[ks + 20]))];
    check(seeds.length === 2, W + '「왜 사?」 옛 기록 시험 날(장 날 줄 · 스무 번 뒤)', String(DD.length));
    let firstQ = true;
    const whyRun = async (pick, tag) => {
      await open(p, qc ? '#/q/' + qc : '#/q');
      if (firstQ) { firstQ = false; pageRules(await measure(p), W + '「왜 사?」 질문'); await p.evaluate(([k, r]) => { try { localStorage.setItem(k, JSON.stringify(r)); } catch { /* 기억 못 하는 기계 */ } }, [KEYW, seeds]); }
      const got = []; let flow = true;
      for (let i = 0; i < 11 && flow; i++) {
        const b = (await p.$$('#su .su-a'))[pick(i)]; if (!b) { flow = false; break; }
        got.push(await b.evaluate(e => ({shape: (e.querySelector('.su-shape')?.textContent ?? '').trim(), label: (e.querySelector('span')?.textContent ?? '').trim()})));
        await b.click(); await p.waitForTimeout(220); // 답 = 다음(주문 1120-0001 · 참모 d09 「한 돌 한 판」 — 누름 22번 → 11번) · 옛 「다음 질문」 단추가 있으면 그것도 누름
        const nx = await p.$('#su .su-qnext'); if (nx) { await nx.click(); await p.waitForTimeout(150); }
        if (i < 10) { const at = await p.evaluate(() => { const a = [...document.querySelectorAll('#su .su-a')].at(-1)?.getBoundingClientRect(), t = document.querySelector('#su .sj-tabs')?.getBoundingClientRect(); return {n: (document.querySelector('#su .sj-step')?.getAttribute('aria-label') ?? '') && (document.querySelector('#su .su-big .su-bv b')?.textContent ?? ''), low: a ? Math.round(a.bottom + scrollY) : null, tabs: t ? Math.round(t.top) : null, prev: !!document.querySelector('#su .su-reply.su-prev')}; });
          if (i === 0) check(at.low != null && at.tabs != null && at.low <= at.tabs && at.prev, W + '「왜 사?」 답 = 다음 · 둘째 질문 답 셋이 첫 화면 안(아래 탭 위) · 앞 답 한마디가 맨 위(주문 1120-0001 · d09)', JSON.stringify(at)); }
      }
      check(flow && got.length === 11, W + '「왜 사?」 열한 질문을 끝까지 답함 — ' + tag, String(got.length));
      await p.waitForTimeout(400);
      const res = await p.evaluate(k => ({h1: (document.querySelector('#su h1')?.innerText ?? '').trim(), mean: (document.querySelector('#su main > .su-two .su-mean span')?.textContent ?? '').trim(), all: document.getElementById('su')?.textContent ?? '',
        rec: (() => { try { return JSON.parse(localStorage.getItem(k) || '[]')[0] ?? null; } catch { return null; } })()}), KEYW);
      const want = wantV(got);
      check(res.h1 === want.v, W + '「왜 사?」 결과 판정 = 누른 답으로 따로 센 판정 — ' + tag, `${res.h1} / ${want.v} · 점수 ${want.sc} · 빨간 답 ${want.reds}`);
      check(WV.includes(res.h1) && !res.all.includes(WV_OLD) && !res.h1.startsWith('좋아'), W + '「왜 사?」 판정 이름 셋(준비됐어 · 반만 · 쉬어) · 「좋아, 정해 둔 대로만」 0(사도 된다는 말로 읽히지 않게 · 주문 1114-1306 ④) — ' + tag, res.h1);
      check(want.sell ? res.mean === SELL_SAY : !res.all.includes(SELL_SAY), W + '「왜 사?」 「떨어지면? → 안 정함」이면 큰 값 밑 「그래서」 줄 = 「' + SELL_SAY + '」 · 아니면 그 글 0 — ' + tag, res.mean);
      check(Array.isArray(res.rec?.answers) && res.rec.answers.length === 11 && res.rec.answers.every((k, i) => k === pick(i)) && res.rec.code === qc && res.rec.verdict === res.h1, W + '「왜 사?」 매매일지에 기록 한 줄(같은 열쇠 · 같은 꼴 · 누른 답 · 판정 글 = 화면) — ' + tag, JSON.stringify(res.rec ?? null).slice(0, 160));
      if (want.v === WV[0]) { // 준비됨 — 머리 말 끝 「사도 된다는 뜻이 아니에요.」가 첫 화면 안 · 몸 글(같은 뜻 풀이)은 그대로(주문 1202-1248 ③)
        const sd = await p.evaluate(() => { const s = document.querySelector('#su main section.sj-ph p.sj-do[data-say]'), r = s?.getBoundingClientRect(); return {t: (s?.textContent ?? '').trim(), bottom: r ? Math.round(r.bottom) : null, vh: innerHeight, body: [...document.querySelectorAll('#su main section.sj-body p.su-note')].some(e => (e.textContent ?? '').includes('이 결과는 사도 된다는 뜻이 아니에요.'))}; });
        check(sd.t.endsWith('그래서 정해 둔 대로만 해요. 사도 된다는 뜻이 아니에요.') && sd.bottom != null && sd.bottom <= sd.vh && sd.body, W + '「왜 사?」 준비됨 결과 — 머리 말 끝 「사도 된다는 뜻이 아니에요.」 첫 화면 안 · 몸 글 풀이 그대로 — ' + tag, JSON.stringify(sd).slice(0, 300));
      }
      pageRules(await measure(p), W + '「왜 사?」 결과 — ' + tag);
      return want;
    };
    const wA = await whyRun(() => 0, '답 첫째씩'), wB = await whyRun(i => (i === 6 ? 2 : 0), '떨어지면? 안 정함');
    check(wA.v === WV[0] && !wA.sell && wB.sell && wB.stop && wB.v === WV[2] && wB.sc < 6 && wB.reds < 4, W + '「왜 사?」 두 길 — 답 첫째씩은 준비됐어 · 7번만 「안 정함」으로 바꾸면 점수 · 빨간 답과 상관없이 바로 쉬어(주문 1114-1306 ④)', JSON.stringify([wA, wB]));
    // 매매일지(주문 1519 · #/j) — 방금 남긴 기록 둘과 옛 기록 둘이 새 판 매매일지에 보임 · 그림 넷 · 쪽 규칙
    await p.click('#su a[href="#/j"]').catch(() => {}); await settle(p, '내 매매일지');
    const jm = await measure(p);
    check(jm.h1 === '내 매매일지', W + '「왜 사?」 결과 → 매매일지', jm.h1);
    const jn = await p.evaluate(() => ({big: (document.querySelector('#su .su-big b')?.textContent ?? '').trim(), rows: document.querySelectorAll('#su .su-jr').length, figs: document.querySelectorAll('#su figure.su-fig').length,
      names: [...document.querySelectorAll('#su .su-jr .su-jrh .su-ma span')].map(e => e.textContent), due: document.querySelector('#su .su-due .su-lead')?.textContent ?? null, all: document.getElementById('su')?.textContent ?? '',
      t3: [...document.querySelectorAll('#su svg.ik-tally text.g-ts')].map(e => e.textContent), t3n: [...document.querySelectorAll('#su svg.ik-tally text.g-tk')].map(e => e.textContent),
      lv: [...document.querySelectorAll('#su .su-jr .su-jrv')].map(e => ({t: e.textContent, b: [...e.querySelectorAll('b.su-lv')].map(x => x.textContent)}))}));
    check(+jn.big >= 1 && jn.rows >= 1 && jn.figs >= 3, W + '매매일지 — 멈춘 횟수 · 기록 줄 · 그림 셋 넘게', JSON.stringify({big: jn.big, rows: jn.rows, figs: jn.figs}));
    const recs = await p.evaluate(k => { try { const x = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(x) ? x : []; } catch { return []; } }, KEYW);
    const full = recs.filter(r => r && typeof r === 'object' && Array.isArray(r.answers) && r.answers.length === 11), vOf = v => (v === WV_OLD ? WV[0] : v);
    check(JSON.stringify(jn.names) === JSON.stringify(full.slice(0, 30).map(r => vOf(r.verdict))) && !jn.all.includes(WV_OLD) && full.filter(r => r.verdict === WV_OLD).length === seeds.length, W + '매매일지 판정 글 = 기록(옛 「좋아, 정해 둔 대로만」도 새 이름으로 보임 · 옛 이름 0 · 기록은 그대로 · 주문 1114-1306 ④)', JSON.stringify(jn.names));
    if (seeds.length) check(jn.due?.includes(' · ' + WV[0]) && !jn.due.includes(WV_OLD), W + '매매일지 맨 위 「한 달 전 약속」 — 옛 기록 판정도 새 이름', jn.due);
    const vc = [WV[2], WV[1], WV[0]].map(v => full.filter(r => vOf(r.verdict) === v).length + '번');
    check(JSON.stringify(jn.t3) === JSON.stringify(['쉬어', '반만', '준비됨']) && JSON.stringify(jn.t3n) === JSON.stringify(vc), W + '매매일지 판정 칸 차례 쉬어 → 반만 → 준비됨 · 칸마다 센 수 = 기록', JSON.stringify([jn.t3, jn.t3n, vc]));
    if (seedLv) check(jn.lv.length === 1 && JSON.stringify(jn.lv[0].b) === JSON.stringify(seedLv) && !jn.lv[0].t.includes('%'), W + '매매일지 한 달 뒤 값 = 「100원이 ○원」(이 회사 · 코스피 · 모든 회사 가운데 값 — 자료에서 따로 셈 · 「%」 0 · 주문 1114-1306 ①)', JSON.stringify([jn.lv, seedLv]).slice(0, 300));
    pageRules(jm, W + '매매일지');
    await p.evaluate(([k, ats]) => { try { const x = JSON.parse(localStorage.getItem(k) || '[]'); localStorage.setItem(k, JSON.stringify(x.filter(r => !ats.includes(r?.at)))); } catch { /* 그대로 */ } }, [KEYW, seeds.map(r => r.at)]); // 옛 기록 시험 줄은 뒤 검사(⑨) 앞에 뺌
  }
  if (width === 390) { // ⑨ 주문 1115-2328 — 길 다섯 화면(오늘 → 꾀 → 회사 → 「왜 사?」 → 내 매매일지) · 다음 단추 네 번에 끝 · 탭 다섯 · 쪽 차례 · 끝 줄
    /** 손자병법 판(첫 쪽 · 꾀 · 회사 — 주문 1115-1706 샘플 사 「화제와 도장」) — 차례 · 걸음 · 탭 · 끝 줄 · 서랍 · 도장 · 빨강 0 · 옛 꾸밈 0 */
    const shapeSj = () => p.evaluate(() => {
      const main = document.querySelector('#su main.sj-page'); if (!main) return null;
      const page = main.getAttribute('data-page') ?? '';
      const kids = [...main.children].map(e => e.className.split(' ').find(c => /^sj-(jh|jl|jkk|j3|jst|jnot|jsafe|jmore|jend|mkt|greet|hero|coday|todo|cover|sun|s36|mind|count|up3|how|grp|quiet|mode|more|end|ph|kway|krec|kco|kst|kpn|cok|coval|colink|costop|cofind|cowk|cofn|cowr|copa|coled|two|act|body|figs|whymore)$/.test(c)) ?? e.className); // 회사 쪽 여섯 칸(주문 1130-1243 · 찾기 · 하는 일 · 번 돈 · 조심할 것 · 지나온 길 — 한눈에 칸은 sj-ph)
      const want = page === 'sonja' ? ['sj-jh', 'sj-jkk', 'sj-jst', 'sj-mkt', 'sj-mind', 'sj-jend', 'sj-jmore', 'sj-more', 'sj-jsafe', 'sj-end'] /* 주문 1130-1243 — 그림 카드(오늘의 꾀)가 오늘 바로 아래 맨 위 · 사기 전에 멈춤은 그 바로 아래(첫 화면 안) · 옛 1129-1955 — 사기 전에 멈춤이 첫 화면 맨 위(오늘 바로 아래) · 표지 · 형세 · 서른여섯 꾀는 꾀 탭으로 · 격언 열 가지는 멈춤 · 지금 시장 아래(주문 1120-2116 족자 그대로) */ : page === 'kkoe' ? ['sj-ph', 'sj-kway', 'sj-krec', 'sj-kco', 'sj-kst', 'sj-kpn', 'sj-end'] : page === 'co' ? ['sj-cofind', 'sj-ph', 'sj-cowk', 'sj-cofn', 'sj-cowr', 'sj-copa', 'sj-coled', 'sj-cok', 'sj-costop', 'sj-colink', 'sj-end'] /* sj-coled = 가짜 돈으로 사고판 날(주문 1201-1450 · 여섯 칸 바로 아래 · 고른 꾀 위) */ /* 주문 1130-1243 — 찾기 → 한눈에 → 하는 일 → 번 돈 세 해 → 조심할 것 셋 → 지나온 길과 요즘 소식 → 고른 꾀 → 사기 전에 멈춤 → 더 알아보기 → 끝 줄(C05) */ : page === 'why' || page === 'journal' ? ['sj-ph', 'sj-two', 'sj-act', 'sj-body', 'sj-figs', 'sj-whymore', 'sj-end'] : [];
      const must = page === 'sonja' ? ['sj-jh', 'sj-jkk', 'sj-jst', 'sj-mkt', 'sj-mind', 'sj-jend', 'sj-jmore', 'sj-more', 'sj-jsafe', 'sj-end'] : page === 'kkoe' ? ['sj-ph', 'sj-kway', 'sj-krec', 'sj-kco', 'sj-kpn', 'sj-end'] : page === 'why' ? ['sj-ph', 'sj-two', 'sj-act', 'sj-end'] : page === 'journal' ? ['sj-ph', 'sj-two', 'sj-end'] : ['sj-cofind', 'sj-ph', 'sj-cowk', 'sj-cofn', 'sj-cowr', 'sj-copa', 'sj-cok', 'sj-costop', 'sj-colink', 'sj-end'];
      const order = kids.every(k => want.includes(k)) && kids.map(k => want.indexOf(k)).every((v, i, a) => !i || v > a[i - 1]) && must.every(k => kids.includes(k));
      const last = main.lastElementChild, more = main.querySelector(':scope > details.sj-more');
      const step = document.querySelector('#su .sj-step'), art = document.querySelector('#su .sj-cover, #su img.sj-art'); // 주문 1129-1955 — 표지는 첫 쪽에서 뺌 · 걸음 표시는 「오늘」 칸 안으로
      // 한눈 판별(주문 1115-1843) — 꾀 회사 단추마다 한 달 표(내림 · 오름 · 같음) = 그 단추의 한 달 방향 · 내리는 땅 도장(내림) = 짙은 남빛 찬 도장 + 흰 글
      const seals = [...main.querySelectorAll('a.sj-chip')].map(a => { const e = a.querySelector('i.sj-chipm'); return {m: /sj-chipm-(dn|up|eq)/.exec(e?.className ?? '')?.[1] ?? 'na', row: a.getAttribute('data-mon'), t: e?.textContent ?? ''}; });
      const sunSeal = (() => { const e = main.querySelector('section.sj-sun .sj-seal-big, section.sj-ph .sj-seal-big'); return e ? {dn: e.classList.contains('sj-seal-dn'), bg: getComputedStyle(e).backgroundColor, c: getComputedStyle(e).color, t: e.textContent} : null; })();
      return {sonja: true, page, h1: (document.querySelector('#su h1')?.innerText ?? '').replace(/\s+/g, ' ').trim(), order, kids,
        step: step?.innerText.replace(/\s+/g, ' ').trim() ?? '', stepL: step?.getAttribute('aria-label') ?? '', next: document.querySelector('#su .sj-next')?.getAttribute('href') ?? null, nextK: document.querySelector('#su .sj-next .sj-nk')?.textContent ?? '',
        prog: [...document.querySelectorAll('#su .sj-prog li')].map(li => li.className), progL: document.querySelector('#su .sj-prog')?.getAttribute('aria-label') ?? '',
        lastIsSrc: !!last?.classList?.contains('sj-end') && /출처/.test(last.innerText) && /조사 날짜/.test(last.innerText),
        foot: [...main.querySelectorAll(':scope > .sj-end .sj-links a')].map(a => [a.getAttribute('href'), a.querySelector('span')?.textContent ?? '']),
        tabs: [...document.querySelectorAll('#su .sj-tabs a')].map(a => ({t: a.innerText.trim(), cur: a.getAttribute('aria-current') === 'page'})), tabsL: document.querySelector('#su .sj-tabs')?.getAttribute('aria-label') ?? '',
        moreShut: !!more && !more.open, ess: more ? more.querySelectorAll('[data-ess]').length : 0,
        art: !art, stepIn: !!step?.closest('#su main.sj-page > section.sj-jh'), old: document.querySelectorAll('#su main > .su-hero, #su .su-orn, #su .su-top, #su .su-tabs, #su .su-dock').length,
        seals, sealsOk: seals.every(x => x.m === x.row && x.t === ({dn: '내림', up: '오름', eq: '같음', na: ''})[x.m]) && (!sunSeal || !sunSeal.dn || (sunSeal.bg === 'rgb(32, 50, 58)' && sunSeal.c === 'rgb(255, 255, 255)')), sunSeal,
        red: [...main.querySelectorAll('*')].filter(e => { if (page === 'co' && e.closest('main > :is(section.sj-cog, section.sj-copa) [data-m="up"]')) return false; /* 주문 1130-1243 — 회사 쪽 오른 숫자(어제보다 · 1주 · 1달 · 1년)만 빨강(D01 「빨강은 회사 쪽 오른 값에만」 · 내린 숫자는 파랑) */ const m = /rgba?\((\d+), (\d+), (\d+)/.exec(getComputedStyle(e).color); return m && +m[1] > 170 && +m[2] < 90 && +m[3] < 90; }).length,
        hard: Number(main.dataset.hard ?? NaN), hardWords: main.dataset.hardWords ?? ''};
    });
    const shape = () => p.evaluate(() => {
      const W = innerWidth, H = innerHeight, main = document.querySelector('#su main');
      const area = sel => { let a = 0; for (const e of document.querySelectorAll(sel)) { const q = e.getBoundingClientRect(); a += Math.max(0, Math.min(q.right, W) - Math.max(q.left, 0)) * Math.max(0, Math.min(q.bottom, H) - Math.max(q.top, 0)); } return a; };
      const dock = document.querySelector('#su .su-dock')?.getBoundingClientRect(), tabs = document.querySelector('#su .su-tabs')?.getBoundingClientRect();
      const top = document.querySelector('#su .su-top')?.getBoundingClientRect()?.bottom ?? 0, low = dock?.top ?? tabs?.top ?? H;
      const big = document.querySelector('#su .su-head .su-big')?.getBoundingClientRect(), heroE = document.querySelector('#su main > .su-hero'), hero = heroE?.getBoundingClientRect(), two = document.querySelector('#su main > .su-two')?.getBoundingClientRect();
      const moreE = document.querySelector('#su main > details.su-more'), more = moreE?.getBoundingClientRect(), midsIn = !document.querySelector('#su .su-mids') || !!document.querySelector('#su .su-mids')?.closest('details.su-more');
      // 주문 1023 [1] 1 — 그림 넓이: 큰 그림이 390 × 844 화면에서 실제로 보이는 넓이(머리 줄 아래 · 다음 단추와 탭 위로 자름)
      const vis = q => Math.max(0, Math.min(q.right, W) - Math.max(q.left, 0)) * Math.max(0, Math.min(q.bottom, low) - Math.max(q.top, top));
      const heroVis = hero ? vis(hero) : 0;
      // [1] 2 · 3 — 그림 밖 글: 보이는 글 줄마다 어느 칸인지(큰 값 · 설명 두 줄 · 서랍 이름 · 출처뿐이어야 함)
      const outside = []; { const tw = document.createTreeWalker(main ?? document.body, NodeFilter.SHOW_TEXT); let n; while ((n = tw.nextNode())) { const t = n.textContent.trim(); if (!t) continue; const e = n.parentElement; if (!e || e.closest('[data-g], svg, [aria-hidden="true"]') || e.closest('details:not([open]) > :not(summary)')) continue; const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue; const box = e.closest('.su-head, .su-two, summary.su-mores, .su-src, .su-act'); outside.push({box: box ? (box.classList.contains('su-head') ? 'head' : box.classList.contains('su-two') ? 'two' : box.classList.contains('su-src') ? 'src' : box.classList.contains('su-act') ? 'act' : 'more') : 'other', t: t.slice(0, 40)}); } } // act = 기능에 꼭 있는 누르는 곳(「왜 사?」 답 단추 · 한 달 전 약속 — [2] 3)
      const twoN = document.querySelectorAll('#su main > .su-two > p').length;
      // [1] 4 — 무하 요소(그림 안 data-mucha 이름 가짓수) · [1] 3 — 그림 안 이름표 수 · 움직이는 그림(돌고 있는 움직임 수)
      const mucha = heroE ? [...new Set([...heroE.querySelectorAll('[data-mucha]')].map(e => e.getAttribute('data-mucha')))] : [];
      const clean = !!heroE?.querySelector('svg[data-clean="jobs"]'); // 주문 1532 — 잡스 판 첫 페이지(su-apple)는 무하 꾸밈을 덜어냄
      const labels = heroE ? heroE.querySelectorAll('svg text').length : 0;
      const anim = heroE?.getAnimations ? heroE.getAnimations({subtree: true}).length : 0;
      const figs = [...document.querySelectorAll('#su main figure.su-fig')].filter(f => !f.closest('details'));
      const moving = anim > 0 ? 1 : 0; // 신문 짜임 — 보이는 그림은 큰 그림 하나(나머지 그림은 「자세히」 서랍 · 주문 1023 [2] 4)
      const six = document.querySelector('#su main > details.su-more > figure.su-six') ?? document.querySelector('#su main > figure.su-six'); // 큰 값의 여섯 칸 — 신문 짜임에서는 「자세히」 맨 앞
      const tiles = six ? [...six.querySelectorAll('li.su-st')].map(li => ({need: li.classList.contains('su-need'), v: li.querySelector('.su-sv')?.textContent ?? ''})) : [];
      const vals = [...document.querySelectorAll('#su .su-mid, #su .su-vr')], valsSix = vals.filter(v => v.querySelector('details.su-sixd li.su-st')).length;
      const last = main?.lastElementChild;
      // ⑩ 주문 1807 · 1833 — 숫자마다 「그래서」 · 전문가 서랍(눌러야 열림) · 어려운 낱말 셈 · 여섯 칸 지도 · 장식이 글을 가리지 않음
      const mv = [...document.querySelectorAll('#su main > .su-two, #su .su-mid, #su .su-vr')].filter(v => !v.matches('.su-two') || document.querySelector('#su .su-head .su-big')), mw = mv.filter(v => (v.querySelector('.su-mean span')?.textContent ?? '').trim().length > 0).length;
      const pro = document.querySelector('#su main details.su-pro');
      const tr = []; { const tw = document.createTreeWalker(main ?? document.body, NodeFilter.SHOW_TEXT); let n; while ((n = tw.nextNode())) { if (!n.textContent.trim() || n.parentElement?.closest('details:not([open]) > :not(summary), svg, [aria-hidden="true"]')) continue; const r = document.createRange(); r.selectNodeContents(n); for (const q of r.getClientRects()) if (q.bottom > 0 && q.top < H && q.width > 0) tr.push(q); } }
      let orn = 0; for (const o of document.querySelectorAll('#su .su-orn')) { const q = o.getBoundingClientRect(); if (q.bottom <= 0 || q.top >= H) continue; for (const t of tr) orn += Math.max(0, Math.min(q.right, t.right) - Math.max(q.left, t.left)) * Math.max(0, Math.min(q.bottom, t.bottom) - Math.max(q.top, t.top)); }
      const ornN = document.querySelectorAll('#su .su-orn').length;
      return {means: {vals: mv.length, with: mw}, pro: {has: !!pro, open: !!pro?.open, rows: pro?.querySelectorAll('li').length ?? 0}, hard: Number(main?.dataset.hard ?? NaN), hardWords: main?.dataset.hardWords ?? '', glossed: (main?.dataset.glossed ?? '').split(',').filter(Boolean).length,
        smap: !!document.querySelector('#su main figure.su-smap'), orn: Math.round(orn), ornN,
        h1: (document.querySelector('#su h1')?.innerText ?? '').trim(), step: document.querySelector('#su .su-step')?.innerText.replace(/\s+/g, ' ').trim() ?? '', stepL: document.querySelector('#su .su-step')?.getAttribute('aria-label') ?? '', next: document.querySelector('#su .su-next')?.getAttribute('href') ?? null,
        share: Math.round(100 * area('#su main [data-g]') / (W * H)), shareIn: Math.round(100 * area('#su main [data-g]') / Math.max(1, W * (low - top))),
        order: !!(big && hero && two && more && big.bottom <= hero.top + 1 && hero.bottom <= two.top + 1 && two.bottom <= more.top + 1 && midsIn && !moreE.open), lastIsSrc: !!last?.classList?.contains('su-src') && /출처/.test(last.innerText) && /조사 날짜/.test(last.innerText),
        heroShare: Math.round(1000 * heroVis / (W * H)) / 10, outside, twoN, mucha, clean, labels, anim,
        figs: figs.length, moving, tiles, vals: vals.length, valsSix, tabs: [...document.querySelectorAll('#su .su-tabs a')].map(a => ({t: a.innerText.trim(), cur: a.getAttribute('aria-current') === 'page'})), tabsL: document.querySelector('#su .su-tabs')?.getAttribute('aria-label') ?? '',
        foot: [...document.querySelectorAll('#su main > .su-src .su-srcl a')].map(a => [a.getAttribute('href'), a.querySelector('span')?.textContent ?? ''])};
    });
    const STEP5 = ['오늘', '꾀', '회사', '「왜 사?」', '내 매매일지']; // 다섯 화면 이름(화면 코드 STEP5 를 쓰지 않고 따로 적음 · 주문 1115-2328)
    const TAB5 = '오늘 꾀 사고팔 멈춤 기록 견줌 꾸준 웃음 빗대어', TAB5L = '탭 — 오늘 · 꾀 · 사고팔 · 멈춤 · 기록 · 견줌 · 꾸준 · 웃음 · 빗대어', // 탭 여덟 — 맨 끝 웃음(주문 1216-0036) // 탭 일곱 — 맨 끝 꾸준(주문 1209-0841) // 탭 여섯 — 견줌(주문 1208-1303)
      PAGE3 = ['sonja', 'kkoe', 'co', 'why', 'journal'], CUR3 = [0, 1, -1, 3, 4]; // 사고팔 탭(주문 1128-1501 · 16:09) — 탭 다섯 // 잡스 판(주문 1128-0755) — 탭 넷 · 옛 「회사」 탭은 머리 줄 「⋯」 찾기로 // 회사 쪽은 탭 밖(켜진 탭 0) · 탭 여섯(주문 1120-1220 — 「회사」 탭 = 여러 꾀가 고른 회사 · 셋째)
    const FOOTW = JSON.stringify([['/su/privacy.html', '개인정보 처리방침'], ['/next/?su=back#/help', '고객센터']]);
    await open(p, '#/');
    const seen = [], STEPS9 = FC ? [0, 1, 2, 3, 4] : [0, 1, 3, 4]; // 꾀가 고른 곳이 없는 날(꾀 칸 자료 없음)은 꾀 → 「왜 사?」로 바로(회사 화면을 건너뜀)
    for (const k of STEPS9) {
      await p.waitForTimeout(150);
      if (k <= 4) { // 손자병법 판 다섯 화면(오늘 · 꾀 · 회사 · 「왜 사?」 · 매매일지 — 주문 1116-0300 옛 틀 지움)
        const sj = await shapeSj();
        check(!!sj && sj.page === PAGE3[k], W + '⑨ ' + (k + 1) + '번째 화면 = 손자병법 판 ' + PAGE3[k] + '(main.sj-page · 주문 1115-1706 · 1115-2328)', JSON.stringify(sj?.page ?? null));
        if (!sj) break;
        seen.push(sj);
        check(sj.step.includes((k + 1) + ' / 5') && sj.stepL === (k + 1) + ' / 5 · ' + STEP5[k], W + '⑨ 걸음 표시 ' + (k + 1) + ' / 5 · 읽어 주기 「' + (k + 1) + ' / 5 · ' + STEP5[k] + '」 — ' + sj.h1, sj.step + ' · ' + sj.stepL);
        check(sj.prog.length === 5 && sj.prog.every((c, i) => c === (i === k ? 'sj-pcur' : i < k ? 'sj-pdone' : '')) && sj.progL === '다섯 화면 가운데 ' + (k + 1) + '번째', W + '⑨ 이야기 막대 점 다섯 · 지금 화면 ' + (k + 1) + ' — ' + sj.h1, JSON.stringify([sj.prog, sj.progL]));
        check(sj.order, W + '⑨ 쪽 차례 — ' + (k === 0 ? '오늘 → 사기 전에 멈춤 → 지금 시장 → 격언 → 오늘의 꾀 → 끝 한 줄 → 오늘 더 보기 → 자세히 → 안전 한 줄 → 끝 줄(주문 1129-1955)' : k === 1 ? '머리 → 고르는 법 → 같은 땅 기록 → 오늘 닮은 곳 → 정산 → 앞뒤 꾀 → 끝 줄' : '찾기 → 한눈에 → 하는 일 → 번 돈 세 해 → 조심할 것 셋 → 지나온 길과 요즘 소식 → 고른 꾀 → 사기 전에 멈춤 → 더 알아보기 → 끝 줄(주문 1130-1243)') + ' — ' + sj.h1, sj.kids.join(' '));
        check(sj.lastIsSrc && JSON.stringify(sj.foot) === FOOTW, W + '⑨ 맨 아래 출처 · 조사 날짜 · 꼭 있어야 할 길 둘 — ' + sj.h1, JSON.stringify(sj.foot));
        check(sj.tabs.length === 9 && sj.tabs.map(t => t.t).join(' ') === TAB5 && sj.tabs.filter(t => t.cur).length === (CUR3[k] < 0 ? 0 : 1) && (CUR3[k] < 0 || sj.tabs[CUR3[k]].cur) && sj.tabsL === TAB5L,
          W + '⑨ 탭 넷 오늘 · 꾀 · 멈춤 · 기록(잡스 판 · 주문 1128-0755 — 회사 찾기는 머리 줄 「⋯」 · 주문 1124-1942 치지 짜임 — 장부 · 정산 · 분석 · 일지는 기록 탭 안 갈래 · 옛 주문 1115-2328 · 1120-1220 · 1120-1705 · 1124-0432) · ' + (CUR3[k] < 0 ? '회사 쪽은 켜진 탭 0' : '「' + TAB5.split(' ')[CUR3[k]] + '」 켜짐') + ' — ' + sj.h1, JSON.stringify(sj.tabs) + ' ' + sj.tabsL);
        if (k === 0) { check(sj.moreShut && sj.ess === 3, W + '⑩ 「자세히」는 눌러야 열림 · 그 안 본질 세 줄 — ' + sj.h1, JSON.stringify({shut: sj.moreShut, ess: sj.ess})); check(sj.art && sj.stepIn, W + '⑪ 표지 그림 0 · 걸음 표시는 「오늘」 칸 안(주문 1129-1955 — 표지를 빼고 걸음 표시만 옮김)', JSON.stringify({noCover: sj.art, stepIn: sj.stepIn}));
          // ⑫ 오늘 시장 · 세 태세 칸 지움(주문 1126-1748 · 사장님 2026-11-26(서울) 17:48 「지금 첫번째 구역은 헷갈린다 삭제 하라」 — 옛 ⑫ 오늘 한 장 · ⑫-2 세 태세 · 꾀 쪽 표지는 ㉚ 이 따로 셈)
          const tcN = await p.evaluate(() => document.querySelectorAll('#su main.sj-page .sj-tc, #su main.sj-page .sj-tcst').length);
          check(tcN === 0, W + '⑫ 오늘 시장 · 세 태세 칸 지움(주문 1126-1748 「지금 첫번째 구역은 헷갈린다 삭제 하라」) — 첫 쪽에 그 칸 0(먼저 칠한 자리도 0)', String(tcN));
          // ⑫-3 대나무 숲 지움(주문 1120-2116 · 사장님 2026-11-21(마카오) 00:19 「이 사진에 대나무 지워주고」 — 1120-1422 대나무 숲) — 오늘 한 장 안팎 대나무 그림 0
          const bb = await p.evaluate(() => document.querySelectorAll('#su .sj-tcbam, #su svg.sj-bam').length);
          check(bb === 0, W + '⑫-3 대나무 숲 지움(주문 1120-2116 · 00:19 「이 사진에 대나무 지워주고」) — 오늘 한 장 대나무 그림 0', String(bb)); } // ⑫ · ⑫-2 · ⑫-3 은 첫 쪽(k 0)에서만 — 다른 쪽엔 오늘 한 장이 없음(미리 보기 2/11 의 실패 셋 = 꾀 · 「왜 사?」 · 일지 쪽에서 돌았던 것)
        check(sj.old === 0, W + '⑪ 옛 꾸밈(그림 칸 · 무하 장식 · 옛 머리 · 탭 · 막대) 0 — 주문 1115-1706 「기존에 있던것 단 한나도 디자임 사용하지말고」 — ' + sj.h1, String(sj.old));
        check(sj.sealsOk, W + '⑪ 한눈 판별 — 회사 단추의 한 달 표(내림 · 오름 · 같음) = 그 회사 한 달 방향 · 내림 도장 = 짙은 남빛 찬 도장 + 흰 글(샘플 사) — ' + sj.h1, sj.seals.length + ' · ' + JSON.stringify(sj.sunSeal));
        check(sj.red === 0, W + '⑪ 빨강 글 0(한국에서 빨강은 오름 — 내림을 빨강으로 읽지 않게 · 회사 쪽 오른 숫자는 빨강 · 주문 1130-1243) — ' + sj.h1, String(sj.red));
        check(Number.isFinite(sj.hard), W + '⑩ 어려운 낱말 셈 — ' + sj.h1, String(sj.hard) + ' ' + sj.hardWords);
        const nxW = k === 0 ? ['#/k/' + FK, '2 / 5'] : k === 1 ? (FC ? ['#/c/' + FC.code, '3 / 5'] : ['#/q', '4 / 5']) : k === 2 ? [FC ? '#/q/' + FC.code : '#/q', '4 / 5'] : k === 3 ? ['#/j', '5 / 5'] : ['#/', '1 / 5'];
        check(sj.next === nxW[0] && sj.nextK === nxW[1], W + '⑨ 다음 단추 = ' + nxW[1] + ' ' + nxW[0] + ' — ' + sj.h1, JSON.stringify([sj.next, sj.nextK]));
        pageRules(await measure(p), W + '⑨ ' + (k + 1) + '번째 화면 ' + sj.h1);
        if (k === 4) continue; // 끝 화면(매매일지) — 다음 단추는 처음으로
        const a = await p.$('#su .sj-next'); if (!a) { check(false, W + '⑨ 다음 단추 — ' + sj.h1, ''); break; } await a.click(); await settle(p); await p.waitForTimeout(400);
        continue;
      }
      const m = await shape(); seen.push(m); // 「왜 사?」 · 매매일지 = 옛 틀 그대로(신문 짜임 잣대)
      check(m.step.includes((k + 1) + ' / 5'), W + '⑨ 걸음 표시 ' + (k + 1) + ' / 5 — ' + m.h1, m.step);
      check(m.stepL === (k + 1) + ' / 5 · ' + STEP5[k], W + '⑨ 걸음 이름(읽어 주기) ' + (k + 1) + ' / 5 · ' + STEP5[k], m.stepL);
      check(m.order, W + '⑨ 신문 짜임 — 큰 값 한 줄 → 큰 그림 → 설명 두 줄 → 「자세히」(닫힘 · 중간 값은 그 안) → 출처 — ' + m.h1, '');
      check(m.heroShare >= 70, W + '⑪ 움직이는 그림이 화면의 70% 넘게(390 × 844 · 머리 줄 아래 · 다음 단추 위로 자름) — ' + m.h1, m.heroShare + '%');
      check(m.outside.every(o => o.box !== 'other') && m.twoN <= 2, W + '⑪ 그림 밖 글은 큰 값 · 설명 두 줄 · 출처뿐 — ' + m.h1, JSON.stringify(m.outside.filter(o => o.box === 'other')).slice(0, 200) + ' · 설명 ' + m.twoN + '줄');
      check(m.labels >= 3, W + '⑪ 이름과 숫자는 그림 안 이름표 — ' + m.h1, '이름표 ' + m.labels);
      check(m.mucha.length >= 5 || m.clean, W + '⑪ 무하 요소 다섯 가지 넘게(잡스 판은 덜어냄 — 주문 1532) — ' + m.h1, m.mucha.join(' '));
      check(m.lastIsSrc, W + '⑨ 맨 아래 출처와 조사 날짜 — ' + m.h1, '');
      check(JSON.stringify(m.foot) === FOOTW, W + '⑨ 맨 아래 꼭 있어야 할 길 둘(개인정보 처리방침 · 고객센터) — ' + m.h1, JSON.stringify(m.foot));
      check(m.moving >= 1, W + '⑨ 큰 그림이 움직임 — ' + m.h1, '움직임 ' + m.anim);
      check(m.tiles.length === 6 && m.tiles.every(t => (t.need ? /확인 필요$/.test(t.v) : t.v && !t.v.includes('확인 필요'))), W + '⑨ 큰 값의 여섯 칸(빈 칸 = 「확인 필요」) — ' + m.h1, JSON.stringify(m.tiles).slice(0, 160));
      check(m.vals === m.valsSix, W + '⑨ 중간 값 · 자세한 값마다 여섯 칸 — ' + m.h1, m.valsSix + ' / ' + m.vals);
      const curW = k === 3 ? 3 : 4; // 탭 다섯(사고팔 · 주문 1128-1501) // 잡스 판 탭 넷(주문 1128-0755) // 「왜 사?」 = 멈춤 · 매매일지 = 일지(탭 여섯 — 주문 1120-1220)
      check(m.tabs.length === 9 && m.tabs.map(t => t.t).join(' ') === TAB5 && m.tabs.filter(t => t.cur).length === 1 && m.tabs[curW].cur && m.tabsL === TAB5L, W + '⑨ 탭 넷(옛 틀도 같은 넷 · 잡스 판 주문 1128-0755) · 「' + TAB5.split(' ')[curW] + '」 켜짐 — ' + m.h1, JSON.stringify(m.tabs) + ' ' + m.tabsL);
      check(m.means.vals >= 1 && m.means.vals === m.means.with, W + '⑩ 숫자마다 「그래서」 한 줄 — ' + m.h1, m.means.with + ' / ' + m.means.vals);
      check(m.pro.has && !m.pro.open && m.pro.rows >= 3, W + '⑩ 전문가용 자세히 — 눌러야 열림 — ' + m.h1, JSON.stringify(m.pro));
      check(Number.isFinite(m.hard), W + '⑩ 어려운 낱말 셈 — ' + m.h1, String(m.hard) + ' ' + m.hardWords);
      check(m.smap, W + '⑩ 여섯 칸 지도 — ' + m.h1, '');
      check(m.orn === 0, W + '⑩ 장식이 글을 가리지 않음(겹친 넓이 0) — ' + m.h1, m.orn + ' · 장식 ' + m.ornN);
      check(k === 3 ? m.next === '#/j' : m.next === '#/', W + '⑨ 다음 단추 — ' + (k === 3 ? '내 매매일지' : '끝 화면은 처음으로(#/ · 옛 「친구에게」는 지움)') + ' — ' + m.h1, String(m.next));
      pageRules(await measure(p), W + '⑨ ' + (k + 1) + '번째 화면 ' + m.h1);
      if (k < 4) { const a = await p.$('#su .su-next'); if (!a) { check(false, W + '⑨ 다음 단추 — ' + m.h1, ''); break; } await a.click(); await settle(p); await p.waitForTimeout(300); }
    }
    check(seen.length === STEPS9.length && new Set(seen.map(m => m.h1)).size === STEPS9.length && seen[seen.length - 1]?.h1 === '내 매매일지', W + '⑨ 다음 단추로 끝까지(다섯 화면 · 끝 = 내 매매일지 — 주문 1115-2328 오늘 → 꾀 → 회사 → 왜 사? → 매매일지 · 꾀가 고른 곳이 없으면 회사를 건너뜀)', seen.map(m => m.h1).join(' → '));
    R.m.path = seen.map(m => (m.sonja ? {h1: m.h1, page: m.page, kids: m.kids, seals: m.seals.length, hard: m.hard, hardWords: m.hardWords} : {h1: m.h1, heroShare: m.heroShare, share: m.share, outside: m.outside.length, two: m.twoN, labels: m.labels, mucha: m.mucha, anim: m.anim, need: m.tiles.filter(t => t.need).length, means: m.means, pro: m.pro.rows, hard: m.hard, glossed: m.glossed, orn: m.orn, ornN: m.ornN}));
    R.m.hard = seen.reduce((a, m) => a + (Number.isFinite(m.hard) ? m.hard : 0), 0); R.m.hardWords = [...new Set(seen.flatMap(m => m.hardWords.split(',').filter(Boolean)))];
  }
  check(!errs.length, W + '화면 오류 0', errs.slice(0, 3).join(' | '));
  // 없는 회사 — 「찾지 못했어요」 한 줄과 처음으로(빈 화면 아님 · 없는 회사 자료 404 는 일부러 — 오류 셈 뒤)
  await open(p, '#/c/ZZZZZZ'); check((await p.evaluate(() => document.body.innerText)).includes('찾지 못했어요'), W + '없는 회사', '');
  await ctx.close();
}
{ // 느린 4G · CPU 4배 느리게(흰 첫 화면 검사 check_white ③ 과 같은 셈) — 첫 화면이 된 수르 두 길 처음 쪽 가장 큰 그림 2.5초 안
  const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR'});
  const p = await ctx.newPage(), cdp = await ctx.newCDPSession(p);
  await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', {offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8}); await cdp.send('Emulation.setCPUThrottlingRate', {rate: 4});
  await p.addInitScript(() => { window.__v = {lcp: 0, cls: 0, pic: 0}; new PerformanceObserver(l => { for (const e of l.getEntries()) window.__v.lcp = e.startTime; }).observe({type: 'largest-contentful-paint', buffered: true}); new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__v.cls += e.value; }).observe({type: 'layout-shift', buffered: true});
    /* 무하 큰 그림(svg)이 칠해진 때 — 가장 큰 칠함(LCP)은 글 문단을 잴 때가 많아 그림을 따로 잼(주문 1023 [1] 6 「첫 그림이 느린 휴대폰에서 2.5초 안」) */
    const seen = () => { const hd = document.querySelector('#su main.sj-page section.sj-jh h1.sj-jht'); // 주문 1129-1955 — 표지 그림을 첫 쪽에서 뺌 · 첫 화면 = 미리 칠한 「오늘」 큰 제목(index.html 이 먼저 칠함 · 옛 잣대: 표지 붓 글씨 그림이 칠해진 때 · 주문 1115-1706)
      if (hd) { requestAnimationFrame(() => requestAnimationFrame(() => { if (!window.__v.pic) window.__v.pic = performance.now(); })); return true; }
      const f = document.querySelector('#su main > .su-hero'); const g = f && !f.hasAttribute('data-wait') && f.querySelector('svg'); if (!g) return false; requestAnimationFrame(() => requestAnimationFrame(() => { if (!window.__v.pic) window.__v.pic = performance.now(); })); return true; };
    new MutationObserver((_, o) => { if (seen()) o.disconnect(); }).observe(document, {subtree: true, childList: true, attributes: true, attributeFilter: ['data-wait']}); });
  await p.goto(`${base}/su/?v=${Date.now()}#/`, {waitUntil: 'networkidle', timeout: 60000}).catch(() => {}); await p.waitForTimeout(800);
  const v = await p.evaluate(() => window.__v); R.m.speed = {lcp: Math.round(v.lcp), cls: +v.cls.toFixed(3), pic: Math.round(v.pic)};
  check(v.lcp > 0 && v.lcp <= 2500, '느린 4G 가장 큰 그림 2.5초 안', `${Math.round(v.lcp)}ms`);
  console.log(`느린 4G 첫 화면 — 가장 큰 칠함 ${R.m.speed.lcp}ms · 무하 큰 그림 ${R.m.speed.pic}ms`);
  if (/^https:/.test(base)) check(v.pic > 0 && v.pic <= 2500, '느린 4G 무하 큰 그림 2.5초 안(진짜 사이트 · 넷리파이가 줄여 보냄 · 시험 서버는 안 줄여 재기만)', `${Math.round(v.pic)}ms`);
  await ctx.close();
}
{ // ⑫ 첫 페이지 위아래까지 흰 구슬 판(주문 1708 · 사장님 2026-11-08 17:08 「구슬으로 첫페이지 해서 다 변경해야 하잖아」 · 17:18 「맞아」) — 밝은 · 어두운 휴대폰 둘 다
  //   처음 쪽(#/) · 될 듯 21곳(#/n): 바탕 · 맨 위 단추 줄 · 이야기 막대 · 아래 단추 넷 = 흰색 · 큰 제목 대비 7 넘게 · 큰 그림 = 잡스 판 · 둘레 겹테 · 금빛 물결 줄 · 무하 꾸밈 · 뒷하늘 0 · 휴대폰 맨 위 띠 흰색
  //   다른 쪽(#/m 땅 지도)은 옛 꾸밈 그대로(옛 화면은 손대지 않음 — 규칙 75)
  const rgb = s => (/rgba?\(([^)]+)\)/.exec(s)?.[1] ?? '').split(',').map(x => parseFloat(x));
  const lum = s => { const c = rgb(s).slice(0, 3).map(v => v / 255).map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const con = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const WHITE = 'rgb(255, 255, 255)';
  const look = p => p.evaluate(() => {
    const bg = e => (e ? getComputedStyle(e).backgroundColor : 'none');
    const shown = e => { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    const top = document.querySelector('#su .su-top'), tabs = document.querySelector('#su .su-tabs'), h1 = document.querySelector('#su h1');
    return {clean: !!document.querySelector('#su main > .su-hero svg[data-clean="jobs"]'), body: bg(document.body), top: bg(top), dock: bg(document.querySelector('#su .su-dock')), tabs: bg(tabs),
      h1: h1 ? getComputedStyle(h1).color : '', frame: getComputedStyle(document.getElementById('su'), '::before').content, wave: top ? getComputedStyle(top, '::after').content : '', curve: tabs ? getComputedStyle(tabs, '::before').content : '',
      orn: [...document.querySelectorAll('#su .su-orn, .su-corners, .su-sky')].filter(shown).length, sky: !!document.querySelector('.su-sky'),
      tc: [...document.querySelectorAll('meta[name="theme-color"]')].map(m => m.getAttribute('content'))};
  });
  // ⑫-4 산수 뒤 배경(주문 1120-1449 · 사장님 2026-11-20(마카오) 14:49 「이배경을 손자병법 싸이트 전체 뒤 배경으로 하라」) — 한 폭 산수(/su/su-bg.svg)가 모든 손자병법 쪽 뒤에
  //   화면에 붙은 한 장(#su::after · fixed · z -1 · 누를 수 없음) · #su 가 쌓임 한 겹(position relative · z 0 — 글 뒤 · 쪽 바탕 위) · 쪽 바탕 그림(종이 결 · 옥빛 물)은 걷음
  //   글이 산수 위에 바로 앉지 않음 — 서랍(details)을 모두 열고 main 안 보이는 글마다 위로 올라가며 종이 바탕(불투명 85 넘게 또는 그림 바탕)을 찾음 · 없으면 그 글은 산수 위에 앉은 것
  const bgLook = p => p.evaluate(async () => {
    const su = document.getElementById('su'), a = getComputedStyle(su, '::after'), s = getComputedStyle(su), m = document.querySelector('#su main.sj-page');
    for (const d of document.querySelectorAll('#su main.sj-page details')) d.open = true;
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    const solid = e => { for (let x = e; x && x !== su; x = x.parentElement) { const c = getComputedStyle(x); if (c.backgroundImage !== 'none') return true; const v = (/rgba?\(([^)]+)\)/.exec(c.backgroundColor)?.[1] ?? '').split(',').map(Number); if (v.length === 3 || (v.length === 4 && v[3] >= 0.85)) return true; } return false; };
    const bare = []; const tw = document.createTreeWalker(m ?? document.body, NodeFilter.SHOW_TEXT); let n;
    while ((n = tw.nextNode())) { const e = n.parentElement; if (!n.textContent.trim() || !e || e.closest('svg, [aria-hidden="true"]')) continue; const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) continue; if (!solid(e)) bare.push(n.textContent.trim().slice(0, 12)); }
    let file = null; try { const res = await fetch('/su/su-bg.svg', {cache: 'no-store'}); const t = res.ok ? await res.text() : ''; file = {ok: res.ok, type: res.headers.get('content-type') ?? '', len: t.length, text: /<text/.test(t), script: /<script|javascript:/i.test(t), ext: /(?:href|src)="https?:/.test(t)}; } catch (e) { file = {err: String(e).slice(0, 80)}; }
    return {c: a.content, pos: a.position, z: a.zIndex, pe: a.pointerEvents, img: /\/su\/su-bg\.svg/.test(a.backgroundImage), size: a.backgroundSize, inset: [a.top, a.left].join(' '), suPos: s.position, suZ: s.zIndex, mainImg: m ? getComputedStyle(m).backgroundImage : null, bare: bare.slice(0, 5), bareN: bare.length, file};
  });
  const bgOk = g => g.c === '""' && g.pos === 'fixed' && g.z === '-1' && g.pe === 'none' && g.img && g.size === 'cover' && g.inset === '0px 0px' && g.suPos === 'relative' && g.suZ === '0' && g.mainImg === 'none' && g.bareN === 0
    && !!g.file?.ok && /svg/.test(g.file.type) && g.file.len > 1000 && !g.file.text && !g.file.script && !g.file.ext;
  const BGW = '⑫-4 산수 뒤 배경(주문 1120-1449) — 한 폭 산수가 화면에 붙어 글 뒤에(누를 수 없음) · 쪽 바탕 그림 걷음 · 서랍을 열어도 산수 위에 바로 앉은 글 0 · 그림 속 글자 0';
  R.m.white = {};
  for (const scheme of ['light', 'dark']) {
    const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', colorScheme: scheme});
    const p = await ctx.newPage();
    { // 손자병법 첫 쪽(주문 1115-1706 → 1117-1049 샘플 다 「창호지 한 장」) — 밝은 한지 #F8F4EB 바탕 · 떠 있는 먹 탭 막대 #15120E · 큰 제목 먹 글 대비 7 넘게 · 둘레 겹테 · 무하 꾸밈 0 · 휴대폰 맨 위 띠 한지 색 · 밝은 · 어두운 휴대폰 같은 판
      const PAPER = 'rgb(243, 248, 246)', INKBAR = 'rgb(252, 254, 253)'; // 주문 1119-2026 — 수채화 종이 #F3F8F6 · 아래 탭 흰 판 #FCFEFD(샘플 첫째 · 둘째 합친 판)
      const TOPW = 'rgb(255, 255, 255)'; // 잡스 판(주문 1128-0755 · 샘플 1) — 맨 위 줄 · 아래 탭은 흰 판(애플 공식 안내서 Tab bars · 바탕 종이는 그대로)
      await open(p, '#/'); await p.waitForTimeout(2200);
      const w = await p.evaluate(() => { const bg = e => (e ? getComputedStyle(e).backgroundColor : 'none'), h1 = document.querySelector('#su h1');
        return {sj: !!document.querySelector('#su main.sj-page'), body: bg(document.body), top: bg(document.querySelector('#su .sj-top')), dock: bg(document.querySelector('#su .sj-dock')), tabs: bg(document.querySelector('#su .sj-tabs')),
          h1: h1 ? getComputedStyle(h1).color : '', frame: getComputedStyle(document.getElementById('su'), '::before').content, orn: document.querySelectorAll('#su .su-orn, .su-corners, .su-sky').length,
          cover: document.querySelectorAll('#su .sj-cover').length, tc: [...document.querySelectorAll('meta[name="theme-color"]')].map(m => m.getAttribute('content'))}; });
      R.m.white[scheme + ' #/'] = w;
      const W1 = '⑫ 손자병법 한지 판(' + (scheme === 'dark' ? '어두운' : '밝은') + ' 휴대폰 · #/ · 주문 1115-1706) ';
      check(w.sj && w.body === PAPER && w.top === TOPW && w.dock === 'rgba(0, 0, 0, 0)' && w.tabs === TOPW && w.cover === 0, W1 + '— 바탕 한지 · 맨 위 줄과 아래 탭은 흰 판(잡스 판 · 주문 1128-0755) · 듣기와 다음은 떠 있는 알약(막대 바탕 없음) · 표지 0(주문 1129-1955)', JSON.stringify(w).slice(0, 300));
      check(con(w.h1, PAPER) >= 7, W1 + '— 큰 제목 먹 글 대비 7 넘게', w.h1);
      check((w.frame === 'none' || w.frame === 'normal') && w.orn === 0, W1 + '— 둘레 겹테 · 무하 꾸밈 · 뒷하늘 0', JSON.stringify({frame: w.frame, orn: w.orn}));
      check(w.tc.length >= 1 && w.tc.every(c => c === '#F3F8F6'), W1 + '— 휴대폰 맨 위 띠 밝은 한지 색', w.tc.join(' '));
      { const g = await bgLook(p); check(bgOk(g), W1 + BGW, JSON.stringify(g).slice(0, 400)); }
    }
    for (const hh of ['#/k', '#/k/' + FK, ...(FC ? ['#/c/' + FC.code] : []), '#/r/t', '#/q', '#/j']) { // 주문 1115-2328 — 꾀 모음 · 꾀 · 회사 · 정산도 첫 쪽과 같은 한지 판(샘플 사) · 주문 1116-0300 — 「왜 사?」 · 매매일지도(옛 흰 판 · 옛 틀 지움)
      const PAPER = 'rgb(243, 248, 246)', INKBAR = 'rgb(252, 254, 253)'; // 주문 1119-2026 — 수채화 종이 #F3F8F6 · 아래 탭 흰 판 #FCFEFD(샘플 첫째 · 둘째 합친 판)
      const TOPW = 'rgb(255, 255, 255)'; // 잡스 판(주문 1128-0755 · 샘플 1) — 맨 위 줄 · 아래 탭은 흰 판(애플 공식 안내서 Tab bars · 바탕 종이는 그대로)
      await open(p, hh); await p.waitForTimeout(600);
      const w = await p.evaluate(() => { const bg = e => (e ? getComputedStyle(e).backgroundColor : 'none'), h1 = document.querySelector('#su h1');
        return {sj: !!document.querySelector('#su main.sj-page'), body: bg(document.body), top: bg(document.querySelector('#su .sj-top')), dock: bg(document.querySelector('#su .sj-dock')), tabs: bg(document.querySelector('#su .sj-tabs')),
          h1: h1 ? getComputedStyle(h1).color : '', frame: getComputedStyle(document.getElementById('su'), '::before').content, orn: document.querySelectorAll('#su .su-orn, .su-corners, .su-sky').length, old: document.querySelectorAll('#su .su-top, #su .su-tabs, #su .su-dock, #su main > .su-hero').length,
          cover: document.querySelectorAll('#su .sj-cover').length, tc: [...document.querySelectorAll('meta[name="theme-color"]')].map(m => m.getAttribute('content'))}; });
      R.m.white[scheme + ' ' + hh] = w;
      const W1 = '⑫ 손자병법 한지 판(' + (scheme === 'dark' ? '어두운' : '밝은') + ' 휴대폰 · ' + hh + ' · 주문 1115-2328) ';
      check(w.sj && w.body === PAPER && w.top === TOPW && w.dock === 'rgba(0, 0, 0, 0)' && w.tabs === TOPW && w.old === 0 && w.cover === 0, W1 + '— 바탕 한지 · 맨 위 줄과 아래 탭은 흰 판(잡스 판 · 주문 1128-0755) · 떠 있는 알약 · 옛 머리 · 탭 · 막대 0 · 표지 0(주문 1129-1955 — 첫 쪽에서도 뺌)', JSON.stringify(w).slice(0, 300));
      check(con(w.h1, PAPER) >= 7, W1 + '— 큰 제목 먹 글 대비 7 넘게', w.h1);
      check((w.frame === 'none' || w.frame === 'normal') && w.orn === 0, W1 + '— 둘레 겹테 · 무하 꾸밈 · 뒷하늘 0', JSON.stringify({frame: w.frame, orn: w.orn}));
      check(w.tc.length >= 1 && w.tc.every(c => c === '#F3F8F6'), W1 + '— 휴대폰 맨 위 띠 밝은 한지 색', w.tc.join(' '));
      { const g = await bgLook(p); check(bgOk(g), W1 + BGW, JSON.stringify(g).slice(0, 400)); }
    }
    await ctx.close();
  }
}
{ // ⑬ 새 판이 올라가면 스스로 새로 고침(주문 1708 · 사장님 2026-11-08 17:08 「왜? 이 디자인이 남아 있어!」) — 판 표(/su/version.json)가 같으면 그대로 · 바뀐 뒤 화면이 다시 보이면 한 번 새로 고침 · 표를 못 받으면 그대로
  const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR'});
  const p = await ctx.newPage(); let ver = 'A', gone = false, loads = 0;
  await p.route('**/su/version.json*', r => (gone ? r.fulfill({status: 404, contentType: 'text/plain', body: ''}) : r.fulfill({status: 200, contentType: 'application/json', body: JSON.stringify({v: ver})})));
  p.on('load', () => { loads++; });
  await open(p, '#/'); await p.waitForTimeout(800);
  const show = async () => { await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))).catch(() => {}); await p.waitForTimeout(1800); };
  await show(); const same = loads;
  ver = 'B'; await show(); await p.waitForLoadState('load').catch(() => {}); await p.waitForTimeout(800); const after = loads;
  gone = true; await show(); const lost = loads;
  const at = await p.evaluate(() => location.hash);
  R.m.fresh = {same, after, lost, at};
  check(same === 1 && after === 2 && lost === 2 && at === '#/', '⑬ 새 판이면 스스로 새로 고침 — 같은 판 그대로 · 바뀐 판 한 번 · 표를 못 받으면 그대로 · 보던 쪽 그대로', JSON.stringify(R.m.fresh));
  await ctx.close();
}
// ⑭ 첫 페이지 줄마다 현재가(주문 1837)는 처음 쪽에 회사 줄이 없어(주문 1115-1843) 지움 · 될 듯 21곳(#/n)도 지움(주문 1115-2328) — 꾀 칸 회사 단추 꺾은선은 ㉔ · 회사 쪽 한 달 꺾은선은 ㉕
{ // ⑮ 장 중 현재가(주문 2011 · 사장님 2026-11-08 20:11 「어 그렇게 하고」 — 장이 열려 있는 낮에도 현재가가 바뀌게) — /api/price 답을 시험 값으로 바꿔 끼워 화면이 따라 바뀌는지
  //   오늘(판 다음 날) 장 중 값 → 그 칸 현재가 글 · data-px · data-live · 이름표 · 꺾은선(맨 앞 하루를 빼고 오늘 값을 끝에 = 21점 · 끝 점 = 받은 값 높이) · 날짜 글 「○월 ○일 오후 2시 31분 값이에요.」
  //   받은 값이 없는 칸은 그대로 · 함수가 없거나(404) 장 밖이면 아무것도 바꾸지 않음
  const T21 = await J('/su/data/su21.json'), N21x = await J('/su/data/su21-next.json').catch(() => null), day = T21?.asOf?.board ?? '2026-11-06';
  const h = [...['hot', 'money', 'bloom'].map(k => T21?.lists?.[k]?.[0]), ...['hotNext', 'moneyNext', 'bloomNext'].map(k => N21x?.lists?.[k]?.[0])].find(x => x && Array.isArray(x.c) && x.c.length === 21 && x.close > 0); // 엄격 셈(주문 0854)이면 불장이 빌 수 있음 — 첫 칸 회사
  const next = (() => { const d = new Date(day + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + 3); return d.toISOString().slice(0, 10); })();
  const P = h?.close ? Math.round(h.close * 1.031) : 0, NFk = new Intl.NumberFormat('ko-KR');
  const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR'});
  const p = await ctx.newPage(); let mode = 'open', asked = 0;
  await p.route('**/api/price*', r => { asked++; if (mode === '404') return r.fulfill({status: 404, contentType: 'text/plain', body: ''});
    return r.fulfill({status: 200, contentType: 'application/json', body: JSON.stringify({schema: 'su-price-1', day: next, hhmm: '1431', status: mode, items: mode === 'shut' ? {} : {[h.code]: {p: P, t: next + 'T14:31'}}})}); });
  const cellOf = () => p.evaluate(code => { const a = document.querySelector(`#su main.sj-page a.sj-row[data-code="${code}"]`); if (!a) return null; // 손자병법 첫 쪽(주문 1115-1706) — 줄 a.sj-row · 꺾은선 path.sj-sp1 · 날짜 글 .sj-pxnote
    const pts = [...(a.querySelector('path.sj-sp1')?.getAttribute('d') ?? '').matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map(m => [+m[1], +m[2]]);
    const other = document.querySelector(`#su main.sj-page a.sj-row:not([data-code="${code}"])`);
    return {px: a.getAttribute('data-px'), live: a.getAttribute('data-live'), t: [...a.querySelectorAll('b, span')].map(e => e.textContent), label: a.getAttribute('aria-label'), pts, dot: !!a.querySelector('circle.sj-spe'),
      note: document.querySelector('#su .sj-pxnote')?.textContent ?? '', otherLive: other?.getAttribute('data-live') ?? null};
  }, h?.code ?? '');
  // 주문 1115-1843 — 처음 쪽에는 회사 줄 · 1 · 2 · 3등이 없어 장 중 현재가를 받지 않음(받는 일 하나가 줄어 빨라짐 — 주문 1115-1836) · 회사 쪽 장 중 값은 아래 검사가 그대로 잼
  await open(p, '#/'); await p.waitForTimeout(1500);
  const c0 = await cellOf(); R.m.live = {asked, first: 'none'};
  check(asked === 0 && !c0, '⑮ 처음 쪽은 장 중 현재가를 받지 않음(회사 줄이 없음 — 병법 서른여섯만 · 주문 1115-1843)', JSON.stringify({asked, cell: !!c0}));
  for (const hh of ['#/k', '#/k/' + FK, ...(FC ? ['#/c/' + FC.code] : []), '#/r/t']) { await open(p, hh); await p.waitForTimeout(600); } // 주문 1115-2328 — 새 쪽도 그날 마지막 값만(장 중 값을 받지 않음 · 앞날을 맞히지 않는 지난 기록)
  check(asked === 0, '⑮ 꾀 모음 · 꾀 · 회사 · 정산 쪽도 장 중 현재가를 받지 않음(그날 마지막 값 · 주문 1115-2328)', JSON.stringify({asked}));
  R.m.live.sub = asked;
  await ctx.close();
}
{ // ⑯ 수르에서 넘어간 옛 쪽도 첫 페이지 판(주문 2011 · 사장님 2026-11-08 20:26 「아니 이것도 같이 작업해」 — 서른아홉 스승 · 로마 신처럼 수르에서 눌러 넘어간 옛 쪽)
  //   ?su=<묶음> 으로 연 옛 쪽: 밤 무대 판(clock) 뗌 · 바탕 · 위 막대 · 아래 수르 막대 흰색 · 금빛 테두리 0 · 맨 위 띠 흰색 · 화면을 크게 덮는 어두운 판 0 · 읽기 어려운 글(대비 3 아래) 0 — 밝은 · 어두운 휴대폰 둘 다
  //   옛 주소로 바로 온 손님도 같은 흰 판(주문 2250 · 22:50 「이것도 구슬로 해」) — 수르 막대만 없음 · 서른아홉 스승 · 로마 신은 읽는 종이 바탕 #FDF9F5(그 쪽 검사 「밝은 종이 바탕」)
  // 주문 1114-1306 ⑧ · ② — 지금 큐피트가 실제로 거는 옛 쪽만: 맨 위 「찾기」 · 친구에게(카톡 보내기 · 소개 영상 · 내 종목 · 진화) · 쪽마다 맨 아래(개인정보 처리방침 · 고객센터)
  //   옛 기능 쪽 #/g 에서만 가던 쪽(서른아홉 스승 · 로마 신 · 「왜 사?」 옛 판 · 편지 · 초대장)과 닫히는 급등 쪽은 뺌(옛 주소로 바로 온 손님 판은 아래 DIRECT 가 그대로 봄)
  // 주문 1116-0300(사장님 2026-11-16(마카오) 02:00 「예전 디자인은 모두 삭제 하고 손자병법에 맞게 처음부터 끝까지 깔끔하개」) — 손자병법에서 넘어간 옛 쪽은 손자병법 종이 판(바탕 · 위 · 아래 막대 #F1E3D3 · 창 위 띠 종이색) · 맨 위 「선물」도 손자병법 틀 안
  const ROUTES = ['/next/?su=guide#/find', '/next/?su=guide#/gift', '/next/?su=guest#/share', '/next/?su=stop#/me', '/next/?su=guide#/', '/next/?su=back#/jinhwa', '/next/?su=back#/help', '/hello.html?su=guest', '/su/privacy.html'];
  const WHITE = 'rgb(255, 255, 255)', PAPER = 'rgb(232, 241, 238)'; // 주문 1119-2026 — 넘어간 옛 쪽 종이도 수채화 #E8F1EE
  const lookOld = p => p.evaluate(() => {
    const cs = e => getComputedStyle(e), de = document.documentElement, vw = innerWidth, vh = innerHeight;
    const L = c => { const m = /rgba?\(([^)]+)\)/.exec(c); if (!m) return null; const v = m[1].split(',').map(x => parseFloat(x)); if (v.length > 3 && v[3] < 0.5) return null; const q = v.slice(0, 3).map(x => x / 255).map(x => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * q[0] + 0.7152 * q[1] + 0.0722 * q[2]; };
    const shown = e => { const s = cs(e); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.1) return false; const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw; };
    const media = e => e.matches('video, canvas, img, picture, iframe') || !!e.querySelector('video, canvas, iframe');
    let darkMax = 0, darkSel = '';
    for (const e of document.querySelectorAll('body *')) {
      if (!shown(e) || media(e) || e.closest('svg')) continue;
      const l = L(cs(e).backgroundColor); if (l == null || l > 0.12) continue;
      const r = e.getBoundingClientRect(), a = Math.max(0, Math.min(r.right, vw) - Math.max(r.left, 0)) * Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0)) / (vw * vh);
      if (a > darkMax) { darkMax = a; darkSel = e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.classList.length ? '.' + [...e.classList].join('.') : ''); }
    }
    const bgOf = e => { for (let x = e; x; x = x.parentElement) { const s = cs(x); if (s.backgroundImage !== 'none' && !/gradient/.test(s.backgroundImage)) return null; const l = L(s.backgroundColor); if (l != null) return l; } return 1; };
    const low = [];
    for (const e of document.querySelectorAll('body *')) {
      if (!shown(e) || e.closest('svg') || e.closest('.suw-bar')) continue;
      const t = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join(''); if (!t) continue;
      const fg = L(cs(e).color), bg = bgOf(e); if (fg == null || bg == null) continue;
      const c = (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05); if (c < 3) low.push(t.slice(0, 16) + ' ' + c.toFixed(1));
    }
    const top = document.querySelector('header.top, header.band'), view = document.getElementById('view'), bar = document.querySelector('.suw-bar');
    return {cls: de.className, body: cs(document.body).backgroundColor, view: view ? cs(view).backgroundColor : null, top: top ? cs(top).backgroundColor : null, bar: bar ? cs(bar).backgroundColor : null,
      frame: cs(de, '::after').content, tc: [...document.querySelectorAll('meta[name="theme-color"]')].map(m => m.getAttribute('content')), darkMax: +darkMax.toFixed(3), darkSel, low: low.slice(0, 6), lowN: low.length};
  });
  const okBg = c => c == null || c === WHITE || c === 'rgba(0, 0, 0, 0)', okPaper = c => c == null || c === PAPER || c === 'rgba(0, 0, 0, 0)';
  R.m.old = {};
  for (const scheme of ['light', 'dark']) {
    const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', colorScheme: scheme});
    const p = await ctx.newPage();
    for (const u of ROUTES) {
      await p.goto(base + u, {waitUntil: 'load', timeout: 45000}).catch(() => {});
      await p.waitForFunction(() => document.documentElement.classList.contains('su-jobs'), null, {timeout: 12000}).catch(() => {});
      await p.waitForTimeout(1500);
      const o = await lookOld(p); R.m.old[scheme + ' ' + u] = o;
      const cl = o.cls.split(/\s+/);
      check(cl.includes('su-wrapped') && cl.includes('su-jobs') && !cl.includes('clock') && o.body === PAPER && okPaper(o.view) && okPaper(o.top) && o.bar === PAPER && (o.frame === 'none' || o.frame === 'normal') && o.tc.length > 0 && o.tc.every(c => c === '#E8F1EE') && o.darkMax <= 0.12 && o.lowN === 0,
        '⑯ 손자병법에서 넘어간 옛 쪽도 손자병법 종이 판(' + scheme + ' · ' + u + ') — 밤 판 뗌 · 바탕 · 위 · 아래 막대 종이색 · 창 위 띠 종이색 · 금빛 테두리 0 · 어두운 판 0 · 흐린 글 0', JSON.stringify(o).slice(0, 400));
    }
    await ctx.close();
  }
  // 옛 주소로 바로 온 손님도 첫 페이지 판(주문 2250 · 사장님 2026-11-08 22:50 「이것도 구슬로 해」) — 밤 판 0 · 흰 바탕 · 위 막대 · 옛 아래 단추 흰색 · 수르 틀(아래 수르 막대)은 없음 · 어두운 판 0 · 흐린 글 0
  const DIRECT = ['/next/#/sage', '/next/#/roman', '/next/#/why', '/next/#/', '/next/#/jinhwa', '/hello.html', '/letter.html', '/invite.html', '/privacy.html']; // 닫히는 급등 쪽(/next/#/surge)은 뺌(주문 1114-1306 ②)
  for (const scheme of ['light', 'dark']) {
    const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', colorScheme: scheme});
    const p = await ctx.newPage();
    for (const u of DIRECT) {
      await p.goto(base + u, {waitUntil: 'load', timeout: 45000}).catch(() => {});
      await p.waitForFunction(() => document.documentElement.classList.contains('su-jobs'), null, {timeout: 12000}).catch(() => {});
      await p.waitForTimeout(1500);
      const o = await lookOld(p), tabs = await p.evaluate(() => { const t = document.querySelector('nav.tabs, .tabs'); return t && getComputedStyle(t).display !== 'none' ? getComputedStyle(t).backgroundColor : null; });
      R.m.old['direct ' + scheme + ' ' + u] = {...o, tabs};
      const cl = o.cls.split(/\s+/), paper = /pg-(sage|roman)/.test(o.cls);
      check(cl.includes('su-jobs') && !cl.includes('su-wrapped') && !cl.includes('clock') && o.body === WHITE && (okBg(o.view) || (paper && o.view === 'rgb(253, 249, 245)')) && okBg(o.top) && o.bar === null && (tabs === null || tabs === WHITE) && (o.frame === 'none' || o.frame === 'normal') && o.tc.every(c => c === '#FFFFFF') && o.darkMax <= 0.12 && o.lowN === 0,
        '⑯ 옛 주소로 바로 온 손님도 첫 페이지 판(' + scheme + ' · ' + u + ') — 밤 판 0 · 바탕 · 위 막대 · 옛 아래 단추 흰색 · 손자병법 막대 없음 · 어두운 판 0 · 흐린 글 0', JSON.stringify({...o, tabs}).slice(0, 400));
    }
    await ctx.close();
  }
}
// ⑰ 「왜?」 쪽 · ⑳ 엄격 셈 · ⑲ 한국 시장 일곱 · 투자자 열하나 · ⑱ 옛 회사 쪽 장 중 꺾은선 · ㉑ 1 · 2 · 3등 달력 · ㉒ 조용한 힘 — 그 쪽들을 지움(주문 1115-2328 · 옛 고리는 ⑨ 지운 쪽 검사가 첫 쪽으로 감을 잼)
/** 돈 셈 한눈에(주문 1112-1304 · 사장님 2026-11-12 13:04 「지금까지 총 매수한 금액이 얼마고 그담에 날짜별로 매수한 금액이 얼마여 가지고 순실이나 수익이 어떻게 됐는지 … 바보도 알 수 있게끔」)
 *  장부 하나를 이 검사가 따로 셈(화면 코드 site/su/su-book.js 를 쓰지 않음): 산 셈마다 산 돈(산 값 × 주 수) · 지금(산 날부터 값 줄 맨 끝 값 × 주 수) · 날짜마다 더함 · 다섯 날 앞은 달마다 더함 · 모두
 *  돈 글은 화면과 맞대기에만 씀 — 결과 파일에는 맞음 · 틀림 · 날 · 수만(명령문 [4] 5 「수익률은 보내지 마라」 · 결과는 저장소에 올라감) */
const NFm = new Intl.NumberFormat('ko-KR'), DAYm = /^\d{4}-\d{2}-\d{2}$/, WDm = ['일', '월', '화', '수', '목', '금', '토'];
const wonM = v => { const a = Math.round(Math.abs(v)), e = Math.floor(a / 1e8), m = Math.floor((a % 1e8) / 1e4), r = a % 1e4; return [e ? NFm.format(e) + '억' : '', m ? NFm.format(m) + '만' : '', r || (!e && !m) ? NFm.format(r) : ''].filter(Boolean).join(' ') + '원'; };
const movedM = v => (Math.round(v) > 0 ? wonM(v) + ' 늘었어요' : Math.round(v) < 0 ? wonM(v) + ' 줄었어요' : '그대로예요');
const hundM = (now, buy) => { const x = 100 * now / buy, a = Math.round(x * 10) / 10, t = a === 100 && now !== buy ? Math.round(x * 100) / 100 : a; return '100원이 ' + t.toLocaleString('ko-KR', {maximumFractionDigits: 2}) + '원'; };
const mdM = d => +d.slice(5, 7) + '월 ' + +d.slice(8, 10) + '일', SHM = {up: '▲', dn: '▼', eq: '―', one: '○'};
// 정산 자료의 그때 값(주문 1202-1033 live) — 맨 위 「몇 시 값」 띠 · 들고 있는 것 값 이름(주문 1202-1241 · 그때 값 날이면 「지금 값」 · 아니면 「○월 ○일 마지막 값」) · 화면 코드(su-when-core.js)를 쓰지 않고 따로 셈
const hmM = hm => { const m = /^(\d{2}):(\d{2})$/.exec(String(hm ?? '')); if (!m || +m[1] > 23 || +m[2] > 59) return null; const H = +m[1], M = +m[2]; return (H < 12 ? '오전 ' : '오후 ') + (H % 12 || 12) + '시' + (M ? ' ' + M + '분' : ''); };
const liveM = S => (S?.live && DAYm.test(S.live.day ?? '') && hmM(S.live.hm) ? S.live : null), heldM = (d1, S) => { const L = liveM(S); return L && d1 === L.day ? '지금 값' : mdM(d1) + ' 마지막 값'; };
{ // ㉓ 정산(주문 1112-1728 · 사장님 2026-11-12 17:28 「정산 페이지를 하나 만들어 테이블 하나 더 만들어 그럼 탭이 여섯 개가 되겠지 그래가지고 말이야 거기에 일 이 삼 등 매일 사
  //   그담에 불 장인 것도 사고 모든 여덟 개를 종류별로 업종별로 다 사는거별로 분류 별별로」 · 17:30 「어」 — docs/design/settle-2026-11-12/order-1728.txt)
  //   가) 자료 su/data/su21-settle.json — 꼴 · 여덟 묶음 차례 · 산 셈 줄(날 · 묶음 · 번호 · 산 값) · 같은 날 같은 묶음 같은 회사 한 번 · 지금 = 그 회사 판 날까지 값
  //       · 오늘 판(board.json) 날 산 값 · 지금 = 판 마지막 값 · 1 · 2 · 3등 = 달력 장부(su21-book.json) 날 · 회사 · 값 그대로
  //   나) #/r/t(390 · 320) — 이 검사가 자료에서 따로 셈: 맨 위 「지금까지」 · 묶음마다 여덟 줄(보이는 차례 SHOW) · 모두 = 맨 위
  //       · 주문 1113-1623(「세분화 할 필요 없이 큰값으로만」 · 「맞아」) — 업종 · 회사 표 0 · 묶음 줄은 이름 · 산 돈 · 늘었나 줄었나만(밑 작은 줄 0)
  //       · 아래 탭 정산 켜짐 · 쪽 규칙 · 「%」 · 영어 0(낱말 풀이 빼고) · 화면 오류 0 — 결과 파일에는 맞음 · 틀림 · 수만(돈 글 0)
  const ST = await J('/su/data/su21-settle.json').catch(() => null), BDs = await J('/su/data/view/board.json').catch(() => null), BKs = await J('/su/data/su21-book.json').catch(() => null);
  // 주문 1113-2224 — 여덟 뒤에 손자병법 서른여섯 꾀(g01 ~ g36 · su21_s36.py 차례) · 여덟과 따로 셈(맨 위 「지금까지」 · 「묶음마다」 = 여덟 · 「서른여섯 꾀」 표 = 서른여섯 · 수익률 높은 차례)
  //   (주문 1113-2033 특징 열하나는 이 주문으로 뺌 — 자료 · 쪽에 t_ 묶음 0)
  const S36s = Array.from({length: 36}, (_, i) => 'g' + String(i + 1).padStart(2, '0'));
  // 주문 1114-0802 — 맨 뒤에 겹친 곳(ovl · 그날 첫 화면 마흔세 묶음 가운데 세 묶음 이상에 든 회사 · 날마다 곳 수가 다름) · 여덟 · 서른여섯과 따로 셈(표 하나 · 줄 하나)
  const KS = ['top3', 'hot', 'bloom', 'money', 'quiet', 'hotNext', 'bloomNext', 'moneyNext', ...S36s, 'ovl'], DAYs = /^\d{4}-\d{2}-\d{2}$/, CODEs = /^[0-9A-Z]{6}$/;
  const KNAME = {top3: '1 · 2 · 3등', hot: '불장', bloom: '꽃이 될 곳', money: '돈이 몰리는 곳', quiet: '조용한데 힘이 모이는 곳', hotNext: '불장이 될 듯', bloomNext: '꽃이 될 듯', moneyNext: '돈이 몰릴 듯',
    g01: '몰래 바다 건너기', g02: '딴 데 쳐서 구하기', g03: '남의 칼 빌리기', g04: '쉬다가 치기', g05: '불난 틈 타기', g06: '동쪽 소리 서쪽 치기', g07: '없는 데서 만들기', g08: '몰래 다른 길 가기', g09: '강 건너 불 보기', g10: '웃음 속 칼', g11: '대신 쓰러지기', g12: '손에 걸린 양 끌기', g13: '풀 쳐서 뱀 놀래기', g14: '다시 살아나기', g15: '범을 산에서 끌어내기', g16: '잡으려고 놓아주기', g17: '벽돌 던져 옥 얻기', g18: '우두머리 잡기', g19: '솥 밑 장작 빼기', g20: '흐린 물 고기 잡기', g21: '허물 벗기', g22: '문 닫고 도둑 잡기', g23: '먼 데 사귀고 가까운 데 치기', g24: '길 빌려 치기', g25: '기둥 바꾸기', g26: '빗대어 꾸짖기', g27: '어리석은 척하기', g28: '지붕 올리고 사다리 치우기', g29: '나무에 꽃 달기', g30: '손님이 주인 되기', g31: '미인 꾀', g32: '빈 성 꾀', g33: '적 첩자 쓰기', g34: '제 몸 다치기', g35: '고리 잇기', g36: '달아나기', ovl: '겹친 곳'};
  const SHOWs = ['top3', 'hot', 'hotNext', 'money', 'moneyNext', 'bloom', 'bloomNext', 'quiet']; // 보이는 차례(주문 1113-1623 — 사장님 말씀 차례)
  const okD = !!ST && ST.schema === 'su21-settle-1' && ST.qty === 10 && JSON.stringify(ST.kinds) === JSON.stringify(KS) && Array.isArray(ST.buys) && ST.buys.length > 0 && DAYs.test(ST.asOf ?? '');
  // 주문 1112-2042 — 첫날 = 11월 12일 판 · 그 전 산 셈 0 · 다시 센 지난 날 0
  check(okD && ST.start === SETTLE_START && ST.buys.every(b => b[0] >= ST.start) && (ST.replayTo == null || ST.replayTo >= ST.start), '㉓ 정산 첫날 ' + SETTLE_START + '(주문 1112-2042) — 그 전 산 셈 0 · 다시 센 지난 날 0',
    JSON.stringify({start: ST?.start ?? null, before: (ST?.buys ?? []).filter(b => b[0] < (ST?.start ?? SETTLE_START)).length, replayTo: ST?.replayTo ?? null}));
  const bad0 = [], seen = new Set();
  if (okD) for (const b of ST.buys) {
    const [d, ki, code, px, hm] = b ?? [], late = DAYs.test(d ?? '') && d > ST.asOf; // late = 판 날 뒤 장 중 그날 오후 3시 바로 전에 산 꾀(주문 1204-0557 · 사고팔기 셈이 닿는 날 tradeTo 까지 · 그 밖은 꼴 틀림)
    if (!DAYs.test(d ?? '') || (late && !(DAYs.test(ST.tradeTo ?? '') && d <= ST.tradeTo && hm === '14:59')) || !Number.isInteger(ki) || ki < 0 || ki >= KS.length || !CODEs.test(code ?? '') || !(Number.isFinite(px) && px > 0)) { bad0.push('꼴 ' + JSON.stringify(b).slice(0, 40)); continue; }
    const key = d + ki + code; if (seen.has(key)) bad0.push('겹침 ' + d + ' ' + KS[ki] + ' ' + code); seen.add(key);
    const nw = ST.now?.[code], nwBad = !Array.isArray(nw) || !(nw[0] > 0) || !DAYs.test(nw[1] ?? '') || (nw[1] > ST.asOf && !(ST.live && nw[1] === ST.live.day)); // 지금 시장 값(주문 1202-1033 · 판 날 뒤 장날 · live 날만)
    if (late ? nw != null && nwBad : nwBad || nw[1] < d) bad0.push('지금 ' + code); // 장 중 그날 산 것(late)은 「지금」이 없거나(처음 산 회사 — 화면은 산 값) 판 날까지 값 · 그때 값이어도 됨(주문 1204-0557)
    if (!Array.isArray(ST.co?.[code]) || typeof ST.co[code][0] !== 'string') bad0.push('이름 ' + code);
  }
  const per36 = new Map(); for (const [d, ki] of ST?.buys ?? []) if (ki >= 8 && ki < 8 + 36) per36.set(d + ki, (per36.get(d + ki) ?? 0) + 1); // 겹친 곳(ki 44)은 곳 수가 날마다 다름 — 일곱 잣대 밖
  if (okD && [...per36.values()].some(n => n > 7)) bad0.push('서른여섯 꾀 한 날 한 꾀 일곱 넘음');
  check(okD && !bad0.length, '㉓ 정산 자료 — 꼴 · 여덟 + 서른여섯 꾀 묶음 차례 · 산 셈 줄 · 같은 날 같은 묶음 같은 회사 한 번 · 꾀 하루 일곱까지 · 지금 값 날', JSON.stringify({ok: okD, n: ST?.buys?.length ?? 0, bad: bad0.slice(0, 4)}));
  // 판 날 산 값 = 판 마지막 값 · 지금(판 날) = 판 마지막 값 · 1 · 2 · 3등 = 달력 장부
  const bco = new Map((BDs?.companies ?? []).filter(c => c?.date === BDs?.asOf && Number.isFinite(c.close)).map(c => [c.code, c.close])), badB = [];
  if (okD && BDs?.asOf === ST.asOf) {
    // 오후 3시 바로 전에 산 꾀(산 때 14:59 · 주문 1204-0557)는 그날 3시 바로 전 값(sell.p3)과 같아야 함 · 그 밖의 판 날 산 셈은 판 마지막 값
    for (const [d, , code, px, hm] of ST.buys) { if (hm === '14:59') { if (ST.sell?.p3?.[code]?.[d] !== px) badB.push('3시 값 ' + code); } else if (d === ST.asOf && bco.has(code) && bco.get(code) !== px) badB.push('산 값 ' + code); }
    for (const [code, [v, d]] of Object.entries(ST.now ?? {})) if (d === ST.asOf && bco.has(code) && bco.get(code) !== v) badB.push('지금 ' + code);
  } else badB.push('판 날 ' + (BDs?.asOf ?? null) + ' · 정산 판 날 ' + (ST?.asOf ?? null));
  const t3want = (BKs?.days ?? []).filter(d => d.board <= (ST?.asOf ?? '') && d.board >= (ST?.start ?? SETTLE_START) && !stopCk(d.board, '15:30')).flatMap(d => (d.picks ?? []).map(p => d.board + ' ' + p.code + ' ' + p.px)).sort();
  const t3got = (ST?.buys ?? []).filter(b => b[1] === 0).map(b => b[0] + ' ' + b[2] + ' ' + b[3]).sort();
  if (JSON.stringify(t3want) !== JSON.stringify(t3got)) badB.push('1 · 2 · 3등 ≠ 달력 장부(' + t3got.length + ' · ' + t3want.length + ')');
  check(!badB.length, '㉓ 정산 값 — 오늘 판 날 산 값 · 지금 = 판 마지막 값 · 오후 3시 바로 전에 산 값 = 그날 3시 값 · 1 · 2 · 3등 = 달력 장부(날 · 회사 · 값)', badB.slice(0, 4).join(' / '));
  // 따로 셈 — 산 셈 줄 → 모두 · 묶음 · 업종 · 회사
  // 「지금」이 없으면 산 값(화면 settleRows 와 같음 — 장 중 그날 처음 산 회사 · 주문 1204-0557)
  const rowsA = okD ? ST.buys.map(([day, ki, code, buy]) => { const [now, nowDay] = Array.isArray(ST.now?.[code]) && Number.isFinite(ST.now[code][0]) ? ST.now[code] : [buy, day], [name, ind] = ST.co[code]; return {day, k: KS[ki], code, name, ind: ind ?? '업종 모름', cost: buy * ST.qty, val: now * ST.qty, one: !(nowDay > day)}; }) : [];
  const rowsS = rowsA.filter(r => !S36s.includes(r.k) && r.k !== 'ovl'), rows36 = rowsA.filter(r => S36s.includes(r.k)), rowsO = rowsA.filter(r => r.k === 'ovl'); // 맨 위 · 「묶음마다」 = 여덟 · 「서른여섯 꾀」 = 서른여섯 · 「겹친 곳」(따로 셈)
  const addS = rs => { const cost = rs.reduce((a, r) => a + r.cost, 0), val = rs.reduce((a, r) => a + r.val, 0), diff = val - cost, one = rs.length > 0 && rs.every(r => r.one), st = one ? 'one' : Math.round(diff) > 0 ? 'up' : Math.round(diff) < 0 ? 'dn' : 'eq';
    return {cost, val, diff, one, st, n: rs.length, res: st === 'one' ? '아직 하루치' : st === 'eq' ? '그대로' : wonM(diff), said: one ? '아직 하루치예요' : movedM(diff), first: rs.map(r => r.day).sort()[0] ?? null, cos: new Set(rs.map(r => r.code)).size}; };
  const grp = (rs, key) => { const m = new Map(); for (const r of rs) { const k = key(r); if (!m.has(k)) m.set(k, []); m.get(k).push(r); } return [...m].map(([k, x]) => ({key: k, rows: x, ...addS(x)})); };
  const byC = gs => [...gs].sort((a, b) => b.cost - a.cost || String(a.key).localeCompare(String(b.key), 'ko'));
  const TS = addS(rowsS), first0 = TS.first, NFs = new Intl.NumberFormat('ko-KR');
  // 주문 1114-0922(사장님 2026-11-14 08:22 「정산은 수익이 높은 순으로 매일 배열되게 만들고」) — 여덟 묶음도 수익률 높은 차례(백만에 하나까지 · 같으면 사장님 말씀 차례 · 아직 하루치 · 산 셈 없는 묶음은 맨 아래 말씀 차례)
  const rateS = g => (g && g.cost > 0 && !g.one ? Math.round(g.diff / g.cost * 1e6) : null);
  const gK = SHOWs.map((k, i) => { const g = grp(rowsS.filter(r => r.k === k), () => k)[0]; return {k, i, g, rate: rateS(g)}; });
  const ordK = [...gK].sort((a, b) => (a.rate === null) - (b.rate === null) || (b.rate ?? 0) - (a.rate ?? 0) || a.i - b.i);
  const kindW = ordK.map(({k, g}) => g ? [KNAME[k], wonM(g.cost), g.res, SHM[g.st], ''] : [KNAME[k], '0원', '아직 없음', '', '']);
  const sayW = (o, what) => { const ga = what === '묶음' ? '이' : '가'; return o.some(x => x.rate !== null) ? '산 돈에 견줘 많이 늘어난 ' + what + ga + ' 맨 위예요. 날마다 다시 줄 세워요.' : '아직 하루치라서 원래 차례로 놓았어요. 하루가 더 지나면 많이 늘어난 ' + what + ga + ' 맨 위로 가요.'; };
  const totOf = T => (T.cost > 0 ? ['모두', wonM(T.cost), T.res, SHM[T.st]] : ['모두', wonM(0), '아직 없음', '']); // 산 셈이 없으면 「아직 없음」(0원은 그대로가 아님)
  const indG = byC(grp(rowsS, r => r.ind)), coG = byC(grp(rowsS, r => r.code));
  const lateS = c => { const d = ST.now?.[c]?.[1]; return typeof d === 'string' && d < ST.asOf ? d : null; }; // 오늘 판에 없어 앞 날 값으로 센 회사 — 맨 위 작은 줄에 수
  const missS = Object.entries(ST?.miss ?? {}).filter(([k]) => !S36s.includes(k) && k !== 'ovl').reduce((a, [, x]) => a + x, 0), lateN = coG.filter(g => lateS(g.key)).length;
  const missO = Number.isFinite(ST?.miss?.ovl) ? ST.miss.ovl : 0, TOS = addS(rowsO); // 겹친 곳(주문 1114-0802)
  const miss36 = Object.entries(ST?.miss ?? {}).filter(([k]) => S36s.includes(k)).reduce((a, [, x]) => a + x, 0), T36S = addS(rows36);
  // 서른여섯 꾀 — 수익률 높은 차례(주문 1113-2224 「정산표에는 수익율이 높은 순으로」 · 백만에 하나까지 · 같으면 꾀 차례 · 산 셈이 없는 꾀는 맨 아래 꾀 차례)
  const g36 = S36s.map((k, i) => { const g = grp(rows36.filter(r => r.k === k), () => k)[0]; return {k, i, g, rate: rateS(g)}; });
  const ord36 = [...g36].sort((a, b) => (a.rate === null) - (b.rate === null) || (b.rate ?? 0) - (a.rate ?? 0) || a.i - b.i);
  const s36W = ord36.map(({k, g}) => g ? [KNAME[k], wonM(g.cost), g.res, SHM[g.st], ''] : [KNAME[k], '0원', '아직 없음', '', '']);
  const cap36W = rows36.length ? mdM(T36S.first) + '부터 · 산 셈 ' + NFs.format(rows36.length) + '번 · 고른 날 ' + NFs.format(new Set(rows36.map(r => r.day)).size) + '일' + (miss36 ? ' · 값이 없어 못 센 ' + NFs.format(miss36) + '번' : '') : '아직 산 셈이 없어요. 장이 끝난 뒤 첫 묶음을 적어요.';
  const capW = (first0 ? mdM(first0) + '부터 · ' : '') + '산 셈 ' + NFs.format(rowsS.length) + '번 · 고른 날 ' + NFs.format(new Set(rowsS.map(r => r.day)).size) + '일' + (missS ? ' · 값이 없어 못 센 ' + NFs.format(missS) + '번' : '') + (lateN ? ' · 앞 날 값으로 센 회사 ' + NFs.format(lateN) + '곳' : '');
  const ovW3 = rowsO.length ? [KNAME.ovl, wonM(TOS.cost), TOS.res, SHM[TOS.st], ''] : [KNAME.ovl, '0원', '아직 없음', '', ''];
  const capOW = rowsO.length ? mdM(TOS.first) + '부터 · 산 셈 ' + NFs.format(rowsO.length) + '번 · 고른 날 ' + NFs.format(new Set(rowsO.map(r => r.day)).size) + '일' + (missO ? ' · 값이 없어 못 센 ' + NFs.format(missO) + '번' : '') : '아직 산 셈이 없어요. 장이 끝난 뒤 첫 묶음을 적어요.';
  R.m.settle = {buys: ST?.buys?.length ?? 0, kinds: KS.slice(0, 8).map(k => rowsS.filter(r => r.k === k).length), s36: S36s.map(k => rows36.filter(r => r.k === k).length), up36: ord36.slice(0, 3).map(x => x.k), inds: indG.length, cos: coG.length, miss: missS, miss36, late: lateN, ovl: rowsO.length, missO};
  // 주문 1115-2328 — 정산 쪽(#/r/t)은 서른여섯 꾀 표만(옛 여덟 묶음 · 겹친 곳 표 · 업종 · 회사 표는 지움 · 장부 자료는 그대로) · 손자병법 판(샘플 사)
  //   이 검사가 장부에서 따로 셈: 맨 위 산 돈 · 지금 · 늘었나 줄었나 · 작은 줄(첫날 · 산 셈 수 · 고른 날 수 · 못 센 수 · 값까지 날) · 꾀마다 서른여섯 줄 수익이 높은 차례(같으면 꾀 차례 · 하루치 · 산 셈 없음은 맨 아래)
  //   · 줄어든 꾀 수 · 가장 많이 줄어든 꾀 · 줄마다 이름(누르면 그 꾀 쪽) · 산 돈 · 늘었나 줄었나(모양 + 글) · 모두 = 서른여섯 합
  const nm36 = k => S36C.NAME[k]; // 꾀 쉬운 이름(su21_s36.py NAME = su21-s36.json name — 자료가 없는 날도 같은 이름)
  const SAIDs = st => (st === 'none' ? '아직 산 적이 없어요' : st === 'one' ? '아직 하루밖에 안 지났어요' : null);
  const resW = g => (!g || !g.n ? '아직 산 적이 없어요' : g.one ? '아직 하루밖에 안 지났어요' : movedM(g.diff));
  const stW = g => (!g || !g.n ? 'none' : g.st);
  const rowsW = ord36.map(({k, g}) => [k, nm36(k), '산 돈 ' + wonM(g ? g.cost : 0), resW(g), SHM[stW(g)] ?? '·']);
  const dn36 = ord36.filter(x => x.g && x.g.n && x.g.st === 'dn').sort((a, b) => a.g.diff - b.g.diff);
  const lossW36 = dn36.length ? '돈이 줄어든 꾀는 ' + dn36.length + '가지예요. 가장 많이 줄어든 꾀는 「' + nm36(dn36[0].k) + '」로, ' + wonM(-dn36[0].g.diff) + ' 줄었어요.' : '돈이 줄어든 꾀는 아직 없어요.';
  const rated36 = ord36.some(x => x.rate !== null), first36 = rows36.map(r => r.day).sort()[0] ?? null;
  const capW36 = (first36 ? mdM(first36) + '부터 · ' : '') + '산 횟수 ' + NFs.format(rows36.length) + '번 · 고른 날 ' + NFs.format(new Set(rows36.map(r => r.day)).size) + '일' + (miss36 ? ' · 값이 없어 못 센 ' + NFs.format(miss36) + '번' : '') + (liveM(ST) ? ' · ' + mdM(ST.live.day) + ' ' + hmM(ST.live.hm) + ' 값까지' : DAYs.test(ST?.asOf ?? '') ? ' · ' + mdM(ST.asOf) + ' 값까지' : ''); // 장날 낮은 그때 시각까지(주문 1202-1241)
  const ruleW36 = rated36 ? '산 돈에 비해 많이 늘어난 꾀가 맨 위예요. 날마다 다시 줄을 세워요. 줄어든 꾀도 숨기지 않아요.' : '아직 하루밖에 안 지나서 꾀 차례대로 놓았어요. 하루가 더 지나면 많이 늘어난 꾀가 맨 위로 가요.';
  const T36st = rows36.length ? T36S.st : 'none';
  for (const width of [390, 320]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx);
    const p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    p.on('console', m => { if (m.type() === 'error' && !BG.hold(m)) errs.push(m.text().slice(0, 200)); });
    const W = '㉓ 정산 [' + width + '] ';
    await open(p, '#/r/t');
    pageRules(await measure(p), W);
    const g = await p.evaluate(() => { const txt = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), main = document.querySelector('#su main.sj-page[data-page="settle"]'), sec = main?.querySelector('section.sj-st36');
      return {main: !!main, h1: txt(document.querySelector('#su h1')), tab: txt(document.querySelector('#su .sj-tabs a[aria-current="page"]')),
        money: [...(main?.querySelectorAll('section.sj-ph dl.sj-money dd') ?? [])].map(txt), res: txt(main?.querySelector('section.sj-ph .sj-res-big b')), sh: txt(main?.querySelector('section.sj-ph .sj-res-big .sj-shp')), resSt: main?.querySelector('section.sj-ph .sj-res-big')?.getAttribute('data-st') ?? '',
        cap: txt(main?.querySelector('section.sj-ph p.sj-note')), rule: txt(sec?.querySelector('.sj-rule')), loss: txt(sec?.querySelector('.sj-loss')),
        rows: [...(sec?.querySelectorAll('ol.sj-stl > li.sj-str') ?? [])].map(li => [li.getAttribute('data-k'), txt(li.querySelector('.sj-stk')), txt(li.querySelector('.sj-stv > span:first-child')), txt(li.querySelector('.sj-stv .sj-res > span')), txt(li.querySelector('.sj-stv .sj-shp')), li.querySelector('a.sj-sta')?.getAttribute('href') ?? '', txt(li.querySelector('.sj-stn'))]),
        tot: [txt(sec?.querySelector('.sj-sttot > b')), txt(sec?.querySelector('.sj-sttot > span:not(.sj-res)')), txt(sec?.querySelector('.sj-sttot .sj-res > span')), txt(sec?.querySelector('.sj-sttot .sj-shp'))],
        old: document.querySelectorAll('#su .su-hero, #su .st-kinds, #su .st-ovl, #su .st-inds, #su .st-cos, #su .bk-days, #su .su-top, #su .su-tabs').length,
        text: main?.innerText ?? ''}; });
    check(g.main && g.h1 === '서른여섯 꾀 돈 셈' && g.tab === '기록' && g.old === 0, W + '손자병법 판 정산 쪽(주문 1115-2328) — 큰 제목 · 아래 탭 「기록」 켜짐(주문 1124-1942 — 정산은 기록 탭 안 갈래) · 옛 정산 판(여덟 묶음 · 겹친 곳 · 업종 · 회사 표) 0', JSON.stringify({main: g.main, h1: g.h1, tab: g.tab, old: g.old}));
    check(okD && JSON.stringify(g.money) === JSON.stringify([wonM(T36S.cost), rows36.length ? wonM(T36S.val) : '아직 산 적이 없어요']) && g.res === resW(rows36.length ? T36S : null) && g.sh === (SHM[T36st] ?? '·') && g.resSt === T36st,
      W + '맨 위 — 서른여섯 꾀 산 돈 · 지금 · 늘었나 줄었나(모양 + 글) = 장부에서 따로 셈', JSON.stringify({money: g.money, res: g.res, sh: g.sh, st: g.resSt}));
    check(okD && g.cap === capW36, W + '맨 위 작은 줄 — 첫날 · 산 셈 수 · 고른 날 수 · 못 센 수 · 값까지 날(숨기지 않음)', JSON.stringify([g.cap, capW36]));
    check(g.rule === ruleW36 && g.loss === lossW36, W + '차례 까닭 · 손실 먼저 한 줄(주문 1114-0922 「손실을 보지 않게 최우선」) — 줄어든 꾀 수 · 가장 많이 줄어든 꾀', JSON.stringify({rule: g.rule, loss: [g.loss, lossW36]}));
    const rOk = g.rows.length === 36 && g.rows.every((r, i) => JSON.stringify(r.slice(0, 5)) === JSON.stringify(rowsW[i]) && r[5] === '#/k/' + rowsW[i][0] && r[6] === String(i + 1));
    check(okD && rOk, W + '꾀마다 서른여섯 줄 — 수익이 높은 차례(본질 8번 · 같으면 꾀 차례 · 하루치 · 산 셈 없음은 맨 아래) · 이름 · 산 돈 · 늘었나 줄었나 · 모양 · 누르면 그 꾀 쪽 = 따로 셈',
      JSON.stringify({n: g.rows.length, bad: g.rows.map((r, i) => (JSON.stringify(r.slice(0, 5)) === JSON.stringify(rowsW[i]) ? null : [r.slice(0, 5), rowsW[i]])).filter(Boolean).slice(0, 2)}).slice(0, 400));
    check(JSON.stringify(g.tot) === JSON.stringify(['모두', '산 돈 ' + wonM(T36S.cost), resW(rows36.length ? T36S : null), SHM[T36st] ?? '·']), W + '맨 아래 모두 = 서른여섯 줄 합 = 맨 위', JSON.stringify(g.tot));
    const plain = [...new Set(rows36.map(r => r.name))].sort((a, b) => b.length - a.length).reduce((t, n) => t.split(n).join(''), g.text);
    check(!plain.includes('%') && !/[A-Za-z]/.test(plain) && !/불장|꽃이 될|돈이 몰|조용한데 힘이|1 · 2 · 3등/.test(plain), W + '「%」 · 영어 글자 · 옛 묶음 이름(불장 · 꽃이 될 · 돈이 몰리는 · 조용한 힘 · 1 · 2 · 3등) 0', (plain.match(/.{0,12}(%|[A-Za-z]+|불장|꽃이 될|돈이 몰|조용한데 힘이|1 · 2 · 3등).{0,12}/) ?? [''])[0]);
    check(!errs.length, W + '화면 오류 0', errs.slice(0, 3).join(' / '));
    await ctx.close();
  }
}
{ // ㉔ 처음 쪽 모두 몇 곳 · 서른여섯 꾀(주문 1114-0004 · 사장님 2026-11-14 00:04 「36×7 이면 그 값이 나오잖아 지금 28 곳으로 돼 있잖아 … 기존에 있는 불장 … 그것도 내비두고
  //   또 거기다 36 까지라 그 종류별로 다 모아가지고 그 총 개수를 정리 하란 말이야」 · 00:07 「맞아」 — docs/design/s36-2026-11-13/order-0004.txt)
  //   가) 자료 su/data/su21-s36.json — 꼴 · 꾀 서른여섯(g01 ~ g36 차례) · 꾀마다 일곱까지 · 번호 · 이름 · 판 날 = 21곳 판 날
  //   나) #/(390 · 320) — 이 검사가 자료에서 따로 셈: 머리 큰 값 = 오늘 이름이 오른 회사(지금 · 될 듯 · 꾀 칸에서 겹침을 뺀 수 — 주문 1114-1306 ⑤) · 구슬 아래 회사 수 한 줄 + 칸 수 풀이 세 줄 · 그림 아래 꾀 칸(갈래 여섯 · 꾀 서른여섯 · 회사 = 자료 · 누르면 그 회사 쪽) · 정산 고리
  const T36 = await J('/su/data/su21.json').catch(() => null), G36 = await J('/su/data/su21-s36.json').catch(() => null);
  const K36 = Array.from({length: 36}, (_, i) => 'g' + String(i + 1).padStart(2, '0'));
  const okG = !!G36 && G36.schema === 'su21-s36-1' && JSON.stringify(G36.kinds) === JSON.stringify(K36) && K36.every(k => Array.isArray(G36.lists?.[k]) && G36.lists[k].length <= 7 && G36.lists[k].every(c => /^[0-9A-Z]{6}$/.test(c?.code ?? '') && typeof c.name === 'string' && c.name.length > 0) && typeof G36.name?.[k] === 'string' && typeof G36.han?.[k] === 'string' && typeof G36.say?.[k] === 'string');
  // 꾀 수는 21곳 판(su21.json s36n — 같은 셈) · 꾀 칸은 그 판과 같은 날 · 같은 수일 때만(옛 판이면 꾀 칸 · 두 줄 없음)
  const SN = T36?.s36n && typeof T36.s36n === 'object' && K36.every(k => Number.isInteger(T36.s36n[k]) && T36.s36n[k] >= 0) && Object.keys(T36.s36n).length === 36 ? T36.s36n : null;
  const same = !!SN && okG && G36.asOf?.board === T36?.asOf?.board && K36.every(k => G36.lists[k].length === SN[k]);
  check(!SN || same, '㉔ 서른여섯 꾀 자료 — 꼴 · 꾀 서른여섯 차례 · 꾀마다 일곱까지 · 판 날 = 21곳 판 날 · 꾀마다 수 = 21곳 판 s36n', JSON.stringify({sn: !!SN, ok: okG, board: G36?.asOf?.board ?? null, t21: T36?.asOf?.board ?? null, n: okG ? K36.map(k => G36.lists[k].length).join('') : null}));
  const n7 = k => Math.min(7, (T36?.lists?.[k] ?? []).length), FILT36 = !!T36?.strict && T36.strict.mode !== 'mark';
  const N28 = (FILT36 ? ['hot', 'bloom', 'money'].reduce((a, k) => a + (T36?.lists?.[k] ?? []).length, 0) : 21) + n7('quiet'), N21 = ['hotNext', 'bloomNext', 'moneyNext'].reduce((a, k) => a + n7(k), 0);
  const N36 = SN ? K36.reduce((a, k) => a + Math.min(7, SN[k]), 0) : 0, ALL36 = N28 + N21 + N36;
  // 오늘 이름이 오른 회사(주문 1114-1306 ⑤ · 점검 A3 — 칸마다 센 수(ALL36 칸)를 회사 수처럼 부르지 않음) — 묶음마다 앞 일곱 칸의 회사 번호를 모아 겹침을 뺀 수(이 검사가 따로 셈 · 꾀 칸 자료가 맞지 않으면 지금 · 될 듯 칸만)
  const CO7 = ['hot', 'bloom', 'money', 'quiet', 'hotNext', 'bloomNext', 'moneyNext'].flatMap(k => (T36?.lists?.[k] ?? []).slice(0, 7));
  const coOf = xs => new Set(xs.map(c => c?.code).filter(c => /^[0-9A-Z]{6}$/.test(c ?? ''))).size, CO49 = coOf(CO7), CO36 = same ? coOf([...CO7, ...K36.flatMap(k => G36.lists[k].slice(0, 7))]) : CO49;
  // su21.json co36(첫 칠함에 바로 그리는 회사 수 — su21.py 가 같은 셈으로 둠 · 주문 1114-1306) = 이 검사가 따로 센 수(꾀 칸 자료가 같은 날일 때) · 없으면 옛 자료(첫 칠함은 「…」 뒤 채움)
  check(T36?.co36 == null || !same || T36.co36 === CO36, '㉔ 자료 회사 수 co36 = 따로 센 오늘 이름이 오른 회사 수(첫 화면 큰 값을 바로 그림 · 주문 1114-1306 ⑤)', JSON.stringify({co36: T36?.co36 ?? null, want: CO36, same}));
  // 손자병법 형세(주문 1114-0922 · 사장님 2026-11-14 08:22 「요즘 주식시장을 병법으로 빚대서 첫페이지에 상황보고를 하고 / 이런 상황일 때 / 살아남을수 있는 전술들을 / 자동으로 배열을 위에서 아래로 해 /
  //   손실을 보지 않게 최우선에 두며 그다음이 수익이다」) — su21.json sun: 땅 = 숫자로 다시 읽은 땅(이 검사가 따로) · 꾀 차례 = 덜 잃은 차례(잃은 몫 → 잃은 주 평균 → 가장 크게 잃은 주 → 평균 → 꾀 차례 · 셀 날 0 은 맨 뒤)
  const SUN = T36?.sun ?? null, LANDN = {fall: '내리는 시장', shake: '흔들리는 시장', rise: '오르는 시장', narrow: '쏠린 시장', calm: '잔잔한 시장'};
  const landOf = m => { const b = m.up / m.n; return b < 0.4 && m.mid < 0 ? 'fall' : Number.isFinite(m.shake) && m.shake >= 1.5 ? 'shake' : b > 0.6 && m.mid > 0 ? 'rise' : m.mean > 0 && b <= 0.5 ? 'narrow' : 'calm'; };
  const keyS = r => (!r.n ? [1, 0, 0, 0, 0, r.k] : [0, Math.round(r.lose / r.n * 1000) / 1000, -r.avgLoss, -r.worst, -r.avg, r.k]);
  const cmpS = (a, b) => { const x = keyS(a), y = keyS(b); for (let i = 0; i < x.length; i++) { if (x[i] < y[i]) return -1; if (x[i] > y[i]) return 1; } return 0; };
  const okSunD = !!SUN && SUN.rule === 'sun-v1' && SUN.land in LANDN && SUN.name === LANDN[SUN.land] && Number.isInteger(SUN.m?.n) && SUN.m.n > 0 && Number.isInteger(SUN.m?.up) && SUN.m.up <= SUN.m.n
    && Array.isArray(SUN.rank) && SUN.rank.length === 36 && new Set(SUN.rank.map(r => r.k)).size === 36 && SUN.rank.every(r => K36.includes(r.k) && Number.isInteger(r.n) && r.n >= 0 && (!r.n || (Number.isInteger(r.lose) && r.lose >= 0 && r.lose <= r.n && Number.isFinite(r.avgLoss) && r.avgLoss <= 0 && Number.isFinite(r.worst) && Number.isFinite(r.avg))));
  const sunBad = !SUN ? [] : [!okSunD && '꼴', okSunD && landOf(SUN.m) !== SUN.land && '땅 ≠ 숫자(' + landOf(SUN.m) + ')', okSunD && SUN.rank.some((r, i) => i && cmpS(SUN.rank[i - 1], r) > 0) && '차례 ≠ 덜 잃은 차례',
    okSunD && SUN.hist && !(Number.isInteger(SUN.hist.days) && SUN.hist.days > 0 && Number.isInteger(SUN.hist.same) && SUN.hist.same <= SUN.hist.days && SUN.rank.every(r => r.n <= (SUN.hist.all ? SUN.hist.days : SUN.hist.same))) && '센 날 수'].filter(Boolean);
  check(!sunBad.length, '㉔ 손자병법 형세 자료(주문 1114-0922) — 땅 = 숫자로 다시 읽은 땅 · 꾀 서른여섯 덜 잃은 차례(잃은 몫 → 잃은 주 평균 → 가장 크게 잃은 주 → 평균) · 센 날 수', JSON.stringify({sun: !!SUN, bad: sunBad, land: SUN?.land ?? null, top: (SUN?.rank ?? []).slice(0, 3).map(r => r.k)}));
  const HOME36 = 3; // 첫 쪽 꾀 칸 수(주문 1117-1120 · 사장님 2026-11-17(마카오) 10:20 「어 변경해」 — 샘플 다처럼 첫 쪽은 꾀 셋 · 「서른여섯 꾀 모두 보기」는 꾀 탭 #/k)
  const ORD36 = okSunD && !sunBad.length ? SUN.rank.map(r => r.k) : K36, RK36 = okSunD && !sunBad.length ? Object.fromEntries(SUN.rank.map((r, i) => [r.k, {...r, i: i + 1}])) : {};
  const KNs = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열'], w100 = r => (100 * (1 + r)).toFixed(1).replace(/\.0$/, '') + '원';
  const lose10W = r => (!r.lose ? '한 번도 잃지 않았어요.' : Math.round(r.lose / r.n * 10) ? '열 번 가운데 ' + KNs[Math.round(r.lose / r.n * 10)] + ' 번 잃었어요.' : '잃은 때가 열 번에 한 번도 안 돼요.');
  const recW = r => (!r ? '' : !r.n ? '사고판 양이 적혀 있지 않아서 지난 기록을 세지 못했어요.' : lose10W(r) + ' ' + r.n + '번 가운데 ' + r.lose + '번이에요.');
  // 며칠째(주문 1114-0151 「지금 이렇게 301 게 이게 며칠째 이렇게 됐는지도 좀 기록 하게 해 봐」) — 꾀마다 회사 · 조용한 힘 일곱에 days(1 넘는 정수) · found(기록 첫날 ~ 판 날) · since
  const DAYz = /^\d{4}-\d{2}-\d{2}$/, runOk = (c, from) => c.days == null || (Number.isInteger(c.days) && c.days >= 1 && DAYz.test(c.found ?? '') && c.found <= (T36?.asOf?.board ?? '') && (!from || c.found >= from) && typeof c.since === 'boolean');
  const allC = okG ? K36.flatMap(k => G36.lists[k]) : [], QL36 = (T36?.lists?.quiet ?? []).slice(0, 7);
  check(allC.every(c => runOk(c, G36.daysFrom)) && QL36.every(c => runOk(c, T36?.quietDays?.from)),
    '㉔ 며칠째 자료(주문 1114-0151) — 꾀마다 회사 · 조용한 힘 일곱 · 1 넘는 정수 · 첫 발견 = 기록 첫날 ~ 판 날(장부에 그날 기록이 없으면 며칠째 없음)', JSON.stringify({bad: allC.filter(c => !runOk(c, G36?.daysFrom)).slice(0, 2), q: QL36.filter(c => !runOk(c, T36?.quietDays?.from)).slice(0, 2), from: G36?.daysFrom ?? null}).slice(0, 300));
  // 한 달 꺾은선(주문 1114-0325 · 사장님 2026-11-14 03:25 「모든곳에 꺽기 그래프도 종목마다 넣어라」) — 꾀 칸 회사마다 line(판 21 마지막 값 c · 그날 마지막 값 close · 판 날 date — 42칸과 같은 값)
  //   자료: 꾀 칸 회사 모두 line 이 있음 · 값이 맞는 회사(c 21개 · 끝 = close · 판 날 = 꾀 칸 판 날)가 꾀 칸 회사의 95 넘게(아니면 셈 · 판이 고장)
  const LINE36 = okG && G36.line && typeof G36.line === 'object' ? G36.line : {};
  const spW36 = c => { const v = LINE36[c?.code]; return v && Array.isArray(v.c) && v.c.length === 21 && v.c.every(x => Number.isFinite(x) && x > 0) && Number.isFinite(v.close) && v.close === v.c[20] && v.date === G36?.asOf?.board ? v.c : null; };
  const chips36 = okG ? K36.flatMap(k => G36.lists[k].slice(0, 7)) : [], spN36 = chips36.filter(spW36).length;
  check(!same || (chips36.every(c => c.code in LINE36) && spN36 * 100 >= chips36.length * 95),
    '㉔ 꾀 칸 한 달 꺾은선 자료(주문 1114-0325) — 회사마다 line · 판 21 마지막 값 · 끝 = 그날 마지막 값 · 판 날 = 꾀 칸 판 날', JSON.stringify({chips: chips36.length, line: Object.keys(LINE36).length, ok: spN36, miss: chips36.filter(c => !(c.code in LINE36)).slice(0, 3).map(c => c.name)}));
  // 겹친 곳(주문 1114-0802 · 사장님 2026-11-14 08:02 「… 그중에서 36개 정도 겹치는 그 종목을 별도로 또 … 또 폴더 또 만들어 그래도 똑같이 만들어」 · 08:06 「맞아」)
  //   첫 화면 마흔세 묶음(지금 셋 · 될 듯 셋 · 조용한 힘 · 꾀 서른여섯 — 묶음마다 앞 일곱) 가운데 세 묶음 이상에 든 회사 · 많이 든 차례 · 같으면 첫 화면에서 먼저 나온 차례 — 이 검사가 따로 셈
  const OVO = ['hot', 'bloom', 'money', 'hotNext', 'bloomNext', 'moneyNext', 'quiet', ...K36];
  const ovW = (() => { if (!same) return null; const first = new Map(), ins = new Map(); let pos = 0;
    for (const k of OVO) for (const c of (K36.includes(k) ? G36.lists[k] : T36?.lists?.[k] ?? []).slice(0, 7)) { const code = c?.code; if (!first.has(code)) first.set(code, pos); pos++; if (!ins.has(code)) ins.set(code, []); if (!ins.get(code).includes(k)) ins.get(code).push(k); }
    return [...ins].filter(([, v]) => v.length >= 3).sort((a, b) => b[1].length - a[1].length || first.get(a[0]) - first.get(b[0])).map(([code, v]) => ({code, n: v.length, in: v})); })();
  const OVL = same && G36.ovl && Array.isArray(G36.ovl.list) ? G36.ovl : null, OVLL = OVL?.list ?? [];
  check(!same || (!!OVL && OVL.need === 3 && OVL.groups === 43 && JSON.stringify(OVL.order) === JSON.stringify(OVO) && JSON.stringify(OVLL.map(x => ({code: x.code, n: x.n, in: x.in}))) === JSON.stringify(ovW)
      && OVLL.every(x => typeof x.name === 'string' && x.name.length > 0 && x.code in LINE36) && OVLL.every(c => runOk(c, OVL.daysFrom))),
    '㉔ 겹친 곳 자료(주문 1114-0802) — 마흔세 묶음 가운데 세 묶음 이상 · 많이 든 차례(같으면 첫 화면 먼저) = 이 검사가 따로 센 것 · 회사마다 한 달 값 · 며칠째', JSON.stringify({n: OVLL.length, want: ovW?.length ?? null, top: OVLL.slice(0, 3).map(x => x.name + ' ' + x.n), first: (ovW ?? []).slice(0, 3).map(x => x.code + ' ' + x.n)}).slice(0, 400));
  const ovSpN = OVLL.filter(spW36).length;
  R.m.s36 = {all: ALL36, now: N28, next: N21, s36: N36, sn: !!SN, same, empty: okG ? K36.filter(k => !G36.lists[k].length) : null, data: G36?.asOf?.data ?? null, sp: {want: spN36, chips: chips36.length},
    ovl: {n: OVLL.length, sp: ovSpN, top: OVLL.slice(0, 3).map(x => x.n), days: OVLL.map(c => c.days ?? null).filter(Boolean).slice(0, 3), from: OVL?.daysFrom ?? null},
    days: {from: G36?.daysFrom ?? null, max: Math.max(0, ...allC.map(c => c.days ?? 0)), n2: allC.filter(c => (c.days ?? 0) >= 2).length, q: QL36.map(c => c.days ?? null), qFrom: T36?.quietDays?.from ?? null}};
  // ㉘ 세 거름 · 꾀 뜻 · 큰 갈래(주문 1116-1539 · 사장님 2026-11-16(마카오) 14:39 「몬테카를로 … 10번 … 일곱 가지를 필터링 … 말이 같아야 될 거 아니야」 · 주문 1116-1601 15:01 「큰 테마 … 1~5위 … 평균 퍼센트」) — 이 검사가 자료에서 따로 셈
  //   가) 거른 법 s36-v2(흉내 내 보기 200번씩 10번 · 소거 열 가지 · 꾀 뜻 일곱 가지) · 꾀마다 걸러진 수(셋 다 ≤ 하나하나 · 고른 곳 = 셋 다와 7 가운데 작은 것 = 목록 수) · 빈 꾀 = 꾀 뜻에 맞는 곳 없음(채우지 않음)
  //   나) 꾀 뜻 = 고른 회사 — 한 달 값 21개(꾀 칸 꺾은선 = 꾀를 고른 값)로 잴 수 있는 꾀마다(한 달 · 닷새 · 오늘 방향 · 스무 날 높낮이) 고른 곳이 모두 맞음
  //   다) 큰 갈래 다섯 — 고른 회사를 갈래(ind)로 모아 회사가 많은 차례(같으면 꾀 답에 나온 번 · 이름) · 한 달 100원이 평균(넷째 자리) · 오른 곳 · 내린 곳 · 회사(나온 번 · 번호 차례) · 갈래 이름 영어 0
  const PICK28 = 's36-v4', P28 = same ? G36.pick ?? null : null, v2 = P28?.rule === PICK28, NONE28 = '꾀 뜻에 맞는 곳이 없어 고르지 않음'; // v2 = 지금 거른 법(주문 1116-2134 부터 s36-v3 — 세 거름은 그대로 · 차례 = 꾀 점수)
  const FUN28 = k => { const f = v2 ? G36.funnel?.[k] : null, L = same ? G36.lists[k] : null;
    return f && ['n', 'cut', 'mean', 'mc', 'all', 'k'].every(x => Number.isInteger(f[x]) && f[x] >= 0) && f.all <= Math.min(f.cut, f.mean, f.mc) && Math.max(f.cut, f.mean, f.mc) <= f.n && f.k === Math.min(7, f.all) && Array.isArray(L) && L.length === f.k ? f : null; };
  const volMiss28 = k => G36?.by?.[k] === 'vol' && /거래량/.test(G36?.why?.[k] ?? '') && !G36.lists[k].length;
  const funBad = !same || !v2 ? [] : K36.filter(k => !(FUN28(k) || volMiss28(k)) || (!G36.lists[k].length && !(G36.why?.[k] === NONE28 || volMiss28(k))));
  check(!same || (v2 && P28.runs === 10 && P28.paths === 200 && Array.isArray(P28.cut) && P28.cut.length === 10 && P28.cut.every(t => typeof t === 'string' && t && !/[A-Za-z%]/.test(t)) && Array.isArray(P28.angles) && P28.angles.length === 7 && !funBad.length),
    '㉘ 세 거름 자료(주문 1116-1539 · 1116-2134 · 1207-1347) — 거른 법 s36-v4(흉내 내 보기 200번씩 10번 · 소거 열 가지 · 꾀 뜻 일곱 가지) · 꾀마다 걸러진 수 · 고른 곳 = 셋 다와 7 가운데 작은 것 = 목록 수 · 빈 꾀는 채우지 않음', JSON.stringify({rule: P28?.rule ?? null, runs: P28?.runs ?? null, paths: P28?.paths ?? null, bad: funBad.slice(0, 4)}));
  const mm28 = c => { const v = spW36(c); if (!v) return null; let st = 0; for (let i = 20; i > 0 && v[i] > v[i - 1]; i--) st++; const w20 = v.slice(1);
    return {r20: v[20] / v[0] - 1, r5: v[20] / v[15] - 1, r5p: v[15] / v[10] - 1, r1: v[20] / v[19] - 1, r1p: v[19] / v[18] - 1, up: w20.filter((x, i) => x > v[i]).length, hi: Math.max(...w20), lo: Math.min(...w20), st, v}; };
  const COND28 = {g01: x => x.r20 > 0, g02: x => x.r5 > 0, g03: x => x.r20 > 0, g04: x => x.r5 > 0, g06: x => x.r1 > 0 && x.r1p < 0, g07: x => x.r1 > 0, g08: x => Math.abs(Math.log(1 + x.r20)) < 0.05,
    g10: x => x.r20 > 0 && x.r5 < 0, g11: x => x.r5 < 0, g12: x => x.up >= 11, g14: x => x.v[20] >= 1.05 * x.lo, g16: x => x.r20 < 0, g17: x => x.r5p > 0 && x.r5 > x.r5p,
    g24: x => x.r5 > 0, g26: x => x.r20 >= 0, g28: x => x.r20 > 0 && x.v[20] >= 0.97 * x.hi, g29: x => x.r5 > 0, g31: x => x.r1 > 0, g32: x => x.r20 >= 0, g34: x => x.r1 < 0, g35: x => x.r1 > 0 && x.st >= 2, g36: x => x.r20 < 0};
  const mmBad = []; let mmN = 0;
  if (same && v2) for (const k of K36) { const fn = COND28[k]; if (!fn) continue; for (const c of G36.lists[k]) { const x = mm28(c); if (!x) continue; mmN++; if (!fn(x)) mmBad.push(k + ' ' + c.name); } }
  check(!same || !v2 || !mmBad.length, '㉘ 꾀 뜻 = 고른 회사(주문 1116-1539 「말이 같아야」) — 한 달 값으로 잴 수 있는 꾀 ' + Object.keys(COND28).length + '가지 · 고른 곳마다 꾀 뜻(한 달 · 닷새 · 오늘 방향 · 스무 날 높낮이)에 맞음 · 어긋남 0', JSON.stringify({n: mmN, bad: mmBad.slice(0, 4)}));
  // 라) 꾀 점수(주문 1116-2134 · 사장님 2026-11-16(마카오) 20:34 「이 방정식을 36걔 병법에 올려라 각 방에 맞게 … 이헎개 해서 찾아낸 종목이라고 하라」)
  //   여섯 식 · 꾀마다 섞은 식 = 화면 바탕 글(su-sonja-36.js EQ36 · MIX36) · 꾀마다 수학 하나 이상 + 정서 하나 이상 · 고른 곳마다 꾀 점수 = 식마다 차례(큰 곳 그대로 · 작은 곳 1 − 차례)의 평균 · 목록 = 점수 높은 차례
  //   꺾은선(꾀를 고른 값)으로 잴 수 있는 식 값(한 달 · 닷새 · 하루 · 어제 오름 · 들뜸 · 한 달 흔들림 · 한 달 폭 · 바닥에서 오름 · 오른 날 수) = 이 검사가 따로 셈(꾀를 고른 날 = 판 날일 때)
  const MX28 = same && v2 && G36.mix?.rule === 'mix-v2' ? G36.mix : null, mxBad = []; let mxN = 0; // 식마다 무게(주문 1207-1347 · 새 방식)
  if (same && v2) {
    if (!MX28) mxBad.push('mix 없음');
    else {
      const EQ = MX28.eq, RC = MX28.recipe, lineOk = G36.asOf?.data === G36.asOf?.board;
      if (JSON.stringify(EQ) !== JSON.stringify(S36C.EQ36)) mxBad.push('식 글 ≠ 바탕 글');
      if (JSON.stringify(RC) !== JSON.stringify(S36C.MIX36)) mxBad.push('섞은 식 ≠ 바탕 글');
      for (const k of K36) {
        const mx = RC?.[k];
        if (!Array.isArray(mx) || !mx.length || !mx.every(([e, d, w]) => Array.isArray(EQ?.[e]) && (d === 1 || d === -1) && w > 0) || !mx.some(([e]) => EQ[e][0] === '수학') || !mx.some(([e]) => EQ[e][0] === '정서')) { mxBad.push(k + ' 섞은 식'); continue; }
        let prev = Infinity;
        for (const c of G36.lists[k]) {
          const r = MX28.val?.[k]?.[c.code];
          if (!Array.isArray(r) || r.length !== 3 || !Array.isArray(r[1]) || !Array.isArray(r[2]) || r[1].length !== mx.length || r[2].length !== mx.length) { mxBad.push(k + ' ' + c.name + ' 값 없음'); break; }
          const sc = mx.reduce((a, [, d, w], i) => a + w * (d > 0 ? r[1][i] : 1 - r[1][i]), 0) / mx.reduce((a, [, , w]) => a + w, 0); // 무게로 더한 값 ÷ 무게 합(주문 1207-1347)
          if (!(Math.abs(sc - r[0]) < 2e-4) || !r[1].every(q => q >= 0 && q <= 1)) mxBad.push(k + ' ' + c.name + ' 점수');
          if (r[0] > prev + 1e-9) mxBad.push(k + ' 차례'); prev = r[0];
          const v = lineOk ? spW36(c) : null; if (!v) continue; mxN++;
          const lr = v.slice(1).map((x, i) => Math.log(x / v[i])), m20 = lr.reduce((a, x) => a + x, 0) / 20, w = v.slice(1);
          const W = {r20: Math.log(v[20] / v[0]), r5: Math.log(v[20] / v[15]), r1: lr[19], r1p: lr[18], jump: Math.max(...lr), v20: Math.sqrt(lr.reduce((a, x) => a + (x - m20) ** 2, 0) / 20),
            up: lr.filter(x => x > 0).length, w20: (Math.max(...w) - Math.min(...w)) / (w.reduce((a, x) => a + x, 0) / 20), reb: Math.log(v[20] / Math.min(...w))};
          mx.forEach(([e], i) => { if (e in W && !(Math.abs(W[e] - r[2][i]) <= (e === 'up' ? 0 : 3e-3))) mxBad.push(k + ' ' + c.name + ' ' + e); });
        }
      }
    }
  }
  check(!same || !v2 || !mxBad.length, '㉘ 꾀 점수 자료(주문 1116-2134) — 여섯 식 · 꾀마다 섞은 식 = 화면 바탕 글 · 수학 하나 이상 + 정서 하나 이상 · 고른 곳 점수 = 식마다 차례의 평균 · 점수 높은 차례 · 꺾은선으로 잴 수 있는 식 값 = 이 검사가 따로 셈', JSON.stringify({n: mxN, bad: mxBad.slice(0, 4)}));
  const IND28 = same && G36.ind && typeof G36.ind === 'object' ? G36.ind : null, cmpS28 = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
  const thW = (() => { if (!same || !v2) return null; const hit = new Map();
    for (const k of K36) for (const c of G36.lists[k]) hit.set(c.code, (hit.get(c.code) ?? 0) + 1);
    const by = new Map(); for (const code of hit.keys()) { const gn = IND28?.[code]; if (typeof gn !== 'string' || !gn || /[A-Za-z%]/.test(gn)) return {bad: code}; if (!by.has(gn)) by.set(gn, []); by.get(gn).push(code); }
    const rows = [...by].map(([name, cs]) => { const rr = cs.map(code => { const v = LINE36[code]?.c; return Array.isArray(v) && v.length === 21 && v.every(x => Number.isFinite(x) && x > 0) ? v[20] / v[0] : null; }).filter(x => x !== null);
      cs.sort((a, b) => hit.get(b) - hit.get(a) || cmpS28(a, b));
      return {name, n: cs.length, hits: cs.reduce((a, c) => a + hit.get(c), 0), avg: rr.length ? rr.reduce((a, x) => a + x, 0) / rr.length : null, up: rr.filter(x => x > 1).length, dn: rr.filter(x => x < 1).length, m: rr.length, codes: cs}; });
    rows.sort((a, b) => b.n - a.n || b.hits - a.hits || cmpS28(a.name, b.name));
    return rows.slice(0, 5); })();
  const TH28 = same && G36.themes?.rule === 'themes-v1' && Array.isArray(G36.themes.rows) ? G36.themes.rows : null;
  const thSame = Array.isArray(thW) && !!TH28 && TH28.length === thW.length && TH28.every((r, i) => { const w = thW[i];
    return r.name === w.name && r.n === w.n && r.hits === w.hits && r.up === w.up && r.dn === w.dn && r.m === w.m && JSON.stringify(r.codes) === JSON.stringify(w.codes) && (w.avg === null ? r.avg === null : Number.isFinite(r.avg) && Math.abs(r.avg - w.avg) < 1.5e-4); });
  check(!same || !v2 || thSame, '㉘ 큰 갈래 다섯 자료(주문 1116-1601) — 고른 회사를 갈래로 모아 회사가 많은 차례(같으면 꾀 답에 나온 번 · 이름) · 한 달 100원이 평균 · 오른 곳 · 내린 곳 · 회사 차례 = 이 검사가 따로 센 것 · 갈래 이름 영어 0',
    JSON.stringify({got: (TH28 ?? []).map(r => r.name + ' ' + r.hits + '/' + r.n), want: Array.isArray(thW) ? thW.map(r => r.name + ' ' + r.hits + '/' + r.n) : thW}).slice(0, 400));
  R.m.s36.pick = {rule: P28?.rule ?? null, empty: same ? K36.filter(k => !G36.lists[k].length).length : null, mm: {n: mmN, bad: mmBad.length}, mix: {n: mxN, bad: mxBad.length}, themes: (TH28 ?? []).map(r => r.name + ' ' + r.hits)};
  for (const width of [390, 320]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx);
    const p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    p.on('console', m => { if (m.type() === 'error' && !BG.hold(m)) errs.push(m.text().slice(0, 200)); });
    const W = '㉔ 꾀 탭 [' + width + '] '; // 주문 1129-1955(사장님 2026-11-29(서울) 19:55 승인 — 첫 쪽 「서른여섯 꾀」를 꾀 탭으로) — 형세 · 꾀 칸은 꾀 탭(#/k) 차례 몸 바로 아래 · 「여러 꾀가 고른 회사」 바로 위
    await open(p, '#/'); // 첫 쪽에는 그 칸 0 · 옛 칸 0(병법 서른여섯만 — 주문 1115-1843)
    const g1 = await p.evaluate(() => { const txt = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), main = document.querySelector('#su main.sj-page');
      return {big: txt(main?.querySelector('.sj-count .sj-big')), tot: txt(main?.querySelector('.sj-count .sj-mean span')), tab: txt(document.querySelector('#su .sj-tabs a')), page: main?.getAttribute('data-page') ?? '',
        gone: document.querySelectorAll('#su main.sj-page > section.sj-sun, #su main.sj-page > section.sj-s36, #su .sj-cover, #su li.sj-tk').length,
        qd: [...(main?.querySelectorAll('a.sj-row[data-k="quiet"]') ?? [])].map(a => [a.getAttribute('data-code'), a.querySelector('.sj-qd')?.textContent ?? ''])}; });
    check(g1.page === 'sonja' && g1.gone === 0, '㉔ 처음 쪽 [' + width + '] 표지 · 형세 · 서른여섯 꾀 칸 0(주문 1129-1955 — 꾀 탭으로 옮김 · 지우지 않음)', JSON.stringify(g1).slice(0, 200));
    await open(p, '#/k');
    // 손자병법 첫 쪽(주문 1115-1706 — 빈 파일에서 새로 씀 · 샘플 사 「화제와 도장」) — 같은 자료 · 같은 말을 새 판의 자리에서 읽음(옛 그림 칸 · 구슬 대신)
    //   큰 값 = .sj-count .sj-big · 칸 수 풀이 = .sj-count .sj-mean · 꾀 칸 = section.sj-s36(형세 보고 바로 아래) · 형세 = section.sj-sun(표지 바로 아래) · 꾀 = li.sj-tk · 회사 단추 = a.sj-chip · 겹친 곳 = .sj-ov · 조용한 힘 며칠째 = .sj-qd
    if (same) await p.waitForFunction(() => document.querySelector('#su main.sj-page > section.sj-s36:not(.sj-wait)'), null, {timeout: 15000}).catch(() => {}); // 꾀 칸은 첫 칠함 뒤에 받음
    await p.waitForFunction(() => !(document.querySelector('#su .sj-count .sj-big')?.textContent ?? '').includes('…'), null, {timeout: 15000}).catch(() => {}); // 큰 값(회사 수)도 꾀 칸 자료를 받은 뒤에 채워짐
    const g = await p.evaluate(() => { const txt = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), main = document.querySelector('#su main.sj-page'), sec = main?.querySelector(':scope > section.sj-s36:not(.sj-wait)');
      const spOf = a => { const sv = a.querySelector('svg.sj-sps'), dot = sv?.querySelector('circle.sj-spe'), r = a.getBoundingClientRect(), v = sv?.getBoundingClientRect();
        return {line: sv?.querySelector('path.sj-sp1')?.getAttribute('d') ?? '', base: sv?.querySelector('path.sj-sp0')?.getAttribute('d') ?? '', dot: dot ? [+dot.getAttribute('cx'), +dot.getAttribute('cy')] : null, n: a.querySelectorAll('svg.sj-sps').length,
          lab: a.getAttribute('aria-label') ?? '', inside: !v || (v.left >= r.left - 0.5 && v.right <= r.right + 0.5 && v.top >= r.top - 0.5 && v.bottom <= r.bottom + 0.5)}; };
      return {page: main?.getAttribute('data-page') ?? '', big: txt(main?.querySelector('.sj-count .sj-big')), tab: txt(document.querySelector('#su .sj-tabs a')), title: document.title,
        tot: txt(main?.querySelector('.sj-count .sj-mean span')), bl0: txt(main?.querySelector('.sj-count .sj-bl0')), co: main?.querySelector('.sj-count .sj-huge')?.getAttribute('data-co') ?? null,
        unit: [...(main?.querySelectorAll('.sj-count .sj-pu') ?? [])].map(t => t.textContent).join(' '),
        sec: !!sec, after: !!sec && !!sec.previousElementSibling?.matches?.('section.sj-sun'), h: txt(sec?.querySelector('h2.sj-h2')), lead: txt(sec?.querySelector('.sj-lead')), day: txt(sec?.querySelector('.sj-dayl')),
        sets: 0, go: sec?.querySelector('a.sj-go:not(.sj-all):not(.sj-pkgo)')?.getAttribute('href') ?? null, pk: sec?.querySelector('a.sj-go.sj-pkgo')?.getAttribute('href') ?? null /* 여러 꾀가 고른 회사 고리(주문 1120-0950)는 정산 고리 앞에 있음 — 따로 봄 */ /* 정산 고리 — 「서른여섯 꾀 모두 보기」(a.sj-go.sj-all · 주문 1117-1120)는 셈 밖 */, rule: txt(sec?.querySelector('.sj-rule')), ord: sec?.getAttribute('data-order') ?? null,
        open7: [...(sec?.querySelectorAll(':scope > ol.sj-tricks > li.sj-tk') ?? [])].map(e => e.getAttribute('data-k')), allH: sec?.querySelector(':scope > a.sj-all')?.getAttribute('href') ?? null, allT: txt(sec?.querySelector(':scope > a.sj-all > span')), fold: [...(sec?.querySelectorAll(':scope > details.sj-tmore:not([open]) li.sj-tk') ?? [])].map(e => e.getAttribute('data-k')),
        sun: (() => { const c = main?.querySelector(':scope > section.sj-sun[data-land]'); if (!c) return null; const lp = c.querySelector('figure.sj-landfig svg.ik-land'); // 먹그림(주문 1116-0118) — 깃발 열 · 디딤돌 스물
          return {first: !!c.previousElementSibling?.matches?.('section.sj-krank, section.sj-kset') && !!(c.nextElementSibling?.matches?.('section.sj-s36:not(.sj-wait)') ? c.nextElementSibling.nextElementSibling : c.nextElementSibling)?.matches?.('section.sj-pkin') /* 주문 1129-1955 — 꾀 탭 차례 몸 바로 아래 · 형세 → 꾀 칸 → 「여러 꾀가 고른 회사」(옛: 첫 쪽 표지 바로 아래) */, nextS36: c.nextElementSibling?.matches?.('section.sj-s36:not(.sj-wait)') ?? false, land: c.getAttribute('data-land'), name: txt(c.querySelector('.sj-land')), q: txt(c.querySelector('.sj-q p')), m: [...c.querySelectorAll('.sj-m li > p:first-child')].map(txt),
            ink: lp ? {land: lp.getAttribute('data-land'), up: lp.getAttribute('data-up'), upN: lp.querySelectorAll('.ik-bn.ik-up').length, dnN: lp.querySelectorAll('.ik-bn.ik-dn').length, hero: !!lp.querySelector('g')} : null,
            strip: [...(lp?.querySelectorAll('.ik-st') ?? [])].map(r => (r.classList.contains('ik-same') ? 1 : 0) + (r.classList.contains('ik-now') ? 2 : 0)), pc: txt(c.querySelector('.sj-pc')), safe: txt(c.querySelector('.sj-safe')), small: [...c.querySelectorAll('p, li, cite, b, span')].filter(e => e.textContent.trim() && parseFloat(getComputedStyle(e).fontSize) < 17).length}; })(),
        now: (() => { const c = main?.querySelector(':scope > section.sj-sun .sj-now'); if (!c) return null; const a = c.querySelector('a.sj-nowp'), r = a?.getBoundingClientRect(); // 지금 시장(주문 1118-1239)
          return {prev: (e => (e?.classList?.contains('sj-today1') ? e.previousElementSibling : e))(c.previousElementSibling)?.classList?.contains('sj-today') ?? false, // 큰 줄과 지금 시장 칸 사이 그날 하루 한 줄(주문 1130-1450)은 건넘
                  k: c.getAttribute('data-k'), open: c.getAttribute('data-open'), prov: c.getAttribute('data-prov'), head: txt(c.querySelector('.sj-nowk')), o: txt(c.querySelector('.sj-nowo')),
            ix: [...c.querySelectorAll('ul.sj-nowi > li')].map(li => [li.getAttribute('data-ix'), txt(li.querySelector('.sj-nowx')), txt(li.querySelector('.sj-nowv')), txt(li.querySelector('.sj-nowc'))]), fl: [...c.querySelectorAll('ul.sj-nowf > li')].map(li => [li.getAttribute('data-ix'), txt(li)]), f0: txt(c.querySelector('.sj-nowf0')),
            href: a?.getAttribute('href') ?? null, win: a?.getAttribute('data-win') ?? null, pick: txt(c.querySelector('.sj-nowp2')), safe: txt(c.querySelector('.sj-nows')), tap: r ? Math.round(Math.min(r.width, r.height)) : null,
            small: [...c.querySelectorAll('p, li, b, span, a, summary')].filter(e => e.textContent.trim() && getComputedStyle(e).display !== 'none' && parseFloat(getComputedStyle(e).fontSize) < 17).length}; })(),
        gs: [...(sec?.querySelectorAll('li.sj-tk') ?? [])].map(e => ({k: e.getAttribute('data-k'), n: e.getAttribute('data-n'), rk: e.getAttribute('data-rank'), h: txt(e.querySelector('.sj-tkh')), s: txt(e.querySelector('.sj-say')), none: txt(e.querySelector('.sj-tnone')), gr: txt(e.querySelector('.sj-tl')), dots: e.querySelectorAll('svg.ik-arrows .ik-ar.ik-broken').length, arrows: e.querySelector('svg.ik-arrows') ? e.querySelectorAll('svg.ik-arrows .ik-ar').length : -1, pic: e.querySelector(':scope > a.sj-tkpic svg.ik-kk')?.getAttribute('data-k') ?? null,
          cs: [...e.querySelectorAll('a.sj-chip')].map(a => [a.getAttribute('href'), txt(a.querySelector('b')), txt(a.querySelector('.sj-chipd'))]), sp: [...e.querySelectorAll('a.sj-chip')].map(spOf)})),
        qd: [...(main?.querySelectorAll('a.sj-row[data-k="quiet"]') ?? [])].map(a => [a.getAttribute('data-code'), a.querySelector('.sj-qd')?.textContent ?? '']),
        ov: (() => { const o = sec?.querySelector('.sj-ov'); if (!o) return null;
          return {after: !!o.previousElementSibling?.matches?.('details.sj-tmore, ol.sj-tricks'), oh: txt(o.querySelector('.sj-h3')), k: o.getAttribute('data-k'), n: o.getAttribute('data-n'), gh: txt(o.querySelector('.sj-ovh')), gs: txt(o.querySelector('.sj-say')),
            cs: [...o.querySelectorAll('a.sj-chip.sj-chip-ov')].map(a => [a.getAttribute('href'), txt(a.querySelector('b')), txt(a.querySelector('.sj-chipn')), txt(a.querySelector('.sj-chipd'))]), sp: [...o.querySelectorAll('a.sj-chip.sj-chip-ov')].map(spOf)}; })(),
        small: [...(sec?.querySelectorAll('a') ?? [])].filter(a => { const r = a.getBoundingClientRect(); return r.width < 47.5 || r.height < 47.5; }).length}; });
    check(g1.big === '' && g1.tot === '' && g1.tab === '오늘' && g.page === 'kkoes', W + '처음 쪽 「오늘 이름이 오른 회사」 큰 값 · 칸 수 풀이 0 · 첫 탭 「오늘」(병법 서른여섯만 — 주문 1115-1843) · 꾀 탭 = kkoes 쪽(주문 1129-1955)', JSON.stringify({big: g1.big, tot: g1.tot, tab: g1.tab, page: g.page}));
    const wantG = okG ? ORD36.slice(0, HOME36).map(k => ({k, n: String(Math.min(7, G36.lists[k].length)), rk: RK36[k] ? String(RK36[k].i) : null, h: (RK36[k] ? String(RK36[k].i) : '') + G36.name[k] + ' ' + G36.han[k] + ' · ' + Math.min(7, G36.lists[k].length) + '곳›', s: G36.say[k], gr: recW(RK36[k]), // 꾀 이름 줄을 누르면 그 꾀 쪽(주문 1115-2328 · 끝 「›」)
      dots: RK36[k]?.n && RK36[k].lose ? Math.max(1, Math.round(RK36[k].lose / RK36[k].n * 10)) : 0, arrows: RK36[k]?.n ? 10 : -1, pic: k, cs: G36.lists[k].slice(0, 7).map(c => ['#/c/' + c.code, c.name, Number.isInteger(c.days) && c.days >= 1 ? c.days + '일째' : ''])})) : []; // 꾀 그림 · 화살 열(꺾인 화살 = 잃은 몫 — 주문 1116-0118) // 며칠째(주문 1114-0151) · 덜 잃은 차례 · 지난 기록 · 잃은 몫 점(주문 1114-0922)
    const badG = wantG.map((w, i) => { const x = g.gs[i]; return x && x.k === w.k && x.n === w.n && x.rk === w.rk && x.h === w.h && x.s === w.s && x.gr === w.gr && x.dots === w.dots && x.arrows === w.arrows && x.pic === w.pic && JSON.stringify(x.cs) === JSON.stringify(w.cs) && (w.cs.length ? !x.none : !!x.none) ? null : w.k; }).filter(Boolean);
    check(same ? g.sec && g.after && g.gs.length === HOME36 && !badG.length && g.sets === 0 && JSON.stringify(g.open7) === JSON.stringify(ORD36.slice(0, HOME36)) && g.fold.length === 0 && g.allH === '#/k' && g.allT === '서른여섯 꾀 모두 보기' && g.ord === (ORD36 === K36 ? 'kind' : 'sun') : !g.sec,
      W + '형세 보고 바로 아래 꾀 셋(주문 1114-0922 · 1117-1120 샘플 다) — 덜 잃은 차례 위 셋 · 「서른여섯 꾀 모두 보기」 → 꾀 탭 · 차례 번호 · 쉬운 이름 · 꾀 이름 · 곳 수 · 지난 기록 · 잃은 몫 점 · 고르는 법 · 회사 일곱 = 자료(누르면 그 회사 쪽) · 고르지 못한 꾀는 까닭 한 줄', JSON.stringify({sec: g.sec, before: g.after, n: g.gs.length, bad: badG.slice(0, 4), sets: g.sets, open7: g.open7.length, fold: g.fold.length, all: [g.allH, g.allT], ord: g.ord}));
    // 형세 카드(주문 1114-0922) — 첫 쪽 맨 위 · 바로 아래 꾀 차례 · 땅 이름 · 손자병법 말씀 · 오른 곳 수 = 자료 · 막대 넓이 = 오른 몫 · 스무 날 띠 = 자료(같은 땅 칸 · 오늘 칸) · 안전 문장 · 글씨 17 넘음
    const up10W = okSunD && !sunBad.length ? Math.round(10 * SUN.m.up / SUN.m.n) : null; // 깃발 열 가운데 선 깃발 = 오른 몫(열에 몇 · 주문 1116-0118)
    const sunW = okSunD && !sunBad.length ? {first: true, nextS36: same, land: SUN.land, name: SUN.name, q: '「' + SUN.quote + '」', m0: '큰 회사 ' + SUN.m.n + '곳 가운데 ' + SUN.m.up + '곳이 한 달 전보다 올랐어요.', ink: {land: SUN.land, up: String(up10W), upN: up10W, dnN: 10 - up10W, hero: true},
      strip: (SUN.path ?? []).filter(k => k in LANDN).slice(-20).map((k, i, a) => (k === SUN.land ? 1 : 0) + (i === a.length - 1 ? 2 : 0)), safe: '지난 기록으로 본 모습이에요. 앞날을 맞히지 않고, 사고팔기를 권하지 않아요.'} : null;
    const sunGot = g.sun ? {first: g.sun.first, nextS36: g.sun.nextS36, land: g.sun.land, name: g.sun.name, q: g.sun.q, m0: g.sun.m[0] ?? '', ink: g.sun.ink, strip: g.sun.strip, safe: g.sun.safe} : null;
    const barOk = true; // 옛 막대 → 깃발 열(위 ink 에서 맞댐)
    check(sunW ? JSON.stringify(sunGot) === JSON.stringify(sunW) && barOk && g.sun.small === 0 && g.sun.m[1] === '회사들을 한 달 동안 오른 만큼 줄 세웠어요. 한가운데 회사는 100원이 ' + w100(SUN.m.mid) + '이 됐어요.' : !g.sun,
      W + '형세 카드(주문 1114-0922 · 먹그림 1116-0118 · 주문 1129-1955 꾀 탭 차례 몸 바로 아래 · 「여러 꾀가 고른 회사」 위) — 바로 아래 꾀 차례 · 땅 이름 · 말씀 · 오른 곳 = 자료 · 선 깃발 = 열에 오른 몫 · 손무 · 한가운데 회사 100원이 ○원 · 디딤돌 스물 = 자료(같은 땅 · 오늘) · 안전 문장 · 글씨 17', JSON.stringify({want: !!sunW, diff: sunW && sunGot ? Object.keys(sunW).filter(k => JSON.stringify(sunW[k]) !== JSON.stringify(sunGot[k])) : [!!sunW, !!g.sun], bar: barOk, small: g.sun?.small ?? null, m1: g.sun?.m?.[1] ?? null}).slice(0, 400));
    // 지금 시장(주문 1118-1239 · 사장님 2026-11-18(마카오) 12:39 · 12:48 「응」) — su21.json now 가 있으면 땅 이름 바로 아래 칸 하나 · 지수 둘 = 자료(소수 둘째 자리 · 어제보다 오르내림) ·
    //   외국인이 사고판 돈 = 자료(억 원 · 더 샀어요/팔았어요) · 지금 볼 꾀 = 꾀 셋 맨 앞(없으면 덜 잃은 차례 맨 위) · 받은 때 · 장중이면 굳지 않은 값 · 안전 문장 · 글씨 17 · 누르는 곳 48 / 없으면 칸 없음
    { const NW = T36?.now, IXN = {KOSPI: '코스피', KOSDAQ: '코스닥'}, ixF = new Intl.NumberFormat('ko-KR', {minimumFractionDigits: 2, maximumFractionDigits: 2}), nF = new Intl.NumberFormat('ko-KR'), fin2 = v => typeof v === 'number' && Number.isFinite(v);
      const okN = !!NW && /^\d{4}-\d{2}-\d{2}$/.test(NW.day ?? '') && /^\d{2}:\d{2}$/.test(NW.hm ?? '') && !!NW.index && Object.keys(IXN).some(s => fin2(NW.index[s]?.price) && NW.index[s].price > 0) && !!(okSunD && !sunBad.length);
      const md = d => +d.slice(5, 7) + '월 ' + +d.slice(8, 10) + '일', hmW = hm => { const H = +hm.slice(0, 2), M = +hm.slice(3, 5); return (H < 12 ? '오전 ' : '오후 ') + (H % 12 === 0 ? 12 : H % 12) + '시' + (M ? ' ' + M + '분' : ''); };
      const mv = v => !fin2(v.change) ? '' : v.change > 0 ? '어제보다 ' + ixF.format(v.change) + ' 올랐어요.' : v.change < 0 ? '어제보다 ' + ixF.format(-v.change) + ' 내렸어요.' : '어제와 같아요.';
      const fsay = (s, v) => '다른 나라 큰손은 ' + IXN[s] + '에서 ' + (v === 0 ? '산 돈과 판 돈이 같았어요.' : nF.format(Math.abs(Math.round(v))) + '억 원어치를 더 ' + (v > 0 ? '샀어요.' : '팔았어요.'));
      const NM = G36?.name ?? {}, wk = (SUN?.win3?.ks ?? []).filter(k => typeof NM[k] === 'string'), rk = (SUN?.rank ?? []).map(r => r.k).filter(k => typeof NM[k] === 'string'), pk = wk[0] ?? rk[0] ?? null;
      const want = okN ? {prev: true, k: pk, open: NW.open ? '1' : '0', prov: NW.prov ? '1' : '0', head: '지금 시장 · 한국 시간 ' + md(NW.day) + ' ' + hmW(NW.hm), o: NW.open ? '시장이 열려 있을 때 받은 값이에요. 아직 바뀔 수 있어요.' : '',
        ix: Object.keys(IXN).filter(s => fin2(NW.index[s]?.price) && NW.index[s].price > 0).map(s => [s, IXN[s], ixF.format(NW.index[s].price), NW.index[s].today === false ? md(NW.index[s].date) + ' 마지막 값이에요.' : mv(NW.index[s])]),
        fl: Object.keys(IXN).filter(s => fin2(NW.flows?.[s]?.foreign)).map(s => [s, (NW.flows[s].today === false ? md(NW.flows[s].date) + ' 하루 동안 ' : '') + fsay(s, NW.flows[s].foreign)]),
        f0: Object.keys(IXN).some(s => fin2(NW.flows?.[s]?.foreign)) ? '' : '다른 나라 큰손이 사고판 돈은 아직 받지 못했어요.',
        href: pk ? '#/k/' + pk : null, win: pk ? (wk[0] === pk ? '1' : '0') : null, pick: pk ? NM[pk] : '', safe: '시장이 열리는 날 오전 9시부터 오후 4시까지 한 시간마다 새로 봐요. 하루에 여덟 번이에요. 앞날을 맞히지 않고, 사고팔기를 권하지 않아요.'} : null;
      const got = g.now ? {prev: g.now.prev, k: g.now.k, open: g.now.open, prov: g.now.prov, head: g.now.head, o: g.now.o, ix: g.now.ix, fl: g.now.fl, f0: g.now.f0, href: g.now.href, win: g.now.win, pick: g.now.pick, safe: g.now.safe} : null;
      const provOk = !okN || !NW.prov || (SUN.prov === true && SUN.day === NW.day && SUN.conf === T36?.asOf?.board);
      check(want ? JSON.stringify(got) === JSON.stringify(want) && g.now.small === 0 && (g.now.tap ?? 0) >= 48 && provOk : !g.now,
        W + '지금 시장(주문 1118-1239) — 땅 이름 바로 아래 · 지수 둘 · 외국인이 사고판 돈 = 자료 · 지금 볼 꾀 = 꾀 셋 맨 앞(없으면 차례 맨 위) · 받은 때 · 장중 = 굳지 않은 값(땅은 그때 값 · 지난 기록은 굳은 날까지) · 글씨 17 · 누르는 곳 48',
        JSON.stringify({want: !!want, diff: want && got ? Object.keys(want).filter(k => JSON.stringify(want[k]) !== JSON.stringify(got[k])).map(k => [k, want[k], got[k]]).slice(0, 3) : null, small: g.now?.small, tap: g.now?.tap, provOk}).slice(0, 600)); }
    // 한 달 꺾은선(주문 1114-0325) — 단추마다 값이 맞는 회사면 꺾은선 하나(21점 = line c 그대로 · 오르내림 차례 = 값 · 한 달 전 옅은 줄 = 첫 값 높이 · 끝 찬 점 = 끝 값 · 단추 안) · 소리 이름표에 한 달 전 값 · 마지막 값 · 값이 없으면 그림 없음
    const spBad = [], bdM = DAYz.test(G36?.asOf?.board ?? '') ? mdM(G36.asOf.board) + ' ' : '';
    const spOne = (c, x, spBad) => { // 단추 하나 — 꾀 칸 · 겹친 곳 같은 잣대
      const v = spW36(c);
      if (!x) { spBad.push(c.name + ' 단추 없음'); return; }
      if (!v) { if (x.n || x.line) spBad.push(c.name + ' 값이 없는데 꺾은선'); return; }
      const pts = ptsOf(x.line, /(-?[\d.]+) (-?[\d.]+)/g), lo = Math.min(...v), hi = Math.max(...v);
      if (x.n !== 1 || pts.length !== 21) { spBad.push(c.name + ' 꺾은선 ' + x.n + ' · 점 ' + pts.length); return; }
      const yT = Math.min(...pts.map(q => q[1])), yB = Math.max(...pts.map(q => q[1])), by = +(/M[\d.]+ ([\d.]+)H/.exec(x.base)?.[1] ?? NaN);
      const sameWay = hi === lo ? yB - yT < 0.15 : pts.every((q, n) => Math.abs(q[1] - (yT + ((hi - v[n]) / (hi - lo)) * (yB - yT))) <= 0.15);
      if (!sameWay || !pts.every((q, n) => !n || q[0] > pts[n - 1][0])) { spBad.push(c.name + ' 오르내림이 값과 다름'); return; }
      if (!(Math.abs(by - pts[0][1]) < 0.15)) { spBad.push(c.name + ' 한 달 전 줄'); return; }
      if (!x.dot || Math.abs(x.dot[0] - pts[20][0]) > 0.15 || Math.abs(x.dot[1] - pts[20][1]) > 0.15) { spBad.push(c.name + ' 끝 점'); return; }
      if (!x.inside) { spBad.push(c.name + ' 꺾은선이 단추 밖'); return; }
      if (!x.lab.includes(' · 한 달 전 ' + NFm.format(v[0]) + '원 · ' + bdM + '마지막 값 ' + NFm.format(v[20]) + '원')) spBad.push(c.name + ' 이름표 ' + x.lab);
    };
    if (same) ORD36.slice(0, HOME36).forEach((k, i) => G36.lists[k].slice(0, 7).forEach((c, j) => spOne(c, g.gs[i]?.sp?.[j], spBad)));
    const spGot = same ? g.gs.reduce((a, x) => a + (x.sp ?? []).filter(y => y.n).length, 0) : 0;
    check(!same || (!spBad.length && spGot === ORD36.slice(0, HOME36).flatMap(k => G36.lists[k].slice(0, 7)).filter(spW36).length), W + '꾀 칸 회사 단추마다 한 달 꺾은선(주문 1114-0325) = 자료 그대로 · 한 달 전 줄 · 끝 점 · 단추 안 · 이름표', JSON.stringify({got: spGot, want: spN36, bad: spBad.slice(0, 4)}).slice(0, 400));
    if (width === 390) R.m.s36.sp.got = spGot;
    // 겹친 곳(주문 1114-0802) — 꾀 칸 머리 바로 아래 · 갈래 「겹친 곳」 · 묶음 머리 「세 묶음 이상에 든 곳 · ○곳」 · 풀이 · 칸 = 자료 차례(누르면 그 회사 쪽 · 이름 · ○묶음 · ○일째) · 꺾은선 = 꾀 칸과 같은 잣대 · 이름표에 묶음 수
    const ovBad = [];
    const ovWant = null; // 주문 1115-1843 — 겹친 곳(위 네 창 · 될 듯 세 창과 함께 센 마흔세 묶음)은 처음 쪽에서 지움(병법 서른여섯만)
    if (same && ovWant) { OVLL.forEach((c, j) => { spOne(c, g.ov?.sp?.[j], ovBad); const x = g.ov?.sp?.[j]; if (x && !x.lab.startsWith(c.name + ' · ' + c.n + '묶음')) ovBad.push(c.name + ' 이름표 묶음 수'); }); }
    const ovGot = g.ov ? (g.ov.sp ?? []).filter(y => y.n).length : 0, ovSame = !g.ov ? null : {after: g.ov.after, oh: g.ov.oh, k: g.ov.k, n: g.ov.n, gh: g.ov.gh, gs: g.ov.gs, cs: g.ov.cs};
    check(!same || (ovWant ? JSON.stringify(ovSame) === JSON.stringify(ovWant) && !ovBad.length && ovGot === ovSpN : !g.ov),
      W + '겹친 곳 0(네 창 · 될 듯 세 창과 함께 센 묶음 — 병법 서른여섯만 · 주문 1115-1843)',
      JSON.stringify({got: ovGot, want: ovSpN, bad: ovBad.slice(0, 3), diff: ovWant && ovSame ? Object.keys(ovWant).filter(k => JSON.stringify(ovSame[k]) !== JSON.stringify(ovWant[k])) : [!!ovWant, !!g.ov]}).slice(0, 400));
    const dayW = (spN36 ? '회사 이름 옆 꺾은선은 한 달 동안의 값이에요. 점선은 한 달 전 값이에요. ' : '') + '한 회사가 여러 꾀에 함께 들 수 있어요.' + (DAYz.test(G36?.daysFrom ?? '') ? ' 「며칠째」는 ' + mdM(G36.daysFrom) + ' 기록부터 셌어요.' : '');
    check(g1.qd.length === 0 && g.qd.length === 0, W + '처음 쪽 · 꾀 탭 조용한 힘 칸 0(병법 서른여섯만 — 주문 1115-1843)', JSON.stringify([g1.qd, g.qd]).slice(0, 120));
    const HS = ORD36 !== K36 ? SUN.hist : null, ymW = t => (DAYz.test(t ?? '') ? t.slice(0, 4) + '년 ' + +t.slice(5, 7) + '월' : null);
    const ruleW = HS ? (HS.all ? '시장이 열린 날로 지난 ' + HS.days + '일을 모두 봤어요. ' : '시장이 열린 날로 지난 ' + HS.days + '일을 봤어요. 그 가운데 오늘처럼 ' + SUN.name + '이었던 ' + HS.same + '일을 골랐어요. ') + '그날마다 꾀가 고른 회사 일곱 곳의 닷새 뒤 값을 봤어요. 잃은 때가 적은 꾀를 위에 놓았어요.' + (ymW(HS.from) && ymW(HS.to) ? ' 센 날은 ' + ymW(HS.from) + '부터 ' + ymW(HS.to) + '까지예요.' : '') : '';
    check(!same || (g.h === (HS ? '덜 잃은 꾀 차례' : '서른여섯 꾀') && g.lead === '삼십육계는 옛날부터 전해 오는 꾀 서른여섯 가지예요. ' + (G36?.pick?.rule === PICK28 ? '꾀마다 회사를 세 번 거른 뒤, 점수가 높은 회사를 일곱 곳까지 골랐어요.' : '꾀마다 그날 그 꾀를 가장 닮은 회사를 일곱 곳 골랐어요.') && g.rule === ruleW && g.day.endsWith(dayW) && g.go === '#/r/t' && g.pk === '#/o' && g.small === 0),
      W + '꾀 칸 머리 · 한 줄 풀이(삼십육계 — 손자병법과 따로 · 주문 1114-0922) · 차례 까닭(같은 땅 날 · 닷새 뒤 · 덜 잃은 차례) · 고른 날 · 같은 회사 여러 꾀 · 정산 고리 · 누름 48', JSON.stringify({go: g.go, pk: g.pk, small: g.small, h: g.h, day: [g.day.slice(-90), dayW.slice(-90)], rule: g.rule === ruleW ? '같음' : [g.rule, ruleW], lead: g.lead}).slice(0, 700)); // 어긋난 곳이 앞에 보이게(2026-11-20 진짜 사이트 검사 — 500자에서 잘려 까닭이 안 보였음)
    // 지금 땅의 꾀 셋(주문 1117-1859 · 사장님 2026-11-17(마카오) 18:59 「… 병법 3가지를 선정해서 첫 페이지애 잘보이게 하라」 — docs/design/sonja-win3-2026-11-17/order-1859.txt)
    //   검사가 형세 자료 rank(덜 잃은 차례)에서 다시 셈: 위에서부터 센 날 minN 넘게 · 잃은 번 < 아무렇게나 일곱이 잃을 번 · 꼬리 > 아무렇게나 일곱 꼬리 — 셋까지 · 차례 그대로 · 꾀 칸 맨 위(차례 말씀 바로 아래)
    const SV = okSunD && !sunBad.length ? SUN : null;
    const w3 = await p.evaluate(() => { const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), sec = document.querySelector('#su main.sj-page > section.sj-s36:not(.sj-wait)'), c = sec?.querySelector(':scope > .sj-win3');
      if (!c) return {miss: true, any: !!document.querySelector('#su .sj-win3')}; // 칸 없음(miss) — 칸 안 「없어요」 글(none)과 따로(주문 1207-1830 때 고침 · 두 조건을 갖춘 꾀가 0 인 날 「없어요」 글을 칸 없음으로 읽던 것)
      return {n: c.getAttribute('data-n'), k: t(c.querySelector('.sj-win3k')), l: t(c.querySelector('.sj-win3l')), f: t(c.querySelector('.sj-win3f')), s: t(c.querySelector('.sj-win3s')), none: t(c.querySelector('.sj-tnone')),
        items: [...c.querySelectorAll('li.sj-w3')].map(li => ({k: li.getAttribute('data-k'), href: li.querySelector('a.sj-w3a')?.getAttribute('href') ?? null, num: t(li.querySelector('.sj-w3n')), name: t(li.querySelector('.sj-w3t')), han: t(li.querySelector('.sj-w3h')),
          m: t(li.querySelector('.sj-w3m')), r: t(li.querySelector('.sj-w3r')), r2: t(li.querySelector('.sj-w3r2'))})),
        prev: c.previousElementSibling?.className ?? '', next: c.nextElementSibling?.className ?? ''}; });
    if (same && SV) {
      const ten3 = x => String(Math.round(x * 100)); // 100번 가운데 몇 번(주문 1118-1700)
      const winOkC = r => Number.isInteger(r.n) && r.n >= (Number.isInteger(SV.minN) ? SV.minN : 20) && Number.isInteger(r.lose) && Number.isFinite(r.exp) && Number.isFinite(r.tail) && Number.isFinite(r.tail7) && (r.exp - r.lose) / r.n >= 0.02 - 1e-12 && r.tail - r.tail7 >= 0.002 - 1e-12 && SV.win3?.gap === 0.02 && SV.win3?.tailGap === 0.002;
      const W3 = SV.rank.filter(winOkC).map(r => r.k), ks = SV.win3?.rule === 'win3-v1' && Array.isArray(SV.win3.ks) ? SV.win3.ks.slice(0, 3) : null;
      const dataOk3 = !ks || (JSON.stringify(ks) === JSON.stringify(W3.slice(0, 3)) && SV.win3.cand === W3.length);
      const RBv = Object.fromEntries(SV.rank.map(r => [r.k, r]));
      const KN3 = ['', '하나', '둘', '셋'], n3 = ks ? ks.length : 0;
      const want3 = !ks ? null : {n: String(n3), k: SV.name + '에서 덜 잃은 꾀' + (n3 ? ' ' + KN3[n3] : ''), l: (SV.hist?.all ? '지난 기록을 모두 봤어요.' : '예전에 지금처럼 ' + SV.name + '이었던 날들을 봤어요.') + ' 아무 회사나 고른 것보다 덜 자주 잃고, 크게 잃을 때도 덜 잃은 꾀예요.',
        f: n3 && n3 < 3 ? '두 가지를 모두 갖춘 꾀는 ' + KN3[n3] + '뿐이에요. 억지로 채우지 않았어요.' : '',
        s: '지금 같은 시장이었던 지난 기록으로 고른 꾀예요. 앞날을 맞히지 않고, 사고팔기를 권하지 않아요.', none: ks.length ? '' : '오늘은 두 가지를 모두 갖춘 꾀가 없어요. 아래 꾀 차례를 보세요.',
        items: ks.map((k, i) => { const r = RBv[k]; return {k, href: '#/k/' + k, num: String(i + 1), name: G36.name?.[k] ?? k, han: G36.han?.[k] ?? '', m: G36.mean?.[k] ?? '',
          r: '100번 가운데 ' + ten3(r.lose / r.n) + '번 잃었어요. 아무 회사나 고르면 ' + ten3(r.exp / r.n) + '번 잃었어요.', r2: '가장 나빴던 때는 100원이 ' + w100(r.tail) + '이 됐어요. 아무 회사나 고르면 ' + w100(r.tail7) + '이 됐어요.'}; })};
      const got3 = w3?.miss ? null : {n: w3.n, k: w3.k, l: w3.l, f: w3.f, s: w3.s, none: w3.none, items: w3.items};
      const place3 = !ks || (!!got3 && /\bsj-q\b|\bsj-sh\b/.test(w3.prev) && /\bsj-loss\b|\bsj-calm\b|\bsj-lead7\b|\bsj-th\b|\bsj-tricks\b/.test(w3.next));
      check(dataOk3 && JSON.stringify(got3) === JSON.stringify(want3) && place3 && !(w3?.miss && w3.any),
        W + '지금 땅의 꾀 셋(주문 1117-1859) — 덜 잃은 차례 안에서 두 조건(아무렇게나 일곱보다 덜 잃음 · 가장 나빴던 열에 한 주가 얕음) · 셋까지 · 차례 그대로 · 꾀 칸 맨 위',
        JSON.stringify({dataOk3, place3, ks, W3: W3.slice(0, 5), prev: w3?.prev, next: w3?.next, diff: want3 && got3 ? Object.keys(want3).filter(k => JSON.stringify(want3[k]) !== JSON.stringify(got3[k])).map(k => [k, got3[k], want3[k]]) : [!!want3, !!got3]}).slice(0, 700));
    }
    // 요즘 주도주 일곱 곳(주문 1126-1748 · 사장님 2026-11-26(서울) 17:48 「두번재 그림이 덜 흔들리는걸로 배치 되러 있다 그걸 료즘 주도주 7주로 다시 찾아내 1등부터 7등까지 배치하라」) — 옛 「덜 흔들린 회사 일곱 곳」(주문 1117-1731) 자리
    //   자료 = 첫 화면 자료 lists.hot(불장 일곱) 차례 그대로 · 1등부터 7등 · 등수 도장 · 이름 · 누르면 그 회사 쪽 · 한 달 꺾은선과 오름 · 내림 표 = 그 회사 한 달 값(c 처음 → 끝) · 오른 크기 숫자 0 · 「%」 0 · 옛 덜 흔들린 칸 0
    //   업종 둘까지(검사가 자료에서 셈) · 자리 = 줄어든 갈래(없으면 지금 땅의 꾀 셋 · 차례 말씀) 바로 아래 · 큰 갈래(없으면 꾀 셋) 바로 위
    const TL = await J('/su/data/su21.json').catch(() => null), LH = Array.isArray(TL?.lists?.hot) ? TL.lists.hot.filter(c => c && /^\d{6}$/.test(String(c.code ?? '')) && typeof c.name === 'string' && c.name.trim() !== '').slice(0, 7) : null;
    const lb = await p.evaluate(() => { const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), sec = document.querySelector('#su main.sj-page > section.sj-s36:not(.sj-wait)'), c = sec?.querySelector(':scope > .sj-lead7');
      if (!c) return {none: true, old: [...document.querySelectorAll('#su .sj-calmk')].map(t).filter(x => x.includes('덜 흔들린')).length};
      return {n: c.getAttribute('data-n'), k: t(c.querySelector('.sj-calmk')), l: t(c.querySelector('.sj-calml')), d: t(c.querySelector('.sj-calmd')), tag: c.querySelector('.sj-l7l')?.tagName ?? '',
        cs: [...c.querySelectorAll('a.sj-l7c')].map(a => [a.getAttribute('href'), a.getAttribute('data-rank'), t(a.querySelector('.sj-l7r')), t(a.querySelector('.sj-l7n')), a.getAttribute('data-mon'), t(a.querySelector('.sj-chipm')), !!a.querySelector('svg')]),
        text: t(c), none: t(c.querySelector('.sj-tnone')), prev: c.previousElementSibling?.className ?? '', next: c.nextElementSibling?.className ?? '',
        old: [...document.querySelectorAll('#su .sj-calmk')].map(t).filter(x => x.includes('덜 흔들린')).length}; });
    if (same) {
      const perInd = {}; for (const c of LH ?? []) perInd[c.ind] = (perInd[c.ind] ?? 0) + 1;
      const monW = c => { const v = Array.isArray(c.c) && c.c.length >= 2 && c.c.every(x => Number.isFinite(x) && x > 0) ? c.c : null; return !v ? ['na', ''] : v.at(-1) < v[0] ? ['dn', '내림'] : v.at(-1) > v[0] ? ['up', '오름'] : ['eq', '같음']; };
      const bdL = (() => { const b = TL?.asOf?.board; return typeof b === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(b) ? (+b.slice(5, 7)) + '월 ' + (+b.slice(8, 10)) + '일' : null; })();
      const want = !LH ? null : {n: String(LH.length), k: '요즘 앞장선 회사 일곱 곳', l: '요즘 오르는 분야 안에서 한 달 동안 오른 회사를 봤어요. 가장 높은 값을 새로 찍고, 사고파는 사람이 몰린 날을 셌어요. 그런 날이 많은 회사가 1등이에요. 하는 일이 같은 회사는 두 곳까지만 골랐어요.',
        d: (bdL ? bdL + ' 마지막 값까지 센 지난 기록이에요. ' : '지난 기록이에요. ') + '앞날을 맞히지 않고, 사고팔기를 권하지 않아요.', tag: LH.length ? 'OL' : '',
        cs: LH.map((c, i) => { const [m, w] = monW(c); return ['#/c/' + encodeURIComponent(c.code), String(i + 1), (i + 1) + '등', c.name.trim(), m, w, m !== 'na']; }), none: LH.length ? '' : '오늘은 고른 회사가 없어요.'};
      const got = lb?.none ? null : {n: lb.n, k: lb.k, l: lb.l, d: lb.d, tag: lb.tag, cs: lb.cs, none: lb.none};
      const dataOk = !LH || (Object.values(perInd).every(v => v <= 2) && new Set(LH.map(c => c.code)).size === LH.length);
      const place = !LH || lb?.none || ((/\bsj-loss\b/.test(lb.prev) || /\bsj-q\b|\bsj-sh\b|\bsj-win3\b/.test(lb.prev)) && (/\bsj-th\b|\bsj-tricks\b/.test(lb.next)));
      check(dataOk && JSON.stringify(got) === JSON.stringify(want) && place && !/%|수익률|추천|1위|매수|매도/.test(lb?.text ?? '') && (lb?.old ?? 1) === 0,
        W + '요즘 주도주 일곱 곳(주문 1126-1748) — 자료 lists.hot 차례 그대로 1등부터 7등 · 이름 · 그 회사 쪽 · 한 달 오름 · 내림 표 · 오른 크기 숫자 · 「%」 0 · 업종 둘까지 · 옛 덜 흔들린 칸 0 · 줄어든 갈래 바로 아래',
        JSON.stringify({dataOk, place, prev: lb?.prev, next: lb?.next, old: lb?.old, diff: want && got ? Object.keys(want).filter(k => JSON.stringify(want[k]) !== JSON.stringify(got[k])).map(k => [k, got[k], want[k]]) : [!!want, !!got]}).slice(0, 700));
    }
    check(!errs.length, W + '화면 오류 0', errs.slice(0, 3).join(' / '));
    await ctx.close();
  }
  // ㉕ 주문 1115-2328(사장님 2026-11-15(마카오) 22:28 「어고쳐」 — 「다른 쪽들도 병법 서른여섯 가지에 맞게 고칠까요?」의 답) — 다른 쪽도 병법 서른여섯만 · 이 검사가 자료에서 따로 셈(화면 코드를 쓰지 않음)
  //   가) 꾀 모음 #/k — 산 셈이 있는 날 = 요즘 많이 오른 차례 1등 ~ 36등(주문 1126-1752 · 정산 쪽과 같은 차례 · 지난 7일 오르내림) · 산 셈이 없는 날 = 여섯 묶음(묶음 이름 = 자료 set) × 여섯 꾀(삼십육계 차례) · 꾀마다 「제 ○계」 · 쉬운 이름 · 꾀 이름 · 오늘 차례 · 뜻 · 누르면 그 꾀 쪽 · 첫 쪽 꾀 이름 줄도 그 꾀 쪽
  //   나) 꾀 한 가지 #/k/g01 ~ g36(390 은 서른여섯 모두 · 320 은 셋) — 걸음 2 / 5 · 머리(묶음 · 도장 = 오늘 차례 · 뜻 · 지금 땅에서 몇 위) · 고르는 법 · 같은 땅 기록 · 오늘 닮은 곳(누르면 그 회사) · 이 꾀 정산 · 앞뒤 꾀 · 다음 단추
  //   다) 회사 #/c/<번호>(길 셋째 회사 · 오늘 어느 꾀에도 없는 회사 하나) — 걸음 3 / 5 · 이름 · 시장 · 업종 · 고른 꾀(덜 잃은 차례 · 지난 기록 · 고르는 법 · 누르면 그 꾀) · 한 달 꺾은선 글 · 「왜 사?」 고리
  const ST25 = await J('/su/data/su21-settle.json').catch(() => null);
  const useG25 = !!SN && okG && ['mean', 'set', 'say', 'name', 'han'].every(f => K36.every(k => typeof G36[f]?.[k] === 'string' && G36[f][k])), G25 = useG25 ? G36 : S36C.base36(), okT25 = true; // 꾀 칸 자료가 없는 날 = 바탕 글(오늘 고른 곳 0)
  const spW25 = c => (useG25 ? spW36(c) : null);
  const sun25 = okSunD && !sunBad.length ? SUN : null, ymW25 = t => (DAYz.test(t ?? '') ? t.slice(0, 4) + '년 ' + +t.slice(5, 7) + '월' : null), kn25 = k => +k.slice(1);
  const set25 = k => { if (!ST25 || !Array.isArray(ST25.buys) || !Array.isArray(ST25.kinds)) return null; const q = Number.isFinite(ST25.qty) ? ST25.qty : 10;
    const rs = ST25.buys.filter(b => ST25.kinds[b[1]] === k && Number.isFinite(b[3]) && b[3] > 0).map(([d, , code, buy]) => { const [now, nd] = ST25.now?.[code] ?? [buy, d]; return {cost: buy * q, val: now * q, one: !(nd > d)}; });
    const cost = rs.reduce((a, r) => a + r.cost, 0), val = rs.reduce((a, r) => a + r.val, 0), one = rs.length > 0 && rs.every(r => r.one);
    return {dd: [wonM(cost), rs.length ? wonM(val) : '아직 산 적이 없어요'], res: !rs.length ? '아직 산 적이 없어요' : one ? '아직 하루밖에 안 지났어요' : movedM(val - cost)}; };
  const none25 = w => (/거래량|사고판/.test(w ?? '') ? '그날 사고판 양 기록이 없어서 고르지 못했어요.' : /꾀 뜻/.test(w ?? '') ? '오늘은 이 꾀에 맞는 회사가 없어요. 억지로 다른 회사를 채우지 않았어요.' : '지난 값 기록이 모자라서 고르지 못했어요.');
  // 세 거름 수(주문 1116-1539) — 첫 쪽 「고르는 법」 칸 · 꾀 쪽 「주식에서는 이렇게 골라요」 = 자료 funnel(맞지 않으면 그리지 않음)
  const funWant = k => { const f = useG25 ? FUN28(k) : null; return f ? {l: '큰 회사 ' + f.n + '곳을 세 번 걸렀어요.', rows: [['열 가지 잣대를 통과한 회사', f.cut + '곳'], ['꾀의 뜻에 맞는 회사', f.mean + '곳'], ['우연으로 보기 어려운 회사', f.mc + '곳'], ['세 가지를 모두 통과한 회사', f.all + '곳']],
    k: !f.all ? '세 가지를 모두 통과한 회사가 없어서, 오늘은 고르지 않았어요.' : f.all > 7 ? '그 가운데 점수가 높은 7곳을 골랐어요.' : '통과한 ' + f.all + '곳을 모두 골랐어요.'} : null; };
  // 꾀 점수 풀이(주문 1116-2134) — 꾀 쪽 「이렇게 점수를 매겨요」 = 바탕 글 MIX36 · EQ36 에서 따로 셈(갈래 수학 → 정서 · 식마다 여섯 식 이름 · 큰 곳 / 작은 곳 글 · 같은 무게 · 「이렇게 해서 찾아낸 회사」)
  const KN25 = ['', '한', '두', '세', '네', '다섯'], EQF25 = {수학: '값 식 — 값이 움직인 모습', 정서: '마음 식 — 사람 마음이 남긴 흔적'};
  const eqWant = k => { const mx = S36C.MIX36[k] ?? [], fams = ['수학', '정서'].filter(f => mx.some(([e]) => S36C.EQ36[e]?.[0] === f));
    return {h: '이렇게 점수를 매겨요', f: fams.map(f => EQF25[f]), rows: fams.map(f => [f, mx.filter(([e]) => S36C.EQ36[e][0] === f).map(([e, d]) => [e, String(d), S36C.EQ36[e][1], d > 0 ? S36C.EQ36[e][3] : S36C.EQ36[e][4]])]),
      k: '이 ' + KN25[mx.length] + ' 식을 똑같이 중요하게 더해 점수를 내요. 걸러서 남은 회사 가운데 점수가 높은 회사부터 골라요.', end: '이렇게 찾아낸 회사는 아래 셋째 장에 있어요.'}; };
  const in25 = code => (useG25 ? K36.filter(k => G25.lists[k].slice(0, 7).some(c => c.code === code)) : []);
  let other25 = null; for (const c of ['005930', '000660', '035420', '005380', '051910', '035720', '068270']) { if (in25(c).length) continue; const co = await J('/atlas/data/co/' + c + '.json').catch(() => null); if (typeof co?.c?.name === 'string') { other25 = {code: c, co}; break; } }
  const coW25 = async code => { const co = await J('/atlas/data/co/' + code + '.json').catch(() => null), mine = in25(code), it = mine.length ? G25.lists[mine[0]].find(c => c.code === code) : null, vw = (await co6Want(code).catch(() => null))?.view0 ?? null; // 새 판(주문 1130-1243 — 이름 · 분야가 회사 자료에 없으면 새 판 것)
    const name = typeof co?.c?.name === 'string' && co.c.name ? co.c.name : it?.name || (typeof vw?.name === 'string' && vw.name ? vw.name : null), mk = co?.c?.market === 'KOSDAQ' ? '코스닥(작은 회사 시장)' : co?.c?.market === 'KOSPI' ? '코스피(큰 회사 시장)' : null; // 쉬운 말(주문 1129-1340)
    const sec0 = typeof co?.c?.i === 'string' && co.c.i ? co.c.i : typeof vw?.group?.label === 'string' && vw.group.label ? vw.group.label : null, sec = sec0 ? sec0.trim().replace(/IT\s?/g, '정보 기술 ').replace(/\s+/g, ' ').trim() : null; // 「IT서비스」 → 「정보 기술 서비스」(주문 1130-1243)
    const v = spW25({code}), bd = DAYz.test(G25?.asOf?.board ?? '') ? mdM(G25.asOf.board) + ' ' : '', m = v ? (v[20] < v[0] ? 'dn' : v[20] > v[0] ? 'up' : 'eq') : null;
    const ord = [...mine].sort((a, b) => (RK36[a]?.i ?? 99) - (RK36[b]?.i ?? 99) || kn25(a) - kn25(b));
    return {h1: name, kick: [mk, sec ? sec + ' 분야' : null].filter(Boolean).join(' · ') || '회사', step: '3 / 5 · 회사',
      say: mine.length ? '오늘 서른여섯 꾀 가운데 ' + mine.length + '가지가 이 회사를 골랐어요.' : '오늘은 서른여섯 꾀 가운데 어느 꾀도 이 회사를 고르지 않았어요.', seal: '', // 주문 1130-1243 — 이름 옆 한 달 도장은 뺌(첫 화면은 「어제보다」와 1년 막대 · 한 달 내림은 아래 고른 꾀 칸 「한 달 사이 가장 많이 내린 때」와 꺾은선 글에 그대로)
      cap: v ? ['한 달 전 ' + wonM(v[0]), bd + '마지막 값 ' + wonM(v[20]), '한 달 동안 100원이 ' + w100(v[20] / v[0] - 1) + '이 됐어요.'] : [],
      ks: ord.map(k => [k, '#/k/' + k, RK36[k] ? recW(RK36[k]) : '', G25.say[k]]), ask: '#/q/' + code, next: ['#/q/' + code, '4 / 5']}; };
  for (const width of [390, 320]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx);
    const p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    p.on('console', m => { if (m.type() === 'error' && !BG.hold(m)) errs.push(m.text().slice(0, 200)); });
    const bad4 = []; p.on('response', r => { const st = r.status(); if (st >= 400) bad4.push(st + ' ' + r.url().slice(0, 160)); }); // 막힌 응답 주소(주문 1119-1319 — 「Failed to load resource: 403」 까닭 찾기 · 걸림 판정은 그대로)
    const W = '㉕ 손자병법 다른 쪽 [' + width + '] ';
    const txtJS = 'const txt = e => (e?.textContent ?? \'\').replace(/\\s+/g, \' \').trim();';
    // 가) 첫 쪽 꾀 이름 줄 → 그 꾀 쪽 · 꾀 모음
    if (same) { await open(p, '#/k'); await p.waitForFunction(() => document.querySelector('#su main.sj-page > section.sj-s36:not(.sj-wait)'), null, {timeout: 15000}).catch(() => {}); // 주문 1129-1955 — 서른여섯 꾀 칸은 꾀 탭으로
      const hs = await p.evaluate(() => [...document.querySelectorAll('#su section.sj-s36 li.sj-tk')].map(li => [li.getAttribute('data-k'), li.querySelector(':scope > a.sj-tkh')?.getAttribute('href') ?? '']));
      check(hs.length === HOME36 && hs.every(([k, hr]) => hr === '#/k/' + k), W + '꾀 탭 꾀 칸 꾀 이름 줄을 누르면 그 꾀 쪽(#/k/<꾀> · 꾀 셋 — 주문 1117-1120 · 주문 1129-1955 첫 쪽에서 꾀 탭으로)', JSON.stringify(hs.filter(([k, hr]) => hr !== '#/k/' + k).slice(0, 3))); }
    // 가-2) 꾀 모음 = 요즘 많이 오른 차례(주문 1126-1752 · 사장님 2026-11-26(서울) 17:52 「꾀 탭에서 … 요즘 상승률 순위에 순으로 배치하라 1위부터 36위까지 그리고 매일 그 순위에 등락을 화살표로 표기하라 7일 자료를 말이야」)
    //   차례 = 정산 쪽(#/r/t · 같은 셈)과 같은 차례 · 1등부터 36등 · 앞 장날 오르내림 = 정산 쪽 표와 같음 · 지난 7일 날마다 오르내린 칸 = 이 검사가 장부 rk + 오늘 차례로 따로 셈 · 산 셈이 없는 날은 옛 여섯 묶음
    await open(p, '#/r/t');
    const st25 = await p.evaluate(() => { const m = document.querySelector('#su main.sj-page[data-page="settle"]');
      return {rows: [...(m?.querySelectorAll('section.sj-st36 li.sj-str') ?? [])].map(li => [li.getAttribute('data-k'), (li.querySelector('a.sj-sta .sj-stm')?.textContent ?? '').trim()]), rated: /많이 늘어난 꾀가 맨 위/.test(m?.querySelector('section.sj-st36 .sj-rule')?.textContent ?? '')}; }); // 맨 앞 .sj-rule 은 사고 팔기 견줌 칸(주문 1125-0049)일 수 있음 — 꾀마다 정산 칸 안에서 찾음
    await open(p, '#/k');
    const ga = await p.evaluate(new Function(txtJS + `const main = document.querySelector('#su main.sj-page[data-page="kkoes"]'), rs = main?.querySelector('section.sj-krank');
      return {main: !!main, h1: txt(document.querySelector('#su h1')), tab: txt(document.querySelector('#su .sj-tabs a[aria-current="page"]')), next: document.querySelector('#su .sj-next')?.getAttribute('href') ?? null,
        rank: rs ? {h: txt(rs.querySelector('h2')), rows: [...rs.querySelectorAll('li.sj-krr')].map(li => [li.getAttribute('data-k'), li.querySelector('a.sj-kca')?.getAttribute('href') ?? '', txt(li.querySelector('.sj-kcr')), txt(li.querySelector('.sj-kcn')), txt(li.querySelector('a.sj-kca .sj-kcd')),
          [...li.querySelectorAll('[data-day][data-mv]')].map(a => [a.getAttribute('data-day'), a.getAttribute('data-mv')]), txt(li.querySelector('.sj-kcm')), txt(li.querySelector('.sj-kcvv') ?? li.querySelector('.sj-kcx'))]), // 꾀 한 줄 카드(주문 1130-1243 C04 제안 1) — 등 · 이름 · 오늘 오르내린 칸 · 지난 날 세모(data-day · data-mv — 앞 날들은 숫자 없는 그림) · 뜻 · 값(꾀 그림 · 그림 뜻 · 꾀 이름 읽기 · 「○번째 꾀」는 꾀 쪽으로 옮김)
          fs: [...rs.querySelectorAll('.sj-kcr, .sj-kcn, .sj-kcvv, .sj-kcm, .sj-kcwk, .sj-kcd, .sj-kcx')].map(e => parseFloat(getComputedStyle(e).fontSize)), text: txt(rs)} : null,
        sets: [...(main?.querySelectorAll('section.sj-kset') ?? [])].map(s => ({n: s.getAttribute('data-set'), h: txt(s.querySelector('h2')), rows: [...s.querySelectorAll('li.sj-kr')].map(li => [li.getAttribute('data-k'), li.querySelector('a.sj-ka')?.getAttribute('href') ?? '', txt(li.querySelector('.sj-kno')), txt(li.querySelector('.sj-kt b')), txt(li.querySelector('.sj-khan')), txt(li.querySelector('.sj-krk')), txt(li.querySelector('.sj-kmean'))])}))};`));
    if (st25.rated) {
      const D25 = await J('/su/data/su21-settle.json').catch(() => null), today = typeof D25?.asOf === 'string' ? D25.asOf : null, okO = o => Array.isArray(o) && o.length === 36 && new Set(o).size === 36 && o.every(j => Number.isInteger(j) && j >= 0 && j < 36);
      const days = [], orders = []; if (today && Array.isArray(D25?.rk?.days) && Array.isArray(D25?.rk?.order) && D25.rk.days.length === D25.rk.order.length) D25.rk.days.forEach((d, i) => { if (typeof d === 'string' && d < today && okO(D25.rk.order[i])) { days.push(d); orders.push(D25.rk.order[i]); } });
      if (days.length) { days.push(today); orders.push(st25.rows.map(r => K36.indexOf(r[0]))); }
      const weekW = k => { if (orders.length < 2) return []; const j = K36.indexOf(k), rk = orders.map(o => o.indexOf(j) + 1), out = [];
        for (let i = Math.max(1, rk.length - 7); i < rk.length; i++) if (rk[i] > 0 && rk[i - 1] > 0) { const mv = rk[i - 1] - rk[i]; out.push([days[i], mv > 0 ? '▲' + mv : mv < 0 ? '▼' + -mv : '―']); } return out; };
      const rowsW = st25.rows.map(([k, mvT], i) => [k, '#/k/' + k, (i + 1) + '등', G25.name[k], mvT, weekW(k), G25.mean[k]]); // 주문 1130-1243 C04 — 카드는 등 · 이름 · 오늘 칸 · 7일 · 뜻(「○번째 꾀」 · 꾀 이름 읽기는 꾀 쪽)
      const rowsG = ga.rank ? ga.rank.rows.map(r => r.slice(0, 7)) : null, valOk = !!ga.rank && ga.rank.rows.every(r => /^[0-9.,]+원$|하루밖에|산 적이 없어요/.test(r[7]));
      check(okT25 && ga.main && ga.h1 === '병법 서른여섯 가지' && ga.tab === '꾀' && st25.rows.length === 36 && !!ga.rank && ga.rank.h === '요즘 많이 오른 차례' && JSON.stringify(rowsG) === JSON.stringify(rowsW) && valOk && ga.sets.length === 0 && ga.next === '#/k/' + st25.rows[0][0]
        && ga.rank.fs.length > 0 && ga.rank.fs.every(f => f >= 16.9) && !/%|1위|추천|매수|매도/.test(ga.rank.text),
        W + '가) 꾀 모음 = 요즘 많이 오른 차례(주문 1126-1752) — 정산 쪽과 같은 차례 · 1등부터 36등 · 앞 장날 오르내림 = 정산 쪽 · 지난 7일 날마다 오르내린 칸 = 장부 rk + 오늘 차례 · 처음 넣은 100원이 지금 ○원 · 누르면 그 꾀 쪽 · 다음 = 1등 꾀 · 글 17 넘게 · 「1위」 · 「%」 0',
        JSON.stringify({main: ga.main, h1: ga.h1, tab: ga.tab, next: ga.next, n: st25.rows.length, h: ga.rank?.h, valOk, fsMin: ga.rank ? Math.min(...ga.rank.fs) : null, days: days.length, bad: rowsG ? rowsG.map((r, i) => (JSON.stringify(r) === JSON.stringify(rowsW[i]) ? null : [i, r, rowsW[i]])).filter(Boolean).slice(0, 2) : 'no rank'}).slice(0, 900));
      // 가-3) 꾀 한 줄 카드(주문 1130-1243 · C04 「꾀 탭 한눈 설계」 제안 1) — 서른여섯 장 · 카드마다 누르는 곳 하나(#/k/gNN = 그 카드의 꾀) · 보이는 글 17 넘게 · 누르는 곳 48 넘게 · 390 폭에서 카드 높이 110 안(서랍을 열고 서른여섯 장 모두 잼)
      const fb25 = await p.$('#su section.sj-krank button.sj-f7b'); if (fb25) { await fb25.click(); await p.waitForTimeout(250); }
      const kc25 = await p.evaluate(() => [...document.querySelectorAll('#su section.sj-krank ol.sj-kcl > li.sj-krr')].map(li => { const a = li.querySelector(':scope > a.sj-kca'), r = li.getBoundingClientRect(), ar = a?.getBoundingClientRect();
        const fs = [...li.querySelectorAll('*')].filter(e => !e.closest('svg') && [...e.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim())).map(e => parseFloat(getComputedStyle(e).fontSize));
        return [li.getAttribute('data-k'), li.querySelectorAll('a, button, input, select, textarea, [tabindex]:not([tabindex="-1"])').length, a?.getAttribute('href') ?? '', Math.round(r.height * 10) / 10, ar ? Math.round(Math.min(ar.width, ar.height)) : 0, fs.length ? Math.min(...fs) : 0]; }));
      if (fb25) { await fb25.click(); await p.waitForTimeout(150); }
      const badC25 = kc25.filter(([k, n, hr, hh, tap, fs]) => !/^g(0[1-9]|[12]\d|3[0-6])$/.test(k ?? '') || n !== 1 || hr !== '#/k/' + k || !(tap >= 48) || !(fs >= 16.95) || (width === 390 && !(hh > 0 && hh <= 110)));
      // 줄 세우는 단추(C04 제안 3 · 있으면) — 누를 때마다 주소 그대로 · 카드 서른여섯 장 그대로(고리 = 제 꾀) · 눌린 단추 하나 · 「많이 오른 차례」는 처음 차례 그대로
      const so25 = [], up25 = kc25.map(x => x[0]).join();
      for (const m of await p.$$eval('#su section.sj-krank .sj-kso > button[data-sort]', bs => bs.map(b => b.dataset.sort)).catch(() => [])) {
        await p.click('#su section.sj-krank .sj-kso > button[data-sort="' + m + '"]'); await p.waitForTimeout(150);
        so25.push(await p.evaluate(m => { const ol = document.querySelector('#su section.sj-krank ol.sj-kcl'), lis = [...(ol?.children ?? [])];
          return [m, location.hash, ol?.getAttribute('data-sort') ?? '', lis.length, lis.every(li => li.querySelector(':scope > a.sj-kca')?.getAttribute('href') === '#/k/' + li.getAttribute('data-k')), lis.map(li => li.getAttribute('data-k')).join(), [...document.querySelectorAll('#su .sj-kso > button[aria-pressed="true"]')].map(b => b.dataset.sort).join()]; }, m)); }
      if (so25.length) { await p.click('#su section.sj-krank .sj-kso > button[data-sort="up"]'); await p.waitForTimeout(150); }
      const badS25 = so25.filter(([m, hh, sort, n, links, ord, pr]) => hh !== '#/k' || sort !== m || n !== 36 || !links || pr !== m || (m === 'up' && ord !== up25));
      check(kc25.length === 36 && new Set(kc25.map(x => x[0])).size === 36 && !badC25.length && !badS25.length,
        W + '가-3) 꾀 한 줄 카드(주문 1130-1243 C04) — 서른여섯 장 · 카드 하나 = 누르는 곳 하나(그 꾀 쪽 #/k/gNN) · 글 17 넘게 · 누르는 곳 48 넘게 · 390 폭 카드 높이 110 안 · 줄 세우는 단추는 주소 그대로 · 카드 그대로',
        JSON.stringify({n: kc25.length, hMax: kc25.length ? Math.max(...kc25.map(x => x[3])) : null, bad: badC25.slice(0, 3), sorts: so25.map(x => x[0]), badS: badS25.map(x => x.slice(0, 5)).slice(0, 2)}).slice(0, 400));
    } else {
      const setsW = [0, 1, 2, 3, 4, 5].map(i => ({n: String(i + 1), h: G25.set[K36[i * 6]], rows: K36.slice(i * 6, i * 6 + 6).map(k => [k, '#/k/' + k, kn25(k) + '번째 꾀', G25.name[k], G25.han[k], RK36[k] ? RK36[k].i + '번째' : '', G25.mean[k]])}));
      check(okT25 && ga.main && ga.h1 === '병법 서른여섯 가지' && ga.tab === '꾀' && JSON.stringify(ga.sets) === JSON.stringify(setsW) && ga.next === '#/k/' + (sun25 ? ORD36[0] : 'g01'),
        W + '가) 꾀 모음 — 여섯 묶음 × 여섯 꾀(삼십육계 차례 · 묶음 이름 = 자료) · 제 ○계 · 쉬운 이름 · 꾀 이름 · 오늘 차례 · 뜻 · 누르면 그 꾀 쪽 · 탭 「꾀」 · 다음 = 맨 위 꾀', JSON.stringify({main: ga.main, h1: ga.h1, tab: ga.tab, next: ga.next, bad: setsW ? ga.sets.map((s, i) => (JSON.stringify(s) === JSON.stringify(setsW[i]) ? null : [s.n, s.h, s.rows.find((r, j) => JSON.stringify(r) !== JSON.stringify(setsW[i].rows[j]))])).filter(Boolean).slice(0, 2) : 'data'}).slice(0, 500));
    }
    // 나) 꾀 한 가지
    const KS25 = width === 390 ? ORD36 : [...new Set([ORD36[0], ORD36[35], ...K36.filter(k => G25.by?.[k] === 'vol').slice(0, 1)])];
    const badK = [];
    for (const k of KS25) {
      await open(p, '#/k/' + k);
      const gk = await p.evaluate(new Function(txtJS + `const main = document.querySelector('#su main.sj-page[data-page="kkoe"]'), ph = main?.querySelector('section.sj-ph'), way = main?.querySelector('section.sj-kway'), rec = main?.querySelector('section.sj-krec'), kco = main?.querySelector('section.sj-kco'), kst = main?.querySelector('section.sj-kst');
        return {main: !!main, k: main?.getAttribute('data-k') ?? null, h1: txt(document.querySelector('#su h1')), kick: txt(ph?.querySelector('.sj-k')), seal: txt(ph?.querySelector('.sj-seal-big')), q: txt(ph?.querySelector('.sj-q p')), cite: txt(ph?.querySelector('.sj-q cite')), step: ph?.querySelector('.sj-step')?.getAttribute('aria-label') ?? '', say: txt(ph?.querySelector('.sj-do')),
          way: txt(way?.querySelector('.sj-lead')), vol: [...(way?.querySelectorAll('.sj-note') ?? [])].some(e => /사고판 양/.test(e.textContent)),
          fun: (() => { const f = way?.querySelector('.sj-fun'); return f ? {l: txt(f.querySelector('.sj-funl')), rows: [...f.querySelectorAll('.sj-funs > li')].map(x => [txt(x.querySelector('span')), txt(x.querySelector('b'))]), k: txt(f.querySelector('.sj-funk'))} : null; })(),
          eq: (() => { const q = way?.querySelector('.sj-eq'); return q ? {h: txt(q.querySelector('.sj-eqh')), f: [...q.querySelectorAll('.sj-eqf')].map(txt), rows: [...q.querySelectorAll('ul.sj-eqs')].map(u => [u.getAttribute('data-f'), [...u.querySelectorAll(':scope > li')].map(li => [li.getAttribute('data-e'), li.getAttribute('data-d'), txt(li.querySelector('.sj-eqt')), txt(li.querySelector('.sj-eqw'))])]), k: txt(q.querySelector('.sj-eqk')), end: txt(q.querySelector('.sj-eqend'))} : null; })(),
          kh: txt(kco?.querySelector('h2 .sj-brush')), rule: txt(rec?.querySelector('.sj-rule')), tl: txt(rec?.querySelector('.sj-tl')), dots: rec ? rec.querySelectorAll('svg.ik-arrows .ik-ar.ik-broken').length : -1, pic: ph?.querySelector('figure.sj-kfig svg.ik-kk')?.getAttribute('data-k') ?? null, story: [...(ph?.querySelectorAll('figure.sj-kfig > svg.ik-kk ~ ol.sj-story > li') ?? [])].map(li => [txt(li.querySelector('.sj-actt')), txt(li.querySelector('.sj-actb'))]),
          cs: [...(kco?.querySelectorAll('a.sj-chip') ?? [])].map(a => [a.getAttribute('href'), txt(a.querySelector('b')), txt(a.querySelector('.sj-chipd'))]), none: txt(kco?.querySelector('.sj-tnone')), n: kco?.getAttribute('data-n') ?? null,
          st: kst ? {dd: [...kst.querySelectorAll('dl.sj-money dd')].map(txt), res: txt(kst.querySelector('.sj-res b')), go: kst.querySelector('a.sj-go')?.getAttribute('href') ?? ''} : null,
          pn: [...(main?.querySelectorAll('nav.sj-kpn a') ?? [])].map(a => a.getAttribute('href')), next: document.querySelector('#su .sj-next')?.getAttribute('href') ?? null, nextK: txt(document.querySelector('#su .sj-next .sj-nk')), tab: txt(document.querySelector('#su .sj-tabs a[aria-current="page"]'))};`));
      const r = RK36[k] ?? null, H = sun25?.hist ?? null, at = ORD36.indexOf(k), L = useG25 ? G25.lists[k].slice(0, 7) : [], S25 = set25(k);
      const want = okT25 ? {main: true, k, h1: G25.name[k], kick: '삼십육계 ' + kn25(k) + '번째 꾀 · ' + G25.set[k], seal: r ? '차례 ' + r.i : '꾀', q: '「' + G25.mean[k] + '」', cite: '삼십육계 ' + kn25(k) + '번째 꾀 ' + G25.han[k], step: '2 / 5 · 꾀',
        say: sun25 ? (r?.n ? '한 달로 보면 ' + sun25.name + '이에요. 예전에도 이런 시장인 날이 있었어요. 그때 이 꾀는 서른여섯 꾀 가운데 ' + r.i + '번째로 덜 잃었어요.' : '한 달로 보면 ' + sun25.name + '이에요. 이 꾀는 지난 기록을 세지 못해서 맨 아래에 놓았어요.') : '오늘 시장 모습은 아직 세지 못했어요. 그래서 꾀를 원래 차례대로 놓았어요.',
        way: G25.say[k], vol: G25.by?.[k] === 'vol', fun: funWant(k), eq: eqWant(k), kh: '이렇게 해서 찾아낸 회사',
        rule: sun25 && H ? (H.all ? '장이 열린 날로 지난 ' + H.days + '일을 모두 봤어요. ' : '장이 열린 날로 지난 ' + H.days + '일을 봤어요. 그 가운데 오늘처럼 ' + sun25.name + '이었던 ' + H.same + '일을 골랐어요. ') + '그날마다 이 꾀가 고른 회사 일곱 곳의 닷새 뒤 값을 봤어요.' + (ymW25(H.from) && ymW25(H.to) ? ' ' + ymW25(H.from) + '부터 ' + ymW25(H.to) + '까지 셌어요.' : '') : '',
        tl: r ? recW(r) : '오늘 시장 모습을 아직 세지 못해서, 지난 기록이 없어요.', dots: r?.n && r.lose ? Math.max(1, Math.round(r.lose / r.n * 10)) : 0, pic: k, story: (STORYC.STORY36[k] ?? []).map((t, i) => [STORYC.ACTS[i], t]),
        cs: L.map(c => ['#/c/' + c.code, c.name, Number.isInteger(c.days) && c.days >= 1 ? c.days + '일째' : '']), none: L.length ? '' : useG25 ? none25(G25.why?.[k]) : '오늘 꾀가 고른 회사를 아직 받아 오지 못했어요.', n: String(L.length),
        st: S25 ? {dd: S25.dd, res: S25.res, go: '#/r/t'} : null,
        pn: [at > 0 ? '#/k/' + ORD36[at - 1] : null, at < 35 ? '#/k/' + ORD36[at + 1] : null, '#/k'].filter(Boolean), next: L.length ? '#/c/' + L[0].code : '#/q', nextK: L.length ? '3 / 5' : '4 / 5', tab: '꾀'} : null;
      const diff = want ? Object.keys(want).filter(x => JSON.stringify(want[x]) !== JSON.stringify(gk[x])) : ['data'];
      if (diff.length) badK.push(k + ' ' + diff.join(',') + ' ' + JSON.stringify(diff.slice(0, 2).map(x => [gk[x], want?.[x]])).slice(0, 220));
      if (k === KS25[0] || k === KS25[KS25.length - 1]) pageRules(await measure(p), W + '나) 꾀 쪽 #/k/' + k);
    }
    check(!badK.length, W + '나) 꾀 한 가지 ' + KS25.length + '쪽 — 걸음 2 / 5 · 묶음 · 도장 = 오늘 차례 · 뜻 · 지금 땅에서 몇 위 · 고르는 법(사고판 양 꾀 풀이) · 꾀 점수 풀이(주문 1116-2134 — 수학 식 · 정서 식 · 이렇게 해서 찾아낸 곳) · 같은 땅 기록 · 잃은 몫 점 · 찾아낸 곳(누르면 그 회사) · 정산 · 앞뒤 꾀 · 다음 단추 = 자료에서 따로 셈 · 큰 그림 바로 아래 그림 속 이야기 네 막 = su-sonja-story.js(주문 1117-0102)', badK.slice(0, 3).join(' / '));
    // 다) 회사
    for (const c of [FC?.code ?? null, other25?.code ?? null].filter(Boolean)) {
      await open(p, '#/c/' + c);
      const gc = await p.evaluate(new Function(txtJS + `const main = document.querySelector('#su main.sj-page[data-page="co"]'), ph = main?.querySelector('section.sj-ph'), cok = main?.querySelector('section.sj-cok');
        return {h1: txt(document.querySelector('#su h1')), kick: txt(ph?.querySelector('.sj-k')), step: ph?.querySelector('.sj-step')?.getAttribute('aria-label') ?? '', say: txt(cok?.querySelector('.sj-says .sj-do')), seal: txt(ph?.querySelector('.sj-seal-big')),
          cap: [...(cok?.querySelectorAll('figure.sj-coline figcaption > *') ?? [])].map(txt), ks: [...(cok?.querySelectorAll('li.sj-tk') ?? [])].map(li => [li.getAttribute('data-k'), li.querySelector('a.sj-tkh')?.getAttribute('href') ?? '', txt(li.querySelector('.sj-tl')), txt(li.querySelector('.sj-say'))]),
          ask: main?.querySelector('section.sj-costop a.sj-ask')?.getAttribute('href') ?? '', next: [document.querySelector('#su .sj-next')?.getAttribute('href') ?? '', txt(document.querySelector('#su .sj-next .sj-nk'))]};`));
      const want = okT25 ? await coW25(c) : null;
      const diff = want ? Object.keys(want).filter(x => JSON.stringify(want[x]) !== JSON.stringify(gc[x])) : ['data'];
      check(!diff.length, W + '다) 회사 쪽 ' + (c === FC?.code ? '(길 셋째 회사)' : '(오늘 어느 꾀에도 없는 회사)') + ' — 걸음 3 / 5 · 이름 · 시장 · 업종 · 몇 가지 꾀가 골랐나 · 한 달 꺾은선 글 · 고른 꾀(덜 잃은 차례 · 지난 기록 · 고르는 법 · 누르면 그 꾀) · 「왜 사?」 = 자료에서 따로 셈(주문 1130-1243 — 꾀 말 · 한 달 꺾은선은 아래 고른 꾀 칸 · 이름 옆 도장 0) — ' + (want?.h1 ?? c),
        JSON.stringify(diff.map(x => [x, gc[x], want?.[x]])).slice(0, 400));
      pageRules(await measure(p), W + '다) 회사 쪽 #/c/' + c);
    }
    // 진짜 사이트가 검사 브라우저의 같은 쪽 주소(/su/?v=…)를 한 번 더 받을 때 잠깐 403 으로 막은 것은 사이트 잘못이 아님 — 쪽은 그대로 떠서 아래 검사가 모두 돎(2026-11-27 11:46 · 11-28 12:24 · 13:32 같은 자리 · 다른 검사 next 도 「HTTP 403」은 다시 엶)
    //   막힌 응답이 모두 이 쪽 주소이고 지금 쪽에 #su 가 있을 때만 그 한 줄을 뺌 · 자료 · 그림 같은 다른 파일의 403 은 그대로 걸림
    const nav403 = bad4.length > 0 && bad4.every(x => x.startsWith('403 ' + base + '/su/?v=')) && await p.evaluate(() => !!document.querySelector('#su main.sj-page')).catch(() => false), errsK = nav403 ? errs.filter(e => !/status of 403/.test(e)) : errs;
    check(!errsK.length, W + '화면 오류 0' + (nav403 ? '(쪽 열기 403 은 다시 열어 받음)' : ''), errsK.slice(0, 3).join(' / ') + (bad4.length ? ' · 막힌 응답 ' + bad4.slice(0, 3).join(' / ') : ''));
    await ctx.close();
  }
  // ㉖ 주문 1116-0209(사장님 2026-11-16(마카오) 01:09 「에이전트 100개 동원해서 지금 그린그림들이 상황애 맞게 3단애서 7간으로 자연스럽게 움직이게 …」 · 01:12 「응」) — 먹그림 움직임
  //   가) 쪽마다 그림 = svg.ik-anim · 그림마다 감싼 묶음(g.ik-m) · 감싼 묶음에 transform 속성 0(제자리 변환을 덮지 않음) · 단계 표 1 ~ 7(또는 차례 표)
  //   나) 화면 밖 그림은 처음에 ik-play 0 → 끝까지 내려 보면 모두 ik-play · 움직임은 모두 한 번 · 7초 안에 끝남(멈춘 그림으로 돌아옴) — 영화 한 편 그림(svg.ik-film · 주문 1116-2310 → 1117-0102 → 1117-0250 「그리고 22초로 만들어라」)은 22.5초 안
  //   다) 움직임을 줄여 둔 휴대폰(reducedMotion: reduce) — 끝까지 내려 봐도 그림 움직임 0
  for (const rm of ['no-preference', 'reduce']) {
    const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul', reducedMotion: rm});
    await QUIET(ctx);
    const p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    const W = '㉖ 먹그림 움직임 [' + (rm === 'reduce' ? '움직임 줄임' : '보통') + '] ';
    for (const hh of ['#/', '#/k', '#/k/' + (ORD36[0] ?? 'g01'), '#/r/t']) {
      await open(p, hh);
      if (hh === '#/k' && same) await p.waitForFunction(() => document.querySelector('#su main.sj-page > section.sj-s36:not(.sj-wait)'), null, {timeout: 15000}).catch(() => {}); // 주문 1129-1955 — 꾀 칸은 꾀 탭
      await p.evaluate(() => { for (const b of document.querySelectorAll('#su button.sj-f7b[aria-expanded="false"]')) b.click(); }); // 접힌 긴 줄(주문 1127-1714 「더 보기」)은 펼친 뒤 잼 — 펼친 줄 그림도 화면 밖은 기다리고 내려 보면 한 번 놂
      const a = await p.evaluate(() => { const svgs = [...document.querySelectorAll('#su main svg.ik-anim')].filter(s => !s.closest('details:not([open])')), vh = innerHeight, below = svgs.filter(s => s.getBoundingClientRect().top > vh + 200), wraps = [...document.querySelectorAll('#su main svg.ik-anim g.ik-m')]; // 닫힌 서랍 안 그림은 열어야 보임(그때 놂)
        return {n: svgs.length, noM: svgs.filter(s => !s.querySelector('g.ik-m')).length, tr: wraps.filter(w => w.hasAttribute('transform')).length, st: wraps.filter(w => !/\bik-(s[1-7]|bq\d|tq\d+|aq\d)\b/.test(w.getAttribute('class') ?? '')).length,
          below: below.length, belowPlay: below.filter(s => s.classList.contains('ik-play')).length}; });
      await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 400) { scrollTo(0, y); await new Promise(r => setTimeout(r, 70)); } });
      await p.waitForTimeout(400);
      const b = await p.evaluate(() => { const an = document.getAnimations().filter(x => x.effect?.target?.closest?.('svg.ik-anim'));
        const shown = [...document.querySelectorAll('#su main svg.ik-anim')].filter(s => !s.closest('details:not([open])'));
        return {all: shown.length, play: shown.filter(s => s.classList.contains('ik-play')).length, an: an.length,
          long: an.filter(x => { const t = x.effect?.getComputedTiming?.(); return !t || !Number.isFinite(t.endTime) || t.endTime > (x.effect?.target?.closest?.('svg.ik-film') ? 22500 : 7000) || t.iterations !== 1; }).length}; }); // 영화 한 편 그림(svg.ik-film · 주문 1117-0250 「그리고 22초로 만들어라」)은 22.5초 안 · 다른 그림은 7초 안
      const wantN = hh !== '#/'; // 주문 1129-1955 — 형세 · 꾀 칸 그림은 꾀 탭으로(첫 쪽은 그림이 없어도 됨 · 있으면 같은 잣대)
      check(rm === 'reduce' ? b.an === 0 && b.play === 0 : (!wantN || a.n > 0) && a.noM === 0 && a.tr === 0 && a.st === 0 && a.belowPlay === 0 && b.play === b.all && (a.n === 0 || b.an > 0) && b.long === 0, // 그림이 없는 날(형세 · 꾀 칸 자료가 없는 첫 쪽)은 움직임도 0
        W + hh + (rm === 'reduce' ? ' — 끝까지 내려 봐도 그림 움직임 0(멈춘 그림)' : ' — 그림마다 감싼 묶음 · 제자리 변환 0 · 단계 1 ~ 7 · 화면 밖은 기다림 → 내려 보면 한 번 놂 · 7초(영화 그림 22.5초) 안에 끝'), JSON.stringify({...a, ...b}));
    }
    check(!errs.length, W + '화면 오류 0', errs.slice(0, 3).join(' / '));
    await ctx.close();
  }
  // ㉗ 주문 1116-1313(사장님 2026-11-16(마카오) 12:12 「정말 쉽게 뜻을 풀어줘 / 아이큐 85고 이해할수 있게」 · 12:13 「어」 — 그림마다 맨 위에 「이 그림 뜻」을 쉬운 한 줄로 크게)
  //   쪽마다 그림(표지 · 형세 · 꾀 그림 · 화살 열 · 쪽 머리 그림 · 산세 · 손무 · 붓 막대 · 「왜 사?」 · 매매일지) 하나하나에 「그림 뜻」(그림 안 맨 위 figcaption · 바로 앞 · 말 상자 첫 줄)
  //   글 = su-sonja-mean.js(꾀 그림은 그 줄 꾀 · 쪽 머리 그림은 data-hero · 「왜 사?」 그림은 svg 이름) · 보이는 것은 그림보다 위 · 큰 글 22px 넘게 · 이름표 17px 넘게
  for (const width of [390, 320]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul', reducedMotion: 'reduce'});
    await QUIET(ctx);
    const p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    const W = '㉗ 그림 뜻 [' + width + '] ';
    for (const hh of ['#/', '#/k', '#/k/' + (ORD36[0] ?? 'g01'), ...(FC ? ['#/c/' + FC.code] : []), '#/r/t', '#/q', '#/j']) {
      await open(p, hh);
      if (hh === '#/k' && same) await p.waitForFunction(() => document.querySelector('#su main.sj-page > section.sj-s36:not(.sj-wait)'), null, {timeout: 15000}).catch(() => {}); // 주문 1129-1955 — 꾀 칸은 꾀 탭
      const g = await p.evaluate(() => {
        const main = document.querySelector('#su main.sj-page'); if (!main) return null;
        const txt = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim();
        const capOf = e => { if (e.matches('figure')) { const f = e.querySelector(':scope > figcaption.sj-pm:first-child'); if (f) return f; }
          const pv = e.previousElementSibling; if (pv?.matches('.sj-pm')) return pv;
          if (e.matches('.sj-saysp')) return e.parentElement?.querySelector(':scope > .sj-pm:first-child') ?? null;
          if (e.matches('img.sj-art')) return e.closest('.sj-cover')?.querySelector(':scope > .sj-pm:first-child') ?? null;
          return null; };
        const kind = e => e.matches('img.sj-art') ? 'cover' : e.matches('.sj-saysp') ? 'sonmu' : e.matches('ol.sj-stl') ? 'bars' : e.matches('ol.sj-thl') ? 'themes' : e.matches('figure.sj-coline') ? 'ridge' : e.matches('a.sj-tkpic, a.sj-kpic, figure.sj-kfig') ? 'kkoe'
          : e.querySelector('svg.ik-land') ? 'land' : e.querySelector('svg.ik-arrows') ? 'arrows' : e.querySelector('svg.ik-hero') ? 'hero' : e.querySelector('svg.ik-why, svg.ik-journal, svg.ik-tally, svg.ik-groups') ? 'why' : 'other';
        const pics = [...main.querySelectorAll('img.sj-art, figure.sj-ink, figure.sj-coline, a.sj-tkpic, a.sj-kpic, .sj-saysp, ol.sj-stl, ol.sj-thl')];
        return pics.map(e => { const c = capOf(e), sv = e.querySelector('svg'), in36 = !!e.closest('section.sj-s36'), shown = !e.closest('details:not([open]) > :not(summary)') && e.getBoundingClientRect().height > 0, cb = c?.getBoundingClientRect(), pb = e.getBoundingClientRect();
          return {kind: kind(e), in36, k: e.closest('[data-k]')?.getAttribute('data-k') ?? null, hero: sv?.getAttribute('data-hero') ?? null, cls: sv?.getAttribute('class') ?? '', cur: sv?.getAttribute('data-cur') ?? '', n: sv?.getAttribute('data-n') ?? '',
            tag: txt(c?.querySelector('.sj-pmt')), t: txt(c?.querySelector('.sj-pmb')), shown, above: !c || !shown ? null : cb.bottom <= pb.top + 1 || (e.matches('figure') && c.parentElement === e) || e.matches('.sj-saysp, img.sj-art'),
            big: c && shown ? parseFloat(getComputedStyle(c.querySelector('.sj-pmb')).fontSize) : null, small: c && shown ? parseFloat(getComputedStyle(c.querySelector('.sj-pmt')).fontSize) : null, wide: c && shown ? cb.right <= innerWidth + 0.5 : null}; });
      });
      const want = x => x.kind === 'kkoe' ? MEANC.PIC[x.k] : x.kind === 'hero' ? MEANC.PM[x.hero] : x.kind === 'why' ? MEANC.whyMean(x.cls, x.cur, x.n) : MEANC.PM[x.kind] ?? null;
      const bad = (g ?? []).filter(x => x.kind === 'other' || x.tag !== MEANC.MEAN_TAG || !x.t || x.t !== want(x) || (x.shown && (!x.above || !(x.big >= 21.9) || !(x.small >= 16.95) || !x.wide)));
      const seen = (g ?? []).filter(x => x.shown).length;
      check(!!g && (g.length > 0 || hh === '#/') /* 주문 1129-1955 — 첫 쪽은 표지 · 형세 · 꾀 칸 그림을 꾀 탭으로 옮겨 그림이 없어도 됨(있으면 같은 잣대) */ && !bad.length && (hh !== '#/k' || !same || (g.filter(x => x.kind === 'kkoe' && x.in36).length === HOME36 && g.filter(x => x.kind === 'arrows' && x.in36).length === ORD36.slice(0, HOME36).filter(k => RK36[k]?.n).length)) && (hh !== '#/' || !g.some(x => x.kind === 'cover' || x.in36)) /* 주문 1129-1955 — 꾀 칸 그림은 꾀 탭 · 첫 쪽 표지 그림 0 */,
        W + hh + ' — 그림 ' + (g?.length ?? 0) + '개(보이는 ' + seen + ')마다 맨 위 「그림 뜻」 한 줄 = su-sonja-mean.js 글 · 그림보다 위 · 큰 글 22px · 이름표 17px · 가로 넘침 0', JSON.stringify(bad.slice(0, 3)).slice(0, 400));
    }
    check(!errs.length, W + '화면 오류 0', errs.slice(0, 3).join(' / '));
    await ctx.close();
  }
  // ㉘ 화면(주문 1116-1601 · 1116-1539) — 첫 쪽 꾀 칸 맨 위 「큰 갈래 차례」 = 이 검사가 따로 센 다섯(차례 · 이름 · 꾀 답에 나온 번 · 회사 수 · 붓 막대 방향과 길이 · 100원이 평균 · 오른 곳 · 내린 곳 · 서랍 회사 = 누르면 그 회사)
  //   · 꾀마다 「고르는 법」 칸에 세 거름 수 = 자료 · 센 법 칸에 세 거름 풀이(소거 이름 = 자료) · 영어 글자 · 「%」 0(회사 이름 빼고) · 누름 48 · 가로 넘침 0
  const R28 = Array.isArray(thW) ? thW : [];
  const in728 = code => K36.filter(k => G36.lists[k].slice(0, 7).some(c => c.code === code)).length, nm28 = code => { for (const k of K36) { const c = G36.lists[k].find(x => x.code === code); if (c) return c.name; } return ''; };
  const avg28 = r => (TH28?.find(x => x.name === r.name)?.avg ?? null); // 화면은 자료의 평균(넷째 자리)으로 그림 — 값은 위 자료 검사가 따로 셈과 맞댐
  const wantTh = same && v2 && R28.length ? {before: true, h: '꾀가 많이 고른 분야', lead: '꾀가 고른 회사들을 하는 일끼리 묶었어요. 회사가 많이 나온 분야부터 ' + R28.length + '개를 놓았어요.', note: '회사가 많이 나온 차례예요. 많이 오른 차례가 아니에요.', cap: MEANC.PM.themes,
    rows: R28.map((r, i) => { const a = avg28(r), ma = Math.max(0, ...R28.map(avg28).filter(x => x !== null).map(x => Math.abs(x - 1))), sw = a !== null && a !== 1 && ma > 0 ? Math.max(4, Math.round(Math.abs(a - 1) / ma * 140)) : 0;
      return {g: r.name, num: String(i + 1), name: r.name, c: '나온 회사 ' + r.n + '곳 · 꾀가 고른 횟수 ' + r.hits + '번', v: a !== null ? '한 달 동안 이 분야 회사들은 보통 100원이 ' + w100(a - 1) + '이 됐어요.' : '한 달 값이 모자라서 보통 값을 세지 못했어요.',
        ud: '오른 회사 ' + r.up + '곳 · 내린 회사 ' + r.dn + '곳' + (r.m - r.up - r.dn ? ' · 그대로인 회사 ' + (r.m - r.up - r.dn) + '곳' : ''), way: sw ? (a > 1 ? 'up' : 'dn') : 'none', w: sw, sum: '이 분야 회사 ' + r.n + '곳 보기',
        cos: r.codes.map(code => ['#/c/' + encodeURIComponent(code), nm28(code), '꾀 ' + in728(code) + '가지'])}; })} : null;
  const pickW28 = v2 ? ['첫째, 열 가지 잣대 — 이런 회사만 남겨요.', '둘째, 꾀의 뜻 — 「고르는 법」에 적힌 모습과 맞아야 해요.', '셋째, 우연인지 따져 보기 — 지난 값을 마구 섞어 ' + P28.paths + '번씩 ' + P28.runs + '번 다시 해 봐요. 운으로 뽑힌 게 아닌 회사만 남겨요.',
    '넷째, 점수 — 값이 움직인 모습과 사람 마음을 똑같이 더해 점수를 내요. 점수가 높은 회사부터 일곱 곳까지 골라요.', '세 가지를 모두 통과한 회사가 일곱 곳보다 적으면, 적은 대로 둬요. 다른 회사로 채우지 않아요.'] : []; // 넷 = 꾀 점수(주문 1116-2134)
  for (const width of [390, 320]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul', reducedMotion: 'reduce'});
    await QUIET(ctx);
    const p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    p.on('console', m => { if (m.type() === 'error' && !BG.hold(m)) errs.push(m.text().slice(0, 200)); });
    const W = '㉘ 큰 갈래 · 세 거름 [' + width + '] ';
    await open(p, '#/k'); // 주문 1129-1955 — 서른여섯 꾀 칸은 꾀 탭으로
    if (same) await p.waitForFunction(() => document.querySelector('#su main.sj-page > section.sj-s36:not(.sj-wait)'), null, {timeout: 15000}).catch(() => {});
    const g = await p.evaluate(() => {
      const txt = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), sec = document.querySelector('#su main.sj-page > section.sj-s36:not(.sj-wait)'), th = sec?.querySelector(':scope > .sj-th');
      for (const d of th?.querySelectorAll('details.sj-thd') ?? []) d.open = true; // 서랍을 열어 회사 단추 크기를 잼
      return {sec: !!sec,
        th: th ? {before: !!th.nextElementSibling?.matches?.('ol.sj-tricks'), h: txt(th.querySelector('.sj-thh3')), lead: txt(th.querySelector('.sj-thlead')), note: txt(th.querySelector('.sj-thnote')), cap: txt(th.querySelector(':scope > .sj-pm .sj-pmb')),
          rows: [...th.querySelectorAll('ol.sj-thl > li.sj-thr')].map(li => { const bar = li.querySelector('svg.sj-thbar');
            return {g: li.getAttribute('data-g'), num: txt(li.querySelector('.sj-thn')), name: txt(li.querySelector('.sj-thg')), c: txt(li.querySelector('.sj-thc')), v: txt(li.querySelector('.sj-thv')), ud: txt(li.querySelector('.sj-thud')),
              way: bar?.getAttribute('data-way') ?? null, w: bar ? +bar.getAttribute('data-w') : null, sum: txt(li.querySelector('details.sj-thd > summary')),
              cos: [...li.querySelectorAll('a.sj-thco')].map(a => [a.getAttribute('href'), txt(a.querySelector('b')), txt(a.querySelector('span'))])}; }),
          wide: th.getBoundingClientRect().right <= innerWidth + 0.5 && th.getBoundingClientRect().left >= -0.5, small: [...th.querySelectorAll('a, summary')].filter(a => { const r = a.getBoundingClientRect(); return r.width < 47.5 || r.height < 47.5; }).length,
          font: Math.min(...[...th.querySelectorAll('p, b, span, a, summary, h3')].filter(e => e.textContent.trim()).map(e => parseFloat(getComputedStyle(e).fontSize))), text: th.innerText} : null,
        fun: [...(sec?.querySelectorAll('li.sj-tk') ?? [])].map(li => { const f = li.querySelector('details.sj-cos .sj-fun');
          return [li.getAttribute('data-k'), f ? {l: txt(f.querySelector('.sj-funl')), rows: [...f.querySelectorAll('.sj-funs > li')].map(x => [txt(x.querySelector('span')), txt(x.querySelector('b'))]), k: txt(f.querySelector('.sj-funk'))} : null]; }),
        pick: [...(sec?.querySelectorAll('details.sj-how .sj-pick') ?? [])].map(txt), cut: [...(sec?.querySelectorAll('details.sj-how .sj-pickcut > li') ?? [])].map(txt)};
    });
    const thGot = g.th ? {before: g.th.before, h: g.th.h, lead: g.th.lead, note: g.th.note, cap: g.th.cap, rows: g.th.rows} : null;
    const names28 = [...new Set(K36.flatMap(k => same ? G36.lists[k].map(c => c.name) : []))].sort((a, b) => b.length - a.length);
    const plain28 = names28.reduce((t, n) => t.split(n).join(''), g.th?.text ?? '');
    check(!same ? !g.th : wantTh ? JSON.stringify(thGot) === JSON.stringify(wantTh) && g.th.wide && g.th.small === 0 && g.th.font >= 16.95 && !/[A-Za-z%]/.test(plain28) : !g.th,
      W + '꾀 탭 꾀 칸 맨 위 큰 갈래 차례(주문 1116-1601 · 주문 1129-1955 첫 쪽에서 꾀 탭으로) — 다섯 = 따로 센 것 · 차례 · 이름 · 회사 수 · 꾀 답에 나온 번 · 붓 막대(오르면 오른쪽 · 길이 = 평균) · 100원이 평균 · 오른 곳 · 내린 곳 · 서랍 회사(누르면 그 회사) · 글씨 17 · 누름 48 · 영어 · 「%」 0',
      JSON.stringify({diff: wantTh && thGot ? Object.keys(wantTh).filter(x => JSON.stringify(wantTh[x]) !== JSON.stringify(thGot[x])) : [!!wantTh, !!thGot], row: wantTh && thGot ? (wantTh.rows.map((r, i) => (JSON.stringify(r) === JSON.stringify(thGot.rows[i]) ? null : [r, thGot.rows[i]])).find(Boolean) ?? null) : null,
        wide: g.th?.wide, small: g.th?.small, font: g.th?.font, en: (plain28.match(/.{0,8}[A-Za-z%]+.{0,8}/) ?? [''])[0]}).slice(0, 500));
    const funBadP = same ? g.fun.filter(([k, f]) => JSON.stringify(f) !== JSON.stringify(funWant(k))).map(([k]) => k) : [];
    check(!same || (g.fun.length === HOME36 && !funBadP.length && (!v2 || g.fun.filter(([, f]) => f).length >= ORD36.slice(0, HOME36).filter(k => G36.by?.[k] !== 'vol').length)),
      W + '꾀마다 「고르는 법」 칸 세 거름 수(주문 1116-1539) — 소거 · 꾀 뜻 · 흉내 내 보기 · 셋 다 · 고른 곳 = 자료(사고판 양 꾀는 그날 양이 있을 때)', JSON.stringify({n: g.fun.length, bad: funBadP.slice(0, 3), got: g.fun.find(([k]) => k === funBadP[0])?.[1] ?? null, want: funBadP[0] ? funWant(funBadP[0]) : null}).slice(0, 400));
    check(!same || (JSON.stringify(g.pick) === JSON.stringify(pickW28) && JSON.stringify(g.cut) === JSON.stringify(v2 ? P28.cut : [])),
      W + '꾀 차례 센 법 칸 — 세 거름 풀이(소거 열 가지 이름 = 자료 · 꾀 뜻 · 흉내 내 보기 200번씩 10번 · 꾀 점수 · 채우지 않음)', JSON.stringify({pick: g.pick, cut: g.cut.length}).slice(0, 400));
    check(!errs.length, W + '화면 오류 0', errs.slice(0, 3).join(' / '));
    await ctx.close();
  }
}
{ // ㉙ 주문 1120-0358(사장님 2026-11-20(마카오) 03:58 「이거 문제다 ㅙ결해라 디자인이 문제다 전체 다 수정하라」 — 휴대폰 사진: 꾀 모음 줄의 「정산에서 100원이 ○원이 됐어요」가 한 글자씩 세로로 무너짐)
  //   쪽마다 · 두 폭(390 · 320) · 큰 글씨(320) — 글이 세로로 무너진 곳(두 줄 넘게 한 줄에 두세 글자) 0 · 화면 옆으로 넘친 글 0 · 잘린 글 0
  //   일부러 세로로 쓴 표지 글(.sj-hwa) · 그림 속 글(svg) · 닫힌 서랍 · 크기가 정해진 도장(.sj-seal)은 뺌
  const FIND29 = () => {
    const inSwipe = e => { for (let a = e.parentElement; a && a.id !== 'su'; a = a.parentElement) { const c = getComputedStyle(a); if (/auto|scroll/.test(c.overflowX)) { const q = a.getBoundingClientRect(); return q.left >= -1 && q.right <= innerWidth + 1 && a.scrollWidth > a.clientWidth; } } return false; };
    const W = innerWidth, out = [], txtOf = e => [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').replace(/\s+/g, ' ').trim();
    for (const e of document.querySelectorAll('#su main *, #su .sj-top *, #su .sj-tabs *')) {
      const t = txtOf(e), chars = t.replace(/\s/g, '').length; if (chars < 3 || e.closest('svg, .sj-hwa, .sj-seal, details:not([open]) > :not(summary)')) continue;
      const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || /^vertical/.test(cs.writingMode)) continue;
      const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue;
      const fs = parseFloat(cs.fontSize), lh = parseFloat(cs.lineHeight) || fs * 1.45, ch = r.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - parseFloat(cs.borderTopWidth) - parseFloat(cs.borderBottomWidth), lines = Math.max(1, Math.round(ch / lh));
      const at = (e.parentElement?.className && typeof e.parentElement.className === 'string' ? e.parentElement.className.trim().split(/\s+/)[0] + ' > ' : '') + ((typeof e.className === 'string' && e.className.trim()) || e.tagName.toLowerCase());
      if (chars >= 4 && ((lines >= 3 && chars / lines < 3) || (lines >= 2 && chars / lines < 2.2))) out.push(['세로', at, Math.round(r.width), lines, t.slice(0, 20)]);
      if ((r.right > W + 1 || r.left < -1) && !inSwipe(e)) out.push(['넘침', at, Math.round(r.left), Math.round(r.right), t.slice(0, 20)]); // 옆으로 넘겨 보는 칸(가로 스크롤 · 칸 자신은 화면 안 — 오늘의 꾀 한 장 · 주문 1126-1249) 속 다음 장은 넘침이 아님
      if (/hidden|clip/.test(cs.overflowX + ' ' + cs.overflow) && e.scrollWidth > e.clientWidth + 2 && cs.textOverflow !== 'ellipsis') out.push(['잘림', at, e.scrollWidth, e.clientWidth, t.slice(0, 20)]);
    }
    if (document.documentElement.scrollWidth > W + 1) out.push(['쪽 넘침', document.documentElement.scrollWidth]);
    return out;
  };
  const G29 = await J('/su/data/su21-s36.json').catch(() => null), K29 = Array.isArray(G29?.kinds) ? G29.kinds : [], C29 = K29.map(k => G29?.lists?.[k]?.[0]?.code).find(c => /^[0-9A-Z]{6}$/.test(String(c ?? ''))) ?? null;
  const PAGES29 = ['#/', '#/k', '#/k/' + (K29[0] ?? 'g01'), ...(C29 ? ['#/c/' + C29] : []), '#/r/t', '#/q', '#/j', '#/o', '#/l']; // #/l 장부(주문 1120-1705) // #/o 여러 꾀가 고른 회사(주문 1120-0950)
  for (const [width, big] of [[390, false], [320, false], [320, true]]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul', reducedMotion: 'reduce'});
    await QUIET(ctx);
    await ctx.addInitScript(b => { try { localStorage.setItem('su-big-text', b ? '1' : '0'); } catch { /* 저장소 없음 */ } }, big);
    const p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    const W = '㉙ 글 무너짐 [' + width + (big ? ' · 큰 글씨' : '') + '] ';
    for (const hh of PAGES29) {
      await open(p, hh);
      if (hh === '#/' || hh === '#/k') await p.waitForFunction(() => !document.querySelector('#su main.sj-page > section.sj-s36.sj-wait'), null, {timeout: 15000}).catch(() => {});
      const bad = await p.evaluate(FIND29);
      check(!bad.length, W + hh + ' — 글이 세로로 무너진 곳 · 옆으로 넘친 글 · 잘린 글 0(주문 1120-0358)', JSON.stringify(bad.slice(0, 4)));
    }
    check(!errs.length, W + '화면 오류 0', errs.slice(0, 3).join(' / '));
    await ctx.close();
  }
}
{ // ㉚ 주문 1120-0950(사장님 2026-11-20(마카오) 09:50 「꾀 쪽 맨 위에도 어느 태세인지 표지 … 36가지 종목 중 많이 추천된 순서 … 추천 횟수 … 추적 … 꺾은선」)
  //   가) 꾀 쪽 맨 위 표지 = 첫 쪽 세 태세 줄(⑫-2 가 따로 다시 센 꾀)과 같은 꾀 · 같은 태세 · 다른 꾀에는 표지 0
  //   나) 여러 꾀가 고른 회사(#/o) = 이 검사가 정산 장부(su21-settle.json buys) + 오늘 꾀 칸(su21-s36.json lists)으로 따로 다시 센 「그날 고른 꾀 수」 · 많이 고른 차례 · 두 꾀 넘게 · 스물까지
  //       줄마다 꺾은선 · 「꾀 ○가지가 골랐어요」 · 손실 먼저(가장 낮을 때 → 지금) · 「추천」 「%」 0 · 앞날 아님 한 줄
  const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
  await QUIET(ctx);
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
  const W = '㉚ [390] ';
  await open(p, '#/');
  const sw30 = stanceWant(T0?.sun ?? null), st30 = sw30 && !sw30.none ? [['def', sw30.ks[0]], ['mid', sw30.ks[1]], ['att', sw30.ks[2]]].filter(([, k]) => !!k) : []; // 첫 쪽 세 태세 칸은 지움(주문 1126-1748) — 같은 셈을 검사가 따로 함
  const other = ['g01', 'g02', 'g03'].find(k => !st30.some(x => x[1] === k));
  const tagBad = [];
  for (const [st, k] of [...st30, ...(other ? [[null, other]] : [])]) {
    await open(p, '#/k/' + k);
    const t = await p.evaluate(() => { const ph = document.querySelector('#su main.sj-page[data-page="kkoe"] section.sj-ph'), a = ph?.querySelector(':scope > a.sj-kst3');
      return {has: !!a, st: a?.getAttribute('data-st') ?? null, afterKick: !!a && a.previousElementSibling?.matches('.sj-k'), txt: (a?.textContent ?? '').replace(/\s+/g, ' ').trim()}; });
    if (st ? !(t.has && t.st === st && t.afterKick && /(수비형|보편형|공격형) 꾀예요/.test(t.txt)) : t.has) tagBad.push([k, st, t]);
  }
  check(!tagBad.length, W + '가) 꾀 쪽 맨 위 세 태세 표지 — 검사가 sun.rank 로 따로 센 세 태세와 같은 꾀 · 같은 태세 · 다른 꾀에는 없음(첫 쪽 칸은 주문 1126-1748 로 지움)', JSON.stringify({st30, tagBad}).slice(0, 400));
  const D30 = await J('/su/data/su21-settle.json').catch(() => null), G30 = T0?.s36n && G0?.schema === 'su21-s36-1' && Array.isArray(G0?.kinds) && G0.kinds.length === 36 ? G0 : null;
  const KK = /^g(0[1-9]|[12]\d|3[0-6])$/, CD = /^[0-9A-Z]{6}$/, seen = new Map(), add = (d, c, k) => { const m = seen.get(d) ?? new Map(); seen.set(d, m); (m.get(c) ?? m.set(c, new Set()).get(c)).add(k); };
  const PK30 = D30?.pk && typeof D30.pk === 'object' && !Array.isArray(D30.pk) ? D30.pk : {}, F30 = (D30?.buy5?.on === 'next' || D30?.buy5?.on === 'noon') && /^\d{4}-\d{2}-\d{2}$/.test(String(D30?.buy5?.from ?? '')) ? D30.buy5.from : null; // 11월 30일 판부터는 산 셈이 꾀 다섯 이상만 · 다음 장날 — 그날들은 고른 곳(pk)으로 셈(주문 1128-2046 · 1128-2351)
  for (const b of Array.isArray(D30?.buys) ? D30.buys : []) { const k = D30.kinds?.[b?.[1]]; if (KK.test(String(k)) && /^\d{4}-\d{2}-\d{2}$/.test(String(b[0])) && CD.test(String(b[2])) && !PK30[b[0]] && !(F30 && b[0] >= F30)) add(b[0], b[2], k); }
  for (const [d, x] of Object.entries(PK30)) for (const [k, L] of Object.entries(x ?? {})) if (KK.test(k) && Array.isArray(L)) for (const c of L) if (CD.test(String(c))) add(d, String(c), k);
  const td = G30?.asOf?.board;
  if (td && G30?.lists && ![...seen.keys()].some(d => d > td)) { const m = new Map(); for (const [k, L] of Object.entries(G30.lists)) if (KK.test(k) && Array.isArray(L)) for (const c of L) { const code = String(c?.code ?? ''); if (CD.test(code)) (m.get(code) ?? m.set(code, new Set()).get(code)).add(k); } if (m.size) seen.set(td, m); }
  const days = [...seen.keys()].sort(), last = days.length ? seen.get(days[days.length - 1]) : new Map(), cntOf = (d, c) => seen.get(d)?.get(c)?.size ?? 0;
  const q = [...last].map(([c, S]) => [c, S.size]).filter(([, n]) => n >= 2), want = q.length > 20 ? null : new Map(q);
  await open(p, '#/o');
  const o = await p.evaluate(() => { const main = document.querySelector('#su main.sj-page[data-page="picks"]'), t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim();
    return {main: !!main, rule: main?.querySelector('section.sj-pks')?.getAttribute('data-rule') ?? null, text: main?.innerText ?? '', wide: document.documentElement.scrollWidth <= innerWidth + 1,
      rows: [...(main?.querySelectorAll('ol.sj-pkl > li.sj-pk') ?? [])].map(li => ({c: li.getAttribute('data-code'), n: +li.getAttribute('data-now'), href: li.querySelector('a.sj-pka')?.getAttribute('href') ?? '', say: t(li.querySelector('.sj-pkn b')),
        sp: !!li.querySelector('svg.sj-pksp circle'), fs: parseFloat(getComputedStyle(li.querySelector('.sj-pkn')).fontSize), m: t(li.querySelector('.sj-pkm'))})),
      chart: !!main?.querySelector('section.sj-pkg svg.sj-pkc'), legend: main?.querySelectorAll('section.sj-pkg ul.sj-pkcl > li').length ?? 0, safe: t(main?.querySelector('p.sj-safe')), tab: t(document.querySelector('#su .sj-tabs a[aria-current="page"]'))}; });
  const rowsOk = o.rows.every((r, i) => CD.test(r.c ?? '') && r.n >= 2 && r.n === cntOf(days[days.length - 1], r.c) && (!want || want.get(r.c) === r.n) && r.href === '#/c/' + r.c && r.say === '꾀 ' + r.n + '가지가 골랐어요.' && r.sp && r.fs >= 16.95
    && (!r.m || /^한 달 가운데 가장 낮을 때 100원이 [\d.]+원/.test(r.m)) && (i === 0 || o.rows[i - 1].n >= r.n));
  check(o.main && o.rule === 'picks-v1' && rowsOk && (want ? o.rows.length === want.size : o.rows.length === 20) && (!o.rows.length || (o.chart && o.legend === Math.min(5, o.rows.length)))
    && o.wide && /앞날을 맞히지 않고/.test(o.safe) && !/%|추천|사세요|사라|1등|대박|급등|수익률/.test(o.text) && o.tab === '', // 잡스 판 탭 넷(주문 1128-0755) — 이 쪽은 머리 줄 「⋯」 찾기로 가는 쪽(켜진 탭 0)
    W + '나) 여러 꾀가 고른 회사(#/o · 머리 줄 「⋯」 찾기로 · 켜진 탭 0 — 잡스 판 · 주문 1120-1220) — 이 검사가 장부로 다시 센 꾀 수와 같음 · 많이 고른 차례 · 줄마다 꺾은선 · 손실 먼저 · 「추천」 「%」 0 · 앞날 아님 한 줄',
    JSON.stringify({days: days.length, want: want ? want.size : 'many', got: o.rows.slice(0, 6).map(r => [r.c, r.n, r.say.slice(0, 12)]), chart: o.chart, legend: o.legend, wide: o.wide, tab: o.tab}).slice(0, 500));
  if (o.rows.length) { // 다) 회사 쪽 날마다 고른 꾀 수 꺾은선(주문 1120-1040) — 이 검사가 다시 센 날마다 꾀 수와 같음
    const r0 = o.rows[0], wantN = days.map(d => cntOf(d, r0.c));
    await open(p, '#/c/' + r0.c);
    const cb = await p.evaluate(() => { const b = document.querySelector('#su main.sj-page[data-page="co"] section.sj-cok .sj-cpkbox');
      return b ? {days: b.getAttribute('data-days'), now: b.getAttribute('data-now'), dots: b.querySelectorAll('svg.sj-cpk circle').length, go: b.querySelector('a.sj-go')?.getAttribute('href') ?? '', t: (b.querySelector('.sj-cpkt')?.textContent ?? '').trim(), fs: parseFloat(getComputedStyle(b.querySelector('.sj-cpkt')).fontSize)} : null; });
    check(!!cb && cb.days === String(days.length) && cb.now === String(wantN[wantN.length - 1]) && cb.dots === days.length && cb.go === '#/o' && cb.t.includes('꾀') && cb.fs >= 16.95 && !/%|추천/.test(cb.t),
      W + '다) 회사 쪽 날마다 고른 꾀 수 꺾은선(주문 1120-1040) — 다시 센 꾀 수와 같음 · 점 = 날 수 · 여러 꾀가 고른 회사로 가는 고리', JSON.stringify({c: r0.c, wantN, cb}).slice(0, 300));
  }
  check(!errs.length, W + '화면 오류 0', errs.slice(0, 3).join(' / '));
  await ctx.close();
}
{ // ㉛ 주문 1120-1447(사장님 2026-11-20(마카오) 14:47 「종목 검색 기능 … 검색창 … 상세 정보를 한눈에 … 연간 수익률 및 기간별 주가 변동률 현재 주가와 과거 주가 흐름 … 매출, 영업이익 … 7단 분석 … 뉴스 … 공시」 · 15:27 「5시까지」)
  //   가) 회사 탭(#/o) 맨 위 찾기 칸 — 이 검사가 /atlas/data/mkt.json 으로 따로 고른 곳과 같음(이름 그대로 → 그 회사 맨 위 · 번호 → 그 회사 · 없는 이름 → 줄 0 · 「찾는 회사가 없어요」) · 누르면 #/c/<번호>
  //   나) 회사 쪽 여섯 칸(주문 1130-1243 · 옛 「값과 실적」 칸을 바꿈) — 찾기 → 한눈에 → 하는 일 → 번 돈 세 해 → 조심할 것 셋(손실 먼저) → 지나온 길 · 지금 값 · 1주 · 1달 · 1년 100원이 · 세 해 번 돈 = 이 검사가 자료(co · days · 새 판)로 다시 셈(co6Want) · 「%」 · 「전망」 0
  //   다) 더 알아보기 — 옛 단계 고리(3 ~ 5단 = /next/?su=back#/w/<번호>(/past · rivals) · 6 · 7 grow · range 는 남의 짐작이라 지움) · 바깥 증권사 글(새 창) · 뉴스 · 회사 알림 바깥 고리는 지나온 길 칸 · 증권사 앞날 값 · 사고팔기 의견은 화면 글 0
  const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
  await QUIET(ctx);
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
  const W = '㉛ [390] ', CD = /^[0-9A-Z]{6}$/, nm = t => String(t ?? '').normalize('NFC').toLowerCase().replace(/[\s·.\-()]/g, '');
  const MK = await J('/atlas/data/mkt.json').catch(() => null), CO = MK?.companies && typeof MK.companies === 'object' ? Object.entries(MK.companies).filter(([c, o]) => CD.test(c) && typeof o?.n === 'string' && o.n) : [];
  const pick = CO.find(([c, o]) => c === (FC?.code ?? '005930')) ?? CO.find(([, o]) => !CO.some(([, x]) => x !== o && nm(x.n).startsWith(nm(o.n)) && nm(x.n) !== nm(o.n))) ?? CO[0] ?? null; // 이름이 다른 이름의 앞머리가 아닌 회사(이름 그대로 쓰면 맨 위가 하나로 정해짐)
  await open(p, '#/o');
  const typeIn = async q => { await p.fill('#su section.sj-find input.sj-findi', q); await p.waitForFunction(q => { const n = document.querySelector('#su .sj-findn')?.textContent ?? ''; return !q || /누르면|찾는 회사가 없어요|받지 못했어요/.test(n); }, q, {timeout: 15000}).catch(() => {});
    return p.evaluate(() => ({rows: [...document.querySelectorAll('#su .sj-findl > li.sj-findr')].map(li => [li.getAttribute('data-code'), li.querySelector('a.sj-finda')?.getAttribute('href') ?? '', (li.querySelector('a.sj-finda > b')?.textContent ?? '').trim()]), note: (document.querySelector('#su .sj-findn')?.textContent ?? '').trim()})); };
  const fb = await p.evaluate(() => { const sec = document.querySelector('#su main.sj-page[data-page="picks"] > section.sj-find'), i = sec?.querySelector('input.sj-findi'), r = i?.getBoundingClientRect();
    return {has: !!i, first: !!sec && sec.previousElementSibling?.matches('section.sj-ph') === true, type: i?.getAttribute('type') ?? '', label: i?.getAttribute('aria-label') ?? '', h: r ? Math.round(r.height) : 0, fs: i ? parseFloat(getComputedStyle(i).fontSize) : 0}; });
  const byName = pick ? await typeIn(pick[1].n) : null, byCode = pick ? await typeIn(pick[0]) : null, none = await typeIn('없는회사이름가나다');
  const rowsOk = r => !!r && r.rows.length >= 1 && r.rows.length <= 8 && r.rows.every(([c, href, n]) => CD.test(c ?? '') && href === '#/c/' + c && MK.companies[c]?.n === n);
  check(fb.has && fb.first && fb.type === 'search' && /회사 찾기/.test(fb.label) && fb.h >= 48 && fb.fs >= 16.95 && !!pick && rowsOk(byName) && byName.rows[0][0] === pick[0] && rowsOk(byCode) && byCode.rows[0][0] === pick[0]
    && none.rows.length === 0 && /찾는 회사가 없어요/.test(none.note),
    W + '가) 회사 찾기(#/o 맨 위) — 이름 그대로 → 그 회사가 맨 위 · 번호 → 그 회사 · 없는 이름 → 줄 0 · 줄마다 #/c/<번호> · 이름 = 회사 목록 그대로 · 칸 높이 48 · 글 17px 넘게',
    JSON.stringify({fb, pick: pick?.[0], byName: byName?.rows.slice(0, 3), byCode: byCode?.rows.slice(0, 2), none}).slice(0, 500));
  if (pick) { // 고른 회사를 누르면 그 회사 쪽
    await typeIn(pick[1].n); await p.click('#su .sj-findl > li.sj-findr:first-child a.sj-finda'); await p.waitForFunction(c => location.hash === '#/c/' + c && !!document.querySelector('#su main.sj-page[data-page="co"]'), pick[0], {timeout: 15000}).catch(() => {});
    check(await p.evaluate(c => location.hash === '#/c/' + c && !!document.querySelector('#su main.sj-page[data-page="co"]'), pick[0]), W + '가) 찾은 줄을 누르면 그 회사 쪽(#/c/<번호>)', pick[0]);
  }
  for (const code of [pick?.[0], FC?.code].filter((c, i, a) => c && a.indexOf(c) === i)) { // 주문 1130-1243 — 옛 「값과 실적」 칸은 여섯 칸(한눈에 · 하는 일 · 번 돈 세 해 · 조심할 것 셋 · 지나온 길과 요즘 소식)으로 · 숫자 하나하나는 검사 55
    const w6 = await co6Want(code).catch(() => null);
    await open(p, '#/c/' + code);
    const g = await p.evaluate(() => { const m = document.querySelector('#su main.sj-page[data-page="co"]'), l = m?.querySelector(':scope > section.sj-colink'), pa = m?.querySelector(':scope > section.sj-copa'), t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim();
      const six = m ? [...m.children].slice(0, 6).map(e => e.tagName.toLowerCase() + '.' + [...e.classList].filter(c => /^sj-co(find|g|wk|fn|wr|pa)$/.test(c)).join('.')) : [];
      return {six, now: t(m?.querySelector('section.sj-cog .sj-cgp')), sp: [...(pa?.querySelectorAll('ul.sj-cpsp > li') ?? [])].map(li => [li.getAttribute('data-span'), t(li.querySelector('b'))]),
        fin: [...(m?.querySelectorAll('section.sj-cofn div.sj-cfg') ?? [])].map(d => [d.getAttribute('data-k'), ...[...d.querySelectorAll('li.sj-cfr')].map(li => li.getAttribute('data-year') + ':' + t(li.querySelector('.sj-cfv')))]),
        lossFirst: !!m?.querySelector(':scope > section.sj-cowr + section.sj-copa'), vt: [...(m?.querySelectorAll(':scope > :is(section.sj-cog, section.sj-cowk, section.sj-cofn, section.sj-cowr, section.sj-copa)') ?? [])].map(e => e.innerText).join(' '),
        lt: l?.innerText ?? '', seven: [...(l?.querySelectorAll('ol.sj-co7 > li a') ?? [])].map(a => a.getAttribute('href')), outs: [...(l?.querySelectorAll('a.sj-colout') ?? [])].map(a => [a.getAttribute('href'), a.getAttribute('target'), a.getAttribute('rel')]),
        news: [...(pa?.querySelectorAll('a.sj-colout') ?? [])].map(a => [a.getAttribute('href'), a.getAttribute('target'), a.getAttribute('rel')])}; });
    const finW = w6 ? w6.fin.map(([k, rows]) => [k, ...rows.map(([y, v]) => y + ':' + v)]) : null, spW = w6 ? w6.spans.map(([k, v]) => [k, v]) : null;
    const okV = !!w6 && JSON.stringify(g.six) === JSON.stringify(['section.sj-cofind', 'section.sj-cog', 'section.sj-cowk', 'section.sj-cofn', 'section.sj-cowr', 'section.sj-copa']) && g.now === w6.nowT && g.lossFirst
      && JSON.stringify(g.sp) === JSON.stringify(spW) && JSON.stringify(g.fin) === JSON.stringify(finW) && !/%/.test(g.vt) && /앞으로 어떻게 될지는 아무도 몰라요/.test(g.vt) && !/전망/.test(g.vt);
    check(okV, W + '나) 회사 쪽 여섯 칸(#/c/' + code + ' · 주문 1130-1243) — 찾기 → 한눈에 → 하는 일 → 번 돈 세 해 → 조심할 것 셋(손실 먼저) → 지나온 길 · 지금 값 · 1주 · 1달 · 1년 100원이 · 세 해 번 돈 = 이 검사가 자료(co · 새 판)로 다시 셈 · 「%」 · 「전망」 0',
      JSON.stringify({six: g.six, now: g.now, nowW: w6?.nowT, sp: g.sp, spW, fin: g.fin.slice(0, 1), finW: finW?.slice(0, 1)}).slice(0, 600));
    const sevenW = ['w/' + code, 'w/' + code + '/past', 'w/' + code + '/rivals'].map(x => '/next/?su=back#/' + x), gone = ['/grow', '/range'];
    const okL = sevenW.every(x => g.seven.includes(x)) && !g.seven.some(x => gone.some(y => x.endsWith(y))) && JSON.stringify(g.outs) === JSON.stringify([['https://finance.naver.com/item/coinfo.naver?code=' + code, '_blank', 'noopener noreferrer']])
      && JSON.stringify(g.news) === JSON.stringify([['https://finance.naver.com/item/news.naver?code=' + code, '_blank', 'noopener noreferrer']]) && !/목표|매수|매도|추천|전망|%/.test(g.lt) && /앞날을 맞히는 글이라서/.test(g.lt);
    check(okL, W + '다) 더 알아보기(#/c/' + code + ') — 옛 단계 고리(3 ~ 5단 · 6 「앞으로 클까?」 · 7 「범위」는 남의 짐작이라 지움 — 주문 1130-1243 A04 ②) · 바깥 증권사 글 하나 · 뉴스 · 회사 알림 바깥 고리는 지나온 길 칸으로(새 창) · 증권사 앞날 값 · 사고팔기 의견 글 0',
      JSON.stringify({seven: g.seven, outs: g.outs, news: g.news, lt: g.lt.slice(0, 120)}).slice(0, 500));
    pageRules(await measure(p), W + '회사 쪽 #/c/' + code);
  }
  check(!errs.length, W + '화면 오류 0', errs.slice(0, 3).join(' / '));
  await ctx.close();
}
{ // ㉜ 주문 1120-1705(사장님 2026-11-20(마카오) 17:05 「종목 찾기를 선물 옆에 배치 … 날짜별로 어떤종목을 … 얼마나 … 어떻게 됐는지 그래프와 데이타로 … 하단에 … 탭 … 적당한 이름 … 모든 거래내역 추적하고 기록」)
  //   가) 맨 위 「찾기」 = 선물 바로 앞 · 보임 · #/o · 누르면 회사 탭 찾기 칸에 커서 · 세 폭(390 · 360 · 320)에서 머리 줄 한 줄(높이 그대로)
  //      (주문 1127-2320 「한국어 · 영어」 탭은 머리 줄 아래 따로 한 줄 — 머리 줄 높이는 그 줄을 빼고 잼 · 탭은 ㊾)
  //   나) 장부(#/l · 탭 「장부」 켜짐) = 이 검사가 정산 장부(su21-settle.json buys · now · qty)로 따로 다시 셈 — 모두 산 돈 · 지금 · 산 날 수 · 회사 수 · 날마다(새 날 먼저 · 회사 곳 수 · 산 번 · 산 돈) · 회사마다 산 돈 차례(맨 위 스물)
  //       꺾은선 · 막대 그림 · 손실 먼저 한 줄 · 「%」 「매수」 「수익률」 0 · 앞날 아님 한 줄
  const W = '㉜ ';
  for (const width of [390, 360, 320]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx);
    const p = await ctx.newPage();
    await open(p, '#/k');
    await p.click('#su .sj-top summary.sj-menub', {timeout: 8000}).catch(() => {}); // 잡스 판(주문 1128-0755) — 찾기 · 듣기 · 글씨는 머리 줄 「⋯」 안(한 번 더 누르면) · 선물은 머리 줄에 늘 보임(주문 0338 · 틀림 283)
    const t = await p.evaluate(() => { const a = document.querySelector('#su .sj-top .sj-tools a.sj-findtop'), g = document.getElementById('giftBtn'), top = document.querySelector('#su .sj-top'), r = a?.getBoundingClientRect(), rg = g?.getBoundingClientRect();
      return {has: !!a, shown: !!a && getComputedStyle(a).display !== 'none' && (r?.width ?? 0) >= 47.5 && (r?.height ?? 0) >= 47.5, next: !!g && !!g.nextElementSibling?.matches?.('details.sj-menu') && a?.parentElement?.firstElementChild === a, row: !!r && !!rg && !!a?.closest('details.sj-menu[open]') && g?.parentElement === top && rg.width >= 47.5 && rg.height >= 47.5, href: a?.getAttribute('href') ?? '', txt: (a?.textContent ?? '').trim(), topH: (() => { const R = top?.getBoundingClientRect(), lg = top?.querySelector(':scope > .sj-lang'); if (!R) return 0; if (!lg) return Math.round(R.height); /* 「한국어 · 영어」 탭 한 줄(주문 1127-2320)은 머리 줄 아래 따로 — 그 줄은 빼고 잼 */ const rs = [...top.children].filter(c => c !== lg).map(c => c.getBoundingClientRect()).filter(r => r.height > 0); return Math.round(Math.max(...rs.map(r => r.bottom)) - R.top + parseFloat(getComputedStyle(top).paddingBottom)); })(), wide: document.documentElement.scrollWidth <= innerWidth + 1}; });
    let focus = null;
    if (t.has) { await p.click('#su .sj-top a.sj-findtop'); await p.waitForFunction(() => location.hash === '#/o' && document.activeElement?.matches?.('input.sj-findi'), null, {timeout: 12000}).catch(() => {});
      focus = await p.evaluate(() => ({hash: location.hash, active: document.activeElement?.matches?.('#su main.sj-page[data-page="picks"] input.sj-findi') ?? false})); }
    check(t.has && t.shown && t.next && t.row && t.href === '#/o' && t.txt === '찾기' && t.topH <= 72 && t.wide && focus?.hash === '#/o' && focus.active,
      W + '[' + width + '] 가) 맨 위 「찾기」 — 머리 줄 「⋯」 맨 앞 · 금빛 선물 단추는 머리 줄에 늘 보이고 「⋯」 바로 앞(주문 0338 · 1120-1705 · 틀림 283) · 48 넘게 · 누르면 회사 탭 찾기 칸에 커서 · 머리 줄 한 줄', JSON.stringify({t, focus}).slice(0, 300));
    await ctx.close();
  }
  const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
  await QUIET(ctx);
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
  const DL = await J('/su/data/su21-settle.json').catch(() => null), KK = /^g(0[1-9]|[12]\d|3[0-6])$/, q = Number.isFinite(DL?.qty) ? DL.qty : 10;
  const rows = Array.isArray(DL?.buys) && Array.isArray(DL?.kinds) ? DL.buys.filter(b => Array.isArray(b) && KK.test(String(DL.kinds[b[1]] ?? '')) && typeof b[3] === 'number' && Number.isFinite(b[3]) && b[3] > 0).map(([d, ki, c, buy]) => {
    const okN = Array.isArray(DL.now?.[c]) && typeof DL.now[c][0] === 'number' && Number.isFinite(DL.now[c][0]), nw = okN ? DL.now[c][0] : buy, nd = okN ? DL.now[c][1] : d;
    return {d, c, k: String(DL.kinds[ki]), cost: buy * q, val: nw * q, one: !(nd > d)}; }) : [];
  const dayM = new Map(), coM = new Map();
  for (const r of rows) { const a = dayM.get(r.d) ?? dayM.set(r.d, {cos: new Set(), n: 0, cost: 0}).get(r.d); a.cos.add(r.c); a.n++; a.cost += r.cost; const b = coM.get(r.c) ?? coM.set(r.c, {cost: 0}).get(r.c); b.cost += r.cost; }
  const W2 = {cost: Math.round(rows.reduce((s, r) => s + r.cost, 0)), val: Math.round(rows.reduce((s, r) => s + r.val, 0)), days: dayM.size, cos: coM.size,
    dayRows: [...dayM.keys()].sort().reverse().map(d => [d, dayM.get(d).cos.size, dayM.get(d).n]), top: [...coM].sort((a, b) => b[1].cost - a[1].cost || (a[0] < b[0] ? -1 : 1)).slice(0, 20).map(([c]) => c)};
  // 거르개 열여덟(주문 1120-1817) — 이 검사가 따로 셈: 기간(마지막 장날 N) · 묶기(회사 · 꾀) · 결과(늘어남 · 줄어듦 — 하루치는 뺌) · 차례(+ 같으면 산 돈 큰 곳 · 이름표 차례)
  const allDays = [...dayM.keys()].sort(), stR = x => (x.one ? 'one' : Math.round(x.val - x.cost) > 0 ? 'up' : Math.round(x.val - x.cost) < 0 ? 'dn' : 'eq');
  const CMPW = {loss: (a, b) => (a.val - a.cost) - (b.val - b.cost), cost: (a, b) => b.cost - a.cost, high: (a, b) => b.val / b.cost - a.val / a.cost};
  const viewW = (by, nDays, res, sort) => { const keepD = new Set(nDays ? allDays.slice(-nDays) : allDays), m = new Map();
    for (const r of rows) { if (!keepD.has(r.d)) continue; const key = by === 'k' ? r.k : r.c, g = m.get(key) ?? m.set(key, {key, cost: 0, val: 0, one: true}).get(key); g.cost += r.cost; g.val += r.val; g.one = g.one && r.one; }
    return [...m.values()].filter(x => res === 'all' || stR(x) === res).sort((a, b) => CMPW[sort](a, b) || b.cost - a.cost || (a.key < b.key ? -1 : a.key > b.key ? 1 : 0)); };
  await open(p, '#/l'); await p.evaluate(() => { for (const d of document.querySelectorAll('#su section.sj-ldf details.sj-ldfmore')) d.open = true; }); // 거르개 열다섯 서랍(주문 1127-1922)을 열고 잼
  const readL = () => p.evaluate(() => { const l = document.querySelector('#su section.sj-ldf .sj-ldlist');
    return {d: l ? Object.fromEntries([...l.attributes].filter(a => a.name.startsWith('data-')).map(a => [a.name.slice(5), a.value])) : null, keys: [...(l?.querySelectorAll(':scope > ol.sj-ldl1 > li.sj-ldr, :scope > details.sj-ldmore > ol > li.sj-ldr') ?? [])].map(li => li.getAttribute('data-key')),
      days: [...(l?.querySelectorAll(':scope > details.sj-ldd') ?? [])].map(d => [d.getAttribute('data-day'), +d.getAttribute('data-n'), d.querySelectorAll('li.sj-ldr').length, d.open])}; });
  const g = await p.evaluate(() => { const m = document.querySelector('#su main.sj-page[data-page="ledger"]'), sec = m?.querySelector('section.sj-ldg'), f = m?.querySelector('section.sj-ldf'), t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim();
    const ch = [...(f?.querySelectorAll('button.sj-ldchip') ?? [])];
    return {main: !!m, rule: sec?.getAttribute('data-rule') ?? null, cost: +(sec?.getAttribute('data-cost') ?? NaN), val: +(sec?.getAttribute('data-val') ?? NaN), days: +(sec?.getAttribute('data-days') ?? NaN), cos: +(m?.querySelector('section.sj-ldfind')?.getAttribute('data-n') ?? 0),
      frule: f?.getAttribute('data-rule') ?? null, chips: ch.length, groups: ['view', 'span', 'res', 'sort'].map(k => ch.filter(b => b.dataset.g === k).length), on: ch.filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.dataset.g + ':' + b.dataset.v),
      small: ch.filter(b => b.getBoundingClientRect().height < 47.5 || parseFloat(getComputedStyle(b).fontSize) < 16.95).length, charts: sec ? [!!sec.querySelector('svg.sj-ldc polyline.sj-ldval'), !!sec.querySelector('svg.sj-ldb rect.sj-ldbar')] : [],
      loss: t(m?.querySelector('.sj-loss')), text: m?.innerText ?? '', tab: t(document.querySelector('#su .sj-tabs a[aria-current="page"]')), wide: document.documentElement.scrollWidth <= innerWidth + 1}; });
  const L0 = await readL(), opW = (() => { const i = L0.days.findIndex(([, , , o]) => o); return i; })();
  const dayOk = JSON.stringify(L0.days.map(([d, n]) => [d, n])) === JSON.stringify(W2.dayRows.map(([d, n]) => [d, n])) && L0.days.every(([d, n, li]) => li === n) && L0.days.filter(x => x[3]).length === 1;
  const tap = async (gk, v) => { await p.evaluate(() => { for (const d of document.querySelectorAll('#su section.sj-ldf details.sj-ldfmore')) d.open = true; }); await p.click('#su section.sj-ldf button.sj-ldchip[data-g="' + gk + '"][data-v="' + v + '"]'); await p.waitForTimeout(120); };
  await tap('view', 'co'); await tap('sort', 'cost'); const LA = await readL();
  await tap('view', 'k'); await tap('res', 'dn'); await tap('sort', 'loss'); const LB = await readL(), WB = viewW('k', 0, 'dn', 'loss').map(x => x.key);
  await tap('view', 'co'); await tap('span', 'w1'); await tap('res', 'up'); await tap('sort', 'high'); const LC = await readL(), WCx = viewW('co', 5, 'up', 'high'), WC = WCx.map(x => x.key);
  const fOk = g.frule === 'ledger-filter-v1' && g.chips === 18 && JSON.stringify(g.groups) === '[3,6,3,6]' && JSON.stringify(g.on) === JSON.stringify(['view:day', 'span:all', 'res:all', 'sort:loss']) && g.small === 0
    && L0.d?.view === 'day' && dayOk && JSON.stringify(LA.keys.slice(0, 20)) === JSON.stringify(W2.top) && JSON.stringify(LB.keys) === JSON.stringify(WB)
    && JSON.stringify(LC.keys) === JSON.stringify(WC) && +LC.d?.n === WC.length && Math.abs(+LC.d?.cost - Math.round(WCx.reduce((s, x) => s + x.cost, 0))) <= 1;
  check(g.main && g.rule === 'ledger-v1' && Math.abs(g.cost - W2.cost) <= 1 && Math.abs(g.val - W2.val) <= 1 && g.days === W2.days && g.cos === W2.cos && fOk
    && (rows.length ? g.charts.every(Boolean) : true) && /줄어든|아직 돈이 줄어든 회사는 없어요/.test(g.loss) && !/%|매수|매도|수익률|추천|1등|대박/.test(g.text) && /앞날을 맞히지 않고/.test(g.text) && g.tab === '기록' && g.wide,
    W + '나) 장부(#/l · 탭 「장부」) — 이 검사가 정산 장부로 다시 센 모두 산 돈 · 지금 · 산 날 · 회사 수와 같음 · 거르개 열여덟(보기 셋 · 기간 여섯 · 결과 셋 · 차례 여섯 · 처음 날짜별 · 모두 · 모두 · 줄어든 돈 먼저) · 날짜별(새 날 먼저) · 회사별 산 돈 차례 · 꾀별 줄어든 것 · 1주 늘어난 것 100원이 많이 된 차례 = 다시 셈 · 「%」 「매수」 0',
    JSON.stringify({want: {cost: W2.cost, val: W2.val, days: W2.days, cos: W2.cos, top: W2.top.slice(0, 3), B: WB.slice(0, 4), C: WC.slice(0, 4), Cn: WC.length}, got: {cost: g.cost, val: g.val, days: g.days, cos: g.cos, chips: g.chips, groups: g.groups, on: g.on, small: g.small, d0: L0.days.slice(0, 2), op: opW, A: LA.keys.slice(0, 3), B: LB.keys.slice(0, 4), C: LC.keys.slice(0, 4), Cd: LC.d}}).slice(0, 700));
  { // 다) 장부에서 회사 찾기(주문 1120-1804) — 산 돈이 가장 큰 회사 이름 그대로 → 그 회사가 맨 위 · 산 날 줄 수 = 이 검사가 장부로 다시 센 그 회사 산 셈 수 · 없는 이름 → 0 · 「없는 회사예요」
    const c0 = W2.top[0] ?? null, nm0 = c0 ? (Array.isArray(DL?.co?.[c0]) ? DL.co[c0][0] : null) ?? c0 : null, n0 = c0 ? rows.filter(r => r.c === c0).length : 0;
    const typeL = async v => { await p.fill('#su section.sj-ldfind input.sj-ldfi', v); await p.waitForTimeout(250);
      return p.evaluate(() => ({cs: [...document.querySelectorAll('#su section.sj-ldfind .sj-ldfo > .sj-ldfc')].map(e => [e.getAttribute('data-code'), +e.getAttribute('data-n'), e.querySelectorAll('ol.sj-ldt > li').length]), note: (document.querySelector('#su section.sj-ldfind .sj-findn')?.textContent ?? '').trim()})); };
    const sec = await p.evaluate(() => { const s = document.querySelector('#su main.sj-page[data-page="ledger"] > section.sj-ldfind'), i = s?.querySelector('input.sj-ldfi'), r = i?.getBoundingClientRect();
      return {has: !!i, after: s?.previousElementSibling?.matches('section.sj-ph') === true, h: r ? Math.round(r.height) : 0, fs: i ? parseFloat(getComputedStyle(i).fontSize) : 0}; });
    const byName = nm0 ? await typeL(nm0) : null, none = await typeL('없는회사이름가나다'), byCode = c0 ? await typeL(c0) : null;
    check(sec.has && sec.after && sec.h >= 48 && sec.fs >= 16.95 && (!c0 || (byName.cs[0]?.[0] === c0 && byName.cs[0][1] === n0 && byName.cs[0][2] === n0 && byCode.cs[0]?.[0] === c0)) && none.cs.length === 0 && /없는 회사예요/.test(none.note),
      W + '다) 장부에서 회사 찾기(주문 1120-1804) — 머리 바로 아래 · 이름 그대로 → 그 회사 맨 위 · 산 날 줄 수 = 장부로 다시 센 산 셈 수 · 번호로도 · 없는 이름 → 0',
      JSON.stringify({sec, c0, nm0, n0, byName: byName?.cs.slice(0, 2), byCode: byCode?.cs.slice(0, 1), none}).slice(0, 400));
    await p.fill('#su section.sj-ldfind input.sj-ldfi', '');
  }
  { // 라) 고른 것 기억(주문 1120-1935 · 사장님 19:35 「어 그렇게 해」) — 나)에서 마지막으로 고른 회사별 · 1주 · 늘어난 것 · 100원이 많이 된 차례가 다른 쪽에 갔다 와도 그대로 · 「처음대로」를 누르면 날짜별 · 모두 · 모두 · 줄어든 돈 먼저 · 다시 와도 처음대로
    const onOf = () => p.evaluate(() => [...document.querySelectorAll('#su section.sj-ldf button.sj-ldchip[aria-pressed="true"]')].map(b => b.dataset.g + ':' + b.dataset.v).join(' ') + ' | ' + (document.querySelector('#su section.sj-ldf .sj-ldlist')?.getAttribute('data-view') ?? ''));
    await open(p, '#/k'); await open(p, '#/l'); const kept = await onOf();
    const rb = await p.evaluate(() => { const b = document.querySelector('#su section.sj-ldf button.sj-ldreset'), r = b?.getBoundingClientRect(); return b ? {h: Math.round(r.height), fs: parseFloat(getComputedStyle(b).fontSize), t: b.textContent.trim()} : null; });
    if (rb) await p.click('#su section.sj-ldf button.sj-ldreset');
    const reset1 = await onOf(); await open(p, '#/k'); await open(p, '#/l'); const reset2 = await onOf();
    const D0 = 'view:day span:all res:all sort:loss | day';
    check(kept === 'view:co span:w1 res:up sort:high | co' && !!rb && rb.h >= 47.5 && rb.fs >= 16.95 && rb.t === '처음대로' && reset1 === D0 && reset2 === D0,
      W + '라) 거르개 기억(주문 1120-1935) — 다른 쪽에 갔다 와도 고른 것 그대로 · 「처음대로」 = 날짜별 · 모두 · 모두 · 줄어든 돈 먼저 · 다시 와도 처음대로', JSON.stringify({kept, rb, reset1, reset2}).slice(0, 300));
  }
  { // 마) 그림을 누르면 그날 숫자(주문 1120-2041 · 사장님 20:41 「어 그렇게 해」) — 처음은 마지막 날 · 꺾은선 맨 왼쪽을 누르면 첫날까지 쌓인 돈 · 막대 첫째를 누르면 첫날 산 돈 = 이 검사가 장부로 다시 센 값 · 글 17px 넘게
    const dd = allDays, d0 = dd[0], dN = dd[dd.length - 1], c0 = Math.round(rows.filter(r => r.d === d0).reduce((s, r) => s + r.cost, 0)), v0 = Math.round(rows.filter(r => r.d === d0).reduce((s, r) => s + r.val, 0));
    const cN = Math.round(rows.reduce((s, r) => s + r.cost, 0)), vN = Math.round(rows.reduce((s, r) => s + r.val, 0)), cNb = Math.round(rows.filter(r => r.d === dN).reduce((s, r) => s + r.cost, 0));
    const rd = sel => p.evaluate(sel => { const e = document.querySelector(sel); return e ? {day: e.getAttribute('data-day'), cost: +e.getAttribute('data-cost'), val: +e.getAttribute('data-val'), t: e.textContent.trim(), fs: parseFloat(getComputedStyle(e).fontSize)} : null; }, sel);
    const tapAt = async (sel, fx) => { const b = await p.evaluate(sel => { const e = document.querySelector(sel); if (!e) return null; e.scrollIntoView({block: 'center'}); const r = e.getBoundingClientRect(); return {x: r.left, y: r.top, w: r.width, h: r.height}; }, sel); if (b) { await p.mouse.click(b.x + b.w * fx, b.y + b.h / 2); await p.waitForTimeout(150); } return !!b; };
    const cA = await rd('#su section.sj-ldg .sj-ldreadc'), bA = await rd('#su section.sj-ldg .sj-ldreadb');
    const okTap = dd.length ? (await tapAt('#su section.sj-ldg svg.sj-ldc', 0.02)) && (await tapAt('#su section.sj-ldg svg.sj-ldb', 0.5 / dd.length)) : true;
    const cB = await rd('#su section.sj-ldg .sj-ldreadc'), bB = await rd('#su section.sj-ldg .sj-ldreadb');
    check(!dd.length || (okTap && cA?.day === dN && Math.abs(cA.cost - cN) <= 1 && Math.abs(cA.val - vN) <= 1 && bA?.day === dN && Math.abs(bA.cost - cNb) <= 1 && cB?.day === d0 && Math.abs(cB.cost - c0) <= 1 && Math.abs(cB.val - v0) <= 1
      && bB?.day === d0 && Math.abs(bB.cost - c0) <= 1 && cA.fs >= 16.95 && /까지 산 돈 /.test(cB.t) && /그날 산 돈/.test(bB.t) && !/%/.test(cB.t + bB.t)),
      W + '마) 장부 그림을 누르면 그날 숫자(주문 1120-2041) — 처음은 마지막 날 · 꺾은선 맨 왼쪽 = 첫날까지 쌓인 돈 · 막대 첫째 = 첫날 산 돈(장부로 다시 셈) · 큰 글', JSON.stringify({d0, dN, c0, v0, cN, cNb, cA, bA, cB, bB}).slice(0, 500));
  }
  { // 바) 장부 맨 위 칸 「100원을 넣었다면」(주문 1123-2358 · 1124-0226 · 1124-0336 — 사장님 2026-11-24(서울) 03:35 「… 바보도 알수 있게 해」 · 03:36 「그래 더 쉽게 해」)
    //     머리 「늘고 줆」 바로 아래 · 이 검사가 정산 장부(buys · now · mk · tt · hz)로 따로 다시 셈 — 큰 세 줄(우리 장부는 지금 ○원이에요 · 모든 회사에 나눠 넣었으면 ○원이에요 · 우리가 ○원 더 많아요)
    //     · 오늘 산 것도 넣음 · 원 단위 · 차이 = 보이는 두 수의 차이 · 가장 나빴던 날(tt 가장 낮은 날) · 아직 일러요(산 날 스무 번 전) · 거르개 아래 한 줄 · 글 17px 넘게 · 쪽 밖으로 안 나감
    const lvW = d => (DL?.mk && typeof DL.mk[d] === 'number' && DL.mk[d] > 0 ? DL.mk[d] : null), R0 = v => Math.round(v);
    const RJ = (Array.isArray(DL?.buys) ? DL.buys : []).map((b, i) => [b, i]).filter(([b]) => Array.isArray(b) && KK.test(String(DL.kinds?.[b[1]] ?? '')) && typeof b[3] === 'number' && b[3] > 0).map(([[d, , c, buy], i]) => {
      const okN = Array.isArray(DL.now?.[c]) && typeof DL.now[c][0] === 'number', nw = okN ? DL.now[c][0] : buy, nd = okN ? DL.now[c][1] : d, l0 = lvW(d), l1 = lvW(nd);
      return {d, i, buy, cost: buy * q, val: nw * q, mv: l0 && l1 ? buy * q * l1 / l0 : null}; });
    const jc = RJ.reduce((s, r) => s + r.cost, 0), jv = RJ.reduce((s, r) => s + r.val, 0), allM = RJ.length > 0 && RJ.every(r => r.mv !== null);
    const MJ = RJ.filter(r => r.mv !== null), mc = MJ.reduce((s, r) => s + r.cost, 0), mval = MJ.reduce((s, r) => s + r.val, 0), mvs = MJ.reduce((s, r) => s + r.mv, 0);
    const wr = jc > 0 ? 100 * jv / jc : null, wrm = allM && jc > 0 ? 100 * mvs / jc : null, wd = wr !== null && wrm !== null ? R0(wr) - R0(wrm) : null, wdays = new Set(RJ.map(r => r.d)).size;
    let wdeep = null; (DL?.tt?.days ?? []).forEach((d, i) => { const w = DL.tt.w?.[i]; if (typeof w === 'number' && w > 0 && (!wdeep || w / 1e4 < wdeep.r)) wdeep = {d, r: w / 1e4}; });
    const wbig = wr === null ? [] : ['우리 꾀가 산 회사에 넣었으면 지금 ' + R0(wr) + '원이에요.', wrm === null ? '모든 회사 값은 아직 못 받았어요.' : '모든 회사에 나눠 넣었으면 ' + R0(wrm) + '원이에요.',
      wd === null ? '' : wd > 0 ? '우리가 ' + wd + '원 더 많아요.' : wd < 0 ? '우리가 ' + -wd + '원 더 적어요.' : '둘이 거의 같아요.'].filter(Boolean);
    const wtail = mc > 0 ? '100원이면 우리 ' + R0(100 * mval / mc) + '원, 모든 회사 ' + R0(100 * mvs / mc) + '원이에요.' : '';
    await open(p, '#/l');
    const jg = await p.evaluate(() => { const j = document.querySelector('#su main.sj-page[data-page="ledger"] > section.sj-ph > .sj-judge'), t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), r = j?.getBoundingClientRect(), mk = document.querySelector('#su section.sj-ldf p.sj-ldmk');
      return j ? {after: j.previousElementSibling?.matches('p.sj-res') === true, head: t(j.querySelector('.sj-jk')), big: [...j.querySelectorAll('p.sj-jbig')].map(t), deep: j.getAttribute('data-deep'), days: +j.getAttribute('data-days'), early: j.getAttribute('data-early'), rule: j.getAttribute('data-rule'),
        items: [...j.querySelectorAll('ul.sj-jl > li > b')].map(t), text: t(j), small: [...j.querySelectorAll('p, li, b, .sj-jsl')].filter(e => parseFloat(getComputedStyle(e).fontSize) < 16.95).length,
        inside: !!r && r.left >= 0 && r.right <= innerWidth + 1, mk: mk?.getAttribute('data-mk') ?? null, mkT: t(mk)} : null; });
    const want = {big: wbig, deep: wdeep ? wdeep.d + ' ' + R0(wdeep.r) : '', days: wdays, early: wdays < 20 ? '1' : '0'};
    check(!!jg && jg.after && jg.rule === 'ledger-judge-v2' && jg.head === '100원을 넣었다면' && JSON.stringify(jg.big) === JSON.stringify(want.big) && jg.deep === want.deep && jg.days === want.days && jg.early === want.early
      && JSON.stringify(jg.items) === JSON.stringify(['사고 나서 며칠 뒤?', '가장 나빴던 날', '아직 일러요']) && (wdays < 20 ? /지켜봐야 해요/.test(jg.text) : /일치가 모였어요/.test(jg.text))
      && jg.small === 0 && jg.inside && !/%|매수|매도|수익률|추천|예측|확률|기회|·/.test(jg.text) && jg.mk === wtail && jg.mkT === wtail,
      W + '바) 장부 맨 위 칸 「100원을 넣었다면」(주문 1123-2358 · 1124-0336 쉬운 말) — 우리 장부 · 모든 회사 · 차이 = 정산 장부(mk · tt)로 다시 셈 · 가장 나빴던 날 · 아직 일러요 · 거르개 아래 한 줄 · 「·」 0 · 큰 글',
      JSON.stringify({want, wtail, got: jg && {...jg, text: jg.text.slice(0, 200)}}).slice(0, 800));
    // 사) 사고 나서 며칠 뒤?(주문 1124-0226 · 장부 잣대 2번 · 1124-0336 쉬운 말) — 하루 뒤 · 닷새 뒤 · 스무 날 뒤 = 정산 장부(hz · mk)로 다시 셈 · 아직이면 「아직 몰라요」
    const HZ = [[1, '하루 뒤'], [5, '5일 뒤'], [20, '20일 뒤']]; // 쉬운 말(주문 1129-1340 — 닷새 → 5일 · 스무 날 → 20일)
    const sameW = HZ.map(([k, lab], j) => { let cost = 0, val = 0, mcs = 0, mv = 0, n = 0, nm = 0;
      for (const r of RJ) { const t = DL?.hz?.days?.[r.d]?.[j], pz = DL?.hz?.p?.[r.i]?.[j]; if (typeof t !== 'string' || typeof pz !== 'number' || !(pz > 0)) continue;
        n++; cost += r.cost; val += pz * q; const l0 = lvW(r.d), l1 = lvW(t); if (l0 && l1) { nm++; mcs += r.cost; mv += r.cost * l1 / l0; } }
      const rr = n ? R0(100 * val / cost) : null, rmm = n && nm === n ? R0(100 * mv / mcs) : null;
      return {s: k + ':' + (rr ?? '') + ':' + (rmm ?? ''), line: n ? lab + '에는 우리 ' + rr + '원' + (rmm === null ? '이에요.' : ', 모든 회사 ' + rmm + '원이에요.') : lab + '는 아직 몰라요.'}; });
    const sg = await p.evaluate(() => { const li = document.querySelector('#su main.sj-page[data-page="ledger"] .sj-judge li.sj-jsame'), t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim();
      return li ? {same: li.getAttribute('data-same'), lines: [...li.querySelectorAll('.sj-jsl')].map(t)} : null; });
    check(!!sg && sg.same === sameW.map(x => x.s).join('|') && JSON.stringify(sg.lines) === JSON.stringify(sameW.map(x => x.line)),
      W + '사) 사고 나서 며칠 뒤?(주문 1124-0226 · 1124-0336) — 하루 뒤 · 닷새 뒤 · 스무 날 뒤 = 정산 장부(hz · mk)로 다시 셈 · 아직이면 「아직 몰라요」', JSON.stringify({want: sameW, got: sg}).slice(0, 600));
  }
  pageRules(await measure(p), W + '장부 #/l');
  check(!errs.length, W + '화면 오류 0', errs.slice(0, 3).join(' / '));
  await ctx.close();
}
{ // ㉝ 주문 1120-2116(사장님 2026-11-20(마카오) 21:16 「… 주식을 할 때 가져야 할 자세 11가지 정리한 거 있어 그걸 첫 페이지에 멋지게 나열해봐」 · 21:45 「응 그래」(꾀 칸 바로 아래)
  //   · 23:14 「이게 아니야 돌이를 만들때 주식을 하는 명언이 있던 걸로 기억해 … 기록을 찾아봐 그리고 글을 그 수채화 위에 글을 찾아서 올려」)
  //   · 23:21 「그리고 그 글을 그림에 올려 글을 쓰고 맨 위에 두어라」 · 23:25 「맞아」(물음 「… 첫 화면 맨 위, 「오늘 시장」 칸보다 위에 둘게요. 이 뜻인가요?」)
  //   첫 쪽(390 · 320 · 320 큰 글씨) — 맨 위(표지 앞)에 「손자병법 주식 격언 열 가지」 — 산수 수채화(su-bg.svg)를 깐 족자 위
  //   제목 · 열 줄 = 돌이 첫 화면 편지 site/next/app.js HELLO_MSG(사장님 2026-10-16 글 — 이 검사가 그 파일에서 따로 읽음) 글자 그대로 · 남의 글 표시(data-proper)
  //   줄마다 번호 · 격언(굵게 · 풀이보다 큼) · 풀이 · 글 17px 넘게 · 쪽 안 · 고리 0 · 「권하는 말이 아니라」 한 줄
  const APP33 = await fs.readFile(new URL('../../../site/next/app.js', import.meta.url), 'utf8');
  const HELLO33 = JSON.parse((/const HELLO_MSG = (\[[^\]]*\]);/.exec(APP33)?.[1] ?? '[]').replace(/'/g, '"'));
  check(HELLO33.length === 11 && HELLO33.slice(1).every((t, i) => t.startsWith((i + 1) + '. ')), '㉝ 사장님 주식 격언 열 가지(site/next/app.js HELLO_MSG)를 읽음', JSON.stringify(HELLO33).slice(0, 200));
  const MC33 = await import(new URL('../../../site/su/su-mind-core.js', import.meta.url).href); // 주문 1129-1340 — 화면 글 = 사장님 글(MIND_SRC = HELLO_MSG)을 초등학생 말로 푼 MIND_LINES · 제목 「손자병법 주식 속담 열 가지」
  check(JSON.stringify(MC33.MIND_SRC.lines) === JSON.stringify(HELLO33.slice(1)) && MC33.MIND_LINES.length === 10, '㉝ 사장님 원래 글(su-mind-core.js MIND_SRC) = HELLO_MSG · 화면 글(MIND_LINES) 열 줄', MC33.MIND_TITLE);
  for (const [width, big] of [[390, false], [320, false], [320, true]]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul', reducedMotion: 'reduce'});
    await QUIET(ctx);
    await ctx.addInitScript(b => { try { localStorage.setItem('su-big-text', b ? '1' : '0'); } catch { /* 저장소 없음 */ } }, big);
    const p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    const W = '㉝ [' + width + (big ? ' · 큰 글씨' : '') + '] ';
    await open(p, '#/');
    await p.waitForFunction(() => !document.querySelector('#su main.sj-page > section.sj-s36.sj-wait'), null, {timeout: 15000}).catch(() => {});
    // 격언 열 가지 접기(주문 1127-2148 · 사장님 2026-11-27(서울) 21:48 「어그래」 — 「첫 화면 격언 열 가지를 맨 위 그대로 두고, 눌러 펼치게 줄여 볼까요?」의 답) — 처음엔 첫째만 · 「나머지 격언 9가지 더 보기」 · 누르면 열 가지 · 「다시 접기」
    await p.waitForSelector('#su section.sj-mind > .sj-gk > button.sj-f7b', {timeout: 15000}).catch(() => {}); // 접기 단추는 자바스크립트가 붙임 — 막 올린 뒤처럼 느릴 때 기다림(2026-11-28 03:12 진짜 사이트 검사에서 단추 전에 잼)
    const f0 = await p.evaluate(() => { const s = document.querySelector('#su main.sj-page[data-page="sonja"] > section.sj-mind'), ol = s?.querySelector(':scope > .sj-gk > ol.sj-gkl'), b = s?.querySelector(':scope > .sj-gk > button.sj-f7b'), r = b?.getBoundingClientRect();
      return {fold: ol?.getAttribute('data-fold') ?? null, n: ol?.children.length ?? 0, vis: ol ? [...ol.children].filter(li => li.getBoundingClientRect().height > 0).map(li => li.getAttribute('data-n')) : [], after: !!b && ol?.nextElementSibling === b,
        t: (b?.textContent ?? '').trim(), ex: b?.getAttribute('aria-expanded') ?? null, h: r ? Math.round(r.height) : 0, fs: b ? parseFloat(getComputedStyle(b).fontSize) : 0, top: !!s?.previousElementSibling?.matches?.('div.sj-mkt') && !!s.previousElementSibling.previousElementSibling?.matches?.('section.sj-jst')}; }); // 주문 1129-1955 — 사기 전에 멈춤 · 지금 시장 바로 아래(옛: 잡스 판 주문 1128-0755 「오늘」 바로 아래)
    if (f0.after) { await p.click('#su section.sj-mind button.sj-f7b'); await p.waitForTimeout(200); }
    const f1 = await p.evaluate(() => { const b = document.querySelector('#su section.sj-mind button.sj-f7b'), ol = document.querySelector('#su section.sj-mind ol.sj-gkl'); return {t: (b?.textContent ?? '').trim(), ex: b?.getAttribute('aria-expanded') ?? null, vis: ol ? [...ol.children].filter(li => li.getBoundingClientRect().height > 0).length : 0}; });
    check(f0.fold === '1' && f0.n === 10 && JSON.stringify(f0.vis) === '["1"]' && f0.after && f0.t === '나머지 속담 9가지 더 보기' && f0.ex === 'false' && f0.h >= 48 && f0.fs >= 16.95 && f0.top && f1.t === '다시 접기' && f1.ex === 'true' && f1.vis === 10,
      W + '격언 열 가지 접기(주문 1127-2148 · 21:48 「어그래」) — 자리 = 사기 전에 멈춤 → 지금 시장 바로 아래(주문 1129-1955) · 처음엔 첫째만 보임 · 「나머지 격언 9가지 더 보기」 · 누르면 열 가지 모두 · 「다시 접기」 · 48 · 17', JSON.stringify({f0, f1}));
    const g = await p.evaluate(() => {
      const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), main = document.querySelector('#su main.sj-page[data-page="sonja"]'), s = main?.querySelector(':scope > section.sj-mind');
      if (!s) return null;
      s.scrollIntoView({block: 'start'});
      const gk = s.querySelector(':scope > .sj-gk'), L = (gk ?? s).getBoundingClientRect();
      const rows = [...s.querySelectorAll(':scope > .sj-gk > ol.sj-gkl > li.sj-gki')].map(li => { const sm = li.querySelector(':scope > details.sj-gkd > summary.sj-gks'), pp = sm?.querySelector(':scope > p.sj-gkt'), b = pp?.querySelector(':scope > b.sj-gkm'), x = pp?.querySelector(':scope > .sj-gkx'), r = li.getBoundingClientRect();
        return [+li.getAttribute('data-n'), t(sm?.querySelector(':scope > .sj-gkn')), t(b) + ' ' + t(x), pp?.hasAttribute('data-proper') === true, b ? parseFloat(getComputedStyle(b).fontSize) : 0, x ? parseFloat(getComputedStyle(x).fontSize) : 0, Math.round(r.left), Math.round(r.right), Math.round(r.height),
          li.querySelector(':scope > details.sj-gkd')?.open === false && (sm?.getBoundingClientRect().height ?? 0) >= 47.5]; }); // 처음엔 닫힘 · 누르는 줄 48 넘게(주문 1120-2116 · 00:19 「그래 그렇게도 하고」)
      const prev = s.previousElementSibling, next = s.nextElementSibling;
      return {rows, W: innerWidth, l: Math.round(L.left), r: Math.round(L.right), bg: gk ? getComputedStyle(gk.querySelector(':scope > h2') ?? gk, '::before').backgroundImage : '', title: t(gk?.querySelector(':scope > h2')),
        prev: prev ? prev.tagName.toLowerCase() + '.' + [...prev.classList].join('.') : '', next: next ? next.tagName.toLowerCase() + '.' + [...next.classList].join('.') : '',
        go: s.querySelectorAll('a[href]').length, note: t(s.querySelector(':scope > .sj-mnote')), rule: s.getAttribute('data-rule'), n: s.getAttribute('data-n')};
    });
    const want = MC33.MIND_LINES.map(x => /^(\d+)\. (.+)$/.exec(x));
    const rowsOk = !!g && g.rows.length === 10 && g.rows.every((r, i) => r[0] === i + 1 && r[1] === String(i + 1) && r[2] === want[i]?.[2] && r[3] && r[5] >= 16.95 && r[4] > r[5] && r[6] >= 0 && r[7] <= g.W && r[8] > 0 && r[9]);
    // 격언을 누르면 맞는 손자병법 말씀(주문 1120-2116 · 00:19 「그래 그렇게도 하고」) — 첫째 · 열째를 눌러 열림 · 말씀 「…」 · 「손자병법 ○○편」 · 한자 0 · 글 17px 넘게 · 다시 누르면 닫힘
    const tap33 = [];
    for (const n of [1, 10]) {
      const sel = '#su section.sj-mind li.sj-gki[data-n="' + n + '"] > details.sj-gkd > summary.sj-gks';
      if (!(await p.$(sel))) { tap33.push(null); continue; }
      if (!(await p.click(sel, {timeout: 8000}).then(() => true).catch(() => false))) { tap33.push({open: false, why: 'click'}); continue; } await p.waitForTimeout(150); // 못 누르면 이 검사만 실패(검사 전체가 멈추지 않게)
      const o = await p.evaluate(sel => { const d = document.querySelector(sel)?.parentElement, q = d?.querySelector(':scope > blockquote.sj-gkq'), qp = q?.querySelector('p'), c = q?.querySelector('cite'), r = q?.getBoundingClientRect();
        return {open: !!d?.open, q: (qp?.textContent ?? '').trim(), c: (c?.textContent ?? '').trim(), fs: qp ? parseFloat(getComputedStyle(qp).fontSize) : 0, cfs: c ? parseFloat(getComputedStyle(c).fontSize) : 0, h: r ? Math.round(r.height) : 0, right: r ? Math.round(r.right) : 0}; }, sel);
      await p.click(sel); await p.waitForTimeout(100);
      o.shut = await p.evaluate(sel => document.querySelector(sel)?.parentElement?.open === false, sel);
      tap33.push(o);
    }
    const tapOk = tap33.every(o => !!o && o.open && o.shut && /^「[^「」]{6,}」$/.test(o.q) && /^손자병법 \d+편 말을 쉽게 풀었어요$/.test(o.c) && !/[\u4E00-\u9FFF]/.test(o.q + o.c) && o.fs >= 16.95 && o.cfs >= 16.95 && o.h > 0 && o.right <= (g?.W ?? 0));
    check(tapOk, W + '격언을 누르면 맞는 손자병법 말씀(주문 1120-2116 · 00:19 「그래 그렇게도 하고」) — 첫째 · 열째 눌러 열림 · 「말씀」 · 손자병법 ○○편 · 한자 0 · 큰 글 · 다시 누르면 닫힘', JSON.stringify(tap33).slice(0, 400));
    check(rowsOk && g.n === '10' && g.rule === 'gyeok10-v1' && g.title === MC33.MIND_TITLE && /su-bg\.svg/.test(g.bg) && /^div\.sj-mkt\b/.test(g.prev) && /^p\.([\w-]+\.)*sj-jend(\.|$)/.test(g.next) /* 주문 1130-1243 — 지금 시장 바로 아래 · 「오늘은 여기까지」 바로 위(오늘의 꾀는 그림 카드로 맨 위) · 옛 1129-1955 — 오늘의 꾀 바로 위 */
      && g.go === 0 && /권하는 말이 아니라/.test(g.note) && g.l >= 0 && g.r <= g.W,
      W + '첫 쪽 「손자병법 주식 격언 열 가지」(주문 1120-2116) — 지금 시장 바로 아래 · 오늘의 꾀 바로 위(주문 1129-1955 — 오늘 → 사기 전에 멈춤 → 지금 시장 → 격언 → 오늘의 꾀) · 산수 수채화 족자 위 · 제목 · 열 줄 = 돌이 편지(사장님 글) 그대로 · 남의 글 표시 · 격언 큰 글 · 고리 0',
      JSON.stringify(g ? {...g, rows: g.rows.filter((r, i) => r[0] !== i + 1 || r[2] !== want[i]?.[2] || !r[3] || r[5] < 16.95 || r[4] <= r[5] || r[7] > g.W).slice(0, 3)} : null).slice(0, 500));
    check(!errs.length, W + '화면 오류 0', errs.slice(0, 3).join(' / '));
    await ctx.close();
  }
}
{ // ㉞ 주문 1124-0432(사장님 2026-11-24(서울) 04:32 「어 그래」 — 「이 분석 창을 사이트 장부 옆에 넣어 볼까요?」의 답 · 04:39 「1시간내에 작업 마무리해」 · 분석 주문 1124-0354)
  //   아래 탭 맨 끝 「분석」(#/l/d) · 분석 쪽 = 머스크 판(주문 1124-1625) — 이 검사가 su21-fall.json 으로 따로 다시 셈: 한 줄 답 · 점 그림 · 고르기 · 꾀 목록 무리
  //   자료 스스로 맞음(꾀마다 무리 = 오른 날 · 견줌 몫 잣대 · 단계 수 = 줄 수 · 아무렇게나 몫 합 10) · 「%」 0 · 붉은 글 0 · 쪽 규칙(글 17px · 48 · 고리 · 안전 문장 · 쓰지 않을 말)
  const W = '㉞ ', FD = await J('/su/data/su21-fall.json').catch(() => null);
  const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
  await QUIET(ctx);
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
  const rows = Array.isArray(FD?.rows) ? FD.rows : [], st = FD?.steps ?? {}, rd = FD?.rand ?? {}, CO = ['long', 'like', 'short', 'few', 'none'];
  const clsW = r => (!r.rose ? 'none' : r.rose < FD.minRose ? 'few' : r.beat >= 0.95 ? 'long' : r.beat <= 0.05 ? 'short' : 'like');
  const sureW = r => (r.cls === 'long' && r.beatEp >= 0.95) || (r.cls === 'short' && r.beatEp <= 0.05);
  const nW = c => rows.filter(r => r.cls === c).length, cntW = nW('long') + nW('like') + nW('short');
  const sortOk = rows.every((r, i) => !i || CO.indexOf(rows[i - 1].cls) < CO.indexOf(r.cls) || (CO.indexOf(rows[i - 1].cls) === CO.indexOf(r.cls) && (rows[i - 1].mean ?? 0) >= (r.mean ?? 0)));
  const selfOk = FD?.rule === 'fall36-v1' && rows.length === 36 && new Set(rows.map(r => r.k)).size === 36 && rows.every(r => r.cls === clsW(r) && r.sure === sureW(r) && r.b.reduce((a, b) => a + b, 0) === r.rose)
    && st.kinds === 36 && st.none === nW('none') && st.few === nW('few') && st.counted === cntW && st.long === nW('long') && st.like === nW('like') && st.short === nW('short') && st.afterNone === 36 - st.none
    && st.sureLong === rows.filter(r => r.cls === 'long' && r.sure).length && st.sureShort === rows.filter(r => r.cls === 'short' && r.sure).length && Array.isArray(rd.share) && Math.abs(rd.share.reduce((a, b) => a + b, 0) - 10) < 0.3 && sortOk;
  check(selfOk, W + '가) 오름 날수 자료(su21-fall.json) 스스로 맞음 — 무리 = 오른 날 · 견줌 몫(0.95 · 0.05) · 덩어리 첫날 · 단계 수 = 줄 수 · 막대 합 = 오른 날 · 차례(무리 → 평균 긴 것)', JSON.stringify({rule: FD?.rule, n: rows.length, st, sortOk}).slice(0, 400));
  const d1 = v => String(Math.round(v * 10) / 10), kN = k => +k.slice(1), GO = ['long', 'like', 'short'];
  // 머스크 판(주문 1124-1625 · 16:25 「분석이 직관적이지 않고 그래 … 머스크라면 어떻게 만들 것인지 해서 만들어」) — 이 검사가 su21-fall.json 으로 따로 다시 셈
  //   한 줄 답(가운데 날 · 뚜렷한 것만 셈) · 점 그림(이틀째 · 닷새째 · 열흘째 · 스무 날째 — 열 번에 몇 번 · 점 열 개 · 이 꾀 대 아무렇게나) · 고르기 · 꾀 목록 무리(한 줄 답과 같은 수) · 누르면 그림이 바뀜
  const dcW = r => (r.cls === 'long' || r.cls === 'short' ? (r.sure ? r.cls : 'like') : r.cls);
  const cntR = rows.filter(r => GO.includes(r.cls)).sort((a, b) => kN(a.k) - kN(b.k));
  const svW = (b, n) => [1, 2, 3, 4].map(k => (n ? Math.round(10 * b.slice(k).reduce((x, y) => x + y, 0) / n) : 0));
  const rsvW = [1, 2, 3, 4].map(k => Math.round((rd.share ?? []).slice(k).reduce((x, y) => x + y, 0)));
  const allBW = cntR.reduce((a, r) => a.map((x, i) => x + r.b[i]), [0, 0, 0, 0, 0]), allNW = cntR.reduce((a, r) => a + r.rose, 0), nLikeW = st.counted - st.sureLong - st.sureShort;
  const heroW = '오른 뒤 절반은 ' + d1(rd.median) + '일 안에 끝나요.';
  const ansW = ['꾀 ' + st.counted + '가지 가운데 ' + nLikeW + '가지는 이 잣대와 뚜렷한 차이가 없었어요.', st.sureLong ? '뚜렷하게 더 오래 버틴 꾀는 ' + st.sureLong + '가지예요.' : '뚜렷하게 더 오래 버틴 꾀는 없었어요.',
    st.sureShort ? '뚜렷하게 빨리 끝난 꾀는 ' + st.sureShort + '가지예요.' : '뚜렷하게 빨리 끝난 꾀는 없었어요.'];
  const GV = {long: '아무렇게나 고른 것보다 뚜렷하게 오래 버텼어요.', like: '아무렇게나 고른 것과 뚜렷한 차이가 없었어요.', short: '아무렇게나 고른 것보다 뚜렷하게 빨리 끝났어요.'}, GH = {long: '더 오래 버틴 꾀', like: '차이가 없던 꾀', short: '빨리 끝난 꾀', few: '아직 가를 수 없는 꾀', none: '셀 수 없는 꾀'};
  const DAYW = ['이틀째', '닷새째', '열흘째', '스무 날째'], daysW = sv => DAYW.map((w, i) => [w + ', 열 번에 몇 번이 산 값 위?', sv[i], 10, sv[i] + '번', rsvW[i], rsvW[i] + '번']);
  const grpW = CO.filter(c => rows.some(r => dcW(r) === c)).map(c => { const rr = rows.filter(r => dcW(r) === c).sort((a, b) => kN(a.k) - kN(b.k));
    return [c, rr.length, GH[c] + ' ' + rr.length + '가지', rr.map(r => [r.k, GO.includes(c), GO.includes(c) || (c === 'few' && r.median != null) ? '보통 ' + d1(r.median) + '일' : c === 'few' ? '오른 날 ' + r.rose + '번' : '자료 없음'])]; }); // 적은 꾀도 날수(주문 1130-1128)
  await open(p, '#/l');
  const tbL = await p.evaluate(() => { const a = [...document.querySelectorAll('#su .sj-tabs a.sj-tab')], b = a.find(x => x.textContent.trim() === '기록'), r = b?.getBoundingClientRect();
    return {n: a.length, cur: a.find(x => x.getAttribute('aria-current') === 'page')?.textContent.trim() ?? '', href: b?.getAttribute('href') ?? '', last: a.indexOf(b) === a.length - 5 && (a.at(-4)?.textContent.trim() ?? '') === '견줌' && (a.at(-3)?.textContent.trim() ?? '') === '꾸준' && (a.at(-2)?.textContent.trim() ?? '') === '웃음' && (a.at(-1)?.textContent.trim() ?? '') === '빗대어', w: r ? Math.round(r.width) : 0, h: r ? Math.round(r.height) : 0, sw: document.querySelectorAll('#su nav.sj-ldsw').length}; });
  check(tbL.n === 9 && tbL.cur === '기록' && tbL.href === '#/l/q' && tbL.last && tbL.w >= 47.5 && tbL.h >= 47.5 && tbL.sw === 0, W + '나) 아래 탭 「기록」 — 「견줌」 · 「꾸준」 · 「웃음」 · 「빗대어」 바로 앞(주문 1228-1554 탭 아홉 · 주문 1216-0036 탭 여덟 · 주문 1209-0841 탭 일곱 · 주문 1208-1303 · 주문 1124-1942 치지 짜임 — 분석은 기록 탭 안 갈래 · 옛 주문 1124-0432 · 주문 1126-0229 기록 탭은 한눈에부터) — #/l/q(주문 1206-2154 기록 창 물음 넷부터) · 48 넘게 · 장부 쪽은 「기록」 켜짐 · 옛 단추 둘 0', JSON.stringify(tbL));
  await open(p, '#/l/d');
  await p.waitForSelector('#su main.sj-page[data-page="fall"]', {timeout: 15000}).catch(() => {});
  const g = await p.evaluate(() => { const m = document.querySelector('#su main.sj-page[data-page="fall"]'), t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim();
    return {main: !!m, h1: t(document.querySelector('#su h1')), tab: t(document.querySelector('#su .sj-tabs a[aria-current="page"]')), sw: m ? m.querySelectorAll('nav.sj-ldsw a').length : -1,
      hero: t(m?.querySelector('.sj-fans .sj-fhero')), ans: [...(m?.querySelectorAll('.sj-fans p.sj-jbig') ?? [])].map(t),
      opts: [...(m?.querySelectorAll('select.sj-fsel option') ?? [])].map(o => [o.value, o.textContent.trim()]),
      grp: [...(m?.querySelectorAll('.sj-fgrp') ?? [])].map(d => [d.dataset.cls, +d.dataset.n, t(d.querySelector('h3')), [...d.querySelectorAll('.sj-frow')].map(b => [b.dataset.k, b.tagName === 'BUTTON', t(b.querySelector('.sj-fw'))])]),
      old: m ? m.querySelectorAll('ol.sj-fsl, ol.sj-fml, li.sj-fk, svg.sj-fbar, svg.sj-fstrip').length : -1,
      red: m ? [...m.querySelectorAll('*')].filter(e => { const c = /rgba?\((\d+), (\d+), (\d+)/.exec(getComputedStyle(e).color); return c && +c[1] > 170 && +c[2] < 90 && +c[3] < 90; }).length : -1, text: m?.innerText ?? ''}; });
  const pic = () => p.evaluate(() => { const m = document.querySelector('#su main.sj-page[data-page="fall"]'), t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), q = m?.querySelector('.sj-fpick');
    return {k: q?.dataset.k ?? '', sv: q?.dataset.sv ?? '', rsv: q?.dataset.rsv ?? '', sel: m?.querySelector('select.sj-fsel')?.value ?? '', verd: t(m?.querySelector('.sj-fverd')),
      days: [...(m?.querySelectorAll('ol.sj-fdl > li.sj-fd') ?? [])].map(li => [t(li.querySelector('.sj-fdw')), li.querySelectorAll('.sj-fdots.me i.on').length, li.querySelectorAll('.sj-fdots.me i').length, t(li.querySelector('.sj-fme b')), li.querySelectorAll('.sj-fdots.rnd i.on').length, t(li.querySelector('.sj-frnd .sj-fdc'))])}; });
  const picOk = (P, k, sv, verd) => P.k === k && P.sel === k && P.sv === sv.join(' ') && P.rsv === rsvW.join(' ') && JSON.stringify(P.days) === JSON.stringify(daysW(sv)) && P.verd === verd;
  check(g.main && g.h1 === '오른 꾀, 며칠 버틸까' && g.tab === '기록' && g.sw === 0 && g.old === 0, W + '다) 분석 쪽(#/l/d) — 물음 제목 · 탭 「기록」 켜짐(기록 탭 안 분석 갈래) · 옛 칸(빼 보기 · 띠 · 막대) 0', JSON.stringify({h1: g.h1, tab: g.tab, sw: g.sw, old: g.old}));
  const P0 = await pic(), likeG = g.grp.find(x => x[0] === 'like');
  check(g.hero === heroW && JSON.stringify(g.ans) === JSON.stringify(ansW) && (likeG?.[1] ?? 0) === nLikeW && picOk(P0, 'all', svW(allBW, allNW), '꾀를 하나 고르면, 그 꾀가 아무렇게나 고른 것과 어땠는지 나와요.'),
    W + '라) 한 줄 답(가운데 날 · 뚜렷한 것만) = 자료로 다시 셈 · 목록 「차이가 없던 꾀」 수 = 한 줄 답 · 첫 그림(꾀 모두) 점 = 열 번에 ○번', JSON.stringify({want: {heroW, ansW, nLikeW, sv: svW(allBW, allNW), rsvW}, got: {hero: g.hero, ans: g.ans, like: likeG?.[1], P0}}).slice(0, 900));
  const T1 = cntR.find(r => dcW(r) === 'short') ?? cntR.find(r => dcW(r) === 'long') ?? cntR[0], T2 = cntR.find(r => dcW(r) === 'like' && r.k !== T1?.k) ?? cntR.find(r => r.k !== T1?.k);
  let P1 = null, P2 = null;
  if (T1) { await p.selectOption('#su select.sj-fsel', T1.k).catch(() => {}); await p.waitForTimeout(200); P1 = await pic(); }
  if (T2) { await p.click('#su button.sj-frow[data-k="' + T2.k + '"]', {timeout: 5000}).catch(() => {}); await p.waitForTimeout(500); P2 = await pic(); }
  check(JSON.stringify(g.opts.map(o => o[0])) === JSON.stringify(['all', ...cntR.map(r => r.k)]) && g.opts.slice(1).every((o, i) => o[1].startsWith(kN(cntR[i].k) + '번째 꾀 ')) && JSON.stringify(g.grp) === JSON.stringify(grpW)
    && !!T1 && !!T2 && picOk(P1, T1.k, svW(T1.b, T1.rose), GV[dcW(T1)]) && picOk(P2, T2.k, svW(T2.b, T2.rose), GV[dcW(T2)]),
    W + '마) 고르기(꾀 모두 + 셀 수 있는 꾀 제○계 차례) · 꾀 목록 무리 = 자료 그대로 · 고르면 그림이 그 꾀로 · 목록을 누르면 고르기와 그림이 그 꾀로', JSON.stringify({opts: [g.opts.length, cntR.length + 1], grp: g.grp.map(x => [x[0], x[1]]), want: grpW.map(x => [x[0], x[1]]), T1: T1?.k, P1, T2: T2?.k, P2}).slice(0, 900));
  check(g.red === 0 && !/%/.test(g.text) && /앞날을 맞히지 않고, 사고팔기를 권하지 않아요/.test(g.text), W + '바) 붉은 글 0 · 「%」 0 · 앞날 아님 한 줄', JSON.stringify({red: g.red}));
  pageRules(await measure(p), W + '오름 날수 #/l/d');
  check(!errs.length, W + '화면 오류 0', errs.slice(0, 3).join(' / '));
  await ctx.close();
}
{ // ㉟ 주문 1124-1942(사장님 2026-11-24(서울) 19:42 「여기 ui ux를 1000가지 분석해 그래서 손자 병법에 을 이렇게 고쳐 2시간 이내에 에이전트 100개 가동해서」 — 치지 앱 첫 화면처럼)
  //   열림 쪽(새로 켤 때 한 번 · 먹 바탕 · 가운데 앱 얼굴 · 굵은 한지색 이름 · 누르기를 막지 않음 · 몇 초 안에 걷힘 · 같은 창 다음 쪽은 없음) · 맨 위 이름 옆 앱 얼굴 · 홈 화면 앱(설명 파일 · 얼굴 그림 다섯)
  //   자동 검사 브라우저는 열림 쪽을 안 보임(다른 검사를 가리지 않게) — ?sjopen=1(늘) · ?sjopen=2(사람처럼 창마다 한 번)로 여기서만 잼
  const W = '㉟ ';
  const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
  await QUIET(ctx);
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
  await p.goto(base + '/su/?sjopen=2#/', {waitUntil: 'domcontentloaded'}).catch(() => {});
  await p.waitForFunction(() => document.documentElement.classList.contains('sj-opening') && document.getAnimations().some(a => /sjOpenIn/.test(a.animationName) && (a.currentTime ?? 0) > 250), null, {timeout: 10000}).catch(() => {});
  const o1 = await p.evaluate(() => { const d = document.documentElement, A = getComputedStyle(d, '::after'), B = getComputedStyle(d, '::before');
    return {on: d.classList.contains('sj-opening'), name: A.content, icon: /su-icon\.svg/.test(A.backgroundImage), fs: parseFloat(A.fontSize), color: A.color, pe: [A.pointerEvents, B.pointerEvents], z: [+A.zIndex, +B.zIndex], bg: B.backgroundColor}; });
  const hitOk = await p.evaluate(() => { const b = document.querySelector('#su .sj-brand'); if (!b) return false; const r = b.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!e && b.contains(e); });
  await p.waitForFunction(() => !document.documentElement.classList.contains('sj-opening'), null, {timeout: 8000}).catch(() => {});
  const o2 = await p.evaluate(() => ({on: document.documentElement.classList.contains('sj-opening')}));
  check(o1.on && o1.name === '"손자병법"' && o1.icon && o1.fs >= 40 && o1.color === 'rgb(252, 254, 253)' && o1.pe.every(x => x === 'none') && o1.z.every(z => z > 1e9) && o1.bg === 'rgb(32, 50, 58)' && hitOk && !o2.on,
    W + '가) 열림 쪽(치지 첫 화면처럼) — 먹 바탕 · 가운데 앱 얼굴 · 굵은 한지색 이름 40px 넘게 · 누르기를 막지 않음 · 몇 초 안에 걷힘', JSON.stringify({o1, hitOk, o2}));
  await p.goto(base + '/su/?sjopen=2#/k', {waitUntil: 'domcontentloaded'}).catch(() => {}); await p.waitForTimeout(400);
  const o3 = await p.evaluate(() => document.documentElement.classList.contains('sj-opening'));
  await open(p, '#/');
  const br = await p.evaluate(() => { const a = document.querySelector('#su .sj-top .sj-brand'), i = a?.querySelector('img.sj-brand-ic'), r = i?.getBoundingClientRect(), ra = a?.getBoundingClientRect();
    return {txt: (a?.textContent ?? '').trim(), alt: i?.getAttribute('alt'), src: i?.getAttribute('src') ?? '', w: r ? Math.round(r.width) : 0, h: r ? Math.round(r.height) : 0, done: !!i?.complete && (i?.naturalWidth ?? 0) > 0, ah: ra ? Math.round(ra.height) : 0, wide: document.documentElement.scrollWidth <= innerWidth + 1, open: document.documentElement.classList.contains('sj-opening')}; });
  check(!o3 && !br.open && br.txt === '손자병법' && br.alt === '' && br.src === '/su/su-icon.svg' && br.w >= 27 && br.h >= 27 && br.done && br.ah >= 47.5 && br.wide, W + '나) 맨 위 이름 옆 앱 얼굴(그림만 · 이름 글 그대로 · 누르는 자리 48) · 같은 창 다음 쪽은 열림 쪽 없음 · 자동 검사 브라우저는 열림 쪽 없음', JSON.stringify({o3, br}));
  const man = await J('/su/su.webmanifest').catch(() => null), links = await p.evaluate(() => ({m: document.querySelector('link[rel="manifest"]')?.getAttribute('href') ?? '', t: document.querySelector('link[rel="apple-touch-icon"]')?.getAttribute('href') ?? '', i: document.querySelector('link[rel="icon"]')?.getAttribute('href') ?? ''}));
  const pics = await Promise.all(['/su/su-icon.svg', '/su/su-icon-180.png', '/su/su-icon-192.png', '/su/su-icon-512.png', '/su/su-icon-512m.png'].map(u => fetchJSON(base + u, u, {as: 'response'}).then(async r => { const ok = /^image\//.test(r.headers.get('content-type') ?? ''); await r.arrayBuffer().catch(() => null); return ok; }).catch(() => false)));
  check(!!man && man.name === '손자병법' && man.short_name === '손자병법' && man.start_url === '/su/' && man.display === 'standalone' && man.background_color === '#20323A' && (man.icons ?? []).length >= 4 && links.m === '/su/su.webmanifest' && links.t === '/su/su-icon-180.png' && links.i === '/su/su-icon.svg' && pics.every(Boolean),
    W + '다) 홈 화면 앱 — 설명 파일(이름 · 주소창 없이 · 먹 바탕) · 앱 얼굴 그림 다섯(둥근 네모 · 휴대폰 · 설명 파일)', JSON.stringify({man: man ? {name: man.name, start: man.start_url, display: man.display, bg: man.background_color, n: (man.icons ?? []).length} : null, links, pics}));
  check(!errs.length, W + '화면 오류 0', errs.slice(0, 3).join(' / '));
  await ctx.close();
}
{ // ㊱ 주문 1124-1942(사장님 2026-11-24(서울) 20:01 「너 잘못하고 있어 이앱에 구조를 1000가지로 파악 하라고 한거야」 — 치지 앱 짜임 1000가지(에이전트 100명 × 10가지)를 손자병법 짜임에)
  //   아래 탭 여덟(일곱 보임 · 좁은 폰은 옆으로 밂) → 다섯(오늘 · 꾀 · 회사 · 멈춤 · 기록) · 장부 · 정산 · 분석 · 일지는 「기록」 탭 하나 · 기록 쪽 맨 위 갈래 줄 넷(켜진 갈래 하나 · 칸마다 48 · 글씨 17 넘게) · 320 폭에서도 옆으로 밀 일 없음
  const W = '㊱ ', REC = '한눈에 두 장부 기록장 돈 셈 따져 보기 일지 산 회사 판 회사 파는 줄 칸', RECN = ['한눈에', '두 장부', '기록장', '돈 셈', '따져 보기', '일지', '산 회사', '판 회사', '파는 줄', '칸'], RECH = ['#/l/a', '#/l/w', '#/l', '#/r/t', '#/l/d', '#/j', '#/l/b', '#/l/s', '#/l/c', '#/l/k']; // 견줌은 아래 탭 여섯째로 옮김(주문 1208-1303) // 칸(주문 1208-0056 — 맨 끝 갈래) // 갈래 여덟(주문 1205-2005 두 장부 — 한눈에 다음) // 갈래 일곱(주문 1125-1144 산 회사 · 판 회사 · 1125-2101 한눈에 맨 앞)
  const ctx = await browser.newContext({viewport: {width: 320, height: 640}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
  await QUIET(ctx);
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
  const look = () => p.evaluate(() => { const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), tb = [...document.querySelectorAll('#su .sj-tabs a.sj-tab')], nav = document.querySelector('#su nav.sj-rec'), rb = [...(nav?.querySelectorAll('a.sj-recb') ?? [])];
    const box = e => { const r = e.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), Math.round(r.left), Math.round(r.right)]; };
    return {tabs: tb.map(a => t(a.querySelector('span'))).join(' '), tabOn: t(document.querySelector('#su .sj-tabs a.sj-tab[aria-current="page"] span')), tabBox: tb.map(box), hid: tb.filter(a => getComputedStyle(a).display === 'none').length,
      navN: document.querySelectorAll('#su nav.sj-rec').length, recs: rb.map(a => t(a)).join(' '), hrefs: rb.map(a => a.getAttribute('href')), on: rb.filter(a => a.getAttribute('aria-current') === 'page').map(a => t(a)), recBox: rb.map(box), fs: rb.map(a => parseFloat(getComputedStyle(a).fontSize)),
      onVis: (() => { const a = nav?.querySelector('a.sj-recon'); if (!a) return false; const r = a.getBoundingClientRect(), q = nav.getBoundingClientRect(); return r.left >= q.left - 1 && r.right <= q.right + 1; })(), // 글자 탭 한 줄 — 켜진 탭이 보임(주문 1126-0229)
      under: !!nav && !!document.querySelector('#su .sj-top') && nav.getBoundingClientRect().top >= document.querySelector('#su .sj-top').getBoundingClientRect().bottom - 1 && (nav.nextElementSibling?.tagName ?? '') === 'MAIN',
      wide: document.documentElement.scrollWidth <= innerWidth + 1, tabsW: (() => { const n = document.querySelector('#su .sj-tabs'); return n ? n.scrollWidth <= n.clientWidth + 1 : false; })(),
      curVis: (() => { const n = document.querySelector('#su .sj-tabs'), a = n?.querySelector('a.sj-tab[aria-current="page"]'); if (!n) return false; if (!a) return true; const r = a.getBoundingClientRect(), q = n.getBoundingClientRect(); return r.left >= q.left - 1 && r.right <= q.right + 1; })()}; }); // 320 폭은 탭 일곱이 다 안 들어가 탭 줄만 옆으로 밂 — 켜진 탭은 보임(주문 1209-0841)
  for (const [k, hash, page] of [[0, '#/l/a', 'glance'], [1, '#/l/w', 'two'], [2, '#/l', 'ledger'], [3, '#/r/t', 'settle'], [4, '#/l/d', 'fall'], [5, '#/j', 'journal'], [6, '#/l/b', 'held'], [7, '#/l/s', 'sold'], [8, '#/l/c', 'cut6'], [9, '#/l/k', 'kan']]) { // 파는 줄(주문 1206-1715) · 칸(주문 1208-0056 — 맨 끝 갈래)
    await open(p, hash);
    await p.waitForSelector('#su nav.sj-rec', {timeout: 15000}).catch(() => {});
    const g = await look(), nm = RECN[k];
    check(g.tabs === '오늘 꾀 사고팔 멈춤 기록 견줌 꾸준 웃음 빗대어' && g.tabOn === '기록' && g.hid === 0 && g.tabBox.every(b => b[0] >= 47.5 && b[1] >= 47.5) && g.curVis && g.wide,
      W + '가) ' + nm + ' 쪽(' + hash + ') — 아래 탭 일곱 오늘 · 꾀 · 사고팔 · 멈춤 · 기록 · 견줌 · 꾸준(주문 1209-0841) · 「기록」 켜짐 · 숨긴 탭 0 · 칸마다 48 · 320 폭은 탭 줄만 옆으로 밂(켜진 탭 보임 · 쪽은 넘침 0)', JSON.stringify({tabs: g.tabs, on: g.tabOn, hid: g.hid, box: g.tabBox, tabsW: g.tabsW, curVis: g.curVis, wide: g.wide}));
    check(g.navN === 1 && g.recs === REC && JSON.stringify(g.hrefs) === JSON.stringify(RECH) && g.on.length === 1 && g.on[0] === nm && g.recBox.every(b => b[1] >= 47.5 && b[0] >= 47.5) && g.fs.every(f => f >= 16.9) && g.under && g.onVis,
      W + '나) ' + nm + ' 쪽 맨 위 기록 갈래 줄 열(한눈에 · 두 장부 · 장부 · 정산 · 분석 · 일지 · 산 회사 · 판 회사 · 파는 줄 · 칸 — 글자 탭 한 줄) · 「' + nm + '」 켜짐 · 칸마다 48 · 글씨 17 넘게 · 머리 줄 바로 아래', JSON.stringify({n: g.navN, recs: g.recs, hrefs: g.hrefs, on: g.on, box: g.recBox, fs: g.fs, under: g.under}));
  }
  for (const [hash, nm] of [['#/', '오늘'], ['#/k', '꾀'], ['#/d', '사고팔'], ['#/o', ''], ['#/q', '멈춤'], ['#/l/g', '견줌'], ['#/l/j', '꾸준'], ['#/l/u', '웃음'], ['#/l/v', '빗대어']]) { // 빗대어 = 아래 탭 아홉째(주문 1228-1554) // 웃음 = 아래 탭 여덟째(주문 1216-0036) // 꾸준 = 아래 탭 일곱째(주문 1209-0841 — 기록 갈래 줄 없음) // 견줌 = 아래 탭 여섯째(주문 1208-1303 — 기록 갈래 줄 없음) // 잡스 판(주문 1128-0755) — 탭 넷 · 「여러 꾀가 고른 회사」(#/o)는 머리 줄 「⋯」 찾기로 가는 쪽(켜진 탭 0)
    await open(p, hash);
    await p.waitForSelector('#su .sj-tabs a.sj-tab', {timeout: 15000}).catch(() => {});
    const g = await look();
    check(g.tabs === '오늘 꾀 사고팔 멈춤 기록 견줌 꾸준 웃음 빗대어' && g.tabOn === nm && g.navN === 0 && g.curVis && g.wide, W + '다) ' + (nm || '여러 꾀가 고른 회사') + ' 쪽(' + hash + ') — ' + (nm ? '탭 「' + nm + '」 켜짐(보임)' : '켜진 탭 0') + ' · 기록 갈래 줄은 기록 탭 쪽에만 · 쪽은 옆으로 밀 일 없음', JSON.stringify({tabs: g.tabs, on: g.tabOn, nav: g.navN, tabsW: g.tabsW, curVis: g.curVis, wide: g.wide}));
  }
  await open(p, '#/l');
  await p.waitForSelector('#su nav.sj-rec a.sj-recb', {timeout: 15000}).catch(() => {});
  await p.click('#su nav.sj-rec a.sj-recb[href="#/r/t"]').catch(() => {});
  await p.waitForSelector('#su main.sj-page[data-page="settle"]', {timeout: 15000}).catch(() => {});
  const gg = await look();
  check(gg.on.length === 1 && gg.on[0] === '돈 셈' && gg.tabOn === '기록' && await p.evaluate(() => !!document.querySelector('#su main.sj-page[data-page="settle"]')), W + '라) 장부 쪽 갈래 줄에서 「정산」을 누르면 정산 쪽 · 기록 탭은 그대로 켜짐', JSON.stringify({on: gg.on, tab: gg.tabOn}));
  check(!errs.length, W + '화면 오류 0', errs.slice(0, 3).join(' / '));
  await ctx.close();
}
{ // ㊲ 주문 1125-0049(사장님 2026-11-25(서울) 00:40 「이제는 매수 와 매도를 하자 … 그 기준 날짜로 팔고 … 12프로 하락이면 자동으로 팔게 … 오늘까지 한것과 … 상대 비교」 · 00:49 「… 설명칸 … 모든 거래는 종가 기준」)
  //   정산 쪽(#/r/t) 「사기만 · 사고 팔기」 견줌 · 「이렇게 사고 팔아요」 설명칸 — 이 검사가 정산 자료(su21-settle.json)에서 따로 셈
  //   가) 판 셈마다 규칙: 88원 줄(종가 × 100 ≤ 산 값 × 88) · 정한 날(며칠째 ≥ 꾀 날 · 줄 위) · 들고 있음(며칠째 < 꾀 날 · 값 = 가장 늦은 종가) · 판 날 ≥ 산 날
  //   나) 두 셈 = 따로 센 값(산 돈 · 지금 · 판 돈과 남은 것 · 늘고 준 돈 · 판 것 · 들고 있는 것) · 막대 둘 · 한 줄 차이
  //   다) 꾀마다(꾀 차례 · 순위 아님 · 파는 날) · 서랍 단추 48 · 라) 설명칸 네 걸음 · 꾀마다 파는 날 합 36 · 실제 보기 = 자료 보기(산 값 · 판 값 · 며칠째 · 날) · 오류 0
  const W = '㊲ ';
  for (const width of [390, 320]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx);
    const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    await open(p, '#/r/t');
    await p.waitForSelector('#su section.sj-sv', {timeout: 20000}).catch(() => {});
    const g = await p.evaluate(async () => {
      const txt = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), D = await fetch('/su/data/su21-settle.json', {cache: 'no-store'}).then(r => r.json()).catch(() => null);
      const KK = /^g(0[1-9]|[12]\d|3[0-6])$/, SV = D?.sell, q = Number.isFinite(D?.qty) ? D.qty : 10, bad = [], per = {};
      // 사고판 때(주문 1204-0557) — 12월 4일부터 오후 1시 꾀는 그날 3시 바로 전 값(sell.p3 · 산 때 14:59) · 판 때 09:00 = 그날 9시 시초가(sell.op) · 88원 줄은 그 앞 장날 종가(sell.px)가 줄 밑
      const TM = SV?.time ?? null, OP = SV?.op ?? {}, P3 = SV?.p3 ?? {}, PXd = SV?.px?.d ?? [], PXi = new Map(PXd.map((d, i) => [d, i]));
      const cutBefore = (b, x) => { const c = SV?.px?.c?.[b[2]] ?? [], i0 = PXi.get(b[0]), i1 = PXi.get(x[1]); if (i0 == null || i1 == null) return false; for (let i = i0; i < i1; i++) if (c[i] > 0 && PXd[i] >= TM.from && c[i] * 100 <= b[3] * SV.cut) return true; return false; };
      // 새 파는 법(주문 1207-2144) — 판 셈을 이 검사가 따로 처음부터 다시 셈: 옛 날 = 옛 셈(12월 4일 앞 종가 · 뒤 정한 날 9시 · 종가 88원 줄 다음 장날 9시) · sell.v2.from 날부터 = 9시 시초가(sell.op) → 한 시간 값(sell.hr) → 장 끝(sell.px · 장 중 그날은 그때 값이라 안 봄)
      //   ① 산 값보다 12프로 아래(같아도) 'c' ② 산 뒤 가장 높았던 값(옛 날은 종가 · 새 날은 본 값 모두)이 산 값보다 높아진 뒤 그 값보다 5프로 아래(같아도) 't' ③ 정한 날 9시 'd'(시초가가 없으면 다음 장날 · 그 사이 ① ②) · 같은 때면 ③ → ① → ② · 3시 바로 전에 산 날은 산 뒤 값만
      const V2 = SV?.v2 && /^\d{4}-\d{2}-\d{2}$/.test(String(SV.v2.from ?? '')) ? SV.v2 : null, HR = SV?.hr ?? {}, LV = D?.live?.day ?? null;
      const LVin = !!LV && [OP, P3].some(M => Object.values(M ?? {}).some(m => m?.[LV] != null));
      const lastT2 = PXd.length && PXd[PXd.length - 1] === LV && !LVin ? PXd[PXd.length - 2] ?? null : PXd[PXd.length - 1] ?? null; // 셈이 닿은 마지막 장날 // 장 중 그날이 장부 장날인가(9시 시초가 · 3시 바로 전 값을 받은 날) — 아니면 applyLive 가 값 줄 끝에 붙인 날이라 며칠째에 안 셈
      const walk2 = (b, N) => {
        const code = b[2], buy = b[3], at0 = b[4] === '14:59', c = SV?.px?.c?.[code] ?? [], i0 = PXi.get(b[0]), f2 = V2?.from ?? '9999-99-99', TF = TM?.from ?? '9999-99-99', cut = 88, drop = V2?.drop ?? 5;
        if (i0 == null || !(buy > 0) || !(N >= 1)) return null;
        const pxJ = j => (c[j] > 0 && PXd[j] !== LV ? c[j] : null), opD = d => (OP?.[code]?.[d] > 0 ? OP[code][d] : null); // 장 중 그날 값 줄 끝은 그때 값(종가 아님)
        const hrD = d => { const hs = HR?.d?.[d] ?? [], vs = HR?.c?.[code]?.[d] ?? []; return hs.map((h, j) => [h, vs[j]]).filter(([, v]) => v > 0); };
        let lD = null, lV = null, lK = 0, due = null, pk = buy;
        const see = (d, k, v, hm) => { if (!(v > 0)) return null; lD = d; lV = v; lK = k; if (v * 100 <= buy * cut) return ['c', d, v, k, hm]; if (pk > buy && v * 100 <= pk * (100 - drop)) return ['t', d, v, k, hm]; if (v > pk) pk = v; return null; };
        const rest = (d, j, k, after) => { for (const [h, v] of hrD(d)) { if (after && !(h > after)) continue; const r = see(d, k, v, h); if (r) return r; } return see(d, k, pxJ(j), '15:30'); };
        const d0 = PXd[i0];
        if (d0 >= f2) { if (at0) { const r = rest(d0, i0, 0, '14:59'); if (r) return r; } }
        else if (at0) { const v0 = pxJ(i0); if (v0) { lD = d0; lV = v0; if (d0 >= TF && v0 * 100 <= buy * cut) due = 'c'; if (v0 > pk) pk = v0; } }
        for (let j = i0 + 1, k = 0; j < PXd.length; j++) {
          const d = PXd[j]; if (d === LV && !LVin) continue; k++;
          if (d >= f2) { if (due === 'c') due = null; if (!due && k >= N) due = 'd'; if (due === 'd') { if (opD(d)) return ['d', d, opD(d), k, '09:00']; } else { const r = see(d, k, opD(d), '09:00'); if (r) return r; } const r = rest(d, j, k, null); if (r) return r; continue; }
          if (d >= TF) { if (!due && k >= N) due = 'd'; if (due && opD(d)) return [due, d, opD(d), k, '09:00']; const v = pxJ(j); if (!v) continue; lD = d; lV = v; lK = k; if (v > pk) pk = v; if (!due && v * 100 <= buy * cut) due = 'c'; continue; }
          const v = pxJ(j); if (!v) continue; lD = d; lV = v; lK = k;
          if (v * 100 <= buy * cut) return ['c', d, v, k, '15:30']; if (k >= N) return ['d', d, v, k, '15:30']; if (v > pk) pk = v;
        }
        if (due === 'c' && V2 && !(lastT2 >= f2)) due = null; // 새 파는 법 첫날 앞에서 끝난 셈(올린 밤) — 옛 88원 줄 팔 차례 대신 그날 9시부터 12프로를 봄
        return due ? ['h', lD ?? d0, lV ?? buy, lK, null, due] : ['h', lD ?? d0, lV ?? buy, lK];
      };
      let cost = 0, vB = 0, vS = 0, nd = 0, nc = 0, nh = 0, nv = 0, nt = 0, no = 0, n = 0, n9 = 0, n3 = 0, n2 = 0, nw = 0, nhv = 0; // nhv = 「내릴 것 같다」 팔 차례인 들고 있음
      // 모두 팔기(주문 1208-0100 · sell.v2.all) — 따로 다시 센 판 셈(「내릴 것 같다」는 자료 그대로)마다 ② 로 판 때(t) 같은 회사를 그때 들고 있는 다른 산 셈도 그때 그 값 · 때 차례 · 앞에서 함께 판 것은 다시 안 봄
      const kOf2 = (d0, d1) => { let k = 0; for (let j = (PXi.get(d0) ?? 0) + 1; j < PXd.length && PXd[j] <= d1; j++) { if (PXd[j] === LV && !LVin) continue; k++; } return k; };
      let nal = 0, nown = 0; const OWN37 = [{id: '1209-1355', day: '2026-12-09', hm: '13:55'}]; // 사장님 모두 팔기 — 이 검사가 따로 적은 말씀 때(주문 1209-1355)
      const allW = (() => { const B = D?.buys ?? [], xs = B.map((b, i) => { const k = D.kinds?.[b?.[1]], x = SV?.s?.[i]; if (!Array.isArray(b) || !KK.test(k ?? '') || !(b[3] > 0) || !Array.isArray(x)) return null; return x[0] === 'v' || x[5] === 'v' || !V2 ? x : walk2(b, SV.days?.[k]); });
        if (!V2 || SV?.v2?.all !== true) return xs;
        const key = x => x[1] + ' ' + (x[4] ?? '15:30'), orig = xs.slice(), ord = xs.map((x, i) => i).filter(i => Array.isArray(xs[i]) && xs[i][0] === 't' && xs[i][1] >= V2.from).sort((a, b) => (key(xs[a]) < key(xs[b]) ? -1 : key(xs[a]) > key(xs[b]) ? 1 : a - b));
        for (const i of ord) { if (xs[i] !== orig[i]) continue; const T = key(xs[i]);
          B.forEach((b, j) => { if (j === i || !Array.isArray(xs[j]) || b[2] !== B[i][2] || !((b[0] + ' ' + (b[4] ?? '15:30')) < T)) return; const y = xs[j]; if (y[0] !== 'h' && !(key(y) > T)) return; xs[j] = ['t', xs[i][1], xs[i][2], kOf2(b[0], xs[i][1]), xs[i][4]]; nal++; }); }
        // 사장님 모두 팔기(주문 1209-1355 · 사장님 2026-12-09(서울) 13:55 「지금 매수한 종목을 모두 매도 하라」) — 말씀하신 때 앞에 산 것 가운데 그 뒤 첫 값(그날 한 시간 값 · 장 끝 · 다음 장날 9시 · …)보다 늦게 팔 셈이었거나 들고 있는 것 = 그 첫 값에 'o'
        for (const E of OWN37) { const T = E.day + ' ' + E.hm, F = new Map();
          const first = code => { if (F.has(code)) return F.get(code); let r = null; const c = SV?.px?.c?.[code] ?? [];
            for (let j = 0; j < PXd.length && !r; j++) { const d = PXd[j]; if (d < E.day || (d === LV && !LVin)) continue;
              const ob = [['09:00', OP?.[code]?.[d]], ...(HR?.d?.[d] ?? []).map((h, m) => [h, HR?.c?.[code]?.[d]?.[m]]), ['15:30', d === LV ? null : c[j]]].filter(([h, v]) => v > 0 && d + ' ' + h > T).sort((a, z) => (a[0] < z[0] ? -1 : 1));
              if (ob.length) r = [d, ob[0][0], ob[0][1]]; }
            F.set(code, r); return r; };
          B.forEach((b, j) => { const y = xs[j]; if (!Array.isArray(y) || !((b[0] + ' ' + (b[4] ?? '15:30')) < T)) return; const f = first(b[2]); if (!f || (y[0] !== 'h' && key(y) <= f[0] + ' ' + f[1])) return; xs[j] = ['o', f[0], f[2], kOf2(b[0], f[0]), f[1]]; nown++; }); }
        return xs; })();
      // 「내릴 것 같다」(주문 1205-2005) — 그날(장부 view.days down) 전에 산 것 가운데 그날 끝에 들고 있는 것을 회사마다 모아 산 꾀(다른 꾀 · 더 사기 묶음은 그 묶음 꾀)를 셈 · 다섯 이하면 다음 9시 시초가 날에 팖(v) · 시초가가 아직 없으면 팔 차례(h · v)
      const VD = D?.view?.days ?? {}, downs = Object.keys(VD).filter(d => VD[d] === 'down').sort(), VN = Number.isInteger(D?.view?.down) ? D.view.down : 5, opNext = (c, t) => Object.keys(OP?.[c] ?? {}).filter(d => d > t).sort()[0] ?? null;
      const heldK = (code, t) => { const ks = new Set(); (D?.buys ?? []).forEach((b2, j) => { const x2 = SV?.s?.[j]; if (!Array.isArray(b2) || !Array.isArray(x2) || b2[2] !== code || !KK.test(D.kinds[b2[1]] ?? '') || !(b2[0] < t) || (x2[0] !== 'h' && x2[1] <= t)) return; ks.add(b2[1]); });
        (D?.up?.rows ?? []).forEach((r, j) => { const y = D.up.s?.[j]; if (!Array.isArray(r) || !Array.isArray(y) || r[1] !== code || !(r[0] < t) || (y[0] !== 'h' && y[1] <= t)) return; for (const k of Array.isArray(r[5]) ? r[5] : []) ks.add(k); }); return ks.size; };
      const vSell = (b, x) => x[4] === '09:00' && downs.some(t => b[0] < t && t < x[1] && opNext(b[2], t) === x[1] && heldK(b[2], t) <= VN), vDue = b => downs.some(t => b[0] < t && opNext(b[2], t) == null && heldK(b[2], t) <= VN);
      (D?.buys ?? []).forEach((b, i) => {
        const k = D.kinds[b[1]]; if (!KK.test(k ?? '') || !(b[3] > 0)) return;
        const x = SV?.s?.[i]; if (!Array.isArray(x)) { bad.push('셈 없음 ' + i); return; }
        const now = D.now?.[b[2]]?.[0] > 0 ? D.now[b[2]][0] : b[3], N = SV.days?.[k];
        n++; cost += b[3] * q; vB += now * q; vS += x[2] * q;
        const o = per[k] ??= {cost: 0, vB: 0, vS: 0}; o.cost += b[3] * q; o.vB += now * q; o.vS += x[2] * q;
        if (!(x[1] >= b[0])) bad.push('판 날 차례 ' + i);
        if (b[4] === '14:59') { n3++; if (!TM || b[0] < TM.from || b[3] !== P3?.[b[2]]?.[b[0]]) bad.push('3시 바로 전 값 ' + i); } else if (b[4] != null && b[4] !== '15:30') bad.push('산 때 ' + i);
        if (x[0] !== 'h' && x[4] === '09:00') { n9++; if (!TM || x[1] < TM.from || x[2] !== OP?.[b[2]]?.[x[1]]) bad.push('9시 시초가 ' + i); }
        else if (x[0] !== 'h' && x[4] != null && x[4] !== '15:30' && !(V2 && x[1] >= V2.from && (HR.d?.[x[1]] ?? []).includes(x[4]))) bad.push('판 때 ' + i); // 새 파는 법 — 그날 받은 한 시간 값 때
        if (x[0] === 'c') { nc++; if (V2 && x[1] >= V2.from ? !(x[2] * 100 <= b[3] * SV.cut) : x[4] === '09:00' ? !cutBefore(b, x) : !(x[2] * 100 <= b[3] * SV.cut)) bad.push('88원 줄 ' + i); } // 새 파는 법 날은 그때 값이 줄 밑
        else if (x[0] === 'd') { nd++; if (!(x[3] >= N) || (x[4] !== '09:00' && x[2] * 100 <= b[3] * SV.cut)) bad.push('정한 날 ' + i); }
        else if (x[0] === 'v') { nv++; if (!vSell(b, x)) bad.push('내릴 것 같다 ' + i); } // 주문 1205-2005
        else if (x[0] === 't') { nt++; if (!V2 || !(x[1] >= V2.from)) bad.push('높은 값 ' + i); } // 새 파는 법 ②(주문 1207-2144) — 새 날에만
        else if (x[0] === 'o') { no++; if (!(x[1] + ' ' + x[4] > OWN37[0].day + ' ' + OWN37[0].hm) || !(b[0] + ' ' + (b[4] ?? '15:30') < OWN37[0].day + ' ' + OWN37[0].hm)) bad.push('사장님 모두 팔기 ' + i); } // 주문 1209-1355 — 말씀 뒤에 팖 · 말씀 앞에 산 것
        else if (x[0] === 'h') { nh++; if (!(x[3] < N || x[5] === 'c' || x[5] === 'd' || x[5] === 'v') || (x[5] === 'v' && !vDue(b)) || (x[2] !== now && !(x[1] === b[0] && x[3] === 0 && x[2] === b[3]))) bad.push('들고 있음 ' + i); } // 팔 차례 표시(x[5] — v = 「내릴 것 같다」 주문 1205-2005) · 그날 3시 바로 전에 산 것(종가 전 · 그때 값 없음)은 산 값
        else bad.push('꼴 ' + i);
        if (V2 && x[0] !== 'v' && !(x[0] === 'h' && x[5] === 'v')) { // 새 파는 법(주문 1207-2144) — 처음부터 따로 다시 센 판 셈과 같음(「내릴 것 같다」로 앞당긴 것은 위 vSell · vDue)
          const w = allW[i]; nw++; if (w && (x[1] >= V2.from || x[0] === 'h')) n2++; // 모두 팔기까지 따로 셈(주문 1208-0100)
          if (!w || (x[0] === 'h' ? !(w[0] === 'h' && w[3] === x[3] && (w[5] ?? null) === (x[5] ?? null)) : JSON.stringify(w) !== JSON.stringify(x.slice(0, 5)))) bad.push('따로 셈 ' + i + ' ' + JSON.stringify([x, w]).slice(0, 160));
        } else if (V2 && x[0] === 'h' && x[5] === 'v') nhv++; // 「내릴 것 같다」 팔 차례(다음 장날 9시 시초가를 기다림) — 위 vDue 가 봄
      });
      const sec = document.querySelector('#su main.sj-page[data-page="settle"] section.sj-sv'), sx = document.querySelector('#su main.sj-page[data-page="settle"] section.sj-svx');
      const det = sec?.querySelector('details.sj-svk'), sum = det?.querySelector('summary')?.getBoundingClientRect();
      if (det) det.open = true;
      const days = SV?.days ?? {}, byN = {}; for (const v of Object.values(days)) byN[v] = (byN[v] ?? 0) + 1;
      const order = [...document.querySelectorAll('#su main.sj-page[data-page="settle"] > section')].map(x => x.classList.contains('sj-sv') ? 'sv' : x.classList.contains('sj-svx') ? 'svx' : x.classList.contains('sj-st36') ? 'st36' : x.classList.contains('sj-ph') ? 'ph' : '');
      return {ok: !!D, has: !!SV, rule: SV?.rule, cut: SV?.cut, time: TM, v2: V2, own: SV?.own ?? null, nown, no, n2, nw, nhv, nal, n9, n3, n, cost, vB, vS, nd, nc, nh, nv, nt, bad: bad.slice(0, 5), nbad: bad.length, per, days, byN,
        ex: (SV?.ex ?? []).map(e => ({kind: e.kind, b: D.buys[e.i], x: SV.s[e.i], co: D.co?.[D.buys[e.i]?.[2]]?.[0] ?? null, n: days[D.kinds[D.buys[e.i]?.[1]]]})),
        sec: !!sec, sx: !!sx, order: order.filter(Boolean).join(' '),
        cards: [...(sec?.querySelectorAll('.sj-svc > .sj-svcard') ?? [])].map(c => ({m: c.dataset.m, st: c.dataset.st, t: txt(c.querySelector('.sj-svt b')), big: txt(c.querySelector('.sj-svbig b')), l: [...c.querySelectorAll('.sj-svl')].map(txt)})),
        bars: [...(sec?.querySelectorAll('figure.sj-svfig > .sj-svbr') ?? [])].map(b => ({m: b.dataset.m, st: b.dataset.st, v: txt(b.querySelector('.sj-svbv')), w: Math.round(b.querySelector('.sj-svfill')?.getBoundingClientRect().width ?? -1)})),
        say: txt(sec?.querySelector('.sj-svsay')), sumH: sum ? Math.round(sum.height) : 0,
        rows: [...(sec?.querySelectorAll('ol.sj-svkl > li.sj-svkr') ?? [])].map(li => ({k: li.dataset.k, d: txt(li.querySelector('.sj-svkn span')), v: [...li.querySelectorAll('.sj-svbv')].map(txt)})),
        steps: [...(sx?.querySelectorAll('ol.sj-svstep > li') ?? [])].map(li => txt(li.querySelector('b'))), v2n: [...(sx?.querySelectorAll('p.sj-svv2') ?? [])].map(txt),
        dl: [...(sx?.querySelectorAll('ul.sj-svdl > li') ?? [])].map(li => [txt(li.querySelector('b')), txt(li.querySelector('span'))]),
        exs: [...(sx?.querySelectorAll('ol.sj-svexs > li.sj-svex') ?? [])].map(li => ({kind: li.dataset.kind, t: txt(li), pic: !!li.querySelector('svg.sj-svpic polyline')})),
        text: (sec?.innerText ?? '') + ' ' + (sx?.innerText ?? ''), over: document.documentElement.scrollWidth - innerWidth};
    });
    check(g.ok && g.has && g.rule === 'sell-v1' && g.cut === 88 && g.n > 0 && g.nbad === 0 && JSON.stringify(g.time) === JSON.stringify({rule: 'time-v1', from: '2026-12-04', buy: '14:59', sell: '09:00', close: '15:30'})
      && g.v2?.rule === 'sell-v3' && g.v2.all === true && g.v2.al === g.nal && g.v2.cut === 88 && g.v2.drop === 5 && g.v2.open === '09:00' && g.v2.close === '15:30' && g.v2.from >= '2026-12-08' && g.nw === g.n - g.nv - g.nhv // 새 파는 법(주문 1207-2144) — 판 셈마다 따로 다시 셈
      && g.own?.rule === 'own-v1' && JSON.stringify(g.own.ev) === JSON.stringify([{id: '1209-1355', day: '2026-12-09', hm: '13:55'}]) && g.own.n === g.no && g.no === g.nown, // 사장님 모두 팔기(주문 1209-1355) — 말씀 · 판 수 = 따로 다시 센 수
      W + width + ' 가) 판 셈마다 규칙 — 88원 줄 · 정한 날 · 들고 있음 · 판 날 차례 · 12월 4일부터 산 때 3시 바로 전(3시 값 표) · 판 때 9시 시초가(시초가 표 · 주문 1204-0557)(자료에서 따로 맞댐 · 3시 ' + g.n3 + ' · 9시 ' + g.n9 + ') · 새 파는 법 따로 다시 셈 ' + g.nw + '번(새 날 ' + g.n2 + ' · 높은 값 ' + g.nt + ' · 사장님 모두 팔기 ' + g.no + ')', JSON.stringify({ok: g.ok, has: g.has, rule: g.rule, cut: g.cut, time: g.time, v2: g.v2, own: g.own, no: g.no, nown: g.nown, n: g.n, nw: g.nw, nv: g.nv, nbad: g.nbad, bad: g.bad}));
    const dB = g.vB - g.cost, dS = g.vS - g.cost, gap = dS - dB, st = d => (Math.round(d) > 0 ? 'up' : Math.round(d) < 0 ? 'dn' : 'eq');
    const cB = g.cards.find(c => c.m === 'buy'), cS = g.cards.find(c => c.m === 'sell');
    check(g.sec && g.order.startsWith('ph sv svx st36') && g.cards.length === 2 && cB?.t === '사기만' && cS?.t === '사고 팔기' && cB.big === movedM(dB) && cS.big === movedM(dS) && cB.st === st(dB) && cS.st === st(dS)
      && JSON.stringify(cB.l) === JSON.stringify(['산 돈 ' + wonM(g.cost), '지금 ' + wonM(g.vB)]) && JSON.stringify(cS.l) === JSON.stringify(['산 돈 ' + wonM(g.cost), '판 돈과 남은 것 ' + wonM(g.vS), '판 것 ' + (g.nd + g.nc + g.nv + g.nt + g.no).toLocaleString('ko-KR') + '번 · 들고 있는 것 ' + g.nh.toLocaleString('ko-KR') + '번']),
      W + width + ' 나) 두 셈 = 따로 센 값(사기만 · 사고 팔기 · 산 돈 · 지금 · 판 돈과 남은 것 · 판 것 · 들고 있는 것) · 맨 위 다음 · 꾀마다 정산 앞', JSON.stringify({order: g.order, cards: g.cards, want: [movedM(dB), movedM(dS), wonM(g.cost), wonM(g.vB), wonM(g.vS), g.nd, g.nc, g.nh]}));
    const mx = Math.max(Math.abs(dB), Math.abs(dS)), bw = d => (mx > 0 ? Math.abs(d) / mx : 0);
    check(g.bars.length === 2 && g.bars[0].m === 'buy' && g.bars[1].m === 'sell' && g.bars[0].v === movedM(dB) && g.bars[1].v === movedM(dS) && g.bars[0].st === st(dB) && g.bars[1].st === st(dS)
      && (bw(dB) >= bw(dS) ? g.bars[0].w >= g.bars[1].w : g.bars[0].w <= g.bars[1].w) && g.say === (Math.round(gap) === 0 ? '두 셈이 같아요.' : '사고 팔기 셈이 사기만 셈보다 ' + wonM(Math.abs(gap)) + (gap > 0 ? ' 더 많아요.' : ' 더 적어요.')),
      W + width + ' 나) 막대 둘(더 많이 늘고 준 셈이 더 긴 막대) · 한 줄 차이 = 따로 센 값', JSON.stringify({bars: g.bars, say: g.say, gap}));
    const ks = Object.keys(g.per).sort(), want = ks.map(k => ({k, d: g.days[k] + '일째에 팔아요', v: [movedM(g.per[k].vB - g.per[k].cost), movedM(g.per[k].vS - g.per[k].cost)]}));
    check(g.sumH >= 47.5 && JSON.stringify(g.rows.map(r => ({k: r.k, d: r.d, v: r.v}))) === JSON.stringify(want), W + width + ' 다) 꾀마다 견줌 — 꾀 차례(순위 아님) · 파는 날 · 두 셈 · 서랍 단추 48 넘게', JSON.stringify({sumH: g.sumH, n: g.rows.length, want: want.length, first: g.rows[0], w0: want[0]}));
    const dlWant = Object.entries(g.byN).sort((a, b) => a[0] - b[0]).map(([n, c]) => [n + '일째', '꾀 ' + c + '가지']);
    const exOk = g.exs.length === g.ex.length && g.ex.every((e, i) => { const t = g.exs[i]?.t ?? ''; return g.exs[i].kind === e.kind && g.exs[i].pic && t.includes(mdM(e.b[0])) && t.includes((e.b[4] === '14:59' ? '오후 3시 바로 전 값 ' : '마지막 값 ') + wonM(e.b[3])) && (e.x[4] === '09:00' ? t.includes('아침 9시 시초가 ' + wonM(e.x[2])) : true) && t.includes(mdM(e.x[1])) && t.includes(wonM(e.x[2])) && t.includes(e.x[3] + '일째') && (e.co ? t.includes(e.co) : true) && t.includes(movedM((e.x[2] - e.b[3]) * 10)); });
    const v2W = g.v2 ? ['더 사기로 산 것은 정한 날이 없어요. 나머지 세 가지로 팔아요.', mdM(g.v2.from) + '부터 이렇게 팔아요. 그 전에 판 것은 그때 법 그대로예요.'] : []; // 새 파는 법(주문 1207-2144) — 파는 기준 넷 · 한 시간마다 · 더 사기 묶음 · 언제부터
    check(g.sx && JSON.stringify(g.steps) === JSON.stringify(['1. 사요', '2. 날을 세요', '3. 한 시간마다 봐요', '4. 12프로 내리면 팔아요', '5. 오른 뒤 5프로 내리면 팔아요', '6. 정한 날에 팔아요', '7. 「내릴 것 같다」면 팔아요']) && JSON.stringify(g.v2n) === JSON.stringify(v2W) && Object.values(g.byN).reduce((a, b) => a + b, 0) === 36 && JSON.stringify(g.dl) === JSON.stringify(dlWant) && exOk && /마지막 값/.test(g.text)
      && /장날 아침 9시부터 오후 4시까지 한 시간마다 값을 봐요\. 아래 네 가지 가운데 먼저 닿는 것으로 팔아요\./.test(g.text) && /산 값보다 12프로 내려가면 바로 그 값에 팔아요\. 100원에 샀으면 88원이에요\./.test(g.text) && /산 뒤 오른 적이 있으면 가장 높았던 값을 기억해요\. 그 값보다 5프로 내려가면 바로 팔아요\./.test(g.text)
      && /정한 날이 되면 그날 아침 9시 시초가로 팔아요/.test(g.text) && /「내릴 것 같다」를 누르면 다음 장날 아침 9시에 팔아요/.test(g.text),
      W + width + ' 라) 설명칸 — 일곱 걸음(파는 기준 넷 · 한 시간마다 · 주문 1207-2144) · 더 사기 묶음 · 언제부터 · 꾀마다 파는 날(합 36) · 실제 보기 = 자료(산 날 · 산 값 · 판 날 · 판 값 · 며칠째 · 회사 · 늘고 준 돈) · 꺾은선', JSON.stringify({steps: g.steps, dl: g.dl, ex: g.ex.length, exs: g.exs.map(x => x.kind + ' ' + x.t.slice(0, 80))}));
    check(!/%|매수|매도|추천/.test(g.text) && g.over <= 0 && !errs.length, W + width + ' 「%」 · 어려운 말 0 · 가로 넘침 0 · 화면 오류 0', JSON.stringify({over: g.over, errs: errs.slice(0, 2)}));
    await ctx.close();
  }
}
{ // ㊳ 주문 1125-1144(사장님 2026-11-25(서울) 11:44 「기록 탭에 말이야 그안안 탭을 두개 만들어줘 매수한종목 매동한 종목 그리고 언제 얼망에 매수해고 매도 했는지 그래서 보유기간은 몇일이였고 몇프로에 변동이 있었으며 수익은 어땠는지」)
  //   산 회사(#/l/b · 들고 있는 것) · 판 회사(#/l/s · 판 것 · #/r/s 는 지운 쪽 고리) — 이 검사가 정산 자료(su21-settle.json sell)에서 따로 셈: 묶음 수 · 오른 것 · 내린 것 · 평균 날 · 산 돈 · 늘고 준 돈 합
  //   줄 차례(산 회사 = 산 날 늦은 것부터 · 판 회사 = 판 날 늦은 것부터 · 꾀 · 번호) · 줄마다 회사 · 산 날 · 산 값 · 판 날 · 판 값 · 들고 있은 날 · 판 까닭 · 변동(프로) · 늘고 준 돈 · 서른 개씩 더 보기(48 넘게) · 「%」 0 · 넘침 0 · 오류 0
  const W = '㊳ ', pct = r => { const v = Math.round(r * 1000) / 10; return v > 0 ? v.toFixed(1) + '프로 올랐어요' : v < 0 ? (-v).toFixed(1) + '프로 내렸어요' : '그대로예요'; };
  for (const [hash, mode] of [['#/l/s', 's'], ['#/l/b', 'b']]) for (const width of [390, 320]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx);
    const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    p.on('console', m => { if (m.type() === 'error' && !BG.hold(m)) errs.push(m.text().slice(0, 200)); });
    await open(p, hash);
    await p.waitForSelector('#su section.sj-tr', {timeout: 20000}).catch(() => {});
    const look = () => p.evaluate(async md => {
      const txt = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), D = await fetch('/su/data/su21-settle.json', {cache: 'no-store'}).then(r => r.json()).catch(() => null);
      const KK = /^g(0[1-9]|[12]\d|3[0-6])$/, SV = D?.sell, q = Number.isFinite(D?.qty) ? D.qty : 10, L = [];
      (D?.buys ?? []).forEach((b, i) => { const x = SV?.s?.[i], k = D.kinds[b[1]]; if (!Array.isArray(x) || !KK.test(k ?? '') || !(b[3] > 0) || !(x[2] > 0)) return; if ((x[0] === 'h') !== (md === 'b')) return;
        L.push({k, code: b[2], co: D.co?.[b[2]]?.[0] ?? b[2], d0: b[0], p0: b[3], how: x[0], d1: x[1], p1: x[2], days: x[3], n: SV.days?.[k], diff: (x[2] - b[3]) * q, r: x[2] / b[3] - 1}); });
      const key = md === 'b' ? 'd0' : 'd1'; L.sort((a, b) => String(b[key]).localeCompare(String(a[key])) || a.k.localeCompare(b.k) || a.code.localeCompare(b.code));
      const sec = document.querySelector('#su section.sj-tr'), btn = sec?.querySelector('button.sj-trmore'), bq = btn && !btn.hidden ? btn.getBoundingClientRect() : null;
      return {ok: !!SV, mode: sec?.dataset.mode, n: +(sec?.dataset.n ?? -1), L, live: D?.live ?? null, page: document.querySelector('#su main.sj-page')?.dataset.page,
        sum: [...document.querySelectorAll('#su section.sj-ph dl.sj-trsum dd')].map(txt), res: txt(document.querySelector('#su section.sj-ph p.sj-res b')),
        rows: [...(sec?.querySelectorAll('ol.sj-trl0 > li.sj-trow') ?? [])].map(li => ({co: txt(li.querySelector('.sj-trh b')), l: [...li.querySelectorAll('.sj-trl')].map(txt), r: txt(li.querySelector('.sj-trr b')), m: txt(li.querySelector('.sj-trm'))})),
        btn: btn && !btn.hidden ? txt(btn) : '', bh: bq ? Math.round(bq.height) : 0, text: document.querySelector('#su main.sj-page')?.innerText ?? '', over: document.documentElement.scrollWidth - innerWidth};
    }, mode);
    const g = await look(), L = g.L, n = L.length, up = L.filter(t => Math.round(t.diff) > 0).length, dn = L.filter(t => Math.round(t.diff) < 0).length, sum = L.reduce((a, t) => a + t.diff, 0), cost = L.reduce((a, t) => a + t.p0 * 10, 0), avg = n ? Math.round(L.reduce((a, t) => a + t.days, 0) / n * 10) / 10 : 0;
    const nm = mode === 's' ? '판 회사' : '산 회사', F = x => x.toLocaleString('ko-KR');
    check(g.ok && g.page === (mode === 's' ? 'sold' : 'held') && g.mode === mode && g.n === n && JSON.stringify(g.sum) === JSON.stringify([F(n) + '번 · ' + F(new Set(L.map(t => t.code)).size) + '곳', F(up) + '번 · ' + F(dn) + '번 · ' + F(n - up - dn) + '번', '보통 ' + avg + '일', wonM(cost), wonM(L.reduce((a, t) => a + t.p1 * 10, 0)), ...(mode === 's' ? [(w => F(w.d) + '번 · ' + F(w.c) + '번' + (w.t ? ' · ' + F(w.t) + '번' : '') + (w.v ? ' · ' + F(w.v) + '번' : '') + (w.o ? ' · ' + F(w.o) + '번' : ''))(whyN(L))] : [])]) /* 판 까닭 셋(정한 날 · 88원 줄 · 「내릴 것 같다」 주문 1205-2005) · 회사 수 · 그대로 · 지금 값 모두(판 돈 모두) · 판 까닭 — 주문 1126-2137 */ && g.res === (mode === 's' ? '판 것 모두 ' : '지금 값으로 모두 ') + movedM(sum),
      W + nm + ' ' + width + ' 가) 묶음 = 따로 센 값(' + (mode === 's' ? '판 것' : '들고 있는 것') + ' · 오른 것 · 내린 것 · 평균 날 · 산 돈 · 늘고 준 돈 합)', JSON.stringify({page: g.page, n: g.n, want: n, sum: g.sum, res: g.res, w: [up, dn, avg, cost, sum]}));
    const want = L.slice(0, 7).map(t => ({co: t.co, l: ['산 날 ' + mdM(t.d0) + ' · 산 값 ' + wonM(t.p0), mode === 's' ? '판 날 ' + mdM(t.d1) + ' · 판 값 ' + wonM(t.p1) : heldM(t.d1, {live: g.live}) + ' ' + wonM(t.p1),
      (mode === 's' ? '들고 있은 날 ' : '들고 있는 날 ') + t.days + '일 · ' + (mode === 's' ? whyM(t.how, t.n) : '정한 날(' + t.n + '일째)까지 ' + Math.max(0, t.n - t.days) + '일')], r: pct(t.r), m: movedM(t.diff)}));
    check(JSON.stringify(g.rows) === JSON.stringify(want), W + nm + ' ' + width + ' 나) 처음 줄 일곱(주문 1127-1922 · 같은 틀) = 자료 차례 · 회사 · 산 날 · 산 값 · 판 날 · 판 값 · 들고 있은 날 · 판 까닭 · 변동 · 늘고 준 돈', JSON.stringify({n: g.rows.length, first: g.rows[0], w0: want[0]}));
    if (n > 7) {
      check(g.btn === Math.min(30, n - 7) + '개 더 보기 · 남은 ' + F(n - 7) + '개' && g.bh >= 47.5, W + nm + ' ' + width + ' 다) 「더 보기」 단추 글 · 48 넘게', JSON.stringify({btn: g.btn, bh: g.bh}));
      await p.click('#su section.sj-tr button.sj-trmore').catch(() => {});
      const g2 = await look();
      check(g2.rows.length === Math.min(37, n) && JSON.stringify(g2.rows.slice(7, 9)) === JSON.stringify(L.slice(7, 9).map(t => ({co: t.co, l: ['산 날 ' + mdM(t.d0) + ' · 산 값 ' + wonM(t.p0), mode === 's' ? '판 날 ' + mdM(t.d1) + ' · 판 값 ' + wonM(t.p1) : heldM(t.d1, {live: g.live}) + ' ' + wonM(t.p1), (mode === 's' ? '들고 있은 날 ' : '들고 있는 날 ') + t.days + '일 · ' + (mode === 's' ? whyM(t.how, t.n) : '정한 날(' + t.n + '일째)까지 ' + Math.max(0, t.n - t.days) + '일')], r: pct(t.r), m: movedM(t.diff)}))),
        W + nm + ' ' + width + ' 다) 누르면 서른 개 더(처음 일곱 다음) · 이어진 줄 = 자료 차례', JSON.stringify({n: g2.rows.length}));
    }
    check(!/%|매수|매도|추천/.test(g.text) && g.over <= 0 && !errs.length, W + nm + ' ' + width + ' 「%」 · 어려운 말 0 · 가로 넘침 0 · 화면 오류 0', JSON.stringify({over: g.over, errs: errs.slice(0, 2)}));
    // 라) 줄을 누르면 그 회사 쪽(주문 1201-1538 · 사장님 2026-12-01(서울) 15:38 「응」 — 물음 「기록 탭 「산 회사 · 판 회사」 줄도 누르면 회사 쪽이 열리게 할까요?」)
    //   보이는 줄마다 머리 고리 하나(#/c/번호 = 자료 그 줄 회사) · 48 넘게 · 꺾쇠 · 첫 줄 몸(산 날 줄)을 눌러도 그 회사 쪽이 열림 · 뒤로 오면 이 쪽 · 그동안 화면 오류 0
    {
      const e0n = errs.length;
      const hd = await p.evaluate(() => [...document.querySelectorAll('#su section.sj-tr ol.sj-trl0 > li.sj-trow')].map(li => { const a = li.querySelectorAll('.sj-trh a.sj-trha'); return [li.dataset.code ?? '', a.length === 1 ? a[0].getAttribute('href') : null, a.length === 1 ? a[0].getBoundingClientRect().height : 0, a.length === 1 && !!a[0].querySelector(':scope > i[aria-hidden="true"]')]; }));
      let tapR = null;
      if (hd.length) {
        const sel = '#su section.sj-tr ol.sj-trl0 > li.sj-trow:first-child p.sj-trl[data-f="buy"]';
        await p.evaluate(s => document.querySelector(s)?.scrollIntoView({block: 'center'}), sel); await p.waitForTimeout(80);
        const e1 = await p.click(sel, {timeout: 10000}).then(() => null, e => String(e?.message ?? e).slice(0, 120));
        await p.waitForSelector('#su main.sj-page[data-page="co"][data-code="' + L[0].code + '"]', {timeout: 20000}).catch(() => {});
        tapR = {err: e1, ...(await p.evaluate(() => ({hash: location.hash, page: document.querySelector('#su main')?.dataset.page ?? null, code: document.querySelector('#su main')?.dataset.code ?? null})))};
        await p.goBack({timeout: 15000}).catch(() => {}); await p.waitForSelector('#su section.sj-tr', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(300);
        tapR.back = await p.evaluate(() => location.hash);
      }
      const wantC = L.slice(0, hd.length).map(t => t.code), badH = hd.filter(([c, href, hh, chev]) => !(href === '#/c/' + c && hh >= 47.5 && chev));
      check(n === 0 || (hd.length > 0 && JSON.stringify(hd.map(r => r[0])) === JSON.stringify(wantC) && !badH.length && !!tapR && !tapR.err && tapR.hash === '#/c/' + L[0].code && tapR.page === 'co' && tapR.code === L[0].code && tapR.back === hash && errs.length === e0n),
        W + nm + ' ' + width + ' 라) 줄을 누르면 그 회사 쪽 — 줄마다 머리 고리(#/c/번호 = 자료) · 48 넘게 · 꺾쇠 · 첫 줄 몸을 눌러도 열림 · 뒤로 오면 이 쪽 · 화면 오류 0(주문 1201-1538)', JSON.stringify({n: hd.length, bad: badH.slice(0, 2), tapR, errs: errs.slice(e0n, e0n + 2)}).slice(0, 800));
    }
    await ctx.close();
  }
}
{ // ㊴ 주문 1125-1359(사장님 2026-11-25(서울) 13:59 「어 해!」 — 「오늘」 화면 맨 위 「지금 시장」 한 줄 · 치지 짜임 1000가지 「오늘 탭 맨 위 지금 시장 상태 한 줄」)
  //   시계를 정해 둔 넷(평일 8시 30분 열리기 전 · 10시 열려 있음 · 오후 4시 닫힘 · 토요일 쉬는 날) — 머리 줄 바로 아래 · main 바로 위 · 상태 · 큰 말 · 다음 일 · 자료 때 · 글 17 넘게 · 다른 쪽에는 없음
  const W = '㊴ ', CASES = [['2026-11-25T08:30:00+09:00', 'pre', '주식 시장이 아직 안 열렸어요', '오늘 오전 9시에 열려요'], ['2026-11-25T10:00:00+09:00', 'open', '주식 시장이 열려 있어요', '오후 3시 30분에 닫혀요'],
    ['2026-11-25T16:00:00+09:00', 'closed', '오늘 주식 시장은 닫혔어요', '11월 26일 목요일 오전 9시에 다시 열려요'], ['2026-11-28T11:00:00+09:00', 'rest', '오늘은 주식 시장이 쉬는 날이에요', '11월 30일 월요일 오전 9시에 다시 열려요']]; // 쉬운 말(주문 1129-1340) · 머리 「시장은」 뗌(주문 1130-1450 — 닫힌 뒤에도 두 화면 안)
  for (const [when, st, t, sub] of CASES) {
    const ctx = await browser.newContext({viewport: {width: 360, height: 780}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx);
    const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    await p.clock.setFixedTime(new Date(when));
    await open(p, '#/');
    await p.waitForSelector('#su main > div.sj-mkt', {timeout: 20000}).catch(() => {}); // 주문 1129-1955 — 지금 시장 한 줄은 main 바로 아래 · 사기 전에 멈춤 바로 다음(옛: 잡스 판 주문 1128-0755 「오늘의 땅」 안)
    const g = await p.evaluate(() => { const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), m = document.querySelectorAll('#su .sj-mkt'), e = m[0];
      return {n: m.length, st: e?.dataset.st, t: t(e?.querySelector('.sj-mktt')), s: t(e?.querySelector('.sj-mkts')), d: t(e?.querySelector('.sj-mktd')), role: e?.getAttribute('role'),
        next: !!e?.parentElement?.matches('#su main.sj-page[data-page="sonja"]') && !!e.nextElementSibling?.matches('section.sj-mind'), prev: !!e?.previousElementSibling?.matches('section.sj-jst') && !document.querySelector('#su section.sj-jl .sj-mkt'),
        fs: [...(e?.querySelectorAll('b, span') ?? [])].map(x => parseFloat(getComputedStyle(x).fontSize)), shape: !!e?.querySelector('i.sj-mkti'), over: document.documentElement.scrollWidth - innerWidth}; });
    check(g.n === 1 && g.st === st && g.t === t && g.s === sub && /^화면의 값은 (오늘 오[전후] \d+시( \d+분)? 값이에요|\d+월 \d+일 값이에요)$/.test(g.d) && g.role === 'status' && g.next && g.prev && g.shape && g.fs.every(f => f >= 16.95) && g.over <= 0 && !errs.length,
      W + when.slice(0, 16) + ' — ' + t + ' · ' + sub + ' · 자료 때 · main 바로 아래 사기 전에 멈춤 다음 · 격언 바로 위(주문 1129-1955) · 모양 · 글 17 넘게', JSON.stringify({...g, errs: errs.slice(0, 2)}));
    if (st === 'open') { await open(p, '#/k'); await p.waitForSelector('#su main.sj-page', {timeout: 15000}).catch(() => {}); const k = await p.evaluate(() => document.querySelectorAll('#su .sj-mkt').length); check(k === 0, W + '꾀 쪽에는 지금 시장 한 줄이 없음(「오늘」 맨 위만)', String(k)); }
    await ctx.close();
  }
}
{ // ㊵ 주문 1125-2019(사장님 2026-11-25(서울) 20:19 「한사장 화이팅 힘내! 첫페이지에 너어라 1시간이내에 해」) — 첫 화면(「오늘」) 맨 위 응원 한 줄
  //   글 바꿈 주문 1203-0509(사장님 2026-12-03(서울) 05:09 「한사장 힘내 된다 한다 알겠지? 로 변경한다 20분 안에」) — 옛 글 「한사장 화이팅 힘내!」 0
  //   글 그대로 「한사장 힘내 된다 한다 알겠지?」 · 360 · 390 넓이 한 줄 · 320 넓이는 두 줄까지(새 글이 길어 글 17 넘게로는 한 줄에 안 들어감 · 띄어쓰기에서만 꺾임) · 하나만 · 머리 줄 바로 아래 · 지금 시장 한 줄 바로 위 · 별 모양 · 글 17 넘게 · 높이 48 넘게 · 가로 넘침 0 · 화면 오류 0 · 다른 쪽(꾀)에는 없음 · 320 · 360 · 390 넓이
  //   글 바꿈 주문 1212-2216(사장님 2026-12-12(서울) 22:16 「한사장 힘내를 석렬아 좆되지마로 변경해」 · 22:19 「응」) — 옛 글 「한사장 힘내 된다 한다 알겠지?」 0 · 새 글 그대로
  //   글 바꿈 주문 1222-0028(사장님 2026-12-22(서울) 00:28 새 친구 건범 응원 · 00:48 「응」) — 옛 글 「석렬아 좆되지마 된다 한다 알겠지?」 0 · 새 글 「건범아 힘내 알겠지? 석렬이랑 힘내」 그대로
  const W = '㊵ ', WANT = '건범아 힘내 알겠지? 석렬이랑 힘내', OLD = ['한사장 화이팅 힘내!', '한사장 힘내 된다 한다 알겠지?', '석렬아 좆되지마 된다 한다 알겠지?'];
  for (const width of [320, 360, 390]) {
    const ctx = await browser.newContext({viewport: {width, height: 780}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx);
    const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    await open(p, '#/');
    await p.waitForSelector('#su main > section.sj-jh > .sj-cheer', {timeout: 20000}).catch(() => {}); // 잡스 판(주문 1128-0755) — 응원 한 줄은 첫 화면 맨 위 「오늘」 큰 제목 바로 아래
    const g = await p.evaluate(O => { const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), m = document.querySelectorAll('#su main > section.sj-jh > .sj-cheer'), e = m[0], q = e?.querySelector('p.sj-cheerp'), r = e?.getBoundingClientRect(), i = e?.querySelector('i.sj-cheeri');
      return {old: O.filter(o => (document.body?.textContent ?? '').includes(o)).length, n: m.length, all: document.querySelectorAll('#su .sj-cheer').length, t: t(q), role: e?.getAttribute('role'), prev: !!e?.previousElementSibling?.matches('h1.sj-jht'), next: !!e?.parentElement && e.parentElement === e.parentElement.parentElement?.firstElementChild,
        shape: !!i && i.getAttribute('aria-hidden') === 'true' && i.getBoundingClientRect().width >= 16, fs: q ? parseFloat(getComputedStyle(q).fontSize) : 0, h: r ? Math.round(r.height) : 0, inW: !!r && r.left >= -0.5 && r.right <= innerWidth + 0.5,
        lines: q ? Math.round(q.getBoundingClientRect().height / parseFloat(getComputedStyle(q).lineHeight)) : 0, over: document.documentElement.scrollWidth - innerWidth}; }, OLD);
    check(g.old === 0 && g.n === 1 && g.all === 1 && g.t === WANT && g.role === 'note' && g.prev && g.next && g.shape && g.fs >= 16.95 && g.h >= 47.5 && g.inW && (width === 320 ? g.lines >= 1 && g.lines <= 2 : g.lines === 1) && g.over <= 0 && !errs.length,
      W + width + ' — 「' + WANT + '」 · 옛 글 0 · 하나 · 첫 화면 맨 위 「오늘」 바로 아래(잡스 판) · 별 · ' + (width === 320 ? '두 줄까지(320 넓이는 새 글이 한 줄에 안 들어감 · 주문 1203-0509)' : '한 줄') + ' · 글 17 넘게 · 높이 48 넘게 · 넘침 0 · 오류 0', JSON.stringify({...g, errs: errs.slice(0, 2)}));
    if (width === 360) { await open(p, '#/k'); await p.waitForSelector('#su main.sj-page', {timeout: 15000}).catch(() => {}); const k = await p.evaluate(() => document.querySelectorAll('#su .sj-cheer').length); check(k === 0, W + '꾀 쪽에는 응원 한 줄이 없음(첫 화면 맨 위만)', String(k)); }
    await ctx.close();
  }
}
{ // ㊶ 주문 1125-2101(사장님 2026-11-25(서울) 20:52 「전체 투자 자산, 수익률, 자산 배분, 기간별 추이까지 한 화면에서 … 어떠한 꾀가 많이 골랐던 업종이 어떠한 분야였는지 그림으로도 한 눈에」) · 1125-2248(22:48 본보기 그림과 「이렇게 만들어줘 … 제대로 읽어」) — 기록 탭 맨 앞 「한눈에」(#/l/a)
  //   본보기 짜임: 나눔 고르기(꾀별 분포 · 업종별 분포) · 자산 포트폴리오 · 총 평가 금액 · 늘고 준 돈 · 프로 · 동그라미(가운데 총 자산) · 이름표(몫 · 돈) · 한 줄 알림 · 수익률 추이(기간 단추 · 눈금 셋 · 날짜 셋 · 끝 값)
  //   이 검사가 정산 자료(su21-settle.json sell · co · sell.tt)에서 따로 셈: 총 평가 금액 · 들인 돈 · 늘고 준 돈 · 프로 · 가운데 줄인 값 · 꾀 줄 수 · 첫 꾀 가장 많이 고른 업종 · 추이 장날 수 · 끝 값 = 총 평가 금액과 같은 셈
  //   「%」 · 매수 · 매도 · 추천 0 · 빨강 글 0 · 글 17 넘게(동그라미 안 숫자 · 눈금 · 날짜 포함) · 단추 48 넘게 · 가로 넘침 0 · 화면 오류 0 · 390 · 320 넓이
  const W = '㊶ ', pct = r => { const v = Math.round(r * 1000) / 10; return v > 0 ? v.toFixed(1) + '프로 올랐어요' : v < 0 ? (-v).toFixed(1) + '프로 내렸어요' : '그대로예요'; };
  const wonS = v => { const a = Math.abs(v); return a >= 1e8 ? (Math.round(a / 1e6) / 100).toFixed(2) + '억' : a >= 1e4 ? NFm.format(Math.round(a / 1e4)) + '만' : NFm.format(Math.round(a)); };
  const ieyo = w => { const c = String(w).trim().slice(-1).charCodeAt(0); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 === 0 ? '예요' : '이에요'; };
  for (const width of [390, 320]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx);
    const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    p.on('console', m => { if (m.type() === 'error' && !BG.hold(m)) errs.push(m.text().slice(0, 200)); });
    await open(p, '#/l/a');
    await p.waitForSelector('#su section.sj-pf', {timeout: 20000}).catch(() => {});
    const g = await p.evaluate(async () => {
      const txt = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), D = await fetch('/su/data/su21-settle.json', {cache: 'no-store'}).then(r => r.json()).catch(() => null);
      const KK = /^g(0[1-9]|[12]\d|3[0-6])$/, SV = D?.sell, q = Number.isFinite(D?.qty) ? D.qty : 10; let cost = 0, val = 0, n = 0; const per = new Map(), ind = c => (typeof D?.co?.[c]?.[1] === 'string' && D.co[c][1].trim()) || '그 밖 업종';
      const T = []; (D?.buys ?? []).forEach((b, i) => { const x = SV?.s?.[i], k = D.kinds[b[1]]; if (!Array.isArray(x) || !KK.test(k ?? '') || !(b[3] > 0) || !(x[2] > 0)) return; cost += b[3] * q; val += x[2] * q; n++; T.push({d0: b[0], code: b[2], how: x[0], d1: x[1], p0: b[3], p1: x[2], k}); const m = per.get(k) ?? new Map(); m.set(ind(b[2]), (m.get(ind(b[2])) ?? 0) + 1); per.set(k, m); });
      const k0 = [...per.keys()].sort()[0], best0 = k0 ? [...per.get(k0).entries()].filter(([i]) => i !== '그 밖 업종').sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0] : null;
      const TT = (SV?.tt?.days ?? []).map((d, i) => [d, SV.tt.c?.[i], SV.tt.v?.[i]]).filter(([d, c, v]) => typeof d === 'string' && Number.isFinite(c) && c > 0 && Number.isFinite(v));
      const sec = document.querySelector('#su section.sj-pf'), legOf = () => [...document.querySelectorAll('#su .sj-pf .sj-gllegi')], arcN = () => document.querySelectorAll('#su .sj-pf svg.sj-gldo circle[data-part]').length, shSum = () => legOf().reduce((a, e) => a + (parseInt((txt(e.querySelector('.sj-pfsh')).match(/(\d+)프로$/) ?? [])[1], 10) || 0), 0);
      const v0 = {kname: legOf().map(li => [li.dataset.k ?? '', li.dataset.part ?? '']), view: sec?.dataset.view, leg: legOf().length, arcs: arcN(), sum: shSum(), k36: legOf().map(li => [li.dataset.k ?? '', txt(li.querySelector('.sj-pfsh')), txt(li.querySelector('.sj-pfam')), li.querySelector('.sj-glkr')?.dataset.st ?? 'none', txt(li.querySelector('.sj-glkr .sj-glkrl')), txt(li.querySelector('.sj-glkr > b') ?? li.querySelector('.sj-glkr'))]), cap: txt(document.querySelector('#su .sj-gllegcap')), kfs: [...document.querySelectorAll('#su .sj-pf .sj-glkm, #su .sj-pf .sj-glkm *')].map(e => parseFloat(getComputedStyle(e).fontSize)), kh: legOf().map(li => Math.round(li.getBoundingClientRect().height)), kcol: legOf().map(li => { const r = li.querySelector('.sj-glkr'); return r ? [r.dataset.st ?? 'none', getComputedStyle(r.querySelector(':scope > b') ?? r).color, getComputedStyle(r.querySelector(':scope > .sj-shp') ?? r).color] : null; })}, bI = document.querySelector('#su .sj-pfsb[data-view="i"]'); bI?.click(); await new Promise(r => setTimeout(r, 120));
      const v1 = {view: sec?.dataset.view, leg: legOf().length, arcs: arcN(), sum: shSum(), on: [...document.querySelectorAll('#su .sj-pfsb[aria-pressed="true"]')].map(b => b.dataset.view), rows: legOf().map(li => [li.dataset.part ?? '', txt(li.querySelector('.sj-pfsh')), txt(li.querySelector('.sj-pfam'))]), cap: txt(document.querySelector('#su .sj-gllegcap')), coI: Object.fromEntries(Object.entries(D?.co ?? {}).map(([c, x]) => [c, x?.[1] ?? null]))};
      const sps = [...document.querySelectorAll('#su .sj-pftr .sj-glsp')], m1 = sps.find(b => b.dataset.span === '1개월'); m1?.click(); await new Promise(r => setTimeout(r, 120));
      // 점 누르기(주문 1127-1705) — 처음 = 마지막 장날 · 「앞 장날」 = 그 앞 날 · 그림 맨 왼쪽을 누르면 첫 장날
      const pkOf = () => { const k = document.querySelector('#su .sj-pftr .sj-glpk'); if (!k) return null; const w = k.querySelector('.sj-glpkh .sj-wkg'); return [k.dataset.day ?? '', txt(k.querySelector('.sj-glpkd')), txt(k.querySelector('.sj-glpkk')), w?.dataset.st ?? '', txt(w?.querySelector(':scope > b')), txt(w?.querySelector('.sj-wkgm')), [...k.querySelectorAll('.sj-glpkt > .sj-glpkr')].map(e => [e.dataset.f ?? '', txt(e)]), !!k.querySelector('[data-go="-1"]')?.disabled, !!k.querySelector('[data-go="1"]')?.disabled]; }; // 아래 칸 = 날마다 카드와 같은 말 세 줄(주문 1203-1942)
      const pk0 = pkOf(); document.querySelector('#su .sj-pftr .sj-glpk [data-go="-1"]')?.click(); await new Promise(r => setTimeout(r, 80)); const pk1 = pkOf();
      const sv = document.querySelector('#su .sj-pftr svg.sj-gltrs'), sr = sv?.getBoundingClientRect(); sv?.dispatchEvent(new MouseEvent('click', {bubbles: true, clientX: (sr?.left ?? 0) + 2, clientY: (sr?.top ?? 0) + 10})); await new Promise(r => setTimeout(r, 80)); const pk2 = pkOf();
      const pkH = [...document.querySelectorAll('#su .sj-pftr .sj-glpkb')].map(b => Math.round(b.getBoundingClientRect().height)), pkFs = [...document.querySelectorAll('#su .sj-pftr .sj-glpk *')].filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())).map(e => parseFloat(getComputedStyle(e).fontSize));
      const dayRow = li => [li.dataset.day, txt(li.querySelector('.sj-gldh > b')), [...li.querySelectorAll(':scope > .sj-gldk')].map(k => [k.dataset.f, txt(k.querySelector('.sj-gldkt')), txt(k.querySelector('.sj-gldkh > span'))]), // 기승전결 네 덩이(주문 1203-1415)
        [...li.querySelectorAll('.sj-gldk > .sj-gldt, .sj-gldk > .sj-gldv, .sj-gldx > summary > .sj-gldt')].map(txt), txt(li.querySelector('.sj-gldg > span')), txt(li.querySelector('.sj-gldd > span') ?? li.querySelector('.sj-gldd')), txt(li.querySelector('.sj-gldc'))];
      const dsec = document.querySelector('#su section.sj-glday'), dRows0 = [...(dsec?.querySelectorAll('li.sj-gldr') ?? [])].map(dayRow), dMore = dsec?.querySelector('button.sj-gldmore'), dmq = dMore && !dMore.hidden ? dMore.getBoundingClientRect() : null, dMoreT = dMore && !dMore.hidden ? txt(dMore) : '';
      if (dMore && !dMore.hidden) { dMore.click(); await new Promise(r => setTimeout(r, 120)); }
      const dRows1 = [...(dsec?.querySelectorAll('li.sj-gldr') ?? [])].map(dayRow), dMoreAfter = !!dMore && !dMore.hidden;
      const sumC = [...document.querySelectorAll('#su section.sj-pf dl.sj-glsum > .sj-glsc')].map(c => [c.dataset.f, txt(c.querySelector('dt')), txt(c.querySelector('dd:not(.sj-glss)')), txt(c.querySelector('dd.sj-glss'))]);
      const split = [...document.querySelectorAll('#su section.sj-pf ul.sj-glsplit > li.sj-glsr')].map(r => [r.dataset.f, txt(r.querySelector('.sj-glsrk')), txt(r.querySelector('.sj-glsrv > span')), [...r.querySelectorAll('.sj-glsrs')].map(txt)]);
      const main = document.querySelector('#su main'), fsOf = sel => [...document.querySelectorAll(sel)].map(e => parseFloat(getComputedStyle(e).fontSize));
      const kS = document.querySelector('#su section.sj-kgl'), kC = [...(kS?.querySelectorAll('li.sj-kglc') ?? [])]; // 꾀마다 수익률 추이(주문 1127-1412)
      const kgl = kS ? {n: +kS.dataset.n, mx: +kS.dataset.mx, prev: !!kS.previousElementSibling?.matches('section.sj-pftr'), leads: [...kS.querySelectorAll(':scope > p.sj-gllead')].map(txt),
        cards: kC.map(c => [c.dataset.k, c.dataset.st, txt(c.querySelector('.sj-kglh')), txt(c.querySelector('.sj-kglr > b') ?? c.querySelector('.sj-kglr')), +c.dataset.n, (c.querySelector('path.sj-kglp')?.getAttribute('d') ?? '').split(/[ML]/).filter(x => x.trim()).length]),
        col: kC.map(c => { const q = c.querySelector('path.sj-kglp'); return q ? getComputedStyle(q).stroke : null; }), fs: [...kS.querySelectorAll('.sj-kglh, .sj-kglr, .sj-kglr > b, :scope > p')].map(e => parseFloat(getComputedStyle(e).fontSize)),
        tk: D?.sell?.tk ?? null} : null;
      return {pk: [pk0, pk1, pk2], pkH, pkFs, kgl, TTd: TT, T, live: D?.live ?? null, sumC, split, asOf: txt(document.querySelector('#su section.sj-pf .sj-glasof')), day1: txt(document.querySelector('#su .sj-pftot .sj-glday1 > span')), dN: +(dsec?.dataset.n ?? -1), dRows0, dRows1, dMoreT, dmh: dmq ? Math.round(dmq.height) : 0, dMoreAfter,
        fs2: [...fsOf('#su .sj-glsc dt'), ...fsOf('#su .sj-glsc dd'), ...fsOf('#su .sj-glsrk'), ...fsOf('#su .sj-glsrv'), ...fsOf('#su .sj-glsrs'), ...fsOf('#su .sj-glasof'), ...fsOf('#su .sj-gldh > b'), ...fsOf('#su .sj-gldd'), ...fsOf('#su .sj-gldt'), ...fsOf('#su .sj-gldg'), ...fsOf('#su .sj-gldmore'), ...fsOf('#su .sj-gldkh'), ...fsOf('#su .sj-gldkt'), ...fsOf('#su .sj-gldv'), ...fsOf('#su .sj-gldc'), ...fsOf('#su .sj-gfl')],
        cost, val, n, nk: per.size, best0, k0, TT: TT.length, lastD: TT.at(-1)?.[0] ?? null, lastR: TT.length ? TT.at(-1)[2] / TT.at(-1)[1] - 1 : null, page: main?.dataset.page, h1: txt(document.querySelector('#su main h1')),
        val0: txt(document.querySelector('#su .sj-pfval')), cost0: txt(document.querySelector('#su .sj-pfcost')), res: txt(document.querySelector('#su .sj-pf .sj-glres b')), pc: txt(document.querySelector('#su .sj-pf .sj-glpct b')), ctr: txt(document.querySelector('#su .sj-pfctr > b')),
        v0, v1, segH: [...document.querySelectorAll('#su .sj-pfsb')].map(b => Math.round(b.getBoundingClientRect().height)), ins: txt(document.querySelector('#su .sj-pfinb')), insH: Math.round(document.querySelector('#su a.sj-pfin')?.getBoundingClientRect().height ?? 0),
        rows: document.querySelectorAll('#su .sj-glk').length, r0: txt(document.querySelector('#su .sj-glk .sj-glkt')), r0k: document.querySelector('#su .sj-glk')?.dataset.k ?? null,
        sh: sps.map(b => Math.round(b.getBoundingClientRect().height)), spOn: sps.filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.dataset.span), spT: sps.map(b => b.dataset.span + (b.disabled ? '-' : '')).join(' '), segIn: !!document.querySelector('#su section.sj-pf .sj-pfseg'), segBefore: document.querySelector('#su main > .sj-pfseg')?.nextElementSibling?.matches('section.sj-pf') ?? false, dots: document.querySelectorAll('#su .sj-pftr path.sj-pfdot').length, rec0: document.querySelector('#su nav.sj-rec a.sj-recon')?.getAttribute('href') ?? null, tab4: document.querySelector('#su .sj-tabs a.sj-tab[aria-current="page"]')?.getAttribute('href') ?? null, pathN: document.querySelector('#su .sj-pftr .sj-gltrp')?.getAttribute('data-n'), last: txt(document.querySelector('#su .sj-pflast b')),
        ys: document.querySelectorAll('#su .sj-pfy > span').length, xs: document.querySelectorAll('#su .sj-pfx > span').length,
        text: txt(main), red: [...(main?.querySelectorAll('*') ?? [])].filter(e => { if (e.closest('.sj-glkr') || e.closest('.sj-wkg[data-st="up"]') || e.closest('.sj-gldk > .sj-gldg[data-st="up"]')) return false; /* 날마다 카드 결 늘어난 줄 빨강(주문 1203-1415) */ const m = /rgba?\((\d+), (\d+), (\d+)/.exec(getComputedStyle(e).color); return m && +m[1] > 170 && +m[2] < 90 && +m[3] < 90; }).length, // 꾀별 수익률 오름 빨강은 사장님 말씀(주문 1127-1244)이라 뺌
        fs: [...fsOf('#su .sj-pf .sj-gllegi'), ...fsOf('#su .sj-pfsb'), ...fsOf('#su .sj-pfctr > *'), ...fsOf('#su text.sj-pfsl'), ...fsOf('#su .sj-pfy > span'), ...fsOf('#su .sj-pfx > span'), ...fsOf('#su .sj-glsp'), ...fsOf('#su .sj-pfint'), ...fsOf('#su .sj-glkh'), ...fsOf('#su .sj-glkt'), ...fsOf('#su .sj-glk2')], over: document.documentElement.scrollWidth - innerWidth};
    });
    const md = d => +d.slice(5, 7) + '월 ' + +d.slice(8, 10) + '일';
    check(g.page === 'glance' && g.h1 === '가짜 돈 주머니' && g.n > 0 && g.val0 === wonM(g.val) && g.res === movedM(g.val - g.cost) && g.pc === pct(g.val / g.cost - 1) && g.ctr === wonS(g.val),
      W + width + ' 가) 자산 포트폴리오 · 총 평가 금액 · 늘고 준 돈 · 프로 · 가운데 총 자산 = 자료에서 따로 셈', JSON.stringify({h1: g.h1, val0: g.val0, res: g.res, pc: g.pc, ctr: g.ctr, cost: g.cost, val: g.val}));
    // 사) 주문 1126-2137(사장님 2026-11-26(서울) 21:37 「총 매수 금액은 표기 되어 있는대 총 보유 금액은 … 몇종목 보유하고 있는지 … 날짜별 표기와 기타등등은 에이전트 50개 가동해서 …」) — 이 검사가 정산 자료에서 따로 셈
    //   숫자 판 넷(총 보유 금액 · 보유 종목 · 판 돈 · 들인 돈) · 늘고 준 돈 나눠 보기(들고 있는 것 · 판 것 · 모두 — 오른 · 내린 · 그대로 · 정한 날 · 88원 줄) · 기준 날 · 앞 장날보다 · 날마다 보기(새 날이 위 · 다섯 날 + 더 보기 · 산 것 · 판 것 · 들고 있는 것 번 · 곳 · 들인 돈 · 그날 값)
    {
      const F2 = x => x.toLocaleString('ko-KR'), q2 = 10, T2 = g.T, H2 = T2.filter(t => t.how === 'h'), S2 = T2.filter(t => t.how !== 'h'), sumOf = (L, f) => L.reduce((a, t) => a + f(t), 0);
      const held = sumOf(H2, t => t.p1 * q2), cash = sumOf(S2, t => t.p1 * q2), hCost = sumOf(H2, t => t.p0 * q2), sCost = sumOf(S2, t => t.p0 * q2), hDiff = sumOf(H2, t => (t.p1 - t.p0) * q2), sDiff = sumOf(S2, t => (t.p1 - t.p0) * q2);
      const hUp = H2.filter(t => Math.round((t.p1 - t.p0) * q2) > 0).length, hDn = H2.filter(t => Math.round((t.p1 - t.p0) * q2) < 0).length, nCo = new Set(H2.map(t => t.code)).size, nC = S2.filter(t => t.how === 'c').length, nV = S2.filter(t => t.how === 'v').length, nD = S2.filter(t => t.how === 'd').length, nT = S2.filter(t => t.how === 't').length, nO = S2.filter(t => t.how === 'o').length; // nO = 사장님 모두 팔기(주문 1209-1355) // nT = 새 파는 법 ②(주문 1207-2144)
      const vsM = (lab, v) => (Math.round(v) === 0 ? lab + '과 같아요' : lab + '보다 ' + movedM(v)), wk = d => '일월화수목금토'[new Date(Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10))).getUTCDay()];
      const LV2 = liveM({live: g.live}); // 장날 낮 그때 값(주문 1202-1241 — 기준 날은 그때 시각 · 들고 있는 것은 「지금 값」)
      const sumW = [['held', '지금 들고 있는 것 값', wonM(held), '들고 있는 ' + F2(H2.length) + '번을 지금 값으로'], ['cos', '들고 있는 회사', F2(nCo) + '곳', '같은 회사를 여러 번 산 것은 한 곳으로 셌어요'], ['cash', '판 돈', wonM(cash), '판 것 ' + F2(S2.length) + '번'], ['cost', '산 돈', wonM(g.cost), '산 것 ' + F2(g.n) + '번']]; // 쉬운 말(주문 1129-1340) · 한 이름 「산 돈」(주문 1202-1919)
      const splitW = [['hold', '들고 있는 것', movedM(hDiff), ['산 돈 ' + wonM(hCost) + ' → 지금 ' + wonM(held), '오른 것 ' + F2(hUp) + '번 · 내린 것 ' + F2(hDn) + '번 · 그대로 ' + F2(H2.length - hUp - hDn) + '번']],
        ['sold', '판 것', movedM(sDiff), ['산 돈 ' + wonM(sCost) + ' → 판 돈 ' + wonM(cash), '정한 날에 판 것 ' + F2(nD) + '번 · 88원 줄 밑으로 판 것 ' + F2(nC) + '번' + (nT ? ' · 가장 높았던 값에서 판 것 ' + F2(nT) + '번' : '') + (nV ? ' · 「내릴 것 같다」로 판 것 ' + F2(nV) + '번' : '') + (nO ? ' · 사장님 말씀으로 판 것 ' + F2(nO) + '번' : '')]], ['all', '모두', movedM(g.val - g.cost), ['들고 있는 것과 판 것을 더했어요']]];
      // 날마다 카드 기승전결(주문 1203-1415) — 기 그날 끝에 들고 있는 것(회사 곳 · 산 것 번 · 그 값 = 그날 값 모두 − 판 돈 모두) · 승 산 돈 모두 · 판 돈 모두 · 전 그날 산 돈 · 판 돈(번) · 결 산 돈 모두보다 · 셈 한 줄 · 앞 장날보다
      const GLDK = [['hold', '기', '그날 끝에 들고 있는 것'], ['cum', '승', '처음부터 그날까지 모두'], ['day', '전', '그날 하루만'], ['so', '결', '그래서']], CALC = '들고 있는 것의 값과 판 돈 모두를 더한 뒤, 산 돈 모두를 뺐어요.';
      const soM = v => (Math.round(v) === 0 ? '산 돈 모두와 같아요' : '산 돈 모두보다 ' + movedM(v));
      const TTd = g.TTd ?? [], DW = TTd.map(([d, c, v], j) => { const hd = T2.filter(t => t.d0 <= d && (t.how === 'h' || t.d1 > d)), gg = v - c, dg = j ? gg - (TTd[j - 1][2] - TTd[j - 1][1]) : null, sW = sumOf(S2.filter(t => t.d1 <= d), t => t.p1 * q2);
        const B = T2.filter(t => t.d0 === d), S = S2.filter(t => t.d1 === d);
        return [d, md(d) + '(' + wk(d) + ')', GLDK, ['회사 ' + F2(new Set(hd.map(t => t.code)).size) + '곳 · 산 것 ' + F2(hd.length) + '번', '그 값 ' + wonM(v - sW), '산 돈 모두 ' + wonM(c), '판 돈 모두 ' + wonM(sW),
          '그날 산 돈 ' + wonM(sumOf(B, t => t.p0 * q2)) + ' · ' + F2(B.length) + '번', '그날 판 돈 ' + wonM(sumOf(S, t => t.p1 * q2)) + ' · ' + F2(S.length) + '번', '그날 사고판 회사 보기'], soM(gg), dg == null ? '첫날이에요' : vsM('앞 장날', dg), CALC]; }).reverse(); // 그날 산 돈 · 판 돈 = 자료에서 따로 셈(주문 1201-0251)
      const last = DW[0] ?? null, asOfW = last ? md(last[0]) + '(' + wk(last[0]) + ') ' + (LV2 && last[0] === LV2.day ? hmM(LV2.hm) + ' 값으로 셌어요' : '마지막 값으로 셌어요') + ' · 모두 가짜 돈이에요' : '', day1W = TTd.length > 1 ? last[5] : '';
      check(JSON.stringify(g.sumC) === JSON.stringify(sumW) && JSON.stringify(g.split) === JSON.stringify(splitW) && Math.abs(hDiff + sDiff - (g.val - g.cost)) < 1 && g.asOf === asOfW && g.day1 === day1W,
        W + width + ' 사) 숫자 판(총 보유 금액 · 보유 종목 · 판 돈 · 들인 돈) · 늘고 준 돈 나눠 보기(들고 있는 것 · 판 것 · 모두) · 기준 날 · 앞 장날보다 = 자료에서 따로 셈(주문 1126-2137)', JSON.stringify({sumC: g.sumC, sumW, split: g.split, splitW, asOf: g.asOf, asOfW, day1: g.day1, day1W}).slice(0, 1500));
      const nD0 = Math.min(5, DW.length);
      check(g.dN === DW.length && JSON.stringify(g.dRows0) === JSON.stringify(DW.slice(0, nD0)) && (DW.length > 5 ? g.dMoreT === '남은 ' + F2(DW.length - 5) + '날 더 보기' && g.dmh >= 47.5 && !g.dMoreAfter : g.dMoreT === '') && JSON.stringify(g.dRows1) === JSON.stringify(DW) && g.fs2.length > 0 && g.fs2.every(f => f >= 16.9),
        W + width + ' 아) 날마다 보기 — 장부 날마다(새 날이 위) · 처음 다섯 날 + 「남은 ○날 더 보기」(48 넘게) · 기승전결 네 덩이(기 그날 끝에 들고 있는 것 곳 · 번 · 그 값 · 승 산 돈 모두 · 판 돈 모두 · 전 그날 산 돈 · 그날 판 돈 · 번 · 결 산 돈 모두보다 · 셈 한 줄 · 앞 장날보다 — 주문 1203-1415) = 자료에서 따로 셈 · 글 17 넘게(주문 1126-2137)', JSON.stringify({dN: g.dN, want: DW.length, r0: g.dRows0[0], w0: DW[0], more: g.dMoreT, mh: g.dmh, after: g.dMoreAfter, n1: g.dRows1.length, bad: g.dRows1.map((r, i) => (JSON.stringify(r) === JSON.stringify(DW[i]) ? null : [i, r, DW[i]])).filter(Boolean).slice(0, 1), fsMin: Math.min(...g.fs2)}).slice(0, 1500));
      // 아-2) 날마다 카드 「그날 산 돈 · 그날 판 돈」을 누르면 회사마다 몇 번 · 산 돈 · 판 돈(주문 1201-1021 · 사장님 2026-12-01(서울) 10:21 「그라고 그곳을 클릭하면 매수매도한 금액이 나오도록 해」)
      //   맨 위 날(새 날) 카드를 열어 「더 보기」까지 눌러 모두 펼침 — 머리 「그날 산 것 ○번 · ○곳」 · 회사마다 번 · 돈 = 자료에서 따로 셈 · 돈 많은 차례 · 처음 열 곳 · 누르는 줄 48 넘게 · 글 17 넘게
      if (DW.length) {
        const dx = await p.evaluate(async () => { const d = document.querySelector('#su section.sj-glday li.sj-gldr details.sj-gldx'); if (!d) return null; const sm = d.querySelector(':scope > summary'), smh = sm?.getBoundingClientRect().height ?? 0;
          d.open = true; await new Promise(r => setTimeout(r, 80)); const first = [...d.querySelectorAll('ol.sj-gldxl')].map(ol => ol.children.length), moreT = [...d.querySelectorAll('button.sj-gldxm')].map(b => [b.textContent.trim(), b.getBoundingClientRect().height]);
          for (const b of [...d.querySelectorAll('button.sj-gldxm')]) b.click(); await new Promise(r => setTimeout(r, 40));
          const part = f => { const ol = d.querySelector('ol.sj-gldxl[data-f="' + f + '"]'); return ol ? [...ol.children].map(li => [li.dataset.code ?? '', li.querySelector(':scope > a.sj-gldxa > span')?.textContent.trim() ?? '']) : []; }; // 회사 줄 = 고리 안(주문 1201-1144)
          const fs = [...d.querySelectorAll('.sj-gldxh, ol.sj-gldxl > li, .sj-gldxn')].map(e => parseFloat(getComputedStyle(e).fontSize));
          return {day: d.dataset.day, smh, heads: [...d.querySelectorAll('.sj-gldxh')].map(e => e.textContent.trim()), first, moreT, buy: part('buy'), sell: part('sell'), fs, sw: document.documentElement.scrollWidth}; });
        const d0 = DW[0][0], grp = (L, f) => { const m = new Map(); for (const t of L) { const o = m.get(t.code) ?? {n: 0, a: 0}; o.n++; o.a += f(t); m.set(t.code, o); } return m; };
        const B0 = T2.filter(t => t.d0 === d0), S0 = S2.filter(t => t.d1 === d0), Bm = grp(B0, t => t.p0 * q2), Sm = grp(S0, t => t.p1 * q2);
        const okRows = (rows, m, lab) => rows.length === m.size && rows.every(([c, tx]) => m.has(c) && tx === F2(m.get(c).n) + '번 · ' + lab + ' ' + wonM(m.get(c).a)) && rows.every(([c], i) => !i || m.get(rows[i - 1][0]).a >= m.get(c).a - 0.5);
        const headsW = ['그날 산 것 ' + F2(B0.length) + '번 · ' + F2(Bm.size) + '곳', '그날 판 것 ' + F2(S0.length) + '번 · ' + F2(Sm.size) + '곳'];
        const moreW = [Bm, Sm].filter(m => m.size > 10).map(m => '나머지 ' + F2(m.size - 10) + '곳 더 보기');
        check(!!dx && dx.day === d0 && dx.smh >= 47.5 && JSON.stringify(dx.heads) === JSON.stringify(headsW) && JSON.stringify(dx.first) === JSON.stringify([Bm, Sm].filter(m => m.size).map(m => Math.min(10, m.size)))
          && JSON.stringify(dx.moreT.map(x => x[0])) === JSON.stringify(moreW) && dx.moreT.every(x => x[1] >= 47.5) && okRows(dx.buy, Bm, '산 돈') && okRows(dx.sell, Sm, '판 돈') && dx.fs.length > 0 && dx.fs.every(f => f >= 16.9) && dx.sw <= width,
          W + width + ' 아-2) 날마다 카드를 누르면 그날 회사마다 몇 번 · 산 돈 · 판 돈(자료에서 따로 셈) · 돈 많은 차례 · 처음 열 곳 + 「나머지 ○곳 더 보기」(48 넘게) · 누르는 줄 48 넘게 · 글 17 넘게(주문 1201-1021)',
          JSON.stringify({dx: dx && {...dx, buy: dx.buy.slice(0, 3), sell: dx.sell.slice(0, 3)}, headsW, moreW}).slice(0, 1200));
        // 아-3) 회사 줄을 누르면 그 회사 쪽(주문 1201-1144 · 사장님 2026-12-01(서울) 11:44 「응」 — 물음 「목록에서 회사 이름을 누르면 그 회사 쪽이 열리게 할까요?」)
        //   날마다 카드를 모두 열어 「더 보기」까지 — 회사 줄마다 고리 하나(#/c/번호 = 줄 번호) · 48 넘게 · 이름 · 줄 수 = 그날 산 곳 + 판 곳(자료에서 따로 셈) · 알림 한 줄 · 「null」 같은 찌꺼기 글 0(회사가 열 곳 아래인 날)
        //   맨 위 날 첫 줄을 진짜로 눌러 회사 쪽(main data-page co · data-code = 그 번호 · 제목 있음)이 열림 — 이 뒤로 이 쪽(p)은 쓰지 않음
        const COTAP = '회사 줄을 누르면 그 회사 쪽이 열려요.';
        const dz = await p.evaluate(async () => { const ds = [...document.querySelectorAll('#su section.sj-glday li.sj-gldr details.sj-gldx')]; for (const d of ds) d.open = true; await new Promise(r => setTimeout(r, 120));
          for (const b of [...document.querySelectorAll('#su section.sj-glday button.sj-gldxm')]) b.click(); await new Promise(r => setTimeout(r, 60));
          return ds.map(d => { const bd = d.querySelector(':scope > .sj-gldxb'); return {day: d.dataset.day, junk: /null|undefined|NaN/.test(bd?.textContent ?? 'null'), hint: [...(bd?.querySelectorAll(':scope > p.sj-gldxt') ?? [])].map(e => e.textContent.trim()),
            rows: [...d.querySelectorAll('ol.sj-gldxl > li')].map(li => { const a = li.querySelectorAll(':scope > a.sj-gldxa'), a0 = a.length === 1 ? a[0] : null; return [li.dataset.code ?? '', a0?.getAttribute('href') ?? '', a0 ? a0.getBoundingClientRect().height : 0, a0?.querySelector(':scope > b[data-proper]')?.textContent.trim() ?? '']; })}; }); });
        const wantN = dd => new Set(T2.filter(t => t.d0 === dd).map(t => t.code)).size + new Set(S2.filter(t => t.d1 === dd).map(t => t.code)).size;
        const badZ = dz.filter(z => { const n = wantN(z.day); return !DW.some(r => r[0] === z.day) || z.junk || z.rows.length !== n || JSON.stringify(z.hint) !== JSON.stringify(n ? [COTAP] : []) || z.rows.some(([c, href, hh, nm]) => !c || href !== '#/c/' + c || hh < 47.5 || !nm); });
        const dT = (DW.find(r => wantN(r[0]) > 0) ?? DW[0])?.[0] ?? d0; // 회사 줄이 있는 가장 새 날 — 장날 낮에는 맨 위 날이 지금 시장 값 한 점(산 것 · 판 것 없음 · 주문 1202-1033)
        const sel0 = '#su section.sj-glday li.sj-gldr details.sj-gldx[data-day="' + dT + '"] ol.sj-gldxl > li:first-child > a.sj-gldxa', code0 = dz.find(z => z.day === dT)?.rows[0]?.[0] ?? null;
        let tap = null, pos0 = null;
        if (code0) {
          await p.evaluate(s => document.querySelector(s)?.scrollIntoView({block: 'center'}), sel0); await p.waitForTimeout(80);
          pos0 = await p.evaluate(s => { const a = document.querySelector(s); return a ? {top: a.getBoundingClientRect().top, f: a.closest('ol')?.dataset.f ?? null} : null; }, sel0); // 누를 때 높이 · 목록(아-4 에서 뒤로 온 뒤 견줌)
          const t0 = await p.click(sel0, {timeout: 10000}).then(() => null, e => String(e?.message ?? e).slice(0, 160));
          await p.waitForSelector('#su main[data-page="co"][data-code="' + code0 + '"]', {timeout: 20000}).catch(() => {});
          tap = {err: t0, ...(await p.evaluate(() => ({hash: location.hash, page: document.querySelector('#su main')?.dataset.page ?? null, code: document.querySelector('#su main')?.dataset.code ?? null, h1: (document.querySelector('#su main h1')?.textContent ?? '').trim()})))};
        }
        check(dz.length === DW.length && dz.length > 0 && !badZ.length && !!code0 && !!tap && !tap.err && tap.hash === '#/c/' + code0 && tap.page === 'co' && tap.code === code0 && tap.h1.length > 0,
          W + width + ' 아-3) 회사 줄을 누르면 그 회사 쪽 — 날마다 카드 모두 · 회사 줄마다 고리(#/c/번호) · 48 넘게 · 이름 · 줄 수 = 그날 산 곳 + 판 곳(자료에서 따로 셈) · 알림 한 줄 · 찌꺼기 글(null) 0 · 맨 위 날 첫 줄을 눌러 회사 쪽이 열림(주문 1201-1144)',
          JSON.stringify({n: dz.length, want: DW.length, bad: badZ.slice(0, 2).map(z => ({...z, rows: z.rows.slice(0, 2)})), code0, tap}).slice(0, 1200));
        // 아-4) 회사 쪽에서 뒤로 오면 보던 날 카드가 열린 채 그 자리로(주문 1201-1316 · 사장님 2026-12-01(서울) 13:16 「응」 — 물음 「보던 카드가 열린 채 그 자리로 오게 할까요?」)
        //   ① 아-3) 에서 누른 줄 → 뒤로 — 그 날 카드 열림 · 편 목록 그대로(아-3 에서 모두 폄) · 누른 줄이 누를 때 높이 ±8 · 열린 카드 하나
        //   ② 탭처럼 새로 오면(#/l/b → #/l/a) 열린 카드 0 · 맨 위 ③ 처음 다섯 날 밖(가장 옛날) 날 첫 줄 → 뒤로 — 그 날까지 그려지고 열림 · 같은 높이 ±8
        let bk = null;
        if (tap && tap.page === 'co' && pos0?.f) {
          const rowAt = (day, f, code) => p.evaluate(([dd, ff, cc]) => { const d = document.querySelector('#su section.sj-glday details.sj-gldx[data-day="' + dd + '"]'), o = d?.querySelector('ol.sj-gldxl[data-f="' + ff + '"]'), a = o?.querySelector(':scope > li[data-code="' + cc + '"] > a.sj-gldxa');
            return {open: !!d?.open, full: !!o && o.children.length === +o.dataset.n, top: a ? Math.round(a.getBoundingClientRect().top) : null, y: Math.round(scrollY), opened: [...document.querySelectorAll('#su section.sj-glday details.sj-gldx')].filter(x => x.open).length, days: document.querySelectorAll('#su section.sj-glday li.sj-gldr').length}; }, [day, f, code]);
          const backTo = async day => { const e = await p.goBack({timeout: 15000}).then(() => null, x => String(x?.message ?? x).slice(0, 120)); await p.waitForSelector('#su section.sj-glday details.sj-gldx[data-day="' + day + '"][open]', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(900); return e; };
          const e1 = await backTo(dT), b1 = await rowAt(dT, pos0.f, code0);
          await p.evaluate(() => { location.hash = '#/l/b'; }); await p.waitForSelector('#su main[data-page]:not([data-page="glance"])', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(400);
          await p.evaluate(() => { location.hash = '#/l/a'; }); await p.waitForSelector('#su section.sj-glday', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(900);
          const b2 = await p.evaluate(() => ({opened: [...document.querySelectorAll('#su section.sj-glday details.sj-gldx')].filter(x => x.open).length, y: Math.round(scrollY)}));
          let b3 = null;
          if (DW.length > 5) {
            const dO = DW.at(-1)[0], selO = '#su section.sj-glday details.sj-gldx[data-day="' + dO + '"] ol.sj-gldxl > li:first-child > a.sj-gldxa';
            const pO = await p.evaluate(async ([dd, s]) => { document.querySelector('#su section.sj-glday button.sj-gldmore:not(.sj-gldxm)')?.click(); await new Promise(r => setTimeout(r, 80)); const d = document.querySelector('#su section.sj-glday details.sj-gldx[data-day="' + dd + '"]'); if (!d) return null; d.open = true; await new Promise(r => setTimeout(r, 120));
              const a = document.querySelector(s); if (!a) return null; a.scrollIntoView({block: 'center'}); await new Promise(r => setTimeout(r, 80)); return {top: Math.round(a.getBoundingClientRect().top), f: a.closest('ol')?.dataset.f ?? null, code: a.closest('li')?.dataset.code ?? null}; }, [dO, selO]);
            if (pO?.code) { const tO = await p.click(selO, {timeout: 10000}).then(() => null, x => String(x?.message ?? x).slice(0, 120)); await p.waitForSelector('#su main[data-page="co"][data-code="' + pO.code + '"]', {timeout: 20000}).catch(() => {});
              const eO = await backTo(dO); b3 = {day: dO, ...pO, err: tO ?? eO, ...(await rowAt(dO, pO.f, pO.code))}; b3.top0 = pO.top; }
          }
          bk = {e1, b1, b2, b3};
        }
        const near = (a, b) => a != null && b != null && Math.abs(a - b) <= 8;
        check(!!bk && !bk.e1 && bk.b1.open && bk.b1.full && near(bk.b1.top, Math.round(pos0.top)) && bk.b1.opened === 1 && bk.b1.y > 0 && bk.b2.opened === 0 && bk.b2.y < 5
          && (DW.length <= 5 || (!!bk.b3 && !bk.b3.err && bk.b3.open && bk.b3.days === DW.length && near(bk.b3.top, bk.b3.top0))),
          W + width + ' 아-4) 회사 쪽에서 뒤로 오면 보던 날 카드가 열린 채 그 자리로 — 편 목록 그대로 · 누른 줄 높이 ±8 · 열린 카드 하나 · 탭처럼 새로 오면 닫힘 · 맨 위 · 처음 다섯 날 밖 날도 그려지고 열림(주문 1201-1316)',
          JSON.stringify({pos0, bk}).slice(0, 1200));
        // 아-5) 회사 쪽 「가짜 돈으로 사고판 날」(주문 1201-1450 · 사장님 2026-12-01(서울) 14:50 「응」 — 물음 「회사 쪽에도 가짜 돈으로 그 회사를 산 날과 판 날을 보이게 할까요?」)
        //   들고 있는 것과 판 것이 다 있는 회사 가운데 가장 많이 산 곳의 회사 쪽 — 맨 위 여섯 칸 바로 아래 · 고른 꾀 위 · 머리 「○번」 · 「모두 ○번 · 산 돈 → 판 돈과 지금 값」 · 처음 세 줄 + 「○개 더 보기 · 남은 ○개」(48 넘게)
        //   모두 펴면 줄 = 그 회사 산 셈 모두(산 날 늦은 차례) · 줄마다 꾀 · 산 날 · 산 값 · 판 날 · 판 값(들고 있으면 마지막 값) = 자료에서 따로 셈 · 빨강 0 · 글 17 넘게 · 넘침 0
        {
          const byC = new Map(); for (const t of T2) { if (!byC.has(t.code)) byC.set(t.code, []); byC.get(t.code).push(t); }
          const ord = (a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]);
          const [cP, LP] = [...byC.entries()].filter(([, L]) => L.some(t => t.how === 'h') && L.some(t => t.how !== 'h')).sort(ord)[0] ?? [...byC.entries()].sort(ord)[0] ?? [null, []];
          let cl = null;
          if (cP) {
            await p.evaluate(c => { location.hash = '#/c/' + c; }, cP);
            await p.waitForSelector('#su main.sj-page[data-page="co"][data-code="' + cP + '"] > section.sj-coled', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(300);
            cl = await p.evaluate(async () => {
              const txt = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), s = document.querySelector('#su main.sj-page[data-page="co"] > section.sj-coled'); if (!s) return null;
              const first = s.querySelectorAll('ol.sj-coll > li').length, mb = s.querySelector('button.sj-colm'), moreT = mb && !mb.hidden ? [txt(mb), mb.getBoundingClientRect().height] : null;
              for (let i = 0; i < 20; i++) { const b = s.querySelector('button.sj-colm'); if (!b || b.hidden) break; b.click(); await new Promise(r => setTimeout(r, 30)); }
              const rows = [...s.querySelectorAll('ol.sj-coll > li')].map(li => [li.dataset.d0 ?? '', li.dataset.k ?? '', li.dataset.how ?? '', txt(li.querySelector('[data-f="buy"]')), txt(li.querySelector('[data-f="sell"]'))]);
              const red = [...s.querySelectorAll('*')].filter(e => { const m = /rgba?\((\d+), (\d+), (\d+)/.exec(getComputedStyle(e).color); return m && +m[1] > 170 && +m[2] < 90 && +m[3] < 90 && txt(e); }).length;
              const fs = [], w = document.createTreeWalker(s, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) { const e = n.parentElement; if (!n.nodeValue.trim() || !e || e.closest('[aria-hidden="true"]') || !e.getBoundingClientRect().height) continue; fs.push(parseFloat(getComputedStyle(e).fontSize)); }
              return {prev: s.previousElementSibling?.matches('section.sj-copa') ?? false, next: s.nextElementSibling?.matches('section.sj-cok') ?? false, n: +s.dataset.n, h2n: txt(s.querySelector('.sj-h2n')), sum: txt(s.querySelector('.sj-colsum')), first, moreT, rows, red, fs, sw: document.documentElement.scrollWidth}; });
          }
          const LW = [...LP].sort((a, b) => String(b.d0).localeCompare(String(a.d0)) || String(b.d1).localeCompare(String(a.d1)) || a.k.localeCompare(b.k));
          const rowsW = LW.map(t => [t.d0, t.k, t.how, '산 날 ' + md(t.d0) + ' · 산 값 ' + wonM(t.p0), t.how !== 'h' ? '판 날 ' + md(t.d1) + ' · 판 값 ' + wonM(t.p1) : heldM(t.d1, {live: g.live}) + ' ' + wonM(t.p1)]); // 들고 있는 것 = 그때 값 날이면 「지금 값」(주문 1202-1241)
          const nH = LW.filter(t => t.how === 'h').length, nS = LW.length - nH, cW = sumOf(LW, t => t.p0 * q2), vW = sumOf(LW, t => t.p1 * q2);
          const sumW = '모두 ' + F2(LW.length) + '번 · 산 돈 ' + wonM(cW) + ' → ' + (nH && nS ? '판 돈과 지금 값 ' : nS ? '판 돈 ' : '지금 ') + wonM(vW);
          const moreW = LW.length > 3 ? Math.min(30, LW.length - 3) + '개 더 보기 · 남은 ' + F2(LW.length - 3) + '개' : null;
          check(!!cP && !!cl && cl.prev && cl.next && cl.n === LW.length && cl.h2n === F2(LW.length) + '번' && cl.sum === sumW && cl.first === Math.min(3, LW.length) && (moreW ? !!cl.moreT && cl.moreT[0] === moreW && cl.moreT[1] >= 47.5 : !cl.moreT)
            && JSON.stringify(cl.rows) === JSON.stringify(rowsW) && cl.red === 0 && cl.fs.length > 0 && cl.fs.every(f => f >= 16.9) && cl.sw <= width,
            W + width + ' 아-5) 회사 쪽 「가짜 돈으로 사고판 날」 — 여섯 칸 바로 아래 · 고른 꾀 위 · 머리 번 수 · 모두 · 산 돈 → 판 돈과 지금 값 · 처음 세 줄 + 더 보기(48) · 줄마다 꾀 · 산 날 · 산 값 · 판 날 · 판 값 = 자료에서 따로 셈(산 날 늦은 차례) · 빨강 0 · 글 17 · 넘침 0(주문 1201-1450)',
            JSON.stringify({cP, cl: cl && {...cl, rows: cl.rows.slice(0, 2), fs: cl.fs.length ? Math.min(...cl.fs) : null}, n: LW.length, sumW, moreW, bad: cl ? cl.rows.map((r, i) => (JSON.stringify(r) === JSON.stringify(rowsW[i]) ? null : [i, r, rowsW[i]])).filter(Boolean).slice(0, 2) : null}).slice(0, 1200));
        }
      }
    }
    // 나) 꾀별 = 서른여섯 꾀 모두(주문 1127-0938 · 사장님 「지금은 몇개만 표현했다 36개 모두를 표기 하라」) — 이름표 줄마다 꾀 · 몫 · 금액 = 이 검사가 산 셈에서 따로 셈(같으면 꾀 차례 · 산 적 없는 꾀는 0원)
    //   주문 1127-1137(사장님 2026-11-27(서울) 11:37 「매수한 비중이라고 표기하고 그래서 수익률이 얼마인지도 표기하라」) — 몫 = 「산 비중 ○프로」(산 돈 몫) · 금액 = 「산 돈 ○원」 · 차례 = 산 돈 큰 차례 · 「수익률」 + 모양(▲ · ▼ · ―) + ○프로 = 그 꾀 지금 값 ÷ 산 돈 − 1 · 글 17 넘게
    const K36g = Array.from({length: 36}, (_, i) => 'g' + String(i + 1).padStart(2, '0')), byKg = new Map(K36g.map(k => [k, [0, 0]])); for (const t of g.T) if (byKg.has(t.k)) { const m = byKg.get(t.k); m[0] += t.p0 * 10; m[1] += t.p1 * 10; }
    const totK = [...byKg.values()].reduce((a, m) => a + m[0], 0), wonSg = v => { const a = Math.abs(v); return a >= 1e8 ? (Math.round(a / 1e6) / 100).toFixed(2) + '억' : a >= 1e4 ? NFm.format(Math.round(a / 1e4)) + '만' : NFm.format(Math.round(a)); };
    //   주문 1127-1244(사장님 2026-11-27(서울) 12:44 「배치를 수익률순으로 하고 수익은 빨강 화살펴 내림은 파랑으로 해」) — 차례 = 수익률 높은 차례(같으면 꾀 차례 · 산 적 없는 꾀는 맨 끝) · 오름 ▲ 과 프로 = 빨강 rgb(211, 47, 47) · 내림 ▼ 과 프로 = 파랑 rgb(21, 101, 192) · 그대로는 둘 다 아님
    const rOf = ([c, v]) => (c > 0 ? v / c - 1 : null);
    const k36W = [...byKg.entries()].sort((a, b) => (rOf(a[1]) == null) - (rOf(b[1]) == null) || (rOf(b[1]) ?? 0) - (rOf(a[1]) ?? 0) || K36g.indexOf(a[0]) - K36g.indexOf(b[0])).map(([k, [c, v]]) => { const pm = c > 0 ? Math.round((v / c - 1) * 1000) : null;
      return [k, '산 몫 ' + (totK > 0 ? Math.round(c / totK * 100) : 0) + '프로', '산 돈 ' + wonSg(c) + '원', pm == null ? 'none' : pm > 0 ? 'up' : pm < 0 ? 'dn' : 'eq', pm == null ? '' : '100원이', pm == null ? '산 적 없음' : ((1000 + pm) / 10).toFixed(1) + '원']; }); // 「100원이 108.2원」(쉬운 말 주문 1129-1340)
    const RED = 'rgb(211, 47, 47)', BLUE = 'rgb(21, 101, 192)', colOk = g.v0.kcol.every(x => x != null && (x[0] === 'up' ? x[1] === RED && x[2] === RED : x[0] === 'dn' ? x[1] === BLUE && x[2] === BLUE : x[1] !== RED && x[1] !== BLUE));
    // 업종별 이름표(주문 1127-1554 · 사장님 15:54 「어 붙여」) — 칸 = 들고 있는 값 큰 업종 넷 + 그 밖 업종 + 판 돈(화면 glanceOf 와 같은 셈을 따로) · 「지금 값 비중 ○프로」 · 「지금 값 ○원」(판 돈 칸은 「판 돈 ○원」) · 머리말 셋
    const indI = c => (typeof g.v1.coI?.[c] === 'string' && g.v1.coI[c].trim()) || '그 밖 업종', HI = g.T.filter(t => t.how === 'h'), SI = g.T.filter(t => t.how !== 'h');
    const pickI = new Map(); for (const t of g.T) { const i = indI(t.code); pickI.set(i, (pickI.get(i) ?? 0) + 1); }
    const heldI = new Map(); for (const t of HI) { const i = indI(t.code); heldI.set(i, (heldI.get(i) ?? 0) + t.p1 * 10); }
    const top8 = [...pickI.keys()].filter(i => i !== '그 밖 업종').sort((a, b) => (heldI.get(b) ?? 0) - (heldI.get(a) ?? 0) || pickI.get(b) - pickI.get(a) || a.localeCompare(b)).slice(0, 8);
    const byI = new Map(); for (const t of HI) { const i0 = indI(t.code), k = top8.includes(i0) ? i0 : '그 밖 업종'; byI.set(k, (byI.get(k) ?? 0) + t.p1 * 10); }
    const partsI = [...top8.filter(i => byI.has(i)).map(i => ({name: i, v: byI.get(i)})), ...(byI.has('그 밖 업종') ? [{name: '그 밖 업종', v: byI.get('그 밖 업종')}] : [])], cashI = SI.reduce((a, t) => a + t.p1 * 10, 0);
    const iTopI = partsI.filter(x => x.name !== '그 밖 업종').sort((a, b) => b.v - a.v), iEtcI = partsI.filter(x => x.name === '그 밖 업종').reduce((a, x) => a + x.v, 0) + iTopI.slice(4).reduce((a, x) => a + x.v, 0);
    const iP = [...iTopI.slice(0, 4), ...(iEtcI > 0 ? [{name: '그 밖 업종', v: iEtcI}] : []), ...(cashI > 0 ? [{name: '판 돈', v: cashI, cash: true}] : [])], totI = iP.reduce((a, x) => a + x.v, 0);
    const iW = iP.map(x => [x.name, '지금 값 몫 ' + (totI > 0 ? Math.round(x.v / totI * 100) : 0) + '프로', (x.cash ? '판 돈 ' : '지금 값 ') + wonSg(x.v) + '원']);
    const iCap = ['들고 있는 회사를 하는 일로 나눴어요. 큰 넷과 「그 밖 업종」, 그리고 판 돈이에요.', '지금 값 몫은 모두 합친 값에서 그 칸이 차지하는 몫이에요.', '모두 합친 값은 들고 있는 것과 판 돈을 더한 값이에요.'].join(' '); // 쉬운 말(주문 1129-1340)
    const kCap = ['서른여섯 꾀 모두예요. 돈이 많이 늘어난 꾀가 위예요.', '산 몫은 모든 산 돈 가운데 그 꾀가 쓴 몫이에요.', '「100원이」는 그 꾀가 쓴 100원이 지금 얼마인지예요. 판 것은 판 돈으로 셌어요.', '꾀 줄을 누르면 그 꾀가 사고판 회사가 나와요.'].join(' '); // 넷째 줄 = 꾀 줄 누르기(주문 1127-2155)
    check(g.v0.view === 'k' && g.v0.leg === 36 && g.v0.arcs === 36 && JSON.stringify(g.v0.k36) === JSON.stringify(k36W) && g.v0.cap === kCap && g.v0.kfs.length >= 36 * 4 && g.v0.kfs.every(f => f >= 16.9) && g.v0.kcol.length === 36 && colOk
      && g.v1.view === 'i' && g.v1.on.length === 1 && g.v1.on[0] === 'i' && g.v1.leg >= 1 && g.v1.leg <= 10 && g.v1.arcs === g.v1.leg && g.v1.sum >= 96 && g.v1.sum <= 104 && JSON.stringify(g.v1.rows) === JSON.stringify(iW) && g.v1.cap === iCap && g.segH.length === 2 && g.segH.every(x => x >= 47.5) && g.ins.length > 0 && g.insH >= 47.5,
      W + width + ' 나) 나눔 고르기 둘(꾀별 → 업종별 · 업종별 이름표 「지금 값 비중」 · 「지금 값」 · 「판 돈」 · 머리말 = 자료에서 따로 셈 · 주문 1127-1554) · 꾀별 = 서른여섯 꾀 모두(조각 36 · 이름표 36 · 산 비중 · 산 돈 · 수익률 = 자료에서 따로 셈 · 주문 1127-1137 · 수익률 높은 차례 · 오름 빨강 · 내림 파랑 · 주문 1127-1244) · 업종별 조각 = 이름표 · 몫 합 100 안팎 · 단추 48 넘게 · 한 줄 알림', JSON.stringify({v0: {...g.v0, k36: g.v0.k36.slice(0, 3), kfs: Math.min(...g.v0.kfs), kh: [Math.min(...g.v0.kh), Math.max(...g.v0.kh)], kcol: g.v0.kcol.filter(x => !x || (x[0] === 'up' ? x[1] !== RED || x[2] !== RED : x[0] === 'dn' ? x[1] !== BLUE || x[2] !== BLUE : x[1] === RED || x[1] === BLUE)).slice(0, 2)}, k36W: k36W.slice(0, 3), bad: g.v0.k36.map((r, i) => (JSON.stringify(r) === JSON.stringify(k36W[i]) ? null : [i, r, k36W[i]])).filter(Boolean).slice(0, 2), v1: g.v1, segH: g.segH, ins: g.ins, insH: g.insH}).slice(0, 1500));
    // 자) 꾀마다 수익률 추이(주문 1127-1412 · 사장님 2026-11-27(서울) 14:12 「꾀별로 꺾은선 그래프를 만들어 자료를 수집한 날부터 지금까지 수익률 변화를 꺾은선 그래프로 36개 전부 다해」)
    //   그림 36 = 이름표 차례 그대로 · 이름 · 끝 수익률(모양 · 프로) = 이름표 줄과 같음(장부 날마다 셈 ↔ 산 셈 · 판 셈 · 서로 다른 길로 같은 값) · 점 수 = 그 꾀가 산 셈이 있는 날 수
    //   자료 sell.tk 를 꾀마다 모두 더하면 sell.tt(날마다 산 돈 · 값)와 같음 · 눈금 = 가장 크게 움직인 꾀에 맞춘 같은 눈금 · 글 셋 · 오름 빨강 · 내림 파랑 꺾은선 · 글 17 넘게 · 최근 수익률 추이 바로 아래
    {
      const KG = g.kgl, K = KG?.tk, TD = g.TTd ?? [], N = TD.length, nmK = new Map(g.v0.kname), j36 = new Map((K?.k ?? []).map((k, j) => [k, j]));
      const sumOk = !!K && K.k?.length === 36 && TD.every(([d, c, v], i) => K.c.reduce((a, x) => a + (x?.[i] ?? 0), 0) === c && K.v.reduce((a, x) => a + (x?.[i] ?? 0), 0) === v) && K.c.every(x => x.length === N) && K.v.every(x => x.length === N);
      const rr = k => { const j = j36.get(k); return j == null ? [] : TD.map((_, i) => { const c = K.c[j][i], v = K.v[j][i]; return Number.isFinite(c) && c > 0 && Number.isFinite(v) ? v / c - 1 : null; }); };
      const top = K ? Math.max(0, ...K36g.flatMap(k => rr(k).filter(x => x != null).map(x => Math.abs(x)))) : 0, mxW = [0.01, 0.02, 0.03, 0.05, 0.1, 0.15, 0.2, 0.3, 0.5, 1, 2, 5, 10].find(x => x >= top) ?? Math.ceil(top);
      const pS = v => { const a = Math.round(v * 1000) / 10; return (a % 1 === 0 ? a.toFixed(0) : a.toFixed(1)) + '프로'; };
      const leadW = N ? ['꾀마다 처음 산 날부터 그렸어요. 돈이 많이 늘어난 꾀가 위예요.','그림 서른여섯 개 모두 눈금이 같아요. 맨 위가 +' + pS(mxW) + ', 점선이 0, 맨 아래가 -' + pS(mxW) + '예요.', '가로는 ' + md(TD[0][0]) + '부터 ' + md(TD[N - 1][0]) + '까지 장날 ' + NFm.format(N) + '일이에요.', '오른 꾀는 빨강, 내린 꾀는 파랑이에요. 모두 그날 마지막 값으로 센 가짜 돈이에요.'] : [];
      const cardW = k36W.map(([k, , , st, , rt]) => { const n = rr(k).filter(x => x != null).length; return [k, st, nmK.get(k) ?? '', rt, n, n]; });
      const colK = (KG?.cards ?? []).every((c, i) => (c[1] === 'up' ? KG.col[i] === 'rgb(211, 47, 47)' : c[1] === 'dn' ? KG.col[i] === 'rgb(21, 101, 192)' : KG.col[i] == null || (KG.col[i] !== 'rgb(211, 47, 47)' && KG.col[i] !== 'rgb(21, 101, 192)')));
      check(!!KG && KG.n === 36 && KG.prev && sumOk && Math.abs(KG.mx - mxW) < 1e-12 && JSON.stringify(KG.leads) === JSON.stringify(leadW) && JSON.stringify(KG.cards) === JSON.stringify(cardW) && colK && KG.fs.length > 36 && KG.fs.every(f => f >= 16.9),
        W + width + ' 자) 꾀마다 수익률 추이 — 꺾은선 36(이름표 차례 · 끝 수익률 = 이름표 줄 · 점 수 = 산 셈 있는 날) · 자료 꾀마다 더하면 날마다 모두와 같음 · 같은 눈금 · 오름 빨강 · 내림 파랑 · 글 17 넘게(주문 1127-1412)',
        JSON.stringify({has: !!KG, n: KG?.n, prev: KG?.prev, sumOk, mx: KG?.mx, mxW, leads: KG?.leads, leadW, bad: (KG?.cards ?? []).map((c, i) => (JSON.stringify(c) === JSON.stringify(cardW[i]) ? null : [i, c, cardW[i]])).filter(Boolean).slice(0, 2), colK, fsMin: KG ? Math.min(...KG.fs) : null}).slice(0, 1500));
    }
    const pp = r => { const v = Math.round(r * 1000) / 10; return (v > 0 ? '+' : v < 0 ? '-' : '') + Math.abs(v).toFixed(1) + '프로'; }, nM = Math.min(g.TT, 22), spWant = ['1개월', '3개월', '6개월', '1년'].map((t, j) => t + (j === 0 || g.TT - 1 > [21, 63, 126][j - 1] ? '' : '-')).join(' ');
    check(g.TT >= 2 && g.sh.length === 4 && g.sh.every(x => x >= 47.5) && g.spT === spWant && g.spOn.length === 1 && g.spOn[0] === '1개월' && +g.pathN === nM && g.dots === nM && g.last === pp(g.lastR) && Math.abs(g.lastR - (g.val / g.cost - 1)) < 1e-9 && g.ys === 3 && g.xs === 3,
      W + width + ' 다) 최근 수익률 추이 — 본보기 기간 넷(쌓인 날보다 긴 것은 못 누름) · 1개월 = 장날 ' + nM + '일 · 점 ' + nM + '개 · 끝 값 말풍선 = 총 평가 금액 셈 · 눈금 셋 · 날짜 셋 · 단추 48 넘게', JSON.stringify({TT: g.TT, sh: g.sh, spT: g.spT, spOn: g.spOn, pathN: g.pathN, dots: g.dots, last: g.last, lastR: g.lastR, ys: g.ys, xs: g.xs}));
    { // 차) 점 누르기(주문 1127-1705 · 사장님 2026-11-27(서울) 17:05 「어」 — 「꺾은선의 점을 누르면 그날 숫자가 뜨게」) — 1개월 · 처음 = 마지막 장날 · 앞 장날 단추 · 그림 맨 왼쪽 = 첫 장날 · 그날 수익률(모양 · 프로) · 늘고 준 돈 · 단추 48 넘게 · 글 17 넘게
      //   아래 칸 말은 날마다 카드와 같게(주문 1203-1942) — 머리 「산 돈 모두보다」 · 들고 있는 것의 값(그날 값 모두 − 판 돈 모두) · 산 돈 모두 · 판 돈 모두 = 자료에서 따로 셈 · 「그날 값」 0
      const wk2 = d => '일월화수목금토'[new Date(Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10))).getUTCDay()], LM = (g.TTd ?? []).slice(-22), SOLD2 = (g.T ?? []).filter(t => t.how !== 'h');
      const pkW = j => { const [d, c, v] = LM[j], dd = v - c, sW = SOLD2.filter(t => t.d1 <= d).reduce((a, t) => a + t.p1 * 10, 0);
        return [d, md(d) + '(' + wk2(d) + ')', '산 돈 모두보다', Math.round(dd) > 0 ? 'up' : Math.round(dd) < 0 ? 'dn' : 'eq', Math.abs(Math.round((v / c - 1) * 1000) / 10).toFixed(1) + '프로', movedM(dd),
          [['hv', '들고 있는 것의 값 ' + wonM(v - sW)], ['cb', '산 돈 모두 ' + wonM(c)], ['cs', '판 돈 모두 ' + wonM(sW)]], j === 0, j === LM.length - 1]; };
      const pkWant = LM.length >= 2 ? [pkW(LM.length - 1), pkW(LM.length - 2), pkW(0)] : null;
      check(!!pkWant && JSON.stringify(g.pk) === JSON.stringify(pkWant) && g.pkH.length === 2 && g.pkH.every(x => x >= 47.5) && g.pkFs.length > 0 && g.pkFs.every(f => f >= 16.9),
        W + width + ' 차) 꺾은선 점 누르기 — 처음 마지막 장날 · 앞 장날 · 그림 맨 왼쪽 = 첫 장날 · 그날 수익률 · 늘고 준 돈 · 아래 칸 「산 돈 모두보다」 · 들고 있는 것의 값 · 산 돈 모두 · 판 돈 모두(주문 1203-1942) = 자료에서 따로 셈 · 단추 48 · 글 17(주문 1127-1705)', JSON.stringify({pk: g.pk, pkWant, pkH: g.pkH, fsMin: g.pkFs.length ? Math.min(...g.pkFs) : null}).slice(0, 1500));
    }
    check(!g.segIn && g.segBefore && g.rec0 === '#/l/a' && g.tab4 === '#/l/q', W + width + ' 바) 본보기 짜임 — 나눔 고르기는 자산 칸 바로 위(칸 밖) · 기록 갈래 첫 「한눈에」 켜짐 · 아래 탭 「기록」 = #/l/q(주문 1206-2154 물음 넷)', JSON.stringify({segIn: g.segIn, segBefore: g.segBefore, rec0: g.rec0, tab4: g.tab4}));
    check(g.rows === g.nk && g.r0k === g.k0 && (!g.best0 || g.r0.startsWith('가장 많이 고른 분야는 ' + g.best0[0] + ieyo(g.best0[0]) + ' · ') && g.r0.endsWith(' 가운데 ' + NFm.format(g.best0[1]) + '번')),
      W + width + ' 라) 꾀마다 많이 고른 업종 — 꾀 줄 = 산 꾀 수 · 첫 꾀 가장 많이 고른 업종 = 자료에서 셈', JSON.stringify({rows: g.rows, nk: g.nk, r0: g.r0, best0: g.best0}));
    check(!/%|매수|매도|추천/.test(g.text) && g.red === 0 && g.fs.length > 0 && g.fs.every(f => f >= 16.9) && g.over <= 0 && !errs.length,
      W + width + ' 마) 「%」 · 매수 · 매도 · 추천 0 · 빨강 0(꾀별 수익률 오름 빨강은 사장님 말씀 · 주문 1127-1244 · 7단 들머리 오른 수익 칸 · 주문 1127-1457) · 글 17 넘게 · 넘침 0 · 오류 0', JSON.stringify({red: g.red, fsMin: Math.min(...g.fs), over: g.over, errs: errs.slice(0, 2)}));
    await ctx.close();
  }
}
{ // ㊷ 주문 1126-1249(사장님 2026-11-26(서울) 12:49 직원 바람 「첫 화면에 오늘의 꾀가 무엇인지 오늘의 주된 컨텐츠를 이미지화 시켜서 만들고 밑에 지금의 aaa처럼 여러 꾀의 내용이 정리」 · 「1시간 이내에 작업 해」) — 첫 화면 맨 위 「오늘의 꾀」 한 장
  //   main 첫째 = section.sj-hero · 넘기는 장 셋(오늘의 꾀 · 오늘 시장 · 오늘의 한 줄 — 오늘 시장을 아직 못 센 때는 둘) · 첫 장 제목 = 지금 시장 칸의 「지금 볼 꾀」(.sj-now 의 data-k 와 같은 꾀) · 「이 꾀 보기」 = #/k/{꾀} · 48 넘게
  //   옆으로 넘기면 점이 따라감 · 글 17 넘게 · 빨강 0 · 「%」 · 매수 · 매도 · 추천 0 · 가로 넘침 0 · 화면 오류 0 · 그 아래 격언 족자 · 표지 그대로 · 320 · 390
  const W = '㊷ ', KR = /^g(0[1-9]|[12]\d|3[0-6])$/, LK = ['fall', 'shake', 'rise', 'narrow', 'calm'];
  //   오늘 시장을 아직 못 센 때(장중 자료가 모자라 sun = null)에도 한 장은 늘 — 가장 최근에 적은 꾀(sunLog 마지막 줄) · 그것도 없으면 「서른여섯 꾀」 · 장은 둘(오늘의 꾀 · 오늘의 한 줄 = 격언 열 가지의 손자 말)
  const T42 = await J('/su/data/su21.json').catch(() => null), sun42 = T42?.sun, okS42 = !!sun42 && sun42.rule === 'sun-v1' && LK.includes(sun42.land) && Number.isInteger(sun42.m?.n) && sun42.m.n > 0 && Number.isInteger(sun42.m?.up) && sun42.m.up >= 0 && sun42.m.up <= sun42.m.n;
  const pk42 = okS42 ? ((sun42.win3?.ks ?? []).filter(k => KR.test(k))[0] ?? (sun42.rank ?? []).map(q => q?.k).filter(k => KR.test(k ?? ''))[0] ?? null) : null;
  const log42 = pk42 ? null : (Array.isArray(T42?.sunLog?.rows) ? T42.sunLog.rows : []).filter(q => typeof q?.day === 'string' && LK.includes(q.land) && KR.test(q.k ?? '')).at(-1) ?? null;
  const from42 = pk42 ? 'now' : log42 ? 'log' : 'none', k42 = pk42 ?? log42?.k ?? null, keys42 = from42 === 'now' ? 'kkoe land word' : 'kkoe word';
  for (const width of [390, 320]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx);
    const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    p.on('console', m => { if (m.type() === 'error' && !BG.hold(m)) errs.push(m.text().slice(0, 200)); });
    await open(p, '#/');
    await p.waitForSelector('#su main > section.sj-jkk', {timeout: 20000}).catch(() => {}); // 잡스 판(주문 1128-0755) — 넘기는 장 셋(옛 한 장)은 「오늘의 꾀」 · 「오늘의 땅」 두 칸과 「오늘 더 보기」 안 「오늘의 한 줄」로
    await p.waitForFunction(() => { const s = document.querySelector('#su main > section.sj-jkk > .sj-jco'); return !s || !s.hasAttribute('data-wait'); }, null, {timeout: 15000}).catch(() => {}); // 주문 1130-1243 — 그림 카드 안 꾀가 고른 회사(꾀 칸 자료를 받은 뒤 채움)
    const g = await p.evaluate(() => {
      const txt = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), m = document.querySelector('#su main.sj-page[data-page="sonja"]'), hs = m?.querySelector(':scope > section.sj-jkk');
      const go = hs?.querySelector('a.sj-jbtn'), gr = go?.getBoundingClientRect();
      const fs = [...(hs?.querySelectorAll('.sj-jk, .sj-jkt, .sj-jkm, .sj-jks, .sj-jkyd, .sj-jkd1, .sj-jk3 *, .sj-jco *, .sj-jkno, a.sj-jbtn') ?? [])].filter(e => !e.closest('svg') && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())).map(e => parseFloat(getComputedStyle(e).fontSize)), ic = hs?.querySelector(':scope > .sj-jkrow > svg.sj-jkic');
      const isRed = e => { const q = /rgba?\((\d+), (\d+), (\d+)/.exec(getComputedStyle(e).color); return !!q && +q[1] > 170 && +q[2] < 90 && +q[3] < 90; };
      return {prev: !!hs?.previousElementSibling?.matches('section.sj-jh'), next: !!hs?.nextElementSibling?.matches('section.sj-jst'), from: hs?.dataset.from ?? null, /* 주문 1130-1243 — 그림 카드 = 「오늘」 바로 아래 맨 위 · 사기 전에 멈춤 바로 위(옛 1129-1955 격언 바로 아래) */ icon: ic ? {role: ic.getAttribute('role'), label: ic.getAttribute('aria-label') ?? '', k: ic.dataset.k ?? null, w: Math.round(ic.getBoundingClientRect().width)} : null, pic: !!hs?.classList.contains('sj-jpic'), k: hs?.dataset.k ?? null, nowK: document.querySelector('#su .sj-now')?.dataset.k ?? null,
        kick: txt(hs?.querySelector('.sj-jk')), title: txt(hs?.querySelector('.sj-jkt')), why: txt(hs?.querySelector('.sj-jks')), rec: txt(hs?.querySelector('.sj-jkr')),
        go: go?.getAttribute('href') ?? null, goH: gr ? Math.round(gr.height) : 0, goW: gr ? Math.round(gr.width) : 0, goTxt: txt(go),
        text: txt(hs), red: [...(hs?.querySelectorAll('*') ?? [])].filter(isRed).length, fs, over: document.documentElement.scrollWidth - innerWidth};
    });
    const NAME = await p.evaluate(async () => (await import('/su/su-sonja-36.js')).NAME).catch(() => ({}));
    const dLog = log42 ? (+log42.day.slice(5, 7)) + '월 ' + (+log42.day.slice(8, 10)) + '일' : '';
    const goOk = from42 === 'none' ? g.go === '#/k' : g.go === '#/k/' + k42 && g.goH >= 47.5 && g.goW >= 47.5 && g.goTxt === '이 꾀 보기';
    const whyOk = from42 === 'log' ? g.why.includes('오늘 시장은 아직 세는 중이에요') && g.why.includes(dLog + '에 고른 꾀') : from42 === 'none' ? g.why.includes('다 세면 예전에 그런 시장에서') : !g.why.includes('세는 중');
    check(g.prev && g.next && g.pic && g.from === from42 && (from42 === 'none' ? g.k == null && g.title === '서른여섯 꾀' : g.k === k42 && g.title === NAME[k42] && g.kick === '오늘의 꾀 · ' + (+k42.slice(1)) + '번째 꾀' && !!g.icon && g.icon.role === 'img' && g.icon.k === k42 && g.icon.label.length > 0 && g.icon.w >= 60) && (from42 !== 'now' || g.nowK == null || g.nowK === g.k) && goOk && whyOk,
      W + width + ' 가) 첫 화면 그림 카드 「오늘의 꾀」(주문 1130-1243 사장님 13:23 「어 맞아」 — 「오늘」 바로 아래 맨 위 · 사기 전에 멈춤 바로 위 · 작은 꾀 그림(role=img · 그 꾀) · 옛 1129-1955 격언 아래 · 1128-0755 잡스 판) — 지금 볼 꾀 이름 · 아직 못 센 때 = 가장 최근에 적은 꾀(그 날짜를 밝힘) · 「이 꾀 보기」 = 그 꾀 쪽 · 48 넘게', JSON.stringify({want: from42, from: g.from, prev: g.prev, next: g.next, k: g.k, k42, nowK: g.nowK, kick: g.kick, title: g.title, why: g.why.slice(0, 80), go: g.go, goH: g.goH, goTxt: g.goTxt}));
    check(g.fs.length > 0 && g.fs.every(f => f >= 16.9) && g.red === 0 && !/%|매수|매도|추천/.test(g.text) && g.over <= 0 && !errs.length,
      W + width + ' 나) 글 17 넘게 · 빨강 0(첫 화면은 손실 먼저 — 오른 값도 먹색) · 「%」 · 매수 · 매도 · 추천 0 · 넘침 0 · 오류 0', JSON.stringify({fsMin: Math.min(...g.fs), red: g.red, over: g.over, rec: g.rec, errs: errs.slice(0, 2)}));
    await ctx.close();
  }
}
{ // ㊸ 주문 1126-1544(사장님 2026-11-26(서울) 15:44 직원 본보기 그림 다시 보내심 — 「오늘도 성장하는 투자자예요!」 → 오늘의 핵심 키워드 → 오늘의 추천 종목 → 오늘의 투자 체크리스트) — 그림 차례 그대로 · 사이트 규칙으로만 바꿈
  //   인사 두 줄 글 그대로(「수익」 → 「실력」) · 오늘의 기업 = 오늘의 꾀(한 장의 data-k)가 고른 회사 가운데 첫째 · 이름 · 마지막 값 · 그 앞날보다 오르내린 몫(▲ ▼ · 프로) · 「›」 = 그 회사 쪽 · 48 넘게 · 사라고 권하지 않는다는 말
  //   자료가 없으면 까닭 한 줄(억지로 채우지 않음) · 투자 점검 셋 글 그대로(체크리스트 → 점검 · 매수 → 사지) · 누르면 표시 · 다시 열어도 그날은 남음 · 다시 누르면 지움 · 줄 48 넘게 · 글 17 넘게 · 빨강 0 · 「%」 · 매수 · 매도 · 추천 0 · 넘침 0 · 오류 0 · 320 · 390
  const W = '㊸ ', KR = /^g(0[1-9]|[12]\d|3[0-6])$/;
  const T43 = await J('/su/data/su21.json').catch(() => null), G43 = await J('/su/data/su21-s36.json').catch(() => null);
  const ok43 = !!G43 && G43.schema === 'su21-s36-1' && Array.isArray(G43.kinds) && G43.kinds.length === 36 && !!G43.lists && typeof G43.lists === 'object' && G43.asOf?.board === T43?.asOf?.board && G43.kinds.every(k => (G43.lists[k] ?? []).length === T43?.s36n?.[k]);
  const TODO = ['시장 흐름 보기', '내가 산 회사 살펴보기', '무리하게 사지 않기']; // 주문 1129-1340 — 초등학생 말
  for (const width of [390, 320]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx);
    const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    p.on('console', m => { if (m.type() === 'error' && !BG.hold(m)) errs.push(m.text().slice(0, 200)); });
    await open(p, '#/');
    const openMore = () => p.evaluate(() => { const d = document.querySelector('#su main > details.sj-jmore'); if (d) d.open = true; }).catch(() => {}); // 잡스 판(주문 1128-0755) — 인사 · 오늘의 기업 · 투자 점검은 「오늘 더 보기」 안(지우지 않고 한 번 더 누르면)
    await p.waitForFunction(() => { const s = document.querySelector('#su main > details.sj-jmore > section.sj-coday'); return !!s && !s.hasAttribute('data-wait'); }, null, {timeout: 20000}).catch(() => {});
    const shut43 = await p.evaluate(() => { const d = document.querySelector('#su main > details.sj-jmore'); return !!d && !d.open; }).catch(() => false); // 주문 1129-1955 — 「오늘 더 보기」는 처음엔 닫힘
    await openMore(); await p.waitForTimeout(150);
    const g = await p.evaluate(() => {
      const txt = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), m = document.querySelector('#su main.sj-page[data-page="sonja"]'), D = m?.querySelector(':scope > details.sj-jmore'), K = D ? [...D.children].filter(e => e.tagName !== 'SUMMARY') : [];
      const gr = D?.querySelector(':scope > section.sj-greet'), hs = m?.querySelector(':scope > section.sj-jkk'), cd = D?.querySelector(':scope > section.sj-coday'), td = D?.querySelector(':scope > section.sj-todo');
      const go = cd?.querySelector('a.sj-cdgo'), r = go?.getBoundingClientRect(), bs = [...(td?.querySelectorAll('button.sj-tdb') ?? [])];
      const fs = [...(m?.querySelectorAll('.sj-greet p, .sj-greet span, .sj-cdh, .sj-cdn, .sj-cdname, .sj-cdwon, .sj-cdchg, .sj-cdsub, .sj-cdwhy, .sj-tdh, .sj-tdt, .sj-tdn') ?? [])].map(e => parseFloat(getComputedStyle(e).fontSize));
      const all = [gr, cd, td].filter(Boolean);
      const kc = K.map(e => [...e.classList].find(x => /^sj-(jl|j3|greet|coday|todo|jword|jnot)$/.test(x)) ?? e.tagName.toLowerCase() + '.' + e.className), kw = ['sj-jl', 'sj-j3', 'sj-greet', 'sj-coday', 'sj-todo', ...(kc.includes('sj-jword') ? ['sj-jword'] : []), 'sj-jnot']; // 주문 1129-1955 — 오늘의 땅 · 덜 잃은 꾀 셋 · 인사 · 오늘의 기업 · 오늘 할 일 · 오늘의 한 줄(없을 수 있음) · 우리가 하지 않는 일
      return {at: (JSON.stringify(kc) === JSON.stringify(kw) ? '111' : kc.join(' ')) + (D?.previousElementSibling?.matches('p.sj-jend') ? '1' : '0'), kc, s2: txt(D?.querySelector(':scope > summary .sj-s2')), mktIn: !!D?.querySelector('.sj-mkt'), endIn: !!D?.querySelector('.sj-jend'), k: hs?.dataset.k ?? null, cdk: cd?.dataset.k ?? null,
        g1: [...(gr?.querySelectorAll('.sj-grh > span') ?? [])].map(txt), g2: txt(gr?.querySelector('.sj-grs')),
        h2: txt(cd?.querySelector('.sj-cdh')), wait: cd?.hasAttribute('data-wait') ?? null, code: cd?.dataset.code ?? null, name: txt(cd?.querySelector('.sj-cdname')), won: txt(cd?.querySelector('.sj-cdwon')), chg: txt(cd?.querySelector('.sj-cdchg')),
        chgM: cd?.querySelector('.sj-cdchg')?.dataset.m ?? null, logo: txt(cd?.querySelector('.sj-cdlogo')), sub: txt(cd?.querySelector('.sj-cdsub')), why: txt(cd?.querySelector('.sj-cdwhy')), note: txt(cd?.querySelector('.sj-cdn')),
        go: go?.getAttribute('href') ?? null, goH: r ? Math.round(r.height) : 0, goW: r ? Math.round(r.width) : 0, goL: go?.getAttribute('aria-label') ?? '',
        th: txt(td?.querySelector('.sj-tdh')), items: bs.map(b => txt(b.querySelector('.sj-tdt'))), pressed: bs.map(b => b.getAttribute('aria-pressed')).join(','), bh: bs.map(b => Math.round(b.getBoundingClientRect().height)),
        text: all.map(txt).join(' '), fs, red: all.flatMap(e => [...e.querySelectorAll('*')]).filter(e => { const q = /rgba?\((\d+), (\d+), (\d+)/.exec(getComputedStyle(e).color); return q && +q[1] > 170 && +q[2] < 90 && +q[3] < 90; }).length, over: document.documentElement.scrollWidth - innerWidth};
    });
    const L = ok43 && KR.test(g.k ?? '') ? G43.lists[g.k] : null, c0 = Array.isArray(L) ? L.find(c => /^\d{6}$/.test(String(c?.code ?? '')) && typeof c?.name === 'string' && c.name.trim()) ?? null : null;
    const ln = c0 ? G43.line?.[c0.code] : null, cs = Array.isArray(ln?.c) ? ln.c.filter(v => Number.isFinite(v) && v > 0) : [], close = Number.isFinite(ln?.close) && ln.close > 0 ? ln.close : cs.at(-1) ?? null, prev = cs.length >= 2 ? cs.at(-2) : null;
    const NP43 = G43?.now, np43 = c0 && NP43 && NP43.p && typeof NP43.p === 'object' ? NP43.p[c0.code] : null; // 그때 값(주문 1130-1450 — 그림 카드와 같은 회사 · 같은 값)
    const at43 = Number.isFinite(np43) && np43 > 0 && close && /^\d{4}-\d{2}-\d{2}$/.test(NP43.day ?? '') && /^\d{2}:\d{2}$/.test(NP43.hm ?? '') && typeof ln?.date === 'string' && NP43.day > ln.date ? NP43 : null;
    const cur43 = at43 ? np43 : close, base43 = at43 ? close : prev, hm43 = hm => { const H = +hm.slice(0, 2), M = +hm.slice(3, 5); return (H < 12 ? '오전 ' : '오후 ') + (H % 12 === 0 ? 12 : H % 12) + '시' + (M ? ' ' + M + '분' : ''); };
    const v = cur43 && base43 ? cur43 / base43 - 1 : null, wantWon = cur43 ? Math.round(cur43).toLocaleString('ko-KR') + '원' : null, wantChg = v == null ? '' : (v > 0 ? '▲ ' : v < 0 ? '▼ ' : '― ') + Math.abs(Math.round(v * 1000) / 10).toFixed(1) + '프로';
    const NAME = await p.evaluate(async () => (await import('/su/su-sonja-36.js')).NAME).catch(() => ({}));
    const wantNote = !KR.test(g.k ?? '') ? '오늘의 꾀가 정해지면 그 꾀가 고른 회사를 여기에 보여 드려요.' : !ok43 ? '꾀가 고른 회사 자료가 아직 없어요. 억지로 채우지 않았어요.' : '오늘 이 꾀가 고른 회사가 없어요. 억지로 채우지 않았어요.';
    const cdOk = g.wait === false && g.h2 === '오늘의 기업' && g.cdk === g.k && (c0 && close
      ? g.code === c0.code && g.name === c0.name.trim() && g.logo === c0.name.trim().slice(0, 1) && g.won === wantWon && g.chg === wantChg && (v == null || g.chgM === (v > 0 ? 'up' : v < 0 ? 'dn' : 'eq'))
        && g.go === '#/c/' + c0.code && g.goH >= 47.5 && g.goW >= 47.5 && g.goL === c0.name.trim() + ' 자세히 보기' && (at43 ? g.sub.includes(hm43(at43.hm) + ' 값') : /마지막 값/.test(g.sub)) && g.why === '「' + NAME[g.k] + '」 꾀가 고른 회사 가운데 첫째예요. 사고팔기를 권하지 않아요.'
      : g.code == null && g.go == null && g.note === wantNote);
    check(g.at === '1111' && shut43 && g.s2 === '시장 모습 · 덜 잃은 꾀 · 기업 · 할 일' && !g.mktIn && !g.endIn && JSON.stringify(g.g1) === JSON.stringify(['오늘도', '주식을 배우며 자라요!']) && g.g2 === '꾸준히 공부하면 실력이 늘어요.' && cdOk,
      W + width + ' 가) 「오늘 더 보기」 안(주문 1129-1955 — 「오늘은 여기까지」 다음 · 처음엔 닫힘 · 차례 오늘의 땅(지금 시장 한 줄 없이) → 덜 잃은 꾀 셋 → 인사 → 오늘의 기업 → 오늘 할 일 → 오늘의 한 줄 → 우리가 하지 않는 일(「오늘은 여기까지」 없이) · 이름 줄 「시장 모습 · 덜 잃은 꾀 · 기업 · 할 일」(주문 1130-1450 한 줄)) — 인사 두 줄 → 오늘의 기업(오늘의 꾀가 고른 첫 회사 · 이름 · 마지막 값 · 오르내린 몫 · 「›」 = 그 회사 쪽 · 48 넘게 · 권하지 않는다는 말 · 자료가 없으면 까닭 한 줄)',
      JSON.stringify({at: g.at, shut: shut43, s2: g.s2, mktIn: g.mktIn, endIn: g.endIn, g1: g.g1, g2: g.g2, k: g.k, cdk: g.cdk, wait: g.wait, want: c0 ? [c0.code, c0.name, wantWon, wantChg] : wantNote, got: [g.code, g.name, g.won, g.chg, g.chgM, g.logo, g.go, g.goH, g.goW, g.why.slice(0, 40), g.note]}));
    // 투자 점검 — 누르면 표시 · 다시 열어도 그날은 남음 · 다시 누르면 지움
    const b0 = '#su main > details.sj-jmore > section.sj-todo li:nth-child(1) > button.sj-tdb';
    const p0 = g.pressed; await p.click(b0).catch(() => {}); await p.waitForTimeout(150);
    const p1 = await p.evaluate(() => [...document.querySelectorAll('#su main > details.sj-jmore > section.sj-todo button.sj-tdb')].map(b => b.getAttribute('aria-pressed')).join(','));
    await p.reload({waitUntil: 'networkidle'}).catch(() => {}); await p.waitForSelector('#su main > details.sj-jmore > section.sj-todo button.sj-tdb', {timeout: 15000}).catch(() => {}); await openMore(); await p.waitForTimeout(150);
    const p2 = await p.evaluate(() => [...document.querySelectorAll('#su main > details.sj-jmore > section.sj-todo button.sj-tdb')].map(b => b.getAttribute('aria-pressed')).join(','));
    await p.click(b0).catch(() => {}); await p.waitForTimeout(150);
    const p3 = await p.evaluate(() => [...document.querySelectorAll('#su main > details.sj-jmore > section.sj-todo button.sj-tdb')].map(b => b.getAttribute('aria-pressed')).join(','));
    check(g.th === '오늘 할 일' && JSON.stringify(g.items) === JSON.stringify(TODO) && p0 === 'false,false,false' && p1 === 'true,false,false' && p2 === 'true,false,false' && p3 === 'false,false,false' && g.bh.length === 3 && g.bh.every(x => x >= 47.5),
      W + width + ' 나) 오늘의 투자 점검 — 글 셋 그대로(체크리스트 → 점검 · 매수 → 사지) · 누르면 표시 · 다시 열어도 그날은 남음 · 다시 누르면 지움 · 줄 48 넘게', JSON.stringify({th: g.th, items: g.items, p0, p1, p2, p3, bh: g.bh}));
    check(g.fs.length > 0 && g.fs.every(f => f >= 16.9) && g.red === 0 && !/%|매수|매도|추천/.test(g.text) && g.over <= 0 && !errs.length,
      W + width + ' 다) 인사 · 오늘의 기업 · 투자 점검 — 글 17 넘게 · 빨강 0 · 「%」 · 매수 · 매도 · 추천 0 · 넘침 0 · 오류 0', JSON.stringify({fsMin: Math.min(...g.fs), red: g.red, over: g.over, bad: (/%|매수|매도|추천/.exec(g.text) ?? [null])[0], errs: errs.slice(0, 2)}));
    await ctx.close();
  }
}
{ // ㊹ 주문 1127-1457(사장님 2026-11-27(서울) 14:57 「그리고 기록을 누르면 어떤 종목들 매매했고 얼마에 사서 얼마에 매도해서 얼마 수익났는지도 하고 7단 클릭 구조로 만들어」) — 7단 사고판 기록
  //   한눈에 맨 위 = 7단 들머리(판 것 · 들고 있는 것 · 번 · 산 돈 → 판 돈/지금 · 수익률 · 늘고 준 돈 = 이 검사가 정산 자료에서 따로 셈) · #/l/t/s 부터 한 단씩 첫 줄을 눌러 7단까지
  //   단마다 줄 = 따로 묶은 것과 같음(꾀 · 업종 · 종목 · 사고판 건 · 합) · 수익률 높은 차례(6단은 산 날 늦은 차례) · 7단 한 건 = 회사 · 꾀 · 업종 · 산 날 · 산 값 · 산 돈 · 판 날 · 판 값 · 판 돈 · 들고 있은 날 · 수익
  //   일곱 단 길(지금 단 · 앞 단 고리) · 누르는 곳 48 넘게 · 글 17 넘게 · 「%」 · 매수 · 매도 · 추천 0 · 빨강은 오른 수익 칸만 · 넘침 0 · 오류 0 · 390 · 320
  const W = '㊹ ', D44 = await J('/su/data/su21-settle.json').catch(() => null), KR44 = /^g(0[1-9]|[12]\d|3[0-6])$/, q44 = Number.isFinite(D44?.qty) ? D44.qty : 10;
  const T44 = []; (D44?.buys ?? []).forEach((b, i) => { const x = D44?.sell?.s?.[i], k = D44?.kinds?.[b[1]]; if (!Array.isArray(b) || !Array.isArray(x) || !KR44.test(k ?? '') || !(b[3] > 0) || !(x[2] > 0)) return; T44.push({i, k, code: b[2], d0: b[0], p0: b[3], how: x[0], d1: x[1], p1: x[2], days: x[3]}); });
  const ind44 = c => (typeof D44?.co?.[c]?.[1] === 'string' && D44.co[c][1].trim()) || '그 밖 분야', co44 = c => D44?.co?.[c]?.[0] ?? c;
  const sum44 = L => { const c = L.reduce((a, t) => a + t.p0 * q44, 0), v = L.reduce((a, t) => a + t.p1 * q44, 0); return {n: L.length, c, v, d: v - c, r: c > 0 ? v / c - 1 : 0}; };
  const rT44 = r => Math.abs(Math.round(r * 1000) / 10).toFixed(1) + '프로', st44 = d => (Math.round(d) > 0 ? 'up' : Math.round(d) < 0 ? 'dn' : 'eq');
  const mtx44 = (m, held) => NFm.format(m.n) + '번 · 산 돈 ' + wonM(m.c) + ' → ' + (held ? '지금 ' : '판 돈 ') + wonM(m.v), md44 = d => +d.slice(5, 7) + '월 ' + +d.slice(8, 10) + '일';
  const rowW = (href, m, held) => [href, mtx44(m, held), st44(m.d), rT44(m.r), movedM(m.d)];
  const SOLD = T44.filter(t => t.how !== 'h'), HELD = T44.filter(t => t.how === 'h');
  const grp44 = (L, key) => { const m = new Map(); for (const t of L) { const k = key(t); if (!m.has(k)) m.set(k, []); m.get(k).push(t); } return [...m.entries()].map(([k, G]) => [k, sum44(G)]); };
  for (const width of [390, 320]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx);
    const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    p.on('console', m => { if (m.type() === 'error' && !BG.hold(m)) errs.push(m.text().slice(0, 200)); });
    const look = () => p.evaluate(() => { const txt = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), S = document.querySelector('#su section.sj-wk'), main = document.querySelector('#su main');
      const rows = [...(S?.querySelectorAll('ol.sj-wkl a.sj-wkrow') ?? [])].map(a => [a.getAttribute('href'), txt(a.querySelector('.sj-wkm')), a.querySelector('.sj-wkg')?.dataset.st ?? '', txt(a.querySelector('.sj-wkg > b')), txt(a.querySelector('.sj-wkg > .sj-wkgm')), txt(a.querySelector('.sj-wkt > b'))]);
      const path = [...(S?.querySelectorAll('ol.sj-wkp > li') ?? [])].map(li => [li.className, !!li.querySelector('a'), txt(li)]);
      const taps = [...(S?.querySelectorAll('a.sj-wkrow, ol.sj-wkp a, a.sj-wkback') ?? [])].map(a => a.getBoundingClientRect().height);
      const fs = [...(S?.querySelectorAll('*') ?? [])].filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())).map(e => parseFloat(getComputedStyle(e).fontSize));
      const red = [...(main?.querySelectorAll('*') ?? [])].filter(e => { if (e.closest('.sj-wkg[data-st="up"]') || e.closest('.sj-glkr')) return false; const m = /rgba?\((\d+), (\d+), (\d+)/.exec(getComputedStyle(e).color); return m && +m[1] > 170 && +m[2] < 90 && +m[3] < 90; }).length;
      const upC = [...(S?.querySelectorAll('.sj-wkg[data-st="up"] > b') ?? [])].map(e => getComputedStyle(e).color), dnC = [...(S?.querySelectorAll('.sj-wkg[data-st="dn"] > b') ?? [])].map(e => getComputedStyle(e).color);
      return {hash: location.hash, page: main?.dataset.page, lv: S?.dataset.lv ?? null, first: [...(main?.children ?? [])].find(e => !e.matches('section.sj-halt, section.sj-when, section.sj-kid')) === S /* 맨 위 「몇 시 값」 띠 · 어린이 말 사고파는 법(주문 1205-2005 ⑨) 바로 아래(주문 1202-1241) */, h1: txt(S?.querySelector('.sj-wkh1')), rows, path, taps, fs, red, upC, dnC,
        dl: [...(S?.querySelectorAll('dl.sj-wkdl > *') ?? [])].map(txt), big: S?.querySelector('.sj-wkbig .sj-wkg') ? [S.querySelector('.sj-wkbig .sj-wkg').dataset.st, txt(S.querySelector('.sj-wkbig .sj-wkg > b')), txt(S.querySelector('.sj-wkbig .sj-wkgm'))] : null,
        text: txt(main), over: document.documentElement.scrollWidth - innerWidth}; });
    // 1 · 2단 — 한눈에 맨 위 들머리
    await open(p, '#/l/a'); await p.waitForSelector('#su section.sj-wkin', {timeout: 20000}).catch(() => {});
    const g0 = await look(), want0 = [rowW('#/l/t/s', sum44(SOLD), false), rowW('#/l/t/h', sum44(HELD), true)];
    check(g0.first && g0.lv === '1' && JSON.stringify(g0.rows.map(r => r.slice(0, 5))) === JSON.stringify(want0) && g0.rows.map(r => r[5]).join(' ') === '판 것 들고 있는 것' && g0.taps.every(h => h >= 47.5) && !errs.length,
      W + width + ' 가) 기록을 누르면(한눈에 맨 위) 7단 들머리 — 판 것 · 들고 있는 것(번 · 산 돈 → 판 돈 · 지금 · 수익률 · 늘고 준 돈 = 자료에서 따로 셈)', JSON.stringify({first: g0.first, lv: g0.lv, rows: g0.rows, want0, errs: errs.slice(0, 2)}).slice(0, 1500));
    // 3단 → 7단 — 단마다 첫 줄을 누름(판 것 길)
    const seen = [], segs = ['s']; let L = SOLD, ok = true, why = '';
    const levels = [[t => t.k, k => k], [t => ind44(t.code), x => x], [t => t.code, c => c]];
    for (let lv = 3; lv <= 7; lv++) {
      await open(p, '#/l/t/' + segs.map(encodeURIComponent).join('/')); await p.waitForSelector('#su section.sj-wk', {timeout: 20000}).catch(() => {});
      const g = await look(); seen.push({lv: g.lv, h1: g.h1, n: g.rows.length, taps: g.taps.length ? Math.min(...g.taps) : null, fs: g.fs.length ? Math.min(...g.fs) : null, over: g.over, red: g.red});
      const pathOk = g.path.length === 7 && g.path.every((x, i) => (i + 1 < lv ? x[0] === 'sj-wkdone' && x[1] : i + 1 === lv ? x[0] === 'sj-wkon' && !x[1] : x[0] === 'sj-wknext' && !x[1])) && g.path[lv - 1][2].startsWith(lv + '단 ');
      const tapOk = g.taps.every(h => h >= 47.5), fsOk = g.fs.every(f => f >= 16.9), colOk = g.upC.every(c => c === 'rgb(211, 47, 47)') && g.dnC.every(c => c === 'rgb(21, 101, 192)');
      const base = !/%|매수|매도|추천/.test(g.text) && g.red === 0 && g.over <= 0 && g.page === 'walk' && g.lv === String(lv) && pathOk && tapOk && fsOk && colOk;
      if (lv <= 5) { // 꾀 · 업종 · 종목 — 묶음 = 따로 묶은 것 · 수익률 높은 차례
        const [key] = levels[lv - 3], G = grp44(L, key), byK = new Map(G.map(([k, m]) => [k, m]));
        const hrefK = r => { const s = r[0].split('/'); try { return decodeURIComponent(s[s.length - 1]); } catch { return s[s.length - 1]; } };
        const rowsOk = g.rows.length === G.length && g.rows.every(r => { const m = byK.get(hrefK(r)); return !!m && JSON.stringify(r.slice(1, 5)) === JSON.stringify(rowW('', m, false).slice(1)); }) && g.rows.every((r, i) => !i || byK.get(hrefK(g.rows[i - 1])).r >= byK.get(hrefK(r)).r - 1e-12);
        if (!(base && rowsOk)) { ok = false; why = why || JSON.stringify({lv, base, pathOk, tapOk, fsOk, colOk, red: g.red, rows: g.rows.slice(0, 2), G: G.slice(0, 2).map(([k, m]) => rowW(k, m, false))}).slice(0, 900); }
        const pick = g.rows[0] ? hrefK(g.rows[0]) : null; if (pick == null) { ok = false; why = why || 'no rows lv ' + lv; break; }
        segs.push(pick); L = L.filter(t => key(t) === pick);
      } else if (lv === 6) { // 사고판 건 — 산 날 늦은 차례(같으면 산 셈 차례)
        const LL = [...L].sort((a, b) => b.d0.localeCompare(a.d0) || a.i - b.i), want = LL.map(t => ['#/l/t/' + [...segs, String(t.i)].map(encodeURIComponent).join('/'), ...rowW('', sum44([t]), false).slice(1)]);
        const rowsOk = JSON.stringify(g.rows.map(r => r.slice(0, 5))) === JSON.stringify(want);
        if (!(base && rowsOk)) { ok = false; why = why || JSON.stringify({lv, base, pathOk, rows: g.rows.slice(0, 2), want: want.slice(0, 2)}).slice(0, 900); }
        segs.push(String(LL[0]?.i)); L = LL.slice(0, 1);
      } else { // 7단 한 건
        const t = L[0], m = sum44([t]), dlW = ['회사', co44(t.code) + ' · ' + t.code, '꾀 · 분야', null, '산 날 · 산 값', md44(t.d0) + ' · 한 주 ' + wonM(t.p0), '산 돈', wonM(t.p0 * q44) + '(' + q44 + '주)', '판 날 · 판 값', md44(t.d1) + ' · 한 주 ' + wonM(t.p1), '판 돈', wonM(t.p1 * q44) + '(' + q44 + '주)'];
        const dlOk = g.dl.length === 14 && dlW.every((x, i) => x == null || g.dl[i] === x) && g.dl[3].endsWith(' · ' + ind44(t.code)) && g.dl[12] === '들고 있은 날' && g.dl[13].startsWith(t.days + '일 · ') && JSON.stringify(g.big) === JSON.stringify([st44(m.d), rT44(m.r), movedM(m.d)]);
        if (!(base && dlOk)) { ok = false; why = why || JSON.stringify({lv, base, pathOk, dl: g.dl, dlW, big: g.big}).slice(0, 900); }
      }
    }
    check(ok && !errs.length, W + width + ' 나) 3단 꾀 → 4단 업종 → 5단 종목 → 6단 사고판 건 → 7단 한 건 — 단마다 줄 = 따로 묶은 것 · 수익률 높은 차례 · 한 건 = 산 날 · 산 값 · 판 날 · 판 값 · 수익 · 일곱 단 길 · 48 · 17 · 빨강 · 파랑 · 「%」 · 매수 · 매도 0',
      (why || JSON.stringify(seen)).slice(0, 1500) + ' ' + JSON.stringify(errs.slice(0, 2)));
    await ctx.close();
  }
}
{ // ㊺ 주문 1127-1714(사장님 2026-11-27(서울) 17:14 「손자 병법 전체를 … 정리 정돈 … 머스크라면 … 효율적인 구조로 … 에이전트 100개」) — 첫 정리: 긴 줄 접기
  //   일꾼 100명이 모은 첫 정리 = 「위 일곱 펼침 · 나머지 서랍」 한 틀 — 꾀 모음 #/k 36줄 · 회사 모음 #/o · 정산 #/r/t 꾀마다 36줄은 위 일곱만 보이고, 장부 #/l 날짜별 펼친 날은 앞 스무 줄만 보임
  //   줄은 한 목록 그대로(줄 수 = 자료 수 · 지우지 않음) · 단추 글(「8등부터 36등까지 더 보기」 · 「나머지 13곳 더 보기」 · 「8번째부터 36번째까지 더 보기」 · 「나머지 N줄 더 보기」) · 누르면 모두 보임 · 「다시 접기」 · 다시 누르면 접힘
  //   누르는 곳 48 넘게 · 글 17 넘게 · 가로 넘침 0 · 오류 0 · 390 · 320
  const W = '㊺ ', FOLDS = [['#/k', 'section.sj-krank ol.sj-krl', 7, /^8등부터 (\d+)등까지 더 보기$/, 'all'], ['#/o', 'section.sj-pks ol.sj-pkl', 7, /^나머지 (\d+)곳 더 보기$/, 'left'],
    ['#/r/t', 'section.sj-st36 ol.sj-stl', 7, /^8번째부터 (\d+)번째까지 더 보기$/, 'all'], ['#/l', 'section.sj-ldf details.sj-ldd[open] > ol.sj-ldl', 20, /^나머지 (\d+)줄 더 보기$/, 'left']];
  for (const width of [390, 320]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx);
    const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    p.on('console', m => { if (m.type() === 'error' && !BG.hold(m)) errs.push(m.text().slice(0, 200)); });
    const look = sel => p.evaluate(sel => { const ol = document.querySelector('#su ' + sel); if (!ol) return null;
      const lis = [...ol.children], b = ol.id ? document.querySelector('#su button.sj-f7b[aria-controls="' + ol.id + '"]') : null, r = b?.getBoundingClientRect();
      return {id: ol.id, n: lis.length, li: lis.every(e => e.tagName === 'LI'), vis: lis.filter(e => e.getBoundingClientRect().height > 0).length, fold: ol.getAttribute('data-fold'), open: ol.hasAttribute('data-open'),
        b: b ? {t: (b.textContent ?? '').trim(), h: Math.round(r.height), fs: parseFloat(getComputedStyle(b).fontSize), ex: b.getAttribute('aria-expanded'), dn: +b.getAttribute('data-n'), after: ol.nextElementSibling === b} : null,
        wide: document.documentElement.scrollWidth <= innerWidth + 1}; }, sel);
    const seen = []; let ok = true, why = '';
    for (const [hh, sel, n0, sayRe, cnt] of FOLDS) {
      await open(p, hh); await p.waitForTimeout(400);
      const a = await look(sel); let good = !!a && a.li && a.wide;
      if (good && a.n <= n0) good = a.vis === a.n && !a.b && a.fold == null; // 줄이 적은 날은 접지 않음
      else if (good) {
        const m = sayRe.exec(a.b?.t ?? ''), want = cnt === 'all' ? a.n : a.n - n0;
        good = a.fold === String(n0) && !a.open && a.vis === n0 && !!a.b && a.b.after && a.b.ex === 'false' && a.b.dn === a.n - n0 && a.b.h >= 48 && a.b.fs >= 16.95 && !!m && +m[1] === want;
        if (good) { await p.click('#su button.sj-f7b[aria-controls="' + a.id + '"]'); await p.waitForTimeout(250); const b2 = await look(sel);
          good = !!b2 && b2.open && b2.vis === b2.n && b2.n === a.n && b2.b?.t === '다시 접기' && b2.b?.ex === 'true' && b2.wide;
          await p.click('#su button.sj-f7b[aria-controls="' + a.id + '"]'); await p.waitForTimeout(250); const c2 = await look(sel);
          good = good && !!c2 && !c2.open && c2.vis === n0 && c2.b?.t === a.b.t && c2.b?.ex === 'false';
          seen.push([hh, a.n, a.vis, a.b.t, b2?.vis, c2?.vis]); }
      }
      if (!a || a.n > n0 || !good) seen.push([hh, a ? [a.n, a.vis, a.fold, a.b] : null]);
      if (!good) { ok = false; why = why || JSON.stringify({hh, a}).slice(0, 700); }
    }
    check(ok && !errs.length, W + width + ' 가) 첫 정리 — 꾀 모음 · 회사 모음 · 정산 꾀마다 = 위 일곱만 보임 · 장부 날짜별 펼친 날 = 앞 스무 줄 · 줄은 한 목록 그대로 · 「더 보기」 단추 글 · 누르면 모두 · 「다시 접기」 · 48 · 17 · 넘침 0 · 오류 0',
      (why || JSON.stringify(seen)).slice(0, 1500) + ' ' + JSON.stringify(errs.slice(0, 2)));
    await ctx.close();
  }
}
{ // ㊻ 주문 1127-1922(사장님 2026-11-27(서울) 19:22 「어 그렇게 해」 — 「다음 정리 다섯 가지도 같은 틀로 이어서 할까요?」의 답) — 다음 정리(같은 틀 「위 일곱 · 나머지는 더 보기 · 서랍」)
  //   ① 장부 #/l 거르개 = 「보기」 셋만 펼침 · 기간 · 결과 · 차례 열다섯은 서랍 「거르개 더 보기 — 기간 · 결과 · 차례」(닫힘) · 고른 것 한 줄은 늘 보임
  //   ② 산 회사 #/l/b · 판 회사 #/l/s = 처음 일곱 줄(「더 보기」마다 서른 — 검사 ㊱ 쪽에서 줄 값까지 맞댐) · ③ 한눈에 #/l/a 꾀마다 많이 고른 업종 = 위 일곱 + 「나머지 꾀 N가지 더 보기」
  //   ⑤ 정산 #/r/t 이렇게 사고 팔아요 = 네 걸음은 펼침 · 꾀마다 파는 날과 실제 보기는 서랍(닫힘) · 누르는 곳 48 · 글 17 · 넘침 0 · 오류 0 · 390 · 320
  const W = '㊻ ';
  for (const width of [390, 320]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx);
    const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    p.on('console', m => { if (m.type() === 'error' && !BG.hold(m)) errs.push(m.text().slice(0, 200)); });
    const seen = {}; let ok = true, why = '';
    const sumOf = sel => p.evaluate(sel => { const d = document.querySelector('#su ' + sel), sm = d?.querySelector(':scope > summary'), r = sm?.getBoundingClientRect();
      return d ? {open: d.open, t: (sm?.querySelector('.sj-s1')?.textContent ?? '').trim(), h: Math.round(r?.height ?? 0), fs: parseFloat(getComputedStyle(sm.querySelector('.sj-s1')).fontSize), wide: document.documentElement.scrollWidth <= innerWidth + 1} : null; }, sel);
    // ① 장부 거르개
    await open(p, '#/l'); await p.waitForTimeout(300);
    const a = await p.evaluate(() => { const f = document.querySelector('#su section.sj-ldf'), d = f?.querySelector(':scope > details.sj-ldfmore'), vis = e => e.getBoundingClientRect().height > 0;
      const out = [...(f?.querySelectorAll(':scope > .sj-ldfg button.sj-ldchip') ?? [])], inn = [...(d?.querySelectorAll('button.sj-ldchip') ?? [])];
      return {d: !!d, out: out.map(b => b.dataset.g), outVis: out.filter(vis).length, inn: [...new Set(inn.map(b => b.dataset.g))], innN: inn.length, sumVis: vis(f?.querySelector('p.sj-ldsum') ?? document.body) && (f?.querySelector('p.sj-ldsum')?.textContent ?? '').length > 0, resetVis: !!f?.querySelector('button.sj-ldreset') && vis(f.querySelector('button.sj-ldreset'))}; });
    const a2 = await sumOf('section.sj-ldf > details.sj-ldfmore'); seen.l = [a, a2];
    if (!(a.d && JSON.stringify(a.out) === JSON.stringify(['view', 'view', 'view']) && a.outVis === 3 && JSON.stringify(a.inn) === JSON.stringify(['span', 'res', 'sort']) && a.innN === 15 && a.sumVis && a.resetVis
      && a2 && !a2.open && a2.t === '거르개 더 보기 — 동안 · 결과 · 차례' && a2.h >= 48 && a2.fs >= 16.95 && a2.wide)) { ok = false; why = why || 'l ' + JSON.stringify(seen.l); }
    // ② 산 회사 · 판 회사 처음 일곱
    for (const hh of ['#/l/b', '#/l/s']) { await open(p, hh); await p.waitForTimeout(300);
      const b = await p.evaluate(() => { const sec = document.querySelector('#su section.sj-tr'); return {n: +(sec?.dataset.n ?? -1), rows: sec?.querySelectorAll('ol.sj-trl0 > li.sj-trow').length ?? -1}; });
      seen[hh] = b; if (!(b.n >= 0 && b.rows === Math.min(7, b.n))) { ok = false; why = why || hh + ' ' + JSON.stringify(b); } }
    // ③ 한눈에 꾀마다 많이 고른 업종
    await open(p, '#/l/a'); await p.waitForTimeout(400);
    const lk = () => p.evaluate(() => { const ol = document.querySelector('#su section.sj-glkk ol.sj-glks'); if (!ol) return null; const lis = [...ol.children], b = ol.id ? document.querySelector('#su button.sj-f7b[aria-controls="' + ol.id + '"]') : null, r = b?.getBoundingClientRect();
      return {id: ol.id, n: lis.length, vis: lis.filter(e => e.getBoundingClientRect().height > 0).length, fold: ol.getAttribute('data-fold'), b: b ? {t: (b.textContent ?? '').trim(), h: Math.round(r.height), fs: parseFloat(getComputedStyle(b).fontSize), ex: b.getAttribute('aria-expanded')} : null}; });
    const c = await lk(); let c2 = null, c3 = null;
    if (c && c.n > 7) { await p.click('#su button.sj-f7b[aria-controls="' + c.id + '"]'); await p.waitForTimeout(250); c2 = await lk(); await p.click('#su button.sj-f7b[aria-controls="' + c.id + '"]'); await p.waitForTimeout(250); c3 = await lk(); }
    seen.a = [c, c2?.vis, c3?.vis];
    if (!(c && (c.n <= 7 ? c.vis === c.n && !c.b : c.fold === '7' && c.vis === 7 && c.b?.t === '나머지 꾀 ' + (c.n - 7) + '가지 더 보기' && c.b.h >= 48 && c.b.fs >= 16.95 && c.b.ex === 'false'
      && c2?.vis === c.n && c2?.b?.t === '다시 접기' && c3?.vis === 7))) { ok = false; why = why || 'a ' + JSON.stringify(seen.a); }
    // ⑤ 정산 이렇게 사고 팔아요
    await open(p, '#/r/t'); await p.waitForTimeout(400);
    const e = await p.evaluate(() => { const x = document.querySelector('#su section.sj-svx'), d = x?.querySelector(':scope > details.sj-svmore'), vis = el => !!el && el.getBoundingClientRect().height > 0;
      return {d: !!d, steps: x?.querySelectorAll(':scope > ol.sj-svstep > li').length ?? 0, stepVis: vis(x?.querySelector(':scope > ol.sj-svstep')), days: !!d?.querySelector('.sj-svdays'), ex: !!d?.querySelector('ol.sj-svexs, p.sj-svnote'), daysVis: !d?.querySelector('.sj-svdays')?.closest('details:not([open])')}; }); // 닫힌 서랍 안 = 안 보임(크기 대신 닫힘으로 잼)
    const e2 = await sumOf('section.sj-svx > details.sj-svmore'); seen.t = [e, e2];
    if (!(e.d && e.steps > 0 && e.stepVis && e.days && e.ex && !e.daysVis && e2 && !e2.open && e2.t === '꾀마다 파는 날과 실제 보기' && e2.h >= 48 && e2.fs >= 16.95 && e2.wide)) { ok = false; why = why || 't ' + JSON.stringify(seen.t); }
    check(ok && !errs.length, W + width + ' 가) 다음 정리 — 장부 거르개 열다섯 서랍 · 산 회사 · 판 회사 처음 일곱 · 한눈에 꾀마다 업종 위 일곱 · 정산 파는 날과 실제 보기 서랍 · 48 · 17 · 넘침 0 · 오류 0',
      (why || JSON.stringify(seen)).slice(0, 1500) + ' ' + JSON.stringify(errs.slice(0, 2)));
    await ctx.close();
  }
}
{ // ㊼ 주문 1127-2155(사장님 2026-11-27(서울) 21:55 「여기를 클릭하면 어떤 종목을 매수 매도 했고 지금 보유하고 있는 종목들이 나오게 하고 언제 사고 얼마에 사서 얼마가 됐는지 그리고 꺾은선 그래프로 나오게 하고 수익이 높은 순으로 배열해라」)
  //   한눈에 꾀 줄 서른여섯 = 줄 전체가 누르는 곳(#/l/k/꾀 · 48 넘게) · 누르면 그 꾀 쪽 — 이 검사가 정산 자료(su21-settle.json)에서 따로 셈:
  //   판 것 · 들고 있는 것 수 · 산 돈 · 판 돈과 지금 값 · 수익률 · 늘고 준 돈 · 줄 = 수익률 높은 차례(같으면 늘어난 돈 · 산 날 늦은 차례) · 줄마다 회사 · 산 날 · 산 값 · 판 날 · 판 값(들고 있으면 종가) · 변동 · 늘고 준 돈
  //   꺾은선 = 이 꾀 날마다 수익률(점 수 · 끝 오름 빨강 · 내림 파랑) · 위 일곱 + 「나머지 N개 더 보기」 · 48 · 17 · 넘침 0 · 오류 0 · 390 · 320
  const W = '㊼ ', D = await J('/su/data/su21-settle.json').catch(() => null), SV = D?.sell, q = Number.isFinite(D?.qty) ? D.qty : 10, KR = /^g(0[1-9]|[12]\d|3[0-6])$/;
  const pct = r => { const v = Math.round(r * 1000) / 10; return v > 0 ? v.toFixed(1) + '프로 올랐어요' : v < 0 ? (-v).toFixed(1) + '프로 내렸어요' : '그대로예요'; };
  const rT = r => Math.abs(Math.round(r * 1000) / 10).toFixed(1) + '프로';
  const T = []; (D?.buys ?? []).forEach((b, i) => { const x = SV?.s?.[i], k = D?.kinds?.[b?.[1]]; if (!Array.isArray(b) || !Array.isArray(x) || !KR.test(k ?? '') || !(b[3] > 0) || !(x[2] > 0)) return;
    T.push({i, k, code: b[2], co: D.co?.[b[2]]?.[0] ?? b[2], d0: b[0], p0: b[3], how: x[0], d1: x[1], p1: x[2], days: x[3], n: SV.days?.[k], diff: (x[2] - b[3]) * q, r: x[2] / b[3] - 1}); });
  const rowW = t => { const sold = t.how !== 'h'; return {co: t.co, l: ['산 날 ' + mdM(t.d0) + ' · 산 값 ' + wonM(t.p0), sold ? '판 날 ' + mdM(t.d1) + ' · 판 값 ' + wonM(t.p1) : heldM(t.d1, D) + ' ' + wonM(t.p1),
    (sold ? '들고 있은 날 ' : '들고 있는 날 ') + t.days + '일 · ' + (sold ? whyM(t.how, t.n) : '정한 날(' + t.n + '일째)까지 ' + Math.max(0, t.n - t.days) + '일')], r: pct(t.r), m: movedM(t.diff)}; };
  const ofK = k => T.filter(t => t.k === k).sort((a, b) => b.r - a.r || b.diff - a.diff || String(b.d0).localeCompare(String(a.d0)) || a.i - b.i);
  const serK = k => { const tt = SV?.tt, tk = SV?.tk, j = tk?.k?.indexOf(k) ?? -1; if (!tt || j < 0) return []; return tt.days.map((d, i) => { const c = tk.c[j]?.[i], v = tk.v[j]?.[i]; return c > 0 && Number.isFinite(v) ? v / c - 1 : null; }).filter(v => v != null); };
  for (const width of [390, 320]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx);
    const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    p.on('console', m => { if (m.type() === 'error' && !BG.hold(m)) errs.push(m.text().slice(0, 200)); });
    await open(p, '#/l/a'); await p.waitForTimeout(400);
    const a = await p.evaluate(() => [...document.querySelectorAll('#su section.sj-pf li.sj-glkl')].map(li => { const x = li.querySelector(':scope > a.sj-glka'), r = x?.getBoundingClientRect(), rl = li.getBoundingClientRect();
      return {k: li.dataset.k, name: (li.querySelector(':scope > b')?.textContent ?? '').trim(), href: x?.getAttribute('href') ?? null, lab: x?.getAttribute('aria-label') ?? '', h: r ? Math.round(r.height) : 0, cover: !!r && r.top <= rl.top + 1 && r.bottom >= rl.bottom - 1}; }));
    const linkOk = a.length === 36 && a.every(x => KR.test(x.k ?? '') && x.href === '#/l/k/' + x.k && x.lab === x.name + ' · 이 꾀가 사고판 회사 보기' && x.h >= 48 && x.cover);
    const pick = a.find(x => ofK(x.k).length > 7) ?? a[0];
    let g = null, f2 = null;
    if (pick) {
      await p.click('#su section.sj-pf li.sj-glkl[data-k="' + pick.k + '"] > a.sj-glka'); await p.waitForTimeout(600);
      await p.waitForSelector('#su main.sj-page[data-page="ktr"]', {timeout: 15000}).catch(() => {});
      const look = () => p.evaluate(() => { const txt = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), m = document.querySelector('#su main.sj-page[data-page="ktr"]'), sec = m?.querySelector('section.sj-ktl'), ol = sec?.querySelector('ol.sj-trl0'), b = sec?.querySelector('button.sj-f7b'), br = b?.getBoundingClientRect(), sv = m?.querySelector('section.sj-ktc svg.sj-ktcs');
        const red = [...(m?.querySelectorAll('*') ?? [])].filter(e => e.getBoundingClientRect().height > 0 && getComputedStyle(e).color === 'rgb(211, 47, 47)').filter(e => !e.closest('.sj-res[data-st="up"], .sj-glkr[data-st="up"]')).length;
        return {hash: location.hash, h1: txt(m?.querySelector('h1')), sum: [...(m?.querySelectorAll('dl.sj-ktsum dd') ?? [])].map(txt), big: txt(m?.querySelector('.sj-res-big b')), bigSt: m?.querySelector('.sj-res-big')?.dataset.st ?? '',
          n: +(sec?.dataset.n ?? -1), rows: [...(ol?.children ?? [])].map(li => ({co: txt(li.querySelector('.sj-trh b')), l: [...li.querySelectorAll('.sj-trl')].map(txt), r: txt(li.querySelector('.sj-trr b')), m: txt(li.querySelector('.sj-trm'))})),
          vis: ol ? [...ol.children].filter(li => li.getBoundingClientRect().height > 0).length : 0, fold: ol?.getAttribute('data-fold') ?? null, btn: b ? {t: txt(b), h: Math.round(br.height), fs: parseFloat(getComputedStyle(b).fontSize)} : null,
          chart: sv ? {st: sv.dataset.st, n: +(sv.closest('section')?.dataset.n ?? -1), path: !!sv.querySelector('path.sj-ktcp')} : null, red, wide: document.documentElement.scrollWidth <= innerWidth + 1,
          small: [...(m?.querySelectorAll('p, b, span, dt, dd, h1, h2, button') ?? [])].filter(e => e.textContent.trim() && e.getBoundingClientRect().height > 0 && parseFloat(getComputedStyle(e).fontSize) < 16.95).length}; });
      g = await look();
      if (g.btn) { await p.click('#su section.sj-ktl button.sj-f7b'); await p.waitForTimeout(250); f2 = await look(); }
    }
    const L = pick ? ofK(pick.k) : [], cost = L.reduce((x, t) => x + t.p0 * q, 0), val = L.reduce((x, t) => x + t.p1 * q, 0), diff = val - cost, nS = L.filter(t => t.how !== 'h').length, st = Math.round(diff) > 0 ? 'up' : Math.round(diff) < 0 ? 'dn' : 'eq';
    const ser = pick ? serK(pick.k) : [], last = ser.length ? ser[ser.length - 1] : null, cst = last == null ? null : Math.round(last * 1000) > 0 ? 'up' : Math.round(last * 1000) < 0 ? 'dn' : 'eq';
    const want = L.map(rowW);
    const pageOk = !!g && g.hash === '#/l/k/' + pick.k && g.h1 === pick.name && g.n === L.length && JSON.stringify(g.sum) === JSON.stringify([NFm.format(nS) + '번 · ' + NFm.format(L.length - nS) + '번', wonM(cost), wonM(val)])
      && g.big === '산 돈보다 ' + (cost > 0 ? rT(val / cost - 1) : '0.0프로') + ' · ' + movedM(diff) && g.bigSt === st && JSON.stringify(g.rows) === JSON.stringify(want)
      && (L.length > 7 ? g.fold === '7' && g.vis === 7 && g.btn?.t === '나머지 ' + (L.length - 7) + '개 더 보기' && g.btn.h >= 48 && g.btn.fs >= 16.95 && f2?.vis === L.length && f2?.btn?.t === '다시 접기' : g.vis === L.length && !g.btn)
      && (ser.length >= 2 ? !!g.chart && g.chart.path && g.chart.n === ser.length && g.chart.st === cst : !g.chart) && g.red === 0 && g.wide && g.small === 0;
    check(!!D && linkOk && pageOk && !errs.length, W + width + ' 가) 한눈에 꾀 줄 서른여섯을 누르면 그 꾀가 사고판 회사(#/l/k/꾀) — 줄 = 따로 센 값 · 수익률 높은 차례 · 산 날 · 산 값 · 판 날 · 판 값 · 종가 · 변동 · 늘고 준 돈 · 모두 · 꺾은선 · 위 일곱 + 더 보기 · 48 · 17 · 빨강은 오른 수익만 · 넘침 0 · 오류 0',
      JSON.stringify({linkOk, bad: a.filter(x => !(x.href === '#/l/k/' + x.k && x.h >= 48 && x.cover)).slice(0, 2), pick: pick?.k, g: g ? {...g, rows: g.rows.slice(0, 2)} : null, want: want.slice(0, 2), sum: [nS, L.length - nS, wonM(cost), wonM(val)], cst, sn: ser.length, errs: errs.slice(0, 2)}).slice(0, 1500));
    await ctx.close();
  }
}
{ // ㊽ 주문 1127-2306(사장님 2026-11-27(서울) 23:06 「그래 1시간 안에 작업 해」 — 「회사 줄마다 그 회사 값 꺾은선도 작게 붙여 볼까요?」의 답) — 회사 줄 값 꺾은선
  //   꾀 사고판 회사(#/l/k/꾀) · 산 회사(#/l/b) · 판 회사(#/l/s) 줄마다 = 산 날부터 판 날(들고 있으면 가장 늦은 종가 날)까지 그 회사 종가 꺾은선 — 이 검사가 정산 자료(sell.px)에서 따로 셈:
  //   종가 점 수 · 오름 빨강 · 내림 파랑(선만) · 종가가 하나뿐이면 그리지 않음 · 그림 이름 · 넘침 0 · 오류 0 · 390 · 320
  const W = '㊽ ', D = await J('/su/data/su21-settle.json').catch(() => null), SV = D?.sell, PX = SV?.px, q = Number.isFinite(D?.qty) ? D.qty : 10, KR = /^g(0[1-9]|[12]\d|3[0-6])$/;
  const want = i => { const b = D?.buys?.[i], x = SV?.s?.[i]; if (!Array.isArray(b) || !Array.isArray(x)) return null; const d = PX?.d ?? [], c = PX?.c?.[b[2]] ?? [], i0 = d.indexOf(b[0]), i1 = d.indexOf(x[1]);
    let n = 0; if (i0 >= 0 && i1 >= i0) for (let j = i0; j <= i1; j++) if (Number.isFinite(c[j]) && c[j] > 0) n++; const dv = Math.round((x[2] - b[3]) * q); return {n: n >= 2 ? n : 0, st: dv > 0 ? 'up' : dv < 0 ? 'dn' : 'eq', co: D.co?.[b[2]]?.[0] ?? b[2]}; };
  const T = (D?.buys ?? []).map((b, i) => [D?.kinds?.[b?.[1]], SV?.s?.[i]]).filter(([k, x]) => KR.test(k ?? '') && Array.isArray(x)).map(([k]) => k), cnt = {}; for (const k of T) cnt[k] = (cnt[k] ?? 0) + 1;
  const kPick = Object.entries(cnt).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0] ?? 'g01';
  const heldN = (D?.buys ?? []).filter((b, i) => KR.test(D?.kinds?.[b?.[1]] ?? '') && Array.isArray(SV?.s?.[i]) && SV.s[i][0] === 'h').length; // 들고 있는 꾀 산 셈 수(주문 1209-1355 모두 팔기 뒤 0 — 산 회사 쪽은 「지금 들고 있는 회사가 없어요.」)
  for (const width of [390, 320]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx);
    const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    p.on('console', m => { if (m.type() === 'error' && !BG.hold(m)) errs.push(m.text().slice(0, 200)); });
    const seen = {}; let ok = !!PX && Array.isArray(PX.d) && PX.d.length > 1, why = ok ? '' : 'no px';
    for (const hh of ['#/l/k/' + kPick, '#/l/b', '#/l/s']) {
      await open(p, hh); await p.waitForTimeout(400);
      const rows = await p.evaluate(() => [...document.querySelectorAll('#su main.sj-page ol.sj-trl0 > li.sj-trow')].filter(li => li.getBoundingClientRect().height > 0).map(li => { const sv = li.querySelector(':scope > svg.sj-trsp');
        return {i: +li.dataset.i, sv: sv ? {n: +sv.dataset.n, st: sv.dataset.st, lab: sv.getAttribute('aria-label') ?? '', line: !!sv.querySelector('path.sj-trspl'), base: !!sv.querySelector('line.sj-trspb'), h: Math.round(sv.getBoundingClientRect().height)} : null}; }));
      const wide = await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
      let drawn = 0;
      for (const r of rows) { const w = want(r.i); if (!w) { ok = false; why = why || hh + ' no data ' + r.i; continue; }
        const good = w.n ? !!r.sv && r.sv.n === w.n && r.sv.st === w.st && r.sv.line && r.sv.base && r.sv.h >= 40 && r.sv.lab.startsWith(w.co + ' 값 꺾은선 — ') : !r.sv;
        if (w.n) drawn++; if (!good) { ok = false; why = why || JSON.stringify({hh, r, w}).slice(0, 600); } }
      const none = hh === '#/l/b' && heldN === 0, note = none ? await p.evaluate(() => (document.querySelector('#su main.sj-page section.sj-tr > p.sj-svnote')?.textContent ?? '').trim()) : '';
      seen[hh] = [rows.length, drawn]; if ((none ? rows.length || note !== '지금 들고 있는 회사가 없어요.' : !rows.length) || !wide) { ok = false; why = why || hh + ' rows ' + rows.length + ' wide ' + wide + (none ? ' 들고 있는 것 0 · 글 ' + note : ''); }
    }
    if (!Object.values(seen).some(([, dn]) => dn > 0)) { ok = false; why = why || 'no line drawn'; }
    check(ok && !errs.length, W + width + ' 가) 회사 줄 값 꺾은선 — 꾀 사고판 회사 · 산 회사 · 판 회사 줄마다 산 날부터 판 날까지 종가(점 수 = 자료) · 산 값 점선 · 오름 빨강 · 내림 파랑 · 하나뿐이면 없음 · 넘침 0 · 오류 0',
      (why || JSON.stringify(seen)).slice(0, 1500) + ' ' + JSON.stringify(errs.slice(0, 2)));
    await ctx.close();
  }
}
{ // ㊾ 주문 1127-2320(사장님 2026-11-27(서울) 23:20 「이거 영어 번역판으로도 상단에 탭을 만들어서 만들어 알겠지」) — 영어판 첫 판(기록 탭 · 위아래 길잡이)
  //   맨 위 머리 줄 안 「한국어 · 영어」 탭(48 넘게 · 17 넘게 · 고른 쪽 눌림) · 한국어판이 처음 · 「영어」를 누르면 다시 그려 영어(html lang=en)
  //   영어판 = 한눈에 · 꾀 사고판 회사 · 산 회사 · 판 회사 · 7단 첫 쪽에 한국어 글 0(회사 이름 같은 남의 이름 data-proper 은 그대로) · 쪽 이름도 영어 · 넘침 0 · 오류 0 · 「한국어」를 누르면 한국어로 돌아옴 · 390 · 320
  const W = '㊾ ', HANr = /[가-힣]/;
  const tabsOf = p => p.evaluate(() => [...document.querySelectorAll('#su header.sj-top .sj-lang button.sj-langb')].map(b => { const r = b.getBoundingClientRect(); return {l: b.dataset.lang, t: (b.textContent ?? '').trim(), on: b.getAttribute('aria-pressed'), h: Math.round(r.height), fs: parseFloat(getComputedStyle(b).fontSize)}; }));
  const leftOf = p => p.evaluate(() => { const H = /[가-힣]/, out = []; const w = document.createTreeWalker(document.getElementById('su'), NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { const t = n.nodeValue.trim(); if (t && H.test(t) && !n.parentElement.closest('[data-proper], script, style')) out.push(t.slice(0, 40)); }
    return {lang: document.documentElement.lang, title: document.title, left: out, wide: document.documentElement.scrollWidth <= innerWidth + 1}; });
  for (const width of [390, 320]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx);
    const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    p.on('console', m => { if (m.type() === 'error' && !BG.hold(m)) errs.push(m.text().slice(0, 200)); });
    await open(p, '#/'); await p.waitForTimeout(300);
    const h0 = await tabsOf(p); // 첫 쪽(index.html 머리 줄)에도 탭
    await p.goto(base + '/su/?lang=en#/', {waitUntil: 'networkidle'}).catch(() => {}); await p.waitForTimeout(500); // 옛 수르 길 ?lang= 은 그대로 옛 쪽 · 손자병법 말은 그대로(새는 것 0)
    const oldGo = new URL(p.url()).pathname;
    await open(p, '#/l/a'); await p.waitForTimeout(400);
    const leak0 = await p.evaluate(() => ({lang: document.documentElement.lang, kept: (() => { try { return localStorage.getItem('su-lang'); } catch { return 'x'; } })()}));
    const k0 = await tabsOf(p), kFirst = await p.evaluate(() => document.querySelector('#su section.sj-pf li.sj-glkl')?.dataset.k ?? 'g01');
    const KO2 = JSON.stringify([['ko', '한국어', 'true'], ['en', '영어', 'false']]);
    const koOk = JSON.stringify(k0.map(x => [x.l, x.t, x.on])) === KO2 && k0.every(x => x.h >= 48 && x.fs >= 16.95) && JSON.stringify(h0.map(x => [x.l, x.t, x.on])) === KO2 && h0.every(x => x.h >= 48 && x.fs >= 16.95)
      && oldGo !== '/su/' && leak0.lang !== 'en' && leak0.kept !== 'en';
    await Promise.all([p.waitForNavigation({timeout: 15000}).catch(() => {}), p.click('#su header.sj-top button.sj-langb[data-lang="en"]')]); await p.waitForTimeout(1200);
    await p.waitForSelector('#su main.sj-page', {timeout: 15000}).catch(() => {}); await p.waitForTimeout(800);
    const endEn = await p.evaluate(async () => { try { const E = await import('/su/su-en.js'); return ['2026년 11월 27일(금) · 받은 때 11월 28일 0시', '2026년 11월 27일 · 받은 때 11월 27일 23시', '11월 27일'].map(x => E.enText(x)); /* 주문 1129-1555 — 끝 칸에서 「자료」를 뺀 꼴 */ } catch (e) { return ['오류 ' + e]; } }); // 끝 칸 「받은 때」는 진짜 사이트에만 나옴(시험 자료엔 없음) — 말 판으로 따로 봄
    const seen = {endEn}; let ok = koOk && endEn.length === 3 && endEn.every(x => !HANr.test(x)), why = koOk ? '' : 'ko tabs ' + JSON.stringify({k0, h0, oldGo, leak0});
    for (const hh of ['#/l/a', '#/l/w', '#/l/k/' + kFirst, '#/l/b', '#/l/s', '#/l/t']) { // 두 장부(주문 1205-2005)
      await open(p, hh); await p.waitForTimeout(700);
      const g = await leftOf(p), t = await tabsOf(p); seen[hh] = [g.left.length, g.title];
      const good = g.lang === 'en' && g.left.length === 0 && !HANr.test(g.title) && g.wide && JSON.stringify(t.map(x => [x.l, x.t, x.on])) === JSON.stringify([['ko', 'Korean', 'false'], ['en', 'English', 'true']]) && t.every(x => x.h >= 48 && x.fs >= 16.95);
      if (!good) { ok = false; why = why || JSON.stringify({hh, lang: g.lang, title: g.title, left: g.left.slice(0, 4), wide: g.wide, t}).slice(0, 700); }
    }
    await Promise.all([p.waitForNavigation({timeout: 15000}).catch(() => {}), p.click('#su header.sj-top button.sj-langb[data-lang="ko"]')]); await p.waitForTimeout(1200);
    await p.waitForSelector('#su main.sj-page', {timeout: 15000}).catch(() => {}); await p.waitForTimeout(600);
    const back = await p.evaluate(() => ({lang: document.documentElement.lang, h: (document.querySelector('#su .sj-recnav a[aria-current="page"], #su nav a[aria-current="page"]')?.textContent ?? '').trim(), ko: /[가-힣]/.test(document.querySelector('#su main')?.innerText ?? '')}));
    if (!(back.lang !== 'en' && back.ko)) { ok = false; why = why || 'back ' + JSON.stringify(back); }
    await p.goto(base + '/su/?hl=en#/l/b', {waitUntil: 'networkidle'}).catch(() => {}); await p.waitForTimeout(1200); // 저장소 없는 휴대폰 길 ?hl=en
    const hl1 = await p.evaluate(() => document.documentElement.lang);
    await Promise.all([p.waitForNavigation({timeout: 15000}).catch(() => {}), p.click('#su header.sj-top button.sj-langb[data-lang="ko"]')]); await p.waitForTimeout(1200);
    const hl2 = await p.evaluate(() => ({lang: document.documentElement.lang, q: location.search, hash: location.hash}));
    if (!(hl1 === 'en' && hl2.lang !== 'en' && !/hl=/.test(hl2.q) && hl2.hash === '#/l/b')) { ok = false; why = why || 'hl ' + JSON.stringify({hl1, hl2}); }
    check(ok && !errs.length, W + width + ' 가) 영어판 — 맨 위 「한국어 · 영어」 탭(48 · 17 · 눌림) · 영어를 누르면 한눈에 · 꾀 사고판 회사 · 산 회사 · 판 회사 · 7단에 한국어 글 0 · 쪽 이름 영어 · 넘침 0 · 「한국어」로 돌아옴 · 오류 0',
      (why || JSON.stringify(seen)).slice(0, 1500) + ' ' + JSON.stringify(errs.slice(0, 2)));
    await ctx.close();
  }
  { // ㊾ 마) 영어판에서 쪽이 굳지 않음(틀림 282 — 못 옮긴 글의 앞뒤 빈칸을 다시 붙여 글이 한 칸씩 늘며 지켜보기가 끝없이 돌아 첫 쪽 · 멈춤 · 일지 · 분석 · 회사 쪽이 굳었음) — 쪽마다 5초 안에 답 · 1초 사이 글 길이 그대로
    const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx);
    const p = await ctx.newPage(), bad = [];
    for (const hh of ['#/', '#/k', '#/k/g01', '#/q', '#/j', '#/r/t', '#/l', '#/l/d', '#/o', '#/l/a', '#/l/w', '#/l/t']) {
      await p.goto(base + '/su/?hl=en' + hh, {waitUntil: 'domcontentloaded', timeout: 30000}).catch(() => {});
      await p.waitForTimeout(2500);
      const len = () => Promise.race([p.evaluate(() => (document.documentElement.lang === 'en' ? document.getElementById('su')?.textContent.length ?? -1 : -2)).catch(() => -3), new Promise(r => setTimeout(() => r('굳음'), 5000))]);
      const a = await len(); if (a !== '굳음') await p.waitForTimeout(1000); const b = a === '굳음' ? '굳음' : await len();
      if (a === '굳음' || b === '굳음' || a !== b || a < 0) bad.push(hh + ' ' + a + '→' + b);
    }
    check(!bad.length, W + '마) 영어판 열두 쪽 — 굳지 않음(5초 안에 답) · 글 길이 그대로(못 옮긴 글은 손대지 않음 · 틀림 282)', bad.join(' | '));
    await ctx.close().catch(() => {});
  }
}
{ // ㊿ 주문 1128-1038(사장님 2026-11-28(서울) 10:38 「… 이 손자 병법이 무엇을 하는 곳인지 그 본질이 무엇인지 … 그 본질답게 개선하고 업그레이드해 혁신적이면서 직관적이면서 깊이가 있는 방법으로 해 에이전트 30개 공부시킨 이후 만들어봐」)
  //   잡스 판 둘째(docs/design/jobs-2026-11-28/study30.md) — 가) 본질 한 줄 나) 바닥 먼저 꺾은선 다) 멈춤 문(회사 이름 칸 → 「왜 사?」) 라) 우리가 하지 않는 일 · 오늘은 여기까지 마) 「오늘은 안 사요」 → 멈춘 날(이어진 날 안 셈) 바) 금빛 선물 단추(틀림 283)
  const W = '㊿ ', JID = '사기 전에 한 번 멈추는 곳이에요.', NOT4 = ['사고팔기를 권하지 않아요.', '앞날을 맞히지 않아요.', '날마다 오라고 주는 상이 없어요.', '「왜 사?」 답과 사고판 기록은 이 휴대폰에만 남아요.'], JEND = '오늘 볼 것은 여기까지예요.'; // 주문 1130-1450 한 문장
  for (const width of [390, 320]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx);
    const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    await open(p, '#/');
    await p.waitForFunction(() => { const s = document.querySelector('#su main > details.sj-jmore > section.sj-j3'); return !!s && !s.hasAttribute('data-wait'); }, null, {timeout: 20000}).catch(() => {}); // 주문 1129-1955 — 덜 잃은 꾀 셋은 「오늘 더 보기」 안
    const a = await p.evaluate(() => { const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), fs = e => (e ? parseFloat(getComputedStyle(e).fontSize) : 0), inW = e => { const r = e?.getBoundingClientRect(); return !!r && r.width > 0 && r.left >= -0.5 && r.right <= innerWidth + 0.5; };
      const D = document.querySelector('#su main > details.sj-jmore'), D0 = !!D?.open; if (D) D.open = true; // 닫힌 서랍 안 칸은 열고 잼(주문 1129-1955 — 덜 잃은 꾀 셋 · 우리가 하지 않는 일은 「오늘 더 보기」 안) · 잰 뒤 다시 닫음
      const id = document.querySelector('#su main > section.sj-jh > p.sj-jid'), rows = [...document.querySelectorAll('#su main > details.sj-jmore > section.sj-j3 li.sj-j3i')], sp = rows.map(li => li.querySelector('svg.sj-j3sp'));
      const g = document.querySelector('#su main > section.sj-jst'), inp = g?.querySelector('form.sj-pzf > input.sj-pzi'), go0 = g?.querySelector('a.sj-pzo0'), ri = inp?.getBoundingClientRect(), r0 = go0?.getBoundingClientRect();
      const n = document.querySelector('#su main > details.sj-jmore > section.sj-jnot'), gift = document.getElementById('giftBtn'), rg = gift?.getBoundingClientRect(), je = document.querySelector('#su main > p.sj-jend');
      const M = document.querySelector('#su main.sj-page[data-page="sonja"]'), st2 = !!g && M?.children[2] === g && !!g.previousElementSibling?.matches('section.sj-jkk') && !!M?.children[0]?.matches('section.sj-jh'); // 사기 전에 멈춤 = main 셋째 칸(「오늘」 → 그림 카드 바로 아래 · 주문 1130-1243 사장님 13:23 「어 맞아」 · 옛 1129-1955 둘째 칸)
      const out = {id: t(id), idPrev: !!id?.previousElementSibling?.matches('.sj-cheer'), idFs: fs(id), idIn: inW(id), st2,
        rows: rows.length, sp: sp.filter(Boolean).length, spOk: sp.every(s => !s || (!!s.querySelector('polyline.sj-j3pl') && /가장 낮을 때/.test(s.getAttribute('aria-label') ?? '') && s.getAttribute('role') === 'img' && [...s.querySelectorAll('circle.sj-j3lo')].every(c => getComputedStyle(c).fill === 'rgb(21, 101, 192)'))),
        sunRows: rows.filter(li => /잃은 날/.test(t(li))).length, tenOk: rows.filter(li => /잃은 날/.test(t(li))).every(li => { const m = /잃은 날 (\d+)번 중 (\d+)번/.exec(t(li)), s = li.querySelector('svg.sj-j3ten'); if (!m || !s) return false; const k = Math.round(+m[2] / +m[1] * 10); return s.getAttribute('role') === 'img' && s.querySelectorAll('rect').length === 10 && s.querySelectorAll('rect.sj-j3t1').length === k && [...s.querySelectorAll('rect.sj-j3t1')].every(r => getComputedStyle(r).fill === 'rgb(21, 101, 192)'); }), key: t(document.querySelector('#su main > details.sj-jmore > section.sj-j3 > p.sj-j3key')), w: t(document.querySelector('#su main > details.sj-jmore > section.sj-j3 > p.sj-j3w')),
        inp: !!inp, inpH: ri ? Math.round(ri.height) : 0, inpFs: fs(inp), inpIn: inW(inp), go0: go0?.getAttribute('href') ?? null, go0t: t(go0), go0H: r0 ? Math.round(r0.height) : 0,
        nl: [...(n?.querySelectorAll('ul.sj-jnl > li') ?? [])].map(t), nFs: Math.min(...[...(n?.querySelectorAll('li, p') ?? [])].map(fs)), end: t(je), endFs: fs(je), endIn: !!n?.querySelector('p.sj-jend'),
        nPrev: !!je?.previousElementSibling?.matches('section.sj-mind') && !!je.nextElementSibling?.matches('details.sj-jmore'), nNext: !!n && D?.lastElementChild === n, // 주문 1130-1243 — 「오늘은 여기까지」 = main 안 격언 바로 아래(오늘의 꾀는 그림 카드로 맨 위) · 「오늘 더 보기」 바로 위 · 옛 1129-1955 오늘의 꾀 바로 아래 · 우리가 하지 않는 일 = 「오늘 더 보기」 맨 끝
        gift: gift ? {href: gift.getAttribute('href'), w: Math.round(rg.width), h: Math.round(rg.height), top: gift.parentElement?.matches('header.sj-top') ?? false, menu: !!gift.closest('details'), label: gift.getAttribute('aria-label') ?? '', nx: !!gift.nextElementSibling?.matches('details.sj-menu')} : null,
        over: document.documentElement.scrollWidth - innerWidth,
        junk: (() => { const w = document.createTreeWalker(document.querySelector('#su main.sj-page') ?? document.body, NodeFilter.SHOW_TEXT), o = []; let x; while ((x = w.nextNode())) if (/\b(null|undefined|NaN)\b/.test(x.nodeValue) && !x.parentElement?.closest('script, style')) o.push((x.parentElement?.className || x.parentElement?.tagName || '') + ' 「' + x.nodeValue.trim().slice(0, 20) + '」'); return o; })()};
      if (D) D.open = D0; return out; });
    check(a.id === JID && a.idPrev && a.idFs >= 16.95 && a.idIn && a.over <= 0, W + width + ' 가) 첫 화면 본질 한 줄 「' + JID + '」 — 「오늘」 · 응원 바로 아래 · 17 넘게 · 넘침 0', JSON.stringify({id: a.id, idPrev: a.idPrev, idFs: a.idFs, idIn: a.idIn, over: a.over}));
    check(a.st2, W + width + ' 다) 사기 전에 멈춤 = 첫 쪽 셋째 칸(「오늘」 → 그림 카드 바로 아래 · 주문 1130-1243 사장님 13:23 「어 맞아」 — 옛 1129-1955 「사기 전에 멈춤을 첫 화면 맨 위로」를 바꿈 · 윗변이 첫 화면 안인지는 52 가 잼)', JSON.stringify({st2: a.st2}));
    check(!a.junk.length, W + width + ' 가) 첫 화면 글에 「null」 · 「undefined」 · 「NaN」 0(틀림 285 — 형세 차례 판에서 덜 잃은 꾀 칸에 「null」이 보였음)', JSON.stringify(a.junk.slice(0, 4)));
    const J50 = u => J(u).catch(() => null), [G50, T50] = await Promise.all([J50('/su/data/su21-s36.json'), J50('/su/data/su21.json')]);
    const sunOn = T50?.sun?.rule === 'sun-v1' && Array.isArray(T50.sun.rank) && T50.sun.rank.length > 0, trOn = Array.isArray(G50?.kinds) && Array.isArray(G50?.tr?.days) && G50.tr.days.length >= 1; // 미리 보기 시험 서버에는 꾀 칸 자료(su21-s36.json)가 없을 때가 있음 — 그때는 「억지로 채우지 않았어요」가 맞음
    check(a.rows >= 1 ? (a.sp === a.rows ? a.spOk && /파란 점/.test(a.key) : a.sp === 0 && a.sunRows === a.rows && a.tenOk && /파란 칸/.test(a.key)) : !sunOn && !trOn && /억지로 채우지 않았어요/.test(a.w),
      W + width + ' 나) 덜 잃은 꾀 셋 — 줄마다 바닥 먼저 꺾은선(먹 선 · 처음 100원 점선 · 가장 낮을 때만 파란 점 · 그림 이름) · 형세 차례면 「잃은 날」 글과 열 칸(잃은 몫만 파랑) · 읽는 법 한 줄 · 자료가 없으면 억지로 채우지 않음', JSON.stringify({rows: a.rows, sp: a.sp, spOk: a.spOk, sun: a.sunRows, ten: a.tenOk, key: a.key, w: a.w, sunOn, trOn}));
    check(a.inp && a.inpH >= 47.5 && a.inpFs >= 16.95 && a.inpIn && a.go0 === '#/q' && a.go0t === '회사 없이 물어보기' && a.go0H >= 47.5, W + width + ' 다) 멈춤 문 — 회사 이름 칸(48 · 17 넘게) · 「회사 없이 물어보기」(#/q)', JSON.stringify({inp: a.inp, h: a.inpH, fs: a.inpFs, go0: a.go0, t: a.go0t, h0: a.go0H}));
    check(JSON.stringify(a.nl) === JSON.stringify(NOT4) && a.end === JEND && a.nFs >= 16.95 && a.endFs >= 16.95 && !a.endIn && a.nPrev && a.nNext, W + width + ' 라) 우리가 하지 않는 일 넷 · 「오늘은 여기까지」 한 줄 — 「오늘은 여기까지」는 격언 바로 아래(main 안 · 「오늘 더 보기」 바로 위 · 주문 1130-1243 — 오늘의 꾀는 그림 카드로 맨 위) · 우리가 하지 않는 일은 「오늘 더 보기」 맨 끝(주문 1129-1955) · 17 넘게', JSON.stringify({nl: a.nl, end: a.end, fs: a.nFs, endFs: a.endFs, endIn: a.endIn, prev: a.nPrev, next: a.nNext}));
    check(!!a.gift && a.gift.href === '#/gift' && a.gift.w >= 48 && a.gift.h >= 48 && a.gift.top && !a.gift.menu && a.gift.nx && /상품권/.test(a.gift.label), W + width + ' 바) 금빛 선물 단추 — 머리 줄에 늘 보임(「⋯」 밖 · 바로 앞) · 48 넘게 · #/gift(주문 0338 · 틀림 283)', JSON.stringify(a.gift));
    if (width === 390) {
      await p.fill('#su main > section.sj-jst input.sj-pzi', '삼성전자'); await p.waitForTimeout(400);
      await p.waitForSelector('#su main > section.sj-jst ol.sj-pzl a.sj-pza', {timeout: 15000}).catch(() => {});
      const r = await p.evaluate(() => [...document.querySelectorAll('#su main > section.sj-jst ol.sj-pzl a.sj-pza')].map(e => { const b = e.getBoundingClientRect(); return {href: e.getAttribute('href'), name: (e.querySelector('b')?.textContent ?? '').trim(), h: Math.round(b.height)}; }));
      await p.click('#su main > section.sj-jst ol.sj-pzl a.sj-pza').catch(() => {}); await p.waitForTimeout(1200);
      await p.waitForSelector('#su .su-a', {timeout: 15000}).catch(() => {});
      const q = await p.evaluate(() => ({hash: location.hash, h1: (document.querySelector('#su h1')?.textContent ?? '').trim(), kick: (document.querySelector('#su .sj-ph .sj-k')?.textContent ?? '').trim()}));
      check(r.length >= 1 && r.length <= 5 && r[0].href === '#/q/005930' && r[0].name === '삼성전자' && r.every(x => /^#\/q\/[0-9A-Z]{6}$/.test(x.href) && x.h >= 47.5) && q.hash === '#/q/005930' && q.h1 === '왜 사?' && /삼성전자/.test(q.kick),
        W + '다) 멈춤 문 — 「삼성전자」를 쓰면 첫 줄이 그 회사(다섯 줄까지 · 48 넘게) · 누르면 바로 그 회사 「왜 사?」 첫 질문', JSON.stringify({r: r.slice(0, 3), q}));
      // 마) 「오늘은 안 사요」 — 첫 질문에서 누름 → 조용한 끝 화면 · 멈춘 날 1 · 같은 날 또 눌러도 1 · 매매일지 · 첫 화면 한 줄
      await p.evaluate(() => { try { localStorage.removeItem('su-stops-v1'); } catch { /* 저장소 없음 */ } });
      await open(p, '#/q'); await p.waitForSelector('#su .su-nobuy', {timeout: 15000}).catch(() => {});
      const b = await p.evaluate(() => { const e = document.querySelector('#su .su-nobuy'), r = e?.getBoundingClientRect(), A = [...document.querySelectorAll('#su .su-a')].at(-1)?.getBoundingClientRect(); return {t: (e?.textContent ?? '').trim(), h: r ? Math.round(r.height) : 0, fs: e ? parseFloat(getComputedStyle(e).fontSize) : 0, below: !!r && !!A && r.top >= A.bottom - 0.5, n: document.querySelectorAll('#su .su-nobuy').length}; });
      await p.click('#su .su-nobuy').catch(() => {}); await p.waitForTimeout(800);
      const s1 = await p.evaluate(() => ({h1: (document.querySelector('#su h1')?.textContent ?? '').trim(), big: (document.querySelector('#su .su-big b')?.textContent ?? '').trim(), home: document.querySelector('#su a.su-calm')?.getAttribute('href') ?? null,
        L: (() => { try { return JSON.parse(localStorage.getItem('su-stops-v1') || '[]'); } catch { return null; } })(), all: document.getElementById('su')?.textContent ?? ''}));
      await open(p, '#/j');
      const j = await p.evaluate(() => (document.querySelector('#su .su-stops h2')?.textContent ?? '').trim());
      await open(p, '#/q'); await p.waitForSelector('#su .su-nobuy', {timeout: 15000}).catch(() => {}); await p.click('#su .su-nobuy').catch(() => {}); await p.waitForTimeout(800);
      const s2 = await p.evaluate(() => ({big: (document.querySelector('#su .su-big b')?.textContent ?? '').trim(), n: (() => { try { return JSON.parse(localStorage.getItem('su-stops-v1') || '[]').length; } catch { return -1; } })()}));
      await open(p, '#/');
      const hm = await p.evaluate(() => (document.querySelector('#su main > section.sj-jst > p.sj-jstn')?.textContent ?? '').trim());
      check(b.n === 1 && b.t === '오늘은 안 사요' && b.h >= 47.5 && b.fs >= 16.95 && b.below && s1.h1 === '오늘은 안 사요' && s1.big === '1' && s1.home === '#/' && Array.isArray(s1.L) && s1.L.length === 1 && s1.L[0].q === 1 && /^\d{4}-\d{2}-\d{2}$/.test(s1.L[0].day) && !/연속|며칠째/.test(s1.all.replace('며칠 잇달아 멈췄는지는 세지 않', '')) && s2.n === 2 && s2.big === '1' && j === '사기 전에 멈춘 날 1번' && /멈춘 날 1번/.test(hm) && !errs.length,
        W + '마) 「오늘은 안 사요」 — 질문마다 답 아래 하나(48 · 17 넘게) · 누르면 조용한 끝 화면(「오늘은 여기까지」 → 처음) · 멈춘 날 1 · 같은 날 또 눌러도 1(이어진 날 · 상 없음) · 매매일지 · 첫 화면 한 줄 · 오류 0', JSON.stringify({b, s1: {...s1, all: undefined}, s2, j, hm, errs: errs.slice(0, 2)}).slice(0, 900));
    }
    await ctx.close();
  }
}
{ // 51 주문 1128-1501(사장님 2026-11-28(서울) 15:01 「가운데 테이블 하나 만들어 … 매수 매도 할 종목 … 두 개의 탭」 · 16:09 「꾀 옆 그리고 멈춤 사이에 탭을 만들어 그곳에 넣어」 · 16:11 「7개 종목만 사는 게 아니라 꾀별로 다 사는 거잖아 … 이것부터 정의하고」)
  //   가) 아래 탭 다섯 — 「사고팔」은 꾀와 멈춤 사이(#/d) · 켜짐 · 첫 쪽에는 표 없음 · 탭 둘(살 차례 · 팔 차례 · 48 · 17 넘게 · 처음은 살 차례)
  //   나) 살 차례 = 주문 1128-2046(20:46 「앞으로 매수 조건을 꾀가 5가지 이상만 있는 조건에 종목을 매수 한다」 · 21:31 「맞아」) · 주문 1129-0018(장날 오후 1시 꾀 · 그날 종가) — 정산 자료 noon 가장 늦은 날에서 꾀 다섯 이상이 고른 회사만 · 고른 꾀가 많은 회사부터 · 줄마다 고른 꾀 이름 · 누르면 「왜 사?」 — 이 검사가 따로 센 것과 같음 · 아직 고른 날이 없으면 규칙 알림
  //   바) 장부 — 11월 30일 종가부터 꾀 산 셈은 모두 그날 오후 1시 꾀(noon)에서 꾀 다섯 이상이 고른 회사(꾀마다 10주 · 그날 종가 · 주문 1129-0018) · 장이 끝난 뒤 고른 꾀로는 안 삼 · 정산 자료 buy5 = {from 11월 30일 · need 5 · on noon}
  //   다) 팔 차례 = 장부가 들고 있는 것 가운데 다음 장날이 정한 날인 것 모두(sell-v1) · 꾀별 · 지금 값이 낮은 것부터 · 누르면 회사 쪽 — 장부 자료로 따로 센 것과 같음
  //   라) 낱말 매수 · 매도 · 추천 0 · 글 17 넘게 · 넘침 0 · 오류 0 · 마) 375 첫 쪽 머리 줄 「⋯」가 화면 안(사장님 16:09 사진 — 오른쪽 끝 잘림)
  //   사) 주문 1129-0724(사장님 2026-11-29(서울) 07:24 「왜 매도 하는지 그 이유를 기재해」) — 목록 위 「파는 날은 이렇게 정했어요」 한 칸(셈 쪽 #/l/d 고리 48 넘게) · 꾀 묶음마다 「왜 팔아요?」 두 문장
  //       = 산 날 · 다음 장날이 며칠째 · 그 날수가 나온 까닭(정산 자료 sell.base · rand · basis) — 따로 만든 글과 같음 · 글의 날수가 굳힌 분석(저장소 site/su/data/su21-fall.json fall36-v1 = 정한 날이 나온 그때 판)과 맞음
  //         (own = 그 꾀 가운데 날이 정한 날 안 · vol 거래량 꾀 · few 오른 날 서른 번 아래 = 아무렇게나 고른 회사 가운데 날 · 사이트 분석 쪽은 올릴 때마다 다시 세어 다를 수 있음을 글로 알림) · 88원 「이하」
  const W = '51 ', J51 = u => J(u).catch(() => null), [G51, S51] = await Promise.all([J51('/su/data/su21-s36.json'), J51('/su/data/su21-settle.json')]);
  const nowOf = (g, k) => { const T = g?.tr, j = Number(String(k).slice(1)) - 1; if (!T || !Array.isArray(T.days) || !Array.isArray(T.w) || T.days.length !== T.w.length || !(j >= 0 && j < 36)) return null; const P = T.w.map(r => (Array.isArray(r) && typeof r[j] === 'number' && Number.isFinite(r[j]) && r[j] > 0 ? r[j] / 1e4 : null)).filter(v => v != null); return P.length >= 2 ? P.at(-1) : null; };
  const KN51 = /^g(0[1-9]|[12]\d|3[0-6])$/;
  const HALT51 = S51?.stop?.rule === 'stop-v1' && JSON.stringify((Array.isArray(S51.stop.ev) ? S51.stop.ev : []).map(e => [e?.id, e?.day, e?.hm])) === JSON.stringify(STOP_CK.map(e => [e.id, e.day, e.hm])); // 사고팔기 멈춤(주문 1209-1418) — 예비 후보 칸 없음 · 팔 차례 = 들고 있는 수와 멈춤 한 줄(자료가 맞는지는 검사 79)
  const NEED51 = 5, FROM51 = '2026-11-30', NEXT51 = {from: '2026-12-01', need: 3}; // 주문 1130-1529 — 12월 1일 오후 1시 고르기부터 꾀 셋 이상(11월 30일은 다섯 그대로)
  const need51 = d => (typeof d === 'string' && d >= NEXT51.from ? NEXT51.need : NEED51);
  const wantBuy = (() => { const N = S51?.noon && typeof S51.noon === 'object' && !Array.isArray(S51.noon) ? S51.noon : {}, day = Object.keys(N).filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d) && N[d]?.g).sort().pop() ?? null; // 오후 1시 꾀(주문 1129-0018) — 정산 자료 noon 가장 늦은 날
    if (!day || !G51 || !Array.isArray(G51.kinds)) return {none: true};
    const by = new Map(), g = N[day].g;
    for (const k of G51.kinds) { if (!KN51.test(k) || typeof G51.name?.[k] !== 'string') continue; for (const code of new Set((Array.isArray(g[k]) ? g[k] : []).map(String))) if (/^[0-9A-Z]{6}$/.test(code)) by.set(code, [...(by.get(code) ?? []), k]); }
    const G = [...by].filter(([, ks]) => ks.length >= need51(day)).sort((a, b) => b[1].length - a[1].length || (a[0] < b[0] ? -1 : 1)).map(([code, ks]) => ({code, ks, nm: ks.map(k => G51.name[k]).join(' · ')}));
    return {day, need: need51(day), G, n: G.reduce((a, x) => a + x.ks.length, 0), all: by.size, kn: Object.values(g).filter(L => Array.isArray(L) && L.length).length}; })();
  const led5 = (() => { if (!S51 || !Array.isArray(S51.buys) || !Array.isArray(S51.kinds)) return null; const by = new Map();
    for (const b of S51.buys) { const k = Array.isArray(b) ? S51.kinds[b[1]] : null; if (!KN51.test(String(k)) || !(String(b[0]) >= FROM51)) continue; const key = b[0] + ' ' + b[2]; by.set(key, new Set([...(by.get(key) ?? []), k])); }
    const bad = [...by].filter(([key, ks]) => ks.size < need51(key.slice(0, 10))).map(([key, ks]) => key + ' 꾀 ' + ks.size);
    const N = S51.noon && typeof S51.noon === 'object' && !Array.isArray(S51.noon) ? S51.noon : {}; // 오후 1시 꾀(그날 꾀마다 · 11월 30일부터)
    for (const d of Object.keys(N)) if (d < FROM51) bad.push('오후 1시 꾀가 11월 30일 전 ' + d);
    for (const d of new Set([...by.keys()].map(x => x.slice(0, 10)))) {
      const x = N[d]?.g; if (!x) { bad.push('오후 1시 꾀 없이 삼 ' + d); continue; }
      const cnt = new Map(); for (const [k, L] of Object.entries(x)) if (KN51.test(k) && Array.isArray(L)) for (const c of new Set(L)) cnt.set(c, [...(cnt.get(c) ?? []), k]);
      for (const [c, ks] of cnt) { const got = by.get(d + ' ' + c); if (ks.length >= need51(d) ? got && (got.size !== ks.length || ks.some(k => !got.has(k))) : !!got) bad.push(d + ' ' + c + ' 오후 1시 고른 꾀 ' + ks.length + ' · 산 꾀 ' + (got?.size ?? 0)); }
      for (const key of by.keys()) if (key.startsWith(d + ' ') && !cnt.has(key.slice(11))) bad.push('오후 1시에 안 고른 곳을 삼 ' + key);
    }
    const {at: at5, pick: pk5, ...rule5} = S51.buy5 ?? {}; // 사는 때(주문 1204-0557) · 고르는 때(주문 1205-0808)는 따로 맞댐
    return {days: new Set([...by.keys()].map(x => x.slice(0, 10))).size, noon: Object.keys(N).length, lots: [...by.values()].reduce((a, s) => a + s.size, 0), bad, rule: JSON.stringify(S51.buy5 ? rule5 : null), at: JSON.stringify(at5 ? {from: at5.from, hm: at5.hm} : null), pick: JSON.stringify(pk5 ? {from: pk5.from, hm: pk5.hm} : null),
      hmBad: Object.entries(N).filter(([d, r]) => !(d >= '2026-12-07' ? /^14:[0-5]\d$/ : /^13:[0-5]\d$/).test(String(r?.hm ?? ''))).map(([d, r]) => d + ' ' + r?.hm)}; })(); // 고른 때 — 12월 7일부터 오후 2시대 · 그 전 오후 1시대(주문 1205-0808)
  // 미리 찾은 예비 후보(주문 1207-0851 — 주문 1207-0328 을 바로잡음 · 화면에만 · 사는 것은 위 led5 그대로) — 이 검사가 따로: 고른 날 noon 꾀(꾀 g01 ~ g36)에서 회사 모두 · 꾀 수 · 차례(꾀 수 많은 것부터 · 같은 꾀 수 안에서 지난 기록이 늘지 않음) · 사는 날 = 장 달력 장날 둘 뒤 · 사는 수 없음
  const RC51 = await fs.readFile(new URL('../../../public/data/rolling-calendar.json', import.meta.url), 'utf8').then(JSON.parse).catch(() => null), SS51 = Array.isArray(RC51?.sessions) ? RC51.sessions : [];
  const next51 = d => { const i = SS51.findIndex(x => x > d); if (i >= 0 && i + 1 < SS51.length) return SS51[i + 1]; let x = new Date(d + 'T00:00:00Z'), n = 0; while (n < 2) { x = new Date(x.getTime() + 864e5); const s = x.toISOString().slice(0, 10), wd = x.getUTCDay(); if (wd && wd !== 6 && !RC51?.holidays?.[s]) n++; } return x.toISOString().slice(0, 10); };
  const PRE51 = S51?.pre && S51.pre.rule === 'pre-v2' && S51.pre.from === '2026-12-07' && S51.pre.lag === 2 && Array.isArray(S51.pre.lists) ? S51.pre : null;
  const preBad = (() => { if (!PRE51) return ['정산 자료 pre 없음 ' + JSON.stringify(S51?.pre ?? null).slice(0, 80)]; const bad = [], N = S51.noon ?? {};
    if ('take' in PRE51 || PRE51.lists.some(L => 'k' in L)) bad.push('예비 후보에 사는 수가 남음'); // 예비 후보로는 사지 않음(주문 1207-0851)
    for (const L of PRE51.lists) { const g = N[L.pick]?.g; if (!g) { bad.push(L.pick + ' 고른 꾀 없음'); continue; }
      const cnt = new Map(); for (const [k, cs] of Object.entries(g)) if (KN51.test(k) && Array.isArray(cs)) for (const c of new Set(cs)) cnt.set(c, (cnt.get(c) ?? 0) + 1);
      const rows = Array.isArray(L.rows) ? L.rows : [];
      if (rows.length !== cnt.size || L.n !== cnt.size || rows.some(r => cnt.get(r[0]) !== r[1])) bad.push(L.pick + ' 회사 · 꾀 수 ' + rows.length + '/' + cnt.size);
      if (rows.some((r, i) => i && (r[1] > rows[i - 1][1] || (r[1] === rows[i - 1][1] && r[2] > rows[i - 1][2] + 1e-9)))) bad.push(L.pick + ' 차례');
      if (L.buy !== next51(L.pick) || L.buy < PRE51.from) bad.push(L.pick + ' 사는 날 ' + L.buy + ' ≠ ' + next51(L.pick)); }
    for (const d of Object.keys(N)) if (next51(d) >= PRE51.from && !PRE51.lists.some(L => L.pick === d)) bad.push(d + ' 예비 후보 줄 없음');
    return bad; })();
  const TODAY51 = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  const shown51 = PRE51 ? (() => { const L = PRE51.lists.filter(x => Array.isArray(x.rows) && x.rows.length).sort((a, b) => (a.buy < b.buy ? -1 : a.buy > b.buy ? 1 : 0)), up = L.filter(x => x.buy >= TODAY51).slice(0, 2); return up.length ? up : L.slice(-1); })() : [];
  const wantSell = (() => { const sl = S51?.sell; if (!sl || !Array.isArray(sl.s) || !Array.isArray(S51.buys) || !Array.isArray(S51.kinds)) return null; let hold = 0; const by = {}, C = [];
    const PD = Array.isArray(sl.px?.d) ? sl.px.d : [], iTo = PD.indexOf(sl.to ?? S51.asOf), kN = (b, x) => { const i0 = PD.indexOf(b[0]); return iTo >= 0 && i0 >= 0 && i0 <= iTo ? iTo + 1 - i0 : Number.isInteger(x[3]) ? x[3] + 1 : null; }; // 다음 장날이 며칠째 = 셈이 닿은 마지막 장날(sell.to) 다음 장날을 산 날부터 센 날수(주문 1204-0557)
    S51.buys.forEach((b, i) => { const x = sl.s[i], k = Array.isArray(b) ? S51.kinds[b[1]] : null; if (!Array.isArray(x) || x[0] !== 'h' || !(b[3] > 0) || typeof x[2] !== 'number' || !Number.isFinite(x[2]) || !KN51.test(String(k))) return; hold++;
      if (x[5] === 'c' || x[5] === 'd' || x[5] === 'v') { C.push({code: b[2], r: x[2] / b[3] * 100, due: x[5]}); return; } // 다음 장날 9시 시초가에 마저 팖(주문 1204-0557 · v = 「내릴 것 같다」 주문 1205-2005)
      if (Number.isInteger(sl.days?.[k]) && kN(b, x) === sl.days[k]) (by[k] = by[k] ?? []).push({code: b[2], r: x[2] / b[3] * 100, d: String(b[0])}); });
    const G = Object.entries(by).map(([k, L]) => ({k, n: sl.days[k], base: ['own', 'vol', 'few'].includes(sl.base?.[k]) ? sl.base[k] : null, dates: [...new Set(L.map(c => c.d))].sort(), L: L.sort((a, b) => a.r - b.r || (a.code < b.code ? -1 : 1))})).sort((a, b) => a.L[0].r - b.L[0].r || (a.k < b.k ? -1 : 1));
    return {G, hold, n: G.reduce((a, x) => a + x.L.length, 0), C: C.sort((a, b) => a.r - b.r || (a.code < b.code ? -1 : 1)), rand: Number.isInteger(sl.rand) ? sl.rand : null, cut: sl.cut, basis: sl.basis ?? null}; })();
  const md51 = d => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d ?? ''); return m ? +m[2] + '월 ' + +m[3] + '일' : null; };
  const why51 = x => { const n = x.n, ds = x.dates.map(md51).filter(Boolean); // 주문 1129-0724 — 화면 글을 따로 만듦(거래량 꾀 · 기록 적은 꾀의 날수가 아무렇게나 고른 회사와 같은지는 fall51)
    return [(ds.length ? ds.join(' · ') + '에 샀어요. ' : '') + '다음 장날이 ' + n + '일째예요.', x.base === 'own' ? '그때 기록을 봤어요. 이 꾀가 고른 회사는 올라도 절반이 ' + n + '일을 못 버텼어요.'
      : x.base === 'vol' ? '이 꾀는 사고판 주식 수를 봐요. 그래서 셀 기록이 없어요. 아무렇게나 고른 회사의 날수를 썼어요.' : x.base === 'few' ? '오른 날이 서른 번이 안 돼요. 그래서 아무렇게나 고른 회사의 날수를 썼어요.' : '이 꾀가 정한 날이에요.']; }; // 쉬운 말(주문 1129-1340)
  const ymd51 = d => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d ?? ''); return m ? m[1] + '년 ' + +m[2] + '월 ' + +m[3] + '일' : null; };
  const how51 = (rd, B) => ['시장이 내리던 지난 날들을 봤어요. 그날 꾀가 고른 회사를 셌어요.', ...(B ? ['센 날은 ' + ymd51(B.from) + '부터 ' + ymd51(B.to) + '까지 ' + B.days + '날이에요.'] : []), '산 다음 장날에 오른 것만 봤어요. 산 값보다 높게 며칠 버텼는지 셌어요.', '꾀마다 절반이 못 넘긴 날수를 찾았어요. 그 날수를 파는 날로 정했어요.',
    ...(Number.isInteger(rd) ? ['기록이 없거나 적은 꾀는 ' + rd + '일째에 팔아요. 아무렇게나 고른 회사의 날수예요.'] : []), ...(B ? ['이 날수는 ' + md51(B.fixed) + '에 정했어요. 새 기록이 와도 바꾸지 않아요.'] : []), '파는 날이 되면 올랐든 안 올랐든 팔아요. 그날 아침 9시 시초가로 팔아요.', ...(B ? ['「어떻게 셌는지」 쪽은 날마다 새 기록으로 다시 세요. 그래서 날수가 조금 다를 수 있어요.'] : [])];
  const FZ51 = await fs.readFile(new URL('../../../site/su/data/su21-fall.json', import.meta.url), 'utf8').then(JSON.parse).catch(() => null); // 굳힌 판(정한 날이 나온 그때 분석 · 사이트 분석 쪽은 올릴 때마다 다시 셈)
  const fall51 = (() => { if (!wantSell) return {ok: true, bad: []}; const bad = [], rows = Array.isArray(FZ51?.rows) ? FZ51.rows : [], rm = FZ51?.rand?.median, B = wantSell.basis; // 글의 수가 굳힌 분석과 맞나(가운데 날이 정한 날 안 · 반 날 올림)
    if (FZ51?.rule !== 'fall36-v1' || rows.length !== 36) bad.push('굳힌 분석 ' + (FZ51?.rule ?? '없음'));
    if (!B || B.rule !== FZ51?.rule || B.asOf !== FZ51?.asOf || B.from !== FZ51?.fallFrom || B.to !== FZ51?.fallTo || B.days !== FZ51?.fallDays || B.fixed !== '2026-11-25') bad.push('정산 자료 basis ' + JSON.stringify(B));
    for (const x of wantSell.G) { const r = rows.find(q => q?.k === x.k), own = r && ['long', 'like', 'short'].includes(r.cls);
      if (!x.base) bad.push(x.k + ' 바탕 없음');
      else if (x.base === 'own' ? !(own && r.median <= x.n && r.median > x.n - 1) : !(r && r.cls === (x.base === 'vol' ? 'none' : 'few') && typeof rm === 'number' && rm <= wantSell.rand && rm > wantSell.rand - 1 && x.n === wantSell.rand)) bad.push(x.k + ' ' + x.base + ' ' + x.n + '일 · 분석 ' + (r ? r.cls + ' ' + r.median : '없음') + ' · 아무렇게나 ' + rm); }
    return {ok: !bad.length, bad}; })();
  const BAN51 = /매수|매도|추천|예측|사세요|파세요|사라|팔라|팔아라|유망|확률/;
  for (const width of [390, 320]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx);
    const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    await open(p, '#/');
    await p.waitForTimeout(1200);
    const home = await p.evaluate(() => ({tt: document.querySelectorAll('#su main.sj-page[data-page="sonja"] .sj-jtt, #su main.sj-page[data-page="sonja"] .sj-deal').length}));
    await open(p, '#/d');
    await p.waitForFunction(() => !!document.querySelector('#su main.sj-page[data-page="deal"] section.sj-deal'), null, {timeout: 20000}).catch(() => {});
    const look = () => p.evaluate(() => { const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), m = document.querySelector('#su main.sj-page[data-page="deal"]'), s = m?.querySelector('section.sj-deal'), B = [...(s?.querySelectorAll(':scope > .sj-tts > button.sj-ttb') ?? [])];
      const P = id => { const q = s?.querySelector(':scope > #' + id); return {hidden: !q || q.hidden, n: q?.dataset.n ?? '', co: q?.dataset.co ?? '', hold: q?.dataset.hold ?? '', w: t(q?.querySelector(':scope > p.sj-ttw')),
        all: q?.dataset.all ?? '', need: q?.dataset.need ?? '', day: q?.dataset.day ?? '', kn: q?.dataset.kn ?? '', tt5: t(q?.querySelector(':scope > p.sj-tt5')),
        G: [...(q?.querySelectorAll(':scope > ol.sj-dgo > li.sj-dg') ?? [])].map(li => ({k: li.dataset.k ?? null, code: li.dataset.code ?? null, n: li.dataset.n ?? '', nm: t(li.querySelector(':scope > p.sj-dgk > span:last-child')), c: [...li.querySelectorAll(':scope > ul.sj-dgl a.sj-dc, :scope > p.sj-dgh > a.sj-dc')].map(a => a.getAttribute('href') ?? ''), h: Math.min(99, ...[...li.querySelectorAll(':scope > ul.sj-dgl a.sj-dc, :scope > p.sj-dgh > a.sj-dc')].map(a => Math.round(a.getBoundingClientRect().height))),
          sub: t(li.querySelector(':scope > p.sj-dgh > span.sj-dgs')), y: (d => (d ? {why: d.dataset.why ?? '', days: d.dataset.days ?? '', buy: d.dataset.buy ?? '', hd: t(d.querySelector(':scope > b.sj-dgyh')), L: [...d.querySelectorAll(':scope > span.sj-dgyl')].map(t)} : null))(li.querySelector(':scope > p.sj-dgy'))})),
        ttl: [...(q?.querySelectorAll(':scope > p.sj-ttl') ?? [])].map(t), dc: (d => (d ? {n: d.dataset.n ?? '', hd: t(d.querySelector(':scope > p.sj-dgyth')), L: [...d.querySelectorAll(':scope > p.sj-dgytl')].map(t), c: [...d.querySelectorAll(':scope > ul.sj-dgl a.sj-dc')].map(a => a.getAttribute('href') ?? '')} : null))(q?.querySelector(':scope > div.sj-dgc')), yt: (d => (d ? {rand: d.dataset.rand ?? '', hd: t(d.querySelector(':scope > p.sj-dgyth')), L: [...d.querySelectorAll(':scope > p.sj-dgytl')].map(t), a: [...d.querySelectorAll(':scope > a.sj-dgya')].map(a => [a.getAttribute('href') ?? '', Math.round(a.getBoundingClientRect().height), t(a)])} : null))(q?.querySelector(':scope > div.sj-dgyt'))}; };
      const tabs = [...document.querySelectorAll('#su .sj-tabs a.sj-tab')].map(a => [a.textContent.trim(), a.getAttribute('href'), a.getAttribute('aria-current') === 'page']);
      const vis = [...(m?.querySelectorAll('p, li, b, button, a, span') ?? [])].filter(e => e.getBoundingClientRect().height > 0 && [...e.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim()));
      const fsMin = Math.min(99, ...vis.map(e => parseFloat(getComputedStyle(e).fontSize)));
      const q1 = s?.querySelector(':scope > #sj-dp1'), bx = q1?.querySelector(':scope > div.sj-prebox'), pre = bx ? {rule: bx.dataset.rule ?? '', lists: bx.dataset.lists ?? '', last: q1.lastElementChild === bx, head: t(bx.querySelector(':scope > p.sj-preh')), ttl: [...bx.querySelectorAll(':scope > p.sj-ttl')].map(t),
        tabs: [...bx.querySelectorAll(':scope > .sj-prets > button.sj-pretb')].map(b => [t(b), b.getAttribute('aria-selected'), Math.round(b.getBoundingClientRect().height), parseFloat(getComputedStyle(b).fontSize)]),
        secs: [...bx.querySelectorAll(':scope > section.sj-pre')].map(x => ({pick: x.dataset.pick ?? '', buy: x.dataset.buy ?? '', n: x.dataset.n ?? '', k: x.dataset.k ?? null, at: x.dataset.at ?? '', hidden: x.hidden, big: t(x.querySelector(':scope > p.sj-prek')), flow: [...x.querySelectorAll(':scope > .sj-pref > p.sj-prest')].map(t), say: t(x.querySelector(':scope > p.sj-prew')), gs: t(x.querySelector(':scope > p.sj-pregs')),
          cut: x.querySelectorAll('li.sj-precut').length, rows: [...x.querySelectorAll(':scope > ol.sj-preo > li.sj-prer')].map(li => ({code: li.dataset.code ?? '', n: li.dataset.n ?? '', i: li.dataset.i ?? '', buy: li.dataset.buy ?? null, got: li.dataset.got ?? null, badge: t(li.querySelector(':scope > .sj-preb')), a: li.querySelector(':scope > a.sj-prea')?.getAttribute('href') ?? '', h: Math.round(li.getBoundingClientRect().height), dots: li.querySelectorAll(':scope > .sj-predot > i.on').length}))}))} : null;
      return {has: !!s, tabs, bt: B.map(b => [t(b), b.getAttribute('role'), b.getAttribute('aria-selected'), Math.round(b.getBoundingClientRect().height), parseFloat(getComputedStyle(b).fontSize)]), p1: P('sj-dp1'), p2: P('sj-dp2'), pre, fsMin, text: t(m), junk: /\b(null|undefined|NaN)\b/.test(t(m)), over: document.documentElement.scrollWidth - innerWidth}; });
    const a = await look(), TB = a.tabs.map(x => x[0]).join(' ');
    check(a.has && TB === '오늘 꾀 사고팔 멈춤 기록 견줌 꾸준 웃음 빗대어' && a.tabs[2]?.[1] === '#/d' && a.tabs[2]?.[2] && a.tabs.filter(x => x[2]).length === 1 && home.tt === 0 && a.bt.length === 2 && a.bt[0][0] === '살 차례' && a.bt[1][0] === '팔 차례' && a.bt.every(x => x[1] === 'tab' && x[3] >= 47.5 && x[4] >= 16.95) && a.bt[0][2] === 'true' && a.bt[1][2] === 'false' && !a.p1.hidden && a.p2.hidden && a.over <= 0,
      W + width + ' 가) 아래 탭 일곱 — 「사고팔」은 꾀와 멈춤 사이(#/d) · 켜짐 · 첫 쪽에 표 없음 · 탭 둘(살 차례 · 팔 차례 · 48 · 17 넘게) · 넘침 0', JSON.stringify({tabs: a.tabs, home, bt: a.bt, h1: a.p1.hidden, h2: a.p2.hidden, over: a.over}));
    const wb = !wantBuy.none ? wantBuy.G.map(x => x.code + ':' + x.ks.length + ':' + x.nm) : [], gb = a.p1.G.map(x => x.code + ':' + x.n + ':' + x.nm);
    check(!wantBuy.none ? JSON.stringify(gb) === JSON.stringify(wb) && a.p1.G.every(x => x.c.length === 1 && x.c[0] === '#/q/' + x.code && x.h >= 47.5) && a.p1.n === String(wantBuy.n) && a.p1.co === String(wantBuy.G.length) && a.p1.all === String(wantBuy.all)
        && a.p1.need === String(wantBuy.need) && a.p1.day === wantBuy.day && a.p1.kn === String(wantBuy.kn) && !a.p1.tt5 && (wantBuy.G.length || new RegExp('꾀 ' + ({3: '셋', 5: '다섯'})[wantBuy.need] + ' 이상이 함께 고른 회사가 없어요').test(a.p1.w))
      : !a.p1.G.length && /11월 30일부터 써요/.test(a.p1.tt5) && /아직 고른 날이 없어요/.test(a.p1.w),
      W + width + ' 나) 살 차례 — 장날 오후 1시 값으로 고른 꾀(정산 자료 noon 가장 늦은 날 · 거래량 꾀 다섯 뺌)에서 그날 법(11월 30일 꾀 다섯 · 12월 1일부터 셋 · 주문 1130-1529) 이상이 함께 고른 회사만 · 고른 꾀가 많은 회사부터 · 줄마다 고른 꾀 이름(따로 센 것 그대로 · ' + (wantBuy.none ? '아직 고른 날 없음' : wantBuy.day + ' · ' + wantBuy.G.length + '곳 · ' + wantBuy.n + '번') + ') · 누르면 「왜 사?」 · 48 넘게', JSON.stringify({got: gb.slice(0, 3), want: wb.slice(0, 3), n: a.p1.n, co: a.p1.co, all: a.p1.all, day: a.p1.day, kn: a.p1.kn, tt5: a.p1.tt5, w: a.p1.w, diff: gb.findIndex((x, i) => x !== wb[i])}).slice(0, 700));
    { const md = d => +d.slice(5, 7) + '월 ' + +d.slice(8, 10) + '일', Pg = a.pre, bad = [...preBad], ph = +String(S51?.buy5?.pick?.hm ?? '14:00').slice(0, 2) % 12 || 12; // 미리 찾은 예비 후보(주문 1207-0851)
      if (HALT51) { if (Pg) bad.push('멈췄는데 예비 후보 칸이 남음'); } // 사고팔기 멈춤(주문 1209-1418) — 사는 날이 없음
      else if (!Pg) bad.push('예비 후보 칸 없음');
      else {
        if (Pg.rule !== 'pre-v2' || Pg.lists !== String(shown51.length) || Pg.secs.length !== shown51.length || !Pg.last) bad.push('줄 수 ' + Pg.secs.length + '/' + shown51.length + (Pg.last ? '' : ' · 맨 아래 아님'));
        if (Pg.head !== '미리 찾은 예비 후보' || JSON.stringify(Pg.ttl) !== JSON.stringify(['사는 날 이틀 전에 꾀가 고른 회사를 모두 예비 후보로 적어요.', '예비 후보로 사지는 않아요. 사는 날 오후 ' + ph + '시에 꾀 ' + ({3: '셋', 5: '다섯'})[need51(shown51[0]?.buy ?? TODAY51)] + ' 이상이 고른 회사를 사요.', '꾀가 많이 고른 회사가 위예요. 같으면 지난 기록이 높은 회사가 위예요. 점 하나가 꾀 하나예요.'])) bad.push('머리 글 ' + JSON.stringify([Pg.head, ...Pg.ttl]).slice(0, 240));
        if (shown51.length > 1 ? !(Pg.tabs.length === shown51.length && Pg.tabs.every((b, i) => b[0] === md(shown51[i].buy) + ' 후보' && b[1] === String(i === 0) && b[2] >= 47.5 && b[3] >= 16.95)) : Pg.tabs.length) bad.push('사는 날 단추 ' + JSON.stringify(Pg.tabs));
        shown51.forEach((L, i) => { const g = Pg.secs[i]; if (!g) return; const N = L.rows.length;
          if (g.pick !== L.pick || g.buy !== L.buy || g.n !== String(N) || g.k !== null || g.hidden !== (i !== 0) || g.big !== N + '곳' || g.cut) bad.push(L.pick + ' 칸 ' + JSON.stringify({pick: g.pick, buy: g.buy, n: g.n, k: g.k, hidden: g.hidden, big: g.big, cut: g.cut}));
          if (JSON.stringify(g.flow) !== JSON.stringify([md(L.pick) + '찾았어요', N + '곳예비 후보', md(L.buy) + '사는 날'])) bad.push(L.pick + ' 흐름 ' + JSON.stringify(g.flow));
          if (g.say !== md(L.buy) + ' 사는 날의 예비 후보예요.') bad.push(L.pick + ' 글 ' + g.say);
          const G = new Set([...(S51?.buys ?? []).filter(b => Array.isArray(b) && b[0] === L.buy && KN51.test(String(S51.kinds?.[b[1]]))).map(b => String(b[2])), ...(S51?.up?.rows ?? []).filter(r => Array.isArray(r) && r[0] === L.buy).map(r => String(r[1]))]); // 사는 날에 실제로 산 곳(주문 1207-1241 · 따로 셈: 꾀 장부 + 더 사기 묶음)
          const nG = L.rows.filter(r => G.has(String(r[0]))).length, gsW = G.size ? '이 가운데 ' + nG + '곳을 샀어요.' + (G.size - nG > 0 ? ' 예비 후보 밖에서 산 곳은 ' + (G.size - nG) + '곳이에요.' : '') : '사는 날 오후 3시 바로 전에 사면 산 곳에 「샀어요」를 붙여요.';
          if (g.gs !== gsW || g.rows.some(r => r.got !== (G.has(r.code) ? '1' : '0') || r.badge !== (G.has(r.code) ? '샀어요' : ''))) bad.push(L.pick + ' 산 곳 ' + JSON.stringify({gs: g.gs, want: gsW, got: g.rows.filter(r => r.got === '1').length}));
          if (JSON.stringify(g.rows.map(r => r.code + ':' + r.n)) !== JSON.stringify(L.rows.map(r => r[0] + ':' + r[1])) || g.rows.some((r, j) => r.i !== String(j + 1) || r.buy !== null || r.a !== '#/q/' + r.code || (!g.hidden && r.h < 47.5) || r.dots !== +r.n)) bad.push(L.pick + ' 회사 줄'); }); // 숨긴 줄(다른 사는 날)은 높이 0 — 48 은 보이는 줄만
      }
      check(!!PRE51 && !bad.length, W + width + ' 나-2) 살 차례 맨 아래 — 미리 찾은 예비 후보(주문 1207-0851 · 사는 날에 실제로 산 곳 「샀어요」 — 주문 1207-1241 · 정산 자료 pre · 따로 셈: 고른 날 꾀가 고른 회사 모두 · 꾀 수 차례 · 같은 꾀 수 안 지난 기록 · 장 달력 장날 둘 뒤 · 사는 수 없음) · 이 줄로는 사지 않음(장부는 바) 그날 법 그대로) · 사는 날이 오늘이나 그 뒤인 줄 앞 둘 · 회사 모두 · 누르면 「왜 사?」 · 48 넘게 (' + shown51.map(L => L.pick + '→' + L.buy + ' ' + L.n + '곳').join(' · ') + ')', JSON.stringify({bad: bad.slice(0, 6), today: TODAY51}).slice(0, 700)); }
    if (width === 390) check(S51 ? !!led5 && led5.bad.length === 0 && led5.rule === JSON.stringify({from: FROM51, need: NEED51, on: 'noon', next: NEXT51}) && led5.at === JSON.stringify({from: '2026-12-04', hm: '14:59'}) && led5.pick === JSON.stringify({from: '2026-12-07', hm: '14:00'}) && led5.hmBad.length === 0 : /받지 못했어요/.test(a.p2.w), W + '바) 장부 — 11월 30일 종가부터 꾀 산 셈은 모두 그날 낮 꾀(12월 4일까지 오후 1시 · 12월 7일부터 오후 2시 — 주문 1205-0808)에서 그날 법(11월 30일 다섯 · 12월 1일부터 셋) 이상이 고른 회사(꾀마다 10주 · 그날 종가 · 그 전 날은 그대로) · 정산 자료 buy5', JSON.stringify(led5 && {days: led5.days, noon: led5.noon, lots: led5.lots, bad: led5.bad.slice(0, 4), rule: led5.rule, at: led5.at, pick: led5.pick, hmBad: led5.hmBad.slice(0, 4)}));
    await p.click('#su main.sj-page[data-page="deal"] button#sj-dt2').catch(() => {});
    await p.waitForTimeout(300);
    const b = await look();
    const ws = wantSell ? wantSell.G.map(x => x.k + ':' + x.L.map(c => c.code).join(',')) : [], gs = b.p2.G.map(x => x.k + ':' + x.c.map(h => h.replace('#/c/', '')).join(','));
    const hold51 = wantSell ? (md51(S51?.sell?.to ?? S51?.asOf) ? md51(S51?.sell?.to ?? S51?.asOf) + '에 ' : '') + '가짜 돈으로 들고 있는 것은 ' + wantSell.hold.toLocaleString('ko-KR') + '개예요.' : ''; // 멈춘 때 팔 차례 첫 줄(주문 1209-1418)
    check(b.bt[1]?.[2] === 'true' && b.bt[0]?.[2] === 'false' && b.p1.hidden && !b.p2.hidden && (wantSell && HALT51 ? !b.p2.G.length && b.p2.hold === String(wantSell.hold) && b.p2.n === '0' && !b.p2.w && JSON.stringify(b.p2.ttl) === JSON.stringify([hold51, '사고팔기를 멈춰서 팔지 않아요.']) : wantSell ? JSON.stringify(gs) === JSON.stringify(ws) && b.p2.hold === String(wantSell.hold) && b.p2.n === String(wantSell.n) && b.p2.G.every(x => x.c.every(h => /^#\/c\/[0-9A-Z]{6}$/.test(h)) && x.h >= 47.5) && (wantSell.n || /다음 장날이 파는 날인 것이 없어요/.test(b.p2.w)) : !b.p2.G.length && /억지로 채우지 않았어요/.test(b.p2.w)),
      W + width + ' 다) 팔 차례 — 들고 있는 것 가운데 다음 장날이 정한 날인 것 모두(장부 자료로 따로 센 것 그대로 · ' + (wantSell ? '들고 있는 것 ' + wantSell.hold + '개 · 팔 것 ' + wantSell.n + '개' : '자료 없음') + ') · 꾀별 · 값 낮은 것부터 · 누르면 회사 쪽' + (HALT51 ? ' · 사고팔기 멈춤(주문 1209-1418) — 들고 있는 수 · 「사고팔기를 멈춰서 팔지 않아요.」 · 파는 날 목록 0' : ''), JSON.stringify({got: gs.slice(0, 3), want: ws.slice(0, 3), hold: b.p2.hold, n: b.p2.n, ttl: b.p2.ttl, w: b.p2.w, halt: HALT51, diff: gs.findIndex((x, i) => x !== ws[i])}).slice(0, 700));
    { const wc = wantSell ? [...new Set(wantSell.C.map(c => '#/c/' + c.code))] : [], nC = wantSell ? wantSell.C.length : 0, dc = b.p2.dc; // 주문 1204-0557 — 88원 줄 밑으로 끝난 것 · 정한 날 시초가가 없던 것은 다음 장날 아침 9시 시초가에 마저 팖 · 회사마다 한 칸(값 낮은 것부터)
      check(!wantSell || (HALT51 ? !dc : nC ? !!dc && dc.n === String(nC) && dc.hd === '다음 장날 아침 9시 시초가에 마저 파는 것 ' + nC + '개' && JSON.stringify(dc.c) === JSON.stringify(wc)
          && JSON.stringify(dc.L) === JSON.stringify([...(wantSell.C.some(c => c.due === 'c') ? ['88원 줄 밑으로 끝난 것이에요.'] : []), ...(wantSell.C.some(c => c.due === 'd') ? ['정한 날에 9시 시초가가 없어 아직 못 판 것이에요.'] : []), ...(wantSell.C.some(c => c.due === 'v') ? ['「내릴 것 같다」를 눌러 다음 장날 파는 것이에요.'] : [])]) : !dc),
        W + width + ' 다)′ 팔 차례 — 다음 장날 아침 9시 시초가에 마저 파는 것(장부 팔 차례 표시 그대로 · ' + nC + '개 · 회사 ' + wc.length + '곳 · 값 낮은 것부터 · 주문 1204-0557)', JSON.stringify({want: wc.slice(0, 4), got: dc}).slice(0, 600)); }
    { const wy = wantSell ? wantSell.G.map(x => [x.k, String(x.n), x.base ?? '', x.dates.join(','), x.L.length + '곳 · 다음 장날이 ' + x.n + '일째', '왜 팔아요?', ...why51(x)].join('|')) : [];
      const gy = b.p2.G.map(x => [x.k, x.y?.days ?? '', x.y?.why ?? '', x.y?.buy ?? '', x.sub, x.y?.hd ?? '', ...(x.y?.L ?? [])].join('|')), dy = gy.findIndex((x, i) => x !== wy[i]);
      const yt = b.p2.yt, wt = wantSell ? how51(wantSell.rand, wantSell.basis) : [];
      check(!wantSell || (HALT51 ? !yt && !b.p2.G.length && fall51.ok && wantSell.cut === 88 : JSON.stringify(gy) === JSON.stringify(wy) && fall51.ok && wantSell.cut === 88 && b.p2.ttl.some(x => x === '장날 한 시간마다 값을 봐요. 산 값보다 12프로 내려가면 바로 팔아요. 오른 뒤 가장 높았던 값보다 5프로 내려가도 바로 팔아요. 파는 날이 오기 전이라도 그때 팔아요.') /* 새 파는 법(주문 1207-2144) */ && b.p2.ttl.some(x => /다음 장날이 파는 날이에요\. 그날 아침 9시 시초가로 팔아요\.$/.test(x)) && !b.p2.ttl.some(x => /88원 아래/.test(x))
          && (wantSell.n ? !!yt && yt.hd === '파는 날은 이렇게 정했어요' && JSON.stringify(yt.L) === JSON.stringify(wt) && yt.rand === String(wantSell.rand) && yt.a.length === 1 && yt.a[0][0] === '#/l/d' && yt.a[0][1] >= 47.5 : !yt)),
        W + width + ' 사) 팔 차례 「왜 팔아요?」(주문 1129-0724) — 목록 위 「파는 날은 이렇게 정했어요」(셈 쪽 고리 48 넘게) · 꾀 묶음마다 산 날 · 다음 장날이 며칠째 · 그 날수가 나온 까닭(장부 자료로 따로 만든 글 그대로 · 묶음 ' + (wantSell ? wantSell.G.length : 0) + ') · 글의 날수가 분석 fall36-v1 과 맞음 · 88원 이하',
        JSON.stringify({got: dy >= 0 ? gy[dy] : null, want: dy >= 0 ? wy[dy] : null, diff: dy, fall: fall51.bad.slice(0, 3), ttl: b.p2.ttl, yt, wt}).slice(0, 900)); }
    check(!BAN51.test(b.text) && !b.junk && b.fsMin >= 16.95 && b.over <= 0 && !errs.length, W + width + ' 라) 낱말 매수 · 매도 · 추천 · 사라 0 · 이상한 글(null 따위) 0 · 글 17 넘게 · 넘침 0 · 오류 0', JSON.stringify({ban: (b.text.match(BAN51) ?? [])[0] ?? null, junk: b.junk, fs: b.fsMin, over: b.over, errs: errs.slice(0, 2)}));
    await ctx.close();
  }
  { const ctx = await browser.newContext({viewport: {width: 375, height: 812}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx);
    const p = await ctx.newPage(); await open(p, '#/'); await p.waitForTimeout(800);
    const hd = await p.evaluate(() => { const m = document.querySelector('#su .sj-top summary.sj-menub'), g = document.querySelector('#su .sj-top a.sj-gift'), r = m?.getBoundingClientRect(), q = g?.getBoundingClientRect();
      return {m: r ? [Math.round(r.left), Math.round(r.right), Math.round(r.width), Math.round(r.height)] : null, g: q ? [Math.round(q.right), Math.round(q.width), Math.round(q.height)] : null, vw: innerWidth, over: document.documentElement.scrollWidth - innerWidth}; });
    check(!!hd.m && hd.m[1] <= hd.vw && hd.m[0] >= 0 && hd.m[2] >= 47.5 && hd.m[3] >= 47.5 && !!hd.g && hd.g[1] >= 47.5 && hd.g[0] <= hd.m[0] + 1 && hd.over <= 0, W + '375 마) 첫 쪽 머리 줄 「⋯」가 화면 안(사장님 16:09 사진 — 오른쪽 끝 잘림) · 48 넘게 · 금빛 선물 그대로 · 넘침 0', JSON.stringify(hd));
    await ctx.close(); }
}
{ // 52 주문 1129-1955(사장님 2026-11-29(서울) 19:55 승인 — 첫 쪽 「서른여섯 꾀」를 꾀 탭으로 · 처음 쪽은 휴대폰 두 화면 · 「사기 전에 멈춤」을 첫 화면 맨 위 · 글씨 크기 넷 · 글 색 넷)
  //   390 × 844 첫 쪽: 길이(문서 · 몸 가운데 긴 것) 1688 안(두 화면) · 보이는 글(머리 줄 · 본문 · 아래 단추 · 탭 · 닫힌 서랍 안은 안 셈) 글씨 크기 28 · 22 · 19 · 17 넷뿐 · 글 색 넷 안 · 멈춤 칸 윗변이 첫 화면 안 · 격언보다 위 · 표지 · 형세 · 서른여섯 꾀 칸 0
  //   꾀 탭(#/k): 형세 칸이 차례 몸(요즘 많이 오른 차례 · 없으면 여섯 묶음) 바로 아래 · 꾀 칸 자료가 맞으면 형세 → 꾀 칸(꾀 셋) → 「여러 꾀가 고른 회사」 · 자료가 없으면 꾀 칸 0 · 꾀 서른여섯 줄은 그대로
  const W = '52 ', F4 = [17, 19, 22, 28];
  const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
  await QUIET(ctx);
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
  await open(p, '#/'); await p.waitForFunction(() => !document.querySelector('#su main.sj-page[data-wait]'), null, {timeout: 15000}).catch(() => {}); await p.waitForTimeout(600); // 꾀 자료로 채운 뒤에 잼
  const v = await p.evaluate(async () => {
    await (document.fonts?.ready ?? Promise.resolve()); scrollTo(0, 0);
    const root = document.getElementById('su'), main = root?.querySelector('main.sj-page[data-page="sonja"]');
    const vis = el => { if (el.closest('details:not([open]) > :not(summary)')) return false; if (typeof el.checkVisibility === 'function' && !el.checkVisibility({visibilityProperty: true})) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; }; // 닫힌 서랍 안은 안 보임(크롬은 그 자리도 셈)
    const own = el => [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.nodeValue).join('').replace(/\s+/g, ' ').trim();
    const texts = root ? [...root.querySelectorAll('*')].filter(el => !el.closest('svg') && own(el) && vis(el)) : [] /* 그림(svg) 속 글은 뺌 */, F = new Map(), C = new Map(), tag = el => (el.className?.baseVal ?? el.className ?? el.tagName) + ' 「' + own(el).slice(0, 12) + '」';
    for (const el of texts) { const s = getComputedStyle(el), f = Math.round(parseFloat(s.fontSize) * 100) / 100; if (!F.has(f)) F.set(f, [0, tag(el)]); F.get(f)[0]++; if (!C.has(s.color)) C.set(s.color, [0, tag(el)]); C.get(s.color)[0]++; }
    const jst = main?.querySelector(':scope > section.sj-jst'), mind = main?.querySelector(':scope > section.sj-mind'), rj = jst?.getBoundingClientRect(), rm = mind?.getBoundingClientRect();
    const taps = main ? [...main.querySelectorAll('a[href], button, summary, input, select, [role=button]')].filter(vis).length : -1; // 본문에 보이는 누르는 곳(주문 1129-2304 「열 개 안」 · 닫힌 서랍 안은 안 셈 · 머리 줄 · 탭 · 이야기 막대는 모든 쪽 같은 길이라 뺌)
    const k3 = main?.querySelector(':scope > section.sj-jkk > div.sj-jk3'), j3 = [...(main?.querySelectorAll(':scope > details.sj-jmore > section.sj-j3 li.sj-j3i') ?? [])].map(li => li.getAttribute('data-k')); // 오늘의 꾀 칸 안 덜 잃은 꾀 셋 이름(주문 1129-2307)
    const jk3 = k3 ? {wait: k3.hasAttribute('data-wait'), head: own(k3.querySelector(':scope > p.sj-jk3k') ?? k3), ks: [...k3.querySelectorAll('li.sj-jk3i')].map(li => li.getAttribute('data-k')), names: [...k3.querySelectorAll('li.sj-jk3i b.sj-jk3t')].map(own), nums: [...k3.querySelectorAll('li.sj-jk3i .sj-jk3n')].map(own), tap: k3.querySelectorAll('a, button, summary, input').length, shown: vis(k3)} : null;
    return {taps, jk3, j3, main: !!main, H: Math.max(document.documentElement.scrollHeight, document.body.scrollHeight), vh: innerHeight, n: texts.length,
      fonts: [...F.entries()].map(([f, [k, t]]) => [f, k, t]), colors: [...C.entries()].map(([c, [k, t]]) => [c, k, t]),
      jstTop: rj ? Math.round(rj.top + scrollY) : null, mindTop: rm ? Math.round(rm.top + scrollY) : null,
      gone: document.querySelectorAll('#su main.sj-page > section.sj-cover, #su main.sj-page > section.sj-sun, #su main.sj-page > section.sj-s36, #su .sj-cover, #su img.sj-art, #su li.sj-tk').length};
  });
  R.m.home1955 = {H: v.H, fonts: v.fonts.map(x => x[0]), colors: v.colors.map(x => x[0]), jstTop: v.jstTop, mindTop: v.mindTop};
  check(v.main && v.H <= 1688, W + '처음 쪽 휴대폰 두 화면 안(390 × 844 · 길이 1688 안 · 주문 1129-1955)', String(v.H));
  check(v.n > 0 && v.fonts.every(([f]) => F4.some(x => Math.abs(f - x) < 0.05)), W + '처음 쪽 글씨 크기 넷뿐 — 큰 제목 28 · 작은 제목 22 · 본문 19 · 작은 글 17(머리 줄 · 아래 단추 · 탭까지 · 닫힌 서랍 안은 뺌 · 주문 1129-1955)', JSON.stringify(v.fonts.filter(([f]) => !F4.some(x => Math.abs(f - x) < 0.05))).slice(0, 400) + ' · 모두 ' + v.fonts.map(x => x[0]).join(' '));
  check(v.n > 0 && v.colors.length <= 4, W + '처음 쪽 글 색 넷 안 — 검정 · 회색 · (오름 빨강 · 내림 파랑) · 어두운 단추 위 흰 글도 한 색으로 셈(주문 1129-1955)', JSON.stringify(v.colors).slice(0, 400));
  check(v.jstTop != null && v.mindTop != null && v.jstTop >= 0 && v.jstTop < v.vh && v.jstTop < v.mindTop, W + '「사기 전에 멈춤」 윗변이 첫 화면 안 · 격언보다 위(주문 1129-1955 · 1130-1243 사장님 13:23 「어 맞아」 — 그림 카드 바로 아래 첫 화면 안)', JSON.stringify({top: v.jstTop, mind: v.mindTop, vh: v.vh}));
  check(v.gone === 0, W + '처음 쪽 표지 · 형세 · 서른여섯 꾀 칸 0(꾀 탭으로 옮김 · 주문 1129-1955)', String(v.gone));
  check(v.taps >= 0 && v.taps <= 10, W + '처음 쪽 본문에 보이는 누르는 곳 열 개 안(주문 1129-2304 · 닫힌 서랍 안 · 머리 줄 · 탭 · 이야기 막대는 뺌)', String(v.taps));
  { const K = v.jk3, J = v.j3, names = K ? K.ks.map(x => S36C.NAME?.[x] ?? null) : []; // 오늘의 꾀 칸 안 덜 잃은 꾀 셋 이름 = 「오늘 더 보기」 덜 잃은 꾀 칸과 같은 셋 · 같은 차례 · 글만(누르는 곳 0)
    check(J.length ? !!K && !K.wait && K.shown && K.head === '덜 잃은 꾀 셋' && JSON.stringify(K.ks) === JSON.stringify(J) && K.names.length === J.length && K.names.every((t, i) => t === names[i]) && K.nums.join() === J.map((_, i) => String(i + 1)).join() && K.tap === 0 : !K || K.wait === false,
      W + '오늘의 꾀 칸 안 덜 잃은 꾀 셋 이름 — 「오늘 더 보기」 칸과 같은 셋 · 같은 차례 · 이름은 서른여섯 꾀 이름 · 글만(누르는 곳 0) · 자료가 없으면 빈 칸 없음(주문 1129-2307 · 1117-1859 「병법 3가지를 첫 페이지에 잘 보이게」)', JSON.stringify({K, J}).slice(0, 400)); }
  // 꾀 탭 — 자료가 맞는지는 이 검사가 따로 봄(su21.json s36n 서른여섯 · su21-s36.json 꼴 · 판 날 같음 · 바탕 글 아님)
  const ok52 = SN0 && !!G0 && !G0.fallback && G0.schema === 'su21-s36-1' && Array.isArray(G0.kinds) && G0.kinds.length === 36 && !!G0.lists && typeof G0.lists === 'object' && G0.asOf?.board === T0?.asOf?.board;
  await open(p, '#/k');
  if (ok52) await p.waitForFunction(() => document.querySelector('#su main.sj-page > section.sj-s36:not(.sj-wait)'), null, {timeout: 15000}).catch(() => {});
  const k = await p.evaluate(() => { const m = document.querySelector('#su main.sj-page[data-page="kkoes"]'), sun = m?.querySelector(':scope > section.sj-sun'), s36 = m?.querySelector(':scope > section.sj-s36'), body = m ? [...m.querySelectorAll(':scope > section.sj-krank, :scope > section.sj-kset')] : [];
    return {page: !!m, sun: m ? m.querySelectorAll(':scope > section.sj-sun').length : 0, s36: m ? m.querySelectorAll(':scope > section.sj-s36').length : 0, wait: !!s36?.classList.contains('sj-wait'), tk: s36 ? s36.querySelectorAll('li.sj-tk').length : 0,
      afterBody: !!sun && body.length > 0 && sun.previousElementSibling === body.at(-1), sunNext: sun?.nextElementSibling ? sun.nextElementSibling.tagName.toLowerCase() + '.' + [...sun.nextElementSibling.classList].join('.') : '',
      s36Next: s36?.nextElementSibling ? s36.nextElementSibling.tagName.toLowerCase() + '.' + [...s36.nextElementSibling.classList].join('.') : '', rows: m ? m.querySelectorAll('section.sj-krank li.sj-krr').length + m.querySelectorAll('section.sj-kset li.sj-kr').length : 0}; });
  check(k.page && k.sun === 1 && k.afterBody && k.rows === 36 && (ok52 ? k.s36 === 1 && !k.wait && k.tk === 3 && /\bsj-s36\b/.test(k.sunNext) && /\bsj-pkin\b/.test(k.s36Next) : k.s36 === 0 && /\bsj-pkin\b/.test(k.sunNext)) && !errs.length,
    W + '꾀 탭 — 형세 칸이 차례 몸 바로 아래 · ' + (ok52 ? '꾀 칸(꾀 셋 · 「서른여섯 꾀 모두 보기」) → 「여러 꾀가 고른 회사」' : '꾀 칸 자료가 없는 날은 꾀 칸 0 · 형세 → 「여러 꾀가 고른 회사」') + ' · 꾀 서른여섯 줄 그대로 · 오류 0(첫 쪽에서 옮김 · 지우지 않음 · 주문 1129-1955)', JSON.stringify({...k, ok52, errs: errs.slice(0, 2)}).slice(0, 500));
  await ctx.close();
}
{ // 53 주문 1130-0209(사장님 2026-11-30(서울) 02:09 「어」 — 「⋯」 안에 숨어 있던 「글씨 크게」 · 「읽어 주기」를 맨 위로 · 잡스 판 서른여섯 18번) · 셋째 「업데이트」(주문 1214-1007 · 81 이 따로 잼)
  //   첫 쪽 · 꾀 탭 · 기록: 머리 줄 바로 아래 도구 줄(div.sj-tbar) — 단추 둘(글씨 크게 · 읽어 주기 · 48 넘게 · 17) · 머리 줄은 한 줄 그대로(72 안) · 「⋯」 안에는 찾기 · 천사만
  //   「글씨 크게」를 누르면 한 단 크게(html.su-lg · 눌림 표시) · 다시 누르면 그대로 · 「왜 사?」 물음 쪽은 첫 화면에 답이 다 보여야 해서 도구 줄 없음(주문 1120-0001)
  const W = '53 ';
  const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
  await QUIET(ctx);
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
  for (const hash of ['#/', '#/k', '#/l/a']) {
    await open(p, hash); await p.waitForTimeout(400);
    const v = await p.evaluate(() => {
      const top = document.querySelector('#su > header.sj-top'), bar = document.querySelector('#su > div.sj-tbar'), bs = bar ? [...bar.querySelectorAll(':scope > button.sj-tb')] : [];
      const box = e => { const r = e.getBoundingClientRect(); return {t: (e.textContent ?? '').trim(), w: Math.round(r.width), h: Math.round(r.height), fs: parseFloat(getComputedStyle(e).fontSize), label: e.getAttribute('aria-label') ?? ''}; };
      return {bar: !!bar, after: !!bar && bar.previousElementSibling === top, n: document.querySelectorAll('#su > div.sj-tbar').length, bs: bs.map(box), topH: Math.round(top?.getBoundingClientRect().height ?? 0),
        menu: [...document.querySelectorAll('#su > header.sj-top details.sj-menu .sj-tools > *')].map(e => (e.textContent ?? '').replace(/\s+/g, '').trim()), menuOld: document.querySelectorAll('#su > header.sj-top details.sj-menu .sj-bigtext, #su > header.sj-top details.sj-menu .sj-saytop').length,
        over: document.documentElement.scrollWidth - innerWidth};
    });
    check(v.bar && v.after && v.n === 1 && v.bs.length === 3 && v.bs[0].t === '글씨 크게' && v.bs[1].t === '읽어 주기' && v.bs[2].t === '업데이트' && v.bs.every(b => b.w >= 47.5 && b.h >= 47.5 && b.fs >= 16.95) && v.topH <= 72 && v.menuOld === 0 && JSON.stringify(v.menu) === JSON.stringify(['찾기', '천사↗']) && v.over <= 0,
      W + hash + ' 머리 줄 바로 아래 도구 줄 — 「글씨 크게」 · 「읽어 주기」 · 「업데이트」(주문 1214-1007 · 48 넘게 · 17) · 머리 줄 한 줄(72 안) · 「⋯」 안은 찾기 · 천사만(주문 1130-0209)', JSON.stringify(v).slice(0, 400));
  }
  await open(p, '#/'); await p.waitForTimeout(400);
  const lg0 = await p.evaluate(() => document.documentElement.classList.contains('su-lg'));
  await p.click('#su > div.sj-tbar button.sj-bigtext');
  const lg1 = await p.evaluate(() => ({on: document.documentElement.classList.contains('su-lg'), pr: document.querySelector('#su > div.sj-tbar button.sj-bigtext')?.getAttribute('aria-pressed')}));
  await p.click('#su > div.sj-tbar button.sj-bigtext');
  const lg2 = await p.evaluate(() => document.documentElement.classList.contains('su-lg'));
  check(lg1.on === !lg0 && lg1.pr === String(!lg0) && lg2 === lg0, W + '「글씨 크게」 — 누르면 한 단 크게(html.su-lg · 눌림 표시) · 다시 누르면 그대로', JSON.stringify({lg0, lg1, lg2}));
  await open(p, '#/q'); await p.waitForTimeout(400);
  const q = await p.evaluate(() => ({quiz: !!document.querySelector('#su main.sj-page[data-q]'), bar: document.querySelectorAll('#su > div.sj-tbar').length}));
  check(!q.quiz || q.bar === 0, W + '「왜 사?」 물음 쪽은 도구 줄 없음(첫 화면에 답이 다 보여야 · 주문 1120-0001)', JSON.stringify(q));
  check(!errs.length, W + '쪽 오류 0', errs.join(' | ').slice(0, 300));
  await ctx.close();
}
{ // 54 주문 1130-1243(사장님 2026-11-30(서울) 12:43 지인 두 분 제안 · 13:23 「어 맞아」 — 첫 화면 「오늘의 꾀」 그림 카드 맨 위 · 멈춤 칸 바로 아래 · 시장 값 둘)
  //   가) main 둘째 = section.sj-jkk.sj-jpic 하나 · 위아래 변이 첫 화면(844) 안 · 꾀 그림 svg role=img · 이름표 · 그림 속 글(text) 0
  //   나) 꾀가 고른 회사 = 꾀 칸 자료(su21-s36.json lists[꾀] 첫 회사 · line 마지막 값 · 그 앞날 값) — 「오늘 더 보기」 오늘의 기업과 같은 회사 · 자료가 없으면 까닭 한 줄(억지로 채우지 않음)
  //   다) 카드 글에 쓰지 않는 말 0(화면 낱말 · 「%」 · 영어 글자 · 한자 · 회사 이름 칸은 뺌) · 「사고팔기를 권하지 않아요」 한 줄 · 누르는 곳은 「이 꾀 보기」 하나
  //   라) 빨강 0 — 카드와 시장 칸의 글 · 칠 · 테 · 바탕 모두(그림 svg 속 칠까지) · 내린 값만 파랑
  //   마) 지금 시장 값 둘 = su21.json now(소수 둘째 자리 · 「어제보다 ○ 올랐어요 · 내렸어요」 · 그날 값이 아니면 「○월 ○일 마지막 값이에요」) · 390 · 320 넘침 0 · 오류 0
  //   바) 주문 1130-1450(사장님 2026-11-30(서울) 14:50 「어제도 지금도 내리는 시장이에요 / 이거 정보가 틀렸러」 · 15:05 「그래 고쳐」) — 시장 모습 한 줄은 「한 달로 보면 …」(「지금도」 0 · 390 에서 한 줄)
  //       · 그날 하루 큰 회사 오르내림 한 줄 = su21.json sun.d1 을 따로 셈(열에 몇 · 그날이 오늘이 아니면 날짜) · 회사 값은 꾀 칸 자료 now(그때 값)가 있으면 그 값과 그 때(「오후 2시 1분 값 · 오늘 ○원」)
  const W = '54 ', KR = /^g(0[1-9]|[12]\d|3[0-6])$/;
  const T54 = await J('/su/data/su21.json').catch(() => null), G54 = await J('/su/data/su21-s36.json').catch(() => null);
  const ok54 = !!G54 && G54.schema === 'su21-s36-1' && Array.isArray(G54.kinds) && G54.kinds.length === 36 && !!G54.lists && typeof G54.lists === 'object' && G54.asOf?.board === T54?.asOf?.board && G54.kinds.every(k => (G54.lists[k] ?? []).length === T54?.s36n?.[k]);
  const fin54 = v => typeof v === 'number' && Number.isFinite(v), ixF54 = new Intl.NumberFormat('ko-KR', {minimumFractionDigits: 2, maximumFractionDigits: 2}), md54 = d => +d.slice(5, 7) + '월 ' + +d.slice(8, 10) + '일';
  const X54 = T54?.sun, okX54 = !!X54 && typeof X54.name === 'string' && typeof X54.land === 'string', today54 = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  const KN54 = ['', '하나가', '둘이', '셋이', '넷이', '다섯이', '여섯이', '일곱이', '여덟이', '아홉이'], hmW54 = hm => { const H = +hm.slice(0, 2), M = +hm.slice(3, 5); return (H < 12 ? '오전 ' : '오후 ') + (H % 12 === 0 ? 12 : H % 12) + '시' + (M ? ' ' + M + '분' : ''); };
  const d1W54 = (() => { const d = X54?.d1; if (!okX54 || !d || !Number.isInteger(d.n) || d.n < 30 || !Number.isInteger(d.up) || !Number.isInteger(d.dn) || d.up < 0 || d.dn < 0 || d.up + d.dn > d.n || typeof X54.day !== 'string') return '';
    const t = X54.day === today54, w = t ? '오늘은' : md54(X54.day) + '에는'; if (d.up + d.dn < d.n / 2) return w + ' 큰 회사 값이 거의 그대로' + (t ? '예요.' : '였어요.');
    const q = Math.round(10 * d.up / d.n); return w + (q >= 10 ? ' 큰 회사가 거의 다 올랐어요.' : q <= 0 ? ' 큰 회사 열에 하나도 안 올랐어요.' : ' 큰 회사 열에 ' + KN54[q] + ' 올랐어요.'); })();
  const NW54 = T54?.now, okN54 = !!NW54 && /^\d{4}-\d{2}-\d{2}$/.test(NW54.day ?? '') && /^\d{2}:\d{2}$/.test(NW54.hm ?? '') && !!NW54.index;
  const ixWant = okN54 ? ['KOSPI', 'KOSDAQ'].filter(s => fin54(NW54.index[s]?.price) && NW54.index[s].price > 0).map(s => { const v = NW54.index[s]; return [s === 'KOSPI' ? '코스피' : '코스닥', ixF54.format(v.price), v.today === false && typeof v.date === 'string' ? md54(v.date) + ' 마지막 값' : !fin54(v.change) ? '' : v.change > 0 ? ixF54.format(v.change) + ' 올랐어요' : v.change < 0 ? ixF54.format(-v.change) + ' 내렸어요' : '어제와 같아요']; }) : []; // 값 줄은 짧게(이름 · 값 · 오르내림 한 줄 — 온 문장 「어제보다 …」는 aria-label)
  for (const width of [390, 320]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx);
    const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    p.on('console', m => { if (m.type() === 'error' && !BG.hold(m)) errs.push(m.text().slice(0, 200)); });
    await open(p, '#/');
    await p.waitForFunction(() => { const s = document.querySelector('#su main > section.sj-jkk > .sj-jco'); return !!document.querySelector('#su main > section.sj-jkk') && (!s || !s.hasAttribute('data-wait')); }, null, {timeout: 20000}).catch(() => {});
    const g = await p.evaluate(() => {
      const txt = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), m = document.querySelector('#su main.sj-page[data-page="sonja"]'), c = m?.children[1], r = c?.getBoundingClientRect();
      const red = e => { const cs = getComputedStyle(e); return [cs.color, cs.fill, cs.stroke, cs.backgroundColor, cs.borderTopColor].some(x => { const q = /rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?/.exec(x ?? ''); return !!q && (q[4] == null || +q[4] > 0.05) && +q[1] > 170 && +q[2] < 90 && +q[3] < 90; }); };
      const ic = c?.querySelector(':scope > .sj-jkrow > svg.sj-jkic'), co = c?.querySelector(':scope > .sj-jco'), mk = m?.querySelector(':scope > div.sj-mkt');
      const clean = e => { if (!e) return ''; const k = e.cloneNode(true); for (const x of k.querySelectorAll('[data-proper], svg')) x.remove(); return txt(k); };
      const taps = c ? [...c.querySelectorAll('a[href], button, summary, input')].map(a => [a.getAttribute('href') ?? a.tagName, txt(a), Math.round(a.getBoundingClientRect().height)]) : [];
      return {is: !!c?.matches('section.sj-jkk.sj-jpic'), n: m ? m.querySelectorAll(':scope > section.sj-jkk').length : 0, top: r ? Math.round(r.top + scrollY) : null, bot: r ? Math.round(r.bottom + scrollY) : null, k: c?.dataset.k ?? null,
        icon: ic ? {role: ic.getAttribute('role'), label: ic.getAttribute('aria-label') ?? '', texts: ic.querySelectorAll('text').length, k: ic.dataset.k ?? null} : null,
        co: co ? {wait: co.hasAttribute('data-wait'), code: co.dataset.code ?? null, k: co.dataset.k ?? null, head: txt(co.querySelector('.sj-jcok')), name: txt(co.querySelector('.sj-jcon2')), won: txt(co.querySelector('.sj-jcow')), d: txt(co.querySelector('.sj-jcod')), chg: txt(co.querySelector('.sj-jcoc')), chgM: co.querySelector('.sj-jcoc')?.dataset.m ?? null, note: txt(co.querySelector('.sj-jcon')), dnBlue: [...co.querySelectorAll('.sj-jcoc[data-m="dn"]')].every(e => getComputedStyle(e).color === 'rgb(21, 101, 192)')} : null,
        ml: (e => e ? {t: txt(e), h: Math.round(e.getBoundingClientRect().height), next: e.nextElementSibling ? e.nextElementSibling.tagName.toLowerCase() + '.' + [...e.nextElementSibling.classList].join('.') : null} : null)(c?.querySelector(':scope > p.sj-jkyd')),
        d1: txt(c?.querySelector(':scope > p.sj-jkd1')), coAt: co?.dataset.at ?? null, coRows: co ? [txt(co.querySelector(':scope > p.sj-jcor')), txt(co.querySelector(':scope > p.sj-jcos > .sj-jcow'))] : null, coH: co ? [...co.querySelectorAll(':scope > p')].map(e => Math.round(e.getBoundingClientRect().height)) : [],
        no: txt(c?.querySelector('.sj-jkno')), clean: clean(c), taps, red: [...(c ? [c, ...c.querySelectorAll('*')] : []), ...(mk ? [mk, ...mk.querySelectorAll('*')] : [])].filter(red).map(e => e.tagName + '.' + (e.className?.baseVal ?? e.className)).slice(0, 4),
        ix: [...(mk?.querySelectorAll(':scope > .sj-mktg > p.sj-mktc') ?? [])].map(e => [txt(e.querySelector('.sj-mktn')), txt(e.querySelector('.sj-mktv')), txt(e.querySelector('.sj-mktm'))]), ixDn: [...(mk?.querySelectorAll('.sj-mktm[data-m="dn"]') ?? [])].every(e => getComputedStyle(e).color === 'rgb(21, 101, 192)'),
        over: document.documentElement.scrollWidth - innerWidth, vh: innerHeight};
    });
    const k = KR.test(g.k ?? '') ? g.k : null, L = ok54 && k ? G54.lists[k] : null, c0 = Array.isArray(L) ? L.find(c => /^\d{6}$/.test(String(c?.code ?? '')) && typeof c?.name === 'string' && c.name.trim()) ?? null : null;
    const ln = c0 ? G54.line?.[c0.code] : null, cs = Array.isArray(ln?.c) ? ln.c.filter(v => fin54(v) && v > 0) : [], close = fin54(ln?.close) && ln.close > 0 ? ln.close : cs.at(-1) ?? null, prev = cs.length >= 2 ? cs.at(-2) : null;
    const NP54 = G54?.now, np54 = c0 && NP54 && NP54.p && typeof NP54.p === 'object' ? NP54.p[c0.code] : null; // 그때 값(주문 1130-1450 · 꾀 칸 자료 now · 판 날 뒤 그날)
    const at54 = fin54(np54) && np54 > 0 && close && /^\d{4}-\d{2}-\d{2}$/.test(NP54.day ?? '') && /^\d{2}:\d{2}$/.test(NP54.hm ?? '') && typeof ln?.date === 'string' && NP54.day > ln.date ? NP54 : null;
    const cur = at54 ? np54 : close, base = at54 ? close : prev, day54 = at54 ? at54.day : ln?.date, wd = day54 === today54 ? '오늘' : typeof day54 === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day54) ? md54(day54) + '에' : '그날'; // 때는 말 속에(주문 1130-1450 두 줄)
    const dWon = cur && base ? Math.round(cur) - Math.round(base) : null;
    const want = c0 && close ? {head: '꾀가 고른 회사', code: c0.code, name: c0.name.trim(), won: Math.round(cur).toLocaleString('ko-KR') + '원',
      d: '',
      chg: dWon == null ? '' : dWon > 0 ? wd + ' ' + dWon.toLocaleString('ko-KR') + '원 올랐어요.' : dWon < 0 ? wd + ' ' + (-dWon).toLocaleString('ko-KR') + '원 내렸어요.' : wd === '오늘' ? '오늘 값이 어제와 같아요.' : wd === '그날' ? '그날 값이 그대로였어요.' : wd + ' 값이 그대로였어요.', chgM: dWon == null ? null : dWon > 0 ? 'up' : dWon < 0 ? 'dn' : 'eq'}
      : {head: '오늘의 꾀가 고른 회사', note: !k ? '오늘의 꾀가 정해지면 그 꾀가 고른 회사를 여기에 보여 드려요.' : !ok54 ? '꾀가 고른 회사 자료가 아직 없어요. 억지로 채우지 않았어요.' : '오늘 이 꾀가 고른 회사가 없어요. 억지로 채우지 않았어요.'};
    check(g.is && g.n === 1 && g.top != null && g.top >= 0 && g.bot <= g.vh && (!k || (!!g.icon && g.icon.role === 'img' && g.icon.label.length > 0 && g.icon.texts === 0 && g.icon.k === k)) && g.over <= 0 && !errs.length,
      W + width + ' 가) 그림 카드 = 첫 쪽 둘째 칸(「오늘」 바로 아래) · 하나 · 위아래 변이 첫 화면 안 · 꾀 그림 role=img · 이름표 · 그림 속 글 0 · 넘침 0 · 오류 0', JSON.stringify({is: g.is, n: g.n, top: g.top, bot: g.bot, vh: g.vh, icon: g.icon, over: g.over, errs: errs.slice(0, 2)}));
    const coOk = !k ? !g.co || (g.co.note === want.note) : !!g.co && g.co.wait === false && g.co.head === want.head && g.co.k === k && (want.code ? g.co.code === want.code && g.co.name === want.name && g.co.won === want.won && g.co.d === want.d && g.co.chg === want.chg && g.co.chgM === want.chgM && g.co.dnBlue : g.co.code == null && g.co.note === want.note);
    check(coOk && (!at54 || g.coAt === at54.day + ' ' + at54.hm) && (!want.code || (!!g.coRows && g.coRows[1] === want.won && !g.coRows[0].replace(want.name, '').includes('원') && (width !== 390 || g.coH.every(x => x <= 32)))), W + width + ' 나) 그림 카드 안 「꾀가 고른 회사」 = 꾀 칸 자료(첫 회사 · 그때 값이 있으면 그 값과 때(주문 1130-1450) · 없으면 마지막 값 · 오르내린 원 · 내린 값만 파랑) · 자료가 없으면 「오늘의 꾀가 고른 회사」 머리와 까닭 한 줄', JSON.stringify({want, at: at54 ? [at54.day, at54.hm] : null, got: g.co, coAt: g.coAt}).slice(0, 500));
    check(!okX54 ? !g.ml && !g.d1 : !!g.ml && g.ml.t.startsWith('한 달로 보면 ') && g.ml.t.includes(X54.name) && !/지금/.test(g.ml.t) && (width !== 390 || g.ml.h <= 30) && g.d1 === d1W54 && (!d1W54 || g.ml.next === 'p.sj-jkd1'),
      W + width + ' 바) 시장 모습 한 줄 「한 달로 보면 …」(주문 1130-1450 — 한 달을 본 말 · 「지금」 0 · 390 에서 한 줄) · 바로 아래 그날 하루 한 줄 = su21.json sun.d1 따로 셈(열에 몇 · 오늘이 아니면 날짜)', JSON.stringify({ml: g.ml, d1: g.d1, want: d1W54, day: X54?.day, today: today54}));
    const words = screenHits(g.clean), bad = /%|[A-Za-z]|[一-鿿]|대박|목표가|원금 보장|수익/.test(g.clean);
    check(!words.length && !bad && g.no === '지난 기록이에요. 사고팔기를 권하지 않아요.' && g.taps.length === 1 && g.taps[0][1] === (k ? '이 꾀 보기' : '서른여섯 꾀 보기') && g.taps[0][2] >= 47.5,
      W + width + ' 다) 카드 글에 쓰지 않는 말 · 「%」 · 영어 · 한자 0 · 「지난 기록이에요. 사고팔기를 권하지 않아요.」 · 누르는 곳 「이 꾀 보기」 하나(48 넘게)', JSON.stringify({words, bad, no: g.no, taps: g.taps}).slice(0, 400));
    check(!g.red.length, W + width + ' 라) 빨강 0 — 그림 카드 · 지금 시장 칸의 글 · 칠 · 테 · 바탕(그림 속 칠까지)', JSON.stringify(g.red));
    check(JSON.stringify(g.ix) === JSON.stringify(ixWant) && g.ixDn, W + width + ' 마) 지금 시장 값 둘 = su21.json now(소수 둘째 자리 · 「232.87 올랐어요」 한 줄 · 그날 값이 아니면 「○월 ○일 마지막 값」) · 내린 값만 파랑 · 자료가 없으면 값 줄 0', JSON.stringify({want: ixWant, got: g.ix, dn: g.ixDn}).slice(0, 400));
    await ctx.close();
  }
}
{ // 56 주문 1130-1243(사장님 2026-11-30(서울) 12:43 「… 이제안대로 만들어야 하는데 정말 초 전문가 답게」 · 13:23 「어 맞아」) — 박승혁 님 「명심(원칙 · 용어 · 상식)」 메뉴 = 멈춤 탭 안 새 쪽 #/m(설계 docs/design/su-face-2026-11-30/prep36/C06 · B08 · D04 ④)
  //   가) #/m 이 열림 · 차례 = 머리 → 오늘의 명심 → 원칙 열 가지 → 낱말 찾기 → 초보 상식 → 우리가 하지 않는 일 → 끝 줄 · 켜진 탭 「멈춤」 하나 · 맨 위 갈래 줄 「왜 사? · 명심」(명심 켜짐 · 머리 줄 아래 · main 바로 위 · 48 · 17 넘게)
  //   나) 글 17 넘게(서랍을 열어도) · 누르는 곳 48 넘게 · 가로 넘침 0(390 · 320 · 320 큰 글씨) · 쓰지 않는 말 0 · 한자 · 영어 글자 · 「%」 · 「수익」 0(속담 · 찾은 어려운 말 같은 남의 글 data-proper 빼고) · 빨강 글 0 · 쪽 규칙(pageRules)
  //   다) 오늘의 명심 = 자료 날짜(su21.json asOf.board · 휴대폰 시계 아님)의 한 해 몇째 날 n — n 을 3으로 나눈 나머지 0 원칙 · 1 낱말 · 2 상식 · 그 갈래 차례 = n 을 3으로 나눈 몫 % 갈래 수(원칙은 8 · 9 뺀 여덟 · 낱말은 쪽의 가나다 단추 차례 · 상식은 쪽의 카드 차례) — 이 검사가 따로 셈 · 카드 한 꼴(이름표 17 · 큰 한 줄 22 · 풀이 19 · 단추 하나 48)
  //   라) 원칙 열 가지 = 속담 열 줄 글자 그대로(su-mind-core.js MIND10 · 짝 손자병법 말) · 초보 상식 셋 = 알아 둘 것 · 까닭 · 해 보는 법 — 문장마다 사이트의 「왜 사?」 글(/su/su-why.js 를 받아 맞댐)에 그대로 있음 · 카드 안 단추 0 · 셋 아래 「왜 사?」 단추 하나
  //      · 우리가 하지 않는 일 넷 = 첫 쪽과 같은 글 · 낱말 단추 가나다 · 옛 수르 말 0
  //   마) 낱말 찾기(390) — 「코스피」 = 쉬운 말 사전 뜻 · 「종가」 = 「그날 마지막 값」(사전 EASY) · 없는 말 = 「찾는 낱말이 없어요」 · 「돈」 = 낱말 넷만 남김 · 단추 「꾀」를 누르면 그 뜻
  //   바) 「왜 사?」 첫 물음 쪽 맨 위 같은 갈래 줄(「왜 사?」 켜짐) · 「명심」을 누르면 #/m · 둘째 물음부터는 줄 없음(답 셋이 첫 화면 안 그대로 · 주문 1120-0001)
  //   사) 영어판(?hl=en) #/m — 한국어 글 0(속담 · 손자병법 말까지 · 회사 이름 같은 data-proper 는 빼고) · 낱말 찾기는 영어 글로도(「kospi」) · 뜻도 영어 · 쪽 이름 영어
  const W = '56 ', ORDER56 = ['sj-ph', 'sj-mtoday', 'sj-mrule', 'sj-mword', 'sj-mbasic', 'sj-mnot', 'sj-end'];
  const NOT4_56 = ['사고팔기를 권하지 않아요.', '앞날을 맞히지 않아요.', '날마다 오라고 주는 상이 없어요.', '「왜 사?」 답과 사고판 기록은 이 휴대폰에만 남아요.']; // 첫 쪽 ㊿ 과 같은 넷
  const BIG56 = ['많이 알수록 덜 무서워요', '오래 둘 돈이면 기다릴 수 있어요', '여러 회사에 나눠 넣으면 덜 위험해요']; // 초보 상식 셋 큰 한 줄(「왜 사?」 2 · 9 · 11번 물음의 풀이 글 · 주문 1130-1243 알려 주는 말)
  const WHYJS56 = await fetchJSON(base + '/su/su-why.js', '/su/su-why.js', {as: 'text'}).catch(() => ''); // 「왜 사?」 글(사이트가 지금 보내는 파일 그대로 — 상식 문장마다 이 안에 있어야 함 · 새 주장 0)
  const sents56 = (...xs) => xs.flatMap(x => String(x ?? '').split(/(?<=[.?!])\s+/)).map(x => x.trim()).filter(Boolean);
  const OLD56 = ['꽃', '싹', '대장', '급등', '포모지수', '몬테카를로', '소거'];
  const [MC56, WD56] = await Promise.all([import('../../../site/su/su-mind-core.js'), import('../../../site/su/su-word.js')]); // 속담 · 쉬운 말 사전(글만 든 파일)
  const GL56 = new Map(WD56.GLOSS), EZ56 = new Map(WD56.EASY);
  const T56 = await J('/su/data/su21.json').catch(() => null), day56 = typeof T56?.asOf?.board === 'string' ? T56.asOf.board : null;
  const n56 = (() => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(day56 ?? '')); return m ? Math.round((Date.UTC(+m[1], +m[2] - 1, +m[3]) - Date.UTC(+m[1], 0, 1)) / 864e5) + 1 : null; })(); // 한 해 몇째 날(화면 코드 dayNo 를 쓰지 않고 따로 셈)
  const kind56 = ['rule', 'word', 'basic'][(n56 ?? 0) % 3], q56 = Math.floor((n56 ?? 0) / 3);
  const look56 = p => p.evaluate(async () => {
    await (document.fonts?.ready ?? Promise.resolve());
    const root = document.getElementById('su'), M = root?.querySelector(':scope > main.sj-page[data-page="mind"]'), t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim();
    const vis = el => { if (el.closest('details:not([open]) > :not(summary)')) return false; for (let x = el; x && x !== document.body; x = x.parentElement) { const s = getComputedStyle(x); if (s.display === 'none' || s.visibility === 'hidden') return false; } const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    const shut = M ? [...M.querySelectorAll('details:not([open])')] : []; shut.forEach(d => { d.open = true; }); // 눌러야 보이는 글(짝 말 · 답 셋)도 17 · 48 넘게
    const tiny = [], small = [], red = [];
    if (root) { const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); for (let n = tw.nextNode(); n; n = tw.nextNode()) { const s = n.nodeValue.trim(), pe = n.parentElement; if (!s || !pe || pe.closest('svg') || !vis(pe)) continue; const cs = getComputedStyle(pe), f = parseFloat(cs.fontSize); if (f < 16.95) tiny.push(s.slice(0, 16) + ' ' + f); const m = /rgba?\((\d+), (\d+), (\d+)/.exec(cs.color); if (m && +m[1] > 170 && +m[2] < 90 && +m[3] < 90) red.push(s.slice(0, 16)); } }
    for (const a of root?.querySelectorAll('a[href], button, summary, input') ?? []) { if (!vis(a)) continue; const r = a.getBoundingClientRect(); if (r.width < 47.5 || r.height < 47.5) small.push((t(a) || a.getAttribute('aria-label') || a.tagName).slice(0, 16) + ' ' + Math.round(r.width) + '×' + Math.round(r.height)); }
    const c = M ? M.cloneNode(true) : null; for (const e of c?.querySelectorAll('[data-proper], svg, [aria-hidden="true"]') ?? []) e.remove();
    const text = c ? c.textContent.replace(/\s+/g, ' ') : '', attrs = M ? [...M.querySelectorAll('[aria-label], [placeholder]')].flatMap(e => [e.getAttribute('aria-label') ?? '', e.getAttribute('placeholder') ?? '']).join(' ') : '';
    shut.forEach(d => { d.open = false; });
    const sn = root?.querySelector(':scope > nav.sj-stopnav'), sb = [...(sn?.querySelectorAll('a.sj-stopb') ?? [])], top = root?.querySelector(':scope > header.sj-top');
    const today = M?.querySelector(':scope > section.sj-mtoday'), card = today?.querySelector(':scope > .sj-mcard'), fs = e => (e ? parseFloat(getComputedStyle(e).fontSize) : 0), hh = e => (e ? Math.round(e.getBoundingClientRect().height) : 0);
    const act = card ? [...card.querySelectorAll('a[href], button, summary')] : [];
    return {page: !!M, kids: M ? [...M.children].map(e => [...e.classList].find(x => /^sj-(ph|mtoday|mrule|mword|mbasic|mnot|end)$/.test(x)) ?? e.tagName.toLowerCase() + '.' + e.className) : [],
      tabs: [...(root?.querySelectorAll('nav.sj-tabs a.sj-tab') ?? [])].map(a => ({t: t(a.querySelector('span')), on: a.getAttribute('aria-current') === 'page'})),
      sub: sn ? {n: root.querySelectorAll('nav.sj-stopnav').length, t: sb.map(t), href: sb.map(a => a.getAttribute('href')), on: sb.filter(a => a.getAttribute('aria-current') === 'page').map(t), main: sn.nextElementSibling === M, under: !!top && sn.getBoundingClientRect().top >= top.getBoundingClientRect().bottom - 1, h: sb.map(hh), fs: sb.map(fs)} : null,
      tiny, small, red, over: document.documentElement.scrollWidth - innerWidth, text, attrs,
      today: card ? {kind: today.dataset.kind, i: Number(today.dataset.i), n: today.dataset.n ?? '', label: t(card.querySelector('.sj-mck > span')), big: t(card.querySelector('.sj-mcb')), mean: t(card.querySelector('.sj-mcx')),
        fs: [fs(card.querySelector('.sj-mck > span')), fs(card.querySelector('.sj-mcb')), fs(card.querySelector('.sj-mcx'))], act: act.length, actH: act.map(hh), inFirst: card.getBoundingClientRect().top + scrollY < innerHeight} : null,
      rules: [...(M?.querySelectorAll(':scope > section.sj-mrule li.sj-mri') ?? [])].map(li => ({n: li.dataset.n, say: t(li.querySelector('.sj-mrm')), more: t(li.querySelector('.sj-mrx')), q: t(li.querySelector('blockquote p')), pr: !!li.querySelector('.sj-mrt[data-proper]')})),
      words: [...(M?.querySelectorAll(':scope > section.sj-mword button.sj-mwb') ?? [])].map(b => b.dataset.w ?? ''),
      basics: [...(M?.querySelectorAll(':scope > section.sj-mbasic li.sj-mbi') ?? [])].map(li => ({big: t(li.querySelector('.sj-mcb')), text: t(li.querySelector('.sj-mcx')), acts: li.querySelectorAll('a[href], button, summary').length})),
      ask: M?.querySelector(':scope > section.sj-mbasic > a.sj-mgo')?.getAttribute('href') ?? null, askN: M?.querySelectorAll(':scope > section.sj-mbasic a[href], :scope > section.sj-mbasic button').length ?? 0,
      not4: [...(M?.querySelectorAll(':scope > section.sj-mnot ul.sj-mnl > li') ?? [])].map(t),
      inp: (() => { const i = M?.querySelector('input.sj-mwi'); return i ? {h: hh(i), fs: fs(i)} : null; })()};
  });
  for (const [width, big] of [[390, false], [320, false], [320, true]]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx);
    if (big) await ctx.addInitScript(() => { try { localStorage.setItem('su-big-text', '1'); } catch { /* 저장소 없음 */ } });
    const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    const tag = W + width + (big ? ' 큰 글씨' : '') + ' ';
    await open(p, '#/m'); await p.waitForSelector('#su main.sj-page[data-page="mind"]', {timeout: 15000}).catch(() => {});
    const v = await look56(p), lg = await p.evaluate(() => document.documentElement.classList.contains('su-lg'));
    check(v.page && JSON.stringify(v.kids) === JSON.stringify(ORDER56) && (!big || lg), tag + '가) #/m 명심 쪽 — 머리 → 오늘의 명심 → 원칙 열 가지 → 낱말 찾기 → 초보 상식 → 우리가 하지 않는 일 → 끝 줄', JSON.stringify({kids: v.kids, lg}));
    check(v.tabs.length === 9 && v.tabs.filter(x => x.on).length === 1 && v.tabs.find(x => x.on)?.t === '멈춤', tag + '가) 켜진 탭 「멈춤」 하나(탭 아홉 그대로)', JSON.stringify(v.tabs));
    check(!!v.sub && v.sub.n === 1 && JSON.stringify(v.sub.t) === JSON.stringify(['왜 사?', '명심']) && v.sub.href[0] === '#/q/all' && v.sub.href[1] === '#/m' && JSON.stringify(v.sub.on) === JSON.stringify(['명심']) && v.sub.main && v.sub.under && v.sub.h.every(x => x >= 48) && v.sub.fs.every(x => x >= 16.95),
      tag + '가) 맨 위 갈래 줄 「왜 사? · 명심」 — 명심 켜짐 · 머리 줄 아래 · main 바로 위 · 48 · 17 넘게(C06 ①)', JSON.stringify(v.sub));
    check(!v.tiny.length && !v.small.length && v.over <= 0 && !v.red.length, tag + '나) 글 17 넘게(서랍을 열어도) · 누르는 곳 48 넘게 · 가로 넘침 0 · 빨강 글 0', JSON.stringify({tiny: v.tiny.slice(0, 4), small: v.small.slice(0, 4), over: v.over, red: v.red.slice(0, 3)}));
    const words56 = [...screenHits(v.text), ...ruinHits(v.text).map(x => x.word), ...screenHits(v.attrs)];
    check(!words56.length && !/[㐀-鿿豈-﫿]/.test(v.text + v.attrs) && !/[A-Za-z]/.test(v.text + v.attrs) && !(v.text + v.attrs).includes('%') && !/수익|대박|목표가|원금 보장|미래 전망|오를 것/.test(v.text), tag + '나) 쓰지 않는 말 0 · 한자 · 영어 글자 · 「%」 · 「수익」 0(남의 글 data-proper 빼고 · 이름표 글까지)',
      JSON.stringify({words56, han: (v.text.match(/[㐀-鿿]/g) ?? []).slice(0, 3), en: (v.text + v.attrs).match(/[A-Za-z]+/g)?.slice(0, 3) ?? []}));
    { const D = v.today, R8 = v.rules.filter(r => !['8', '9'].includes(r.n)), pool = kind56 === 'rule' ? R8.map(r => [r.say, r.more]) : kind56 === 'word' ? v.words.map(w => [w, null]) : v.basics.map(b => [b.big, b.text]), i = pool.length ? q56 % pool.length : -1;
      const okBody = !!D && i >= 0 && D.kind === kind56 && D.i === i && D.big === pool[i][0] && (pool[i][1] == null || D.mean === pool[i][1]) && D.mean.length > 0 && D.label === ({rule: '원칙', word: '낱말', basic: '상식'})[kind56] && D.n === (n56 == null ? '' : String(n56))
        && (kind56 !== 'word' || D.mean === (GL56.get(D.big) ?? D.mean)) && D.act === 1 && D.actH.every(x => x >= 48) && D.fs[0] >= 16.95 && D.fs[1] >= D.fs[2] && D.fs[2] >= D.fs[0] && D.inFirst;
      check(okBody, tag + '다) 오늘의 명심 = 자료 날짜 ' + (day56 ?? '없음') + '(한 해 ' + (n56 ?? '?') + '째 날) → ' + ({rule: '원칙', word: '낱말', basic: '상식'})[kind56] + ' ' + (i + 1) + '번째 — 이 검사가 따로 셈 · 카드 한 꼴(이름표 · 큰 한 줄 · 풀이 · 단추 하나 48) · 첫 화면 안', JSON.stringify({D, want: pool[i] ?? null, i}).slice(0, 500)); }
    const MIND56 = MC56.MIND10;
    check(v.rules.length === 10 && v.rules.every((r, k) => r.n === String(MIND56[k].n) && r.say === MIND56[k].say && r.more === MIND56[k].more && r.q === '「' + MIND56[k].quote + '」' && r.pr)
      && JSON.stringify(v.basics.map(b => b.big)) === JSON.stringify(BIG56) && v.basics.every(b => b.acts === 0 && b.text.length > 0 && sents56(b.big + '.', b.text).every(x => WHYJS56.includes(x))) && /^#\/q(\/[0-9A-Z]{6})?$/.test(v.ask ?? '') && v.askN === 1 && JSON.stringify(v.not4) === JSON.stringify(NOT4_56)
      && v.words.length >= 20 && v.words.every((w, k) => !k || v.words[k - 1] < w) && ['꾀', '덜 잃은 꾀', '코스피', '매매일지'].every(w => v.words.includes(w)) && !OLD56.some(w => v.words.includes(w)) && !!v.inp && v.inp.h >= 48 && v.inp.fs >= 18.95,
      tag + '라) 원칙 열 가지 = 속담 열 줄 글자 그대로 · 짝 손자병법 말 · 남의 글 표시 · 초보 상식 셋 = 「왜 사?」 글 문장 그대로 · 카드 안 단추 0 · 「왜 사?」 고리 하나 · 하지 않는 일 넷 = 첫 쪽 글 · 낱말 단추 가나다(옛 수르 말 0) · 찾기 칸 48 · 19',
      JSON.stringify({rules: v.rules.filter((r, k) => !(r.say === MIND56[k]?.say && r.more === MIND56[k]?.more && r.pr)).slice(0, 2), basics: v.basics, ask: v.ask, askN: v.askN, not4: v.not4, words: v.words.length, inp: v.inp}).slice(0, 500));
    pageRules(await measure(p), tag + '쪽 규칙');
    if (width === 390 && !big) {
      const typeIn = async q => { await p.fill('#su main input.sj-mwi', q); await p.waitForTimeout(250); return p.evaluate(() => { const o = document.querySelector('#su main .sj-mwo'); return {kind: o?.getAttribute('data-kind') ?? '', big: (o?.querySelector('.sj-mcb')?.textContent ?? '').trim(), mean: (o?.querySelector('.sj-mcx')?.textContent ?? '').trim(), note: (o?.querySelector('.sj-mwn')?.textContent ?? '').trim(), shown: [...document.querySelectorAll('#su main button.sj-mwb')].filter(b => !b.hidden).map(b => b.dataset.w)}; }); };
      const s1 = await typeIn('코스피'), s2 = await typeIn('종가'), s3 = await typeIn('없는말'), s4 = await typeIn('돈'), s0 = await typeIn('');
      await p.click('#su main button.sj-mwb[data-w="꾀"]').catch(() => {}); await p.waitForTimeout(250);
      const s5 = await p.evaluate(() => ({big: (document.querySelector('#su main .sj-mwo .sj-mcb')?.textContent ?? '').trim(), mean: (document.querySelector('#su main .sj-mwo .sj-mcx')?.textContent ?? '').trim(), on: [...document.querySelectorAll('#su main button.sj-mwb[aria-pressed="true"]')].map(b => b.dataset.w)}));
      check(s1.kind === 'word' && s1.big === '코스피' && s1.mean === GL56.get('코스피') && s2.kind === 'hard' && s2.big === EZ56.get('종가') && s3.kind === 'none' && /찾는 낱말이 없어요/.test(s3.note) && s4.kind === 'some' && s4.shown.length >= 2 && s4.shown.every(w => w.includes('돈'))
        && s0.kind === 'empty' && s0.shown.length === v.words.length && s5.big === '꾀' && s5.mean.length > 0 && JSON.stringify(s5.on) === JSON.stringify(['꾀']) && !errs.length,
        tag + '마) 낱말 찾기 — 「코스피」 = 쉬운 말 사전 뜻 · 「종가」 = 「' + EZ56.get('종가') + '」 · 없는 말 = 「찾는 낱말이 없어요」 · 「돈」 = 「돈」 든 낱말만 · 지우면 모두 · 단추 「꾀」 = 그 뜻 · 오류 0', JSON.stringify({s1, s2, s3, s4: {kind: s4.kind, shown: s4.shown}, s0: {kind: s0.kind, n: s0.shown.length}, s5, errs: errs.slice(0, 2)}).slice(0, 700));
      // 바) 「왜 사?」 쪽 갈래 줄 — 첫 물음에 있음 · 「명심」을 누르면 #/m · 둘째 물음부터 없음(답 셋이 첫 화면 안)
      await open(p, '#/q'); await p.waitForSelector('#su .su-a', {timeout: 15000}).catch(() => {});
      const q1 = await p.evaluate(() => { const sn = document.querySelector('#su > nav.sj-stopnav'), sb = [...(sn?.querySelectorAll('a.sj-stopb') ?? [])]; return {n: document.querySelectorAll('#su > nav.sj-stopnav').length, t: sb.map(a => (a.textContent ?? '').trim()), on: sb.filter(a => a.getAttribute('aria-current') === 'page').map(a => (a.textContent ?? '').trim()), main: sn?.nextElementSibling?.matches('main.sj-page[data-page="why"]') ?? false, bar: document.querySelectorAll('#su > div.sj-tbar').length}; });
      await (await p.$$('#su .su-a'))[0]?.click().catch(() => {}); await p.waitForTimeout(300);
      const q2 = await p.evaluate(() => { const a = [...document.querySelectorAll('#su .su-a')].at(-1)?.getBoundingClientRect(), tb = document.querySelector('#su .sj-tabs')?.getBoundingClientRect(); return {n: document.querySelectorAll('#su > nav.sj-stopnav').length, low: a ? Math.round(a.bottom + scrollY) : null, tabs: tb ? Math.round(tb.top) : null, prev: !!document.querySelector('#su .su-reply.su-prev')}; });
      await open(p, '#/q'); await p.waitForSelector('#su > nav.sj-stopnav a.sj-stopb[href="#/m"]', {timeout: 15000}).catch(() => {});
      await p.click('#su > nav.sj-stopnav a.sj-stopb[href="#/m"]').catch(() => {}); await p.waitForSelector('#su main.sj-page[data-page="mind"]', {timeout: 15000}).catch(() => {});
      const go = await p.evaluate(() => ({hash: location.hash, page: document.querySelector('#su main.sj-page')?.getAttribute('data-page') ?? ''}));
      check(q1.n === 1 && JSON.stringify(q1.t) === JSON.stringify(['왜 사?', '명심']) && JSON.stringify(q1.on) === JSON.stringify(['왜 사?']) && q1.main && q1.bar === 0 && q2.prev && q2.n === 0 && q2.low != null && q2.tabs != null && q2.low <= q2.tabs && go.hash === '#/m' && go.page === 'mind',
        tag + '바) 「왜 사?」 첫 물음 맨 위 갈래 줄(「왜 사?」 켜짐 · 도구 줄 없음 그대로) · 「명심」을 누르면 #/m · 둘째 물음부터 줄 없음 · 답 셋 첫 화면 안(주문 1120-0001)', JSON.stringify({q1, q2, go}));
    }
    check(!errs.length, tag + '쪽 오류 0', errs.slice(0, 3).join(' | '));
    await ctx.close();
  }
  { // 사) 영어판 #/m — 한국어 글 0(속담 · 손자병법 말 · 낱말 뜻까지 · data-proper 남의 이름은 빼고) · 쪽 이름 영어 · 넘침 0
    const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx);
    const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    await p.goto(base + '/su/?hl=en&v=' + Date.now() + '#/m', {waitUntil: 'networkidle'}).catch(() => {}); await p.waitForSelector('#su main.sj-page[data-page="mind"]', {timeout: 15000}).catch(() => {}); await p.waitForTimeout(1200);
    await p.fill('#su main input.sj-mwi', 'kospi').catch(() => {}); await p.waitForTimeout(600); // 영어판은 단추에 보이는 영어 글로도 찾음(「kospi」 → 코스피 뜻)
    const e = await p.evaluate(() => { const H = /[가-힣]/, out = []; const w = document.createTreeWalker(document.getElementById('su'), NodeFilter.SHOW_TEXT); let n;
      while ((n = w.nextNode())) { const t = n.nodeValue.trim(); if (t && H.test(t) && !n.parentElement.closest('script, style') && (!n.parentElement.closest('[data-proper]') || n.parentElement.closest('section.sj-mrule, section.sj-mtoday'))) out.push(t.slice(0, 30)); } // 속담(남의 글 표시 · 목록과 오늘의 명심 카드)도 영어 짝이 있어 함께 봄
      return {lang: document.documentElement.lang, title: document.title, left: out, mean: (document.querySelector('#su main .sj-mwo .sj-mcx')?.textContent ?? '').trim(), wide: document.documentElement.scrollWidth <= innerWidth + 1}; });
    const EN56 = (await import('../../../site/su/su-en-dict.js')).EX, want56 = EN56[GL56.get('코스피') ?? ''] ?? null; // 코스피 뜻의 영어 짝(글만 든 파일)
    check(e.lang === 'en' && !e.left.length && !/[가-힣]/.test(e.title) && !!want56 && e.mean === want56 && e.wide && !errs.length, W + '사) 영어판 #/m — 한국어 글 0(속담 · 손자병법 말 · 낱말 뜻까지) · 「kospi」로 찾으면 코스피 뜻(영어) · 쪽 이름 영어 · 넘침 0 · 오류 0', JSON.stringify({...e, left: e.left.slice(0, 6), errs: errs.slice(0, 2)}).slice(0, 600));
    await ctx.close();
  }
}
{ // 55 주문 1130-1243(사장님 2026-11-30(서울) 12:43 「내 지인들이 소자병법을 보고 제안한 내용이다 … 이제안대로 만들어야 하는데 정말 초 전문가 답게」 · 13:23 「어 맞아」 · 14:07 이어서 — 박승혁 님 「회사」 메뉴 · 설계 prep36/C05.md)
  //   #/c/005930 · 하는 일 자료가 빈 회사 하나(D04 ⑤): 찾기 → ① 한눈에 → ② 하는 일 → ③ 번 돈 세 해 → ④ 조심할 것 셋 → ⑤ 지나온 길과 요즘 소식 → 고른 꾀 → 사기 전에 멈춤 → 더 알아보기 → 끝 줄
  //   숫자 = 이 검사가 자료로 따로 셈(co6Want) · 새 판 자기 값(close · high52 · low52)과도 맞댐 · 지금 값이 첫 화면 안(390 · 탭 줄 위) · 하는 일이 빈 회사는 「○○ 분야 회사예요」 + 까닭 한 줄
  //   쓰지 않을 말 0 · 한자 · 영어 글자 · 「%」 0(한국어판 쪽 모두 · 남의 이름 빼고) · 「전망」 0 · 남이 쓴 뉴스 · 알림 제목 0 · 빨강은 오른 숫자에만 · 글 17 넘게 · 누르는 곳 48 넘게
  //   390 · 320 · 320 큰 글씨 가로 넘침 · 글 무너짐 · 잘림 0 · 영어판 여섯 칸 한글 0 · 화면 오류 0
  const W = '55 ', SIX = ['section.sj-cofind', 'section.sj-cog', 'section.sj-cowk', 'section.sj-cofn', 'section.sj-cowr', 'section.sj-copa'], NEXT = ['section.sj-cok', 'section.sj-costop', 'section.sj-colink', 'footer.sj-end'];
  const noDo = co => !(typeof co?.c?.products === 'string' && co.c.products.trim());
  const empty = await (async () => { for (const c of ['042700', '021240', '058470', '103590']) if (noDo(await J('/atlas/data/co/' + c + '.json').catch(() => ({c: {products: 'x'}})))) return c;
    const mf = await J('/su/data/view/manifest.json').catch(() => null); for (const k of Object.keys(mf?.files ?? {}).filter(x => /^stocks\/[0-9A-Z]{6}\.json$/.test(x))) if (noDo(await J('/atlas/data/co/' + k.slice(7, 13) + '.json').catch(() => ({c: {products: 'x'}})))) return k.slice(7, 13);
    return null; })();
  const CODES = ['005930', empty].filter(Boolean), SAM = '통신 및 방송 장비 제조(무선) 제품, 반도체 제조(메모리) 제품, 전자부품 제조(디스플레이) 제품, 영상 및 음향기기 제조(영상기기) 제품 등';
  check(CODES.length === 2, W + '하는 일 자료가 빈 회사 하나를 자료에서 고름(D04 ⑤)', String(empty));
  const BAD55 = /전망|목표가|원금 보장|대박|수익/;
  for (const [width, big] of [[390, false], [320, false], [320, true]]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul', reducedMotion: 'reduce'});
    await QUIET(ctx); await ctx.addInitScript(b => { try { localStorage.setItem('su-big-text', b ? '1' : '0'); localStorage.removeItem('su-lang'); } catch { /* 저장소 없음 */ } }, big);
    const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); }); p.on('console', m => { if (m.type() === 'error' && !BG.hold(m)) errs.push(m.text().slice(0, 200)); });
    const WW = W + '[' + width + (big ? ' · 큰 글씨' : '') + '] ';
    for (const code of CODES) {
      await open(p, '#/c/' + code); await p.waitForFunction(() => !!document.querySelector('#su main.sj-page[data-page="co"] > section.sj-cog'), null, {timeout: 15000}).catch(() => {}); await p.waitForTimeout(300);
      const g = await p.evaluate(([SIX, NEXT]) => {
        const main = document.querySelector('#su main.sj-page[data-page="co"]'); if (!main) return null;
        const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), q = s => main.querySelector(s), qa = s => [...main.querySelectorAll(s)], W0 = innerWidth;
        const kids = [...main.children].map(e => e.tagName.toLowerCase() + '.' + [...e.classList].join('.')), sixE = SIX.map(s => main.querySelector(':scope > ' + s));
        const order = sixE.every((e, i) => e && e === main.children[i]) && NEXT.every((s, i) => { const e = main.querySelector(':scope > ' + s); return e && e.compareDocumentPosition(sixE[5]) & 2 && (!i || e.compareDocumentPosition(main.querySelector(':scope > ' + NEXT[i - 1])) & 2); });
        const vis = e => { if (e.closest('details:not([open]) > :not(summary)')) return false; const r = e.getBoundingClientRect(); if (!r.width || !r.height) return false; for (let x = e; x && x !== document.body; x = x.parentElement) { const c = getComputedStyle(x); if (c.display === 'none' || c.visibility === 'hidden') return false; } return true; };
        const tiny = [], small = [], bad = [], red = [];
        for (const sec of sixE.filter(Boolean)) {
          const tw = document.createTreeWalker(sec, NodeFilter.SHOW_TEXT); let n; while ((n = tw.nextNode())) { const x = n.nodeValue.trim(); if (!x || !vis(n.parentElement)) continue; const fs = parseFloat(getComputedStyle(n.parentElement).fontSize); if (fs < 16.95) tiny.push(x.slice(0, 16) + ' ' + fs); }
          for (const a of sec.querySelectorAll('a[href], button, summary, input')) { if (!vis(a)) continue; const r = a.getBoundingClientRect(); if (r.width < 47.5 || r.height < 47.5) small.push(t(a).slice(0, 16) + ' ' + Math.round(r.width) + '×' + Math.round(r.height)); }
          for (const e of sec.querySelectorAll('*')) {
            const cs = getComputedStyle(e), m = /rgba?\((\d+), (\d+), (\d+)/.exec(cs.color); if (m && +m[1] > 170 && +m[2] < 90 && +m[3] < 90 && !e.closest('[data-m="up"]') && t(e)) red.push(t(e).slice(0, 16));
            const own = [...e.childNodes].filter(x => x.nodeType === 3).map(x => x.textContent).join('').replace(/\s+/g, ' ').trim(), ch = own.replace(/\s/g, '').length; if (ch < 3 || e.closest('svg') || !vis(e)) continue;
            const r = e.getBoundingClientRect(), fs = parseFloat(cs.fontSize), lh = parseFloat(cs.lineHeight) || fs * 1.45, hh = r.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - parseFloat(cs.borderTopWidth) - parseFloat(cs.borderBottomWidth), lines = Math.max(1, Math.round(hh / lh));
            if (ch >= 4 && ((lines >= 3 && ch / lines < 3) || (lines >= 2 && ch / lines < 2.2))) bad.push(['세로', own.slice(0, 16), lines]);
            if (r.right > W0 + 1 || r.left < -1) bad.push(['넘침', own.slice(0, 16), Math.round(r.left), Math.round(r.right)]);
            if (/hidden|clip/.test(cs.overflowX + ' ' + cs.overflow) && e.scrollWidth > e.clientWidth + 2 && cs.textOverflow !== 'ellipsis') bad.push(['잘림', own.slice(0, 16)]);
          }
        }
        const clean = document.getElementById('su').cloneNode(true); for (const e of clean.querySelectorAll('[data-proper], svg, script, style')) e.remove();
        const pageT = clean.textContent.replace(/\s+/g, ' '), sixT = sixE.filter(Boolean).map(e => { const c = e.cloneNode(true); for (const x of c.querySelectorAll('[data-proper]')) x.remove(); return c.innerText ?? c.textContent; }).join('\n');
        const nowR = q('section.sj-cog .sj-cgp')?.getBoundingClientRect(), tabR = document.querySelector('#su .sj-tabs')?.getBoundingClientRect();
        const drop = q('section.sj-cowr li.sj-cw[data-w="drop"]'), debt = q('section.sj-cowr li.sj-cw[data-w="debt"]');
        return {kids, order, tiny, small, bad, red, over: document.documentElement.scrollWidth - innerWidth, pageT, sixT, firstIn: !!nowR && !!tabR && nowR.bottom <= tabR.top && nowR.top >= 0,
          now: t(q('section.sj-cog .sj-cgp')), date: t(q('section.sj-cog .sj-cgd')), m: q('section.sj-cog .sj-cgm')?.getAttribute('data-m') ?? '', move: t(q('section.sj-cog .sj-cgmt')), yk: t(q('section.sj-cog .sj-cgyk')), lo: t(q('section.sj-cog .sj-cglo b')), hi: t(q('section.sj-cog .sj-cghi b')),
          from: q('section.sj-cowk')?.getAttribute('data-from') ?? '', says: qa('section.sj-cowk p.sj-cwk').map(t), note: t(q('section.sj-cowk p.sj-cxs')),
          fin: qa('section.sj-cofn div.sj-cfg').map(e => [e.getAttribute('data-k'), [...e.querySelectorAll('li.sj-cfr')].map(li => [li.getAttribute('data-year'), t(li.querySelector('.sj-cfv'))])]), shrink: t(q('section.sj-cofn .sj-cfs')),
          drop: {title: t(drop?.querySelector('.sj-cwk > b')), v: t(drop?.querySelector('.sj-cwv > b')), lines: [...(drop?.querySelectorAll('p.sj-cwd') ?? [])].map(t)},
          debt: [...(debt?.querySelectorAll('ul.sj-cwdb > li') ?? [])].map(li => [t(li.querySelector('span')), t(li.querySelector('b'))]), warn: [...(q('section.sj-cowr .sj-cwx')?.children ?? [])].map(t).join(' '),
          spans: qa('section.sj-copa ul.sj-cpsp > li').map(li => [li.getAttribute('data-span'), t(li.querySelector('b')), li.getAttribute('data-m')]), news: qa('section.sj-copa ul.sj-cpnw > li').map(li => [li.getAttribute('data-k'), t(li.querySelector('.sj-cnwn')), t(li.querySelector('.sj-cnwd'))])};
      }, [SIX, NEXT]);
      const at = WW + '#/c/' + code + ' ';
      if (!g) { check(false, at + '회사 쪽이 열림', ''); continue; }
      check(g.order, at + '가) 차례 — 찾기 → 한눈에 → 하는 일 → 번 돈 세 해 → 조심할 것 셋 → 지나온 길과 요즘 소식(쪽 맨 위 여섯) → 고른 꾀 → 사기 전에 멈춤 → 더 알아보기 → 끝 줄(C05)', g.kids.join(' ').slice(0, 400));
      check(g.over <= 0 && !g.bad.length, at + '나) 가로 넘침 · 글 무너짐 · 잘림 0(여섯 칸)', JSON.stringify({over: g.over, bad: g.bad.slice(0, 4)}));
      check(!g.tiny.length && !g.small.length, at + '다) 글 17px 넘게 · 누르는 곳 48 × 48 넘게(여섯 칸)', JSON.stringify({tiny: g.tiny.slice(0, 3), small: g.small.slice(0, 3)}));
      if (width !== 390) continue;
      const w = await co6Want(code).catch(() => null), v = w?.view0, hits = [...screenHits(g.sixT), ...ruinHits(g.sixT).map(x => x.word)], extra = BAD55.exec(g.sixT)?.[0] ?? null;
      const gotN = {now: g.now, date: g.date, m: g.m, move: g.move, yk: g.yk, lo: g.lo, hi: g.hi, fin: g.fin, shrink: g.shrink, drop: g.drop, debt: g.debt, spans: g.spans, news: g.news, warn: g.warn};
      const wantN = w ? {now: w.nowT, date: w.dateT, m: w.m, move: w.moveT, yk: w.yk, lo: w.loT, hi: w.hiT, fin: w.fin, shrink: w.shrinkT, drop: w.drop, debt: w.debt, spans: w.spans, news: w.news, warn: w.warnT} : null;
      const diff = wantN ? Object.keys(wantN).filter(k => JSON.stringify(wantN[k]) !== JSON.stringify(gotN[k])) : ['data'];
      check(!diff.length, at + '라) 숫자 = 자료 — 지금 값 · 날 · 어제보다 · 1년 가장 낮을 때 · 높을 때 · 번 돈 세 해 · 줄어든 해 · 가장 크게 떨어진 때(날 둘 · 100원이) · 빚 · 1주 · 1달 · 1년 100원이 · 뉴스 · 회사 알림 수와 날 · 시장 조심 알림(이 검사가 co · days · 새 판으로 따로 셈)',
        JSON.stringify(diff.map(k => [k, gotN[k], wantN?.[k]])).slice(0, 600));
      const vOk = !v || w.src === 'co' || (g.now === new Intl.NumberFormat('ko-KR').format(v.close) + '원' && (w.n < 252 || (w.hi === v.info?.high52 && w.lo === v.info?.low52)));
      check(vOk, at + '마) 새 판 자기 값과 같음 — 지금 값 = close · 1년 가장 높을 때 · 낮을 때 = info.high52 · low52(판 셈과 화면 셈이 같은 한 해)', JSON.stringify({src: w?.src, now: g.now, close: v?.close, hi: w?.hi, high52: v?.info?.high52, lo: w?.lo, low52: v?.info?.low52}));
      const workOk = code === empty ? g.from === 'sector' && JSON.stringify(g.says) === JSON.stringify([w?.sector + ' 분야 회사예요.']) && g.note === '하는 일 자료가 없어 분야만 적었어요.'
        : g.from === 'products' && g.says.length >= 1 && g.says.every(x => /요\.$/.test(x) && x.replace(/\s/g, '').length <= 30) && (w?.products !== SAM || JSON.stringify(g.says) === JSON.stringify(['무선 통신 기계, 반도체, 화면 부품, 영상 기계를 만들어요.']));
      check(workOk, at + '바) 하는 일 — ' + (code === empty ? '자료가 빈 회사는 「' + (w?.sector ?? '?') + ' 분야 회사예요.」 + 까닭 한 줄(D04 ⑤ · 지어내지 않음)' : '회사가 쓴 말을 쉬운 말로(A04 ③ 표 · 한 문장 30자 안)'), JSON.stringify({from: g.from, says: g.says, note: g.note}));
      const title = (w?.titles ?? []).find(x => g.sixT.includes(x)) ?? null;
      check(!hits.length && !extra && !title && !/[A-Za-z%]|[㐀-䶿一-鿿]/.test(g.pageT), at + '사) 쓰지 않을 말 · 「전망」 · 「목표가」 · 「수익」 0(여섯 칸) · 남이 쓴 뉴스 · 알림 제목 0 · 한국어판 쪽 모두 한자 · 영어 글자 · 「%」 0(남의 이름 빼고)',
        JSON.stringify({hits, extra, title, bad: (/[A-Za-z%]|[㐀-䶿一-鿿]/.exec(g.pageT) ?? [null])[0], at: g.pageT.slice(Math.max(0, g.pageT.search(/[A-Za-z%]|[㐀-䶿一-鿿]/) - 20), g.pageT.search(/[A-Za-z%]|[㐀-䶿一-鿿]/) + 20)}));
      check(!g.red.length && g.firstIn, at + '아) 빨강은 오른 숫자에만(어제보다 · 1주 · 1달 · 1년) · 지금 값이 첫 화면 안(탭 줄 위)', JSON.stringify({red: g.red.slice(0, 3), firstIn: g.firstIn}));
    }
    check(!errs.length, WW + '화면 오류 0', errs.slice(0, 3).join(' / '));
    await ctx.close();
  }
  // 자) 값이 멈춘 회사(주문 1201-2119 · 사장님 2026-12-01(서울) 21:19 「응」) — 새 판 manifest late 가운데 끝에서 같은 값이 20번 장날 넘게 이어진 회사 하나(이 검사가 자료로 따로 셈)
  //    한눈에 = 값 · 「○부터 같은 값이에요.」(멈춘 날 = 자료) · (새 판 날이 열흘 넘게 앞서면) 「○ 뒤로는 값을 받지 못했어요.」 · 멈춤 칸 「값이 멈춰 있어요」 — 「마지막 값이에요」 · 「어제와 같아요」 · 1년 막대 0
  //    조심할 것 하나 = 「값이 멈춰 있어 떨어진 때를 셀 수 없어요.」(「떨어진 날이 없었어요」 0) · 지나온 길 「100원이 100원」 0 · 보통 회사(005930)에는 멈춤 칸 0
  const MF55 = await J('/su/data/view/manifest.json').catch(() => null);
  let still = null, stillW = null;
  for (const x of Array.isArray(MF55?.late) ? MF55.late : []) { const code = String(x?.code ?? ''); if (!/^[0-9A-Z]{6}$/.test(code)) continue; const w = await co6Want(code).catch(() => null); if (w?.still) { still = code; stillW = w; break; } }
  // 365곳 빈자리 채우기(주문 1202-0214) — 새 판 universeNext(바꾸기 전 · from = 바꿀 장날) · universeSet(바꾼 뒤)의 refill · held(대신할 회사가 없어 그대로 둔 회사)
  //   뺀 회사는 바꾼 뒤 late 에 없으므로 멈춘 회사 검사도 뺀 회사로 이어 감(회사 쪽은 co 값 줄로 그대로)
  const ok6 = c => /^[0-9A-Z]{6}$/.test(String(c ?? ''));
  const RFU = [[MF55?.universeNext, 'soon'], [MF55?.universeSet, 'done']].filter(([U]) => U && typeof U === 'object');
  const RF55 = RFU.flatMap(([U, when]) => (Array.isArray(U.refill) ? U.refill : []).filter(r => ok6(r?.out?.code) && ok6(r?.in?.code)).map(r => ({...r, when, on: when === 'soon' ? String(U.from ?? '') : null})));
  const HD55 = RFU.flatMap(([U, when]) => (Array.isArray(U.held) ? U.held : []).filter(x => ok6(x?.code)).map(x => ({...x, when})));
  if (!still) for (const r of RF55) { const w = await co6Want(r.out.code).catch(() => null); if (w?.still) { still = r.out.code; stillW = w; break; } }
  if (still) {
    const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul', reducedMotion: 'reduce'});
    await QUIET(ctx); const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    const look = async code => { await open(p, '#/c/' + code); await p.waitForFunction(() => !!document.querySelector('#su main.sj-page[data-page="co"] > section.sj-cog'), null, {timeout: 15000}).catch(() => {}); await p.waitForTimeout(300);
      return p.evaluate(() => { const m = document.querySelector('#su main.sj-page[data-page="co"]'), t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), cog = m?.querySelector(':scope > section.sj-cog'), st = cog?.querySelector(':scope > .sj-cgst');
        return {st: st ? t(st.querySelector('.sj-cgstk')) + '|' + t(st.querySelector('.sj-cgstt')) : '', since: st?.getAttribute('data-since') ?? null, sinceT: t(cog?.querySelector('.sj-cgd[data-still="since"]')), gotT: t(cog?.querySelector('.sj-cgd[data-still="got"]')), bar: !!cog?.querySelector('.sj-cgy'), move: !!cog?.querySelector('.sj-cgm'),
          cog: t(cog), wr: t(m?.querySelector(':scope > section.sj-cowr li.sj-cw[data-w="drop"]')), sp: [...(m?.querySelectorAll(':scope > section.sj-copa ul.sj-cpsp > li b') ?? [])].map(t), spNote: t(m?.querySelector(':scope > section.sj-copa [data-still="span"]'))}; }); };
    const g = await look(still), gap = stillW.still.got && stillW.still.lastDay ? (Date.parse(stillW.still.lastDay) - Date.parse(stillW.still.got)) / 864e5 : 0; // 값 줄 마지막 날보다 열흘 넘게 앞서면 「받지 못했어요」 줄이 꼭 있음
    const okS = g.st === '값이 멈춰 있어요|사고팔기가 멈췄는지 회사 알림에서 먼저 봐요.' && g.since === stillW.still.since && g.sinceT === stillW.still.sinceT && (gap <= 10 || g.gotT === stillW.still.gotT)
      && !g.bar && !g.move && !/마지막 값이에요|어제와 같아요|지금 값/.test(g.cog) && /값이 멈춰 있어 떨어진 때를 셀 수 없어요\./.test(g.wr) && !/떨어진 날이 없었어요/.test(g.wr) && !g.sp.includes('100원이 100원');
    check(okS, W + '자) 값이 멈춘 회사(#/c/' + still + ') — 「' + (stillW.still.sinceT ?? '?') + '」 · 받지 못한 날 · 멈춤 칸 · 「마지막 값이에요」 · 「어제와 같아요」 · 1년 막대 · 「떨어진 날이 없었어요」 · 「100원이 100원」 0(주문 1201-2119)', JSON.stringify({g, want: stillW.still, gap}).slice(0, 600));
    const n0 = await look('005930');
    check(!n0.st && n0.bar && n0.move && !n0.spNote, W + '자) 보통 회사(005930)에는 멈춤 칸 0 · 1년 막대 · 어제보다 그대로', JSON.stringify(n0).slice(0, 300));
    // 「왜 사?」(주문 1201-2313) — 첫 질문: 답 셋 바로 아래 멈춤 칸(「값이 멈춰 있어요」 · 멈춘 날) · 답 셋은 질문 바로 아래 · 첫 화면 안 그대로 · 보통 회사에는 칸 0
    const q = async code => { await open(p, '#/q/' + code); await p.waitForFunction(() => !!document.querySelector('#su .su-ans'), null, {timeout: 15000}).catch(() => {}); await p.waitForTimeout(300);
      return p.evaluate(() => { const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), st = document.querySelector('#su .su-still'), a = [...document.querySelectorAll('#su .su-a')].at(-1)?.getBoundingClientRect(), tb = document.querySelector('#su .sj-tabs')?.getBoundingClientRect();
        return {k: t(st?.querySelector('.su-stillk')), lines: [...(st?.querySelectorAll('.su-stillt') ?? [])].map(t), since: st?.getAttribute('data-since') ?? null, afterAns: !!document.querySelector('#su ul.su-ans + .su-still'), low: a ? Math.round(a.bottom) : null, tabs: tb ? Math.round(tb.top) : null}; }); };
    const q1 = await q(still), q0 = await q('005930');
    check(q1.k === '값이 멈춰 있어요' && q1.lines.length === 1 && q1.lines[0] === stillW.still.sinceT && q1.since === stillW.still.since && q1.afterAns && q1.low != null && q1.tabs != null && q1.low <= q1.tabs && !q0.k && !q0.lines.length,
      W + '자) 「왜 사?」 첫 질문(#/q/' + still + ') — 답 셋 바로 아래 「값이 멈춰 있어요」 · 「' + (stillW.still.sinceT ?? '?') + '」 · 답 셋 첫 화면 안 · 보통 회사(005930) 칸 0(주문 1201-2313)', JSON.stringify({q1, q0}).slice(0, 500));
    await p.goto(base + '/su/?hl=en#/q/' + still, {waitUntil: 'networkidle', timeout: 30000}).catch(() => {}); await p.waitForFunction(() => document.documentElement.lang === 'en' && !!document.querySelector('#su .su-still'), null, {timeout: 15000}).catch(() => {}); await p.waitForTimeout(800);
    const qe = await p.evaluate(() => ({lang: document.documentElement.lang, t: (document.querySelector('#su .su-still')?.textContent ?? '').replace(/\s+/g, ' ').trim()}));
    check(qe.lang === 'en' && qe.t.length > 0 && !/[가-힣]/.test(qe.t), W + '자) 「왜 사?」 영어판 멈춤 칸 한글 0(주문 1201-2313)', JSON.stringify(qe));
    await p.evaluate(() => { try { localStorage.removeItem('su-lang'); } catch { /* 저장소 없음 */ } });
    // 회사 찾기(주문 1202-0017) — 값이 멈춘 회사 줄에 「값이 멈춰 있어요」 꼬리표 · 한 달 줄만 같은 새로 들어온 회사(회사 값 줄 20번 장날 안)와 보통 회사(005930)는 꼬리표 0
    const MK = await J('/atlas/data/mkt.json').catch(() => null), flatL = l => Array.isArray(l) && l.length > 20 && l.every(v => v === l[0]);
    let fresh = null; for (const [code, o] of Object.entries(MK?.companies ?? {}).filter(([, o]) => flatL(o?.l)).slice(0, 40)) { const cl = (await J('/atlas/data/co/' + code + '.json').catch(() => null))?.close; if (!Array.isArray(cl)) continue; let j = cl.length - 1; while (j > 0 && cl[j - 1] === cl.at(-1)) j--; if (cl.length <= 21 || cl.length - 1 - j < 20) { fresh = code; break; } }
    const tagOf = async qy => { await open(p, '#/c/005930'); await p.waitForSelector('#su input.sj-findi', {timeout: 15000}).catch(() => {}); await p.fill('#su input.sj-findi', qy).catch(() => {}); await p.waitForTimeout(2200);
      return p.evaluate(() => { const li = document.querySelector('#su .sj-findl > li'); return li ? {code: li.getAttribute('data-code'), still: li.getAttribute('data-still'), tag: (li.querySelector('.sj-findst')?.textContent ?? '').trim(), h: Math.round(li.getBoundingClientRect().height)} : null; }); };
    const nm = MK?.companies?.[still]?.n ?? null, f1 = nm ? await tagOf(nm) : null, f0 = await tagOf('005930'), fN = fresh ? await tagOf(fresh) : null;
    check(!!f1 && f1.code === still && f1.tag === '값이 멈춰 있어요' && f1.still === stillW.still.since && f1.h >= 48 && !!f0 && f0.code === '005930' && !f0.tag && (!fresh || (fN?.code === fresh && !fN.tag)),
      W + '자) 회사 찾기 — 「' + (nm ?? '?') + '」 줄 「값이 멈춰 있어요」(멈춘 날 = 자료) · 보통 회사 · 한 달 줄만 같은 새 회사(' + (fresh ?? '없음') + ') 꼬리표 0(주문 1202-0017)', JSON.stringify({f1, f0, fN, fresh}).slice(0, 500));
    // 꾀 · 가짜 돈(주문 1202-0051 · 사장님 2026-12-02(서울) 00:51 「지혜롭게 해」) — 값이 멈춘 회사는 오늘 서른여섯 꾀 · 옛 목록 · 가짜 돈 장부(멈춘 날 뒤 산 줄) · 오후 1시 꾀에 0(꾀 셈의 소거 「거래가 멈춘 날이 없는 회사」 · 「값이 늦지 않게 들어온 회사」)
    const S36F = await J('/su/data/su21-s36.json').catch(() => null), S21F = await J('/su/data/su21.json').catch(() => null), STF = await J('/su/data/su21-settle.json').catch(() => null);
    const frozen = [[still, stillW.still.since]]; for (const x of (MF55?.late ?? [])) { const c = String(x?.code ?? ''); if (c === still || !/^[0-9A-Z]{6}$/.test(c)) continue; const w = await co6Want(c).catch(() => null); if (w?.still) frozen.push([c, w.still.since]); }
    const inL = (L, c) => Object.values(L ?? {}).some(v => Array.isArray(v) && v.some(x => String(x?.code ?? x) === c));
    const badF = frozen.flatMap(([c, since]) => [inL(S36F?.lists, c) ? c + ' 꾀' : null, inL(S21F?.lists, c) ? c + ' 옛 목록' : null,
      (STF?.buys ?? []).some(b => Array.isArray(b) && b[2] === c && (!since || String(b[0]) >= since)) ? c + ' 가짜 돈' : null, JSON.stringify(STF?.noon ?? {}).includes('"' + c + '"') ? c + ' 오후 1시' : null].filter(Boolean));
    check(Array.isArray(STF?.buys) && !badF.length, W + '자) 꾀 · 가짜 돈 — 값이 멈춘 회사(' + frozen.map(([c]) => c).join(' · ') + ')는 서른여섯 꾀(자료가 있을 때 · 미리 보기 판은 꾀 칸 자료가 없을 수 있음 — ㉔) · 옛 목록 · 가짜 돈 장부(멈춘 날 뒤) · 오후 1시 꾀에 0(주문 1202-0051)',
      JSON.stringify({badF, n36: Object.keys(S36F?.lists ?? {}).length, buys: STF?.buys?.length ?? null}).slice(0, 400));
    check(!errs.length, W + '자) 화면 오류 0', errs.slice(0, 3).join(' / '));
    await ctx.close();
  } else check(true, W + '자) 값이 멈춘 회사 — 새 판 late 에 없어 건너뜀(주문 1201-2119)', '');
  if (RF55.length || HD55.length) { // 365곳 빈자리 칸(주문 1202-0214 · 사장님 2026-12-02 02:14 「… 토론해 그런 다음 최고에 선택을 해서 만들어내」 · 심판 결정 F′) — 뺄(뺀) 회사 · 들어올(들어온) 회사 · 그대로 둔 회사 · 보통 회사 칸 0
    const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul', reducedMotion: 'reduce'});
    await QUIET(ctx); const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    const rf = async code => { await open(p, '#/c/' + code); await p.waitForFunction(() => !!document.querySelector('#su main.sj-page[data-page="co"] > section.sj-cog'), null, {timeout: 15000}).catch(() => {}); await p.waitForTimeout(300);
      return p.evaluate(() => { const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), b = document.querySelector('#su main.sj-page[data-page="co"] > section.sj-cog > .sj-cgrf'), r = b?.getBoundingClientRect();
        return b ? {side: b.getAttribute('data-refill'), when: b.getAttribute('data-when'), k: t(b.querySelector('.sj-cgrfk')), lines: [...b.querySelectorAll('.sj-cgrft')].map(t), name: t(b.querySelector('[data-proper]')), w: r ? Math.round(r.right) : null, fs: parseFloat(getComputedStyle(b.querySelector('.sj-cgrft')).fontSize)} : null; }); };
    const md = d => /^\d{4}-\d{2}-\d{2}$/.test(d ?? '') ? +d.slice(5, 7) + '월 ' + +d.slice(8, 10) + '일' : null, bad = [], fit = g => g.w <= 390 && g.fs >= 17;
    for (const r of RF55) {
      const soon = r.when === 'soon', on = soon ? md(r.on) : null, o = await rf(r.out.code), i = await rf(r.in.code);
      const wantO = soon ? ['곧 365곳에서 빠져요', on ? '거래가 오래 멈춰서 ' + on + '에 빠져요.' : '거래가 오래 멈춰서 곧 빠져요.', '대신 들어올 회사'] : ['365곳에서 빠졌어요', '거래가 오래 멈춰서 목록에서 빠졌어요.', '대신 들어온 회사'];
      const wantI = soon ? ['곧 365곳에 들어와요', on ? '같은 업종 다음 차례라서 ' + on + '에 들어와요.' : '같은 업종 다음 차례라서 곧 들어와요.', '거래가 멈춰 빠질 회사'] : ['365곳에 들어왔어요', '같은 업종 다음 차례라서 들어왔어요.', '거래가 멈춰 빠진 회사'];
      if (!(o && o.side === 'out' && o.when === r.when && o.k === wantO[0] && o.lines[0] === wantO[1] && o.lines[1] === wantO[2] + ' ' + r.in.name && o.name === r.in.name && o.lines.at(-1) === '옛 기록은 그대로 볼 수 있어요.' && fit(o))) bad.push(['뺀', r.out.code, o, wantO]);
      if (!(i && i.side === 'in' && i.when === r.when && i.k === wantI[0] && i.lines[0] === wantI[1] && i.lines[1] === wantI[2] + ' ' + r.out.name && i.name === r.out.name && i.lines.at(-1) === '좋아서 고른 게 아니라 순서대로예요.' && fit(i))) bad.push(['들어온', r.in.code, i, wantI]);
    }
    for (const x of HD55) { const g = await rf(x.code); if (!(g && g.side === 'held' && g.k === '365곳에 그대로 있어요' && g.lines.join('|') === '같은 업종에 대신할 회사가 없어 그대로 둬요.|꾀와 가짜 돈은 이 회사를 고르지 않아요.|다음 점검 때 다시 봐요.' && fit(g))) bad.push(['그대로', x.code, g]); }
    const n0 = await rf('005930');
    check(!bad.length && !n0, W + '자) 365곳 빈자리 칸(' + [...RF55.map(r => r.out.code + ' → ' + r.in.code + ' ' + r.when), ...HD55.map(x => x.code + ' 그대로')].join(' · ') + ') — 뺄 · 뺀 회사 「곧 365곳에서 빠져요」 · 「365곳에서 빠졌어요」 + 대신 들어올 · 들어온 회사 · 들어올 · 들어온 회사 + 「좋아서 고른 게 아니라 순서대로예요.」 · 그대로 둔 회사 · 글 17 넘게 · 넘침 0 · 보통 회사(005930) 칸 0(주문 1202-0214)', JSON.stringify({bad, n0}).slice(0, 700));
    check(!errs.length, W + '자) 빈자리 칸 화면 오류 0', errs.slice(0, 3).join(' / '));
    await ctx.close();
  } else check(true, W + '자) 365곳 빈자리 칸 — 새 판에 바뀔 · 바뀐 빈자리 없음 · 건너뜀(주문 1202-0214)', '');
  { // 영어판 — 여섯 칸에 한글 0(회사 이름 같은 남의 이름 data-proper 빼고 · 주문 1127-2320 영어판 · D07 「새 글마다 짝」)
    const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx);
    const p = await ctx.newPage(), left = [];
    for (const code of [...new Set([...CODES, still, ...RF55.flatMap(r => [r.out.code, r.in.code]), ...HD55.map(x => x.code)].filter(Boolean))]) { // 값이 멈춘 회사도(주문 1201-2119 · 새 글 넷 · 날 글 둘의 영어 짝) · 빈자리 칸 회사도(주문 1202-0214)
      await p.goto(base + '/su/?hl=en#/c/' + code, {waitUntil: 'networkidle', timeout: 30000}).catch(() => {});
      await p.waitForFunction(() => document.documentElement.lang === 'en' && !!document.querySelector('#su main.sj-page[data-page="co"] > section.sj-cog'), null, {timeout: 15000}).catch(() => {}); await p.waitForTimeout(1200);
      const g = await p.evaluate(SIX => { const out = []; for (const s of SIX) { const e = document.querySelector('#su main.sj-page[data-page="co"] > ' + s); if (!e) { out.push('칸 없음 ' + s); continue; } const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const x = n.nodeValue.trim(); if (x && /[가-힣]/.test(x) && !n.parentElement.closest('[data-proper]')) out.push(x.slice(0, 30)); } }
        return {lang: document.documentElement.lang, out}; }, SIX);
      if (g.lang !== 'en' || g.out.length) left.push(code + ' ' + g.lang + ' ' + JSON.stringify(g.out.slice(0, 6)));
    }
    check(!left.length, W + '[390 · 영어판] 여섯 칸에 한글 0(남의 이름 빼고 · 새 글마다 영어 짝 — su-en-dict.js · su-en.js)', left.join(' | ').slice(0, 500));
    await ctx.close();
  }
}
{ // 57 주문 1130-1243 둘째 판 바(사장님 2026-11-30(서울) 12:43 지인 두 분 제안 · 13:23 「어 맞아」 · 14:07 이어서 — 박승혁 님 「기록(매수 이유 · 금액 · 매수 가격 · 현재 수익률 · 판단)」 · 「과거 기록」 · prep36 C07 · B09 · C08)
  //   가) 「왜 사?」 결과 — 「먼저, 잃을 수 있는 돈」 바로 밑 접힌 칸 「내 공책 한 장 · 적지 않아도 돼요」(처음엔 닫힘) · 칸 넷(왜 사요? 40자 · 넣을 돈 · 내가 산 값 · 값이 내리면 팔 곳) · 돈 칸 밑 읽기
  //       적으면 이 휴대폰 열쇠 su-buy-v1 한 장(끈 = 방금 남긴 매매일지 줄 at) · 매매일지 줄 꼴 그대로 · 「다시 정해 보기」로 다시 끝내면 공책도 새 줄로(옛 줄은 지우지 않음)
  //   나) 매매일지 — 줄마다 「샀어요 / 안 샀어요」(48 넘게) · 산 값을 적은 줄만 「지금 얼마?」 = 산 뒤 가장 낮을 때 먼저 · 그다음 지금(이 검사가 회사 값 · 장날로 따로 센 「100원이 ○원」 · 넣은 돈으로) · 내린 값만 파랑 · 빨강 0
  //   다) 한 달 전 약속 — 그날 내가 쓴 글이 「그날 정한 대로 했어?」(글 그대로)보다 먼저
  //   라) 기록 한눈에(#/l/a) — 「그때와 지금」이 7단 길 바로 아래(맨 위는 7단 길 · 주문 1127-1457) · 처음 = 가장 옛 기록 · 날 · 줄 = 이 검사가 su21.json sunLog × 정산 장부로 따로 센 것(회사 · 그날 값 · 지금 값 · 많이 내린 것부터)
  //       · 내린 곳 · 오른 곳 · 그대로 수 · 모든 회사에 나눠 넣었으면(장부 길 mk) · 「다음 기록 ›」 · 기록이 없으면 까닭 한 줄(억지로 채우지 않음)
  //   마) 새 칸 글 17 넘게 · 누르는 곳 48 넘게 · 쓰지 않는 말 · 매수 · 매도 · 수익률 0 · 한자 · 영어 · 「%」 0(회사 이름 · 내가 쓴 글 빼고) · 390 · 320 · 320 큰 글씨 쪽 넘침 0 · 오류 0
  //   바) 영어판 — 그때와 지금 · 내 공책 · 지금 얼마? · 그날 내 글 칸에 한글 0(회사 이름 · 내가 쓴 글 빼고)
  const W = '57 ', KEY57 = 'su-buy-v1', WK57 = 'atlas:godori-why', KR57 = /^g(0[1-9]|[12]\d|3[0-6])$/, D57 = /^\d{4}-\d{2}-\d{2}$/, QC57 = '005930';
  const [T57, S57, DD57, CO57] = await Promise.all([J('/su/data/su21.json').catch(() => null), J('/su/data/su21-settle.json').catch(() => null), J('/atlas/data/days.json').then(x => (Array.isArray(x?.dates) ? x.dates : [])).catch(() => []), J('/atlas/data/co/' + QC57 + '.json').catch(() => null)]);
  const F57 = v => Math.round(v).toLocaleString('ko-KR'), md57 = d => +d.slice(5, 7) + '월 ' + +d.slice(8, 10) + '일', w57 = v => '100원이 ' + v.toLocaleString('ko-KR', {maximumFractionDigits: 1}) + '원', r57 = (x, b) => Math.round(x / b * 1000) / 10;
  const BAN57 = /매수|매도|수익률|수익|%|[A-Za-z]|[一-鿿]/;
  // 그때와 지금 — 화면 코드(su-note-core.js thenNowOf · su-sonja-kkoe.js settleRows)를 쓰지 않고 장부에서 따로 셈
  const tnWant = (() => {
    const sun = Array.isArray(T57?.sunLog?.rows) ? T57.sunLog.rows : [], days = [], seen = new Set();
    for (const x of sun.filter(x => x && D57.test(String(x.day ?? '')) && KR57.test(String(x.k ?? ''))).sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : 0))) if (!seen.has(x.day)) { seen.add(x.day); days.push({day: x.day, k: x.k}); }
    if (!S57 || !Array.isArray(S57.buys) || !Array.isArray(S57.kinds)) return [];
    const mk = d => (S57.mk && typeof S57.mk[d] === 'number' && S57.mk[d] > 0 ? S57.mk[d] : null), avg = xs => Math.round(xs.reduce((s, x) => s + x, 0) / xs.length * 1000) / 10;
    return days.map(({day, k}) => {
      const got = new Set(), L = [];
      for (const b of S57.buys) {
        if (!Array.isArray(b) || b[0] !== day || S57.kinds[b[1]] !== k || !(typeof b[3] === 'number' && b[3] > 0)) continue;
        const nw = S57.now?.[b[2]], ok = Array.isArray(nw) && typeof nw[0] === 'number' && nw[0] > 0, now = ok ? nw[0] : b[3], nd = ok ? nw[1] : day;
        if (!(typeof nd === 'string' && D57.test(nd) && nd > day) || got.has(b[2])) continue;
        got.add(b[2]);
        const nm = Array.isArray(S57.co?.[b[2]]) && typeof S57.co[b[2]][0] === 'string' && S57.co[b[2]][0] ? S57.co[b[2]][0] : b[2];
        L.push({code: b[2], name: nm, buy: b[3], now, nd, m: mk(day) && mk(nd) ? mk(nd) / mk(day) : null});
      }
      L.sort((a, b) => a.now / a.buy - b.now / b.buy || String(a.code).localeCompare(String(b.code)));
      const both = L.filter(r => r.m != null), nowDay = L.reduce((a, r) => (r.nd > a ? r.nd : a), '');
      return {day, k, L, nowDay, dn: L.filter(r => r.now < r.buy).length, up: L.filter(r => r.now > r.buy).length, eq: L.filter(r => r.now === r.buy).length, n: both.length, pick: both.length ? avg(both.map(r => r.now / r.buy)) : null, mkt: both.length ? avg(both.map(r => r.m)) : null};
    }).filter(g => g.L.length);
  })();
  const tnRows = g => g.L.map(r => ({code: r.code, name: r.name, k: md57(g.day) + ' · ' + (+g.k.slice(1)) + '번째 꾀가 고름', v: '그날 ' + F57(r.buy) + '원 → 지금 ' + F57(r.now) + '원' + (r.nd !== g.nowDay ? ' · ' + md57(r.nd) + ' 마지막 값' : ''),
    g: r.now === r.buy ? '그대로' : (r.now > r.buy ? '▲' : '▼') + F57(Math.abs(r.now - r.buy)) + '원'}));
  // 지금 얼마? — 회사 값(co close · k0) × 장날(days.json)로 따로 셈 · 산 날 = 끝에서 스물한 번째 장날(그 뒤 값이 있게)
  const cl57 = Array.isArray(CO57?.close) ? CO57.close : [], k057 = Number.isInteger(CO57?.k0) ? CO57.k0 : 0, d057 = DD57.length > 21 ? DD57[DD57.length - 21] : null;
  const buy57 = (() => { const j = d057 ? DD57.indexOf(d057) - k057 : -1, v = cl57[j]; return typeof v === 'number' && v > 0 ? v : 10000; })(), amt57 = 1000000;
  const worthWant = (() => { if (!d057 || !cl57.length) return null; let lo = null, loDay = null, now = null, nowDay = null;
    cl57.forEach((c, j) => { const d = DD57[j + k057]; if (typeof d !== 'string' || d < d057 || !(typeof c === 'number' && c > 0)) return; if (lo == null || c < lo) { lo = c; loDay = d; } if (nowDay == null || d >= nowDay) { now = c; nowDay = d; } });
    const st = v => (v < 100 ? 'dn' : v > 100 ? 'up' : 'eq'); // 「100원이 ○원」 반올림한 값으로(화면과 같은 잣대)
    return now == null ? null : [['lo', '산 뒤 가장 낮을 때', w57(r57(lo, buy57)), md57(loDay), '넣은 돈으로 치면 ' + F57(amt57 * lo / buy57) + '원', st(r57(lo, buy57))],
      ['now', '지금', w57(r57(now, buy57)), md57(nowDay) + ' 마지막 값', '넣은 돈으로 치면 ' + F57(amt57 * now / buy57) + '원', st(r57(now, buy57))]]; })();
  /** 새 칸 잣대 — 보이는 글 17 넘게 · 누르는 곳 48 넘게 · 쓰지 않는 말 0(회사 이름 · 내가 쓴 글 data-proper 빼고) · 빨강 0(오른 값 줄 ▲ 빼고 — 그때와 지금만) · 쪽 넘침 */
  const RULE57 = sels => {
    const els = sels.flatMap(q => [...document.querySelectorAll(q)]), vis = e => { if (e.closest('details:not([open]) > :not(summary), [hidden]')) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    const own = e => [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.nodeValue).join('').replace(/\s+/g, ' ').trim();
    const texts = els.flatMap(r => [r, ...r.querySelectorAll('*')]).filter(e => !e.closest('svg') && own(e) && vis(e));
    const small = texts.filter(e => parseFloat(getComputedStyle(e).fontSize) < 16.95).map(e => own(e).slice(0, 14) + ' ' + getComputedStyle(e).fontSize);
    const taps = els.flatMap(r => [...r.querySelectorAll('a[href], button, summary, input')]).filter(vis), low = taps.filter(e => e.getBoundingClientRect().height < 47.5).map(e => (e.textContent || e.getAttribute('aria-label') || e.className).trim().slice(0, 14) + ' ' + Math.round(e.getBoundingClientRect().height));
    const clean = els.map(r => { const k = r.cloneNode(true); for (const x of k.querySelectorAll('[data-proper], svg, [hidden]')) x.remove(); return (k.textContent ?? '').replace(/\s+/g, ' '); }).join(' ');
    const red = els.flatMap(r => [r, ...r.querySelectorAll('*')]).filter(e => !e.closest('.sj-tng') && vis(e)).filter(e => { const q = /rgba?\((\d+), (\d+), (\d+)/.exec(getComputedStyle(e).color); return !!q && +q[1] > 170 && +q[2] < 90 && +q[3] < 90; }).map(e => own(e).slice(0, 12));
    return {n: els.length, small: small.slice(0, 4), low: low.slice(0, 4), clean, red: red.slice(0, 3), over: document.documentElement.scrollWidth - innerWidth};
  };
  const okRule = g => g.n > 0 && !g.small.length && !g.low.length && !screenHits(g.clean).length && !BAN57.test(g.clean) && !g.red.length && g.over <= 0;
  const whyR = g => JSON.stringify({small: g.small, low: g.low, words: screenHits(g.clean), ban: (g.clean.match(BAN57) ?? [])[0] ?? null, red: g.red, over: g.over}).slice(0, 300);
  for (const [width, big] of [[390, false], [320, false], [320, true]]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul', reducedMotion: 'reduce'});
    await QUIET(ctx);
    await ctx.addInitScript(b => { try { localStorage.setItem('su-big-text', b ? '1' : '0'); } catch { /* 저장소 없음 */ } }, big);
    const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    const Wd = W + width + (big ? ' 큰 글씨' : '') + ' ', main = width === 390 && !big;
    // 가) 「왜 사?」 결과 — 답은 첫째씩 · 7번만 「안 정함」(쉬어 가는 답 → 「팔 곳 다시 정해 보기」)
    await open(p, '#/q/' + QC57); await p.waitForSelector('#su .su-a', {timeout: 15000}).catch(() => {});
    for (let i = 0; i < 11; i++) { const b = (await p.$$('#su .su-a'))[i === 6 ? 2 : 0]; if (!b) break; await b.click(); await p.waitForTimeout(200); }
    await p.waitForTimeout(400);
    const look = () => p.evaluate(k => { const d = document.querySelector('#su details.su-note1'), lf = document.querySelector('#su section.su-lossf'), t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim();
      return {has: !!d, n: document.querySelectorAll('#su details.su-note1').length, after: !!d && !!lf && lf.nextElementSibling === d, open: !!d?.open, sum: t(d?.querySelector('summary > span')), sumH: Math.round(d?.querySelector('summary')?.getBoundingClientRect().height ?? 0),
        labels: [...(d?.querySelectorAll('label.su-nbl > .su-nbt > span:first-child') ?? [])].map(t), max: d?.querySelector('input.su-nbw')?.getAttribute('maxlength') ?? null, reason: d?.querySelector('input.su-nbw')?.value ?? null, msg: t(d?.querySelector('.su-nbm')),
        recs: (() => { try { return JSON.parse(localStorage.getItem(k[0]) || '[]'); } catch { return null; } })(), notes: (() => { try { return JSON.parse(localStorage.getItem(k[1]) || '[]'); } catch { return null; } })(), fix: !!document.querySelector('#su button.su-fix')}; }, [WK57, KEY57]);
    const a0 = await look();
    await p.click('#su details.su-note1 > summary').catch(() => {}); await p.waitForTimeout(250);
    const rA = await p.evaluate(RULE57, ['#su details.su-note1', '#su section.su-lossf']);
    check(a0.has && a0.n === 1 && a0.after && !a0.open && a0.sum === '내 공책 한 장 · 적지 않아도 돼요' && a0.sumH >= 47.5 && JSON.stringify(a0.labels) === JSON.stringify(['왜 사요?', '넣을 돈(원)', '내가 산 값(원)', '값이 내리면 팔 곳(원)']) && a0.max === '40' && okRule(rA) && !errs.length,
      Wd + '가) 「왜 사?」 결과 — 「먼저, 잃을 수 있는 돈」 바로 밑 접힌 칸 「내 공책 한 장 · 적지 않아도 돼요」(처음 닫힘 · 48 넘게) · 칸 넷(왜 사요? 40자 · 넣을 돈 · 내가 산 값 · 값이 내리면 팔 곳) · 글 17 · 누르는 곳 48 · 쓰지 않는 말 · 「%」 · 영어 0 · 넘침 0', JSON.stringify({...a0, recs: undefined, notes: undefined}).slice(0, 300) + ' ' + whyR(rA) + ' ' + errs.slice(0, 2).join(' | '));
    const REASON = '오래 지켜볼 회사라서 조금만 사 봐요';
    await p.fill('#su details.su-note1 input.su-nbw', REASON).catch(() => {}); await p.fill('#su details.su-note1 input.su-nba', '1000000').catch(() => {}); await p.fill('#su details.su-note1 input.su-nbs', '50,000').catch(() => {});
    const rd = await p.evaluate(() => [...document.querySelectorAll('#su details.su-note1 .su-nbh')].map(e => (e.textContent ?? '').trim()));
    await p.click('#su details.su-note1 button.su-nbgo').catch(() => {}); await p.waitForTimeout(250);
    const a1 = await look(), rec0 = a1.recs?.[0], note0 = (a1.notes ?? []).find(o => o?.from === rec0?.at);
    const recKeys = rec0 ? Object.keys(rec0).sort().join() : '', RK = ['answers', 'asOf', 'at', 'bigDay', 'code', 'day', 'groups', 'name', 'picks', 'price', 'promise', 'reds', 'score', 'verdict', 'why'].join();
    check(!!rec0 && !!note0 && note0.reason === REASON && note0.amt === 1000000 && note0.sell === 50000 && note0.buy == null && note0.act == null && note0.code === QC57 && recKeys === RK && rec0.why === null && rec0.promise === null
        && a1.msg === '공책에 적었어요. 매매일지에서 다시 볼 수 있어요.' && JSON.stringify(rd) === JSON.stringify(['100만원', '', '5만원']),
      Wd + '가) 공책에 적기 — 이 휴대폰 열쇠 su-buy-v1 한 장(끈 = 방금 남긴 매매일지 줄 · 까닭 · 넣을 돈 · 팔 곳 · 산 값 안 적으면 「샀어요」 아님) · 매매일지 줄 꼴 그대로(why · promise null) · 돈 칸 밑 읽기 「100만원」', JSON.stringify({note0, recKeys, msg: a1.msg, rd}).slice(0, 500));
    if (main) { // 가-2) 「팔 곳 다시 정해 보기」(주문 1130-1243 · musk-1023b) — 다시 끝내면 새 매매일지 줄 · 공책도 새 줄로(옛 줄은 지우지 않음) · 칸이 열린 채 내 글 그대로
      await p.click('#su button.su-fix').catch(() => {}); await p.waitForTimeout(300);
      const b0 = (await p.$$('#su .su-a'))[0]; if (b0) { await b0.click(); await p.waitForTimeout(400); }
      const a2 = await look(), rec1 = a2.recs?.[0], mv = (a2.notes ?? []).filter(o => o?.reason === REASON);
      check(a1.fix && !!rec1 && rec1.at !== rec0.at && a2.recs.some(r => r?.at === rec0.at) && mv.length === 1 && mv[0].from === rec1.at && Array.isArray(mv[0].froms) && mv[0].froms.includes(rec0.at) && a2.open && a2.reason === REASON && a2.has,
        Wd + '가-2) 「팔 곳 다시 정해 보기」로 다시 끝내면 — 새 매매일지 줄 · 적은 공책도 새 줄로 옮김(지우지 않음 · 옛 끈은 froms) · 칸은 열린 채 내 글 그대로', JSON.stringify({fix: a1.fix, rec0: rec0?.at, rec1: rec1?.at, mv: mv.map(o => [o.from, o.froms]), open: a2.open, reason: a2.reason}).slice(0, 400));
    }
    // 나) 매매일지 — 「샀어요 / 안 샀어요」 · 산 값 적기 · 지금 얼마?
    const recA = (await look()).recs?.[0];
    await open(p, '#/j'); await p.waitForTimeout(500);
    const sel = '#su .su-jn[data-from="' + recA?.at + '"]';
    const j0 = await p.evaluate(s => { const b = document.querySelector(s), t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(); return {has: !!b, rows: document.querySelectorAll('#su li.su-jr .su-jn').length, all: document.querySelectorAll('#su li.su-jr').length, reason: t(b?.querySelector('.su-jnr q')), nums: [...(b?.querySelectorAll('.su-jnn') ?? [])].map(t),
      bt: [...(b?.querySelectorAll('button.su-jnb') ?? [])].map(e => [t(e), e.getAttribute('aria-pressed'), Math.round(e.getBoundingClientRect().height)]), jw: document.querySelectorAll('#su .su-jw').length}; }, sel);
    await p.click(sel + ' button.su-jnb[data-act="buy"]').catch(() => {}); await p.waitForTimeout(300);
    const j1 = await p.evaluate(s => ({form: !!document.querySelector(s + ' form.su-jnf'), pressed: document.querySelector(s + ' button.su-jnb[data-act="buy"]')?.getAttribute('aria-pressed'), focus: document.activeElement?.matches?.(s + ' button.su-jnb[data-act="buy"]') ?? false}), sel);
    await p.fill(sel + ' form.su-jnf input.su-nbb', String(Math.round(buy57))).catch(() => {}); await p.click(sel + ' form.su-jnf button.su-nbgo').catch(() => {}); await p.waitForTimeout(500);
    const j2 = await p.evaluate(([s, k]) => ({jw: document.querySelector(s + ' .su-jw')?.dataset.w ?? null, note: (() => { try { return JSON.parse(localStorage.getItem(k) || '[]').find(o => o?.from === s.match(/data-from="([^"]+)"/)[1]) ?? null; } catch { return null; } })()}), [sel, KEY57]);
    const today57 = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10), rowDay = recA ? new Date(Date.parse(recA.at) + 9 * 36e5).toISOString().slice(0, 10) : null;
    check(j0.has && j0.rows === j0.all && j0.all >= 1 && j0.reason === REASON && JSON.stringify(j0.nums) === JSON.stringify(['값이 내리면 팔 곳 50,000원', '넣을 돈 1,000,000원']) && JSON.stringify(j0.bt.map(x => [x[0], x[1]])) === JSON.stringify([['샀어요', 'false'], ['안 샀어요', 'false']]) && j0.bt.every(x => x[2] >= 47.5) && j0.jw === 0
        && j1.form && j1.pressed === 'true' && j1.focus && !!j2.note && j2.note.act === 'buy' && j2.note.buy === Math.round(buy57) && j2.note.day === rowDay && rowDay === today57 && !!j2.jw,
      Wd + '나) 매매일지 줄마다 「샀어요 / 안 샀어요」(48 넘게) · 내 까닭 · 팔 곳 · 넣을 돈 · 산 값을 적기 전엔 「지금 얼마?」 0 · 「샀어요」를 누르면 산 값 적기(누른 단추에 머묾) · 적으면 산 날 = 그 줄의 날', JSON.stringify({j0, j1, j2: {jw: j2.jw, act: j2.note?.act, buy: j2.note?.buy, day: j2.note?.day, rowDay}}).slice(0, 600));
    // 산 날을 지난 장날로 옮겨 「지금 얼마?」 숫자를 맞댐(이 휴대폰 공책만 고침 · 매매일지 줄은 그대로)
    await p.evaluate(([k, at, d0, b, a]) => { try { const L = JSON.parse(localStorage.getItem(k) || '[]'); const o = L.find(x => x?.from === at); if (o) { o.day = d0; o.buy = b; o.amt = a; } localStorage.setItem(k, JSON.stringify(L)); } catch { /* 저장소 없음 */ } }, [KEY57, recA?.at, d057, Math.round(buy57), amt57]);
    await open(p, '#/j'); await p.waitForTimeout(700);
    const j3 = await p.evaluate(s => { const b = document.querySelector(s + ' .su-jw'), t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim();
      return {w: b?.dataset.w ?? null, head: t(b?.querySelector('.su-jwh')), buyL: t(b?.querySelector('.su-jwb')), rows: [...(b?.querySelectorAll('dl.su-jwl > .su-jwr') ?? [])].map(r => [r.dataset.f, t(r.querySelector('dt')), t(r.querySelector('.su-jwv')), t(r.querySelector('.su-jwd')), t(r.querySelector('.su-jwa')), r.dataset.st, getComputedStyle(r.querySelector('.su-jwv')).color]), note: t(b?.querySelector('.su-jwn'))}; }, sel);
    const rJ = await p.evaluate(RULE57, ['#su .su-jn']);
    const wv = worthWant ? worthWant.map(x => x.slice(0, 6)) : null, gv = j3.rows.map(x => x.slice(0, 6));
    check(!!worthWant && j3.w === 'ok' && j3.head === '지금 얼마?' && j3.buyL === '내가 산 값 ' + F57(buy57) + '원 · ' + md57(d057) && JSON.stringify(gv) === JSON.stringify(wv) && j3.rows.every(x => x[5] !== 'dn' || x[6] === 'rgb(21, 101, 192)') && j3.note === '내가 산 값을 100원으로 놓고 셌어요.' && okRule(rJ) && !errs.length,
      Wd + '나) 지금 얼마? — 산 뒤 가장 낮을 때 먼저 · 그다음 지금 · 「100원이 ○원」 · 넣은 돈으로 치면 = 이 검사가 회사 값 · 장날로 따로 셈 · 내린 값만 파랑 · 빨강 0 · 「%」 0 · 글 17 · 누르는 곳 48 · 넘침 0', JSON.stringify({w: j3.w, buyL: j3.buyL, got: gv, want: wv, note: j3.note}).slice(0, 600) + ' ' + whyR(rJ));
    // 다) 한 달 전 약속 — 그날 내 글 먼저(45일 앞 기록 하나 + 공책 한 장을 이 휴대폰에 둠)
    const OLD = '그때는 값이 많이 내려 싸다고 봤어요';
    await p.evaluate(([wk, k, why]) => { try { const at = new Date(Date.now() - 45 * 864e5).toISOString(), R = JSON.parse(localStorage.getItem(wk) || '[]'), L = JSON.parse(localStorage.getItem(k) || '[]');
      R.push({at, asOf: null, code: '005930', name: '삼성전자', price: null, day: null, answers: new Array(11).fill(0), score: 2, reds: 0, verdict: '준비됐어, 정해 둔 대로만', groups: {이유: 2, 돈: 0, 때: 0, 마음: 0}, bigDay: null, why: null, promise: null, picks: []});
      L.push({id: 'b57', code: '005930', name: '삼성전자', buy: null, qty: null, day: null, at, from: at, reason: why, amt: null, sell: 50000, act: 'no', acts: [{a: 'no', at}]});
      localStorage.setItem(wk, JSON.stringify(R)); localStorage.setItem(k, JSON.stringify(L)); } catch { /* 저장소 없음 */ } }, [WK57, KEY57, OLD]);
    await open(p, '#/j'); await p.waitForTimeout(500);
    const dv = await p.evaluate(() => { const s = document.querySelector('#su section.su-due'), t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), kids = s ? [...s.children] : [], im = kids.findIndex(e => e.matches('.su-dmine')), iq = kids.findIndex(e => e.matches('p.su-kq'));
      return {has: !!s, im, iq, mine: t(s?.querySelector('.su-dmine .su-dmk')), why: t(s?.querySelector('.su-dmine .su-dmr q')), lines: [...(s?.querySelectorAll('.su-dmine .su-dmn') ?? [])].map(t), q: t(s?.querySelector('p.su-kq'))}; });
    const rD = await p.evaluate(RULE57, ['#su section.su-due .su-dmine']);
    check(dv.has && dv.im >= 0 && dv.iq > dv.im && dv.mine === '그날 내가 쓴 글이에요.' && dv.why === OLD && JSON.stringify(dv.lines) === JSON.stringify(['값이 내리면 팔 곳 50,000원', '그날은 안 샀어요.']) && dv.q === '그날 정한 대로 했어?' && okRule(rD),
      Wd + '다) 한 달 전 약속 — 그날 내가 쓴 글(까닭 → 팔 곳 → 샀나)이 「그날 정한 대로 했어?」(글 그대로)보다 먼저 · 글 17 · 쓰지 않는 말 0', JSON.stringify(dv).slice(0, 400) + ' ' + whyR(rD));
    // 라) 기록 한눈에 — 그때와 지금
    await open(p, '#/l/a'); await p.waitForTimeout(700);
    const tnLook = () => p.evaluate(() => { const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), m = document.querySelector('#su main.sj-page'), s = m?.querySelector(':scope > section.sj-tn'), secs = m ? [...m.querySelectorAll(':scope > section')] : [];
      return {has: !!s, n1: m ? m.querySelectorAll(':scope > section.sj-tn').length : 0, prevWk: !!s?.previousElementSibling?.matches('section.sj-wk'), wkFirst: secs.find(e => !e.matches('section.sj-halt, section.sj-when, section.sj-kid'))?.matches('section.sj-wk') ?? false /* 맨 위 「몇 시 값」 띠 · 어린이 말 사고파는 법(주문 1205-2005 ⑨) 다음이 7단 길(주문 1202-1241) */, h2: t(s?.querySelector(':scope > h2')), n: s?.dataset.n ?? null, day: s?.dataset.day ?? null, k: s?.dataset.k ?? null,
        days: s?.querySelector('.sj-tnn')?.dataset.days ?? '', dayT: t(s?.querySelector('.sj-tnd')), nav: [...(s?.querySelectorAll('button.sj-tnp') ?? [])].map(b => [t(b), b.disabled]),
        rows: [...(s?.querySelectorAll('li.sj-tnr') ?? [])].map(li => ({code: li.dataset.code, hid: li.hidden, name: t(li.querySelector('.sj-tnh')), k: t(li.querySelector('.sj-tnk')), v: t(li.querySelector('.sj-tnv')), g: t(li.querySelector('.sj-tng'))})),
        cnt: [...(s?.querySelectorAll('ul.sj-tnc > li') ?? [])].map(li => [li.dataset.f, t(li.querySelector('span')), t(li.querySelector('b'))]), now: t(s?.querySelector('.sj-tnnow')),
        cmp: [...(s?.querySelectorAll('dl.sj-tnm > div') ?? [])].map(d => [d.dataset.f, t(d.querySelector('dt')), t(d.querySelector('dd'))]), mk: t(s?.querySelector('.sj-tnmk')), none: t(s?.querySelector('.sj-tnnone')), fold: t(s?.querySelector('button.sj-tnf'))}; });
    const tv = await tnLook(), g0 = tnWant[0] ?? null;
    const viewOk = (v, g) => { if (!g) return false; const R = tnRows(g), open1 = Math.max(3, g.dn), fold = R.length > open1 + 1;
      return v.day === g.day && v.k === g.k && v.dayT === md57(g.day) && JSON.stringify(v.rows.map(({hid, ...x}) => x)) === JSON.stringify(R) && v.rows.every((r, i) => r.hid === (fold && i >= open1))
        && JSON.stringify(v.cnt) === JSON.stringify([['dn', '내린 곳', String(g.dn)], ['up', '오른 곳', String(g.up)], ['eq', '그대로', String(g.eq)]]) && v.now === '지금은 ' + md57(g.nowDay) + ' 마지막 값이에요.'
        && JSON.stringify(v.cmp) === JSON.stringify(g.n ? [['pick', '이 꾀가 고른 곳에 넣었으면', w57(g.pick)], ['mkt', '모든 회사에 나눠 넣었으면', w57(g.mkt)]] : [])
        && v.mk === (g.n ? (g.n < g.L.length ? '같은 날 같은 돈으로 쳤어요. 모든 회사 값이 있는 곳만 비교했어요.' : '같은 날 같은 돈으로 쳤어요.') : '모든 회사 값은 아직 없어요.') && v.fold === (fold ? '나머지 ' + (R.length - open1) + '곳 더 보기' : ''); };
    let tOk = tv.has && tv.n1 === 1 && tv.prevWk && tv.wkFirst && tv.h2 === '그때와 지금' && tv.n === String(tnWant.length) && tv.days === tnWant.map(g => g.day).join(' ');
    tOk = tOk && (tnWant.length ? viewOk(tv, g0) && (tnWant.length > 1 ? JSON.stringify(tv.nav) === JSON.stringify([['‹ 지난 기록', true], ['다음 기록 ›', false]]) : tv.nav.length === 0) : tv.none === '아직 비교할 기록이 없어요. 억지로 채우지 않았어요.' && !tv.rows.length);
    const rT = await p.evaluate(RULE57, ['#su section.sj-tn']);
    let tv2 = null;
    if (tnWant.length > 1) { await p.click('#su section.sj-tn button.sj-tnp[data-go="1"]').catch(() => {}); await p.waitForTimeout(250); tv2 = await tnLook(); tOk = tOk && viewOk(tv2, tnWant[1]) && tv2.nav[0]?.[1] === false; }
    check(tOk && okRule(rT) && !errs.length,
      Wd + '라) 기록 한눈에 — 「그때와 지금」이 7단 길 바로 아래(7단 길이 맨 위) · 처음 = 가장 옛 기록 · 회사 · 「○월 ○일 · ○번째 꾀가 고름」 · 그날 값 → 지금 값 · 많이 내린 것부터(내린 줄은 모두 보임) · 내린 곳 · 오른 곳 · 그대로 수 · 모든 회사에 나눠 넣었으면 = 이 검사가 su21.json sunLog × 정산 장부로 따로 셈(' + tnWant.length + '날) · 「다음 기록 ›」 · 글 17 · 누르는 곳 48 · 쓰지 않는 말 0 · 넘침 0',
      JSON.stringify({has: tv.has, prevWk: tv.prevWk, wkFirst: tv.wkFirst, n: tv.n, days: tv.days, want: tnWant.map(g => g.day).join(' '), day: tv.day, got: tv.rows.slice(0, 3), wantRows: g0 ? tnRows(g0).slice(0, 3) : null, cnt: tv.cnt, cmp: tv.cmp, wantCmp: g0 ? [g0.pick, g0.mkt, g0.n] : null, mk: tv.mk, fold: tv.fold, nav: tv.nav, day2: tv2?.day ?? null}).slice(0, 900) + ' ' + whyR(rT) + ' ' + errs.slice(0, 2).join(' | '));
    if (main) { // 바) 영어판 — 새 칸 한글 0(회사 이름 · 내가 쓴 글 빼고)
      const left = sels => p.evaluate(ss => { const out = []; for (const q of ss) for (const r of document.querySelectorAll(q)) { const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const x = n.nodeValue.trim(); if (x && /[가-힣]/.test(x) && !n.parentElement.closest('[data-proper], [hidden]')) out.push(x.slice(0, 30)); } } return {lang: document.documentElement.lang, out}; }, sels);
      await p.goto(base + '/su/?hl=en#/l/a', {waitUntil: 'networkidle'}).catch(() => {}); await p.waitForTimeout(1500);
      const e1 = await left(['#su section.sj-tn']);
      await p.goto(base + '/su/?hl=en#/j', {waitUntil: 'networkidle'}).catch(() => {}); await p.waitForTimeout(1500);
      const e2 = await left(['#su .su-jn', '#su .su-dmine']);
      await p.goto(base + '/su/?hl=en#/q/' + QC57, {waitUntil: 'networkidle'}).catch(() => {}); await p.waitForSelector('#su .su-a', {timeout: 15000}).catch(() => {});
      for (let i = 0; i < 11; i++) { const b = (await p.$$('#su .su-a'))[0]; if (!b) break; await b.click(); await p.waitForTimeout(220); }
      await p.waitForTimeout(800); await p.evaluate(() => { const d = document.querySelector('#su details.su-note1'); if (d) d.open = true; }); await p.waitForTimeout(500);
      const e3 = await left(['#su details.su-note1']);
      check(e1.lang === 'en' && !e1.out.length && e2.lang === 'en' && !e2.out.length && e3.lang === 'en' && !e3.out.length && !errs.length, Wd + '바) 영어판 — 그때와 지금 · 매매일지 내 공책 · 지금 얼마? · 그날 내 글 · 「왜 사?」 공책 칸에 한글 0(회사 이름 · 내가 쓴 글 빼고 · su-en-dict.js 짝)', JSON.stringify({e1, e2, e3}).slice(0, 500));
    }
    await ctx.close();
  }
}
{ // 58 멈춤 탭 — 365곳 회사를 업종별로 모두(주문 1202-1015 · 사장님 2026-12-02(서울) 10:15 「멈춤탭을 365개 종목을 다 나열하고 업종별로 해」)
  //   가) #/q/all — 회사 줄 = 새 판 board.json 회사 모두 한 번씩(이 검사가 자료로 따로 셈 · 업종 이름 가나다 · 업종 안은 판 차례) · 칸마다 「n곳」 = 줄 수 · 줄 = #/q/<번호> · 이름 = 판 이름
  //       업종 이름 영어 글자 0 · 글 17 넘게 · 누르는 곳 48 넘게 · 가로 넘침 0(390 · 320) · 켜진 탭 「멈춤」 = #/q/all · 갈래 줄 「왜 사?」 켜짐 = #/q/all · 회사 없이 물어보기 = #/q
  //   나) 업종으로 바로 가기 — 고르면 그 업종 칸이 화면 위쪽 · 회사를 누르면 그 회사 「왜 사?」 첫 물음(머리 글에 회사 이름) · 화면 오류 0
  const W = '58 ', OTHER = '그 밖 분야';
  const B58 = await J('/su/data/view/board.json').catch(() => null), cos = new Map((Array.isArray(B58?.companies) ? B58.companies : []).filter(c => /^[0-9A-Z]{6}$/.test(String(c?.code ?? ''))).map(c => [c.code, String(c.name ?? '').trim() || c.code]));
  // 새 365곳(주문 1212-1409 · 「멈춤 탭 목록을 새 365곳으로 바꾸고, 꾀 일곱으로 묶어요.」) — 꾀 묶음(/su/data/view/p7.json)이 판과 맞고 꾸준 탭 자료(su-pick7.json funnel.poolK · 같은 장날)와 꾀마다 같은 회사면
  //   칸 = 꾀 일곱(꾸준 탭 차례 · 꾀 안은 p7 차례 = 회사 크기 큰 차례) · 아니면 옛것처럼 업종 가나다
  const P58 = await J('/su/data/view/p7.json').catch(() => null), F58 = (await J('/su/data/su-pick7.json').catch(() => null))?.funnel ?? null;
  const NM58 = {g33: '적 첩자 쓰기', g23: '먼 데 사귀고 가까운 데 치기', g25: '기둥 바꾸기', g31: '미인 꾀', g10: '웃음 속 칼', g05: '불난 틈 타기', g11: '대신 쓰러지기'};
  const p7on = !!P58 && P58.schema === 'su-u7-1' && JSON.stringify(P58.kinds) === JSON.stringify(Object.keys(NM58)) && (() => { const all = P58.kinds.flatMap(k => (Array.isArray(P58.k?.[k]) ? P58.k[k] : [null])); return all.length === cos.size && new Set(all).size === all.length && all.every(c => cos.has(c)); })();
  const p7same = p7on && F58?.day === P58.day && P58.kinds.every(k => JSON.stringify([...(F58?.poolK?.[k] ?? [])].sort()) === JSON.stringify([...P58.k[k]].sort()));
  if (P58) check(p7on && p7same && cos.size === 365, W + '꾀 일곱 새 365곳 — 멈춤 판 회사 ' + cos.size + '곳 = 꾀 묶음 · 꾸준 탭 자료와 꾀마다 같은 회사(' + (P58?.day ?? '') + ' 장날)', JSON.stringify({p7on, p7same, n: cos.size, day: P58?.day, fday: F58?.day, kinds: P58?.kinds}).slice(0, 600));
  const want = p7on ? P58.kinds.map(k => [NM58[k], P58.k[k]]).filter(([, r]) => r.length) : (() => { const by = new Map(), seen = new Set();
    for (const g of Array.isArray(B58?.groups) ? B58.groups : []) { const lab = String(g?.label ?? g?.industry ?? '').trim().replace(/IT\s?/g, '정보 기술 ').replace(/\s+/g, ' ').trim() || OTHER, rows = (Array.isArray(g?.codes) ? g.codes : []).filter(c => cos.has(c) && !seen.has(c)); rows.forEach(c => seen.add(c)); if (rows.length) by.set(lab, [...(by.get(lab) ?? []), ...rows]); }
    const rest = [...cos.keys()].filter(c => !seen.has(c)); if (rest.length) by.set(OTHER, [...(by.get(OTHER) ?? []), ...rest]);
    return [...by.entries()].sort((a, b) => (a[0] === OTHER) - (b[0] === OTHER) || a[0].localeCompare(b[0], 'ko')); })();
  for (const width of [390, 320]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul', reducedMotion: 'reduce'});
    await QUIET(ctx); const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    await open(p, '#/q/all'); await p.waitForSelector('#su main.sj-page[data-page="stop365"] section.su-sind a.su-sco', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(300);
    const v = await p.evaluate(() => { const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), m = document.querySelector('#su main.sj-page[data-page="stop365"]');
      const secs = [...(m?.querySelectorAll('section.su-sind') ?? [])].map(s => ({lab: t(s.querySelector('h2.su-sindh > b')), n: t(s.querySelector('h2.su-sindh > .su-sindn')), id: s.id,
        rows: [...s.querySelectorAll('ul.su-sindl > li > a.su-sco')].map(a => [a.getAttribute('href') ?? '', t(a.querySelector('.su-sconm') ?? a), a.getAttribute('data-code') ?? '', Math.round(a.getBoundingClientRect().height), parseFloat(getComputedStyle(a.querySelector('b') ?? a).fontSize)])}));
      const sb = [...document.querySelectorAll('#su > nav.sj-stopnav a.sj-stopb')], tb = [...document.querySelectorAll('#su .sj-tabs a.sj-tab')], sel = m?.querySelector('select.su-sjump');
      return {has: !!m, h1: t(document.querySelector('#su h1')), secs, wide: document.documentElement.scrollWidth <= innerWidth + 1,
        stop: sb.map(a => [t(a), a.getAttribute('href'), a.getAttribute('aria-current') === 'page']), tab: tb.map(a => [t(a.querySelector('span')), a.getAttribute('href'), a.getAttribute('aria-current') === 'page']),
        free: m?.querySelector('a.su-sfree')?.getAttribute('href') ?? null, freeH: Math.round(m?.querySelector('a.su-sfree')?.getBoundingClientRect().height ?? 0),
        sel: sel ? {n: sel.options.length, h: Math.round(sel.getBoundingClientRect().height), fs: parseFloat(getComputedStyle(sel).fontSize)} : null,
        big: t(m?.querySelector('.su-two .su-bv')), en: [...(m?.querySelectorAll('h2.su-sindh > b') ?? [])].map(t).filter(x => /[A-Za-z]/.test(x))}; });
    const got = v.secs.map(s => [s.lab, s.rows.map(r => r[2])]), wantJ = JSON.stringify(want), rows = v.secs.flatMap(s => s.rows);
    const rowsOk = rows.every(r => r[0] === '#/q/' + r[2] && r[1] === cos.get(r[2]) && r[3] >= 47.5 && r[4] >= 16.95) && v.secs.every(s => s.n === s.rows.length + '곳');
    const tabOk = v.tab.length === 9 && v.tab[3]?.[0] === '멈춤' && v.tab[3]?.[1] === '#/q/all' && v.tab[3]?.[2] && v.stop.length === 2 && v.stop[0][1] === '#/q/all' && v.stop[0][2] && v.stop[1][1] === '#/m';
    check(!!B58 && cos.size > 0 && v.has && JSON.stringify(got) === wantJ && rows.length === cos.size && new Set(rows.map(r => r[2])).size === cos.size && rowsOk && tabOk && v.free === '#/q' && v.freeH >= 47.5 && v.sel && v.sel.n === want.length + 1 && v.sel.h >= 47.5 && v.sel.fs >= 16.95 && v.big === cos.size + '곳' && !v.en.length && v.wide,
      W + width + ' 가) 멈춤 탭 #/q/all — 회사 ' + cos.size + '곳 모두 한 번씩 · ' + (p7on ? '꾀 ' + want.length + '칸(꾸준 탭 차례)' : '업종 ' + want.length + '칸 가나다') + ' · 칸마다 「n곳」 · 줄 = 그 회사 「왜 사?」 · 48 · 17 넘게 · 탭 「멈춤」 · 갈래 「왜 사?」 = #/q/all · 회사 없이 물어보기 = #/q · 넘침 0',
      JSON.stringify({n: rows.length, want: cos.size, secs: v.secs.length, wantSecs: want.length, firstGot: got.slice(0, 2), firstWant: want.slice(0, 2), bad: rows.filter(r => !(r[0] === '#/q/' + r[2] && r[1] === cos.get(r[2]) && r[3] >= 47.5 && r[4] >= 16.95)).slice(0, 3), tab: v.tab, stop: v.stop, free: v.free, sel: v.sel, big: v.big, en: v.en, wide: v.wide}).slice(0, 700));
    if (p7on) { // 다) · 라) · 마) 멈춤 탭 다섯(주문 1213-0828 · 사장님 2026-12-13(서울) 08:28 · 09:12 「응」 — 고른 기준 · 등록한 날 · 회사마다 한 달 꺾은선 · 골라 보기 다섯) — 이 검사가 판 · p7 로 따로 셈
      const CO = new Map(B58.companies.map(c => [c.code, c])), secT = x => (typeof x === 'string' && x.trim() ? x.trim().replace(/IT\s?/g, '정보 기술 ').replace(/\s+/g, ' ').trim() : null);
      const mdK = d => `${+d.slice(5, 7)}월 ${+d.slice(8, 10)}일`, hmK = hm => { const H = +hm.slice(0, 2), M = +hm.slice(3, 5); return `${H < 12 ? '오전' : '오후'} ${H % 12 || 12}시${M ? ' ' + M + '분' : ''}`; }, nk = v => v.toLocaleString('ko-KR');
      const mvOf = c => (Array.isArray(c) && c.length >= 2 && c.every(x => Number.isFinite(x) && x > 0) ? c[c.length - 1] - c[0] : null), H58 = P58.how ?? {};
      const crit = /^\d{4}-\d{2}-\d{2}$/.test(H58.day ?? '') && /^\d{2}:\d{2}$/.test(H58.hm ?? '') && [H58.all, H58.in, H58.n].every(x => Number.isInteger(x) && x > 0)
        ? ['고른 기준 · 등록한 날', `${mdK(H58.day)} ${hmK(H58.hm)} 값으로 골라 등록했어요.`, `${nk(H58.all)}곳 → 1만 원 넘는 곳 ${nk(H58.in)}곳 → ${H58.rule === 'pick7-v2' ? '오를 가능성이 큰' : '꾀 일곱에 가까운'} ${nk(H58.n)}곳`, '장날 오후 2시에 다시 고르면, 그날로 바꿔 적어요.'] : null;
      const dvOf = c => (Array.isArray(c) && c.length >= 2 && c.slice(-2).every(x => Number.isFinite(x) && x > 0) ? c[c.length - 1] - c[c.length - 2] : null); // 어제보다(주문 1213-1807) — 판 c 끝 둘
      const rowW = code => { const c = CO.get(code), d = mvOf(c?.c), r = P58.reg?.[code], e = dvOf(c?.c);
        return [c?.close > 0 ? nk(c.close) + '원' : '', d == null ? null : d ? `한 달 ${d > 0 ? '+' : '−'}${nk(Math.abs(d))}원` : '한 달 그대로', d == null ? '' : d > 0 ? 'up' : d < 0 ? 'dn' : 'eq', d == null ? 0 : c.c.length, /^\d{4}-\d{2}-\d{2}$/.test(r ?? '') ? mdK(r) + ' 등록' : null, secT(c?.sector ?? c?.group?.label ?? null),
          e == null ? null : e ? `어제보다 ${e > 0 ? '+' : '−'}${nk(Math.abs(e))}원` : '어제와 같아요', e == null ? '' : e > 0 ? 'up' : e < 0 ? 'dn' : 'eq']; };
      const g7 = await p.evaluate(() => { const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), m = document.querySelector('#su main.sj-page[data-page="stop365"]'), cr = m?.querySelector('section.su-scrit'), f = m?.querySelector('section.su-sflt');
        const ctl = [...(f?.querySelectorAll('select.su-sfsel, button.su-sfb') ?? [])].map(e => [e.tagName, e.className, Math.round(e.getBoundingClientRect().height), parseFloat(getComputedStyle(e).fontSize), t(e.closest('label')?.querySelector('.su-sflk') ?? e)]);
        return {crit: cr ? [t(cr.querySelector('h2')), ...[...cr.querySelectorAll(':scope > p')].map(t)] : null, flt: t(f?.querySelector('h2')), ctl, shown: t(f?.querySelector('.su-sfn')), opts: [...(f?.querySelector('select.su-sfind')?.options ?? [])].map(o => o.value),
          rows: [...(m?.querySelectorAll('a.su-sco7') ?? [])].map(a => { const sv = a.querySelector('svg.su-spk'), pl = sv?.querySelector('polyline');
            return [a.getAttribute('data-code'), t(a.querySelector('.su-scopx')), a.querySelector('.su-scomv') ? t(a.querySelector('.su-scomv')) : null, sv?.getAttribute('data-mv') ?? '', pl ? (pl.getAttribute('points') ?? '').trim().split(/\s+/).length : 0, a.querySelector('.su-scord') ? t(a.querySelector('.su-scord')) : null, a.querySelector('.su-scorg [data-proper]') ? t(a.querySelector('.su-scorg [data-proper]')) : null, sv ? Math.round(sv.getBoundingClientRect().width) : 0, a.querySelector('.su-scodv') ? t(a.querySelector('.su-scodv')) : null, a.querySelector('.su-scodv')?.getAttribute('data-mv') ?? '', a.querySelector('.su-scodv') ? getComputedStyle(a.querySelector('.su-scodv')).display : '']; }),
          by: [...(f?.querySelectorAll('button.su-sfm') ?? [])].map(e => [t(e), e.getAttribute('aria-pressed'), Math.round(e.getBoundingClientRect().height), parseFloat(getComputedStyle(e).fontSize)]), say: t(f?.querySelector('.su-sfsaym'))}; });
      const badRow = g7.rows.filter(r => { const w = rowW(r[0]); return !(r[1] === w[0] && r[2] === w[1] && r[3] === w[2] && r[4] === w[3] && r[5] === w[4] && r[6] === w[5] && (!w[3] || r[7] >= 100) && r[8] === w[6] && r[9] === w[7] && (r[8] == null || r[10] === 'none')); }); // 어제보다 글은 처음(한 달)엔 숨김
      check(!!crit && JSON.stringify(g7.crit) === JSON.stringify(crit), W + width + ' 다) 고른 기준 · 등록한 날 칸 = p7 그 장날 · 시각 · 모든 회사 · 1만 원 넘는 곳 · 365곳(따로 셈)', JSON.stringify({got: g7.crit, want: crit}).slice(0, 600));
      check(g7.rows.length === cos.size && !badRow.length && g7.rows.filter(r => r[4]).length >= cos.size * 0.9,
        W + width + ' 라) 회사마다 값 · 한 달 꺾은선(판 스물하나 · 점 수 · 오름 빨강 · 내림 파랑) · 「한 달 ±원」 · 「어제보다 ±원」(처음엔 숨김) · 분야 · 처음 365곳에 든 날 「○월 ○일 등록」 — 모두 판 · p7 과 같음',
        JSON.stringify({n: g7.rows.length, bad: badRow.length, first: badRow.slice(0, 2).map(r => [r, rowW(r[0])]), spk: g7.rows.filter(r => r[4]).length}).slice(0, 700));
      const ctlOk = g7.ctl.length === 5 && g7.ctl.filter(c => c[0] === 'SELECT').length === 2 && g7.ctl.every(c => c[2] >= 47.5 && c[3] >= 16.95) && JSON.stringify(g7.ctl.map(c => c[4])) === JSON.stringify(['가격대', '업종', '오른 곳', '내린 곳', '오를 듯한 곳']);
      if (width === 390) { // 마) 골라 보기 다섯 — 하나씩 켜고 보이는 회사 = 따로 셈
        const all = [...cos.keys()], ind1 = g7.opts.find(v => v) ?? '', el = new Set(Array.isArray(P58.eleven) ? P58.eleven : []);
        const cases = [['band', 'b2', all.filter(c => CO.get(c)?.close >= 30000 && CO.get(c)?.close < 100000)], ['ind', ind1, all.filter(c => secT(CO.get(c)?.sector ?? CO.get(c)?.group?.label ?? null) === ind1)],
          ['up', null, all.filter(c => mvOf(CO.get(c)?.c) > 0)], ['dn', null, all.filter(c => mvOf(CO.get(c)?.c) < 0)], ['p7', null, all.filter(c => el.has(c))]];
        const res = [];
        for (const [k, v, wantC] of cases) {
          await p.evaluate(() => document.querySelector('#su button.su-sfr:not([hidden])')?.click()); await p.waitForTimeout(100);
          if (k === 'band') await p.selectOption('#su select.su-sfband', v).catch(() => {}); else if (k === 'ind') await p.selectOption('#su select.su-sfind', v).catch(() => {}); else await p.click(`#su button.su-sfb[data-f="${k}"]`).catch(() => {});
          await p.waitForTimeout(200);
          const g = await p.evaluate(() => { const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim();
            const secs = [...document.querySelectorAll('#su section.su-sind')].map(s => ({hid: s.hidden, n: t(s.querySelector('.su-sindn')), vis: [...s.querySelectorAll('ul.su-sindl > li')].filter(li => !li.hidden).map(li => li.querySelector('a.su-sco')?.getAttribute('data-code'))}));
            return {shown: t(document.querySelector('#su .su-sfn')), vis: secs.flatMap(s => s.vis), secOk: secs.every(s => (s.vis.length ? !s.hid && s.n === s.vis.length + '곳' : s.hid)), pressed: [...document.querySelectorAll('#su button.su-sfb')].map(b => b.getAttribute('aria-pressed')), none: !document.querySelector('#su .su-sfnone')?.hidden}; });
          res.push([k, wantC.length, g.vis.length, JSON.stringify([...g.vis].sort()) === JSON.stringify([...wantC].sort()) && g.shown === g.vis.length + '곳이 보여요.' && g.secOk && g.none === !wantC.length && (['up', 'dn', 'p7'].includes(k) ? g.pressed.filter(x => x === 'true').length === 1 : g.pressed.every(x => x === 'false'))]);
        }
        // 견주는 때 둘(주문 1213-1807) — 어제보다로 바꾸면 오른 곳 · 내린 곳 = 판 c 끝 둘 따로 셈 · 줄 글 = 어제보다 · 설명 줄 바뀜 · 모두 보기 = 한 달로 되돌림
        const byOk0 = JSON.stringify(g7.by.map(b => [b[0], b[1]])) === JSON.stringify([['한 달', 'true'], ['어제보다', 'false']]) && g7.by.every(b => b[2] >= 47.5 && b[3] >= 16.95) && g7.say === '오른 곳과 내린 곳은 한 달 꺾은선의 처음과 끝을 견줘요.';
        const resD = [];
        for (const [k, wantC] of [['up', all.filter(c => dvOf(CO.get(c)?.c) > 0)], ['dn', all.filter(c => dvOf(CO.get(c)?.c) < 0)]]) {
          await p.evaluate(() => document.querySelector('#su button.su-sfr:not([hidden])')?.click()); await p.waitForTimeout(100);
          await p.click('#su button.su-sfm[data-by="d"]').catch(() => {}); await p.click(`#su button.su-sfb[data-f="${k}"]`).catch(() => {}); await p.waitForTimeout(200);
          const g = await p.evaluate(() => { const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), lis = [...document.querySelectorAll('#su ul.su-sindl > li')].filter(li => !li.hidden), a0 = lis[0]?.querySelector('a.su-sco7');
            return {vis: lis.map(li => li.querySelector('a.su-sco')?.getAttribute('data-code')), shown: t(document.querySelector('#su .su-sfn')), say: t(document.querySelector('#su .su-sfsaym')), by: [...document.querySelectorAll('#su button.su-sfm')].map(b => b.getAttribute('aria-pressed')).join(','),
              lists: [...document.querySelectorAll('#su ul.su-sindl')].every(u => u.getAttribute('data-by') === 'd'), dShow: a0 ? getComputedStyle(a0.querySelector('.su-scodv') ?? a0).display !== 'none' && getComputedStyle(a0.querySelector('.su-scomv') ?? a0).display === 'none' : false}; });
          resD.push([k, wantC.length, g.vis.length, JSON.stringify([...g.vis].sort()) === JSON.stringify([...wantC].sort()) && g.shown === g.vis.length + '곳이 보여요.' && g.say === '오른 곳과 내린 곳은 어제 값과 견줘요.' && g.by === 'false,true' && g.lists && (!wantC.length || g.dShow)]);
        }
        await p.evaluate(() => document.querySelector('#su button.su-sfr:not([hidden])')?.click()); await p.waitForTimeout(150);
        const backBy = await p.evaluate(() => [[...document.querySelectorAll('#su button.su-sfm')].map(b => b.getAttribute('aria-pressed')).join(','), [...document.querySelectorAll('#su ul.su-sindl')].every(u => u.getAttribute('data-by') === 'm')]);
        check(byOk0 && resD.every(r => r[3]) && resD.every(r => r[1] > 0) && backBy[0] === 'true,false' && backBy[1],
          W + '390 바) 견주는 때 둘(한 달 · 어제보다 · 48 · 17 넘게) — 어제보다로 바꾸면 오른 곳 · 내린 곳 = 판 끝 둘 따로 셈 · 줄 글 「어제보다 ±원」 · 설명 줄 바뀜 · 모두 보기 = 한 달',
          JSON.stringify({by: g7.by, say: g7.say, resD, backBy}).slice(0, 700));
        const back = await p.evaluate(() => [...document.querySelectorAll('#su ul.su-sindl > li')].filter(li => !li.hidden).length);
        check(ctlOk && res.every(r => r[3]) && back === cos.size && cases.every(c => c[2].length > 0),
          W + '390 마) 골라 보기 다섯(가격대 · 업종 · 오른 곳 · 내린 곳 · 오를 듯한 곳) — 48 · 17 넘게 · 켜면 보이는 회사 = 판 · p7 따로 셈 · 칸마다 「n곳」 · 빈 칸 숨김 · 「n곳이 보여요」 · 모두 보기 = 365곳',
          JSON.stringify({ctl: g7.ctl, res, back, ind1}).slice(0, 700));
      } else check(ctlOk, W + width + ' 마) 골라 보기 다섯 — 고르기 칸 둘 · 누름 단추 셋 · 48 · 17 넘게', JSON.stringify(g7.ctl).slice(0, 400));
    }
    if (width === 390 && want.length > 2) { // 나) 바로 가기 · 회사 누르기
      const k = Math.min(want.length - 1, Math.floor(want.length / 2));
      await p.selectOption('#su select.su-sjump', String(k)).catch(() => {}); await p.waitForTimeout(500);
      const j = await p.evaluate(i => { const s = document.getElementById('su-sind-' + i), r = s?.getBoundingClientRect(); return {lab: (s?.querySelector('h2.su-sindh > b')?.textContent ?? '').trim(), top: r ? Math.round(r.top) : null, h: innerHeight, sel: document.querySelector('#su select.su-sjump')?.value ?? null}; }, k);
      const code = want[k][1][0];
      await p.click('#su section#su-sind-' + k + ' a.su-sco[data-code="' + code + '"]').catch(() => {}); await p.waitForFunction(c => location.hash === '#/q/' + c && !!document.querySelector('#su .su-ans'), code, {timeout: 15000}).catch(() => {}); await p.waitForTimeout(300);
      const q = await p.evaluate(() => ({hash: location.hash, kick: (document.querySelector('#su main.sj-page .sj-k')?.textContent ?? '').replace(/\s+/g, ' ').trim(), h1: (document.querySelector('#su h1')?.textContent ?? '').trim(), ans: document.querySelectorAll('#su .su-ans .su-a').length}));
      check(j.lab === want[k][0] && j.top != null && j.top >= -2 && j.top < j.h / 2 && j.sel === '' && q.hash === '#/q/' + code && q.kick.includes(cos.get(code)) && q.h1 === '왜 사?' && q.ans === 3,
        W + '390 나) 업종으로 바로 가기 — 고른 업종 칸이 화면 위쪽(고르기 칸은 다시 비움) · 회사를 누르면 그 회사 「왜 사?」 첫 물음(머리 글에 회사 이름 · 답 셋)', JSON.stringify({j, want: want[k][0], code, q}));
    }
    check(!errs.length, W + width + ' 화면 오류 0', errs.slice(0, 3).join(' / '));
    await ctx.close();
  }
}
{ // 59 정산 쪽 맨 위 「몇 시 값」 띠(주문 1202-1241 · 사장님 2026-12-02(서울) 12:41 「응」 — 물음 「다음으로, 정산 쪽 맨 위에 몇 시 값인지 크게 보여 드릴까요?」의 답)
  //   가) 기록 탭에서 정산 「지금」 값을 쓰는 쪽 일곱(한눈에 · 기록장 · 돈 셈 · 산 회사 · 7단 처음 · 7단 들고 있는 것 · 꾀 사고판 회사) — main 첫 칸 하나 · 이 검사가 정산 자료에서 따로 셈:
  //       장날 낮(live)이면 「지금 값 · ○월 ○일」 + 큰 시각 「오후 1시 1분」 · 아니면 「지금 값 · 판 날」 + 「마지막 값」 · 한 줄 풀이 · 큰 글 26 넘게 · 모든 글 17 넘게 · 첫 화면 안 · 쪽 폭 가득 · 빨강 0 · 넘침 0
  //   나) 띠가 없는 쪽 — 판 회사 · 7단 판 것 길(판 값 = 그날 마지막 값뿐) · 따져 보기 · 일지
  //   다) 영어판 — 띠에 한국어 글 0(돈 셈 · 한눈에)
  const W = '59 ', D59 = await J('/su/data/su21-settle.json').catch(() => null), L59 = liveM(D59), KR59 = /^g(0[1-9]|[12]\d|3[0-6])$/;
  const want59 = L59 ? {live: '1', day: L59.day, kick: '지금 값 · ' + mdM(L59.day), big: hmM(L59.hm), say: '장이 열린 날은 한 시간마다 새로 셈해요.', fs: 29.5}
    : DAYm.test(D59?.asOf ?? '') ? {live: '0', day: D59.asOf, kick: '지금 값 · ' + mdM(D59.asOf), big: '마지막 값', say: '장이 끝날 때 값이에요. 장이 열리면 한 시간마다 새로 셈해요.', fs: 25.5} : null;
  const k59 = (D59?.buys ?? []).map(b => D59?.kinds?.[b?.[1]]).find(k => KR59.test(k ?? '')) ?? 'g01', nSold59 = (D59?.sell?.s ?? []).filter(x => Array.isArray(x) && x[0] !== 'h').length;
  const ON = [['#/l/a', 'glance'], ['#/l', 'ledger'], ['#/r/t', 'settle'], ['#/l/b', 'held'], ['#/l/t', 'walk'], ['#/l/t/h', 'walk'], ['#/l/k/' + k59, 'ktr']];
  const OFF = [...(nSold59 ? [['#/l/s', 'sold'], ['#/l/t/s', 'walk']] : []), ['#/l/d', 'fall'], ['#/j', 'journal']];
  const look59 = p => p.evaluate(() => { const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), m = document.querySelector('#su main.sj-page'), s = m?.querySelector('section.sj-when');
    if (!s) return {page: m?.dataset.page ?? null, n: 0};
    const r = s.getBoundingClientRect(), mr = m.getBoundingClientRect(), cs = getComputedStyle(m), inner = mr.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), fs = [], w = document.createTreeWalker(s, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) { const e = n.parentElement; if (n.nodeValue.trim() && e && e.getBoundingClientRect().height) fs.push(parseFloat(getComputedStyle(e).fontSize)); }
    const red = [...s.querySelectorAll('*')].filter(e => { const q = /rgba?\((\d+), (\d+), (\d+)/.exec(getComputedStyle(e).color); return q && +q[1] > 170 && +q[2] < 90 && +q[3] < 90; }).length;
    return {page: m.dataset.page, n: m.querySelectorAll('section.sj-when').length, first: (m.firstElementChild?.matches('section.sj-halt') ? m.firstElementChild.nextElementSibling : m.firstElementChild) === s, /* 사고팔기 멈춤 띠(주문 1209-1418)가 있으면 그 바로 아래 */ live: s.dataset.live, day: s.dataset.day, kick: t(s.querySelector('.sj-whenk')), big: t(s.querySelector('.sj-whenb')), say: t(s.querySelector('.sj-whens')),
      bigFs: parseFloat(getComputedStyle(s.querySelector('.sj-whenb > b') ?? s).fontSize), fs: fs.length ? Math.min(...fs) : 0, top: Math.round(r.top + scrollY), bottom: Math.round(r.bottom + scrollY), vh: innerHeight, wide: r.width >= inner * 0.95 - 1, red, over: document.documentElement.scrollWidth - innerWidth}; });
  for (const width of [390, 320]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx); const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    const bad = [], seen = [];
    for (const [hash, page] of ON) {
      await open(p, hash); await p.waitForSelector('#su main.sj-page[data-page="' + page + '"] > section.sj-when', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(200);
      const g = await look59(p); seen.push([hash, g.n, g.big]);
      const ok = !!want59 && g.page === page && g.n === 1 && g.first && g.live === want59.live && g.day === want59.day && g.kick === want59.kick && g.big === want59.big && g.say === want59.say
        && g.bigFs >= want59.fs && g.fs >= 16.95 && g.bottom <= g.vh && g.wide && g.red === 0 && g.over <= 0;
      if (!ok) bad.push({hash, ...g});
    }
    check(!!want59 && !bad.length, W + width + ' 가) 기록 탭 정산 쪽 일곱 — main 첫 칸 「몇 시 값」 띠 하나 · ' + (want59 ? want59.kick + ' · ' + want59.big : '자료 없음') + ' · 풀이 한 줄 · 큰 글 ' + (want59?.fs ?? 26) + ' 넘게 · 17 넘게 · 첫 화면 안 · 쪽 폭 가득 · 빨강 0 · 넘침 0',
      JSON.stringify({want59, bad: bad.slice(0, 2), seen}).slice(0, 900));
    const off = [];
    for (const [hash, page] of OFF) { await open(p, hash); await p.waitForSelector('#su main.sj-page[data-page="' + page + '"]', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(200); const g = await look59(p); if (g.page !== page || g.n !== 0) off.push([hash, g.page, g.n]); }
    check(!off.length, W + width + ' 나) 띠가 없는 쪽 — ' + OFF.map(x => x[0]).join(' · ') + '(판 값뿐 · 정산 「지금」을 쓰지 않음)', JSON.stringify(off));
    check(!errs.length, W + width + ' 화면 오류 0', errs.slice(0, 3).join(' / '));
    await ctx.close();
  }
  { // 라) 꾀 탭 맨 위 띠 날 줄 — 장날 낮이면 기록 탭 띠와 같은 시각 「○월 ○일 오후 1시 1분 값 · 가짜 돈」 · 아니면 그대로 「○월 ○일 · 가짜 돈」(주문 1202-1248 ①)
    const ctx = await browser.newContext({viewport: {width: 320, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx); const p = await ctx.newPage();
    await open(p, '#/k'); await p.waitForSelector('#su main.sj-page p.sj-kgd', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(200);
    const g = await p.evaluate(() => { const e = document.querySelector('#su main.sj-page p.sj-kgd'), r = e?.getBoundingClientRect(); return {t: (e?.textContent ?? '').trim(), fs: e ? parseFloat(getComputedStyle(e).fontSize) : 0, w: r ? Math.round(r.right) : 0, over: document.documentElement.scrollWidth - innerWidth}; });
    const wantK = L59 ? mdM(L59.day) + ' ' + hmM(L59.hm) + ' 값 · 가짜 돈' : DAYm.test(D59?.asOf ?? '') ? mdM(D59.asOf) + ' · 가짜 돈' : '가짜 돈';
    check(g.t === wantK && g.fs >= 16.95 && g.over <= 0, W + '라) 꾀 탭 맨 위 띠 날 줄 = 「' + wantK + '」(기록 탭 띠와 같은 시각) · 17 넘게 · 넘침 0', JSON.stringify({g, wantK}));
    await ctx.close();
  }
  { // 마) 읽어 주기 — 쪽을 옮기면 멈춤 · 한국어판 ko-KR · 영어판 en-US(가짜 읽기 장치로 셈 · 주문 1202-1248 ④)
    const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx);
    await ctx.addInitScript(() => { const log = []; const fake = {speaking: false, speak(u) { log.push(['speak', u.lang]); this.speaking = true; }, cancel() { log.push(['cancel']); this.speaking = false; }};
      Object.defineProperty(window, '__say', {value: log}); Object.defineProperty(window, 'speechSynthesis', {configurable: true, get: () => fake}); window.SpeechSynthesisUtterance = function (t) { this.text = t; this.lang = ''; }; });
    const p = await ctx.newPage(), say = () => p.evaluate(() => ({log: window.__say.slice(), on: window.speechSynthesis.speaking}));
    const tap = () => p.evaluate(() => { const b = document.querySelector('#su .sj-tbar button.sj-saytop'); b?.click(); return !!b; }); // 맨 위 도구 줄 「읽어 주기」(쪽 끝 듣기 단추는 숨김 — 사람이 누르는 단추 그대로)
    await open(p, '#/k'); await p.waitForSelector('#su .sj-tbar button.sj-saytop', {timeout: 20000}).catch(() => {});
    const t1 = await tap(); await p.waitForTimeout(200); const k1 = {...await say(), tap: t1};
    await p.evaluate(() => { location.hash = '#/l/a'; }); await p.waitForTimeout(600); const k2 = await say();
    await p.goto(base + '/su/?hl=en#/k', {waitUntil: 'networkidle', timeout: 30000}).catch(() => {}); await p.waitForSelector('#su .sj-tbar button.sj-saytop', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(1200);
    const t2 = await tap(); await p.waitForTimeout(200); const e1 = {...await say(), tap: t2};
    const ok = JSON.stringify(k1.log) === JSON.stringify([['speak', 'ko-KR']]) && k1.on && k2.log.length >= 2 && JSON.stringify(k2.log.at(-1)) === JSON.stringify(['cancel']) && !k2.on && JSON.stringify(e1.log.at(-1)) === JSON.stringify(['speak', 'en-US']);
    check(ok, W + '마) 읽어 주기 — 한국어판 ko-KR · 쪽을 옮기면 멈춤 · 영어판 en-US', JSON.stringify({k1, k2, e1}).slice(0, 400));
    await ctx.close();
  }
  { // 바) 영어 사전 — 사라고 부추기는 꼴 0(「What to buy」 · 「buy now」 · 「you should buy」 · 주문 1202-1248 ⑤ · 본질 3)
    const {EX: EX59} = await import(new URL('../../../site/su/su-en-dict.js', import.meta.url).href);
    const pushy = Object.entries(EX59).filter(([, v]) => /\bwhat to buy\b|\byou should buy\b|\bbuy now\b|\bsell now\b/i.test(String(v)));
    check(!pushy.length && EX59['사고팔 차례'] === 'What the paper money buys and sells', W + '바) 영어 사전 — 사라고 부추기는 꼴 0 · 「사고팔 차례」 = 가짜 돈이 사고파는 것', JSON.stringify(pushy.slice(0, 3)));
  }
  { // 다) 영어판
    const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx); const p = await ctx.newPage(), bad = [];
    for (const hh of ['#/r/t', '#/l/a']) {
      await p.goto(base + '/su/?hl=en' + hh, {waitUntil: 'networkidle', timeout: 30000}).catch(() => {}); await p.waitForSelector('#su section.sj-when', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(1500);
      const g = await p.evaluate(() => ({lang: document.documentElement.lang, t: (document.querySelector('#su section.sj-when')?.innerText ?? '').replace(/\s+/g, ' ').trim(), a: document.querySelector('#su section.sj-when')?.getAttribute('aria-label') ?? ''}));
      if (g.lang !== 'en' || !g.t || /[가-힣]/.test(g.t + g.a)) bad.push({hh, ...g});
    }
    check(!bad.length, W + '다) 영어판 — 돈 셈 · 한눈에 「몇 시 값」 띠에 한국어 글 0', JSON.stringify(bad).slice(0, 500));
    await ctx.close();
  }
}
{ // 60 다시 받기(주문 1202-1543 · 사장님 2026-12-02(서울) 15:43 「응」 — 물음 「다음으로, 「받지 못했어요」 화면에 「다시 받기」 단추를 둘까요?」의 답)
  //   가) 자료를 일부러 못 받게 함(정산 자료 끊음) → 돈 셈 #/r/t = 「받지 못했어요」 쪽(data-retry) · 「다시 받기」 단추(48 · 17 넘게 · 첫 화면 안) → 자료를 다시 이어 누르면 새로 고침 없이 그 쪽이 그려짐 · 같은 자료를 다시 받음(못 받은 것은 기억하지 않음)
  //   나) 첫 쪽 #/ — 판 자료(su21.json) 끊음 → 「오늘 자료를 받지 못했어요」 + 다시 받기 → 이으면 첫 쪽(격언 · 그림 카드)
  //   다) 끝없는 기다림 0 — 정산 자료가 답하지 않으면 15초 뒤 「받지 못했어요」 + 다시 받기(한눈에 #/l/a) · 라) 영어판 단추 글 영어 · 화면 오류는 끊은 자료 탓만
  const W = '60 ', SET = '**/su/data/su21-settle.json', S21 = '**/su/data/su21.json';
  const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
  await QUIET(ctx); const p = await ctx.newPage(); let nSet = 0, nS21 = 0;
  p.on('request', r => { const u = r.url(); if (u.includes('/su/data/su21-settle.json')) nSet++; else if (/\/su\/data\/su21\.json(\?|$)/.test(u)) nS21++; });
  const btnOf = () => p.evaluate(() => { const b = document.querySelector('#su button.sj-retry'), r = b?.getBoundingClientRect(), m = document.querySelector('#su main.sj-page'), t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim();
    return {has: !!b, t: t(b?.querySelector('span')), h: r ? Math.round(r.height) : 0, bottom: r ? Math.round(r.bottom) : 9999, vh: innerHeight, fs: b ? parseFloat(getComputedStyle(b).fontSize) : 0, page: m?.dataset.page ?? null, retry: m?.hasAttribute('data-retry') ?? false,
      h1: t(document.querySelector('#su main h1')), say: t(document.querySelector('#su main .sj-do, #su main .sj-lead')), over: document.documentElement.scrollWidth - innerWidth, n: document.querySelectorAll('#su button.sj-retry').length}; });
  // 가) 돈 셈
  await p.route(SET, r => r.abort());
  await open(p, '#/r/t'); await p.waitForSelector('#su button.sj-retry', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(200);
  const a1 = await btnOf(), n1 = nSet;
  await p.unroute(SET); await p.evaluate(() => { window.__retry60 = 1; });
  await p.click('#su button.sj-retry').catch(() => {}); const a2t = await p.evaluate(() => (document.querySelector('#su button.sj-retry span')?.textContent ?? '').trim()).catch(() => '');
  await p.waitForSelector('#su main.sj-page[data-page="settle"]', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(300);
  const a3 = await p.evaluate(() => ({page: document.querySelector('#su main.sj-page')?.dataset.page ?? null, kept: window.__retry60 === 1, hash: location.hash, retry: document.querySelectorAll('#su button.sj-retry').length}));
  check(a1.has && a1.n === 1 && a1.page === 'miss' && a1.retry && a1.h1 === '받지 못했어요' && a1.say.includes('받지 못했어요') && a1.t === '다시 받기' && a1.h >= 47.5 && a1.fs >= 16.95 && a1.bottom <= a1.vh && a1.over <= 0
    && (a2t === '다시 받는 중이에요' || a3.page === 'settle') && a3.page === 'settle' && a3.kept && a3.hash === '#/r/t' && a3.retry === 0 && nSet > n1,
    W + '가) 돈 셈 — 정산 자료를 못 받으면 「받지 못했어요」 · 다시 받기(48 · 17 · 첫 화면 안) → 누르면 새로 고침 없이 그 자리에서 다시 받아 돈 셈 · 못 받은 자료는 기억하지 않음', JSON.stringify({a1, a2t, a3, n1, nSet}).slice(0, 600));
  // 나) 첫 쪽
  await p.route(S21, r => r.abort()); await p.goto('about:blank').catch(() => {}); // 새 문서로(같은 쪽 주소의 # 만 바뀌면 받아 둔 자료를 그대로 씀)
  await p.goto(base + '/su/#/', {waitUntil: 'networkidle', timeout: 30000}).catch(() => {}); await p.waitForSelector('#su button.sj-retry', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(200);
  const b1 = await btnOf(), m1 = nS21;
  await p.unroute(S21); await p.evaluate(() => { window.__retry60 = 2; });
  await p.click('#su button.sj-retry').catch(() => {});
  await p.waitForSelector('#su main.sj-page[data-page="sonja"] > section.sj-jkk', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(400);
  const b3 = await p.evaluate(() => ({kept: window.__retry60 === 2, mind: document.querySelectorAll('#su main > section.sj-mind').length, jkk: document.querySelectorAll('#su main > section.sj-jkk').length, retry: document.querySelectorAll('#su button.sj-retry').length, lead: (document.querySelector('#su main .sj-lead')?.textContent ?? '').includes('받지 못했어요')}));
  check(b1.has && b1.n === 1 && b1.say.includes('받지 못했어요') && b1.t === '다시 받기' && b1.h >= 47.5 && b1.fs >= 16.95 && b1.bottom <= b1.vh && b1.over <= 0 && b3.kept && b3.mind === 1 && b3.jkk === 1 && b3.retry === 0 && !b3.lead && nS21 > m1,
    W + '나) 첫 쪽 — 판 자료를 못 받으면 「오늘 자료를 받지 못했어요」 · 다시 받기 → 누르면 새로 고침 없이 첫 쪽(격언 하나 · 그림 카드 하나 · 못 받음 글 0)', JSON.stringify({b1, b3, m1, nS21}).slice(0, 600));
  // 다) 15초 끝 — 정산 자료가 답하지 않음(한눈에)
  await p.route(SET, () => {}); await p.goto('about:blank').catch(() => {}); const t0 = Date.now();
  await p.goto(base + '/su/#/l/a', {waitUntil: 'domcontentloaded', timeout: 30000}).catch(() => {}); await p.waitForSelector('#su button.sj-retry', {timeout: 25000}).catch(() => {});
  const c1 = await btnOf(), sec = Math.round((Date.now() - t0) / 1000);
  await p.unroute(SET); await p.click('#su button.sj-retry').catch(() => {});
  await p.waitForSelector('#su main.sj-page[data-page="glance"]', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(300);
  const c3 = await p.evaluate(() => document.querySelector('#su main.sj-page')?.dataset.page ?? null);
  check(c1.has && c1.page === 'miss' && c1.retry && c1.t === '다시 받기' && sec >= 12 && sec <= 24 && c3 === 'glance', W + '다) 끝없는 기다림 0 — 정산 자료가 답하지 않으면 15초 뒤 「받지 못했어요」 · 다시 받기 → 누르면 한눈에', JSON.stringify({c1, sec, c3}).slice(0, 400));
  await ctx.close();
  { // 라) 영어판 단추 글
    const c2 = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(c2); const q = await c2.newPage(); await q.route(SET, r => r.abort());
    await q.goto(base + '/su/?hl=en#/r/t', {waitUntil: 'networkidle', timeout: 30000}).catch(() => {}); await q.waitForSelector('#su button.sj-retry', {timeout: 20000}).catch(() => {}); await q.waitForTimeout(1500);
    const e = await q.evaluate(() => ({lang: document.documentElement.lang, t: (document.querySelector('#su button.sj-retry')?.innerText ?? '').replace(/\s+/g, ' ').trim(), h1: (document.querySelector('#su main h1')?.innerText ?? '').trim()}));
    check(e.lang === 'en' && /Try again/.test(e.t) && !/[가-힣]/.test(e.t + e.h1), W + '라) 영어판 — 다시 받기 단추 「Try again」 · 큰 제목 한국어 0', JSON.stringify(e));
    await c2.close();
  }
}
{ // 61 두 셈 띠(주문 1202-1655 · 사장님 2026-12-02(서울) 16:55 「더 지혜롭게 더 현명하데 더 슬기롭게 해」 — 물음 「다음으로, 한눈에와 기록장 값이 왜 다른지 한 줄씩 붙일까요?」의 답)
  //   가) 한눈에 #/l/a · 기록장 #/l — 띠 하나 · 줄 둘(사고 팔기 셈 · 사기만 셈) · 이 쪽 셈(한눈에 = 사고 팔기 · 기록장 = 사기만) · 값 = 이 검사가 정산 자료에서 따로 센 값 · 차이 줄
  //       그 쪽 큰 값(한눈에 「모두 합친 값」 · 기록장 「지금」)과 같은 셈 값이 같음(차이 0원) · 고리 #/r/t 48 · 글 17 · 빨강 0 · 넘침 0(390 · 320)
  //   나) 돈 셈 #/r/t — 머리 「지금」 = 사기만 셈 값 · 「사기만 셈이에요 …」 한 줄 · 다) 영어판 띠에 한국어 0
  const W = '61 ', D61 = await J('/su/data/su21-settle.json').catch(() => null), KR61 = /^g(0[1-9]|[12]\d|3[0-6])$/, q61 = Number.isFinite(D61?.qty) ? D61.qty : 10;
  let cost61 = 0, vB61 = 0, vS61 = 0, n61 = 0;
  (D61?.buys ?? []).forEach((b, i) => { const x = D61?.sell?.s?.[i]; if (!Array.isArray(b) || !Array.isArray(x) || !KR61.test(D61.kinds?.[b[1]] ?? '') || !(b[3] > 0) || !(x[2] > 0)) return;
    const nw = Array.isArray(D61.now?.[b[2]]) && D61.now[b[2]][0] > 0 ? D61.now[b[2]][0] : b[3]; cost61 += b[3] * q61; vB61 += nw * q61; vS61 += x[2] * q61; n61++; });
  const gap61 = vS61 - vB61, diffW = Math.round(gap61) === 0 ? '두 셈이 같아요. 산 돈은 ' + wonM(cost61) + '이에요.' : '두 셈은 ' + wonM(Math.abs(gap61)) + ' 달라요. 산 돈은 ' + wonM(cost61) + '으로 같아요.';
  const rowsW = cur => [['sell', '사고 팔기 셈', cur === 'sell', '정한 날에 판 셈', wonM(vS61)], ['buy', '사기만 셈', cur === 'buy', '하나도 안 판 셈', wonM(vB61)]];
  const look61 = p => p.evaluate(() => { const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), s = document.querySelector('#su section.sj-t2'), a = s?.querySelector('a.sj-go'), r = a?.getBoundingClientRect();
    const fs = []; if (s) { const w = document.createTreeWalker(s, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) { const e = n.parentElement; if (n.nodeValue.trim() && e && !e.closest('[aria-hidden="true"]') && e.getBoundingClientRect().height) fs.push(parseFloat(getComputedStyle(e).fontSize)); } }
    const red = s ? [...s.querySelectorAll('*')].filter(e => { const m = /rgba?\((\d+), (\d+), (\d+)/.exec(getComputedStyle(e).color); return m && +m[1] > 170 && +m[2] < 90 && +m[3] < 90; }).length : -1;
    return {n: document.querySelectorAll('#su section.sj-t2').length, cur: s?.dataset.cur ?? null, head: t(s?.querySelector('.sj-t2k')),
      rows: [...(s?.querySelectorAll('li.sj-t2r') ?? [])].map(li => [li.dataset.m, t(li.querySelector('.sj-t2n b')), li.classList.contains('sj-t2on') && !!li.querySelector('.sj-t2cur'), t(li.querySelector('.sj-t2s')), t(li.querySelector('.sj-t2v'))]),
      diff: t(s?.querySelector('.sj-t2d')), go: a?.getAttribute('href') ?? null, goH: r ? Math.round(r.height) : 0, fs: fs.length ? Math.min(...fs) : 0, red, tag: t(document.querySelector('#su p.sj-t2tag')),
      big: t(document.querySelector('#su .sj-pftot .sj-pfval')), money: [...document.querySelectorAll('#su section.sj-ph dl.sj-money dd')].map(t), over: document.documentElement.scrollWidth - innerWidth}; });
  for (const width of [390, 320]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx); const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    const bad = [];
    for (const [hash, page, cur] of [['#/l/a', 'glance', 'sell'], ['#/l', 'ledger', 'buy']]) {
      await open(p, hash); await p.waitForSelector('#su main.sj-page[data-page="' + page + '"] section.sj-t2', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(200);
      const g = await look61(p), own = cur === 'sell' ? g.big === wonM(vS61) : g.money[1] === wonM(vB61);
      if (!(n61 > 0 && g.n === 1 && g.cur === cur && g.head === '같은 가짜 돈을 두 가지로 셌어요' && JSON.stringify(g.rows) === JSON.stringify(rowsW(cur)) && g.diff === diffW && g.go === '#/r/t' && g.goH >= 47.5 && g.fs >= 16.95 && g.red === 0 && g.over <= 0 && own)) bad.push({hash, g, own});
    }
    await open(p, '#/r/t'); await p.waitForSelector('#su main.sj-page[data-page="settle"] p.sj-t2tag', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(200);
    const st = await look61(p), stOk = st.tag === '사기만 셈이에요. 판 것도 팔지 않았다고 쳤어요. 아래 견줌 칸에 사고 팔기 셈이 있어요.' && st.money[1] === wonM(vB61) && st.n === 0;
    check(!bad.length && stOk && !errs.length, W + width + ' 가) 나) 두 셈 띠 — 한눈에 = 사고 팔기 셈 · 기록장 = 사기만 셈(이 쪽 셈) · 두 값 = 정산 자료에서 따로 센 값 · 그 쪽 큰 값과 같은 셈 차이 0원 · 차이 줄 · 견줌 고리 48 · 17 · 빨강 0 · 넘침 0 · 돈 셈 머리 「사기만 셈이에요」',
      JSON.stringify({bad: bad.slice(0, 1), st: {tag: st.tag, money: st.money, n: st.n}, want: {vS: wonM(vS61), vB: wonM(vB61), diffW}, errs: errs.slice(0, 2)}).slice(0, 900));
    await ctx.close();
  }
  { // 다) 영어판
    const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx); const p = await ctx.newPage();
    await p.goto(base + '/su/?hl=en#/l', {waitUntil: 'networkidle', timeout: 30000}).catch(() => {}); await p.waitForSelector('#su section.sj-t2', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(1500);
    const e = await p.evaluate(() => ({lang: document.documentElement.lang, t: (document.querySelector('#su section.sj-t2')?.innerText ?? '').replace(/\s+/g, ' ').trim(), a: document.querySelector('#su section.sj-t2')?.getAttribute('aria-label') ?? ''}));
    check(e.lang === 'en' && !!e.t && !/[가-힣]/.test(e.t + e.a), W + '다) 영어판 기록장 — 두 셈 띠에 한국어 글 0', JSON.stringify(e).slice(0, 400));
    await ctx.close();
  }
}
{ // 62 한 이름 「산 돈」 · 만 번 교차 검증(주문 1202-1919 · 사장님 2026-12-02(서울) 19:19 「만번 교차검증해서 하도록 해」 — 물음 「다음으로, 「쓴 돈」과 「산 돈」을 한 이름으로 맞출까요?」의 답)
  //   산 돈 = 꾀 서른여섯이 그날 마지막 값으로 10주씩 산 돈 — 같은 돈을 서로 다른 셈 · 서로 다른 자리에서 맞대어 하나라도 다르면 실패 · 맞댄 수 1만 넘게
  //   가) 자료 — ① 줄마다 산 값 = 그날 마지막 값 표(sell.px) ② 꾀 × 날마다 쌓인 산 돈(sell.tk) = 산 줄 더한 값 ③ 날마다 모두(sell.tt) = 꾀 서른여섯 합 = 산 줄 합 ④ 회사마다 산 줄 합 = 마지막 값 표로 센 합 ⑤ 날마다 그날 산 돈 = 산 줄 합
  //   나) 꾀 사고판 회사 서른여섯 쪽(#/l/k/gNN · 한국어 · 영어) — 줄 수 · 줄마다 그 꾀 · 그 회사 · 산 날 · 산 값(산 줄 · 마지막 값 표 둘과) · 머리 산 돈 = 줄 합 = 꾀 쌓인 산 돈 끝 · 「쓴 돈」 0
  //   다) 한눈에(#/l/a · 한국어 · 영어) — 숫자 판 산 돈 · 두 셈 띠 산 돈 · 나눠 보기 산 돈 둘(합 = 모두) · 날마다 보기 산 돈 모두(주문 1203-1415 — 옛 「산 돈 · 그날 값」) · 그날 산 돈 · 꺾은선 날 고르기 산 돈 모두 · 「산 돈 모두보다」(주문 1203-1942 — 옛 「산 돈 · 그날 값」 · 「산 돈보다」)
  //   라) 기록 탭 여덟 쪽에 「쓴 돈」 0(같은 돈의 옛 이름 · 「왜 사?」 숫자 공부 「장사로 번 돈」 풀이의 「쓴 돈」은 다른 뜻이라 보지 않음)
  //   마) 맞댄 수 10,000 넘게 · 다른 곳 0
  const W = '62 ', D62 = await J('/su/data/su21-settle.json').catch(() => null), KR62 = /^g(0[1-9]|[12]\d|3[0-6])$/, q62 = Number.isFinite(D62?.qty) ? D62.qty : 10;
  const PX62 = D62?.sell?.px, pxI = new Map((PX62?.d ?? []).map((d, i) => [d, i])), TT62 = D62?.sell?.tt, TK62 = D62?.sell?.tk, days62 = Array.isArray(TT62?.days) ? TT62.days : [];
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], mdE = d => MON[+d.slice(5, 7) - 1] + ' ' + +d.slice(8, 10), wonE = v => '₩' + Math.round(v).toLocaleString('en-US');
  const V62 = []; (D62?.buys ?? []).forEach((b, i) => { const x = D62?.sell?.s?.[i]; if (Array.isArray(b) && KR62.test(D62.kinds?.[b[1]] ?? '') && b[3] > 0 && Array.isArray(x) && x[2] > 0) V62.push({i, d: b[0], k: D62.kinds[b[1]], code: b[2], p: b[3], how: x[0], hm: b[4] ?? null}); });
  // 산 값 = 그날 마지막 값 표(sell.px) · 12월 4일부터 오후 3시 바로 전에 산 것(산 때 14:59)은 3시 바로 전 값 표(sell.p3 · 주문 1204-0557)
  const byI = new Map(V62.map(t => [t.i, t])), byK = new Map(), pxOf = t => { if (t.hm === '14:59') { const v = D62?.sell?.p3?.[t.code]?.[t.d]; return v > 0 ? v : null; } const c = PX62?.c?.[t.code], j = pxI.get(t.d); return Array.isArray(c) && j != null && c[j] > 0 ? c[j] : null; };
  for (const t of V62) { if (!byK.has(t.k)) byK.set(t.k, []); byK.get(t.k).push(t); }
  const costOf = L => L.reduce((a, t) => a + t.p * q62, 0), cumOf = (L, d) => costOf(L.filter(t => t.d <= d)), tot62 = costOf(V62);
  let N62 = 0; const bad62 = [], eq62 = (a, b, what) => { N62++; if (a !== b && bad62.length < 40) bad62.push(what + ' 「' + a + '」 ≠ 「' + b + '」'); else if (a !== b) bad62.push(''); };
  { // 가) 자료
    const n0 = N62, b0 = bad62.length;
    for (const t of V62) eq62(t.p, pxOf(t), '가)① ' + t.i + ' ' + t.code + ' ' + t.d);
    (TK62?.k ?? []).forEach((k, n) => days62.forEach((d, j) => eq62(TK62.c?.[n]?.[j], cumOf(byK.get(k) ?? [], d), '가)② ' + k + ' ' + d)));
    days62.forEach((d, j) => { eq62(TT62.c?.[j], (TK62?.c ?? []).reduce((a, r) => a + (r?.[j] ?? NaN), 0), '가)③ 꾀 합 ' + d); eq62(TT62.c?.[j], cumOf(V62, d), '가)③ 줄 합 ' + d); });
    const byC = new Map(); for (const t of V62) { const o = byC.get(t.code) ?? [0, 0]; o[0] += t.p * q62; o[1] += (pxOf(t) ?? NaN) * q62; byC.set(t.code, o); }
    for (const [code, [a, b]] of byC) eq62(a, b, '가)④ ' + code);
    days62.forEach((d, j) => eq62(j ? TT62.c[j] - TT62.c[j - 1] : TT62.c?.[0], costOf(V62.filter(t => t.d <= d && (!j || t.d > days62[j - 1]))), '가)⑤ ' + d));
    check(V62.length > 0 && days62.length > 1 && (TK62?.k?.length ?? 0) === 36 && bad62.length === b0, W + '가) 자료 셈 — 줄마다 산 값 = 마지막 값 표 · 꾀 × 날마다 쌓인 산 돈 · 날마다 모두 = 꾀 합 = 줄 합 · 회사마다 · 그날 산 돈(맞댄 ' + (N62 - n0) + '번)',
      JSON.stringify({n: V62.length, days: days62.length, k: TK62?.k?.length ?? 0, bad: bad62.slice(b0, b0 + 4)}).slice(0, 700));
  }
  const goto62 = async (p, en, hash) => { await p.goto(base + '/su/?v=' + Date.now() + (en ? '&hl=en' : '') + hash, {waitUntil: 'networkidle', timeout: 30000}).catch(() => {});
    await p.waitForFunction(() => !document.querySelector('#su .su-boot') && !document.querySelector('#su main.sj-page[data-wait]'), null, {timeout: 20000}).catch(() => {}); };
  const oldOf = p => p.evaluate(() => { const m = document.querySelector('#su main.sj-page'); return {page: m?.dataset.page ?? null, old: (m?.textContent ?? '').split('쓴 돈').length - 1}; });
  for (const en of [false, true]) { // 나) 꾀 사고판 회사 서른여섯 쪽
    const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx); const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    const n0 = N62, b0 = bad62.length, L = en ? 'en ' : 'ko ';
    for (const k of (TK62?.k ?? [])) {
      await goto62(p, en, '#/l/k/' + k); await p.waitForSelector('#su main.sj-page[data-page="ktr"] section.sj-ktl', {timeout: 20000}).catch(() => {});
      const g = await p.evaluate(() => { const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), m = document.querySelector('#su main.sj-page[data-page="ktr"]'), sum = m?.querySelector('dl.sj-ktsum');
        return {k: m?.querySelector('section.sj-ktl')?.dataset.k ?? null, lang: document.documentElement.lang, dt: [...(sum?.querySelectorAll('dt') ?? [])].map(t), dd: [...(sum?.querySelectorAll('dd') ?? [])].map(t),
          rows: [...(m?.querySelectorAll('ol.sj-trl0 > li.sj-trow') ?? [])].map(li => [+li.dataset.i, li.dataset.code, t(li.querySelector('p.sj-trl[data-f="buy"]'))]), old: (m?.textContent ?? '').split('쓴 돈').length - 1}; });
      const mine = byK.get(k) ?? [], cost = costOf(mine), n = TK62.k.indexOf(k), last = TK62.c?.[n]?.[days62.length - 1];
      eq62(g.k, k, '나)' + L + k + ' 쪽'); eq62(g.rows.length, mine.length, '나)' + L + k + ' 줄 수');
      if (mine.length) { eq62(g.dt[1], en ? 'Cost' : '산 돈', '나)' + L + k + ' 머리 이름'); eq62(g.dd[1], en ? wonE(cost) : wonM(cost), '나)' + L + k + ' 머리 산 돈 = 줄 합'); eq62(g.dd[1], en ? wonE(last) : wonM(last), '나)' + L + k + ' 머리 산 돈 = 꾀 쌓인 산 돈'); }
      if (!en) eq62(g.old, 0, '나)' + L + k + ' 쓴 돈');
      for (const [i, code, line] of g.rows) {
        const t = byI.get(i), px = t ? pxOf(t) : null, at = en ? line.replace(/^.* · at /, '') : line.replace(/^.* · 산 값 /, '');
        eq62(t && t.k === k && t.code === code, true, '나)' + L + k + ' ' + i + ' 그 꾀 · 그 회사');
        eq62(line.split(' · ')[0], t ? (en ? 'Bought ' + mdE(t.d) : '산 날 ' + mdM(t.d)) : null, '나)' + L + k + ' ' + i + ' 산 날');
        eq62(at, t ? (en ? wonE(t.p) : wonM(t.p)) : null, '나)' + L + k + ' ' + i + ' 산 값 = 산 줄');
        eq62(at, px ? (en ? wonE(px) : wonM(px)) : null, '나)' + L + k + ' ' + i + ' 산 값 = 마지막 값 표');
      }
    }
    check(N62 - n0 > 0 && bad62.length === b0 && !errs.length, W + '나) ' + (en ? '영어판 ' : '') + '꾀 사고판 회사 서른여섯 쪽 — 줄 수 · 줄마다 그 꾀 · 그 회사 · 산 날 · 산 값(산 줄 · 마지막 값 표) · 머리 산 돈 = 줄 합 = 꾀 쌓인 산 돈' + (en ? '' : ' · 「쓴 돈」 0') + '(맞댄 ' + (N62 - n0) + '번)',
      JSON.stringify({bad: bad62.slice(b0, b0 + 4), errs: errs.slice(0, 2)}).slice(0, 700));
    await ctx.close();
  }
  for (const en of [false, true]) { // 다) 한눈에
    const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx); const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    const n0 = N62, b0 = bad62.length, L = en ? '다)en ' : '다)ko ', w = en ? wonE : wonM;
    await goto62(p, en, '#/l/a'); await p.waitForSelector('#su main.sj-page[data-page="glance"] dl.sj-glsum', {timeout: 20000}).catch(() => {});
    await p.locator('#su button.sj-gldmore:not(.sj-gldxm)').first().click({timeout: 3000}).catch(() => {}); await p.waitForTimeout(200);
    const g = await p.evaluate(() => { const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), m = document.querySelector('#su main.sj-page[data-page="glance"]'), c = m?.querySelector('dl.sj-glsum div.sj-glsc[data-f="cost"]');
      return {dt: t(c?.querySelector('dt')), dd: t(c?.querySelector('dd')), two: t(m?.querySelector('section.sj-t2 p.sj-t2d')), hold: t(m?.querySelector('ul.sj-glsplit li[data-f="hold"] p.sj-glsrs')), sold: t(m?.querySelector('ul.sj-glsplit li[data-f="sold"] p.sj-glsrs')),
        days: [...(m?.querySelectorAll('ol.sj-gldl > li.sj-gldr') ?? [])].map(li => [li.dataset.day, t(li.querySelector('p.sj-gldt[data-f="cb"]')), t(li.querySelector('p.sj-gldt[data-f="db"]'))]), old: (m?.textContent ?? '').split('쓴 돈').length - 1}; }); // 날마다 카드 승 「산 돈 모두」 · 전 「그날 산 돈」(주문 1203-1415)
    const held = costOf(V62.filter(t => t.how === 'h')), sold = costOf(V62.filter(t => t.how !== 'h'));
    eq62(g.dt, en ? 'Cost' : '산 돈', L + '숫자 판 이름'); eq62(g.dd, w(tot62), L + '숫자 판 산 돈 = 줄 합'); eq62(g.dd, w(TT62.c[days62.length - 1]), L + '숫자 판 산 돈 = 날마다 모두 끝');
    eq62(g.two.includes(en ? (/same\. Cost: /.test(g.two) ? 'Cost: ' + wonE(tot62) : 'The cost is the same: ' + wonE(tot62)) : '산 돈은 ' + wonM(tot62)), true, L + '두 셈 띠 산 돈');
    eq62(g.hold.split(en ? ' → now ' : ' → 지금 ')[0], (en ? 'Cost ' : '산 돈 ') + w(held), L + '나눠 보기 들고 있는 것 산 돈'); eq62(g.sold.split(en ? ' → proceeds ' : ' → 판 돈 ')[0], (en ? 'Cost ' : '산 돈 ') + w(sold), L + '나눠 보기 판 것 산 돈'); eq62(held + sold, tot62, L + '나눠 보기 합 = 모두');
    eq62(g.days.length, days62.length, L + '날마다 보기 날 수');
    for (const [d, won1, flow] of g.days) { const j = days62.indexOf(d), day = costOf(V62.filter(t => t.d === d));
      eq62(won1, j < 0 ? null : (en ? 'Total cost ' + wonE(TT62.c[j]) : '산 돈 모두 ' + wonM(TT62.c[j])), L + d + ' 날마다 보기 산 돈 모두');
      eq62(won1, j < 0 ? null : (en ? 'Total cost ' + wonE(cumOf(V62, d)) : '산 돈 모두 ' + wonM(cumOf(V62, d))), L + d + ' 날마다 보기 산 돈 모두 = 산 줄 합');
      eq62(flow.split(' · ')[0], (en ? 'Bought that day ' : '그날 산 돈 ') + w(day), L + d + ' 그날 산 돈'); }
    if (!en) eq62(g.old, 0, L + '쓴 돈');
    const sp = p.locator('#su section.sj-pftr button.sj-glsp:not([disabled])'); await sp.last().click({timeout: 3000}).catch(() => {}); await p.waitForTimeout(150); // 가장 긴 동안
    const seen = new Set();
    for (let s = 0; s < 400; s++) {
      const k = await p.evaluate(() => { const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), pk = document.querySelector('#su section.sj-pftr div.sj-glpk'), b = document.querySelector('#su section.sj-pftr button.sj-glpkb[data-go="-1"]');
        return {d: pk?.dataset.day ?? null, h: t(pk?.querySelector('.sj-glpkk')), t: t(pk?.querySelector('p.sj-glpkt > [data-f="cb"]')), prev: !!b && !b.disabled}; }); // 아래 칸 산 돈 모두 줄(주문 1203-1942)
      if (!k.d || seen.has(k.d)) break; seen.add(k.d); const j = days62.indexOf(k.d);
      eq62(k.h, en ? 'Vs. total cost' : '산 돈 모두보다', L + k.d + ' 꺾은선 고른 날 머리');
      eq62(k.t, j < 0 ? null : (en ? 'Total cost ' + wonE(TT62.c[j]) : '산 돈 모두 ' + wonM(TT62.c[j])), L + k.d + ' 꺾은선 고른 날 산 돈 모두');
      if (!k.prev) break; await p.locator('#su section.sj-pftr button.sj-glpkb[data-go="-1"]').click({timeout: 3000}).catch(() => {});
    }
    eq62(seen.size, days62.length, L + '꺾은선 고른 날 수');
    check(bad62.length === b0 && !errs.length, W + '다) ' + (en ? '영어판 ' : '') + '한눈에 — 숫자 판 · 두 셈 띠 · 나눠 보기 · 날마다 보기 · 꺾은선 날 고르기의 산 돈 = 자료 셈(맞댄 ' + (N62 - n0) + '번)',
      JSON.stringify({bad: bad62.slice(b0, b0 + 4), errs: errs.slice(0, 2)}).slice(0, 700));
    await ctx.close();
  }
  { // 라) 기록 탭 여덟 쪽에 「쓴 돈」 0
    const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx); const p = await ctx.newPage(), n0 = N62, b0 = bad62.length, pages = [];
    for (const [hash, page] of [['#/l/a', 'glance'], ['#/l', 'ledger'], ['#/l/b', 'held'], ['#/l/s', 'sold'], ['#/l/t', 'walk'], ['#/l/d', 'fall'], ['#/r/t', 'settle'], ['#/l/k/g01', 'ktr']]) {
      await goto62(p, false, hash); await p.waitForSelector('#su main.sj-page[data-page="' + page + '"]', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(150);
      const o = await oldOf(p); pages.push([hash, o.page, o.old]); eq62(o.page === page && o.old === 0, true, '라) ' + hash + ' 쓴 돈 0');
    }
    check(bad62.length === b0, W + '라) 기록 탭 여덟 쪽 — 같은 돈의 옛 이름 「쓴 돈」 0(맞댄 ' + (N62 - n0) + '번)', JSON.stringify(pages).slice(0, 500));
    await ctx.close();
  }
  check(N62 >= 10000 && bad62.length === 0, W + '마) 산 돈 교차 검증 — 맞댄 수 ' + N62.toLocaleString('ko-KR') + '번(1만 넘게) · 다른 곳 0', JSON.stringify({N: N62, bad: bad62.filter(Boolean).slice(0, 4), nBad: bad62.length}).slice(0, 600));
  R.m.money62 = {checks: N62, bad: bad62.length, trades: V62.length, days: days62.length, cost: tot62};
}
{ // 63 꾀가 사는 법 글 한 곳(주문 1202-2048 · 사장님 2026-12-02(서울) 20:48 「어 맞춰」 — 물음 「다음으로, 꾀 사는 법 글 네 곳을 하나로 맞출까요?」의 답)
  //   가) 네 곳 — 꾀 탭 셈 풀이(#/k p.sj-rule) · 꾀 쪽 첫 글(#/k/g01 p.sj-lead) · 돈 셈 머리 글(#/r/t p.sj-do) · 돈 셈 「이렇게 사고 팔아요」 1. 사요(li.sj-svst 1)에
  //       이 검사가 정산 자료 buy5 에서 따로 만든 사는 법 글이 한 번씩 · 네 곳 글이 서로 같음 · 손으로 적던 옛 말씨(「꾀마다 고른 회사를 샀다고 쳤어요」 · 「값은 그날 마지막 값이에요」) 0
  //   나) 글이 말한 법 = 장부가 산 것 — 날 · 회사마다 함께 산 꾀 수가 그날 법(앞 법 · 지금 법)의 꾀 수 이상(장이 끝난 뒤 고르던 날은 하나 이상)
  //   다) 영어판 네 곳 — 같은 법의 영어 글 · 한국어 0
  const W = '63 ', D63 = await J('/su/data/su21-settle.json').catch(() => null), DAY63 = /^\d{4}-\d{2}-\d{2}$/, KR63 = /^g(0[1-9]|[12]\d|3[0-6])$/;
  const okB63 = b => !!b && DAY63.test(String(b.from ?? '')) && Number.isInteger(b.need) && b.need > 0;
  const B63 = okB63(D63?.buy5) ? D63.buy5 : {from: '2026-11-30', need: 5, on: 'noon', next: {from: '2026-12-01', need: 3}, at: {from: '2026-12-04', hm: '14:59', prev: '2026-12-03'}, pick: {from: '2026-12-07', hm: '14:00', prev: '2026-12-04'}}, q63 = Number.isInteger(D63?.qty) && D63.qty > 0 ? D63.qty : 10;
  const at63 = B63.at && DAY63.test(String(B63.at.from ?? '')) && /^\d{2}:\d{2}$/.test(String(B63.at.hm ?? '')) ? B63.at : null, pv63 = at63 && DAY63.test(String(at63.prev ?? '')) && at63.prev < at63.from ? at63.prev : null; // 사는 때(주문 1204-0557 — 12월 4일부터 오후 3시 바로 전 값)
  const nx63 = okB63(B63.next) && B63.next.from > B63.from ? B63.next : null, now63 = nx63 ?? B63;
  const pk63 = B63.pick && DAY63.test(String(B63.pick.from ?? '')) && /^\d{2}:\d{2}$/.test(String(B63.pick.hm ?? '')) ? B63.pick : null, pp63 = pk63 && DAY63.test(String(pk63.prev ?? '')) && pk63.prev < pk63.from ? pk63.prev : null; // 고르는 때(주문 1205-0808 — 12월 7일부터 오후 2시)
  const ph63 = pk63 ? +pk63.hm.slice(0, 2) % 12 || 12 : 1;
  const one63 = nx63 ? (() => { const a = new Date(B63.from + 'T00:00:00Z'), n = Math.round((new Date(nx63.from + 'T00:00:00Z') - a) / 864e5); return n === 1 || (n === 3 && a.getUTCDay() === 5); })() : false;
  const NW63 = ['영', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열'], NWE63 = {셋: 'three', 다섯: 'five', 하나: 'one', 둘: 'two', 넷: 'four', 여섯: 'six', 일곱: 'seven', 여덟: 'eight', 아홉: 'nine', 열: 'ten'};
  const MON63 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], mdE63 = d => MON63[+d.slice(5, 7) - 1] + ' ' + +d.slice(8, 10), en63 = n => NWE63[NW63[n]] ?? String(n);
  const ruleKo = ['오후 ' + ph63 + '시 값을 보고 꾀 ' + NW63[now63.need] + ' 이상이 함께 고른 회사를 사요.', (at63 ? '그날 오후 3시 바로 전 값으로' : '그날 마지막 값으로') + ' 꾀마다 ' + q63 + '주씩 사요.', mdM(now63.from) + '부터예요.',
    ...(nx63 ? [mdM(B63.from) + (one63 ? ' 하루는' : '부터 ' + mdM(nx63.from) + ' 전까지는') + ' 꾀 ' + NW63[B63.need] + ' 이상이었어요.'] : []),
    ...(at63 ? ['오후 3시 바로 전 값은 ' + mdM(at63.from) + '부터예요.', (pv63 ? mdM(pv63) + '까지는' : '그 전에는') + ' 그날 마지막 값으로 샀어요.'] : []),
    ...(pk63 ? ['오후 ' + ph63 + '시에 고르는 것은 ' + mdM(pk63.from) + '부터예요.', (pp63 ? mdM(pp63) + '까지는' : '그 전에는') + ' 오후 1시에 골랐어요.'] : []), '그 전에는 장이 끝난 뒤 꾀가 고른 회사를 모두 샀어요.', '그때도 그날 마지막 값으로 샀어요.'].join(' ');
  const ruleEn = `Looking at the ${ph63} PM prices, it buys companies picked by ${en63(now63.need)} or more stratagems together, ${q63} shares per stratagem at that day's ${at63 ? 'price just before 3 PM' : 'closing price'}. This starts ${mdE63(now63.from)}.`
    + (nx63 ? (one63 ? ` On ${mdE63(B63.from)} alone it was ${en63(B63.need)} or more.` : ` From ${mdE63(B63.from)} until before ${mdE63(nx63.from)} it was ${en63(B63.need)} or more.`) : '')
    + (at63 ? ` The price just before 3 PM is used from ${mdE63(at63.from)}; ${pv63 ? 'through ' + mdE63(pv63) : 'before that'}, it bought at that day's closing price.` : '')
    + (pk63 ? ` Picking at ${ph63} PM starts ${mdE63(pk63.from)}; ${pp63 ? 'through ' + mdE63(pp63) : 'before that'}, it picked at 1 PM.` : '') + ` Before that, it bought every company the stratagems picked after the market closed, also at that day's closing price.`;
  { // 나) 글이 말한 법 = 장부가 산 것
    const by = new Map(); for (const b of D63?.buys ?? []) { if (!Array.isArray(b) || !KR63.test(D63.kinds?.[b[1]] ?? '')) continue; const key = b[0] + ' ' + b[2]; if (!by.has(key)) by.set(key, new Set()); by.get(key).add(b[1]); }
    const bad = []; for (const [key, ks] of by) { const d = key.slice(0, 10), need = nx63 && d >= nx63.from ? nx63.need : d >= B63.from ? B63.need : 1; if (ks.size < need) bad.push(key + ' 꾀 ' + ks.size + ' < ' + need); }
    check(by.size > 0 && !bad.length, W + '나) 글이 말한 법 = 장부가 산 것 — 날 · 회사마다 함께 산 꾀 수 ≥ 그날 법(맞댄 ' + by.size + '번)', JSON.stringify({n: by.size, bad: bad.slice(0, 4), rule: B63}).slice(0, 500));
    R.m.buy63 = {pairs: by.size, bad: bad.length};
  }
  const four = p => p.evaluate(() => { const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), pick = (sel, has) => [...document.querySelectorAll(sel)].map(t).filter(x => x.includes(has));
    return {lang: document.documentElement.lang, rule: pick('#su p.sj-rule', '날마다 셌어요').concat(pick('#su p.sj-rule', 'Counted every day')), lead: pick('#su p.sj-lead', '날마다 셌어요').concat(pick('#su p.sj-lead', 'Counted every day')),
      say: t(document.querySelector('#su section.sj-ph p.sj-do')), step: t(document.querySelector('#su li.sj-svst[data-step="1"] > span'))}; });
  for (const en of [false, true]) for (const width of en ? [390] : [390, 320]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx); const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    const go = async hash => { await p.goto(base + '/su/?v=' + Date.now() + (en ? '&hl=en' : '') + hash, {waitUntil: 'networkidle', timeout: 30000}).catch(() => {});
      await p.waitForFunction(() => !document.querySelector('#su .su-boot') && !document.querySelector('#su main.sj-page[data-wait]'), null, {timeout: 20000}).catch(() => {}); await p.waitForTimeout(en ? 600 : 150); };
    await go('#/k'); const a = await four(p); await go('#/k/g01'); const b = await four(p); await go('#/r/t'); const c = await four(p);
    const want = en ? ruleEn : ruleKo, got = [['꾀 탭', a.rule[0] ?? ''], ['꾀 쪽', b.lead[0] ?? ''], ['돈 셈 머리', c.say], ['돈 셈 1. 사요', c.step]];
    const bad = got.filter(([, x]) => !x.includes(want) || x.split(want).length !== 2 || (en && /[가-힣]/.test(x)) || (!en && /꾀마다 고른 회사를 샀다고 쳤어요|값은 그날 마지막 값이에요/.test(x))).map(([k, x]) => k + ' 「' + x.slice(0, 120) + '」');
    const cut = got.map(([, x]) => (x.includes(want) ? want : null)), same = cut.every(x => x === want);
    check(a.rule.length === 1 && b.lead.length === 1 && c.step === want && !bad.length && same && !errs.length, W + (en ? '다) 영어판' : '가) ' + width) + ' 사는 법 네 곳 — 꾀 탭 · 꾀 쪽 · 돈 셈 머리 · 돈 셈 1. 사요 = 정산 자료 buy5 에서 따로 만든 글 한 벌 · 네 곳 같음' + (en ? ' · 한국어 0' : ' · 옛 말씨 0'),
      JSON.stringify({bad, n: [a.rule.length, b.lead.length], want: want.slice(0, 90), lang: [a.lang, b.lang, c.lang], errs: errs.slice(0, 2)}).slice(0, 700));
    await ctx.close();
  }
}
{ // 64 기록 탭 세 쪽 끝 칸 한 틀(주문 1202-2259 · 사장님 2026-12-02(서울) 22:59 「어 맞춰라」 — 물음 「다음으로, 한눈에 맨 아래 날짜 줄을 기록장과 같게 맞출까요?」의 답)
  //   한눈에 #/l/a · 기록장 #/l · 돈 셈 #/r/t 끝 칸(footer.sj-end) — 「조사 날짜」 줄 셋이 같음 · 그 날 = 정산 장부 끝 날(su21-settle.json asOf) · 「지금」 줄 셋이 같음
  //   「지금」 줄 = 장날 낮이면 그때 시각(정산 자료 live) · 장 뒤면 한 말 — 이 검사가 자료에서 따로 만든 글 · 영어판도 셋이 같음 · 한국어 0
  const W = '64 ', D64 = await J('/su/data/su21-settle.json').catch(() => null), L64 = liveM(D64), asOf64 = typeof D64?.asOf === 'string' && DAYm.test(D64.asOf) ? D64.asOf : null;
  const nowW = L64 ? '「지금」은 ' + mdM(L64.day) + ' 값이에요. ' + hmM(L64.hm) + '에 받았어요. 장이 열린 날은 한 시간마다 새로 셈해요.' : '「지금」은 그 회사의 가장 새 마지막 값이에요. 산 뒤에 값이 아직 없으면 하루밖에 안 지난 것으로 적어요.';
  const foot = p => p.evaluate(() => { const f = document.querySelector('#su main.sj-page footer.sj-end'), t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), ps = [...(f?.querySelectorAll(':scope > p') ?? [])].map(t);
    const day = ps.find(x => /^(조사 날짜|Survey date)/.test(x)) ?? null, i = ps.indexOf(day); return {page: document.querySelector('#su main.sj-page')?.dataset.page ?? null, day, now: i >= 0 ? ps[i + 1] ?? null : null, lang: document.documentElement.lang}; });
  for (const en of [false, true]) for (const width of en ? [390] : [390, 320]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx); const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    const got = [];
    for (const [hash, page] of [['#/l/a', 'glance'], ['#/l', 'ledger'], ['#/r/t', 'settle']]) {
      await p.goto(base + '/su/?v=' + Date.now() + (en ? '&hl=en' : '') + hash, {waitUntil: 'networkidle', timeout: 30000}).catch(() => {});
      await p.waitForSelector('#su main.sj-page[data-page="' + page + '"] footer.sj-end', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(en ? 600 : 150);
      got.push(await foot(p));
    }
    const [a, b, c] = got, sameDay = !!a.day && a.day === b.day && b.day === c.day, sameNow = !!a.now && a.now === b.now && b.now === c.now;
    const dayOk = en ? !!a.day && !/[가-힣]/.test(a.day + a.now) : !!asOf64 && a.day?.startsWith('조사 날짜 ') && a.day.includes(+asOf64.slice(5, 7) + '월 ' + +asOf64.slice(8, 10) + '일');
    const nowOk = en ? !!a.now && /^["“]Now["”]/.test(a.now) : a.now === nowW;
    check(got.map(g => g.page).join(' ') === 'glance ledger settle' && sameDay && sameNow && dayOk && nowOk && !errs.length,
      W + (en ? '영어판 ' : width + ' ') + '기록 탭 세 쪽 끝 칸 — 한눈에 · 기록장 · 돈 셈 「조사 날짜」 같음' + (en ? '' : '(정산 장부 끝 날)') + ' · 「지금」 줄 같음' + (en ? ' · 한국어 0' : '(장날 낮 그때 시각 · 장 뒤 한 말 = 자료에서 따로 만든 글)'),
      JSON.stringify({got, asOf64, nowW: nowW.slice(0, 60), errs: errs.slice(0, 2)}).slice(0, 800));
    await ctx.close();
  }
}
{ // 65 기록장도 못 센 수(주문 1203-0144 · 사장님 2026-12-03(서울) 01:44 「어 적어」 — 물음 「다음으로, 기록장도 값이 없어 못 센 수를 적을까요?」의 답)
  //   가) 기록장(#/l) 머리 글 · 작은 줄 · 돈 셈(#/r/t) 작은 줄 = 이 검사가 정산 자료 miss(서른여섯 꾀만)에서 따로 센 못 센 수 · 두 쪽 수 같음 · 못 센 것이 있는데 「빠짐없이」 0
  //   나) 못 센 것이 있는 판 — 정산 자료 miss 에 못 센 수를 넣은 판(브라우저 길 가로채기 · 꾀 서른여섯 밖 top3 는 세지 않음)으로 두 쪽이 같은 수를 적고 「빠짐없이」가 사라짐
  //   다) 영어판(지금 판 · 못 센 판) 기록장 · 돈 셈 머리 글 · 작은 줄 한국어 0
  const W = '65 ', D65 = await J('/su/data/su21-settle.json').catch(() => null), KR65 = /^g(0[1-9]|[12]\d|3[0-6])$/, NF65 = new Intl.NumberFormat('ko-KR');
  const missOf65 = D => Object.entries(D?.miss ?? {}).reduce((a, [k, v]) => a + (KR65.test(k) && Number.isInteger(v) && v > 0 ? v : 0), 0);
  const fake65 = D65 ? {...D65, miss: {...(D65.miss ?? {}), g01: 2, g07: 1, top3: 5}} : null;
  const look65 = p => p.evaluate(() => { const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), m = document.querySelector('#su main.sj-page');
    return {page: m?.dataset.page ?? null, lang: document.documentElement.lang, say: t(m?.querySelector('section.sj-ph p.sj-do')), notes: [...(m?.querySelectorAll('section.sj-ph p.sj-note') ?? [])].map(t)}; });
  for (const [mode, D] of [['지금 판', D65], ['못 센 판', fake65]]) for (const en of [false, true]) {
    const n = missOf65(D), ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx); const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    if (mode === '못 센 판' && D) await p.route('**/su/data/su21-settle.json*', r => r.fulfill({status: 200, contentType: 'application/json', body: JSON.stringify(D)}));
    const got = {};
    for (const [hash, page] of [['#/l', 'ledger'], ['#/r/t', 'settle']]) {
      await p.goto(base + '/su/?v=' + Date.now() + (en ? '&hl=en' : '') + hash, {waitUntil: 'networkidle', timeout: 30000}).catch(() => {});
      await p.waitForSelector('#su main.sj-page[data-page="' + page + '"] section.sj-ph p.sj-note', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(en ? 600 : 150);
      got[page] = await look65(p);
    }
    const lg = got.ledger ?? {}, sv = got.settle ?? {}, lgNote = (lg.notes ?? []).find(x => /산 날 |buying days/.test(x)) ?? '', svNote = (sv.notes ?? []).find(x => /산 횟수 |buys · /.test(x)) ?? '';
    let ok;
    if (en) ok = !!D && lg.lang === 'en' && !!lg.say && !!lgNote && !!svNote && !/[가-힣]/.test(lg.say + lgNote + svNote) && (n ? lgNote.includes(n + ' not counted') && svNote.includes(n + ' not counted') && /could not be counted/.test(lg.say) : !/not counted/.test(lgNote + svNote) && /Nothing was left uncounted/.test(lg.say));
    else {
      const piece = ' · 값이 없어 못 센 ' + NF65.format(n) + '번', sayW = n ? '값이 없어 못 센 것이 ' + NF65.format(n) + '번 있어요.' : '하루도 빠짐없이 적었어요. 값이 없어 못 센 것은 없어요.';
      const cnt = x => (/값이 없어 못 센 ([\d,]+)번/.exec(x) ?? [])[1] ?? null;
      ok = !!D && lg.page === 'ledger' && sv.page === 'settle' && lg.say.includes(sayW) && (n ? !lg.say.includes('빠짐없이') && lgNote.endsWith(piece) && svNote.includes(piece) && cnt(lgNote) === cnt(svNote) : !lgNote.includes('못 센') && !svNote.includes('못 센'));
    }
    check(ok && !errs.length, W + (mode === '지금 판' ? '가) ' : '나) ') + (en ? '영어판 ' : '') + mode + '(못 센 ' + n + '번) — 기록장 머리 글 · 작은 줄 · 돈 셈 작은 줄' + (en ? ' 한국어 0' : ' = 자료에서 따로 센 못 센 수 · 두 쪽 같음 · 못 센 것이 있으면 「빠짐없이」 0'),
      JSON.stringify({n, say: (lg.say ?? '').slice(0, 160), lgNote, svNote, errs: errs.slice(0, 2)}).slice(0, 800));
    await ctx.close();
  }
}
{ // 66 첫 화면 비번 칸(주문 1203-0611 · 사장님 2026-12-03(서울) 06:11 「첫화면에 비번을 설정해 … 그래서 비번 입력하는 칸을 만들어 놓아라」 · 06:14 「응」 — su-gate.js)
  //   자동 검사 브라우저는 ?sjgate=1 일 때만 사람처럼 잠김(다른 검사는 그대로) — 가) 잠김: 비번 칸만 · #su 가려짐 · 글 17 넘게 · 칸 48 넘게 · 붉은 글 0 · 넘침 0
  //   나) 틀린 비번 → 「비번이 달라요」 · 그대로 잠김 · 다) 맞는 비번 → 첫 쪽이 보임 · 이 휴대폰에 기억 · 다시 열면 안 물음 · 라) 다른 쪽 주소(#/k)도 잠김 · 마) ?sjgate 없는 검사 브라우저는 안 잠김
  //   비번은 이 검사에도 적지 않음 — su-gate.js 의 지문(SHA-256)에 맞는 수를 네 자리부터 찾아 씀(가벼운 잠금 · 사장님께 알림) · 찾은 수는 어디에도 남기지 않음
  const W = '66 ', {createHash} = await import('node:crypto');
  const GS = await fetchJSON(base + '/su/su-gate.js?v=' + Date.now(), '/su/su-gate.js', {as: 'text'}).catch(() => '');
  const SALT = (/SALT = '([^']+)'/.exec(GS) ?? [])[1] ?? null, HASH = (/HASH = '([0-9a-f]{64})'/.exec(GS) ?? [])[1] ?? null, MARK = HASH ? HASH.slice(0, 12) : null;
  let PIN = null;
  if (SALT && HASH) for (let len = 4; len <= 6 && PIN === null; len++) for (let n = 0; n < 10 ** len; n++) { const t = String(n).padStart(len, '0'); if (createHash('sha256').update(SALT + t).digest('hex') === HASH) { PIN = t; break; } }
  check(!!PIN, W + '비번 칸 파일 · 지문 · 지문에 맞는 비번 하나(비번은 적지 않음)', JSON.stringify({file: GS.length, salt: !!SALT, hash: !!HASH, found: !!PIN}));
  const WRONG = PIN === '0000' ? '1111' : '0000';
  const lookG = p => p.evaluate(() => { const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), g = document.getElementById('sj-gate'), su = document.getElementById('su'), r = g?.getBoundingClientRect();
    const red = x => { const m = /rgba?\((\d+), (\d+), (\d+)/.exec(x ?? ''); return !!m && +m[1] >= 170 && +m[2] <= 90 && +m[3] <= 90; };
    const txt = g ? [...g.querySelectorAll('h1, p, label, button')].filter(e => t(e)) : [], inp = g?.querySelector('input'), btn = g?.querySelector('button');
    return {lock: document.documentElement.classList.contains('sj-lock'), gate: !!g, full: !!r && r.width >= innerWidth - 1 && r.height >= innerHeight - 1, suHidden: !!su && getComputedStyle(su).visibility === 'hidden',
      name: t(g?.querySelector('h1')), say: t(g?.querySelector('.sj-gsay')), lab: t(g?.querySelector('label')), btn: t(btn), note: t(g?.querySelector('.sj-gnote')), err: t(g?.querySelector('.sj-gerr')), all: t(g),
      minFs: txt.length ? Math.min(...txt.map(e => parseFloat(getComputedStyle(e).fontSize))) : 0, inH: inp ? Math.round(inp.getBoundingClientRect().height) : 0, btnH: btn ? Math.round(btn.getBoundingClientRect().height) : 0,
      type: inp?.type ?? null, mode: inp?.getAttribute('inputmode') ?? null, val: inp ? inp.value.length : -1, red: txt.some(e => red(getComputedStyle(e).color)), over: document.documentElement.scrollWidth - innerWidth,
      page: document.querySelector('#su main.sj-page')?.dataset.page ?? null, mainH: Math.round(document.querySelector('#su main.sj-page')?.getBoundingClientRect().height ?? 0), kept: (() => { try { return localStorage.getItem('su-gate'); } catch { return null; } })()}; });
  const KO = {name: '손자병법', say: '비번을 넣어 주세요.', lab: '비번', btn: '열기', note: '한 번 넣으면 이 휴대폰은 다시 묻지 않아요.', bad: '비번이 달라요. 다시 넣어 주세요.'};
  for (const [width, en] of [[390, false], [320, false], [390, true]]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx); const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    const U = hash => base + '/su/?sjgate=1' + (en ? '&hl=en' : '') + '&v=' + Date.now() + hash, tag = W + width + (en ? ' 영어판' : '') + ' ';
    await p.goto(U('#/'), {waitUntil: 'networkidle', timeout: 30000}).catch(() => {});
    await p.waitForSelector('#sj-gate input', {timeout: 15000}).catch(() => {});
    const a = await lookG(p);
    const words = en ? !/[가-힣]/.test(a.all) && a.btn === 'Open' && a.lab === 'Password' && /password/i.test(a.say) : a.name === KO.name && a.say === KO.say && a.lab === KO.lab && a.btn === KO.btn && a.note === KO.note;
    check(a.lock && a.gate && a.full && a.suHidden && words && a.minFs >= 16.95 && a.inH >= 47.5 && a.btnH >= 47.5 && a.type === 'password' && a.mode === 'numeric' && !a.red && a.over <= 0 && !errs.length,
      tag + '가) 잠김 — 비번 칸만 · 첫 쪽 가려짐 · ' + (en ? '영어 · 한국어 0' : '글 그대로') + ' · 글 17 넘게 · 칸 48 넘게 · 붉은 글 0 · 넘침 0 · 오류 0', JSON.stringify({...a, all: a.all.slice(0, 120), errs: errs.slice(0, 2)}));
    if (PIN) {
      await p.fill('#sj-gate input', WRONG).catch(() => {}); await p.press('#sj-gate input', 'Enter').catch(() => {}); await p.waitForTimeout(300);
      const b = await lookG(p);
      check(b.lock && b.gate && b.suHidden && b.val === 0 && (en ? /wrong password/i.test(b.err) && !/[가-힣]/.test(b.err) : b.err === KO.bad) && !b.red, tag + '나) 틀린 비번 — 「' + (en ? 'Wrong password' : KO.bad) + '」 · 그대로 잠김 · 칸 비움', JSON.stringify({lock: b.lock, gate: b.gate, err: b.err, val: b.val, red: b.red}));
      await p.fill('#sj-gate input', PIN).catch(() => {}); await p.click('#sj-gate button').catch(() => {});
      await p.waitForFunction(() => !document.getElementById('sj-gate'), null, {timeout: 8000}).catch(() => {});
      await p.waitForSelector('#su main.sj-page[data-page="sonja"]', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(300);
      const c = await lookG(p);
      check(!c.lock && !c.gate && !c.suHidden && c.page === 'sonja' && c.mainH > 200 && c.kept === MARK && c.over <= 0 && !errs.length, tag + '다) 맞는 비번 — 첫 쪽이 보임 · 이 휴대폰에 기억', JSON.stringify({lock: c.lock, gate: c.gate, suHidden: c.suHidden, page: c.page, mainH: c.mainH, kept: c.kept === MARK, errs: errs.slice(0, 2)}));
      await p.goto(U('#/'), {waitUntil: 'networkidle', timeout: 30000}).catch(() => {}); await p.waitForSelector('#su main.sj-page', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(300);
      const d2 = await lookG(p);
      check(!d2.lock && !d2.gate && !d2.suHidden && d2.page === 'sonja', tag + '다) 다시 열면 묻지 않음(이 휴대폰 기억)', JSON.stringify({lock: d2.lock, gate: d2.gate, page: d2.page}));
    }
    await ctx.close();
    if (width === 390 && !en) {
      const c2 = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'}); await QUIET(c2);
      const q = await c2.newPage(); await q.goto(base + '/su/?sjgate=1&v=' + Date.now() + '#/k', {waitUntil: 'networkidle', timeout: 30000}).catch(() => {}); await q.waitForSelector('#sj-gate input', {timeout: 15000}).catch(() => {});
      const k = await lookG(q);
      check(k.lock && k.gate && k.suHidden && k.btn === KO.btn, W + '라) 다른 쪽 주소(꾀 #/k)도 잠김 — 안의 모든 쪽', JSON.stringify({lock: k.lock, gate: k.gate, suHidden: k.suHidden}));
      await q.goto(base + '/su/?v=' + Date.now() + '#/', {waitUntil: 'networkidle', timeout: 30000}).catch(() => {}); await q.waitForSelector('#su main.sj-page', {timeout: 20000}).catch(() => {}); await q.waitForTimeout(200);
      const m = await lookG(q);
      check(!m.lock && !m.gate && !m.suHidden && m.page === 'sonja', W + '마) ?sjgate 없는 자동 검사 브라우저는 안 잠김 — 다른 검사를 가리지 않음', JSON.stringify({lock: m.lock, gate: m.gate, page: m.page}));
      await c2.close();
    }
  }
}
{ // 67 날마다 카드 기승전결 · 돈 흐름 그림(주문 1203-1415 · 사장님 2026-12-03(서울) 14:15 「산돈 판돈이 지금까지 총액인지 오늘인지 헷갈리고 그리고 현재 보유중인 보유값이 얼마인지 … 기승전결려 제대로 표현하고 … 움직이는 도식화로」 · 14:23 「응」)
  //   이 검사가 정산 자료에서 따로 셈 — 들고 있는 것의 값 = 그날 끝에 들고 있는 것마다 그날까지 가장 늦은 종가(sell.px · 없으면 산 값) × 주 수(화면 셈 「그날 값 모두 − 판 돈 모두」와 다른 길)
  //     판 돈 모두 = 그날까지 판 것마다 판 값 × 주 수 · 산 돈 모두 = 그날까지 산 줄마다 산 값 × 주 수
  //   가) 날마다(모두 펴서) — 네 덩이 차례(기 · 승 · 전 · 결) · 그 값 · 판 돈 모두 · 산 돈 모두 = 따로 셈 · 화면 글로 셈 그대로(그 값 + 판 돈 모두 − 산 돈 모두 = 결 · 1원도 다르지 않음)
  //     결 모양 · 색(늘면 빨강 ▲ · 줄면 파랑 ▼ · 같으면 먹색 ―) · 「그날 값」 낱말 0
  //   나) 그림 — 카드마다 단추 하나(48 넘게 · 이름) · 줄 셋 · 막대 넓이(산 돈 모두 · 늘거나 준 돈 · 판 돈 모두 · 들고 있는 것의 값 = 따로 셈 · 1000 칸에 ±0.6) · 색 · 그림 속 숫자 0 · aria-hidden
  //   다) 움직임(390) — 맨 위 카드만 화면에 들어오면 한 번(다른 카드는 정지) · 2초 안에 끝 · 끝나면 막대가 제 넓이 · 누르면 다시 · 늘어도 줄어도 같은 빠르기 · 움직임 줄이기면 애니메이션 0 · 막대는 처음부터 제 넓이
  //   라) 390 · 320 — 글 17 넘게 · 누르는 곳 48 넘게 · 카드 밖으로 삐져나감 0 · 가로 넘침 0 · 오류 0 · 마) 영어판 — 날마다 보기 한국어 0 · 맨 위 카드 영어 셈 글
  const W = '67 ', S67 = await J('/su/data/su21-settle.json').catch(() => null), q67 = Number.isFinite(S67?.qty) ? S67.qty : 10, KR67 = /^g(0[1-9]|[12]\d|3[0-6])$/;
  const TT67 = S67?.sell?.tt, PX67 = S67?.sell?.px, days67 = Array.isArray(TT67?.days) ? TT67.days : [], pI67 = new Map((PX67?.d ?? []).map((d, i) => [d, i]));
  const L67 = []; (S67?.buys ?? []).forEach((b, i) => { const x = S67?.sell?.s?.[i]; if (Array.isArray(b) && Array.isArray(x) && KR67.test(S67.kinds?.[b[1]] ?? '') && b[3] > 0 && x[2] > 0) L67.push({d0: b[0], code: b[2], p0: b[3], how: x[0], d1: x[1], p1: x[2]}); });
  const close67 = (l, t) => { const c = PX67?.c?.[l.code], i0 = pI67.get(l.d0), i1 = pI67.get(t); if (!Array.isArray(c) || i0 == null || i1 == null) return l.p0; for (let i = i1; i >= i0; i--) if (typeof c[i] === 'number' && c[i] > 0) return c[i]; return l.p0; };
  const want67 = new Map(days67.map((t, j) => { const held = L67.filter(l => l.d0 <= t && (l.how === 'h' || l.d1 > t)), sold = L67.filter(l => l.how !== 'h' && l.d1 <= t);
    return [t, {c: TT67.c[j], v: TT67.v[j], hv: held.reduce((a, l) => a + close67(l, t) * q67, 0), sW: sold.reduce((a, l) => a + l.p1 * q67, 0), cL: L67.filter(l => l.d0 <= t).reduce((a, l) => a + l.p0 * q67, 0)}]; }));
  const wonIn67 = s => { const m = /^(?:([\d,]+)억\s?)?(?:([\d,]+)만\s?)?([\d,]+)?원$/.exec(String(s ?? '').trim()); if (!m || !(m[1] || m[2] || m[3])) return null; const n = x => (x ? +x.replace(/,/g, '') : 0); return n(m[1]) * 1e8 + n(m[2]) * 1e4 + n(m[3]); };
  const stOf67 = g => (Math.round(g) > 0 ? 'up' : Math.round(g) < 0 ? 'dn' : 'eq'), COL67 = {up: 'rgb(211, 47, 47)', dn: 'rgb(21, 101, 192)', eq: 'rgb(32, 50, 58)'};
  const FILL67 = {c: 'rgb(111, 136, 141)', up: 'rgb(211, 47, 47)', dn: 'rgb(21, 101, 192)', s: 'rgb(62, 85, 96)', h: 'rgb(78, 154, 143)'};
  const GLDK67 = [['hold', '기', '그날 끝에 들고 있는 것'], ['cum', '승', '처음부터 그날까지 모두'], ['day', '전', '그날 하루만'], ['so', '결', '그래서']], CALC67 = '들고 있는 것의 값과 판 돈 모두를 더한 뒤, 산 돈 모두를 뺐어요.';
  check(days67.length > 1 && L67.length > 0 && [...want67.values()].every(x => Math.abs(x.hv + x.sW - x.v) < 0.5 && Math.abs(x.cL - x.c) < 0.5), W + '자료 셈 — 날마다 따로 센 들고 있는 것의 값 + 판 돈 모두 = 그날 값 모두 · 산 줄 합 = 산 돈 모두(장날 ' + days67.length + '일)',
    JSON.stringify({days: days67.length, n: L67.length, bad: [...want67.entries()].filter(([, x]) => Math.abs(x.hv + x.sW - x.v) >= 0.5 || Math.abs(x.cL - x.c) >= 0.5).slice(0, 3)}).slice(0, 700));
  /** 날마다 보기 읽기 — 모두 펴서 · 카드마다 덩이 · 글 · 결 색 · 그림 막대(viewBox 칸 · 칠) · 글 크기 · 누르는 곳 · 삐져나감 */
  const read67 = p => p.evaluate(async () => {
    const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), sec = document.querySelector('#su section.sj-glday');
    const more = sec?.querySelector('button.sj-gldmore:not(.sj-gldxm)'); if (more && !more.hidden) { more.click(); await new Promise(r => setTimeout(r, 150)); }
    const own = e => [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.nodeValue).join('').trim();
    const cards = [...(sec?.querySelectorAll('ol.sj-gldl > li.sj-gldr') ?? [])].map(li => {
      const b = li.querySelector('button.sj-gldfig'), g = li.querySelector('.sj-gldk > .sj-gldg'), br = b?.getBoundingClientRect(), lr = li.getBoundingClientRect();
      const rows = [...(b?.querySelectorAll(':scope > .sj-gfr') ?? [])].map(r => { const sv = r.querySelector('svg.sj-gfs'), sr = sv?.getBoundingClientRect();
        return {r: r.dataset.r, lab: t(r.querySelector('.sj-gfl')), keys: [...r.querySelectorAll('.sj-gfsw')].map(k => k.dataset.k), hid: sv?.getAttribute('aria-hidden'), vb: sv?.getAttribute('viewBox'), w: sr ? Math.round(sr.width) : 0, h: sr ? Math.round(sr.height) : 0,
          bars: [...(sv?.querySelectorAll('rect.sj-gfb') ?? [])].map(x => ({k: x.dataset.k, r: x.dataset.r, o: x.dataset.o, x: +x.getAttribute('x'), w: +x.getAttribute('width'), fill: getComputedStyle(x).fill}))}; });
      const texts = [li, ...li.querySelectorAll('*')].filter(e => !e.closest('svg') && own(e) && e.getClientRects().length && !e.closest('details:not([open]) > :not(summary)'));
      const taps = [...li.querySelectorAll('summary, button, a[href]')].filter(e => e.getClientRects().length && !e.closest('details:not([open]) > :not(summary)'));
      return {day: li.dataset.day, st: li.dataset.st, head: t(li.querySelector('.sj-gldh > b')), blocks: [...li.querySelectorAll(':scope > .sj-gldk')].map(k => [k.dataset.f, t(k.querySelector('.sj-gldkt')), t(k.querySelector('.sj-gldkh > span'))]),
        n: t(li.querySelector('.sj-gldt[data-f="n"]')), hv: t(li.querySelector('.sj-gldv[data-f="hv"]')), cb: t(li.querySelector('.sj-gldt[data-f="cb"]')), cs: t(li.querySelector('.sj-gldt[data-f="cs"]')), db: t(li.querySelector('.sj-gldt[data-f="db"]')), ds: t(li.querySelector('.sj-gldt[data-f="ds"]')),
        so: t(g?.querySelector(':scope > span')), soSt: g?.dataset.st ?? null, soShp: t(g?.querySelector('.sj-shp')), soCol: g ? getComputedStyle(g).color : null, soShpCol: g?.querySelector('.sj-shp') ? getComputedStyle(g.querySelector('.sj-shp')).color : null,
        soFs: g ? parseFloat(getComputedStyle(g).fontSize) : 0, hvFs: parseFloat(getComputedStyle(li.querySelector('.sj-gldv') ?? li).fontSize), calc: t(li.querySelector('.sj-gldc')), prev: t(li.querySelector('.sj-gldd')),
        fig: b ? {type: b.type, aria: b.getAttribute('aria-label'), h: Math.round(br.height), digits: /\d/.test(t(b)), st: b.dataset.st, cls: b.className, rows} : null,
        fsMin: texts.length ? Math.min(...texts.map(e => parseFloat(getComputedStyle(e).fontSize))) : 0, tapMin: taps.length ? Math.min(...taps.map(e => e.getBoundingClientRect().height)) : 0,
        out: [li, ...li.querySelectorAll('*')].filter(e => e.getClientRects().length && !e.closest('details:not([open]) > :not(summary)')).filter(e => { const r = e.getBoundingClientRect(); return r.right > lr.right + 0.5 || r.left < lr.left - 0.5; }).map(e => e.className || e.tagName).slice(0, 3)};
    });
    return {n: +(sec?.dataset.n ?? -1), cards, text: t(sec), over: document.documentElement.scrollWidth - innerWidth, lead: [...(sec?.querySelectorAll(':scope > p.sj-gllead') ?? [])].map(t)};
  });
  /** 그림 막대 기대(1000 칸) — 눈금 0에서 max(산 돈 모두, 그날 값 모두) · 줄면 산 돈 모두 끝에서 왼쪽으로 · 아주 작아도 4칸 */
  const bars67 = w => { const mx = Math.max(w.c, w.v, 1), u = x => Math.max(0, Math.min(1000, x / mx * 1000)), st = stOf67(w.v - w.c), cX = u(w.c), vX = u(w.v), sX = u(Math.min(w.sW, w.v)), w2 = st === 'eq' ? 0 : Math.max(4, Math.abs(vX - cX));
    return [['c', '1', 'l', 0, cX], [st === 'eq' ? 'eq' : st, '2', st === 'dn' ? 'r' : 'l', st === 'dn' ? cX - w2 : cX, w2], ['s', '3', 'l', 0, sX], ['h', '4', 'l', sX, vX - sX]]; };
  const okBars = (rows, w) => { const B = rows.flatMap(r => r.bars), E = bars67(w); return B.length === 4 && E.every(([k, r, o, x, ww], i) => { const b = B[i]; return b && b.r === r && b.o === o && (k === 'eq' ? b.w === 0 : b.k === k && b.fill === FILL67[k]) && Math.abs(b.x - x) <= 0.6 && Math.abs(b.w - Math.max(0, ww)) <= 0.6; }); };
  for (const [width, en] of [[390, false], [320, false], [390, true]]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx); const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    const tag = W + width + (en ? ' 영어판' : '') + ' ';
    await p.goto(base + '/su/?v=' + Date.now() + (en ? '&hl=en' : '') + '#/l/a', {waitUntil: 'networkidle', timeout: 30000}).catch(() => {});
    await p.waitForSelector('#su section.sj-glday ol.sj-gldl > li.sj-gldr', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(en ? 900 : 250);
    let anim = null;
    if (width === 390 && !en) { // 다) 움직임 — 펴기 전(맨 위 카드는 아직 화면 밖) → 맨 위 그림이 화면에 들어오게 → 2.2초 뒤 → 둘째 카드 그림을 누름 → 맨 위를 다시 누름
      const st0 = await p.evaluate(() => { const f = [...document.querySelectorAll('#su section.sj-glday button.sj-gldfig')]; return f.map(b => [b.classList.contains('sj-gf-wait'), b.classList.contains('sj-gf-go'), b.getAnimations({subtree: true}).length]); });
      await p.evaluate(() => document.querySelector('#su section.sj-glday button.sj-gldfig')?.scrollIntoView({block: 'center'})); await p.waitForTimeout(200);
      const st1 = await p.evaluate(() => { const b = document.querySelector('#su section.sj-glday button.sj-gldfig'), A = b ? b.getAnimations({subtree: true}) : [];
        return {go: !!b?.classList.contains('sj-gf-go'), wait: !!b?.classList.contains('sj-gf-wait'), n: A.length, names: [...new Set(A.map(a => a.animationName))], end: A.length ? Math.max(...A.map(a => { const tm = a.effect.getComputedTiming(); return tm.delay + tm.activeDuration; })) : 0,
          timing: A.map(a => { const tm = a.effect.getComputedTiming(); return [a.effect.target?.dataset?.r ?? '', tm.delay, tm.activeDuration, tm.easing]; }).sort().join('|'), others: [...document.querySelectorAll('#su section.sj-glday button.sj-gldfig')].slice(1).map(x => x.getAnimations({subtree: true}).length).reduce((a, b) => a + b, 0)}; });
      await p.waitForTimeout(2300);
      const st2 = await p.evaluate(() => { const b = document.querySelector('#su section.sj-glday button.sj-gldfig'), sv = [...(b?.querySelectorAll('svg.sj-gfs') ?? [])];
        return {run: b ? b.getAnimations({subtree: true}).filter(a => a.playState === 'running').length : -1, bars: sv.flatMap(s => { const k = s.getBoundingClientRect().width / 1000; return [...s.querySelectorAll('rect.sj-gfb')].map(x => [Math.round(x.getBoundingClientRect().width * 10) / 10, Math.round(+x.getAttribute('width') * k * 10) / 10]); })}; });
      const st3 = await p.evaluate(async () => { const f = [...document.querySelectorAll('#su section.sj-glday button.sj-gldfig')], b1 = f[1]; if (!b1) return null; b1.scrollIntoView({block: 'center'}); await new Promise(r => setTimeout(r, 60)); b1.click(); await new Promise(r => setTimeout(r, 80));
        const A = b1.getAnimations({subtree: true}); return {go: b1.classList.contains('sj-gf-go'), n: A.length, st: b1.dataset.st, timing: A.map(a => { const tm = a.effect.getComputedTiming(); return [a.effect.target?.dataset?.r ?? '', tm.delay, tm.activeDuration, tm.easing]; }).sort().join('|')}; });
      const st4 = await p.evaluate(async () => { const b = document.querySelector('#su section.sj-glday button.sj-gldfig'); b.scrollIntoView({block: 'center'}); await new Promise(r => setTimeout(r, 60)); b.click(); await new Promise(r => setTimeout(r, 80));
        const A = b.getAnimations({subtree: true}); return {n: A.length, running: A.filter(a => a.playState === 'running').length, t0: A.length ? Math.max(...A.map(a => Number(a.currentTime) || 0)) : -1}; });
      anim = {st0, st1, st2, st3, st4};
      const okA = st0.length > 1 && st0[0][0] === true && st0[0][1] === false && st0.slice(1).every(([w0, g0, n0]) => !w0 && !g0 && n0 === 0)
        && st1.go && !st1.wait && st1.n >= 3 && st1.names.length === 1 && st1.names[0] === 'sj-gfgrow' && st1.end > 0 && st1.end <= 2000 && st1.others === 0
        && st2.run === 0 && st2.bars.length >= 3 && st2.bars.every(([a, b]) => Math.abs(a - b) <= 1.5)
        && !!st3 && st3.go && st3.n >= 3 && st3.timing === st1.timing && st4.n >= 3 && st4.running > 0 && st4.t0 >= 0 && st4.t0 < 600;
      check(okA && !errs.length, tag + '다) 움직임 — 맨 위 카드만 화면에 들어오면 한 번(다른 카드 정지) · 2초 안에 끝 · 끝나면 막대가 제 넓이 · 누르면 다시(둘째 카드 · 맨 위) · 늘어도 줄어도 같은 빠르기 · 느리게 멈추는 곡선 하나',
        JSON.stringify({st0: st0.slice(0, 3), st1, st2: {run: st2.run, bars: st2.bars.slice(0, 4)}, st3, st4, errs: errs.slice(0, 2)}).slice(0, 900));
    }
    const g = await read67(p);
    const badA = [], badB = [];
    for (const c of g.cards) { const w = want67.get(c.day); if (!w) { badA.push(c.day + ' 자료에 없는 날'); continue; }
      const g0 = w.v - w.c, st = stOf67(g0), shp = {up: '▲', dn: '▼', eq: '―'}[st];
      if (!en) {
        const hvN = wonIn67(c.hv.replace(/^그 값 /, '')), cbN = wonIn67(c.cb.replace(/^산 돈 모두 /, '')), csN = wonIn67(c.cs.replace(/^판 돈 모두 /, '')), soN = (() => { const m = /^산 돈 모두보다 (.+원) (늘었어요|줄었어요)$/.exec(c.so); return m ? (m[2] === '늘었어요' ? 1 : -1) * wonIn67(m[1]) : c.so === '산 돈 모두와 같아요' ? 0 : null; })();
        const want = {blocks: JSON.stringify(GLDK67), hv: '그 값 ' + wonM(w.hv), cb: '산 돈 모두 ' + wonM(w.c), cs: '판 돈 모두 ' + wonM(w.sW), so: Math.round(g0) === 0 ? '산 돈 모두와 같아요' : '산 돈 모두보다 ' + movedM(g0)};
        const why = [JSON.stringify(c.blocks) !== want.blocks && '덩이', c.hv !== want.hv && '그 값', c.cb !== want.cb && '산 돈 모두', c.cs !== want.cs && '판 돈 모두', c.so !== want.so && '결 글', c.calc !== CALC67 && '셈 한 줄',
          !(hvN != null && csN != null && cbN != null && soN != null && hvN + csN - cbN === soN) && '화면 글 셈', c.soSt !== st && '결 모양 칸', c.soShp !== shp && '결 모양', c.soCol !== COL67[st] && '결 색', c.soShpCol !== COL67[st] && '결 모양 색',
          !(c.soFs >= c.hvFs && c.hvFs > 17.5) && '큰 글 차례', /그날 값/.test(c.blocks.flat().join(' ') + c.n + c.hv + c.cb + c.cs + c.db + c.ds + c.so + c.calc) && '「그날 값」'].filter(Boolean);
        if (why.length) badA.push(c.day + ' ' + why.join(' · ') + ' ' + JSON.stringify({hv: c.hv, want: want.hv, cs: c.cs, wcs: want.cs, so: c.so, wso: want.so, sum: [hvN, csN, cbN, soN]}).slice(0, 260));
      }
      const f = c.fig, whyB = [!f && '그림 없음', f && f.type !== 'button' && '단추 아님', f && !(f.h >= 47.5) && '단추 48', f && !f.aria && '이름', f && f.digits && '그림 속 숫자', f && f.st !== st && '그림 칸',
        f && (f.rows.length !== 3 || f.rows.some(r => r.hid !== 'true' || r.vb !== '0 0 1000 18' || r.h < 14 || r.w < 150)) && '줄 셋 · aria-hidden · 크기', f && !okBars(f.rows, w) && '막대 넓이 · 색',
        f && JSON.stringify(f.rows.map(r => r.keys)) !== JSON.stringify([['c'], [st], ['s', 'h']]) && '작은 네모'].filter(Boolean);
      if (whyB.length) badB.push(c.day + ' ' + whyB.join(' · ') + ' ' + JSON.stringify({rows: f?.rows.map(r => r.bars.map(b => [b.k, b.x, b.w])), want: bars67(w).map(x => [x[0], Math.round(x[3] * 10) / 10, Math.round(x[4] * 10) / 10])}).slice(0, 300));
    }
    if (!en) {
      check(g.cards.length === days67.length && g.n === days67.length && !badA.length && g.cards[0]?.day === days67.at(-1), tag + '가) 날마다 ' + g.cards.length + '칸 — 네 덩이(기 · 승 · 전 · 결) · 그 값 · 판 돈 모두 · 산 돈 모두 = 따로 셈 · 화면 글로 셈 그대로(그 값 + 판 돈 모두 − 산 돈 모두 = 결) · 결 모양 · 색 · 「그날 값」 0',
        JSON.stringify({n: g.cards.length, want: days67.length, bad: badA.slice(0, 2)}).slice(0, 900));
      check(g.cards.length > 0 && !badB.length, tag + '나) 그림 — 카드마다 단추(48 · 이름) · 줄 셋 · 막대 넓이 = 따로 셈(1000 칸 ±0.6) · 색 · 작은 네모 · 그림 속 숫자 0 · aria-hidden', JSON.stringify({bad: badB.slice(0, 2)}).slice(0, 900));
    } else {
      const top = g.cards[0], w = top ? want67.get(top.day) : null, wonE67 = v => '₩' + Math.round(Math.abs(v)).toLocaleString('en-US'), g0 = w ? w.v - w.c : 0;
      const okE = !!top && !!w && !/[가-힣]/.test(g.text) && top.hv === 'Their value ' + wonE67(w.hv) && top.cb === 'Total cost ' + wonE67(w.c) && top.cs === 'Total sale proceeds ' + wonE67(w.sW)
        && top.so === (Math.round(g0) === 0 ? 'Same as total cost' : (g0 > 0 ? '+' : '−') + wonE67(g0) + ' vs. total cost') && top.calc === 'Holdings value plus total sale proceeds, minus total cost.' && /^Bought that day ₩[\d,]+ · \d[\d,]* buys?$/.test(top.db) && /^Sold that day ₩[\d,]+ · \d[\d,]* sales?$/.test(top.ds) && !badB.length;
      check(okE && !errs.length, tag + '마) 영어판 — 날마다 보기 한국어 0 · 맨 위 카드 그 값 · 산 돈 모두 · 판 돈 모두 · 결 · 셈 한 줄 = 따로 셈 · 그림 그대로', JSON.stringify({top: top && {hv: top.hv, cb: top.cb, cs: top.cs, so: top.so, db: top.db, ds: top.ds, calc: top.calc}, han: (g.text.match(/[^\s]*[가-힣][^\s]*/g) ?? []).slice(0, 6), errs: errs.slice(0, 2)}).slice(0, 900));
    }
    const fsMin = Math.min(...g.cards.map(c => c.fsMin)), tapMin = Math.min(...g.cards.map(c => c.tapMin)), outs = g.cards.filter(c => c.out.length).map(c => c.day + ' ' + c.out.join(','));
    check(g.cards.length > 0 && fsMin >= 16.95 && tapMin >= 47.5 && !outs.length && g.over <= 0 && !errs.length, tag + '라) 글 17 넘게 · 누르는 곳 48 넘게 · 카드 밖으로 삐져나감 0 · 가로 넘침 0 · 오류 0',
      JSON.stringify({fsMin, tapMin, outs: outs.slice(0, 3), over: g.over, errs: errs.slice(0, 2)}).slice(0, 600));
    await ctx.close();
  }
  { // 다) 움직임 줄이기 — 애니메이션 0 · 기다림 꾸밈 0 · 막대는 처음부터 제 넓이 · 눌러도 그대로
    const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul', reducedMotion: 'reduce'});
    await QUIET(ctx); const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    await p.goto(base + '/su/?v=' + Date.now() + '#/l/a', {waitUntil: 'networkidle', timeout: 30000}).catch(() => {});
    await p.waitForSelector('#su section.sj-glday button.sj-gldfig', {timeout: 20000}).catch(() => {});
    const r = await p.evaluate(async () => { const b = document.querySelector('#su section.sj-glday button.sj-gldfig'); if (!b) return null; const wait0 = b.classList.contains('sj-gf-wait');
      b.scrollIntoView({block: 'center'}); await new Promise(r => setTimeout(r, 200)); const n1 = b.getAnimations({subtree: true}).length; b.click(); await new Promise(r => setTimeout(r, 80)); const n2 = b.getAnimations({subtree: true}).length;
      const sv = [...b.querySelectorAll('svg.sj-gfs')], bars = sv.flatMap(s => { const k = s.getBoundingClientRect().width / 1000; return [...s.querySelectorAll('rect.sj-gfb')].map(x => [Math.round(x.getBoundingClientRect().width * 10) / 10, Math.round(+x.getAttribute('width') * k * 10) / 10]); });
      return {wait0, n1, n2, bars}; });
    check(!!r && !r.wait0 && r.n1 === 0 && r.n2 === 0 && r.bars.length >= 3 && r.bars.every(([a, b]) => Math.abs(a - b) <= 1.5) && !errs.length, W + '390 다) 움직임 줄이기 — 애니메이션 0(눌러도) · 기다림 꾸밈 0 · 막대는 처음부터 제 넓이', JSON.stringify({r, errs: errs.slice(0, 2)}).slice(0, 600));
    await ctx.close();
  }
}
{ // 68 꺾은선 점 누르기 아래 칸도 날마다 카드와 같은 말(주문 1203-1942 · 사장님 2026-12-03(서울) 19:42 「응」 — 물음 「다음으로, 꺾은선 점을 누를 때 나오는 칸도 같은 말로 맞출까요?」의 답)
  //   가장 긴 동안을 골라 「앞 장날」을 끝까지 눌러 모든 날 — 머리 「산 돈 모두보다」 · 세 줄 차례(들고 있는 것의 값 → 산 돈 모두 → 판 돈 모두) · 값 = 정산 자료로 따로 셈
  //     들고 있는 것의 값 = 그날 끝에 들고 있는 것마다 그날까지 가장 늦은 종가(sell.px · 없으면 산 값) × 주 수(화면 셈과 다른 길) · 판 돈 모두 · 산 돈 모두
  //   화면 글로 셈 그대로(들고 있는 것의 값 + 판 돈 모두 − 산 돈 모두 = 머리 늘고 준 돈 · 1원도 다르지 않음) · 같은 날 날마다 카드와 세 값이 같음 · 「그날 값」 0
  //   390 · 320 · 영어판(Holdings value · Total cost · Total sale proceeds · Vs. total cost · 한국어 0) · 글 17 넘게 · 칸 밖으로 삐져나감 0 · 가로 넘침 0 · 오류 0
  const W = '68 ', S68 = await J('/su/data/su21-settle.json').catch(() => null), q68 = Number.isFinite(S68?.qty) ? S68.qty : 10, KR68 = /^g(0[1-9]|[12]\d|3[0-6])$/;
  const TT68 = S68?.sell?.tt, PX68 = S68?.sell?.px, days68 = Array.isArray(TT68?.days) ? TT68.days : [], pI68 = new Map((PX68?.d ?? []).map((d, i) => [d, i]));
  const L68 = []; (S68?.buys ?? []).forEach((b, i) => { const x = S68?.sell?.s?.[i]; if (Array.isArray(b) && Array.isArray(x) && KR68.test(S68.kinds?.[b[1]] ?? '') && b[3] > 0 && x[2] > 0) L68.push({d0: b[0], code: b[2], p0: b[3], how: x[0], d1: x[1], p1: x[2]}); });
  const close68 = (l, t) => { const c = PX68?.c?.[l.code], i0 = pI68.get(l.d0), i1 = pI68.get(t); if (!Array.isArray(c) || i0 == null || i1 == null) return l.p0; for (let i = i1; i >= i0; i--) if (typeof c[i] === 'number' && c[i] > 0) return c[i]; return l.p0; };
  const want68 = new Map(days68.map((t, j) => [t, {c: TT68.c[j], v: TT68.v[j], hv: L68.filter(l => l.d0 <= t && (l.how === 'h' || l.d1 > t)).reduce((a, l) => a + close68(l, t) * q68, 0), sW: L68.filter(l => l.how !== 'h' && l.d1 <= t).reduce((a, l) => a + l.p1 * q68, 0)}]));
  const wonIn68 = s => { const m = /^(?:([\d,]+)억\s?)?(?:([\d,]+)만\s?)?([\d,]+)?원$/.exec(String(s ?? '').trim()); if (!m || !(m[1] || m[2] || m[3])) return null; const n = x => (x ? +x.replace(/,/g, '') : 0); return n(m[1]) * 1e8 + n(m[2]) * 1e4 + n(m[3]); };
  const wonE68 = v => '₩' + Math.round(Math.abs(v)).toLocaleString('en-US');
  for (const [width, en] of [[390, false], [320, false], [390, true]]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx); const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    const tag = W + width + (en ? ' 영어판' : '') + ' ';
    await p.goto(base + '/su/?v=' + Date.now() + (en ? '&hl=en' : '') + '#/l/a', {waitUntil: 'networkidle', timeout: 30000}).catch(() => {});
    await p.waitForSelector('#su section.sj-pftr div.sj-glpk', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(en ? 900 : 200);
    await p.locator('#su section.sj-pftr button.sj-glsp:not([disabled])').last().click({timeout: 3000}).catch(() => {}); await p.waitForTimeout(en ? 500 : 150); // 가장 긴 동안
    const day0 = await p.evaluate(() => [...document.querySelectorAll('#su section.sj-glday ol.sj-gldl > li.sj-gldr')].slice(0, 1).map(li => ({d: li.dataset.day, hv: (li.querySelector('.sj-gldv[data-f="hv"]')?.textContent ?? '').trim(), cb: (li.querySelector('.sj-gldt[data-f="cb"]')?.textContent ?? '').trim(), cs: (li.querySelector('.sj-gldt[data-f="cs"]')?.textContent ?? '').trim()}))[0] ?? null);
    const seen = [], bad = [];
    for (let s = 0; s < 400; s++) {
      const k = await p.evaluate(() => { const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), pk = document.querySelector('#su section.sj-pftr div.sj-glpk'), b = pk?.querySelector('button.sj-glpkb[data-go="-1"]'), r = pk?.getBoundingClientRect();
        const own = e => [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.nodeValue).join('').trim(), texts = pk ? [...pk.querySelectorAll('*')].filter(e => own(e) && e.getClientRects().length) : [];
        return {d: pk?.dataset.day ?? null, h: t(pk?.querySelector('.sj-glpkk')), m: t(pk?.querySelector('.sj-glpkh .sj-wkgm')), rows: [...(pk?.querySelectorAll('p.sj-glpkt > .sj-glpkr') ?? [])].map(e => [e.dataset.f ?? '', t(e)]), all: t(pk),
          fs: texts.length ? Math.min(...texts.map(e => parseFloat(getComputedStyle(e).fontSize))) : 0, out: texts.filter(e => { const q = e.getBoundingClientRect(); return r && (q.right > r.right + 0.5 || q.left < r.left - 0.5); }).length, prev: !!b && !b.disabled}; });
      if (!k.d || seen.some(x => x.d === k.d)) break; seen.push(k);
      const w = want68.get(k.d); if (!w) { bad.push(k.d + ' 자료에 없는 날'); break; }
      const g0 = w.v - w.c, why = [];
      if (en) {
        const rowsW = [['hv', 'Holdings value ' + wonE68(w.hv)], ['cb', 'Total cost ' + wonE68(w.c)], ['cs', 'Total sale proceeds ' + wonE68(w.sW)]];
        if (k.h !== 'Vs. total cost') why.push('머리'); if (JSON.stringify(k.rows) !== JSON.stringify(rowsW)) why.push('세 줄'); if (/[가-힣]/.test(k.all)) why.push('한국어');
      } else {
        const rowsW = [['hv', '들고 있는 것의 값 ' + wonM(w.hv)], ['cb', '산 돈 모두 ' + wonM(w.c)], ['cs', '판 돈 모두 ' + wonM(w.sW)]];
        const n = k.rows.map(([, x]) => wonIn68(x.replace(/^(들고 있는 것의 값|산 돈 모두|판 돈 모두) /, ''))), mv = /^(.+원) (늘었어요|줄었어요)$/.exec(k.m), mN = mv ? (mv[2] === '늘었어요' ? 1 : -1) * wonIn68(mv[1]) : k.m === '그대로예요' ? 0 : null;
        if (k.h !== '산 돈 모두보다') why.push('머리'); if (JSON.stringify(k.rows) !== JSON.stringify(rowsW)) why.push('세 줄');
        if (!(n.length === 3 && n.every(x => x != null) && mN != null && n[0] + n[2] - n[1] === mN)) why.push('화면 글 셈'); if (/그날 값/.test(k.all)) why.push('「그날 값」');
        if (day0 && k.d === day0.d && !(day0.hv === '그 값 ' + wonM(w.hv) && day0.cb === k.rows[1]?.[1] && day0.cs === k.rows[2]?.[1])) why.push('날마다 카드와 다름');
      }
      if (!(k.fs >= 16.95)) why.push('글 ' + k.fs); if (k.out) why.push('삐져나감 ' + k.out);
      if (why.length && bad.length < 6) bad.push(k.d + ' ' + why.join(' · ') + ' ' + JSON.stringify({h: k.h, m: k.m, rows: k.rows, want: [wonM(w.hv), wonM(w.c), wonM(w.sW)]}).slice(0, 300));
      if (!k.prev) break; await p.locator('#su section.sj-pftr button.sj-glpkb[data-go="-1"]').click({timeout: 3000}).catch(() => {}); await p.waitForTimeout(40);
    }
    const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    check(seen.length === days68.length && seen.length > 1 && !bad.length && over <= 0 && !errs.length,
      tag + (en ? '마) 영어판 ' : '가) ') + '꺾은선 점 누르기 아래 칸 ' + seen.length + '날 — 머리 「' + (en ? 'Vs. total cost' : '산 돈 모두보다') + '」 · 들고 있는 것의 값 · 산 돈 모두 · 판 돈 모두 = 따로 셈' + (en ? ' · 한국어 0' : ' · 화면 글로 셈 그대로 · 날마다 카드와 같은 값 · 「그날 값」 0') + ' · 글 17 넘게 · 삐져나감 0 · 넘침 0',
      JSON.stringify({n: seen.length, want: days68.length, bad: bad.slice(0, 2), over, errs: errs.slice(0, 2)}).slice(0, 900));
    await ctx.close();
  }
}
{ // 69 연습 장부(주문 1205-1646 · 사장님 2026-12-05(서울) 16:46 「좋아 그렇게 먼저 해봐」 — 물음 「이렇게 두 장부로 한 달 동안 적어 볼까요?」의 답)
  //   가) 자료 su21-settle.json shadow — 규칙 r04-v1(1등 법 · 주문 1208-0557) · 12월 7일부터 · 10원 넘게 잃은 셈 · 산 셈마다 한 칸 = 견줌 자료(su21-gyeon.json s) 그 칸(꾀가 12월 7일부터 산 셈만 · 나머지 null)
  //       칸마다 꼴 · 판 날 ≥ 산 날 · 며칠째 = 장날 차례 · 9시 = sell.op · 3시 바로 전 = sell.p3 · 종가 = sell.px · 정한 날(d)은 며칠째 ≥ 꾀 날 · 9시 · 88원 줄(c)은 그 앞 종가가 줄 밑 · 높은 값(t)은 정한 날 앞
  //       · 장부에 있는 값(9시 · 3시 바로 전 · 종가)만으로도 이미 가장 높았던 값에서 5원 내려온 때가 판 때 앞이면 틀림(가장 높았던 값 ≥ 아는 값 가운데 가장 높은 값)
  //       · 모두(셈 수 · 남은 돈 · 100원당 10원 넘게 잃은 셈 · 판 셈 — 진짜 장부 · 연습 장부) = 이 검사가 따로 셈
  //   나) 돈 셈 #/r/t(390 · 320) — 칸 하나(aria 연습 장부) · 사고 팔기 설명칸 바로 다음 · data-n · 머리 · 두 줄(진짜 장부 · 연습 장부 · 늘고 준 돈 = 따로 셈) · 한 줄 = 따로 쓴 글 · 글 17 · 빨강 0 · 넘침 0 · 오류 0
  //   다) 영어판 — 칸 글 · 이름표에 한국어 0
  const W = '69 ', D69 = await J('/su/data/su21-settle.json').catch(() => null), X69 = D69?.shadow, SV69 = D69?.sell, q69 = Number.isFinite(D69?.qty) ? D69.qty : 10, KR69 = /^g(0[1-9]|[12]\d|3[0-6])$/;
  const NF69 = new Intl.NumberFormat('ko-KR'), KEEP69 = '진짜 장부는 바꾸지 않고, 나란히 적어 견줘요.', G69 = await J('/su/data/su21-gyeon.json').catch(() => null); // 연습 장부 = 1등 법(주문 1208-0557 — 산 셈마다 견줌 자료 그 칸 · 견줌은 검사 77 이 따로 다시 셈)
  const PXi69 = new Map((SV69?.px?.d ?? []).map((d, j) => [d, j])), close69 = (code, d) => { const j = PXi69.get(d), c = SV69?.px?.c?.[code]; return j == null || !Array.isArray(c) ? null : c[j]; };
  const days69 = Array.isArray(X69?.days) ? X69.days : [], dI69 = new Map(days69.map((d, j) => [d, j])), bad69 = [], sum69 = {n: 0, real: {won: 0, big: 0, sold: 0}, shadow: {won: 0, big: 0, sold: 0}};
  const okX69 = !!X69 && !!SV69 && X69.rule === 'r04-v1' && X69.name === '비탈 손절 끝까지 들기' && X69.from === '2026-12-07' && X69.big === 10 && Array.isArray(X69.s) && X69.s.length === (D69?.buys?.length ?? -1)
    && !!G69 && G69.rule === 'r04-v1' && Array.isArray(G69.s) && G69.s.length === X69.s.length && days69.every((d, j) => /^\d{4}-\d{2}-\d{2}$/.test(d) && d >= X69.from && (j === 0 || d > days69[j - 1]));
  if (okX69) D69.buys.forEach((b, i) => {
    const y = X69.s[i], k = D69.kinds?.[b?.[1]], N = SV69.days?.[k], want = Array.isArray(b) && KR69.test(k ?? '') && Number.isInteger(N) && typeof b[0] === 'string' && b[0] >= X69.from && b[3] > 0 && Array.isArray(G69.s[i]);
    if (!want) { if (y != null) bad69.push('셈 밖인데 칸 ' + i); return; }
    if (!Array.isArray(y)) { bad69.push('칸 없음 ' + i); return; }
    if (JSON.stringify(y) !== JSON.stringify(G69.s[i])) { bad69.push('견줌 자료와 다름 ' + i); return; }
    const [how, d1, v, , , held, parts, lastV] = y, sold = (parts ?? []).reduce((z, q) => z + q[0] * q[2], 0);
    if (!['h', 'c', 's', 'e'].includes(how) || !(typeof d1 === 'string' && d1 >= b[0]) || !(held >= 0 && held <= 1) || !Array.isArray(parts) || !(lastV > 0) || Math.abs(sold + held * lastV - v) > 1e-6 * Math.max(1, v) || (how === 'h') !== (held > 0)) { bad69.push('꼴 ' + i); return; }
    const x = SV69.s?.[i];
    if (Array.isArray(x) && x[2] > 0) { sum69.n++; for (const [o, z] of [[sum69.real, x], [sum69.shadow, y]]) { o.won += (z[2] - b[3]) * q69; if (z[2] * 100 < b[3] * 90) o.big++; if (z[0] !== 'h') o.sold++; } }
  });
  if (okX69) (D69?.up?.rows ?? []).forEach((r, i) => { const y = D69.up.s?.[i]; if (!Array.isArray(r) || !Array.isArray(y) || !(r[2] > 0) || !(y[2] > 0) || !(r[0] >= X69.from)) return; // 더 사기 묶음(주문 1205-2005) — 두 장부 모두 같은 팔기 · 같은 값
    sum69.n++; for (const o of [sum69.real, sum69.shadow]) { o.won += (y[2] - r[2]) * r[4]; if (y[2] * 100 < r[2] * 90) o.big++; if (y[0] !== 'h') o.sold++; } });
  sum69.real.won = Math.round(sum69.real.won); sum69.shadow.won = Math.round(sum69.shadow.won);
  check(okX69 && !bad69.length && JSON.stringify(X69.sum) === JSON.stringify(sum69),
    W + '가) 연습 장부 자료 — 1등 법(r04-v1) · 12월 7일부터 · 산 셈마다 한 칸 = 견줌 자료 그 칸(판 조각 + 남은 몫 = 값) · 모두(셈 ' + sum69.n + ') = 따로 셈',
    JSON.stringify({ok: okX69, bad: bad69.slice(0, 4), nbad: bad69.length, sum: X69?.sum ?? null, want: sum69}).slice(0, 900));
  const sayW69 = sum69.n ? mdM(X69?.from ?? '2026-12-07') + '부터 산 ' + NF69.format(sum69.n) + '번을 두 가지로 셌어요. 100원당 10원 넘게 잃은 것은 진짜 장부 ' + NF69.format(sum69.real.big) + '번, 연습 장부 ' + NF69.format(sum69.shadow.big) + '번이에요. ' + KEEP69
    : mdM(X69?.from ?? '2026-12-07') + ' 오후 3시 바로 전에 산 것부터 나란히 적어요. ' + KEEP69;
  const rowsW69 = sum69.n ? [['real', '진짜 장부', '정한 날에 팔고, 12프로나 오른 뒤 5프로 내리면 팔아요', movedM(sum69.real.won)] /* 새 파는 법(주문 1207-2144) */, ['shadow', '연습 장부', '1등 법 — 내리면 조금씩 팔고, 오르면 40장날까지 들고 가요', movedM(sum69.shadow.won)]] : [];
  const look69 = p => p.evaluate(() => { const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), M = document.querySelector('#su main.sj-page[data-page="settle"]'), s = M?.querySelector(':scope > section.sj-sh2');
    const fs = []; if (s) { const w = document.createTreeWalker(s, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) { const e = n.parentElement; if (n.nodeValue.trim() && e && e.getBoundingClientRect().height) fs.push(parseFloat(getComputedStyle(e).fontSize)); } }
    const red = s ? [...s.querySelectorAll('*')].filter(e => { const m = /rgba?\((\d+), (\d+), (\d+)/.exec(getComputedStyle(e).color); return m && +m[1] > 170 && +m[2] < 90 && +m[3] < 90; }).length : -1, r = s?.getBoundingClientRect();
    return {n: document.querySelectorAll('#su section.sj-sh2').length, aria: s?.getAttribute('aria-label') ?? '', dn: s?.dataset.n ?? null, prev: !!s?.previousElementSibling?.matches('section.sj-svx'), head: t(s?.querySelector('.sj-t2k')),
      rows: [...(s?.querySelectorAll('li.sj-t2r') ?? [])].map(li => [li.dataset.m, t(li.querySelector('.sj-t2n b')), t(li.querySelector('.sj-t2s')), t(li.querySelector('.sj-t2v'))]), say: t(s?.querySelector('.sj-t2d')),
      fs: fs.length ? Math.min(...fs) : 0, red, inW: !!r && r.left >= -0.5 && r.right <= innerWidth + 0.5, text: s?.innerText ?? '', over: document.documentElement.scrollWidth - innerWidth}; });
  for (const width of [390, 320]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx); const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    await open(p, '#/r/t'); await p.waitForSelector('#su main.sj-page[data-page="settle"] section.sj-sh2', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(200);
    const g = await look69(p);
    check(okX69 && g.n === 1 && g.aria === '연습 장부' && g.prev && g.dn === String(sum69.n) && g.head === '연습 장부 · 1등 법으로 팔기' && JSON.stringify(g.rows) === JSON.stringify(rowsW69) && g.say === sayW69
      && g.fs >= 16.95 && g.red === 0 && g.inW && g.over <= 0 && !/%|[A-Za-z]/.test(g.text) && !errs.length,
      W + width + ' 나) 돈 셈 연습 장부 칸 — 사고 팔기 설명칸 다음 하나 · 머리 · 두 줄(진짜 장부 · 연습 장부 · 늘고 준 돈) · 한 줄 = 따로 셈 · 17 · 빨강 0 · 넘침 0 · 「%」 · 영어 0 · 오류 0',
      JSON.stringify({g: {...g, text: undefined}, want: {rows: rowsW69, say: sayW69, n: sum69.n}, errs: errs.slice(0, 2)}).slice(0, 900));
    await ctx.close();
  }
  { // 다) 영어판
    const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx); const p = await ctx.newPage();
    await p.goto(base + '/su/?hl=en&v=' + Date.now() + '#/r/t', {waitUntil: 'networkidle', timeout: 30000}).catch(() => {}); await p.waitForSelector('#su section.sj-sh2', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(1500);
    const e = await p.evaluate(() => ({lang: document.documentElement.lang, t: (document.querySelector('#su section.sj-sh2')?.innerText ?? '').replace(/\s+/g, ' ').trim(), a: document.querySelector('#su section.sj-sh2')?.getAttribute('aria-label') ?? ''}));
    check(e.lang === 'en' && !!e.t && !/[가-힣]/.test(e.t + e.a), W + '다) 영어판 돈 셈 — 연습 장부 칸에 한국어 글 0', JSON.stringify(e).slice(0, 400));
    await ctx.close();
  }
}
{ // 70 두 장부 · 오늘 단추 · 어린이 말 사고파는 법(주문 1205-2005 · 사장님 2026-12-05(서울) 20:05 「아니 한달뒤가 아니라 매일 매일 대조하는 장부를 기록 창에 직관적으로 보이게 만들고 내가 오후 3시에 매수 버튼을 클릭하개 만들어 … 그리고 어린이도 알수 있게 매수 매도 기준을 기록창에 기재해」 · 20:09 「응」)
  //   가) 자료 su21-settle.json — view(view-v1 · 12월 7일부터 · 다섯 · 10주 · 5주 · 5원) · up(줄 꼴 · 오를 날 · 처음 10주 → 다른 날 · 바로 앞에 산 값보다 높을 때 5주 · 판 셈 t · v · h 꼴 · v 는 내릴 날 다음 9시 시초가 · 산 꾀 다섯 이하
  //       · t 는 장부 값(9시 · 3시 바로 전 · 종가)만으로 이미 내려온 때 앞에 팔지 않음) · two(날마다 산 돈 · 진짜 · 연습 · 단추 = 이 검사가 따로 셈)
  //   나) 두 장부 쪽 #/l/w(390 · 320) — 칸 차례(오늘 단추 → 날마다 두 장부 → 더 사기 묶음 → 어린이 말) · 맨 위 · 날마다 줄 = 따로 셈 · 묶음 팔 값 = 가장 높았던 값의 95원 · 글 17 · 누르는 곳 48 · 빨강 · 파랑은 늘고 준 돈에만 · 넘침 0 · 「%」 0 · 오류 0
  //   다) 오늘 단추 — 시험 서버(때를 바꿈)는 모습 넷(열림 · 끝남 · 쉬는 날 · 아직) · 열쇠 없는 휴대폰 단추 0 · 열쇠 넣는 칸(틀린 열쇠 · 맞는 열쇠) · 사장님 열쇠 휴대폰 단추 셋 · 누르면 적힘 · 닫힌 때 409
  //       진짜 사이트(때를 못 바꿈)는 읽기만 — 모습이 서버 답과 같음 · 단추 0 · 쓰지 않음
  //   라) 한눈에 맨 위 어린이 말 사고파는 법 — 걸음 다섯(그림 다섯 · 글 = 정산 자료 사는 법으로 따로 만든 글) · 단추 셋 · 높은 값 그림 · 두 장부 고리 48 · 글 17
  const W = '70 ', D70 = await J('/su/data/su21-settle.json').catch(() => null), V70 = D70?.view, U70 = D70?.up, T70 = D70?.two, bad70 = [];
  const KEY70 = process.env.ATLAS_DEV_OWNER_KEY || (/^http:\/\/(127\.0\.0\.1|localhost)(:|\/|$)/.test(base) ? 'testowner-key-1234567890' : null), DAY70 = /^\d{4}-\d{2}-\d{2}$/, KR70 = /^g(0[1-9]|[12]\d|3[0-6])$/;
  const SV70 = D70?.sell, PXd70 = SV70?.px?.d ?? [], PXi70 = new Map(PXd70.map((d, j) => [d, j])), close70 = (c, d) => { const j = PXi70.get(d), a = SV70?.px?.c?.[c]; return j == null || !Array.isArray(a) ? null : a[j]; };
  const opNext70 = (c, t) => Object.keys(SV70?.op?.[c] ?? {}).filter(d => d > t).sort()[0] ?? null, downs70 = Object.entries(V70?.days ?? {}).filter(([, v]) => v === 'down').map(([d]) => d).sort();
  const heldK70 = (code, t) => { const ks = new Set(); (D70?.buys ?? []).forEach((b, j) => { const x = SV70?.s?.[j]; if (!Array.isArray(b) || !Array.isArray(x) || b[2] !== code || !KR70.test(D70.kinds?.[b[1]] ?? '') || !(b[0] < t) || (x[0] !== 'h' && x[1] <= t)) return; ks.add(b[1]); });
    (U70?.rows ?? []).forEach((r, j) => { const y = U70.s?.[j]; if (!Array.isArray(r) || !Array.isArray(y) || r[1] !== code || !(r[0] < t) || (y[0] !== 'h' && y[1] <= t)) return; for (const k of Array.isArray(r[5]) ? r[5] : []) ks.add(k); }); return ks.size; };
  const okV70 = !!V70 && V70.rule === 'view-v1' && V70.from === '2026-12-07' && V70.down === 5 && V70.first === 10 && V70.add === 5 && V70.drop === 5 && !!V70.days && typeof V70.days === 'object' && Object.entries(V70.days).every(([d, v]) => DAY70.test(d) && d >= '2026-12-07' && ['up', 'flat', 'down'].includes(v));
  const okU70 = !!U70 && U70.rule === 'view-v1' && U70.drop === 5 && Array.isArray(U70.rows) && Array.isArray(U70.s) && U70.rows.length === U70.s.length && !!U70.pk && typeof U70.pk === 'object';
  const POS70 = [], F70 = /^\d{4}-\d{2}-\d{2}$/.test(String(SV70?.v2?.from ?? '')) ? SV70.v2.from : null, HR70 = SV70?.hr ?? {}; // 새 파는 법(주문 1207-2144)
  const tk70 = (c, d) => { const hs = HR70.d?.[d] ?? [], vs = HR70.c?.[c]?.[d] ?? []; return hs.map((h, j) => [h, vs[j]]).filter(([, v]) => v > 0); };
  if (okU70) { // 묶음 = 같은 회사 · 같은 판 셈(때 · 값)을 쓰는 줄
    const key = (r, x) => r[1] + '|' + x[0] + '|' + x[1] + '|' + x[2] + '|' + (x[4] ?? '') + '|' + (x[5] ?? ''), by = new Map();
    U70.rows.forEach((r, i) => { const x = U70.s[i];
      if (!Array.isArray(r) || !DAY70.test(r[0] ?? '') || !/^[0-9A-Z]{6}$/.test(r[1] ?? '') || !(r[2] > 0) || ![10, 5].includes(r[4]) || !['14:59', '15:30'].includes(r[3]) || !Array.isArray(r[5]) || !r[5].length) { bad70.push('줄 꼴 ' + i); return; }
      if (V70?.days?.[r[0]] !== 'up') bad70.push('오를 날 아님 ' + i);
      if (!Array.isArray(x) || !(['t', 'v', 'h'].includes(x[0]) || (x[0] === 'c' && F70 && x[1] >= F70)) || !(x[2] > 0) || !(DAY70.test(x[1] ?? '') && x[1] >= r[0])) { bad70.push('판 셈 꼴 ' + i); return; } // c = 새 파는 법 ①(주문 1207-2144)
      if (r[3] === '14:59' && r[2] !== SV70?.p3?.[r[1]]?.[r[0]]) bad70.push('2시 59분 값 ' + i);
      const k = key(r, x); if (!by.has(k)) { by.set(k, {code: r[1], x, rows: []}); POS70.push(by.get(k)); } by.get(k).rows.push({i, r}); });
    for (const P of POS70) {
      const R = P.rows.map(o => o.r), x = P.x;
      if (R[0][4] !== 10 || R.slice(1).some(r => r[4] !== 5)) bad70.push('10주 → 5주 ' + P.code);
      for (let j = 1; j < R.length; j++) if (!(R[j][0] > R[j - 1][0] && R[j][2] > R[j - 1][2])) bad70.push('더 사기는 다른 날 · 더 높은 값 ' + P.code + ' ' + R[j][0]);
      if (x[0] === 'v' && !(x[4] === '09:00' && x[2] === SV70?.op?.[P.code]?.[x[1]] && downs70.some(t => R[0][0] < t && t < x[1] && opNext70(P.code, t) === x[1] && heldK70(P.code, t) <= 5))) bad70.push('내릴 것 같다 ' + P.code);
      const v2d = d => !!F70 && d >= F70, avg70 = rs => { let c = 0, q = 0; for (const r of rs) { c += r[2] * r[4]; q += r[4]; } return q > 0 ? c / q : 0; }; // 새 파는 법(주문 1207-2144) — 고른 산 값
      if (x[0] === 't' || x[0] === 'c') { // 판 때 값 · 장부 값만으로 이미 내려온 때 앞에 팔지 않음
        if (x[4] === '09:00' && x[2] !== SV70?.op?.[P.code]?.[x[1]]) bad70.push('9시 값 ' + P.code); if (x[4] === '14:59' && x[2] !== SV70?.p3?.[P.code]?.[x[1]]) bad70.push('2시 59분 값 ' + P.code); if (x[4] === '15:30' && x[2] !== close70(P.code, x[1])) bad70.push('종가 ' + P.code);
        if (v2d(x[1])) { // 새 파는 법 날 — 9시 · 그날 받은 한 시간 값 · 장 끝 · 12프로(c) · 오른 뒤 5프로(t)
          if (!(x[4] === '09:00' || x[4] === '15:30' || tk70(P.code, x[1]).some(([h, v]) => h === x[4] && v === x[2]))) bad70.push('새 파는 법 판 때 ' + P.code);
          const a = avg70(R); if (x[0] === 'c' ? !(x[2] * 100 <= a * 88) : !(x[2] * 100 > a * 88)) bad70.push('12프로 ' + P.code);
        } else if (x[0] === 'c' || !['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '14:59', '15:30'].includes(x[4])) bad70.push('판 때 ' + P.code);
      }
      if (x[0] === 't' || x[0] === 'c' || (x[0] === 'h' && x[5] !== 'v')) { // 장부 값(9시 · 2시 59분 · 종가 · 새 파는 법 날은 9시 · 한 시간 값 · 장 끝 — 장 중 그날 「지금」 값은 뺌)만으로 이미 팔 때가 판 때 앞이면 틀림(내릴 때 팔 차례인 묶음은 높은 값을 보지 않음)
        const end = x[0] !== 'h' ? [x[1], x[4]] : null; let pk = 0, early = null;
        for (const d of PXd70.filter(d => d >= R[0][0] && (!end || d <= end[0]))) {
          const obs = v2d(d) ? [['09:00', SV70?.op?.[P.code]?.[d]], ...tk70(P.code, d), ['15:30', d === D70?.live?.day ? null : close70(P.code, d)]] : [['09:00', SV70?.op?.[P.code]?.[d]], ['14:59', SV70?.p3?.[P.code]?.[d]], ['15:30', d === D70?.live?.day ? null : close70(P.code, d)]];
          for (const [h, v] of obs) { if (early) break; if (end && !(d < end[0] || (d === end[0] && h < end[1]))) continue;
            const bought = R.filter(r => r[0] < d || (r[0] === d && r[3] < h)); if (!bought.length) continue; pk = Math.max(pk, ...bought.map(r => r[2])); if (!(v > 0)) continue;
            const a = avg70(bought);
            if (v2d(d) ? v * 100 <= a * 88 || (pk > a && v * 100 <= pk * 95) : v * 100 <= pk * 95) early = d + ' ' + h; else if (v > pk) pk = v; } }
        if (early) bad70.push('늦게 팖 ' + P.code + ' ' + early); }
      if (x[0] === 'h' && x[1] !== D70?.live?.day && x[5] !== 'v') { const pk = U70.pk?.[P.code], a = avg70(R); // 들고 있음 — 가장 높았던 값 ≥ 산 값 · 마지막 값이 팔 줄 위(새 파는 법 날 = 12프로 줄 위 · 오른 뒤면 5프로 줄 위)
        if (!(pk >= Math.max(...R.map(r => r[2])) && (v2d(x[1]) ? x[2] * 100 > a * 88 && !(pk > a && x[2] * 100 <= pk * 95) : x[2] * 100 > pk * 95))) bad70.push('들고 있음 · 가장 높았던 값 ' + P.code); }
    }
  }
  // 날마다 두 장부 — 따로 셈
  const items70 = [], q70 = Number.isFinite(D70?.qty) ? D70.qty : 10;
  (D70?.buys ?? []).forEach((b, i) => { const x = SV70?.s?.[i], y = D70?.shadow?.s?.[i]; if (!Array.isArray(b) || !KR70.test(D70.kinds?.[b[1]] ?? '') || !(b[0] >= '2026-12-07') || !(b[3] > 0) || !Array.isArray(x) || !Array.isArray(y)) return; items70.push({d: b[0], code: b[2], buy: b[3], q: q70, x, y}); });
  (U70?.rows ?? []).forEach((r, i) => { const x = U70.s?.[i]; if (!Array.isArray(r) || !Array.isArray(x) || !(r[2] > 0) || !(r[0] >= '2026-12-07')) return; items70.push({d: r[0], code: r[1], buy: r[2], q: r[4], x, y: x}); });
  const LV70 = DAY70.test(D70?.live?.day ?? '') ? D70.live.day : null, liveP70 = c => (LV70 && Array.isArray(D70?.now?.[c]) && D70.now[c][1] === LV70 && D70.now[c][0] > 0 ? D70.now[c][0] : null);
  const at70 = (c, t, d0, buy) => { let v = buy; for (const d of PXd70) { if (d < d0 || d > t) continue; const z = close70(c, d); if (z > 0) v = z; } return v; };
  const days70 = Array.isArray(T70?.days) ? T70.days : [], last70 = days70[days70.length - 1] ?? null;
  const part70 = (z, t, c) => { let g = 0, f = 0; for (const q of z[6]) if (q[1] <= t) { g += q[0] * q[2]; f += q[0]; } const r = Math.max(0, 1 - f); return g + (r > 1e-9 ? r * c : 0); }; // 연습 장부 1등 법(주문 1208-0557) — 판 조각 + 남은 몫
  const val70 = (it, z, t) => (Array.isArray(z[6]) ? part70(z, t, t === last70 && z[0] === 'h' ? (t === LV70 ? liveP70(it.code) ?? z[7] : z[7]) : at70(it.code, t, it.d, it.buy))
    : z[0] !== 'h' && z[1] <= t ? z[2] : t === last70 && z[0] === 'h' ? (t === LV70 ? liveP70(it.code) ?? z[2] : z[2]) : at70(it.code, t, it.d, it.buy));
  const want70 = days70.map(t => { const L = items70.filter(it => it.d <= t); return {d: t, v: V70?.days?.[t] ?? null, n: L.length, c: Math.round(L.reduce((a, it) => a + it.buy * it.q, 0)), real: Math.round(L.reduce((a, it) => a + val70(it, it.x, t) * it.q, 0)), shadow: Math.round(L.reduce((a, it) => a + val70(it, it.y, t) * it.q, 0))}; });
  const okT70 = !!T70 && T70.rule === 'view-v1' && T70.from === '2026-12-07' && days70.every((d, j) => DAY70.test(d) && d >= '2026-12-07' && (j === 0 || d > days70[j - 1])) && (items70.length ? days70[0] === items70.map(it => it.d).sort()[0] : !days70.length)
    && JSON.stringify(want70.map(w => [w.d, w.v, w.n, w.c, w.real, w.shadow])) === JSON.stringify(days70.map((d, j) => [d, T70.view?.[j] ?? null, T70.n?.[j], T70.c?.[j], T70.real?.[j], T70.shadow?.[j]]));
  check(okV70 && okU70 && okT70 && !bad70.length, W + '가) 자료 — 단추(view-v1 · 12월 7일부터) · 더 사기 묶음(오를 날 · 10주 → 다른 날 더 높은 값 5주 · 판 셈 t · v · h · 늦게 팔지 않음 · ' + POS70.length + '묶음) · 날마다 두 장부(' + days70.length + '날 · 산 돈 · 진짜 · 연습 · 단추 = 따로 셈)',
    JSON.stringify({okV70, okU70, okT70, bad: bad70.slice(0, 4), nbad: bad70.length, got: days70.slice(-2).map(d => [d, T70.real?.[days70.indexOf(d)], T70.shadow?.[days70.indexOf(d)]]), want: want70.slice(-2)}).slice(0, 900));
  // 나) 두 장부 쪽
  const VN70 = {up: '오를 것 같다', flat: '옆으로 갈 것 같다', down: '내릴 것 같다'}, WK70 = d => '일월화수목금토'[new Date(d + 'T00:00:00Z').getUTCDay()], st70 = d => (Math.round(d) > 0 ? 'up' : Math.round(d) < 0 ? 'dn' : 'eq');
  const gap70 = g => (Math.round(g) === 0 ? '두 장부가 같아요.' : (g > 0 ? '진짜 장부가 ' : '연습 장부가 ') + wonM(Math.abs(g)) + ' 더 많아요.'), cnt70 = (n, c) => '산 것 ' + n.toLocaleString('ko-KR') + '번 · 산 돈 ' + wonM(c);
  const rowsW70 = [...want70].reverse().map(w => [w.d, w.v ?? '', mdM(w.d) + '(' + WK70(w.d) + ')', w.v ? '단추 · ' + VN70[w.v] : '단추 안 누름', cnt70(w.n, w.c), movedM(w.real - w.c), movedM(w.shadow - w.c), gap70(w.real - w.shadow)]);
  const lineUp70 = (P, peak) => { if (!F70) return Math.floor(peak * 95 / 100); let c = 0, q = 0; for (const o of P.rows) { c += o.r[2] * o.r[4]; q += o.r[4]; } const a = q > 0 ? c / q : 0; return Math.floor(peak > a ? peak * 95 / 100 : a * 88 / 100); }; // 새 파는 법(주문 1207-2144) — 오른 뒤면 가장 높았던 값 5프로 줄 · 아니면 고른 산 값 12프로 줄
  const openW70 = (() => { const m = new Map(); for (const P of POS70) if (P.x[0] === 'h') { const peak = Math.max(U70.pk?.[P.code] > 0 ? U70.pk[P.code] : 0, P.x[2], ...P.rows.map(o => o.r[2])); m.set(P.code, {q: P.rows.reduce((a, o) => a + o.r[4], 0), line: P.x[5] === 'v' ? '「내릴 것 같다」를 눌러 다음 장날 아침 9시에 팔아요.' : '값이 ' + wonM(lineUp70(P, peak)) + '이거나 더 낮아지면 모두 팔아요.'}); } return m; })();
  const look70 = p => p.evaluate(() => { const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), M = document.querySelector('#su main.sj-page[data-page="two"]');
    const secs = M ? [...M.querySelectorAll(':scope > section')].map(s => ['sj-vb', 'sj-if', 'sj-tw', 'sj-ups', 'sj-kid'].find(c => s.classList.contains(c)) ?? '').filter(Boolean) : [];
    const tw = M?.querySelector(':scope > section.sj-tw:not(.sj-if)'), up = M?.querySelector(':scope > section.sj-ups');
    const vis = M ? [...M.querySelectorAll('p, li, b, span, a, button, summary, figcaption')].filter(e => e.getBoundingClientRect().height > 0 && [...e.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim())) : [];
    const taps = M ? [...M.querySelectorAll('button, summary, a.sj-go, a.sj-trha, input')].filter(e => e.getBoundingClientRect().height > 0).map(e => Math.round(e.getBoundingClientRect().height)) : [];
    const col = (e, r, g, b) => { const m = /rgba?\((\d+), (\d+), (\d+)/.exec(getComputedStyle(e).color); return !!m && +m[1] === r && +m[2] === g && +m[3] === b; };
    const reds = vis.filter(e => col(e, 211, 47, 47) && !e.closest('[data-st="up"]')).length, blues = vis.filter(e => col(e, 21, 101, 192) && !e.closest('[data-st="dn"]')).length;
    return {has: !!M, secs: secs.join(' '), on: t(document.querySelector('#su nav.sj-rec a[aria-current="page"]')),
      twn: tw?.dataset.n ?? null, top: [t(tw?.querySelector(':scope > .sj-twd')), t(tw?.querySelector(':scope > .sj-twct')), ...[...(tw?.querySelectorAll(':scope > ul.sj-twcl > li') ?? [])].map(li => li.dataset.m + ':' + t(li.querySelector('.sj-twcv b'))), t(tw?.querySelector(':scope > .sj-twg'))],
      rows: [...(tw?.querySelectorAll('ol.sj-twl > li.sj-twr') ?? [])].map(li => [li.dataset.d, li.dataset.v, t(li.querySelector('.sj-twrh b')), t(li.querySelector('.sj-twrv')), t(li.querySelector('.sj-twrc')), t(li.querySelector('.sj-twrx[data-m="real"] b')), t(li.querySelector('.sj-twrx[data-m="shadow"] b')), t(li.querySelector('.sj-twrg'))]),
      upn: up?.dataset.n ?? null, upo: up?.dataset.open ?? null, cards: [...(up?.querySelectorAll(':scope > ol.sj-upl0 > li.sj-upc') ?? [])].map(li => [li.dataset.code, li.dataset.q, t(li.querySelector('.sj-upline'))]),
      fs: vis.length ? Math.min(...vis.map(e => parseFloat(getComputedStyle(e).fontSize))) : 0, taps, reds, blues, text: M?.innerText ?? '', over: document.documentElement.scrollWidth - innerWidth}; });
  for (const width of [390, 320]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx); const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    await open(p, '#/l/w'); await p.waitForSelector('#su main.sj-page[data-page="two"] section.sj-tw', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(600);
    const g = await look70(p), w0 = want70[want70.length - 1] ?? null;
    const topW = w0 ? [mdM(w0.d) + '(' + WK70(w0.d) + ')까지 셌어요', cnt70(w0.n, w0.c), 'real:' + movedM(w0.real - w0.c), 'shadow:' + movedM(w0.shadow - w0.c), gap70(w0.real - w0.shadow)] : ['', '', 'real:', 'shadow:', '12월 7일부터 날마다 한 줄씩 적어요. 아직 적은 날이 없어요.'];
    const cardsW = [...openW70.entries()];
    const cardsOk = g.cards.length === cardsW.length && g.cards.every(([c, q, l]) => openW70.get(c)?.q === +q && openW70.get(c)?.line === l);
    check(g.has && g.secs === 'sj-vb sj-tw sj-if sj-ups sj-kid' && g.on === '두 장부' && g.twn === String(want70.length) && JSON.stringify(g.top) === JSON.stringify(topW) && JSON.stringify(g.rows) === JSON.stringify(rowsW70)
      && g.upn === String(U70?.rows?.length ?? 0) && g.upo === String(cardsW.length) && cardsOk && g.fs >= 16.95 && g.taps.every(x => x >= 47.5) && g.reds === 0 && g.blues === 0 && g.over <= 0 && !/%|매수|매도|추천/.test(g.text) && !errs.length,
      W + width + ' 나) 두 장부 쪽 — 칸 차례(오늘 단추 · 날마다 두 장부 · 만약 눌렀다면(주문 1206-1423) · 더 사기 묶음 · 어린이 말) · 갈래 켜짐 · 맨 위 · 날마다 ' + want70.length + '줄 · 들고 있는 묶음 ' + cardsW.length + '(팔 값 = 가장 높았던 값의 95원) = 따로 셈 · 17 · 48 · 빨강 · 파랑은 늘고 준 돈에만 · 넘침 0 · 오류 0',
      JSON.stringify({secs: g.secs, on: g.on, top: g.top, topW, rows: g.rows.slice(0, 2), rowsW: rowsW70.slice(0, 2), up: [g.upn, g.upo, g.cards.slice(0, 2)], fs: g.fs, taps: g.taps.filter(x => x < 47.5), reds: g.reds, blues: g.blues, over: g.over, errs: errs.slice(0, 2)}).slice(0, 1200));
    await ctx.close();
  }
  // 다) 오늘 단추 — 넣는 칸 = 숫자 비번 네 자리(주문 1206-0359 · 사장님 2026-12-06(서울) 03:59 「열쇠 너무 어려워 그냥 비번으로 해 [네 자리 비번]로」 · 04:04 「응」) · 옛 사장님 열쇠가 든 휴대폰도 그대로
  //   시험 서버 비번 = 2468(진짜 아님 · invite_dev.mjs --owner-key 로 띄우면 늘) · 진짜 사이트는 서버 지문(lib/atlas11/su-view.mjs)에 맞는 네 자리를 찾아 /me 만 물음(쓰지 않음 · 찾은 수는 어디에도 · 결과 글에도 남기지 않음)
  const clock70 = async at => { try { const r = await fetch(base + '/__dev/su-view-clock?at=' + encodeURIComponent(at)); return r.ok && /json/.test(r.headers.get('content-type') ?? '') ? (await r.json()) : null; } catch { return null; } };
  const dev70 = !!(await clock70('2026-12-07T05:30:00Z'));
  const PIN70 = process.env.ATLAS_DEV_VIEW_PIN || (/^http:\/\/(127\.0\.0\.1|localhost)(:|\/|$)/.test(base) ? '2468' : null), HAVE70 = '이 휴대폰은 비번을 넣어 두었어요.';
  const vbLook = p => p.evaluate(() => { const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), s = document.querySelector('#su section.sj-vb'), vis = e => !!e && e.getBoundingClientRect().height > 0, i = s?.querySelector('input.sj-vbk');
    return {state: s?.dataset.state ?? null, owner: s?.dataset.owner ?? null, v: s?.dataset.v ?? null, say: vis(s?.querySelector('.sj-vbs')) ? t(s.querySelector('.sj-vbs')) : '', now: vis(s?.querySelector('.sj-vbn')) ? t(s.querySelector('.sj-vbn')) : '', msg: vis(s?.querySelector('.sj-vbm')) ? t(s.querySelector('.sj-vbm')) : '',
      btns: [...(s?.querySelectorAll('button.sj-vbb') ?? [])].filter(vis).map(b => [b.dataset.v, b.getAttribute('aria-pressed'), Math.round(b.getBoundingClientRect().height), t(b.querySelector('b'))]), key: vis(s?.querySelector('details.sj-vbkd')), keyH: Math.round(s?.querySelector('details.sj-vbkd > summary')?.getBoundingClientRect().height ?? 0), kmsg: vis(s?.querySelector('.sj-vbkm')) ? t(s.querySelector('.sj-vbkm')) : '',
      ks: t(s?.querySelector('details.sj-vbkd > summary')), kin: i ? [i.type, i.getAttribute('inputmode'), i.getAttribute('maxlength'), i.value.length] : null}; }); // 칸 글자는 길이만(비번 글 0)
  const KIN70 = s => s.ks === '비번 넣기' && JSON.stringify(s.kin?.slice(0, 3)) === JSON.stringify(['password', 'numeric', '4']); // 「비번 넣기」 · 가린 글 · 숫자 자판 · 네 자리
  const B3 = s => JSON.stringify(s.btns.map(b => [b[0], b[3]])) === JSON.stringify([['up', '오를 것 같다'], ['flat', '옆으로 갈 것 같다'], ['down', '내릴 것 같다']]) && s.btns.every(b => b[2] >= 47.5);
  const ctxOf = async ({key = null, pin = null} = {}) => { const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'}); await QUIET(ctx);
    if (key || pin) await ctx.addInitScript(([k, q]) => { try { if (k) localStorage.setItem('atlas11:invite:owner', k); if (q) localStorage.setItem('atlas11:su:pin', q); } catch { /* 저장소 없음 */ } }, [key, pin]); return ctx; };
  const goVb = async p => { await open(p, '#/l/w'); await p.waitForFunction(() => document.querySelector('#su section.sj-vb')?.dataset.state !== 'load', null, {timeout: 15000}).catch(() => {}); await p.waitForTimeout(300); };
  if (dev70 && PIN70 && KEY70) {
    const errs = [], seen = {}, api0 = await J('/api/su-view').catch(() => null), ch0 = ['up', 'flat', 'down'].includes(api0?.days?.['2026-12-07']?.v) ? api0.days['2026-12-07'].v : null, tgt = ch0 === 'down' ? 'flat' : 'down'; // 시험 서버 저장소에 그날 것이 있어도 맞게(누를 단추 = 지금과 다른 것)
    const perr = p => p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); }), openK = p => p.evaluate(() => { const d = document.querySelector('#su details.sj-vbkd'); if (d) d.open = true; });
    { const ctx = await ctxOf(), p = await ctx.newPage(); perr(p);
      await goVb(p); seen.nokey = await vbLook(p); await openK(p);
      await p.fill('#su input.sj-vbk', '1357').catch(() => {}); await p.click('#su button.sj-vbkb').catch(() => {}); await p.waitForTimeout(500); seen.bad = await vbLook(p); // 틀린 비번 → 칸 비움
      await p.fill('#su input.sj-vbk', '12').catch(() => {}); await p.click('#su button.sj-vbkb').catch(() => {}); await p.waitForTimeout(300); seen.short = await vbLook(p); // 모자람 → 서버에 묻지 않음
      await p.fill('#su input.sj-vbk', '').catch(() => {}); await p.type('#su input.sj-vbk', '9a8b765').catch(() => {}); seen.typed = await p.inputValue('#su input.sj-vbk').catch(() => null); // 글자는 빠지고 네 자리까지
      await p.fill('#su input.sj-vbk', '').catch(() => {}); await p.type('#su input.sj-vbk', PIN70).catch(() => {}); await p.press('#su input.sj-vbk', 'Enter').catch(() => {}); await p.waitForTimeout(600); seen.good = await vbLook(p); // 자판의 완료(받아치기)로 넣음
      seen.stored = await p.evaluate(q => { try { return localStorage.getItem('atlas11:su:pin') === q && !localStorage.getItem('atlas11:invite:owner'); } catch { return false; } }, PIN70);
      await ctx.close(); }
    { const ctx = await ctxOf(), p = await ctx.newPage(); perr(p); // 단추가 닫힌 때(1시)도 비번 넣는 칸 · 미리 넣어 둠(주문 1206-0004 · 1206-0359)
      await clock70('2026-12-07T04:00:00Z'); await goVb(p); seen.pre = await vbLook(p); await openK(p);
      await p.fill('#su input.sj-vbk', PIN70).catch(() => {}); await p.click('#su button.sj-vbkb').catch(() => {}); await p.waitForTimeout(600); seen.preKey = await vbLook(p);
      await goVb(p); seen.preBack = await vbLook(p);
      await clock70('2026-12-07T05:30:00Z'); await ctx.close(); }
    { const ctx = await ctxOf({pin: '1357'}), p = await ctx.newPage(); perr(p); // 남은 비번이 더는 맞지 않음(비번이 바뀜) → 칸이 다시 · 남은 비번을 지움
      await goVb(p); seen.stale = await vbLook(p); seen.staleGone = await p.evaluate(() => { try { return localStorage.getItem('atlas11:su:pin') === null; } catch { return false; } });
      await ctx.close(); }
    { const ctx = await ctxOf({key: KEY70}), p = await ctx.newPage(); perr(p); // 옛 사장님 열쇠가 든 휴대폰도 그대로
      await goVb(p); seen.oldKey = await vbLook(p); await ctx.close(); }
    { const ctx = await ctxOf({pin: PIN70}), p = await ctx.newPage(); perr(p);
      await goVb(p); seen.owner = await vbLook(p);
      await p.click('#su button.sj-vbb[data-v="' + tgt + '"]').catch(() => {}); await p.waitForTimeout(700); seen.press = await vbLook(p);
      seen.api = await J('/api/su-view').catch(() => null);
      await clock70('2026-12-07T06:40:00Z'); await goVb(p); seen.done = await vbLook(p);
      seen.late = await p.evaluate(async q => (await fetch('/api/su-view', {method: 'POST', headers: {'content-type': 'application/json', 'x-atlas-pin': q}, body: JSON.stringify({v: 'up'})})).status, PIN70);
      await clock70('2026-12-05T05:30:00Z'); await goVb(p); seen.off = await vbLook(p);
      await clock70('2026-12-07T04:00:00Z'); await goVb(p); seen.wait = await vbLook(p);
      await ctx.close(); }
    await clock70('');
    const now0 = ch0 ? '지금은 「' + VN70[ch0] + '」예요.' : '아직 누르지 않았어요. 안 누르면 지금처럼 해요.', apiT = JSON.stringify(seen.api ?? {});
    const ok = seen.nokey.state === 'open' && seen.nokey.owner === '0' && !seen.nokey.btns.length && seen.nokey.key && seen.nokey.keyH >= 47.5 && KIN70(seen.nokey) && seen.nokey.say === '사장님 휴대폰에서만 눌러요.' && seen.nokey.now === now0
      && seen.bad.owner === '0' && seen.bad.kmsg === '비번이 달라요. 다시 넣어 주세요.' && seen.bad.kin?.[3] === 0 && !seen.bad.btns.length
      && seen.short.owner === '0' && seen.short.kmsg === '숫자 네 자리를 넣어 주세요.' && !seen.short.btns.length && seen.typed === '9876'
      && seen.good.owner === '1' && B3(seen.good) && seen.good.msg === '비번이 맞아요. 이제 이 휴대폰에서 눌러요.' && !seen.good.key && seen.stored
      && seen.stale.owner === '0' && seen.stale.key && !seen.stale.btns.length && seen.staleGone
      && seen.oldKey.owner === '1' && B3(seen.oldKey) && !seen.oldKey.key
      && seen.owner.owner === '1' && B3(seen.owner) && seen.owner.say === '3시 20분까지 눌러요. 마지막에 누른 것으로 해요.' && seen.owner.btns.every(b => b[1] === String(b[0] === ch0)) && !seen.owner.key
      && seen.press.v === tgt && seen.press.btns.find(b => b[0] === tgt)?.[1] === 'true' && seen.press.btns.filter(b => b[1] === 'true').length === 1 && seen.press.msg === '「' + VN70[tgt] + '」로 적었어요. 3시 20분까지 바꿀 수 있어요.' && seen.press.now === '지금은 「' + VN70[tgt] + '」예요.'
      && seen.api?.days?.['2026-12-07']?.v === tgt && !apiT.includes(KEY70) && !new RegExp('(^|\\D)' + PIN70 + '(\\D|$)').test(apiT) && !/pin/i.test(apiT)
      && seen.done.state === 'done' && seen.done.say === '오늘은 「' + VN70[tgt] + '」를 눌렀어요.' && !seen.done.btns.length && !seen.done.key && seen.done.owner === '1' && seen.done.now === HAVE70 && seen.late === 409
      && seen.off.state === 'off' && seen.off.say === '장이 쉬는 날이에요. 다음 장날 오후 2시에 열려요.' && !seen.off.btns.length && !seen.off.key && seen.off.owner === '1' && seen.off.now === HAVE70
      && seen.wait.state === 'wait' && seen.wait.say === '오늘 단추는 오후 2시에 열려요. 3시 20분까지 눌러요.' && !seen.wait.btns.length && !seen.wait.key && seen.wait.now === HAVE70
      && seen.pre.state === 'wait' && seen.pre.owner === '0' && seen.pre.key && seen.pre.keyH >= 47.5 && KIN70(seen.pre) && !seen.pre.btns.length && seen.pre.now === ''
      && seen.preKey.owner === '1' && seen.preKey.msg === '비번이 맞아요. 단추가 열리면 이 휴대폰에서 눌러요.' && seen.preKey.now === HAVE70 && !seen.preKey.btns.length && !seen.preKey.key
      && seen.preBack.owner === '1' && seen.preBack.now === HAVE70 && !seen.preBack.key && !seen.preBack.btns.length && !errs.length;
    check(ok, W + '다) 오늘 단추(시험 서버 때) — 비번 없는 휴대폰 단추 0 · 「비번 넣기」 칸 48(가린 글 · 숫자 자판 · 네 자리 · 틀린 비번 → 「비번이 달라요」 · 칸 비움 · 모자라면 「숫자 네 자리」 · 글자는 빠짐 · 맞는 비번(완료 키) → 단추 셋 · 이 휴대폰에 남음)'
      + ' · 남은 비번이 틀리면 칸이 다시(지움) · 옛 사장님 열쇠 휴대폰도 그대로 · 비번 휴대폰 단추 셋 48 · 누르면 적힘(「' + VN70[tgt] + '」 · 눌림 하나 · 읽기 답 · 비번 · 열쇠 글 0) · 3시 40분 끝남 · 닫힌 때 409 · 토요일 쉬는 날 · 1시 아직'
      + ' · 닫힌 때도 비번 넣는 칸(미리 넣으면 「' + HAVE70 + '」 · 주문 1206-0004 · 1206-0359)', JSON.stringify(seen).slice(0, 1500) + ' ' + errs.slice(0, 2).join(' | '));
  } else { // 진짜 사이트 — 읽기만(쓰지 않음 · 단추를 누르지 않음)
    const {createHash: sha70} = await import('node:crypto'), {VIEW_PIN_SALT, VIEW_PIN_SHA256} = await import('../../../lib/atlas11/su-view.mjs');
    const pinL = (() => { for (let n = 0; n < 1e4; n++) { const t = String(n).padStart(4, '0'); if (sha70('sha256').update(VIEW_PIN_SALT + t).digest('hex') === VIEW_PIN_SHA256) return t; } return null; })(); // 서버 지문에 맞는 네 자리(어디에도 · 결과 글에도 남기지 않음)
    const me = async q => { try { return (await fetch(base + '/api/su-view/me', {cache: 'no-store', headers: q ? {'x-atlas-pin': q} : {}})).status; } catch { return 0; } };
    const meS = [pinL ? await me(pinL) : 0, await me(pinL ? String((+pinL + 5000) % 10000).padStart(4, '0') : '0000'), await me(null)]; // 맞는 비번 · 틀린 비번 · 없음
    const errs = [], ctx = await ctxOf(), p = await ctx.newPage(); p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    await goVb(p); const s = await vbLook(p), api = await J('/api/su-view').catch(() => null); await ctx.close();
    let sp = null; if (pinL) { const c2 = await ctxOf({pin: pinL}), p2 = await c2.newPage(); p2.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); }); await goVb(p2); sp = await vbLook(p2); await c2.close(); } // 비번이 든 휴대폰(읽기만)
    const wd = api && DAY70.test(api.today ?? '') ? new Date(api.today + 'T00:00:00Z').getUTCDay() : -1, wantSt = !api || api.schema !== 'su-view-1' ? 'fail' : wd === 0 || wd === 6 ? 'off' : api.open ? 'open' : api.hm < (api.window?.open ?? '14:00') ? 'wait' : 'done';
    const okP = !!sp && sp.state === wantSt && sp.owner === '1' && !sp.key && (sp.state === 'open' ? B3(sp) : !sp.btns.length && sp.now === HAVE70);
    check(s.state === wantSt && s.owner === '0' && !s.btns.length && s.key && s.keyH >= 47.5 && KIN70(s) && meS[0] === 200 && meS[1] === 403 && meS[2] === 403 && okP && !errs.length,
      W + '다) 오늘 단추(진짜 사이트 · 읽기만) — 모습 = 서버 답(' + wantSt + ') · 비번 없는 휴대폰 단추 0 · 「비번 넣기」 칸은 늘 48(숫자 자판 · 네 자리) · 서버 지문에 맞는 비번 /me 200 · 틀린 비번 403 · 없음 403 · 비번이 든 휴대폰은 「' + HAVE70 + '」(열린 때는 단추 셋) · 주문 1206-0359 · 쓰지 않음',
      JSON.stringify({s, sp, me: meS, api: api && {today: api.today, hm: api.hm, open: api.open}, errs}).slice(0, 900));
  }
  // 라) 한눈에 맨 위 어린이 말
  { const B5 = D70?.buy5 ?? {}, now5 = B5?.next && Number.isInteger(B5.next.need) ? B5.next : B5, NW70 = ['영', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열'], hm70 = hm => { const h = +String(hm).slice(0, 2), m = +String(hm).slice(3, 5); return (h < 12 ? '오전 ' : '오후 ') + (h % 12 || 12) + '시' + (m ? ' ' + m + '분' : ''); };
    const kidW = [['pick', '꾀가 골라요', ['장날 ' + hm70(/^\d{2}:\d{2}$/.test(B5?.pick?.hm ?? '') ? B5.pick.hm : '14:00') + '에 꾀가 회사를 골라요.', '꾀 ' + (NW70[now5?.need] ?? '셋') + ' 이상이 함께 고른 회사를 사요.']], ['buy', '사요', ['오후 3시 바로 전 값으로 사요.', '꾀마다 ' + q70 + '주씩 사요.']],
      ['btn', '단추를 눌러요', ['오후 2시부터 3시 20분까지 눌러요.', '사장님 휴대폰에서만 눌러요.']], ['sell', '팔아요', ['장날 한 시간마다 값을 봐요.', '산 값보다 12프로 내려가면 바로 팔아요.', '오른 뒤 가장 높았던 값보다 5프로 내려가면 바로 팔아요.', '꾀마다 정한 날 아침 9시에 팔아요.', '「내릴 것 같다」를 누르면 다음 날 아침 9시에 팔아요.', '더 사기로 산 것은 정한 날 없이 팔아요.']], // 새 파는 법(주문 1207-2144)
      ['two', '두 장부를 견줘요', ['진짜 장부와 연습 장부를 날마다 견줘요.', '연습 장부는 1등 법으로 팔아요. 내리면 조금씩 팔고, 오르면 40장날까지 들고 가요.', '모두 진짜 돈이 아니에요.']]];
    for (const width of [390, 320]) {
      const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
      await QUIET(ctx); const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
      await open(p, '#/l/a'); await p.waitForSelector('#su section.sj-kid', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(300);
      const k = await p.evaluate(() => { const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), M = document.querySelector('#su main.sj-page[data-page="glance"]'), s = M?.querySelector(':scope > section.sj-kid');
        const first = M ? [...M.children].find(e => !e.matches('section.sj-halt, section.sj-when')) === s : false, /* 사고팔기 멈춤 띠(주문 1209-1418)는 뺌 */ a = s?.querySelector(':scope > a.sj-go');
        const vis = s ? [...s.querySelectorAll('p, b, span, a, figcaption')].filter(e => e.getBoundingClientRect().height > 0 && [...e.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim())) : [];
        return {first, mode: s?.dataset.mode ?? null, h2: t(s?.querySelector('h2')), steps: [...(s?.querySelectorAll('ol.sj-kids > li.sj-kidst') ?? [])].map(li => [li.dataset.ic, t(li.querySelector('.sj-kidt b')), [...li.querySelectorAll(':scope > .sj-kidb > p.sj-kidp')].map(t), !!li.querySelector(':scope > svg.sj-kidic path, :scope > svg.sj-kidic circle, :scope > svg.sj-kidic rect')]),
          btns: [...(s?.querySelectorAll('li.sj-kidbi') ?? [])].map(li => [li.dataset.v, t(li.querySelector('.sj-kidbt b'))]), pic: !!s?.querySelector('figure.sj-kidfig svg polyline') && !!s?.querySelector('figure.sj-kidfig svg circle') && !!s?.querySelector('figure.sj-kidfig svg rect'),
          go: a ? [a.getAttribute('href'), Math.round(a.getBoundingClientRect().height)] : null, fs: vis.length ? Math.min(...vis.map(e => parseFloat(getComputedStyle(e).fontSize))) : 0, over: document.documentElement.scrollWidth - innerWidth}; });
      check(k.first && k.mode === 'glance' && k.h2 === '어린이도 아는 사고파는 법' && JSON.stringify(k.steps.map(x => [x[0], x[1], x[2]])) === JSON.stringify(kidW) && k.steps.every(x => x[3])
        && JSON.stringify(k.btns) === JSON.stringify([['up', '오를 것 같다'], ['flat', '옆으로 갈 것 같다'], ['down', '내릴 것 같다']]) && k.pic && k.go?.[0] === '#/l/w' && k.go[1] >= 47.5 && k.fs >= 16.95 && k.over <= 0 && !errs.length,
        W + width + ' 라) 한눈에 맨 위 어린이 말 사고파는 법 — 걸음 다섯(그림 · 글 = 정산 자료 사는 법으로 따로 만든 글) · 단추 셋 · 높은 값 그림 · 두 장부 고리 48 · 17 · 넘침 0',
        JSON.stringify({k, kidW: kidW.map(x => x[2][0])}).slice(0, 1000));
      await ctx.close();
    }
  }
}
{ // 71 만약 눌렀다면(주문 1206-1423 · 사장님 2026-12-06(서울) 14:23 「… 11월 13일부터 그 따라고 치고 그냥 계속 그 내가 올랐다는 거 눌렀다 라고 치고 그렇게 1번 정도를 2개 정도를 만들어 봐」 · 14:28 「응」 · 14:30 「응」)
  //   가) 자료 su21-settle.json ifup — 꼴(ifup-v1 · 11월 13일 ~ 12월 4일 · 셋 · 10주 · 5주 · 5원 · 꾀마다 10주) · 고를 곳 = 이 검사가 따로 셈(11월 29일까지 = 진짜 장부 꾀 산 셈 buys 로 그날 꾀 수 · 11월 30일부터 = 오후 1시 꾀 noon · 꾀 셋 이상 · 값이 있는 곳)
  //       · 산 값 = 그날 진짜 장부가 산 때 값(12월 3일까지 종가 · 12월 4일 3시 바로 전 · 없으면 종가) · 더 사기 줄 · 판 셈 · 날마다 두 장부(n · c · v) = 이 검사가 cand · px · op · p3 로 따로 다시 셈
  //   나) 두 장부 쪽 #/l/w(390 · 320) — 머리 · 첫 글 둘 · 맨 위 두 장부(이름 · 사는 법 · 산 것 · 산 돈 · 늘고 준 돈 · 빨강 위 · 파랑 아래) · 100원마다 견줌 · 날마다 줄(새 날 먼저 · 눌렀다고 침 | 꾀 기록이 없어 안 샀어요) = 따로 셈 · 위 일곱만 펼침 · 17 · 넘침 0
  const W = '71 ', D71 = await J('/su/data/su21-settle.json').catch(() => null), F71 = D71?.ifup, DAY71 = /^\d{4}-\d{2}-\d{2}$/, KR71 = /^g(0[1-9]|[12]\d|3[0-6])$/, K71 = Array.isArray(D71?.kinds) ? D71.kinds : [];
  const okF = !!F71 && F71.rule === 'ifup-v1' && F71.from === '2026-11-13' && F71.to === '2026-12-04' && F71.need === 3 && F71.first === 10 && F71.add === 5 && F71.drop === 5 && F71.q === 10 && Array.isArray(F71.tdays) && Array.isArray(F71.days);
  const TD71 = okF ? F71.tdays : [], at71 = new Map(TD71.map((d, i) => [d, i])), bad71 = [];
  const pxA = (c, t) => { const j = at71.get(t), a = F71?.px?.[c]; return j == null || !Array.isArray(a) || !(a[j] > 0) ? null : a[j]; };
  const opA = (c, t) => (F71?.op?.[c]?.[t] > 0 ? F71.op[c][t] : null), p3A = (c, t) => (F71?.p3?.[c]?.[t] > 0 ? F71.p3[c][t] : null);
  // 고를 곳 따로 — 진짜 장부 꾀 산 셈으로 그날 꾀 수(11월 29일까지 = 장이 끝난 뒤 꾀가 고른 것을 모두 삼 · 12월 1일부터 = 오후 1시 꾀 셋 이상을 삼 — 둘 다 값이 있는 곳만)
  //   · 11월 30일만 진짜 장부가 꾀 다섯 이상을 샀으므로 오후 1시 꾀(noon)에서 셋 이상을 셈(값이 있는 곳만 견줌)
  const candW = {};
  for (const t of TD71) {
    const n = new Map(), add = (c, i) => { const e = n.get(c) ?? (n.set(c, new Set()), n.get(c)); e.add(i); };
    if (t !== '2026-11-30') { for (const b of D71?.buys ?? []) if (Array.isArray(b) && b[0] === t && KR71.test(K71[b[1]] ?? '')) add(b[2], b[1]); }
    else { const g = D71?.noon?.[t]?.g ?? {}; for (const k of Object.keys(g)) if (KR71.test(k)) for (const c of new Set(Array.isArray(g[k]) ? g[k] : [])) if (pxA(c, t) || p3A(c, t)) add(c, K71.indexOf(k)); }
    const L = [...n].filter(([, s]) => s.size >= 3).map(([c]) => c).sort();
    if (L.length) candW[t] = L;
  }
  const candG = Object.fromEntries(Object.entries(F71?.cand ?? {}).map(([t, L]) => [t, (Array.isArray(L) ? L : []).map(c => c?.[0]).sort()]));
  for (const [t, L] of Object.entries(F71?.cand ?? {})) for (const c of Array.isArray(L) ? L : []) {
    const [code, v, hm, kis] = Array.isArray(c) ? c : [];
    const want = t >= '2026-12-04' && p3A(code, t) ? [p3A(code, t), '14:59'] : [pxA(code, t), '15:30'];
    if (!DAY71.test(t) || t < '2026-11-13' || t > '2026-12-04' || !/^[0-9A-Z]{6}$/.test(code ?? '') || v !== want[0] || hm !== want[1] || !Array.isArray(kis) || new Set(kis).size !== kis.length || kis.length < 3 || !kis.every(i => KR71.test(K71[i] ?? ''))) bad71.push(['cand', t, code, v, hm]);
  }
  for (const t of new Set([...Object.keys(candW), ...Object.keys(candG)])) { const a = candW[t] ?? [], b = candG[t] ?? []; if (JSON.stringify(a) !== JSON.stringify(b)) bad71.push(['pick', t, a.length, b.length]); }
  // 더 사기 따로 — 회사마다 묶음 하나 · 하루 차례 9시 → 3시 바로 전(모든 묶음) → 2시 59분 사기 → 종가(모든 묶음) → 종가 사기 · 가장 높았던 값의 95원이거나 더 낮으면 모두 팖
  const rowsW = [], sW = [], pos = new Map();
  const sell71 = (P, t, v, hm) => { for (const j of P.rows) sW[j] = ['t', t, v, at71.get(t) - at71.get(rowsW[j][0]), hm]; pos.delete(P.code); };
  const look71 = (P, t, v, hm) => { if (!(v > 0)) return false; P.lastD = t; P.lastV = v; P.lastHm = hm; if (v * 100 <= P.peak * 95) { sell71(P, t, v, hm); return true; } if (v > P.peak) P.peak = v; return false; };
  const buy71 = (t, c, sold) => { const [code, v, hm] = c, P = pos.get(code);
    if (P) { if (P.first < t && v > P.last) { const j = rowsW.push([t, code, v, hm, 5]) - 1; P.rows.push(j); P.last = v; if (v > P.peak) P.peak = v; P.lastD = t; P.lastV = v; P.lastHm = hm; } return; }
    if (sold.has(code)) return;
    const j = rowsW.push([t, code, v, hm, 10]) - 1; pos.set(code, {code, rows: [j], peak: v, last: v, first: t, lastD: t, lastV: v, lastHm: hm}); };
  for (const t of TD71) {
    for (const P of [...pos.values()]) look71(P, t, opA(P.code, t), '09:00');
    const s59 = new Set(), sC = new Set(), C = Array.isArray(F71?.cand?.[t]) ? F71.cand[t] : [];
    for (const P of [...pos.values()]) if (look71(P, t, p3A(P.code, t), '14:59')) s59.add(P.code);
    for (const c of C) if (c[2] === '14:59') buy71(t, c, s59);
    for (const P of [...pos.values()]) if (look71(P, t, pxA(P.code, t), '15:30')) sC.add(P.code);
    for (const c of C) if (c[2] === '15:30') buy71(t, c, sC);
  }
  for (const P of pos.values()) for (const j of P.rows) sW[j] = ['h', P.lastD, P.lastV, at71.get(P.lastD) - at71.get(rowsW[j][0]), P.lastHm];
  const okUp = JSON.stringify(rowsW) === JSON.stringify((F71?.up?.rows ?? []).map(r => r.slice(0, 5))) && JSON.stringify(sW) === JSON.stringify(F71?.up?.s ?? []);
  // 보통 사기 따로 — 고른 꾀마다 10주 · 산 셈마다 같은 팔기(9시 → 3시 바로 전 → 종가 · 3시 바로 전에 산 날은 그날 종가도)
  const trail71 = (code, d, buy, at0) => { let peak = buy, lD = d, lV = buy; const lk = (t, v) => { if (!(v > 0)) return null; lD = t; lV = v; if (v * 100 <= peak * 95) return ['t', t, v]; if (v > peak) peak = v; return null; };
    if (at0) { const r = lk(d, pxA(code, d)); if (r) return r; }
    for (let i = at71.get(d) + 1; i < TD71.length; i++) { const t = TD71[i], r = lk(t, opA(code, t)) ?? lk(t, p3A(code, t)) ?? lk(t, pxA(code, t)); if (r) return r; }
    return ['h', lD, lV]; };
  const I1 = rowsW.map((r, j) => ({d: r[0], code: r[1], buy: r[2], q: r[4], z: sW[j]})), I2 = [];
  for (const t of TD71) for (const c of Array.isArray(F71?.cand?.[t]) ? F71.cand[t] : []) for (const _ of c[3] ?? []) I2.push({d: t, code: c[0], buy: c[1], q: 10, z: trail71(c[0], t, c[1], c[2] === '14:59')});
  const lastC = (c, d, t) => { let v = null; for (const x of TD71) if (x >= d && x <= t && pxA(c, x)) v = pxA(c, x); return v; };
  const val71 = (it, t) => (it.z[0] !== 'h' && it.z[1] <= t ? it.z[2] : lastC(it.code, it.d, t) ?? it.buy);
  const want71 = [];
  for (const t of TD71) { const a = I1.filter(it => it.d <= t), b = I2.filter(it => it.d <= t); if (!a.length && !b.length) continue;
    const S = (L, f) => Math.round(L.reduce((s, it) => s + f(it), 0));
    want71.push({d: t, buy: Array.isArray(F71?.cand?.[t]) && F71.cand[t].length > 0, n1: a.length, c1: S(a, it => it.buy * it.q), v1: S(a, it => val71(it, t) * it.q), n2: b.length, c2: S(b, it => it.buy * it.q), v2: S(b, it => val71(it, t) * it.q)}); }
  const got71 = okF ? F71.days.map((d, i) => ({d, buy: Array.isArray(F71.cand?.[d]) && F71.cand[d].length > 0, n1: F71.n1[i], c1: F71.c1[i], v1: F71.v1[i], n2: F71.n2[i], c2: F71.c2[i], v2: F71.v2[i]})) : [];
  const okDays = want71.length > 0 && JSON.stringify(got71) === JSON.stringify(want71);
  check(okF && TD71.length === 16 && TD71[0] === '2026-11-13' && TD71[15] === '2026-12-04' && Object.keys(candG).length >= 10 && !bad71.length && okUp && okDays,
    W + '가) 만약 눌렀다면 자료 — 11월 13일 ~ 12월 4일 장날 ' + TD71.length + '날 · 고를 곳 ' + Object.keys(candG).length + '날(꾀 셋 이상 · 따로 셈) · 산 값 = 그날 진짜 장부가 산 때 값 · 더 사기 ' + rowsW.length + '줄 · 판 셈 · 날마다 두 장부 = 따로 다시 셈',
    JSON.stringify({okF, nT: TD71.length, bad: bad71.slice(0, 4), nbad: bad71.length, okUp, up: [rowsW.length, F71?.up?.rows?.length], okDays, got: got71.slice(-1), want: want71.slice(-1)}).slice(0, 900));
  // 나) 두 장부 쪽 — 이 검사가 따로 만든 글
  const WK71 = d => '일월화수목금토'[new Date(d + 'T00:00:00Z').getUTCDay()], st71 = d => (Math.round(d) > 0 ? 'up' : Math.round(d) < 0 ? 'dn' : 'eq'), cnt71 = (n, c) => '산 것 ' + n.toLocaleString('ko-KR') + '번 · 산 돈 ' + wonM(c);
  const gap71 = w => { const g = (w.v1 - w.c1) / w.c1 * 100 - (w.v2 - w.c2) / w.c2 * 100, p = Math.round(Math.abs(g) * 10) / 10; return !(p > 0) ? '100원마다 두 장부가 같아요.' : '100원마다 ' + (g > 0 ? '더 사기' : '보통 사기') + '가 ' + p.toFixed(1).replace(/\.0$/, '') + '원 더 나아요.'; };
  const rowsW71 = [...want71].reverse().map(w => [w.d, w.buy ? '1' : '0', mdM(w.d) + '(' + WK71(w.d) + ')', w.buy ? '「오를 것 같다」 눌렀다고 침' : '꾀 기록이 없어 안 샀어요', '더 사기 · ' + cnt71(w.n1, w.c1), st71(w.v1 - w.c1), movedM(w.v1 - w.c1), '보통 사기 · ' + cnt71(w.n2, w.c2), st71(w.v2 - w.c2), movedM(w.v2 - w.c2), gap71(w)]);
  const w0 = want71[want71.length - 1] ?? null;
  const topW71 = w0 ? ['만약 눌렀다면', '11월 13일부터 12월 4일까지 장날마다 「오를 것 같다」를 눌렀다고 친 셈이에요.', '꾀 셋 이상이 함께 고른 회사를 사요.', mdM(w0.d) + '(' + WK71(w0.d) + ')까지 셌어요', '두 장부는 산 돈이 달라서 100원마다로 견줘요.',
    ['real', st71(w0.v1 - w0.c1), '진짜 장부 · 더 사기', '처음 10주, 다시 고르고 값이 오르면 5주 더 사요.', '가장 높았던 값에서 100원당 5원 내려오면 모두 팔아요.', cnt71(w0.n1, w0.c1), movedM(w0.v1 - w0.c1)],
    ['shadow', st71(w0.v2 - w0.c2), '연습 장부 · 보통 사기', '꾀마다 10주씩 사요.', '가장 높았던 값에서 100원당 5원 내려오면 팔아요.', cnt71(w0.n2, w0.c2), movedM(w0.v2 - w0.c2)], gap71(w0)] : null;
  for (const width of [390, 320]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx); const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    await open(p, '#/l/w'); await p.waitForSelector('#su main.sj-page[data-page="two"] section.sj-if', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(500);
    const g = await p.evaluate(() => { const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), M = document.querySelector('#su main.sj-page[data-page="two"]'), s = M?.querySelector(':scope > section.sj-if');
      const prev = s?.previousElementSibling, vis = e => !!e && e.getBoundingClientRect().height > 0;
      const shown = s ? [...s.querySelectorAll('p, li, b, span, summary')].filter(e => vis(e) && [...e.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim())) : [];
      return {has: !!s, after: !!prev && prev.matches('section.sj-tw:not(.sj-if)'), n: s?.dataset.n ?? null,
        top: s ? [t(s.querySelector(':scope > h2')), ...[...s.querySelectorAll(':scope > p.sj-twd')].map(t), ...[...s.querySelectorAll(':scope > ul.sj-twcl > li.sj-twc')].map(li => [li.dataset.m, li.dataset.st, ...[...li.querySelectorAll(':scope > p')].map(t)]), t(s.querySelector(':scope > p.sj-twg'))] : null,
        rows: s ? [...s.querySelectorAll('ol.sj-twl > li.sj-ifr')].map(li => { const P = [...li.querySelectorAll('.sj-twrl > p')]; return [li.dataset.d, li.dataset.buy, t(li.querySelector('.sj-twrh b')), t(li.querySelector('.sj-twrv')), t(P[0]), P[1]?.dataset.st ?? '', t(P[1]?.querySelector('b')), t(P[2]), P[3]?.dataset.st ?? '', t(P[3]?.querySelector('b')), t(li.querySelector(':scope > .sj-twrg'))]; }) : [],
        open: s ? [...s.querySelectorAll('ol.sj-twl > li.sj-ifr')].filter(vis).length : 0, fs: shown.length ? Math.min(...shown.map(e => parseFloat(getComputedStyle(e).fontSize))) : 0, over: document.documentElement.scrollWidth - innerWidth, text: s?.innerText ?? ''}; });
    const fixTop = x => (Array.isArray(x) ? x.map(y => (Array.isArray(y) ? [y[0], y[1], ...y.slice(2).map(z => String(z).replace(/^[▲▼―○]\s*/, ''))] : y)) : x);
    check(g.has && g.after && g.n === String(want71.length) && JSON.stringify(fixTop(g.top)) === JSON.stringify(topW71) && JSON.stringify(g.rows) === JSON.stringify(rowsW71) && g.open === Math.min(7, want71.length)
      && g.fs >= 16.95 && g.over <= 0 && !/%|매수|매도|추천/.test(g.text) && !errs.length,
      W + width + ' 나) 두 장부 쪽 「만약 눌렀다면」 — 날마다 두 장부 바로 뒤 · 머리 · 첫 글 · 맨 위 두 장부(더 사기 · 보통 사기) · 100원마다 견줌 · 날마다 ' + want71.length + '줄(꾀 기록 없는 날 ' + want71.filter(w => !w.buy).length + ') = 따로 셈 · 위 일곱 · 17 · 넘침 0',
      JSON.stringify({has: g.has, after: g.after, n: g.n, top: fixTop(g.top), topW: topW71, rows: g.rows.slice(0, 1), rowsW: rowsW71.slice(0, 1), open: g.open, fs: g.fs, over: g.over, errs: errs.slice(0, 2)}).slice(0, 1400));
    await ctx.close();
  }
}
{ // 72 파는 줄 여섯(주문 1206-1715 · 사장님 2026-12-06(서울) 17:15 「매도기분을 3.5 그리고 5.5 그리고 7.5 그리고 9.5그리고 11.5 그리고 13.5를 총 6가지를 대입해 기록창안에 탭을만들어 이렇게 했을 경우 앞으로 어떤 값들이 나오는지 추적하는 시스템 구춛하라 …」 · 17:39 「응」)
  //   가) 자료 su21-settle.json cut6 — 꼴(cut6-v1 · 12월 4일 · 여섯 줄 · 88원 줄) · 고를 곳(서른여섯 꾀 산 셈 가운데 12월 4일 장 끝에 들고 있던 것 + 뒤에 산 것 — 진짜 장부 sell.s 로) · 출발 값
  //       · 줄마다 판 셈 = 이 검사가 buys · sell.px · sell.op · sell.days 로 따로 다시 셈(12월 4일 앞은 88원 줄 그대로 · 뒤는 그 줄 · 정한 날 · 다음 장날 9시 시초가 · 「내릴 것 같다」로 판 것은 그 날 뒤 · 그 줄로는 더 늦게 팔 때만)
  //       · 날마다 출발 값 합 · 값 합 · 판 수 · 다음 장날 팔 차례 = 따로 다시 셈 · 88원 줄 = 진짜 장부 판 셈
  //   나) 기록 탭 「파는 줄」 #/l/c(390 · 320) — 맨 위 한 문장 · 줄 차례(96.5 → 86.5 · 88원 줄 제자리 · 「지금 진짜 장부」) · 늘고 준 돈 · 전날보다 · 판 것 · 들고 있는 것 · 다음 장날 팔 것 = 따로 셈 · 빨강 · 파랑 · 17 · 넘침 0
  //   다) 영어판 #/l/c — 한국어 글 0
  const W = '72 ', D72 = await J('/su/data/su21-settle.json').catch(() => null), C72 = D72?.cut6, K72 = Array.isArray(D72?.kinds) ? D72.kinds : [], KR72 = /^g(0[1-9]|[12]\d|3[0-6])$/, FROM72 = '2026-12-04', LN72 = [96.5, 94.5, 92.5, 90.5, 88.5, 86.5];
  const okC = !!C72 && C72.rule === 'cut6-v1' && C72.from === FROM72 && JSON.stringify(C72.lines) === JSON.stringify(LN72) && C72.base === 88 && C72.q === (D72?.qty ?? 10) && Array.isArray(C72.days) && Array.isArray(C72.rows) && C72.rows.length === 6 && !!C72.ref && Array.isArray(C72.it) && Array.isArray(C72.z) && C72.z.length === 6;
  const TD72 = Array.isArray(D72?.sell?.px?.d) ? D72.sell.px.d : [], at72 = new Map(TD72.map((d, i) => [d, i])), q72 = D72?.qty ?? 10, real72 = Array.isArray(D72?.sell?.s) ? D72.sell.s : [], days72 = D72?.sell?.days ?? {};
  const px72 = (c, t) => { const j = at72.get(t), a = D72?.sell?.px?.c?.[c]; return j == null || !Array.isArray(a) || !(a[j] > 0) ? null : a[j]; }, op72 = (c, t) => (D72?.sell?.op?.[c]?.[t] > 0 ? D72.sell.op[c][t] : null);
  const close72 = (c, t, d0, buy) => { let v = buy; for (const x of TD72) if (x >= d0 && x <= t && px72(c, x)) v = px72(c, x); return v; };
  const lvS72 = /^\d{4}-\d{2}-\d{2}$/.test(D72?.live?.day ?? '') ? D72.live.day : null, pxS72 = (c, t) => (t === lvS72 ? null : px72(c, t)); // 장 중 그날 값(정산 자료 live — sell.px 끝 점)은 종가가 아님 — 판 셈을 다시 셀 때는 안 씀(사이트 판 셈은 종가로 · 9시 시초가 판 것은 그대로 · 주문 1207-1125)
  const itW = [];
  (D72?.buys ?? []).forEach((b, i) => { if (!Array.isArray(b) || !KR72.test(K72[b[1]] ?? '') || !(b[3] > 0)) return; const x = real72[i]; if (!Array.isArray(x) || !(x[0] === 'h' || x[1] > FROM72)) return; itW.push([i, b[0] > FROM72 ? b[3] : close72(b[2], FROM72, b[0], b[3])]); });
  const okIt = okC && JSON.stringify(itW) === JSON.stringify(C72.it);
  const F72 = /^\d{4}-\d{2}-\d{2}$/.test(String(D72?.sell?.v2?.from ?? '')) ? D72.sell.v2.from : null, HR72 = D72?.sell?.hr ?? {}; // 새 파는 법(주문 1207-2144) — 그날부터 줄마다 한 시간마다 봄 · 오른 뒤 5프로도 같음(줄만 다름)
  const tk72 = (c, d) => { const hs = HR72.d?.[d] ?? [], vs = HR72.c?.[c]?.[d] ?? []; return hs.map((h, j) => [h, vs[j]]).filter(([, v]) => v > 0); };
  const LVin72 = !!lvS72 && ['op', 'p3'].some(k => Object.values(D72?.sell?.[k] ?? {}).some(m => m?.[lvS72] != null)); // 장 중 그날이 장부 장날인가 — 아니면 며칠째에 안 셈
  const lastT72 = TD72.length && TD72[TD72.length - 1] === lvS72 && !LVin72 ? TD72[TD72.length - 2] ?? null : TD72[TD72.length - 1] ?? null;
  const one72 = (b, L) => { const [d, ki, code, buy, hm] = b, n = days72[K72[ki]], i0 = at72.get(d); if (!(n >= 1) || i0 == null) return null;
    let due = null, lD = null, lV = null, lK = 0, pk = buy;
    const see = (t, k, v, h) => { if (!(v > 0)) return null; lD = t; lV = v; lK = k; if (v * 100 <= buy * L) return ['c', t, v, k, h]; if (pk > buy && v * 100 <= pk * 95) return ['t', t, v, k, h]; if (v > pk) pk = v; return null; };
    const rest = (t, k, after) => { for (const [h, v] of tk72(code, t)) { if (after && !(h > after)) continue; const r = see(t, k, v, h); if (r) return r; } return see(t, k, pxS72(code, t), '15:30'); };
    if (F72 && d >= F72) { if (hm === '14:59') { const r = rest(d, 0, '14:59'); if (r) return r; } }
    else if (hm === '14:59') { const v0 = pxS72(code, d); if (v0) { lD = d; lV = v0; if (d >= FROM72 && v0 * 100 <= buy * L) due = 'c'; if (v0 > pk) pk = v0; } }
    for (let j = i0 + 1, k = 0; j < TD72.length; j++) { const t = TD72[j]; if (t === lvS72 && !LVin72) continue; k++;
      if (F72 && t >= F72) { if (due === 'c') due = null; if (!due && k >= n) due = 'd'; if (due === 'd') { if (op72(code, t)) return ['d', t, op72(code, t), k, '09:00']; } else { const r = see(t, k, op72(code, t), '09:00'); if (r) return r; } const r = rest(t, k, null); if (r) return r; continue; }
      if (t >= FROM72) { if (!due && k >= n) due = 'd'; if (due && op72(code, t)) return [due, t, op72(code, t), k, '09:00']; const v = pxS72(code, t); if (!v) continue; lD = t; lV = v; lK = k; if (v > pk) pk = v; if (!due && v * 100 <= buy * L) due = 'c'; }
      else { const v = pxS72(code, t); if (v) { lD = t; lV = v; lK = k; if (v > pk) pk = v; } } } // 12월 4일 앞 — 들고 있던 것(88원 줄로 안 판 것)만이라 값만 따라감(가장 높았던 값도)
    if (due === 'c' && F72 && !(lastT72 >= F72)) due = null; // 새 파는 법 첫날 앞에서 끝난 셈(올린 밤)
    return due ? ['h', lD ?? d, lV ?? buy, lK, null, due] : ['h', lD ?? d, lV ?? buy, lK]; };
  const downs72 = Object.entries(D72?.view?.days ?? {}).filter(([, v]) => v === 'down').map(([d]) => d).sort(), bad72 = [];
  const zOf = (j, k) => C72?.z?.[j]?.[k] ?? real72[C72?.it?.[k]?.[0]] ?? null;
  // 모두 팔기(주문 1208-0100 · sell.v2.all) — 줄마다 따로 다시 센 판 셈(「내릴 것 같다」는 자료 그대로)에서 ② 로 판 때(t) 같은 회사를 그때 들고 있는 다른 산 셈도 그때 그 값
  const kOf72 = (d0, d1) => { let k = 0; for (let j = (at72.get(d0) ?? 0) + 1; j < TD72.length && TD72[j] <= d1; j++) { if (TD72[j] === lvS72 && !LVin72) continue; k++; } return k; };
  const all72 = (xs0, its) => { const xs = xs0.slice(); if (!F72 || D72?.sell?.v2?.all !== true) return xs; const key = x => x[1] + ' ' + (x[4] ?? '15:30'), orig = xs.slice();
    const ord = xs.map((x, k) => k).filter(k => Array.isArray(xs[k]) && xs[k][0] === 't' && xs[k][1] >= F72).sort((a, b) => (key(xs[a]) < key(xs[b]) ? -1 : key(xs[a]) > key(xs[b]) ? 1 : its[a] - its[b]));
    for (const k of ord) { if (xs[k] !== orig[k]) continue; const T = key(xs[k]), code = D72.buys[its[k]][2];
      its.forEach((i, m) => { const b = D72.buys[i]; if (m === k || !Array.isArray(xs[m]) || b[2] !== code || !((b[0] + ' ' + (b[4] ?? '15:30')) < T)) return; const y = xs[m]; if (y[0] !== 'h' && !(key(y) > T)) return; xs[m] = ['t', xs[k][1], xs[k][2], kOf72(b[0], xs[k][1]), xs[k][4]]; }); }
    return xs; };
  if (okIt) LN72.forEach((L, j) => { const its = C72.it.map(([i]) => i), isVg = g => Array.isArray(g) && (g[0] === 'v' || g[5] === 'v');
    const fin = all72(its.map((i, k) => (isVg(zOf(j, k)) ? zOf(j, k) : one72(D72.buys[i], L))), its);
    its.forEach((i, k) => { const g = zOf(j, k), w = fin[k];
      if (isVg(g)) { const own = one72(D72.buys[i], L); if (!downs72.some(d => d < (g[0] === 'v' ? g[1] : '9999')) || (own && own[0] !== 'h' && (own[1] < g[1] || (own[1] === g[1] && g[0] !== 'v')))) bad72.push(['v', L, i, g, own]); }
      else if (JSON.stringify(g) !== JSON.stringify(w)) bad72.push(['z', L, i, g, w]); }); });
  const lv72 = /^\d{4}-\d{2}-\d{2}$/.test(D72?.live?.day ?? '') ? D72.live.day : null;
  const dW72 = [...new Set([...TD72.filter(t => t >= FROM72), ...(okIt ? C72.it.map(([i]) => (D72.buys[i][0] > FROM72 ? D72.buys[i][0] : FROM72)) : []), ...(lv72 ? [lv72] : [])])].filter(t => t >= FROM72).sort(), last72 = dW72[dW72.length - 1] ?? null;
  const liveP72 = c => (lv72 && Array.isArray(D72?.now?.[c]) && D72.now[c][1] === lv72 && D72.now[c][0] > 0 ? D72.now[c][0] : null);
  const val72 = (b, z, t) => (z[0] !== 'h' && z[1] <= t ? z[2] : t === last72 && z[0] === 'h' ? (t === lv72 ? liveP72(b[2]) ?? z[2] : z[2]) : close72(b[2], t, b[0], b[3]));
  const ser72 = pick => { const v = [], sold = []; for (const t of dW72) { let a = 0, s0 = 0; (C72?.it ?? []).forEach(([i], k) => { const b = D72.buys[i], e = b[0] > FROM72 ? b[0] : FROM72; if (e > t) return; const z = pick(k); a += val72(b, z, t) * q72; if (z[0] !== 'h' && z[1] <= t) s0++; }); v.push(Math.round(a)); sold.push(s0); }
    const nx = {c: 0, d: 0, v: 0}; (C72?.it ?? []).forEach((_, k) => { const z = pick(k); if (z[0] === 'h' && nx[z[5]] != null) nx[z[5]]++; }); return {v, sold, next: nx}; };
  const nW72 = dW72.map(t => (C72?.it ?? []).filter(([i]) => (D72.buys[i][0] > FROM72 ? D72.buys[i][0] : FROM72) <= t).length);
  const bW72 = dW72.map(t => Math.round((C72?.it ?? []).reduce((a, [i, b0]) => a + ((D72.buys[i][0] > FROM72 ? D72.buys[i][0] : FROM72) <= t ? b0 * q72 : 0), 0)));
  const rowsW72 = okIt ? LN72.map((L, j) => ({line: L, ...ser72(k => zOf(j, k))})) : [], refW72 = okIt ? {line: 88, ...ser72(k => real72[C72.it[k][0]])} : null;
  const okSer = okIt && JSON.stringify(C72.days) === JSON.stringify(dW72) && JSON.stringify(C72.n) === JSON.stringify(nW72) && JSON.stringify(C72.b) === JSON.stringify(bW72) && JSON.stringify(C72.rows) === JSON.stringify(rowsW72) && JSON.stringify(C72.ref) === JSON.stringify(refW72);
  check(okC && okIt && !bad72.length && okSer && dW72[0] === FROM72,
    W + '가) 파는 줄 여섯 자료 — 12월 4일 장 끝부터 ' + dW72.length + '장날 · 고른 산 셈 ' + itW.length + '번(따로 셈) · 줄마다 판 셈 · 날마다 출발 값 · 값 · 판 수 · 다음 장날 팔 차례 = 따로 다시 셈 · 88원 줄 = 진짜 장부',
    JSON.stringify({okC, okIt, it: [itW.length, C72?.it?.length], bad: bad72.slice(0, 3), nbad: bad72.length, okSer, days: [C72?.days, dW72], n: [C72?.n?.slice(-1), nW72.slice(-1)], b: [C72?.b?.slice(-1), bW72.slice(-1)], r0: [C72?.rows?.[0], rowsW72[0]]}).slice(0, 1400));
  // 나) 화면 — 이 검사가 따로 만든 글
  const ord72 = okIt ? [...rowsW72.map(r => ({...r, ref: false})), {...refW72, ref: true}].sort((a, b) => b.line - a.line) : [], A72 = dW72.length - 1;
  const st72 = d => (Math.round(d) > 0 ? 'up' : Math.round(d) < 0 ? 'dn' : 'eq'), WK72 = d => '일월화수목금토'[new Date(d + 'T00:00:00Z').getUTCDay()];
  const dd72 = d => (d == null ? '첫날이에요' : Math.round(d) === 0 ? '전날과 같아요' : '전날보다 ' + wonM(d) + (d > 0 ? ' 늘었어요' : ' 줄었어요'));
  const pl72 = r => r.v.map((v, i) => v - bW72[i]);
  const best72 = (() => { if (dW72.length < 2) return '12월 7일 장이 끝나면 첫 줄이 나와요.'; const six = rowsW72.map(r => ({line: r.line, p: Math.round(pl72(r)[A72])})), mx = Math.max(...six.map(x => x.p)), mn = Math.min(...six.map(x => x.p));
    if (mx === mn) return '여섯 줄이 모두 같아요.'; const top = six.filter(x => x.p === mx); if (top.length > 1) return mx > 0 ? '가장 많이 늘어난 줄이 여럿이에요.' : '가장 덜 줄어든 줄이 여럿이에요.';
    return '지금까지 가장 ' + (mx > 0 ? '많이 늘어난' : '덜 줄어든') + ' 줄은 ' + top[0].line + '원 줄이에요.'; })();
  const cardW72 = ord72.map(r => { const p = pl72(r), d = A72 > 0 ? p[A72] - p[A72 - 1] : null, nn = nW72[A72] - r.sold[A72];
    return [String(r.line), r.ref ? '1' : '0', st72(p[A72]), r.line + '원 줄', r.ref ? '지금 진짜 장부' : '', movedM(p[A72]), d == null ? 'none' : st72(d), dd72(d), '판 것 ' + r.sold[A72].toLocaleString('ko-KR') + '번 · 들고 있는 것 ' + nn.toLocaleString('ko-KR') + '번',
      r.next.c > 0 ? '줄 밑이라 다음 장날 아침에 팔 것 ' + r.next.c.toLocaleString('ko-KR') + '번' : '줄 밑이라 다음 장날 아침에 팔 것은 없어요', String(dW72.length)]; });
  const topW72 = dW72.length ? ['파는 줄 여섯', best72, '지난 기록을 센 것이에요. 앞날을 맞히지 않아요.', '12월 4일 장이 끝난 때부터 셌어요.', mdM(dW72[A72]) + '(' + WK72(dW72[A72]) + ')까지 셌어요', F72 ? '100원에 산 것이 줄 밑으로 끝나면 다음 장날 아침 9시에 팔았어요. ' + mdM(F72) + '부터는 한 시간마다 보다가 줄에 닿으면 바로 팔아요.' : '100원에 산 것이 줄 밑으로 끝나면 다음 장날 아침 9시에 팔아요.'] : null; // 새 파는 법(주문 1207-2144)
  for (const width of [390, 320]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx); const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    await open(p, '#/l/c'); await p.waitForSelector('#su main.sj-page[data-page="cut6"] section.sj-c6', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(500);
    const g = await p.evaluate(() => { const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), s = document.querySelector('#su main.sj-page[data-page="cut6"] section.sj-c6'), vis = e => !!e && e.getBoundingClientRect().height > 0;
      const shown = s ? [...s.querySelectorAll('p, li, b, span, summary')].filter(e => vis(e) && [...e.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim())) : [];
      const red = s ? [...s.querySelectorAll('.sj-res[data-st="up"] > b, .sj-res[data-st="up"] > span')].map(e => getComputedStyle(e).color) : [], blue = s ? [...s.querySelectorAll('.sj-res[data-st="dn"] > b, .sj-res[data-st="dn"] > span')].map(e => getComputedStyle(e).color) : [];
      return {has: !!s, on: t(document.querySelector('#su nav.sj-rec a.sj-recon')), n: s?.dataset.n ?? null, top: s ? [t(s.querySelector(':scope > h2')), t(s.querySelector(':scope > p.sj-c6lead')), ...[...s.querySelectorAll(':scope > p.sj-twd')].map(t)] : null,
        cards: s ? [...s.querySelectorAll('ol.sj-c6cl > li.sj-c6c')].map(li => [li.dataset.line, li.classList.contains('sj-c6ref') ? '1' : '0', li.dataset.st, t(li.querySelector('.sj-c6n b')), t(li.querySelector('.sj-c6tag')), t(li.querySelector(':scope > .sj-c6v b')), li.querySelector(':scope > .sj-c6dd')?.dataset.st ?? '', t(li.querySelector(':scope > .sj-c6dd span')), t(li.querySelectorAll(':scope > .sj-c6k')[0]), t(li.querySelectorAll(':scope > .sj-c6k')[1]), String(li.querySelectorAll('ol.sj-c6l > li.sj-c6r').length)]) : [],
        red: [...new Set(red)], blue: [...new Set(blue)], fs: shown.length ? Math.min(...shown.map(e => parseFloat(getComputedStyle(e).fontSize))) : 0, over: document.documentElement.scrollWidth - innerWidth, text: s?.innerText ?? ''}; });
    check(g.has && g.on === '파는 줄' && g.n === String(dW72.length) && JSON.stringify(g.top) === JSON.stringify(topW72) && JSON.stringify(g.cards) === JSON.stringify(cardW72)
      && g.red.every(c => c === 'rgb(211, 47, 47)') && g.blue.every(c => c === 'rgb(21, 101, 192)') && g.fs >= 16.95 && g.over <= 0 && !/%|매수|매도|추천/.test(g.text) && !errs.length,
      W + width + ' 나) 기록 탭 「파는 줄」 — 맨 위 한 문장 · 줄 일곱(96.5 → 86.5 · 88원 줄 제자리 「지금 진짜 장부」) · 늘고 준 돈 · 전날보다 · 판 것 · 들고 있는 것 · 다음 장날 팔 것 = 따로 셈 · 빨강 위 · 파랑 아래 · 17 · 넘침 0',
      JSON.stringify({has: g.has, on: g.on, n: g.n, top: g.top, topW: topW72, c0: g.cards[0], cW: cardW72[0], c5: g.cards[5], cW5: cardW72[5], red: g.red, blue: g.blue, fs: g.fs, over: g.over, errs: errs.slice(0, 2)}).slice(0, 1400));
    await ctx.close();
  }
  { // 다) 영어판
    const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx); const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    await p.goto(base + '/su/?hl=en&v=' + Date.now() + '#/l/c', {waitUntil: 'networkidle'}).catch(() => {}); await p.waitForSelector('#su main.sj-page[data-page="cut6"] section.sj-c6', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(1200);
    const e = await p.evaluate(() => { const H = /[가-힣]/, out = []; const w = document.createTreeWalker(document.getElementById('su'), NodeFilter.SHOW_TEXT); let n;
      while ((n = w.nextNode())) { const t = n.nodeValue.trim(); if (t && H.test(t) && !n.parentElement.closest('script, style, [data-proper]')) out.push(t.slice(0, 40)); }
      return {lang: document.documentElement.lang, left: out, wide: document.documentElement.scrollWidth <= innerWidth + 1}; });
    check(e.lang === 'en' && !e.left.length && e.wide && !errs.length, W + '다) 영어판 #/l/c — 한국어 글 0 · 넘침 0', JSON.stringify({lang: e.lang, left: e.left.slice(0, 6), n: e.left.length, wide: e.wide, errs: errs.slice(0, 2)}).slice(0, 900));
    await ctx.close();
  }
}
{ // 73 기록 창 물음 넷(주문 1206-2154 · 사장님 2026-12-06(서울) 21:54 「응」 — 물음 「다음으로 이 판대로 기록 창을 만들까요?」의 답 · 고른 판 docs/design/rec-2026-12-06/order-2055.txt)
  //   가) 자료 su21-settle.json sell.c7 — 꼴(cut7-v1 · 줄 일곱 96.5 → 86.5 · 88원 줄 기준) · 88원 줄 = 진짜 장부 늘고 준 돈(이 검사가 sell.s 로 따로 셈) · 줄마다 판 수 + 들고 있는 수 = 꾀 장부 산 셈
  //       · 줄마다 = 이 검사가 buys · sell.px · sell.op · sell.days 로 첫날부터 그 줄로 따로 다시 셈(「내릴 것 같다」로 판 것이 있으면 88원 줄 맞댐만)
  //   나) 아래 탭 「기록」 = #/l/q · 물음 넷 쪽(390 · 320) — 카드 다섯 차례 · 큰 돈 · 앞 장날보다 · 판 것에서 · 들고 있는 것에서 · 산 것 · 판 것 · 가장 많이 번 것 · 가장 많이 잃은 것 · 줄 일곱(「3.5프로 내리면」 · 12프로 = 지금 장부) = 따로 셈
  //       · 단추 고리 · 맨 위 갈래 줄 없음 · 빨강 위 · 파랑 아래 · 글 17 · 누르는 곳 48 · 넘침 0 · 「%」 · 매수 · 매도 · 추천 0
  //   다) 영어판 #/l/q — 한국어 글 0(회사 이름 빼고)
  const W = '73 ', D73 = await J('/su/data/su21-settle.json').catch(() => null), K73 = Array.isArray(D73?.kinds) ? D73.kinds : [], KR73 = /^g(0[1-9]|[12]\d|3[0-6])$/, q73 = D73?.qty ?? 10, S73 = Array.isArray(D73?.sell?.s) ? D73.sell.s : [];
  const LN73 = [96.5, 94.5, 92.5, 90.5, 88.5, 88, 86.5], C73 = D73?.sell?.c7, co73 = c => (Array.isArray(D73?.co?.[c]) && typeof D73.co[c][0] === 'string' && D73.co[c][0].trim() ? D73.co[c][0].trim() : c);
  const T73 = [];
  (D73?.buys ?? []).forEach((b, i) => { const x = S73[i]; if (!Array.isArray(b) || !Array.isArray(x) || !KR73.test(K73[b[1]] ?? '') || !(b[3] > 0) || !(x[2] > 0)) return; T73.push({i, k: K73[b[1]], code: b[2], co: co73(b[2]), d0: b[0], p0: b[3], how: x[0], d1: x[1], p1: x[2], diff: (x[2] - b[3]) * q73}); });
  const hold73 = T73.filter(t => t.how === 'h').sort((a, b) => String(b.d0).localeCompare(String(a.d0)) || a.k.localeCompare(b.k) || a.code.localeCompare(b.code)), sold73 = T73.filter(t => t.how !== 'h').sort((a, b) => String(b.d1).localeCompare(String(a.d1)) || a.k.localeCompare(b.k) || a.code.localeCompare(b.code));
  const sum73 = L => L.reduce((a, t) => a + t.diff, 0), tot73 = sum73(hold73) + sum73(sold73);
  const TT = D73?.sell?.tt, TD73 = Array.isArray(TT?.days) ? TT.days.map((d, i) => [d, TT.c?.[i], TT.v?.[i]]).filter(([d, c, v]) => typeof d === 'string' && c > 0 && Number.isFinite(v)) : [];
  const last73 = TD73[TD73.length - 1] ?? null, prev73 = TD73.length > 1 ? TD73[TD73.length - 2] : null, dg73 = last73 && prev73 ? (last73[2] - last73[1]) - (prev73[2] - prev73[1]) : null;
  const nm73 = []; if (last73) for (const t of [...hold73, ...sold73]) if (t.d0 === last73[0] && !nm73.includes(t.co)) nm73.push(t.co);
  const dayB73 = last73 ? T73.filter(t => t.d0 === last73[0]).length : 0, dayS73 = last73 ? sold73.filter(t => t.d1 === last73[0]) : [];
  const bs73 = [...sold73].sort((a, b) => b.diff - a.diff || String(b.d1).localeCompare(String(a.d1)) || a.code.localeCompare(b.code)), best73 = bs73[0] ?? null, worst73 = bs73.length > 1 ? bs73[bs73.length - 1] : null;
  // 줄마다 따로 다시 셈 — 첫날부터 그 줄(옛 셈 날 = 그날 종가가 줄 이하면 그날 종가에 팖 · 정한 날 그날 종가 · 12월 4일부터 = 줄 밑으로 끝난 다음 장날 9시 시초가 · 정한 날 9시 시초가)
  const PD = Array.isArray(D73?.sell?.px?.d) ? D73.sell.px.d : [], atP = new Map(PD.map((d, i) => [d, i])), days73 = D73?.sell?.days ?? {}, FROM73 = D73?.sell?.time?.from ?? '2026-12-04';
  const px73 = (c, t) => { const j = atP.get(t), a = D73?.sell?.px?.c?.[c]; return j == null || !Array.isArray(a) || !(a[j] > 0) ? null : a[j]; }, op73 = (c, t) => (D73?.sell?.op?.[c]?.[t] > 0 ? D73.sell.op[c][t] : null);
  const F73 = /^\d{4}-\d{2}-\d{2}$/.test(String(D73?.sell?.v2?.from ?? '')) ? D73.sell.v2.from : null, HR73 = D73?.sell?.hr ?? {}, LV73 = /^\d{4}-\d{2}-\d{2}$/.test(D73?.live?.day ?? '') ? D73.live.day : null; // 새 파는 법(주문 1207-2144)
  const LVin73 = !!LV73 && ['op', 'p3'].some(k => Object.values(D73?.sell?.[k] ?? {}).some(m => m?.[LV73] != null));
  const tk73 = (c, d) => { const hs = HR73.d?.[d] ?? [], vs = HR73.c?.[c]?.[d] ?? []; return hs.map((h, j) => [h, vs[j]]).filter(([, v]) => v > 0); };
  const z73 = (b, L) => { const [d, ki, code, buy, hm] = b, n = days73[K73[ki]], i0 = atP.get(d); if (!(n >= 1) || i0 == null) return null; let due = null, lV = buy, lD = d, pk = buy; // → 판 것 ['s', 값, 날, 때, 까닭(c · t · d)] · 들고 있음 ['h', 값]
    const cl = t => (F73 && t >= F73 && t === LV73 ? null : px73(code, t)); // 새 파는 법 날 장 중 그날 값 줄 끝은 그때 값(종가 아님)
    const see = (t, v, h) => { if (!(v > 0)) return null; lV = v; lD = t; if (v * 100 <= buy * L) return ['s', v, t, h, 'c']; if (pk > buy && v * 100 <= pk * 95) return ['s', v, t, h, 't']; if (v > pk) pk = v; return null; };
    const rest = (t, after) => { for (const [h, v] of tk73(code, t)) { if (after && !(h > after)) continue; const r = see(t, v, h); if (r) return r; } return see(t, cl(t), '15:30'); };
    if (F73 && d >= F73) { if (hm === '14:59') { const r = rest(d, '14:59'); if (r) return r; } }
    else if (hm === '14:59') { const v0 = px73(code, d); if (v0) { lV = v0; lD = d; if (d >= FROM73 && v0 * 100 <= buy * L) due = 'c'; if (v0 > pk) pk = v0; } }
    for (let j = i0 + 1, k = 0; j < PD.length; j++) { const t = PD[j]; if (F73 && t >= F73 && t === LV73 && !LVin73) continue; k++;
      if (F73 && t >= F73) { if (due === 'c') due = null; if (!due && k >= n) due = 'd'; if (due === 'd') { if (op73(code, t)) return ['s', op73(code, t), t, '09:00', 'd']; } else { const r = see(t, op73(code, t), '09:00'); if (r) return r; } const r = rest(t, null); if (r) return r; continue; }
      if (t >= FROM73) { if (!due && k >= n) due = 'd'; if (due && op73(code, t)) return ['s', op73(code, t), t, '09:00', due]; const v = px73(code, t); if (!v) continue; lV = v; lD = t; if (v > pk) pk = v; if (!due && v * 100 <= buy * L) due = 'c'; continue; }
      const v = px73(code, t); if (!v) continue; lV = v; lD = t; if (v * 100 <= buy * L || k >= n) return ['s', v, t, '15:30', 'o']; if (v > pk) pk = v; }
    const cur = D73?.now?.[code]; return ['h', F73 && LV73 && LV73 >= F73 && Array.isArray(cur) && cur[1] === LV73 && LV73 >= lD ? cur[0] : lV]; }; // 들고 있음 = 그때 값(applyLive 와 같음)
  // 모두 팔기(주문 1208-0100 · sell.v2.all) — 줄마다 따로 센 판 셈에서 ② 로 판 때(t) 같은 회사를 그때 들고 있는 다른 산 셈도 그때 그 값
  const all73 = (zs, bs) => { const out = zs.slice(); if (!F73 || D73?.sell?.v2?.all !== true) return out; const key = z => z[2] + ' ' + z[3], orig = out.slice();
    const ord = out.map((z, k) => k).filter(k => Array.isArray(out[k]) && out[k][0] === 's' && out[k][4] === 't' && out[k][2] >= F73).sort((a, b) => (key(out[a]) < key(out[b]) ? -1 : key(out[a]) > key(out[b]) ? 1 : a - b));
    for (const k of ord) { if (out[k] !== orig[k]) continue; const T = key(out[k]);
      bs.forEach((b, m) => { if (m === k || !Array.isArray(out[m]) || b[2] !== bs[k][2] || !((b[0] + ' ' + (b[4] ?? '15:30')) < T)) return; const y = out[m]; if (y[0] !== 'h' && !(key(y) > T)) return; out[m] = ['s', out[k][1], out[k][2], out[k][3], 't']; }); }
    return out; };
  // 사장님 모두 팔기(주문 1209-1355) — 88원 줄 = 진짜 장부라 그 줄만 말씀 뒤 첫 값(그날 한 시간 값 · 장 끝 · 다음 장날 9시 · …)에 판 것까지(다른 줄은 견주는 장부라 그대로)
  const OWN73 = [{day: '2026-12-09', hm: '13:55'}];
  const first73 = (code, E) => { for (let j = 0; j < PD.length; j++) { const t = PD[j]; if (t < E.day || (t === LV73 && !LVin73)) continue;
    const ob = [['09:00', op73(code, t)], ...tk73(code, t), ['15:30', t === LV73 ? null : px73(code, t)]].filter(([h, v]) => v > 0 && t + ' ' + h > E.day + ' ' + E.hm).sort((a, z) => (a[0] < z[0] ? -1 : 1));
    if (ob.length) return [t, ob[0][0], ob[0][1]]; } return null; };
  const own73 = (zs, bs) => zs.map((z, k) => { const b = bs[k]; let y = z; for (const E of OWN73) { if (!((b[0] + ' ' + (b[4] ?? '15:30')) < E.day + ' ' + E.hm)) continue; const f = first73(b[2], E); if (!f || (y[0] !== 'h' && y[2] + ' ' + y[3] <= f[0] + ' ' + f[1])) continue; y = ['s', f[2], f[0], f[1], 'o']; } return y; });
  const hasV73 = S73.some(x => Array.isArray(x) && (x[0] === 'v' || x[5] === 'v'));
  const rowsW73 = LN73.map(L => { let g = 0, ns = 0, nh = 0; const bs = [], zs = []; (D73?.buys ?? []).forEach((b, i) => { const x = S73[i]; if (!Array.isArray(b) || !Array.isArray(x) || !KR73.test(K73[b[1]] ?? '') || !(b[3] > 0) || !(x[2] > 0)) return; const z = z73(b, L); if (!z) return; bs.push(b); zs.push(z); });
    (L === 88 ? own73(all73(zs, bs), bs) : all73(zs, bs)).forEach((z, k) => { g += (z[1] - bs[k][3]) * q73; if (z[0] === 'h') nh++; else ns++; }); return {line: L, g: Math.round(g), ns, nh}; }); // 모두 팔기까지(주문 1208-0100) · 88원 줄은 사장님 모두 팔기까지(주문 1209-1355)
  const okC73 = !!C73 && C73.rule === 'cut7-v1' && JSON.stringify(C73.lines) === JSON.stringify(LN73) && C73.base === 88 && Array.isArray(C73.rows) && C73.rows.length === 7 && C73.rows.every((r, j) => r.line === LN73[j]);
  const r88 = okC73 ? C73.rows.find(r => r.line === 88) : null;
  const okRows73 = okC73 && r88.g === Math.round(tot73) && C73.rows.every(r => r.ns + r.nh === T73.length) && (hasV73 || JSON.stringify(C73.rows) === JSON.stringify(rowsW73));
  check(okC73 && okRows73 && T73.length > 0,
    W + '가) 물음 넷 자료 — 파는 줄 일곱(첫날부터 그 줄로) · 88원 줄 = 진짜 장부 ' + wonM(tot73) + ' · 줄마다 판 수 + 들고 있는 수 = ' + T73.length + '번 · 줄마다 = 따로 다시 셈' + (hasV73 ? '(「내릴 것 같다」 판 셈이 있어 88원 줄 맞댐만)' : ''),
    JSON.stringify({okC73, rows: C73?.rows, rowsW: rowsW73, tot: Math.round(tot73), n: T73.length, hasV: hasV73}).slice(0, 1400));
  // 나) 화면 — 이 검사가 따로 만든 글
  const wonK = v => (Math.abs(v) >= 1e4 ? wonM(Math.trunc(v / 1e4) * 1e4) : wonM(v)), sgnK = v => (Math.round(v) > 0 ? '+' : Math.round(v) < 0 ? '−' : '') + wonK(v), stK = v => (Math.round(v) > 0 ? 'up' : Math.round(v) < 0 ? 'dn' : 'eq'), nK = v => v.toLocaleString('ko-KR');
  const wantW73 = {h2: ['얼마 벌었나요?', '무엇을 샀나요?', '무엇을 팔았나요?', '파는 줄마다 어땠나요?', '다른 기록'], big: [stK(tot73), wonK(tot73)],
    day: prev73 && dg73 != null ? [stK(dg73), Math.round(dg73) === 0 ? mdM(prev73[0]) + '과 같아요' : mdM(prev73[0]) + '보다 ' + wonK(dg73) + ' ' + (dg73 > 0 ? '늘었어요' : '줄었어요')] : null,
    money: [['판 것 ' + nK(sold73.length) + '번에서', sgnK(sum73(sold73)), stK(sum73(sold73))], ['들고 있는 것 ' + nK(hold73.length) + '번에서', sgnK(sum73(hold73)), stK(sum73(hold73))]],
    buy: [nK(T73.length) + '번 샀어요', last73 ? mdM(last73[0]) + '에 산 것 ' + nK(dayB73) + '번' : '', nm73.slice(0, 3).join(' · ')],
    sell: [nK(sold73.length) + '번 팔았어요', ...(last73 ? [[mdM(last73[0]) + '에 판 것 ' + nK(dayS73.length) + '번', sgnK(sum73(dayS73))]] : []), ...(best73 ? [['가장 많이 번 것' + best73.co, sgnK(best73.diff)]] : []), ...(worst73 ? [[(worst73.diff < 0 ? '가장 많이 잃은 것' : '가장 적게 번 것') + worst73.co, sgnK(worst73.diff)]] : [])],
    lines: okC73 ? C73.rows.map(r => [String(Math.round((100 - r.line) * 10) / 10) + '프로 내리면', r.line === 88 ? '지금 장부' : '', sgnK(r.g), stK(r.g)]) : [],
    go: ['#/r/t', '#/l/b', '#/l/s', '#/l/c'], more: [['기록장', '#/l'], ['두 장부', '#/l/w'], ['따져 보기', '#/l/d'], ['일지', '#/j'], ['한눈에', '#/l/a']]};
  for (const width of [390, 320]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx); const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    await open(p, '#/l/q'); await p.waitForSelector('#su main.sj-page[data-page="rec4"] section.sj-q4c', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(500);
    const g = await p.evaluate(() => { const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), m = document.querySelector('#su main.sj-page[data-page="rec4"]'), C = q => m?.querySelector('section.sj-q4c[data-q="' + q + '"]'), vis = e => !!e && e.getBoundingClientRect().height > 0;
      const shown = m ? [...m.querySelectorAll('p, li, b, span, a, h2')].filter(e => vis(e) && !e.closest('[aria-hidden="true"]') && [...e.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim())) : [];
      const red = m ? [...m.querySelectorAll('section.sj-q4c .sj-res[data-st="up"] > b, section.sj-q4c .sj-res[data-st="up"] > span, section.sj-q4c b.sj-q4rv[data-st="up"]')].map(e => getComputedStyle(e).color) : [];
      const blue = m ? [...m.querySelectorAll('section.sj-q4c .sj-res[data-st="dn"] > b, section.sj-q4c .sj-res[data-st="dn"] > span, section.sj-q4c b.sj-q4rv[data-st="dn"]')].map(e => getComputedStyle(e).color) : [];
      const rows = q => [...(C(q)?.querySelectorAll('ul.sj-q4rs > li.sj-q4r') ?? [])].map(li => [t(li.querySelector('.sj-q4rl')).replace(/\s/g, ''), t(li.querySelector('b.sj-q4rv')), li.querySelector('b.sj-q4rv')?.dataset.st ?? '']);
      const tab = document.querySelector('#su .sj-tabs a.sj-tab[aria-current="page"]');
      return {has: !!m, h2: [...(m?.querySelectorAll('section.sj-q4c > h2.sj-q4h') ?? [])].map(t), big: [C('money')?.querySelector('p.sj-q4big')?.dataset.st ?? '', t(C('money')?.querySelector('p.sj-q4big > b'))],
        day: C('money')?.querySelector('p.sj-q4day') ? [C('money').querySelector('p.sj-q4day').dataset.st, t(C('money').querySelector('p.sj-q4day > span'))] : null, money: rows('money').map(r => [r[0].replace(/(\d)번에서/, '$1번에서'), r[1], r[2]]),
        buy: [t(C('buy')?.querySelector('p.sj-q4mid')), t(C('buy')?.querySelector('p.sj-q4day1 > span:first-child')), t(C('buy')?.querySelector('span.sj-q4co'))],
        sell: [t(C('sell')?.querySelector('p.sj-q4mid')), ...rows('sell').map(r => [r[0], r[1]])],
        lines: [...(C('line')?.querySelectorAll('ol.sj-q4ls > li.sj-q4l') ?? [])].map(li => [t(li.querySelector('.sj-q4ln > b')), t(li.querySelector('.sj-q4tag')), t(li.querySelector('b.sj-q4rv')), li.querySelector('b.sj-q4rv')?.dataset.st ?? '']),
        go: [...(m?.querySelectorAll('section.sj-q4c > a.sj-go') ?? [])].map(a => a.getAttribute('href')), more: [...(C('more')?.querySelectorAll('a.sj-q4mb') ?? [])].map(a => [t(a), a.getAttribute('href')]),
        taps: m ? Math.min(99, ...[...m.querySelectorAll('section.sj-q4c a')].map(a => a.getBoundingClientRect().height)) : 0, red: [...new Set(red)], blue: [...new Set(blue)],
        fs: shown.length ? Math.min(...shown.map(e => parseFloat(getComputedStyle(e).fontSize))) : 0, over: document.documentElement.scrollWidth - innerWidth, rec: !!document.querySelector('#su nav.sj-rec'),
        tab: [t(tab?.querySelector('span')), tab?.getAttribute('href') ?? ''], text: m?.innerText ?? ''}; });
    const fix = a => JSON.stringify(a).replace(/\s/g, '');
    check(g.has && fix(g.h2) === fix(wantW73.h2) && fix(g.big) === fix(wantW73.big) && fix(g.day) === fix(wantW73.day) && fix(g.money) === fix(wantW73.money) && fix(g.buy) === fix(wantW73.buy) && fix(g.sell) === fix(wantW73.sell) && fix(g.lines) === fix(wantW73.lines)
      && fix(g.go) === fix(wantW73.go) && fix(g.more) === fix(wantW73.more) && g.taps >= 47.5 && g.red.every(c => c === 'rgb(211, 47, 47)') && g.blue.every(c => c === 'rgb(21, 101, 192)') && g.fs >= 16.95 && g.over <= 0 && !g.rec
      && g.tab[0] === '기록' && g.tab[1] === '#/l/q' && !/%|매수|매도|추천/.test(g.text) && !errs.length,
      W + width + ' 나) 아래 탭 「기록」 = 물음 넷 쪽 — 카드 다섯 · 큰 돈 · 앞 장날보다 · 판 것 · 들고 있는 것 · 산 것 · 판 것 · 가장 많이 번 것 · 잃은 것 · 줄 일곱(「3.5프로 내리면」 · 12프로 지금 장부) = 따로 셈 · 단추 고리 · 갈래 줄 없음 · 빨강 위 · 파랑 아래 · 17 · 48 · 넘침 0',
      JSON.stringify({g: {...g, text: undefined}, want: wantW73, errs: errs.slice(0, 2)}).slice(0, 1800));
    await ctx.close();
  }
  { // 다) 영어판
    const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx); const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    await p.goto(base + '/su/?hl=en&v=' + Date.now() + '#/l/q', {waitUntil: 'networkidle'}).catch(() => {}); await p.waitForSelector('#su main.sj-page[data-page="rec4"] section.sj-q4c', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(1200);
    const e = await p.evaluate(() => { const H = /[가-힣]/, out = []; const w = document.createTreeWalker(document.getElementById('su'), NodeFilter.SHOW_TEXT); let n;
      while ((n = w.nextNode())) { const t = n.nodeValue.trim(); if (t && H.test(t) && !n.parentElement.closest('script, style, [data-proper]')) out.push(t.slice(0, 40)); }
      return {lang: document.documentElement.lang, left: out, wide: document.documentElement.scrollWidth <= innerWidth + 1, cards: document.querySelectorAll('#su section.sj-q4c').length}; });
    check(e.lang === 'en' && !e.left.length && e.wide && e.cards === 5 && !errs.length, W + '다) 영어판 #/l/q — 한국어 글 0 · 카드 다섯 · 넘침 0', JSON.stringify({lang: e.lang, left: e.left.slice(0, 6), n: e.left.length, wide: e.wide, cards: e.cards, errs: errs.slice(0, 2)}).slice(0, 900));
    await ctx.close();
  }
}
{ // 74 꾀가 회사를 찾는 셈 · 지금 방식(주문 1207-1347 · 사장님 2026-12-07(서울) 13:40 「어떻게 수학적으로 찾는지 각 꾀마다 나열을 해봐 꾀 칸에 말이야 … 지금현재 찾고 있는 방식도 꾀 탭에 지금방식에 저장 시켜줘」 · 13:47 「응」)
  //   가) 꾀 탭 #/k — 「여러 꾀가 고른 회사 보기」 바로 아래 칸 하나 · 지금 방식 = 저장소 site/su/su-way-now.js(굳힌 s36-v3 · 시험 su-way 가 su21_s36_now.py --defs 와 맞댐)
  //       걸음 넷 · 꾀마다 점수 식 서른여섯(이 검사가 따로 만든 글 · 더하면 + · 빼면 − · 이름 = 식 이름) · 꾀 이름 = 서른여섯 꾀 바탕 글 · 서랍 48 · 글 17 · 넘침 0 · 낱말 매수 · 매도 · 추천 · % 0
  //   나) 영어판 — 그 칸 한국어 0
  const W = '74 ', WN = await import(new URL('../../../site/su/su-way-now.js', import.meta.url)).then(m => m.WAY_NOW).catch(() => null);
  const eqW = k => { const m = WN?.mix?.[k]; return Array.isArray(m) && m.length ? '점수 = ' + m.map(([e, d], i) => (d === 1 ? (i ? '+ ' : '') : '− ') + (WN.eq?.[e]?.[2] ?? e)).join(' ') : ''; };
  const K74 = Array.from({length: 36}, (_, i) => 'g' + String(i + 1).padStart(2, '0')), L74 = S36C.LEARN36, G74 = await J('/su/data/su21-s36.json').catch(() => null), T74 = await J('/su/data/su21.json').catch(() => null);
  const use74 = !!G74 && G74.schema === 'su21-s36-1' && Array.isArray(G74.kinds) && G74.kinds.length === 36 && !!G74.lists && typeof G74.lists === 'object' && G74.asOf?.board === T74?.asOf?.board
    && G74.kinds.every(k => (G74.lists[k] ?? []).length === T74?.s36n?.[k]); // 쪽이 꾀 칸 자료를 쓰는 때(su-sonja.js ok36 과 같은 잣대를 따로 적음 — 같은 판 · 꾀마다 고른 수가 su21.json s36n 과 같음) · 아니면 쪽은 바탕 글(견줌 줄 없음)
  const eqN = k => { const mx = S36C.MIX36?.[k]; if (!Array.isArray(mx) || !mx.length) return ''; const ws = mx.map(x => (Number.isFinite(x?.[2]) ? x[2] : 1)), sum = ws.reduce((a, w) => a + w, 0), same = ws.every(w => Math.abs(w - ws[0]) < 1e-9);
    return '점수 = ' + mx.map(([e, d], i) => (d === 1 ? (i ? '+ ' : '') : '− ') + (S36C.EQ36?.[e]?.[2] ?? e) + (same ? '' : ' ×' + Math.max(1, Math.round(ws[i] / sum * 100)))).join(' '); }; // 새 방식 식(무게를 백으로 · 이 검사가 따로 만듦)
  const ks74 = K74.filter(k => !S36C.BY?.[k]), nL74 = ks74.filter(k => L74?.kinds?.[k] === 'learned').length, ymd74 = d => +d.slice(0, 4) + '년 ' + +d.slice(5, 7) + '월 ' + +d.slice(8, 10) + '일';
  const cmp74 = (() => { const L = use74 ? G74.lists : null, W = G74?.wayNow?.lists; if (!L || !W || G74.wayNow.rule !== 's36-v3') return null; const cs = o => new Set(Object.values(o).flatMap(x => (Array.isArray(x) ? x.map(c => String(c?.code ?? c ?? '')) : [])).filter(Boolean));
    const A = cs(L), B = cs(W), both = [...A].filter(c => B.has(c)).length; return '오늘 두 방식이 함께 고른 회사는 ' + both + '곳이에요. 새 방식만 고른 곳은 ' + (A.size - both) + '곳, 지금 방식만 고른 곳은 ' + (B.size - both) + '곳이에요.'; })(); // 지금 방식도 날마다 따로 골라 둠(주문 1207-1347 — 꾀 칸 자료 wayNow)
  const want74 = {rule: 's36-v3', saved: '2026-12-07', mc: '2000', nw: L74?.rule ?? '', total: String(L74?.total ?? ''), learned: String(nL74), h2: '꾀가 회사를 찾는 셈', lead: '365곳 가운데 꾀마다 이렇게 찾아요. 이제 새 방식으로 사요. 지금 방식도 저장해 두고 견줘요.',
    nwBox: ['새 방식', '지금 이 셈으로 사요', '지난 기록으로 200만 번 시험해서 꾀마다 셈을 골랐어요.', L74 ? ymd74(L74.from) + '부터 ' + ymd74(L74.to) + '까지의 기록이에요.' : '', ks74.length + '가지 가운데 ' + nL74 + '가지는 셈을 바꿨어요. ' + (ks74.length - nL74) + '가지는 지금 셈이 더 나아 그대로예요.',
      '사고판 양으로 고르는 다섯 꾀는 지난 기록에 사고판 양이 없어 그대로예요.', ...(cmp74 ? [cmp74] : [])],
    now: ['지금 방식', '12월 7일에 저장했어요'], steps: ['소거 열 가지로 믿을 만한 값만 남겨요.', '꾀 뜻을 일곱 쪽에서 맞대 봐요.', '흉내 내 보기를 2천 번 해서 우연이 아닌지 봐요.', '꾀 점수가 높은 곳부터 일곱 곳까지 골라요.'],
    eq: '점수 식의 이름은 365곳 안 차례예요. 더하면 클수록, 빼면 작을수록 점수가 높아요.', back: '새 방식이 더 못하면 이 방식으로 되돌릴 수 있어요.', more: '꾀마다 점수 식 서른여섯 보기',
    rows: K74.map((k, i) => [k, String(i + 1), S36C.NAME?.[k] ?? k, L74?.kinds?.[k] === 'learned' ? '셈을 바꿨어요' : '그대로예요', '새 방식 — ' + eqN(k), '지금 방식 — ' + eqW(k)])};
  const okWN = !!WN && WN.rule === 's36-v3' && WN.saved === '2026-12-07' && WN.mc?.runs * WN.mc?.paths === 2000 && WN.cut?.length === 10 && WN.angles?.length === 7 && K74.every(k => eqW(k) && eqN(k)) && L74?.total === 2000000 && (!use74 || G74.wayNow?.rule === 's36-v3'); // 쪽이 꾀 칸 자료(su21-s36.json)를 쓰면 지금 방식이 따로 고른 곳(wayNow · s36-v3)이 꼭 있어야 함 · 미리 보기는 numpy 가 없어 꾀 칸 자료를 만들지 않음(올리기는 만듦) — 그때는 쪽이 견줌 줄을 빼고 이 검사도 뺌
  for (const width of [390, 320]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx); const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    await open(p, '#/k');
    await p.waitForSelector('#su main.sj-page[data-page="kkoes"] > section.sj-kway', {timeout: 20000}).catch(() => {});
    const sm = await p.$('#su section.sj-kway details.sj-kwmore > summary'); if (sm) { await sm.click().catch(() => {}); await p.waitForTimeout(250); }
    const g = await p.evaluate(() => { const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), m = document.querySelector('#su main.sj-page[data-page="kkoes"]'), s = m?.querySelector(':scope > section.sj-kway');
      const shown = s ? [...s.querySelectorAll('*')].filter(e => e.getBoundingClientRect().height > 0 && [...e.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim())) : [];
      return {n: m ? m.querySelectorAll(':scope > section.sj-kway').length : 0, prev: s?.previousElementSibling ? [...s.previousElementSibling.classList].join('.') : '', rule: s?.dataset.rule ?? '', saved: s?.dataset.saved ?? '', mc: s?.dataset.mc ?? '',
        nw: s?.dataset.new ?? '', total: s?.dataset.total ?? '', learned: s?.dataset.learned ?? '', nwBox: (b => (b ? [t(b.querySelector('.sj-kwh > b')), t(b.querySelector('.sj-kwh > span')), ...[...b.querySelectorAll(':scope > p.sj-kweq')].map(t)] : []))(s?.querySelector(':scope > div.sj-kwnew')),
        h2: t(s?.querySelector('h2')), lead: t(s?.querySelector(':scope > p.sj-lead')), now: (b => [t(b?.querySelector('.sj-kwh > b')), t(b?.querySelector('.sj-kwh > span'))])(s?.querySelector(':scope > div.sj-kwnow:not(.sj-kwnew)')), steps: [...(s?.querySelectorAll('ol.sj-kwst > li') ?? [])].map(li => t(li.querySelector('.sj-kwst1'))),
        eq: t(s?.querySelector(':scope > div.sj-kwnow:not(.sj-kwnew) > p.sj-kweq')), back: t(s?.querySelector('p.sj-kwbk')), more: t(s?.querySelector('details.sj-kwmore > summary')), open: !!s?.querySelector('details.sj-kwmore')?.open,
        sumH: Math.round(s?.querySelector('details.sj-kwmore > summary')?.getBoundingClientRect().height ?? 0),
        rows: [...(s?.querySelectorAll('ol.sj-kwl > li.sj-kwr') ?? [])].map(li => [li.dataset.k ?? '', t(li.querySelector('.sj-kwn')), t(li.querySelector('.sj-kwk')), t(li.querySelector('.sj-kwt')), t(li.querySelector('.sj-kwf')), t(li.querySelector('.sj-kwo'))]),
        fs: shown.length ? Math.min(...shown.map(e => parseFloat(getComputedStyle(e).fontSize))) : 0, over: document.documentElement.scrollWidth - innerWidth, text: s?.innerText ?? ''}; });
    const fix = a => JSON.stringify(a);
    check(okWN && g.n === 1 && /\bsj-pkin\b/.test(g.prev) && g.rule === want74.rule && g.saved === want74.saved && g.mc === want74.mc && g.h2 === want74.h2 && g.lead === want74.lead && fix(g.now) === fix(want74.now) && fix(g.steps) === fix(want74.steps)
      && g.nw === want74.nw && g.total === want74.total && g.learned === want74.learned && fix(g.nwBox) === fix(want74.nwBox)
      && g.eq === want74.eq && g.back === want74.back && g.more === want74.more && g.open && g.sumH >= 47.5 && fix(g.rows) === fix(want74.rows) && g.fs >= 16.95 && g.over <= 0 && !/%|매수|매도|추천/.test(g.text) && !errs.length,
      W + width + ' 가) 꾀 탭 「꾀가 회사를 찾는 셈」 — 「여러 꾀가 고른 회사 보기」 바로 아래 · 새 방식(200만 번 · 배운 꾀 ' + nL74 + '가지 · 오늘 두 방식이 고른 회사 견줌) · 지금 방식(굳힌 s36-v3 · 12월 7일 저장 · 흉내 내 보기 2천 번) · 걸음 넷 · 꾀마다 새 식 · 지금 식 서른여섯(따로 만든 글) · 서랍 48 · 글 17 · 넘침 0',
      JSON.stringify({okWN, g: {...g, text: undefined, rows: g.rows.slice(0, 3)}, want: {...want74, rows: want74.rows.slice(0, 3)}, diff: g.rows.findIndex((r, i) => fix(r) !== fix(want74.rows[i])), errs: errs.slice(0, 2)}).slice(0, 1400));
    await ctx.close();
  }
  { // 나) 영어판
    const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx); const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    await p.goto(base + '/su/?hl=en&v=' + Date.now() + '#/k', {waitUntil: 'networkidle'}).catch(() => {}); await p.waitForSelector('#su section.sj-kway', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(600);
    const e = await p.evaluate(() => { const H = /[가-힣]/, out = []; const s = document.querySelector('#su section.sj-kway'); if (!s) return {has: false, left: []};
      const w = document.createTreeWalker(s, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const t = n.nodeValue.trim(); if (t && H.test(t) && !n.parentElement.closest('script, style, [data-proper], [aria-hidden="true"]')) out.push(t.slice(0, 40)); }
      return {has: true, lang: document.documentElement.lang, left: out, rows: s.querySelectorAll('li.sj-kwr').length, f1: s.querySelector('li.sj-kwr .sj-kwf')?.textContent ?? ''}; });
    check(e.has && e.lang === 'en' && !e.left.length && e.rows === 36 && /^New: Score = /.test(e.f1) && !errs.length, W + '나) 영어판 #/k 「꾀가 회사를 찾는 셈」 — 한국어 0 · 점수 식 서른여섯 · 「New: Score =」', JSON.stringify({...e, errs: errs.slice(0, 2)}).slice(0, 500));
    await ctx.close();
  }
}
{ // 75 날마다 두 방식이 고른 회사(주문 1207-1847 · 사장님 2026-12-07(서울) 18:47 「응」 — 물음 「다음으로 꾀 탭에서 두 방식이 날마다 고른 회사를 볼 수 있게 할까요?」의 답)
  //   가) 꾀 탭 「꾀가 회사를 찾는 셈」 안 지금 방식 칸 바로 아래 · 정산 자료 noon(새 방식) · noonW(지금 방식) — 같은 때 값인 날만 · 새 날 먼저 · 함께 · 새 방식만 · 지금 방식만 · 꾀 셋 이상 수 · 서랍 회사 이름(가나다) · 날이 없으면 기다림 글 · 글 17 · 넘침 0
  //   나) 영어판 — 그 칸 한국어 0(회사 이름은 data-proper)
  const W = '75 ', D75 = await J('/su/data/su21-settle.json').catch(() => null), DY = /^\d{4}-\d{2}-\d{2}$/, KR75 = /^g(0[1-9]|[12]\d|3[0-6])$/;
  const need75 = Number.isInteger(D75?.buy5?.next?.need) ? D75.buy5.next.need : 3, NWK = ['영', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
  const cnt75 = g => { const m = new Map(); for (const [k, cs] of Object.entries(g && typeof g === 'object' ? g : {})) if (KR75.test(k) && Array.isArray(cs)) for (const c of new Set(cs.map(String))) if (/^[0-9A-Z]{6}$/.test(c)) m.set(c, (m.get(c) ?? 0) + 1); return m; };
  const nm75 = c => (Array.isArray(D75?.co?.[c]) && typeof D75.co[c][0] === 'string' && D75.co[c][0].trim() ? D75.co[c][0].trim() : c);
  const hmK = hm => { const m = /^(\d{2}):(\d{2})$/.exec(String(hm ?? '')); if (!m) return ''; const H = +m[1], M = +m[2]; return (H < 12 ? '오전 ' : '오후 ') + (H % 12 || 12) + '시' + (M ? ' ' + M + '분' : ''); };
  const N75 = D75?.noon ?? {}, W75 = D75?.noonW ?? {};
  const noonWOk = !D75?.noonW || Object.entries(D75.noonW).every(([d, r]) => DY.test(d) && d >= '2026-12-08' && r && /^14:[0-5]\d$/.test(String(r.hm ?? '')) && N75[d]?.hm === r.hm && r.g && Object.entries(r.g).every(([k, cs]) => KR75.test(k) && Array.isArray(cs) && cs.length && cs.every(c => /^[0-9A-Z]{6}$/.test(String(c)))));
  const days75 = Object.keys(W75).filter(d => DY.test(d) && N75[d] && N75[d].hm === W75[d]?.hm).sort().reverse();
  const want75 = days75.map(d => { const a = cnt75(N75[d].g), b = cnt75(W75[d].g), both = [...a.keys()].filter(c => b.has(c)), on = [...a.keys()].filter(c => !b.has(c)), ow = [...b.keys()].filter(c => !a.has(c)), buy = m => [...m.values()].filter(n => n >= need75).length;
    const wd = WDm[new Date(d + 'T00:00:00Z').getUTCDay()], names = cs => cs.map(nm75).sort((x, y) => x.localeCompare(y, 'ko')).join(', ');
    return {day: d, d: +d.slice(5, 7) + '월 ' + +d.slice(8, 10) + '일(' + wd + ') ' + hmK(N75[d].hm), c: '함께 고른 곳 ' + both.length + '곳 · 새 방식만 ' + on.length + '곳 · 지금 방식만 ' + ow.length + '곳',
      b: '꾀 ' + (NWK[need75] ?? need75) + ' 이상이 함께 고른 곳은 새 방식 ' + buy(a) + '곳, 지금 방식 ' + buy(b) + '곳이에요.',
      g: [['new', '새 방식만 고른 회사 ' + on.length + '곳', on.length ? names(on) : '없어요'], ['now', '지금 방식만 고른 회사 ' + ow.length + '곳', ow.length ? names(ow) : '없어요'], ['both', '함께 고른 회사 ' + both.length + '곳', both.length ? names(both) : '없어요']]}; });
  // 다) 늘고 준 돈(주문 1207-2030 · 사장님 2026-12-07(서울) 20:30 「응」) — 정산 자료 wayVs(su21_settle.mjs wayVsOf = way_compare.mjs 같은 법) · 날마다 두 줄 · 모두 칸(100원 말) · 셈 꼴(늘고 준 돈 = 값 − 산 돈 · 모두 = 날마다 합) · 값이 오기 전 날은 기다림 글
  const V75 = D75?.wayVs && D75.wayVs.rule === 'wayvs-v1' && D75.wayVs.days && typeof D75.wayVs.days === 'object' ? D75.wayVs : null, w100c = r => (100 * (1 + r)).toFixed(1).replace(/\.0$/, '') + '원';
  const okX = X => !!X && [X.lots, X.miss, X.up, X.down].every(Number.isInteger) && [X.cost, X.value, X.gain].every(Number.isFinite) && Math.abs(X.gain - (X.value - X.cost)) <= 1;
  const vKs = V75 ? Object.keys(V75.days).sort() : [], vsOk = !D75?.wayVs || (!!V75 && DY.test(V75.at ?? '') && vKs.every(d => days75.includes(d) && d <= V75.at && okX(V75.days[d].new) && okX(V75.days[d].now)) && Number.isInteger(V75.all?.n) && V75.all.n === vKs.length
    && okX(V75.all.new) && okX(V75.all.now) && ['new', 'now'].every(m => V75.all[m].lots === vKs.reduce((a, d) => a + V75.days[d][m].lots, 0) && Math.abs(V75.all[m].gain - vKs.reduce((a, d) => a + V75.days[d][m].gain, 0)) <= vKs.length));
  const vsT = (key, X, all = false) => { const label = key === 'new' ? '새 방식으로 산 곳은' : '지금 방식이었다면';
    return !X || (!(X.lots > 0) && X.miss > 0) ? label + ' 값이 아직 없어요' : !(X.lots > 0) ? (key === 'new' ? '새 방식으로 산 곳은 없어요' : '지금 방식이었다면 산 곳이 없어요') : label + ' ' + movedM(X.gain) + (all && X.cost > 0 ? ' · 100원이 ' + w100c(X.value / X.cost - 1) + '이 됐어요' : ''); };
  const vsSt = X => (!X || !(X.lots > 0) ? 'none' : Math.round(X.gain) > 0 ? 'up' : Math.round(X.gain) < 0 ? 'dn' : 'eq');
  const vsRow = d => (V75?.days?.[d] ? {v: [[vsSt(V75.days[d].new), vsT('new', V75.days[d].new)], [vsSt(V75.days[d].now), vsT('now', V75.days[d].now)]], w: ''} : {v: [], w: '장이 끝난 뒤 늘고 준 돈을 셈해요.'});
  const vsAll = V75 && V75.all.n > 0 ? {h: mdM(vKs[0]) + '부터 ' + mdM(V75.at) + '까지 모두', v: [[vsSt(V75.all.new), vsT('new', V75.all.new, true)], [vsSt(V75.all.now), vsT('now', V75.all.now, true)]]} : null;
  for (const width of [390, 320]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx); const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    await open(p, '#/k');
    await p.waitForSelector('#su main.sj-page[data-page="kkoes"] > section.sj-kway', {timeout: 20000}).catch(() => {});
    await p.evaluate(() => { for (const d of document.querySelectorAll('#su section.sj-kway div.sj-kwdays details')) d.open = true; });
    await p.waitForTimeout(200);
    const g = await p.evaluate(() => { const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), s = document.querySelector('#su main.sj-page[data-page="kkoes"] > section.sj-kway'), b = s?.querySelector(':scope > div.sj-kwdays');
      const shown = b ? [...b.querySelectorAll('*')].filter(e => e.getBoundingClientRect().height > 0 && [...e.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim())) : [];
      return {n: s ? s.querySelectorAll(':scope > div.sj-kwdays').length : 0, prev: b?.previousElementSibling ? [...b.previousElementSibling.classList].join('.') : '', next: b?.nextElementSibling ? [...b.nextElementSibling.classList].join('.') : '',
        h: [t(b?.querySelector(':scope > .sj-kwh > b')), t(b?.querySelector(':scope > .sj-kwh > span'))], lead: t(b?.querySelector(':scope > p.sj-kweq')), none: t(b?.querySelector(':scope > p.sj-kwdnone')),
        vs: t(b?.querySelector(':scope > p.sj-kwdvs')), all: (x => (x ? {h: t(x.querySelector('.sj-kwdd')), v: [...x.querySelectorAll('p.sj-kwdv')].map(e => [e.dataset.st ?? '', t(e.querySelector(':scope > span'))])} : null))(b?.querySelector(':scope > div.sj-kwdall')),
        rows: [...(b?.querySelectorAll('ol.sj-kwdl > li.sj-kwd') ?? [])].map(li => ({day: li.dataset.day ?? '', d: t(li.querySelector('.sj-kwdd')), c: t(li.querySelector('.sj-kwdc')), b: t(li.querySelector('.sj-kwdb')), v: [...li.querySelectorAll(':scope > p.sj-kwdv')].map(e => [e.dataset.st ?? '', t(e.querySelector(':scope > span'))]), w: t(li.querySelector(':scope > p.sj-kwdw')),
          g: [...li.querySelectorAll('details.sj-kwdx > p.sj-kwdg')].map(x => [x.dataset.g ?? '', t(x.querySelector('b')), t(x.querySelector('.sj-kwdn'))]), proper: [...li.querySelectorAll('.sj-kwdn')].every(x => x.textContent === '없어요' || x.hasAttribute('data-proper')),
          sumH: Math.round(li.querySelector('details.sj-kwdx > summary')?.getBoundingClientRect().height ?? 0)})),
        fs: shown.length ? Math.min(...shown.map(e => parseFloat(getComputedStyle(e).fontSize))) : 0, over: document.documentElement.scrollWidth - innerWidth, text: b?.innerText ?? ''}; });
    const fix = a => JSON.stringify(a), rowsW = want75.map(r => ({day: r.day, d: r.d, c: r.c, b: r.b, g: r.g}));
    check(!!D75 && noonWOk && g.n === 1 && /\bsj-kwnow\b/.test(g.prev) && !/\bsj-kwnew\b/.test(g.prev) && /\bsj-kwmore\b/.test(g.next) && fix(g.h) === fix(['날마다 두 방식이 고른 회사', '오후 2시 고르기'])
      && g.lead === '오후 2시에 두 방식이 고른 회사를 날마다 적어요. 사는 것은 새 방식이에요. 지금 방식은 적기만 해요.' && (days75.length ? g.none === '' : g.none === '12월 8일 오후 2시부터 날마다 적어요.')
      && fix(g.rows.map(r => ({day: r.day, d: r.d, c: r.c, b: r.b, g: r.g}))) === fix(rowsW) && g.rows.every(r => r.proper && r.sumH >= 47.5) && g.fs >= 16.95 && g.over <= 0 && !/%|매수|매도|추천/.test(g.text) && !errs.length
      && vsOk && g.vs === (days75.length ? '산 곳은 꾀마다 10주씩 그날 오후 3시 바로 전 값에 산 것으로 쳐요. 두 방식 모두 팔지 않고 마지막 값으로 맞대요.' : '') && fix(g.all) === fix(vsAll) && fix(g.rows.map(r => ({v: r.v, w: r.w}))) === fix(days75.map(vsRow)),
      W + width + ' 가) 꾀 탭 「날마다 두 방식이 고른 회사」 — 지금 방식 칸 바로 아래 · 같은 때 값인 날 ' + days75.length + '날 · 새 날 먼저 · 함께 · 새 방식만 · 지금 방식만 · 꾀 셋 이상 · 서랍 회사 이름(가나다 · data-proper) · 서랍 48 · 글 17 · 넘침 0 · 다) 늘고 준 돈(날마다 두 줄 · 모두 칸 · 셈 꼴)',
      JSON.stringify({noonWOk, vsOk, days: days75.length, vs: {all: vsAll, row0: days75.length ? vsRow(days75[0]) : null}, g: {...g, text: undefined, rows: g.rows.slice(0, 1)}, want: rowsW.slice(0, 1), errs: errs.slice(0, 2)}).slice(0, 1400));
    await ctx.close();
  }
  { // 나) 영어판
    const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx); const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    await p.goto(base + '/su/?hl=en&v=' + Date.now() + '#/k', {waitUntil: 'networkidle'}).catch(() => {}); await p.waitForSelector('#su section.sj-kway div.sj-kwdays', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(600);
    await p.evaluate(() => { for (const d of document.querySelectorAll('#su section.sj-kway div.sj-kwdays details')) d.open = true; }); await p.waitForTimeout(300);
    const e = await p.evaluate(() => { const H = /[가-힣]/, out = []; const b = document.querySelector('#su section.sj-kway div.sj-kwdays'); if (!b) return {has: false, left: []};
      const w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const t = n.nodeValue.trim(); if (t && H.test(t) && !n.parentElement.closest('script, style, [data-proper], [aria-hidden="true"]')) out.push(t.slice(0, 40)); }
      return {has: true, lang: document.documentElement.lang, left: out, h: b.querySelector('.sj-kwh > b')?.textContent ?? ''}; });
    check(e.has && e.lang === 'en' && !e.left.length && e.h === 'Companies the two methods picked each day' && !errs.length, W + '나) 영어판 #/k 「날마다 두 방식이 고른 회사」 — 한국어 0(회사 이름 data-proper 밖)', JSON.stringify({...e, errs: errs.slice(0, 2)}).slice(0, 500));
    await ctx.close();
  }
}
{ // 76 칸(주문 1208-0056 · 사장님 2026-12-08(서울) 00:56 「탭을 하나더 만들어 … 칸 이라고 이름을 정해! … 11월13일부터 … 지금 변경하는 기준으로 … 날짜별 수익율 … 종합값 … 교차검증 1만번해서 계산이 정확한지 확인해」 · 01:12 「응」)
  //   파는 법 = 주문 1208-0100(9시 → 한 시간마다 → 장 끝 · ① 산 값보다 12프로 아래 ② 오른 뒤 가장 높았던 값보다 5프로 아래 → 그때 같은 회사 다른 꾀 산 셈도 모두 ③ 정한 날 9시 ④ 내릴 것 같다)
  //   가) 자료 su/data/su21-kan.json — 꾀 산 셈마다 이 검사가 처음부터 따로 다시 셈(장날 = 정산 자료 sell.px.d · 마지막 값 = sell.px · 9시 값 = 칸 o9(12월 4일부터는 sell.op 와 같음) · 한 시간 값 = 칸 hr) → 모두 팔기도 따로
  //       → 날마다 산 돈 · 값 · 판 수 · 지금 장부 값 · 산 날마다 · 합친 값 · 판 까닭 수 = 따로 셈
  //   나) 1만 번 맞댐 — 지어낸 값(씨앗 고정)으로 칸 셈(su_kan.mjs kanOne · su21_settle.mjs allSell)과 이 검사 셈이 모두 같음
  //   다) 기록 탭 「칸」(#/l/k · 390 · 320) — 갈래 줄 열째 켜짐 · 맨 위 두 칸 · 한 줄 견줌 · 날마다 줄 · 산 날마다 줄 · 판 까닭 · 이렇게 셌어요 = 따로 셈 · 빨강 위 · 파랑 아래 · 글 17 · 넘침 0 · 「%」 0
  //   라) 영어판 — 한국어 0 · 넘침 0
  const W = '76 ', K = await J('/su/data/su21-kan.json').catch(() => null), D = await J('/su/data/su21-settle.json').catch(() => null);
  const KR = /^g(0[1-9]|[12]\d|3[0-6])$/, DAYR = /^\d{4}-\d{2}-\d{2}$/, CUT = 88, DROP = 5, FROM = '2026-11-13', OPF = '2026-12-04', q = D?.qty ?? 10;
  /** 산 셈 하나 따로 셈 — I = {td 장날, i0, buy, n, at0, cl(j) 마지막 값, o9(d), tk(d) [[때, 값]]} → 판 셈 | 들고 있음(칸 셈과 같은 꼴) */
  const refWalk = I => {
    const {td, i0, buy, n, at0} = I; if (i0 == null || !(buy > 0) || !(n >= 1)) return null;
    let pk = buy, due = false, last = null; // last = [날, 값, 며칠째]
    const obs = (d, k, hm, v) => { if (!(v > 0)) return null; last = [d, v, k]; if (v * 100 <= buy * CUT) return ['c', d, v, k, hm]; if (pk > buy && v * 100 <= pk * (100 - DROP)) return ['t', d, v, k, hm]; pk = Math.max(pk, v); return null; };
    const list = (j, after) => [...I.tk(td[j]).filter(([hm]) => !after || hm > after).map(([hm, v]) => [hm, v]), ['15:30', I.cl(j)]];
    if (at0) for (const [hm, v] of list(i0, '14:59')) { const r = obs(td[i0], 0, hm, v); if (r) return r; }
    for (let j = i0 + 1; j < td.length; j++) {
      const d = td[j], k = j - i0, o = I.o9(d); if (k >= n) due = true;
      if (due && o > 0) return ['d', d, o, k, '09:00'];
      if (due && d < OPF) { for (const [hm, v] of I.tk(d)) { const r = obs(d, k, hm, v); if (r) return r; } const c = I.cl(j); if (c > 0) return ['d', d, c, k, '15:30']; continue; }
      if (!due) { const r = obs(d, k, '09:00', o); if (r) return r; }
      for (const [hm, v] of list(j, null)) { const r = obs(d, k, hm, v); if (r) return r; }
    }
    const L = last ?? [td[i0], buy, 0];
    return due ? ['h', L[0], L[1], L[2], null, 'd'] : ['h', L[0], L[1], L[2]];
  };
  /** 모두 팔기 따로 셈 — P = [{code, at: 산 때 '날 HH:MM', x}] → [새 판 셈들, 함께 판 차례들] */
  const refAll = (P, from) => {
    const xs = P.map(p => p.x), af = [], key = x => x[1] + ' ' + (x[4] ?? '15:30');
    const order = xs.map((x, i) => i).filter(i => Array.isArray(xs[i]) && xs[i][0] === 't' && xs[i][1] >= from).sort((a, b) => (key(xs[a]) < key(xs[b]) ? -1 : key(xs[a]) > key(xs[b]) ? 1 : a - b)), orig = xs.slice();
    for (const i of order) {
      if (xs[i] !== orig[i]) continue;
      const T = key(xs[i]);
      P.forEach((p, j) => { if (j === i || p.code !== P[i].code || !Array.isArray(xs[j]) || !(p.at < T)) return; const y = xs[j]; if (y[0] !== 'h' && !(key(y) > T)) return;
        xs[j] = ['t', xs[i][1], xs[i][2], p.td.indexOf(xs[i][1]) - p.td.indexOf(p.d0), xs[i][4]]; af.push(j); });
    }
    return [xs, af];
  };
  // 가) 자료
  const PXd = Array.isArray(D?.sell?.px?.d) ? D.sell.px.d : [], LV = D?.live?.day ?? null, LVin = !!LV && ['op', 'p3'].some(k => Object.values(D?.sell?.[k] ?? {}).some(m => m?.[LV] != null));
  const td = PXd.filter(d => !(d === LV && !LVin)), tdI = new Map(td.map((d, i) => [d, i])), pxI = new Map(PXd.map((d, i) => [d, i]));
  const cl = (code, d) => { const v = D?.sell?.px?.c?.[code]?.[pxI.get(d)]; return d !== LV && v > 0 ? v : null; };
  const hrOf = (code, d) => { const hs = K?.hr?.d?.[d] ?? [], vs = K?.hr?.c?.[code]?.[d] ?? []; return hs.map((hm, j) => [hm, vs[j]]).filter(([, v]) => v > 0); };
  const okShape = !!K && !!D && K.schema === 'su21-kan-1' && K.rule === 'kan-v1' && K.from === FROM && JSON.stringify(K.sell) === JSON.stringify({cut: 88, drop: 5, all: true, open: '09:00', close: '15:30', buy: '14:59', opFrom: OPF})
    && Array.isArray(K.s) && K.s.length === (D.buys?.length ?? -1) && Array.isArray(K.days) && ['c', 'v', 'rv', 'ns', 'rns'].every(k => Array.isArray(K[k]) && K[k].length === K.days.length);
  const bad = [], P = [], idx = [];
  let n9 = 0;
  (D?.buys ?? []).forEach((b, i) => {
    const kind = D.kinds?.[b?.[1]], n = D.sell?.days?.[kind];
    if (!Array.isArray(b) || !KR.test(kind ?? '') || !(b[0] >= FROM) || !(n >= 1)) { if (K?.s?.[i] != null) bad.push('꾀 아닌 셈 ' + i); return; }
    const pre = K?.s?.[i], isV = Array.isArray(pre) && (pre[0] === 'v' || pre[5] === 'v');
    const x = isV ? pre : refWalk({td, i0: tdI.get(b[0]), buy: b[3], n, at0: b[4] === '14:59', cl: j => cl(b[2], td[j]), o9: d => (K?.o9?.[b[2]]?.[d] > 0 ? K.o9[b[2]][d] : null), tk: d => hrOf(b[2], d)});
    P.push({code: b[2], d0: b[0], at: b[0] + ' ' + (b[4] ?? '15:30'), x, td}); idx.push(i);
  });
  for (const [code, m] of Object.entries(K?.o9 ?? {})) for (const [d, v] of Object.entries(m)) { n9++; if (d >= OPF && D?.sell?.op?.[code]?.[d] !== v) bad.push('9시 값 ' + code + ' ' + d); }
  for (const [code, m] of Object.entries(D?.sell?.op ?? {})) for (const d of Object.keys(m)) if (d <= (K?.to ?? '') && m[d] > 0 && K?.o9?.[code]?.[d] == null && idx.some(i => { const x = K?.s?.[i]; return D.buys[i][2] === code && D.buys[i][0] < d && Array.isArray(x) && (x[0] === 'h' || x[1] >= d); })) bad.push('9시 값 빠짐 ' + code + ' ' + d);
  const [xs, af] = refAll(P, FROM);
  xs.forEach((w, k) => { const i = idx[k], x = K?.s?.[i]; const same = Array.isArray(x) && Array.isArray(w) && (x[0] === 'h' ? w[0] === 'h' && x[1] === w[1] && x[2] === w[2] && x[3] === w[3] && (x[5] ?? null) === (w[5] ?? null) : JSON.stringify(x) === JSON.stringify(w)); if (!same) bad.push('따로 셈 ' + i + ' ' + JSON.stringify([x, w]).slice(0, 140)); });
  const afOk = JSON.stringify([...(K?.af ?? [])].sort((a, b) => a - b)) === JSON.stringify(af.map(k => idx[k]).sort((a, b) => a - b));
  // 날마다 · 산 날마다 · 합친 값(따로 센 판 셈 xs 로)
  const series = sel => { const out = {days: [], c: [], v: [], ns: []}, last = new Map();
    for (const t of td) { let c = 0, v = 0, m = 0, ns = 0; idx.forEach((i, k) => { const b = D.buys[i], x = sel(k, i); if (!Array.isArray(x) || b[0] > t) return; const p = cl(b[2], t); if (p) last.set(k, p); const sold = x[0] !== 'h' && x[1] <= t; c += b[3] * q; v += (sold ? x[2] : last.get(k) ?? b[3]) * q; m++; if (x[0] !== 'h' && x[1] === t) ns++; });
      if (m) { out.days.push(t); out.c.push(Math.round(c)); out.v.push(Math.round(v)); out.ns.push(ns); } } return out; };
  const SK = series(k => xs[k]), SR = series((k, i) => D.sell?.s?.[i]);
  const endV = (x, i) => { const b = D.buys[i]; if (x[0] !== 'h') return x[2]; let v = null; for (const t of td) if (t >= b[0] && cl(b[2], t)) v = cl(b[2], t); return v ?? b[3]; };
  const byM = new Map(), cnt = {n: 0, nd: 0, nc: 0, nt: 0, na: af.length, nv: 0, nh: 0}, rc = {nd: 0, nc: 0, nt: 0, nv: 0, nh: 0}, KEYN = {d: 'nd', c: 'nc', t: 'nt', v: 'nv', h: 'nh'};
  idx.forEach((i, k) => { const b = D.buys[i], x = xs[k], y = D.sell?.s?.[i]; if (!Array.isArray(x) || !Array.isArray(y)) return; const r = byM.get(b[0]) ?? (byM.set(b[0], [b[0], 0, 0, 0, 0]), byM.get(b[0]));
    r[1]++; r[2] += b[3] * q; r[3] += endV(x, i) * q; r[4] += endV(y, i) * q; cnt.n++; cnt[KEYN[x[0]]]++; rc[KEYN[y[0]]]++; });
  const byW = [...byM.values()].sort((a, b) => a[0].localeCompare(b[0])).map(r => [r[0], r[1], Math.round(r[2]), Math.round(r[3]), Math.round(r[4])]);
  const Lz = SK.days.length - 1, totW = Lz >= 0 ? {c: SK.c[Lz], v: SK.v[Lz], rv: SR.v[Lz], ...cnt, r: rc} : null;
  const serOk = okShape && JSON.stringify([K.days, K.c, K.v, K.ns]) === JSON.stringify([SK.days, SK.c, SK.v, SK.ns]) && JSON.stringify([K.rv, K.rns]) === JSON.stringify([SR.v, SR.ns]) && JSON.stringify(K.by) === JSON.stringify(byW) && JSON.stringify(K.tot) === JSON.stringify(totW);
  check(okShape && !bad.length && afOk && serOk && idx.length > 0 && K.days[0] === FROM,
    W + '가) 칸 자료 — 꾀 산 셈 ' + idx.length + '번을 따로 처음부터 다시 셈(새 파는 법 · 모두 팔기 ' + af.length + '번 · 9시 값 ' + n9 + '개) · 날마다 ' + SK.days.length + '장날 · 산 날마다 ' + byW.length + '날 · 합친 값 · 지금 장부 = 따로 셈',
    JSON.stringify({okShape, bad: bad.slice(0, 4), nbad: bad.length, afOk, af: [K?.af?.length, af.length], serOk, tot: [K?.tot, totW], d: [K?.days?.length, SK.days.length], by0: [K?.by?.[0], byW[0]]}).slice(0, 1400));
  R.m.kan = {n: idx.length, af: af.length, days: SK.days.length, bad: bad.length, tot: totW};
  // 나) 1만 번 맞댐 — 씨앗 고정 지어낸 값(같은 회사 여럿 · 3시 바로 전에 산 것 · 9시 값이 없는 날 · 값이 빠진 때 · 옛 날과 새 날)
  { let seed = 20261208; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1)), HMS = ['10:01', '10:31', '11:01', '12:01', '13:01', '14:01', '14:31', '15:01', '15:21'];
    let nMis = 0, nPos = 0, nT = 0, nA = 0; const mis = [];
    for (let z = 0; z < 10000; z++) {
      const nd = ri(4, 18), d0 = Date.UTC(2026, 10, ri(16, 30)), tdz = Array.from({length: nd}, (_, j) => new Date(d0 + j * 864e5).toISOString().slice(0, 10)), nc = ri(1, 3);
      const C = Array.from({length: nc}, (_, c) => { const code = String(100000 + c), px = {}, o9 = {}, tk = {}; let v = ri(1000, 60000);
        for (const d of tdz) { const step = () => { v = Math.max(50, Math.round(v * (1 + (rnd() - 0.5) * 0.12))); return v; };
          if (rnd() < 0.75) o9[d] = step(); const hs = HMS.filter(() => rnd() < 0.4); if (hs.length) tk[d] = hs.map(hm => [hm, rnd() < 0.08 ? null : step()]); if (rnd() < 0.93) px[d] = step(); }
        return {code, px, o9, tk}; });
      const buys = [], s = [], Pz = [], atz = new Map(tdz.map((d, j) => [d, j]));
      for (let m = ri(1, 6); m > 0; m--) { const c = C[ri(0, nc - 1)], j0 = ri(0, nd - 2), at0 = rnd() < 0.5, bp = c.px[tdz[j0]] ?? ri(1000, 60000), n = ri(1, 9);
        const tkA = Object.fromEntries(Object.entries(c.tk).map(([d, L]) => [d, L.filter(([, v]) => v > 0)]));
        buys.push([tdz[j0], 0, c.code, bp, at0 ? '14:59' : '15:30']); s.push(kanOne(c.px, c.o9, tkA, tdz, j0, bp, n, at0));
        Pz.push({code: c.code, d0: tdz[j0], at: tdz[j0] + ' ' + (at0 ? '14:59' : '15:30'), td: tdz, x: refWalk({td: tdz, i0: j0, buy: bp, n, at0, cl: j => (c.px[tdz[j]] > 0 ? c.px[tdz[j]] : null), o9: d => (c.o9[d] > 0 ? c.o9[d] : null), tk: d => tkA[d] ?? []})}); }
      const afE = allSell(buys, s, atz, tdz[0]), [xr, afR] = refAll(Pz, tdz[0]); nPos += s.length; nT += s.filter(x => x?.[0] === 't').length; nA += afE.length;
      const same = s.every((x, j) => JSON.stringify(x) === JSON.stringify(xr[j])) && JSON.stringify([...afE].sort((a, b) => a - b)) === JSON.stringify([...afR].sort((a, b) => a - b));
      if (!same) { nMis++; if (mis.length < 2) mis.push({z, s, xr, afE, afR}); }
    }
    check(nMis === 0 && nPos > 30000 && nT > 1000 && nA > 100, W + '나) 1만 번 맞댐 — 지어낸 값 1만 판(산 셈 ' + nPos + '번 · 높은 값에서 판 것 ' + nT + ' · 모두 팔기 ' + nA + ')에서 칸 셈과 이 검사 셈이 모두 같음',
      JSON.stringify({nMis, nPos, nT, nA, mis}).slice(0, 1400));
    R.m.kan.xv = {n: 10000, mis: nMis, pos: nPos, t: nT, a: nA};
  }
  // 다) 화면
  const w100M = (v, c) => '100원이 ' + (100 * (1 + (v / c - 1))).toFixed(1).replace(/\.0$/, '') + '원', wk = d => '일월화수목금토'[new Date(d + 'T00:00:00Z').getUTCDay()], dayM = d => +d.slice(5, 7) + '월 ' + +d.slice(8, 10) + '일(' + wk(d) + ')';
  for (const width of [390, 320]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx); const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    await open(p, '#/l/k'); await p.waitForSelector('#su main.sj-page[data-page="kan"] section.sj-kan', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(400);
    const g = await p.evaluate(() => { const t = e => [...(e?.childNodes ?? [])].filter(n => !(n.nodeType === 1 && n.getAttribute('aria-hidden') === 'true')).map(n => n.textContent).join(' ').replace(/\s+/g, ' ').trim(), M = document.querySelector('#su main.sj-page[data-page="kan"]'), col = e => (e ? getComputedStyle(e).color : '');
      const shown = [...(M?.querySelectorAll('p, b, span, h1, h2, li') ?? [])].filter(e => e.getClientRects().length && t(e) && !e.closest('[aria-hidden="true"]'));
      return {has: !!M, h1: t(M?.querySelector('h1')), on: [...document.querySelectorAll('#su nav.sj-rec a.sj-recb[aria-current="page"]')].map(t), lead: t(M?.querySelector('section.sj-kan .sj-c6lead')),
        twd: [...(M?.querySelectorAll('section.sj-kan p.sj-twd') ?? [])].map(t), cards: [...(M?.querySelectorAll('section.sj-kan li.sj-kanc') ?? [])].map(li => ({m: li.dataset.m, g: li.dataset.g, st: li.dataset.st, big: t(li.querySelector('.sj-c6v b')), l: [...li.querySelectorAll('p.sj-c6k')].map(t), c: col(li.querySelector('.sj-c6v b'))})),
        rows: [...(M?.querySelectorAll('ol.sj-kanl > li.sj-kanr') ?? [])].map(li => ({d: li.dataset.d, v: li.dataset.v, c: li.dataset.c, rv: li.dataset.rv, ns: li.dataset.ns, tx: [...li.querySelectorAll(':scope > p')].map(t), st: [...li.querySelectorAll('.sj-res')].map(e => [e.dataset.st, col(e.querySelector('b, span:last-child'))])})),
        by: [...(M?.querySelectorAll('ol.sj-kanbl > li.sj-kanb') ?? [])].map(li => ({d: li.dataset.d, n: li.dataset.n, c: li.dataset.c, v: li.dataset.v, rv: li.dataset.rv, tx: [...li.querySelectorAll(':scope > p')].map(t)})),
        why: [...(M?.querySelectorAll('ul.sj-kanwl > li') ?? [])].map(li => [li.dataset.f, t(li.querySelector('.sj-q4rl')), t(li.querySelector('.sj-q4rv'))]), how: [...(M?.querySelectorAll('section.sj-kanh p.sj-note') ?? [])].map(t),
        fs: shown.length ? Math.min(...shown.map(e => parseFloat(getComputedStyle(e).fontSize))) : 0, over: document.documentElement.scrollWidth - innerWidth, text: M?.innerText ?? ''}; });
    const T = K?.tot, gK = T ? T.v - T.c : 0, gR = T ? T.rv - T.c : 0, RED = 'rgb(211, 47, 47)', BLUE = 'rgb(21, 101, 192)', stC = v => (Math.round(v) > 0 ? 'up' : Math.round(v) < 0 ? 'dn' : 'eq');
    const sold = r => r.nd + r.nc + r.nt + r.nv, lead = Math.round(gK - gR) === 0 ? '두 셈이 같아요.' : '새 파는 법이 지금 장부보다 ' + wonM(Math.abs(gK - gR)) + (gK > gR ? ' 더 많아요.' : ' 더 적어요.');
    const cardW = T ? [['kan', T.v, sold(T), T.nh], ['real', T.rv, sold(T.r), T.r.nh]].map(([m, v, ns, nh]) => ({m, g: String(Math.round(v - T.c)), st: stC(v - T.c), big: movedM(v - T.c), l: [w100M(v, T.c), '산 돈 ' + wonM(T.c), '판 돈과 남은 것 ' + wonM(v), ns.toLocaleString('ko-KR') + '번 팔았어요', nh.toLocaleString('ko-KR') + '번 들고 있어요']})) : [];
    const rowsW = SK.days.map((d, i) => [d, i]).reverse().map(([d, i]) => { const gi = SK.v[i] - SK.c[i], dg = i ? gi - (SK.v[i - 1] - SK.c[i - 1]) : null;
      return {d, v: String(SK.v[i]), c: String(SK.c[i]), rv: String(SR.v[i]), ns: String(SK.ns[i]), tx: [dayM(d), w100M(SK.v[i], SK.c[i]), movedM(gi), ...(dg == null ? [] : ['그날 ' + movedM(dg)]), SK.ns[i].toLocaleString('ko-KR') + '번 팔았어요', '지금 장부 ' + w100M(SR.v[i], SK.c[i])]}; });
    const byW2 = [...byW].reverse().map(([d, n, c, v, rv]) => ({d, n: String(n), c: String(c), v: String(v), rv: String(rv), tx: [dayM(d), n.toLocaleString('ko-KR') + '번 샀어요', w100M(v, c), '지금 장부 ' + w100M(rv, c)]}));
    const whyW = T ? [['d', '정한 날에 판 것', T.nd], ['c', '12프로 내려 판 것', T.nc], ['t', '가장 높은 값에서 5프로 내려 판 것', T.nt], ['a', '그 가운데 함께 판 것', T.na], ['v', '「내릴 것 같다」로 판 것', T.nv], ['h', '들고 있는 것', T.nh]].map(([f, l, n]) => [f, l, n.toLocaleString('ko-KR') + '번']) : [];
    const colOk = g.cards.every(c => c.st === 'eq' || c.c === (c.st === 'up' ? RED : BLUE)) && g.rows.every(r => r.st.every(([st, c]) => st === 'eq' || c === (st === 'up' ? RED : BLUE)));
    const fix = a => JSON.stringify(a);
    check(g.has && g.h1 === '칸' && fix(g.on) === fix(['칸']) && g.lead === lead && fix(g.twd) === fix(SK.days.length ? [dayM(SK.days[0]) + '부터 셌어요', dayM(SK.days[SK.days.length - 1]) + '까지 셌어요'] : [])
      && fix(g.cards.map(c => ({m: c.m, g: c.g, st: c.st, big: c.big, l: c.l}))) === fix(cardW) && fix(g.rows.map(r => ({d: r.d, v: r.v, c: r.c, rv: r.rv, ns: r.ns, tx: r.tx}))) === fix(rowsW) && fix(g.by.map(r => ({d: r.d, n: r.n, c: r.c, v: r.v, rv: r.rv, tx: r.tx}))) === fix(byW2)
      && fix(g.why) === fix(whyW) && g.how.length === 7 && g.how[0] === '11월 13일부터 꾀가 산 것을 모두 다시 셌어요.' && colOk && g.fs >= 16.95 && g.over <= 0 && !/%|매수|매도|추천/.test(g.text) && !errs.length,
      W + width + ' 다) 기록 탭 「칸」 — 갈래 줄 「칸」 켜짐 · 맨 위 두 칸(새 파는 법으로 · 지금 장부) · 한 줄 견줌 · 날마다 ' + rowsW.length + '줄(새 날 먼저) · 산 날마다 ' + byW2.length + '줄 · 판 까닭 여섯 · 이렇게 셌어요 일곱 = 따로 셈 · 빨강 위 · 파랑 아래 · 글 17 · 넘침 0',
      fix({g: {...g, text: undefined, rows: g.rows.slice(0, 2), by: g.by.slice(0, 1)}, want: {lead, cards: cardW, rows: rowsW.slice(0, 2), by: byW2.slice(0, 1), why: whyW}, errs: errs.slice(0, 2)}).slice(0, 1600));
    await ctx.close();
  }
  { // 라) 영어판
    const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx); const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    await p.goto(base + '/su/?hl=en&v=' + Date.now() + '#/l/k', {waitUntil: 'networkidle'}).catch(() => {}); await p.waitForSelector('#su main.sj-page[data-page="kan"] section.sj-kan', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(1200);
    const e = await p.evaluate(() => { const H = /[가-힣]/, out = []; const w = document.createTreeWalker(document.getElementById('su'), NodeFilter.SHOW_TEXT); let n;
      while ((n = w.nextNode())) { const t = n.nodeValue.trim(); if (t && H.test(t) && !n.parentElement.closest('script, style, [data-proper]')) out.push(t.slice(0, 40)); }
      return {lang: document.documentElement.lang, left: out, wide: document.documentElement.scrollWidth <= innerWidth + 1, has: !!document.querySelector('#su main.sj-page[data-page="kan"]')}; });
    check(e.has && e.lang === 'en' && !e.left.length && e.wide && !errs.length, W + '라) 영어판 #/l/k — 한국어 글 0 · 넘침 0', JSON.stringify({has: e.has, lang: e.lang, left: e.left.slice(0, 6), n: e.left.length, wide: e.wide, errs: errs.slice(0, 2)}).slice(0, 900));
    await ctx.close();
  }
}
{ // 77 견줌(주문 1208-0557 · 사장님 2026-12-08(서울) 05:57 「응 상대비교 할수 있도록 챕을 만들어 직관적우로 볼수 있게 해라 잡스라면 애플이라면 어떻개 만들었겠는가 학습하고 최고에 방식을 찾아 만들어라」 · 06:00 「응」)
  //   1등 법 = 파는 법 서른여섯 1등 r04(손절폭 9.85프로 − 0.25σ · 0.5배에서 팔기 시작 · 1.5배면 다 팖 · σ 6프로 넘으면 다음 장날 첫 때 · 40장날째 장 끝 · 산 다음 장날부터 9시 → 한 시간마다 → 장 끝)
  //   가) 자료 su/data/su21-gyeon.json — 꾀 산 셈마다 이 검사가 1등 법으로 처음부터 따로 다시 셈(σ = 자료 sig · 9시 = 견줌 o9(12월 4일부터 = sell.op · 앞은 칸 o9 와 같음) · 한 시간 = 견줌 hr · 마지막 값 = sell.px)
  //       → 판 조각 · 남은 몫 · 날마다 산 돈 · 1등 법 값 · 다 판 수 · 지금 법 값(= 칸 v · 같은 날 · 같은 산 돈) · 합친 값 = 따로 셈 · σ 0.005 ~ 1 · 굳힌 표(reports/atlas11/su21/gyeon-sig.json)에 있는 것은 같은 값
  //   나) 1만 번 맞댐 — 씨앗 고정 지어낸 값으로 su_gyeon.mjs gyOne 과 이 검사 셈이 모두 같음
  //   다) 아래 탭 여섯째 「견줌」(#/l/g · 390 · 320 · 주문 1208-1303 — 탭 여섯 한 줄 · 기록 갈래 줄 없음) — 맨 위 한 문장 · 두 칸(앞선 쪽 「앞서요」) · 그림(두 줄 · 읽기 = 마지막 날) · 날마다 줄 = 따로 셈 · 두 법 · 글 17 · 넘침 0 · 「%」 0 · 오류 0
  //   라) 영어판 — 한국어 0 · 넘침 0
  const W = '77 ', G = await J('/su/data/su21-gyeon.json').catch(() => null), K = await J('/su/data/su21-kan.json').catch(() => null), D = await J('/su/data/su21-settle.json').catch(() => null);
  const KR = /^g(0[1-9]|[12]\d|3[0-6])$/, FROM = '2026-11-13', q = D?.qty ?? 10, SLA = 0.0985, SLB = 0.25, LOK = 0.5, HIK = 1.5, SIGC = 0.06, HOLD = 40;
  /** 산 셈 하나 따로 셈 — I = {td, i0, buy, sig, cl(j), o9(d), tk(d) [[때, 값]]} → [how, 날, 값, 며칠째, 때, 남은 몫, 판 조각, 가장 늦은 값](견줌 셈과 같은 꼴) */
  const refR = I => {
    const {td, i0, buy, sig} = I; if (i0 == null || !(buy > 0) || !(sig > 0)) return null;
    const sl = Math.min(1, Math.max(0, SLA - SLB * sig)), a = LOK * sl, z = HIK * sl, parts = [], c0 = I.cl(i0);
    let left = 1, last = [td[i0], c0 > 0 ? c0 : buy, 0, c0 > 0 ? '15:30' : null];
    const look = (d, k, hm, v) => {
      if (!(v > 0)) return false; last = [d, v, k, hm];
      if (sig >= SIGC) { parts.push([left, d, v, k, hm, 's']); left = 0; return true; }
      const keep = Math.min(1, Math.max(0, (z - (1 - v / buy)) / (z - a)));
      if (left - keep > 1e-6) { const f = keep <= 1e-6 ? left : left - keep; parts.push([f, d, v, k, hm, 'c']); left -= f; if (keep <= 1e-6) { left = 0; return true; } }
      return false;
    };
    walk: for (let j = i0 + 1; j < td.length; j++) {
      const d = td[j], k = j - i0;
      if (look(d, k, '09:00', I.o9(d))) break;
      for (const [hm, v] of I.tk(d)) if (look(d, k, hm, v)) break walk;
      const c = I.cl(j);
      if (look(d, k, '15:30', c)) break;
      if (k >= HOLD && c > 0) { parts.push([left, d, c, k, '15:30', 'e']); left = 0; break; }
    }
    const got = parts.reduce((g, p) => g + p[0] * p[2], 0); if (left <= 1e-9) left = 0;
    return [left > 0 ? 'h' : parts[parts.length - 1][5], last[0], got + left * last[1], last[2], last[3], left, parts, last[1]];
  };
  const partV = (x, t, c) => { let g = 0, f = 0; for (const p of x[6]) if (p[1] <= t) { g += p[0] * p[2]; f += p[0]; } const r = Math.max(0, 1 - f); return g + (r > 1e-9 ? r * c : 0); };
  const PXd = Array.isArray(D?.sell?.px?.d) ? D.sell.px.d : [], LV = D?.live?.day ?? null, LVin = !!LV && ['op', 'p3'].some(k => Object.values(D?.sell?.[k] ?? {}).some(m => m?.[LV] != null));
  const td = PXd.filter(d => !(d === LV && !LVin)), tdI = new Map(td.map((d, i) => [d, i])), pxI = new Map(PXd.map((d, i) => [d, i]));
  const cl = (code, d) => { const v = D?.sell?.px?.c?.[code]?.[pxI.get(d)]; return d !== LV && v > 0 ? v : null; };
  const hrOf = (code, d) => { const hs = G?.hr?.d?.[d] ?? [], vs = G?.hr?.c?.[code]?.[d] ?? []; return hs.map((hm, j) => [hm, vs[j]]).filter(([, v]) => v > 0); }; // 1등 법이 본 날의 값(견줌 자료 hr — 칸보다 오래 들고 감)
  let SIGT = {}; try { SIGT = JSON.parse(await fs.readFile(new URL('../../../reports/atlas11/su21/gyeon-sig.json', import.meta.url), 'utf8')).sig ?? {}; } catch { SIGT = null; }
  const okShape = !!G && !!K && !!D && G.schema === 'su21-gyeon-1' && G.rule === 'r04-v1' && G.name === '비탈 손절 끝까지 들기' && G.from === FROM
    && JSON.stringify(G.sell) === JSON.stringify({slA: SLA, slB: SLB, lo: LOK, hi: HIK, sigCut: SIGC, hold: HOLD, open: '09:00', close: '15:30'})
    && Array.isArray(G.s) && Array.isArray(G.sig) && G.s.length === (D.buys?.length ?? -1) && G.sig.length === G.s.length && Array.isArray(G.days) && ['c', 'v', 'now', 'ns'].every(k => Array.isArray(G[k]) && G[k].length === G.days.length);
  const bad = [], idx = [], xs = []; let nSigT = 0;
  (D?.buys ?? []).forEach((b, i) => {
    const kind = D.kinds?.[b?.[1]], n = D.sell?.days?.[kind], sg = G?.sig?.[i];
    if (!Array.isArray(b) || !KR.test(kind ?? '') || !(b[0] >= FROM) || !(n >= 1) || !tdI.has(b[0])) { if (G?.s?.[i] != null || sg != null) bad.push('꾀 아닌 셈 ' + i); return; }
    if (!(typeof sg === 'number' && sg >= 0.005 && sg <= 1)) { bad.push('σ ' + i); return; }
    const key = b[0] + '|' + b[2]; if (SIGT && SIGT[key] != null) { nSigT++; if (SIGT[key] !== sg) bad.push('굳힌 σ와 다름 ' + key); }
    const w = refR({td, i0: tdI.get(b[0]), buy: b[3], sig: sg, cl: j => cl(b[2], td[j]), o9: d => (G?.o9?.[b[2]]?.[d] > 0 ? G.o9[b[2]][d] : null), tk: d => hrOf(b[2], d)});
    const x = G?.s?.[i]; if (JSON.stringify(x) !== JSON.stringify(w)) bad.push('따로 셈 ' + i + ' ' + JSON.stringify([x, w]).slice(0, 160));
    idx.push(i); xs.push(w);
  });
  for (const [code, m] of Object.entries(G?.o9 ?? {})) for (const [d, v] of Object.entries(m)) if (d >= '2026-12-04' && D?.sell?.op?.[code]?.[d] !== v) bad.push('9시 값 ' + code + ' ' + d); // 12월 4일부터 9시 값 = 장부 9시 시초가
  for (const [code, m] of Object.entries(G?.o9 ?? {})) for (const [d, v] of Object.entries(m)) if (d < '2026-12-04' && K?.o9?.[code]?.[d] != null && K.o9[code][d] !== v) bad.push('9시 값 칸과 다름 ' + code + ' ' + d);
  const ser = (() => { const out = {days: [], c: [], v: [], ns: []}, last = new Map();
    for (const t of td) { let c = 0, v = 0, m = 0, ns = 0; idx.forEach((i, k) => { const b = D.buys[i], x = xs[k]; if (!Array.isArray(x) || b[0] > t) return; const p = cl(b[2], t); if (p) last.set(k, p);
      c += b[3] * q; v += partV(x, t, last.get(k) ?? b[3]) * q; m++; if (x[0] !== 'h' && x[6].length && x[6][x[6].length - 1][1] === t) ns++; });
      if (m) { out.days.push(t); out.c.push(Math.round(c)); out.v.push(Math.round(v)); out.ns.push(ns); } } return out; })();
  const cnt = {n: 0, nh: 0, np: 0, nc: 0, ns: 0, ne: 0, big: 0}; xs.forEach(x => { if (!Array.isArray(x)) return; cnt.n++; if (x[0] === 'h') { cnt.nh++; if (x[6].length) cnt.np++; } else cnt[{c: 'nc', s: 'ns', e: 'ne'}[x[0]]]++; });
  const Lz = ser.days.length - 1, nowOk = !!K && JSON.stringify(K.days) === JSON.stringify(ser.days) && JSON.stringify(K.c) === JSON.stringify(ser.c) && JSON.stringify(G?.now) === JSON.stringify(K.v);
  const totW = Lz >= 0 ? {c: ser.c[Lz], v: ser.v[Lz], now: nowOk ? K.v[Lz] : null, ...cnt} : null;
  const serOk = okShape && nowOk && JSON.stringify([G.days, G.c, G.v, G.ns]) === JSON.stringify([ser.days, ser.c, ser.v, ser.ns]) && JSON.stringify(G.tot) === JSON.stringify(totW);
  check(okShape && !bad.length && serOk && idx.length > 0 && G.days[0] === FROM && SIGT !== null && nSigT > 0,
    W + '가) 견줌 자료 — 꾀 산 셈 ' + idx.length + '번을 1등 법으로 따로 처음부터 다시 셈(판 조각 · 남은 몫 · 굳힌 σ ' + nSigT + '번 같음) · 날마다 ' + ser.days.length + '장날 · 지금 법 = 칸 · 합친 값 = 따로 셈',
    JSON.stringify({okShape, bad: bad.slice(0, 4), nbad: bad.length, nowOk, serOk, sigT: SIGT === null ? '없음' : nSigT, tot: [G?.tot, totW]}).slice(0, 1400));
  R.m.gyeon = {n: idx.length, days: ser.days.length, bad: bad.length, tot: totW};
  // 나) 1만 번 맞댐 — 지어낸 값(씨앗 고정 · 흔들림 큰 회사 · 9시 값이 없는 날 · 값이 빠진 때 · 40장날 넘는 길)
  { let seed = 20261208; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1)), HMS = ['10:01', '11:01', '12:01', '13:01', '14:01', '15:01'];
    let nMis = 0, nPart = 0, nAll = 0, nEnd = 0; const mis = [];
    for (let zz = 0; zz < 10000; zz++) {
      const nd = ri(2, 48), d0 = Date.UTC(2026, 10, ri(1, 30)), tdz = Array.from({length: nd}, (_, j) => new Date(d0 + j * 864e5).toISOString().slice(0, 10)), px = {}, o9 = {}, tk = {};
      let v = ri(1000, 60000); const vol = 0.02 + rnd() * 0.12;
      for (const d of tdz) { const step = () => { v = Math.max(50, Math.round(v * (1 + (rnd() - 0.52) * vol))); return v; }; if (rnd() < 0.8) o9[d] = step(); const hs = HMS.filter(() => rnd() < 0.5); if (hs.length) tk[d] = hs.map(hm => [hm, step()]); if (rnd() < 0.95) px[d] = step(); }
      const j0 = ri(0, nd - 1), bp = px[tdz[j0]] ?? ri(1000, 60000), sig = rnd() < 0.15 ? 0.06 + rnd() * 0.05 : 0.005 + rnd() * 0.06;
      const a1 = gyOne(px, o9, tk, tdz, j0, bp, sig), b1 = refR({td: tdz, i0: j0, buy: bp, sig, cl: j => (px[tdz[j]] > 0 ? px[tdz[j]] : null), o9: d => (o9[d] > 0 ? o9[d] : null), tk: d => tk[d] ?? []});
      if (JSON.stringify(a1) !== JSON.stringify(b1)) { nMis++; if (mis.length < 2) mis.push(JSON.stringify([a1, b1]).slice(0, 300)); }
      if (Array.isArray(a1)) { if (a1[6].length && a1[0] === 'h') nPart++; if (a1[0] === 's' || a1[0] === 'c') nAll++; if (a1[0] === 'e') nEnd++; }
    }
    check(nMis === 0 && nPart > 100 && nAll > 100 && nEnd > 10, W + '나) 1만 번 맞댐 — 견줌 셈(su_gyeon gyOne) = 이 검사 셈 · 조금 판 ' + nPart + ' · 다 판 ' + nAll + ' · 40장날 ' + nEnd, JSON.stringify({nMis, mis}).slice(0, 700));
  }
  // 다) 화면 — 따로 쓴 글과 맞댐
  const g100 = (v, c) => Math.round(v / c * 1000) / 10, f1 = x => Math.abs(x).toFixed(1).replace(/\.0$/, '');
  const aT = totW ? g100(totW.v, totW.c) : null, bT = totW && totW.now ? g100(totW.now, totW.c) : null, dT = aT != null && bT != null ? Math.round((aT - bT) * 10) / 10 : null;
  const leadW = dT == null ? null : !dT ? '두 법이 같아요.' : (dT > 0 ? '1등 법' : '지금 법') + '이 100원에 ' + f1(dT) + '원 더 벌었어요.';
  const WKD = ['일', '월', '화', '수', '목', '금', '토'], dayW = d => { const [y, m, dd] = d.split('-').map(Number); return m + '월 ' + dd + '일(' + WKD[new Date(Date.UTC(y, m - 1, dd)).getUTCDay()] + ')'; };
  const rowsW = ser.days.map((d, i) => [d, String(g100(ser.v[i], ser.c[i])), String(g100(K?.v?.[i] ?? 0, ser.c[i]))]).reverse();
  const look = p => p.evaluate(() => { const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), M = document.querySelector('#su main.sj-page[data-page="gyeon"]');
    const fs2 = []; if (M) { const w = document.createTreeWalker(M, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) { const e = n.parentElement; if (n.nodeValue.trim() && e && e.getBoundingClientRect().height) fs2.push(parseFloat(getComputedStyle(e).fontSize)); } }
    const cards = [...(M?.querySelectorAll('ol.sj-gycl > li.sj-gyc6') ?? [])].map(li => [li.dataset.m, t(li.querySelector('.sj-c6n b')), t(li.querySelector('.sj-gy100 b')), !!li.querySelector('.sj-gyah'), li.querySelector('.sj-gy100')?.dataset.st ?? '']);
    const ln = M?.querySelectorAll('svg.sj-gyc polyline').length ?? 0, sum = M?.querySelector('details.sj-gydd > summary');
    return {has: !!M, h1: t(M?.querySelector('h1')), lead: t(M?.querySelector('.sj-gylead')), cards, ln, read: t(M?.querySelector('.sj-gyread')), keys: [...(M?.querySelectorAll('li.sj-gyk') ?? [])].map(li => li.dataset.m + ':' + t(li.querySelector('b'))),
      rows: [...(M?.querySelectorAll('ol.sj-gyl > li.sj-gyr') ?? [])].map(li => [li.dataset.d, li.dataset.a, li.dataset.b]), sumH: sum ? sum.getBoundingClientRect().height : 0,
      rec: document.querySelectorAll('#su nav.sj-rec').length, tabs: [...document.querySelectorAll('#su nav.sj-tabs a.sj-tab')].map(a => [t(a.querySelector('span')), a.getAttribute('href'), a.getAttribute('aria-current') === 'page', Math.round(a.getBoundingClientRect().width), Math.round(a.getBoundingClientRect().height), parseFloat(getComputedStyle(a.querySelector('span')).fontSize), a.querySelector('span').scrollWidth <= a.querySelector('span').clientWidth + 1]),
      fs: fs2.length ? Math.min(...fs2) : 0, text: M?.innerText ?? '', over: document.documentElement.scrollWidth - innerWidth}; }); // 아래 탭 여섯째 「견줌」(주문 1208-1303 — 기록 갈래 줄 없음)
  for (const width of [390, 320]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx); const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    await open(p, '#/l/g'); await p.waitForSelector('#su main.sj-page[data-page="gyeon"] .sj-gylead', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(200);
    const g = await look(p), L = ser.days.length - 1, last = L >= 0 ? ser.days[L] : null;
    const cardsW = [['one', '1등 법', '100원이 ' + aT + '원', dT > 0, aT > 100 ? 'up' : aT < 100 ? 'dn' : 'eq'], ['now', '지금 법', '100원이 ' + bT + '원', dT < 0, bT > 100 ? 'up' : bT < 100 ? 'dn' : 'eq']];
    const readW = last ? dayW(last) + ' · 1등 법 100원이 ' + aT + '원 · 지금 법 ' + bT + '원' : '';
    const tabOk = g.rec === 0 && g.tabs.length === 9 && g.tabs.map(x => x[0]).join(' ') === '오늘 꾀 사고팔 멈춤 기록 견줌 꾸준 웃음 빗대어' && g.tabs[5][1] === '#/l/g' && g.tabs[5][2] && g.tabs.filter(x => x[2]).length === 1 && g.tabs.every(x => x[3] >= 47.5 && x[4] >= 47.5 && x[5] >= 16.95 && x[6]);
    check(g.has && g.h1 === '견줌' && tabOk && g.lead === leadW && JSON.stringify(g.cards.map(c => c.slice(0, 4))) === JSON.stringify(cardsW.map(c => c.slice(0, 4))) && g.ln === 2 && g.read === readW
      && JSON.stringify(g.keys) === JSON.stringify(['one:' + aT + '원', 'now:' + bT + '원']) && JSON.stringify(g.rows) === JSON.stringify(rowsW) && g.sumH >= 47.5 && g.fs >= 16.95 && g.over <= 0 && !/%/.test(g.text) && !errs.length,
      W + width + ' 다) 아래 탭 여섯째 「견줌」 — 켜짐 · 탭 일곱 한 줄(칸마다 48 · 글 17 · 잘림 0 · 주문 1209-0841) · 기록 갈래 줄 없음 · 맨 위 한 문장 · 두 칸(앞선 쪽 「앞서요」) · 그림 두 줄 · 읽기 = 마지막 날 · 날마다 ' + rowsW.length + '줄 = 따로 셈 · 누르는 곳 48 · 글 17 · 넘침 0 · 「%」 0 · 오류 0',
      JSON.stringify({g: {...g, text: undefined, rows: g.rows.slice(0, 2)}, want: {lead: leadW, cards: cardsW, read: readW, rows: rowsW.slice(0, 2), n: rowsW.length}, errs: errs.slice(0, 2)}).slice(0, 1200));
    await ctx.close();
  }
  { // 라) 영어판
    const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx); const p = await ctx.newPage();
    await p.goto(base + '/su/?hl=en&v=' + Date.now() + '#/l/g', {waitUntil: 'networkidle', timeout: 30000}).catch(() => {}); await p.waitForSelector('#su main.sj-page[data-page="gyeon"] .sj-gylead', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(1500);
    const e = await p.evaluate(() => { const M = document.querySelector('#su main.sj-page[data-page="gyeon"]'); const lab = [...(M?.querySelectorAll('[aria-label]') ?? [])].map(x => x.getAttribute('aria-label')).join(' ');
      return {lang: document.documentElement.lang, t: (M?.innerText ?? '').replace(/\s+/g, ' ').trim(), lab, over: document.documentElement.scrollWidth - innerWidth}; });
    check(e.lang === 'en' && !!e.t && !/[가-힣]/.test(e.t + e.lab) && e.over <= 0, W + '라) 영어판 견줌 — 한국어 0 · 넘침 0', JSON.stringify({...e, t: e.t.slice(0, 200), bad: (e.t + ' ' + e.lab).match(/[가-힣][^ ]*/g)?.slice(0, 6) ?? []}).slice(0, 600));
    await ctx.close();
  }
}
{ // 78 꾸준(주문 1209-0841 · 사장님 2026-12-09(마카오) 07:41 「이자료를  지금 6개 탭이밚아 7번째 택을 만들어서  직관적이면서도 상세한 도식화로 만들어서  어린이도 쉽게 판별하고 …」 · 07:44 「응」 — 앞선 물음 07:27 「매도 와 상관없이 가장 안정적인 상승 그래프를 그린 것이 어떤 꾀 였냐」)
  //   가) 자료 su/data/su21-steady.json — 규칙 steady-v1 · 11월 13일부터 · 꾀 서른여섯 · 셈 바탕(src: 장날마다 장 끝 값 · 꾀가 고른 몫)에서 이 검사가 처음부터 따로 다시 셈
  //       (그날까지 가장 늦은 값 · 같은 돈 · 날마다 오른 크기 → 100에서 시작한 꺾은선 · 꾸준함 = 평균 ÷ 출렁임 · 가장 크게 떨어진 폭 · 오른 날 · 고른 수 · 값 없어 뺀 수 · 차례 · 전 장날 차례 · 오른 꾀 · 내린 꾀 수) · 정산 자료와 같은 날
  //   나) 1000번 맞댐 — 씨앗 고정 지어낸 장부로 su_steady.mjs steadyAll 과 이 검사 셈이 모두 같음(셈 바탕 src 까지)
  //   다) 아래 탭 일곱째 「꾸준」(#/l/j · 390 · 320) — 탭 일곱(칸마다 48 · 글 17 · 글이 칸 안 · 켜진 탭 보임 · 320 은 탭 줄만 밂) · 기록 갈래 줄 없음 · 맨 위 1위 이름 · 센 날 · 오른 꾀 · 내린 꾀 수
  //       · 두 선(1위 · 36위 · 끝 값) · 서른여섯 줄(차례 · 이름 · 값 · 빨강 위 · 파랑 아래 · ▲ ▼) · 「내린 꾀」 띠 자리 · 줄 누르면 자세히(사실 넷 · 전 장날 자리 · 고르는 회사 · 한 줄만 열림) · 쪽 규칙 · 「%」 0 · 오류 0
  //   라) 영어판(390 · 320 · 영어 글 파일을 1.2초 늦게 받아 봄 — 미리 보기 1/11 에서 영어 글이 늦게 오면 꾸준 탭이 탭 줄 밖으로 밀렸음) — 한국어 0 · 넘침 0 · 탭 글이 칸 안 · 켜진 탭 보임
  const W = '78 ', T = await J('/su/data/su21-steady.json').catch(() => null), D = await J('/su/data/su21-settle.json').catch(() => null);
  const FROM = '2026-11-13', IDS = Array.from({length: 36}, (_, i) => 'g' + String(i + 1).padStart(2, '0')), DY = /^\d{4}-\d{2}-\d{2}$/, CD = /^[0-9A-Z]{6}$/;
  const r4 = x => Math.round(x * 1e4) / 1e4, r6 = x => Math.round(x * 1e6) / 1e6;
  /** 따로 셈 — 장날(days) · 셈 바탕(px: 회사 → 장날마다 값(0 = 없음) · pk: 꾀 → [[장날 번호, 회사]] · out: 장날 아닌 날 고른 수) · upTo = 셈 끝 장날 번호 */
  const kjCalc = (days, src, ids, upTo) => ids.map(id => {
    const all = (src.pk?.[id] ?? []).filter(([i]) => i <= upTo), ok = all.filter(([i, c]) => (src.px?.[c]?.[i] ?? 0) > 0);
    const late = (c, k, b) => { for (let j = k; j >= b; j--) { const v = src.px[c][j]; if (v > 0) return v; } return null; }; // 그날까지 가장 늦은 값(산 날 값은 늘 있음)
    const I = [100], R = [];
    for (let k = 1; k <= upTo; k++) {
      let a = 0, b = 0;
      for (const [i, c] of ok) { if (i >= k) continue; const bp = src.px[c][i], p0 = late(c, k - 1, i), p1 = late(c, k, i); a += (p1 - p0) / bp; b += p0 / bp; } // 고른 날 장 끝에 샀으니 다음 장날부터
      const r = b > 0 ? a / b : 0; R.push(r); I.push(I[I.length - 1] * (1 + r));
    }
    const n = R.length, m = n ? R.reduce((x, y) => x + y, 0) / n : 0, sd = n ? Math.sqrt(R.reduce((x, y) => x + (y - m) ** 2, 0) / n) : 0;
    let pk = I[0], dd = 0; for (const v of I) { if (v > pk) pk = v; dd = Math.max(dd, (pk - v) / pk); }
    return {id, n: ok.length, nx: all.length - ok.length + (upTo === days.length - 1 ? src.out?.[id] ?? 0 : 0), I: I.map(r4), end: r4(I[I.length - 1]), sh: r6(sd > 0 ? m / sd : 0), mdd: r6(dd), up: R.filter(r => r > 0).length, nd: n};
  });
  const kjRank = rows => [...rows].sort((a, b) => b.sh - a.sh || b.end - a.end || (a.id < b.id ? -1 : 1)); // 꾸준함 큰 차례 · 같으면 끝 값 · 그다음 꾀 번호
  const kjAll = (days, src, ids) => {
    const L = days.length - 1, rows = kjRank(kjCalc(days, src, ids, L)); rows.forEach((r, i) => { r.rank = i + 1; });
    const prev = L >= 2 ? new Map(kjRank(kjCalc(days, src, ids, L - 1)).map((r, i) => [r.id, i + 1])) : new Map();
    rows.forEach(r => { r.prev = prev.get(r.id) ?? null; });
    return {rows, up: rows.filter(r => r.end > 100).length, down: rows.filter(r => r.end < 100).length};
  };
  /** 지어낸 장부 {px: {회사: {날: 값}}, s36: {날: {꾀: [회사]}}} → 장날 · 셈 바탕(이 검사가 따로 짬) */
  const kjBook = (B, ids, to = null) => {
    const ds = new Set(); for (const m of Object.values(B.px ?? {})) for (const [d, v] of Object.entries(m ?? {})) if (DY.test(d) && d >= FROM && (!to || d <= to) && Number.isFinite(v) && v > 0) ds.add(d);
    const days = [...ds].sort(), ix = new Map(days.map((d, i) => [d, i])), pk = {}, out = {}, used = new Set();
    for (const id of ids) { pk[id] = []; for (const d of Object.keys(B.s36 ?? {}).sort()) { if (!DY.test(d) || !days.length || d < days[0] || d > days[days.length - 1]) continue; for (const c of B.s36[d]?.[id] ?? []) { if (ix.has(d)) { pk[id].push([ix.get(d), String(c)]); used.add(String(c)); } else out[id] = (out[id] ?? 0) + 1; } } }
    const px = {}; for (const c of [...used].sort()) px[c] = days.map(d => { const v = B.px?.[c]?.[d]; return Number.isFinite(v) && v > 0 ? v : 0; });
    return {days, src: {px, pk, out}};
  };
  const days = Array.isArray(T?.days) ? T.days : [], L = days.length - 1, src = T?.src;
  const okShape = !!T && T.schema === 'su21-steady-1' && T.rule === 'steady-v1' && T.base === 100 && T.from === FROM && days.length >= 2 && days[0] >= FROM && T.to === days[L] && days.every((d, i) => DY.test(d) && (i === 0 || d > days[i - 1]))
    && Array.isArray(T.rows) && T.rows.length === 36 && new Set(T.rows.map(r => r?.id)).size === 36 && T.rows.every((r, i) => IDS.includes(r?.id) && r.rank === i + 1 && Array.isArray(r.I) && r.I.length === days.length)
    && !!src && !!src.px && !!src.pk && Object.entries(src.px).every(([c, a]) => CD.test(c) && Array.isArray(a) && a.length === days.length && a.every(v => Number.isFinite(v) && v >= 0))
    && IDS.every(id => Array.isArray(src.pk[id]) && src.pk[id].every(x => Array.isArray(x) && Number.isInteger(x[0]) && x[0] >= 0 && x[0] <= L && Array.isArray(src.px[x[1]])));
  const mine = okShape ? kjAll(days, src, IDS) : null, bad = [];
  if (mine) {
    mine.rows.forEach((w, i) => { const r = T.rows[i]; for (const k of ['id', 'rank', 'n', 'nx', 'end', 'sh', 'mdd', 'up', 'nd', 'prev']) if (r?.[k] !== w[k]) bad.push(k + ' ' + (r?.id ?? i) + ' ' + r?.[k] + '≠' + w[k]); if (JSON.stringify(r?.I) !== JSON.stringify(w.I)) bad.push('I ' + w.id); });
    if (T.up !== mine.up || T.down !== mine.down) bad.push('수 ' + T.up + '/' + T.down + '≠' + mine.up + '/' + mine.down);
    if ((T.prevTo ?? null) !== (L >= 2 ? days[L - 1] : null)) bad.push('prevTo ' + T.prevTo);
  }
  const nPk = okShape ? IDS.reduce((a, id) => a + src.pk[id].length, 0) : 0;
  check(okShape && !bad.length && T.asOf === D?.asOf && nPk > 0,
    W + '가) 꾸준 자료 — 11월 13일부터 ' + days.length + '장날 · 꾀 서른여섯 · 고른 몫 ' + nPk + '개를 셈 바탕(장 끝 값 · 고른 몫)에서 이 검사가 따로 처음부터 다시 셈(꺾은선 · 꾸준함 · 떨어진 폭 · 오른 날 · 뺀 수 · 차례 · 전 장날 차례 · 오른 꾀 ' + (T?.up ?? '?') + ' · 내린 꾀 ' + (T?.down ?? '?') + ') · 정산과 같은 날',
    JSON.stringify({okShape, bad: bad.slice(0, 8), asOf: [T?.asOf ?? null, D?.asOf ?? null], days: days.length}).slice(0, 600));
  { // 나) 1000번 맞댐
    let seed = 1209841; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
    const TD = Array.from({length: 40}, (_, j) => new Date(Date.UTC(2026, 10, 12) + j * 864e5).toISOString().slice(0, 10)), mis = []; let nT = 0, nPrev = 0, nNx = 0, nOut = 0; // 11월 12일(첫날 앞 — 빼야 함)부터
    for (let t = 0; t < 1000; t++) {
      const nd = ri(2, 30), Dd = TD.slice(0, nd), codes = Array.from({length: ri(1, 14)}, (_, i) => String(200000 + i)), px = {}, s36 = {}, ids = IDS.slice(0, ri(1, 8));
      for (const c of codes) { px[c] = {}; let v = ri(500, 120000); for (const d of Dd) { v = Math.max(10, Math.round(v * (1 + (rnd() - 0.5) * 0.24))); if (rnd() < 0.82) px[c][d] = v; } }
      for (const d of Dd) if (rnd() < 0.85) { s36[d] = {}; for (const id of ids) if (rnd() < 0.9) s36[d][id] = Array.from({length: ri(0, 5)}, () => codes[ri(0, codes.length - 1)]); }
      const to = rnd() < 0.3 ? Dd[ri(0, nd - 1)] : null, B = {px, s36}, G = steadyAll({B, ids, to}), {days: d2, src: s2} = kjBook(B, ids, to);
      if (d2.length < 2) { if (G !== null) mis.push(t + ' 없어야 함'); continue; }
      nT++; const w = kjAll(d2, s2, ids);
      if (!G || JSON.stringify(G.days) !== JSON.stringify(d2) || JSON.stringify(G.src) !== JSON.stringify(s2) || G.up !== w.up || G.down !== w.down || G.prevTo !== (d2.length > 2 ? d2[d2.length - 2] : null)) { mis.push(t + ' 바탕'); continue; }
      G.rows.forEach((r, i) => { const x = w.rows[i]; for (const k of ['id', 'rank', 'n', 'nx', 'end', 'sh', 'mdd', 'up', 'nd', 'prev']) if (r[k] !== x[k]) mis.push(t + ' ' + r.id + ' ' + k + ' ' + r[k] + '≠' + x[k]); if (JSON.stringify(r.I) !== JSON.stringify(x.I)) mis.push(t + ' I ' + r.id); if (r.prev != null) nPrev++; if (r.nx) nNx++; });
      if (Object.keys(s2.out).length) nOut++;
    }
    check(!mis.length && nT > 900 && nPrev > 100 && nNx > 100 && nOut > 10, W + '나) 1000번 맞댐 — 지어낸 장부로 su_steady steadyAll = 이 검사 셈(셈 바탕 · 꺾은선 · 꾸준함 · 떨어진 폭 · 오른 날 · 뺀 수 · 차례 · 전 장날 차례) · ' + nT + '번 · 전 장날 차례 ' + nPrev + ' · 뺀 몫 ' + nNx + ' · 장날 아닌 날 고른 판 ' + nOut,
      JSON.stringify(mis.slice(0, 8)));
  }
  const NM = S36C.NAME ?? {}, SAY = S36C.SAY ?? {}, f1 = v => (Math.round(v * 10) / 10).toFixed(1), pp = v => (Math.round(v * 1000) / 10).toFixed(1), NF = new Intl.NumberFormat('ko-KR');
  const WK = '일월화수목금토', md = d => { const [, m, dd] = d.split('-').map(Number); return m + '월 ' + dd + '일'; }, mdw = d => { const [y, m, dd] = d.split('-').map(Number); return md(d) + '(' + WK[new Date(Date.UTC(y, m - 1, dd)).getUTCDay()] + ')'; };
  const stOf = e => (e > 100 ? 'up' : e < 100 ? 'dn' : 'eq'), COL = {up: 'rgb(211, 47, 47)', dn: 'rgb(21, 101, 192)'};
  const rowsW = okShape ? T.rows.map(r => ({id: r.id, rank: String(r.rank), st: stOf(r.end), nm: NM[r.id] ?? '', v: (r.end > 100 ? '▲ ' : r.end < 100 ? '▼ ' : '') + f1(r.end) + '원', say: SAY[r.id] ?? '',
    facts: ['100원이 ' + f1(r.end) + '원', '가장 크게 떨어진 폭은 ' + pp(r.mdd) + '프로예요.', r.nd + '번 가운데 ' + r.up + '번 올랐어요.', '고른 회사는 ' + NF.format(r.n) + '곳이에요.', ...(Number.isInteger(r.prev) ? [(r.prev === r.rank ? '전 장날에도 ' : '전 장날에는 ') + r.prev + '번째였어요.'] : [])]})) : [];
  const cutW = rowsW.findIndex(r => r.st === 'dn'); // 첫 내린 꾀 바로 앞에 띠 하나(내린 꾀가 없으면 띠 0)
  // 탭 재기 — [글, 고리, 켜짐, 폭, 높이, 글 크기, 글이 칸 안(글 범위), 칸이 탭 줄 안(보임)]
  const look = p => p.evaluate(() => { const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), M = document.querySelector('#su main.sj-page[data-page="steady"]'), tabs = (() => { const nav = document.querySelector('#su nav.sj-tabs'), nr = nav?.getBoundingClientRect(); return [...(nav?.querySelectorAll('a.sj-tab') ?? [])].map(a => { const sp = a.querySelector('span'), rg = document.createRange(); rg.selectNodeContents(sp); const tr = rg.getBoundingClientRect(), q = a.getBoundingClientRect(); return [(sp?.textContent ?? '').trim(), a.getAttribute('href'), a.getAttribute('aria-current') === 'page', Math.round(q.width), Math.round(q.height), parseFloat(getComputedStyle(sp).fontSize), tr.left >= q.left - 0.5 && tr.right <= q.right + 0.5, q.left >= nr.left - 1 && q.right <= nr.right + 1]; }); })();
    const fs2 = []; if (M) { const w = document.createTreeWalker(M, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) { const e = n.parentElement; if (n.nodeValue.trim() && e && e.getBoundingClientRect().height && !e.closest('svg')) fs2.push(parseFloat(getComputedStyle(e).fontSize)); } }
    const items = [...(M?.querySelector('ol.sj-kjl')?.children ?? [])];
    const rows = items.filter(li => li.classList.contains('sj-kjli')).map(li => { const d = li.querySelector(':scope > details.sj-kjr'), sm = d?.querySelector(':scope > summary'), v = sm?.querySelector('.sj-kjm > .sj-kjud'), k = sm?.querySelector('.sj-kjk');
      return {id: d?.dataset.id ?? '', rank: d?.dataset.rank ?? '', st: d?.dataset.st ?? '', k: t(k), nm: t(sm?.querySelector('.sj-kjnm')), v: t(v), col: v ? getComputedStyle(v).color : '', kbg: k ? getComputedStyle(k).backgroundColor : '', h: sm ? Math.round(sm.getBoundingClientRect().height) : 0, sp: !!sm?.querySelector('svg.sj-kjsp polyline'), open: !!d?.open}; });
    return {has: !!M, h1: t(M?.querySelector('h1')), top: t(M?.querySelector('.sj-kjln1')), topId: M?.querySelector('.sj-kjln1')?.dataset.id ?? '', date: t(M?.querySelector('section.sj-kj p.sj-twd')), cnt: [...(M?.querySelectorAll('.sj-kjcnt > b') ?? [])].map(t),
      hero: [...(M?.querySelectorAll('svg.sj-kjhero polyline') ?? [])].map(x => x.dataset.st), hv: [...(M?.querySelectorAll('svg.sj-kjhero text.sj-kjv') ?? [])].map(t), keys: [...(M?.querySelectorAll('li.sj-kjkey') ?? [])].map(li => [li.dataset.rank, t(li.querySelector('.sj-kjkn'))]),
      rows, cut: items.findIndex(li => li.classList.contains('sj-kjcut')), n: items.length, rec: document.querySelectorAll('#su nav.sj-rec').length, tabs, fs: fs2.length ? Math.min(...fs2) : 0, text: M?.innerText ?? '', junk: /\b(null|undefined|NaN)\b/.test(t(M)), over: document.documentElement.scrollWidth - innerWidth}; });
  const openRow = async (p, id) => { await p.click('#su details.sj-kjr[data-id="' + id + '"] > summary').catch(() => {}); await p.waitForTimeout(300);
    return p.evaluate(i => { const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), d = document.querySelector('#su details.sj-kjr[data-id="' + i + '"]');
      return {open: !!d?.open, facts: [...(d?.querySelectorAll(':scope > div.sj-kjd > ul.sj-kjfacts > li') ?? [])].map(t), say: t(d?.querySelector(':scope > div.sj-kjd > p.sj-twd > span')), big: d?.querySelector('svg.sj-kjbig polyline')?.dataset.st ?? '', ax: [...(d?.querySelectorAll(':scope > div.sj-kjd > p.sj-gyax > span') ?? [])].map(t), opened: document.querySelectorAll('#su details.sj-kjr[open]').length}; }, id); };
  for (const width of [390, 320]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx); const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    await open(p, '#/l/j'); await p.waitForSelector('#su main.sj-page[data-page="steady"] ol.sj-kjl', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(400);
    const g = await look(p), a = T?.rows?.[0], b = T?.rows?.[35];
    const tabOk = g.rec === 0 && g.tabs.length === 9 && g.tabs.map(x => x[0]).join(' ') === '오늘 꾀 사고팔 멈춤 기록 견줌 꾸준 웃음 빗대어' && g.tabs[6][1] === '#/l/j' && g.tabs[6][2] && g.tabs[6][7] && g.tabs.filter(x => x[2]).length === 1 && g.tabs.every(x => x[3] >= 47.5 && x[4] >= 47.5 && x[5] >= 16.95 && x[6]);
    const rowBad = okShape ? rowsW.map((w, i) => { const r = g.rows[i]; return r && r.id === w.id && r.rank === w.rank && r.k === w.rank && r.st === w.st && r.nm === w.nm && !!w.nm && r.v === w.v && (w.st === 'eq' || (r.col === COL[w.st] && r.kbg === COL[w.st])) && r.h >= 47.5 && r.sp && !r.open ? null : [i, r, w]; }).filter(Boolean) : ['자료'];
    const topOk = !!a && g.has && g.h1 === '꾸준' && g.top === NM[a.id] && g.topId === a.id && g.date === mdw(days[0]) + '부터 ' + mdw(days[L]) + '까지 셌어요' && JSON.stringify(g.cnt) === JSON.stringify([String(T.up), String(T.down)])
      && JSON.stringify(g.hero) === JSON.stringify([stOf(b.end), stOf(a.end)]) && JSON.stringify(g.hv) === JSON.stringify([f1(a.end), f1(b.end)]) && JSON.stringify(g.keys) === JSON.stringify([['1', NM[a.id]], ['36', NM[b.id]]]);
    const cutOk = g.rows.length === 36 && (cutW < 0 ? g.cut === -1 && g.n === 36 : g.cut === cutW && g.n === 37);
    check(okShape && topOk && tabOk && !rowBad.length && cutOk && g.fs >= 16.95 && g.over <= 0 && !/%/.test(g.text) && !g.junk && !errs.length,
      W + width + ' 다) 아래 탭 일곱째 「꾸준」 — 켜짐(보임) · 탭 일곱(칸마다 48 · 글 17 · 글이 칸 안) · 기록 갈래 줄 없음 · 맨 위 1위 「' + (a ? NM[a.id] : '?') + '」 · 센 날 · 오른 꾀 ' + (T?.up ?? '?') + ' · 내린 꾀 ' + (T?.down ?? '?') + ' · 두 선(1위 · 36위 · 끝 값) · 서른여섯 줄(차례 · 이름 · 값 · 빨강 위 · 파랑 아래 · 48) · 「내린 꾀」 띠 ' + (cutW < 0 ? '없음' : cutW + 1 + '위 앞') + ' · 글 17 · 넘침 0 · 「%」 0 · 오류 0',
      JSON.stringify({topOk, tabOk, tabs: g.tabs, cut: [g.cut, cutW, g.n], rowBad: rowBad.slice(0, 2), top: [g.top, g.topId, g.date, g.cnt, g.hero, g.hv, g.keys], fs: g.fs, over: g.over, junk: g.junk, errs: errs.slice(0, 2)}).slice(0, 1200));
    pageRules(await measure(p), W + width + ' 다) 꾸준 쪽');
    const o1 = okShape ? await openRow(p, a.id) : null, o2 = okShape ? await openRow(p, b.id) : null;
    check(!!o1 && !!o2 && o1.open && JSON.stringify(o1.facts) === JSON.stringify(rowsW[0].facts) && o1.say === rowsW[0].say && o1.big === rowsW[0].st && JSON.stringify(o1.ax) === JSON.stringify([md(days[0]), md(days[L])]) && o1.opened === 1
      && o2.open && JSON.stringify(o2.facts) === JSON.stringify(rowsW[35].facts) && o2.say === rowsW[35].say && o2.opened === 1,
      W + width + ' 다) 줄 누르면 자세히 — 1위 · 36위(100원이 · 가장 크게 떨어진 폭 · 오른 날 · 고른 회사 · 전 장날 자리 · 고르는 회사 · 큰 꺾은선 · 첫날 끝날) · 한 줄만 열림',
      JSON.stringify({o1, o2, want: [rowsW[0]?.facts, rowsW[35]?.facts]}).slice(0, 900));
    await ctx.close();
  }
  for (const width of [390, 320]) { // 라) 영어판
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx); await ctx.route('**/su/su-en*.js*', async r => { await new Promise(z => setTimeout(z, 1200)); await r.continue().catch(() => {}); }); const p = await ctx.newPage(); // 느린 망 — 영어 글이 그린 뒤에 바뀌어도 켜진 탭이 보이는지
    await p.goto(base + '/su/?hl=en&v=' + Date.now() + '#/l/j', {waitUntil: 'networkidle', timeout: 30000}).catch(() => {}); await p.waitForSelector('#su main.sj-page[data-page="steady"] ol.sj-kjl', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(1500);
    const e = await p.evaluate(() => { const M = document.querySelector('#su main.sj-page[data-page="steady"]'), nav = document.querySelector('#su nav.sj-tabs'); const lab = [...(M?.querySelectorAll('[aria-label]') ?? []), ...(nav ? [nav, ...nav.querySelectorAll('[aria-label]')] : [])].map(x => x.getAttribute('aria-label')).join(' ');
      const strip = el => { let s = el?.innerText ?? ''; const vs = [...new Set([...(el?.querySelectorAll('[data-proper]') ?? [])].map(x => x.innerText).filter(Boolean))].sort((a, b) => b.length - a.length); for (const v of vs) s = s.split(v).join(' '); return s; }; // 긴 이름부터 뺌 — 「코스맥스」를 먼저 빼면 「코스맥스비티아이」가 「비티아이」로 남아 한글로 걸림(2026-12-15 미리 보기 5/11 · 틀림 장부 330 과 함께) // 회사 이름 = 남의 이름(data-proper)은 한국어 그대로(꾀 일곱 새 장부 한눈에 판 · 주문 1212-0402 — 산 회사가 늘 보임)
      return {lang: document.documentElement.lang, t: (strip(M) + ' ' + (nav?.innerText ?? '')).replace(/\s+/g, ' ').trim(), lab, tabs: (() => { const nav = document.querySelector('#su nav.sj-tabs'), nr = nav?.getBoundingClientRect(); return [...(nav?.querySelectorAll('a.sj-tab') ?? [])].map(a => { const sp = a.querySelector('span'), rg = document.createRange(); rg.selectNodeContents(sp); const tr = rg.getBoundingClientRect(), q = a.getBoundingClientRect(); return [(sp?.textContent ?? '').trim(), a.getAttribute('href'), a.getAttribute('aria-current') === 'page', Math.round(q.width), Math.round(q.height), parseFloat(getComputedStyle(sp).fontSize), tr.left >= q.left - 0.5 && tr.right <= q.right + 0.5, q.left >= nr.left - 1 && q.right <= nr.right + 1]; }); })(), over: document.documentElement.scrollWidth - innerWidth}; });
    const tabOk = e.tabs.length === 9 && e.tabs.filter(x => x[2]).length === 1 && e.tabs[6][2] && e.tabs[6][7] && e.tabs.every(x => x[3] >= 47.5 && x[4] >= 47.5 && x[6]);
    check(e.lang === 'en' && !!e.t && !/[가-힣]/.test(e.t + e.lab) && tabOk && e.over <= 0, W + width + ' 라) 영어판 꾸준 — 한국어 0 · 탭 글이 칸 안 · 켜진 탭 보임(영어 글 1.2초 늦게) · 넘침 0',
      JSON.stringify({lang: e.lang, tabOk, over: e.over, bad: (e.t + ' ' + e.lab).match(/[가-힣][^ ]*/g)?.slice(0, 6) ?? [], tabs: e.tabs.map(x => [x[0], x[2], x[3], x[6], x[7]]), t: e.t.slice(0, 120)}).slice(0, 700));
    await ctx.close();
  }
}
{ // 79 사고팔기 멈춤(주문 1209-1418 · 사장님 2026-12-09(서울) 14:18 「그리고 매수 매도 다 중단해」 · 13:18 마카오 이해한 것 아홉 — docs/design/sellall-2026-12-09/order-1418.txt)
  //   가) 자료 su21-settle.json — stop(stop-v1 · 말씀 1209-1418 · 12월 9일 14:18 = 이 검사가 따로 아는 것 STOP_CK) · 그 뒤 산 셈 0(꾀 장부 · 여덟 묶음 · 겹친 곳 — 산 날 · 산 때) · 그 뒤 단추 0(view.days — 그날 2시 59분부터 드는 단추)
  //       · 더 사기 묶음 그 뒤 0 · 진짜 장부 꾀 산 셈 들고 있는 것 0(바로 앞 사장님 모두 팔기 1209-1355) · 꾀가 고른 것(noon)은 그대로 — 멈춘 뒤 고른 날의 「꾀 셋 이상」 산 셈이었을 것(이 검사가 따로 셈)은 stop.n 안
  //   나) 화면 — 기록 탭 첫 쪽(#/l/q) · 한눈에 · 두 장부 · 기록장 · 돈 셈 · 산 회사 · 판 회사 · 파는 줄 · 칸 · 견줌 · 사고팔 맨 위 띠(main 첫 칸 · 하나) = 큰 글 「사고팔기를 멈췄어요」(28 넘게)
  //       · 「12월 9일 오후 2시 18분 사장님 말씀부터예요.」 · 진짜 장부 · 견주는 장부 줄(이 검사가 따로 만든 글) · 글 17 넘게 · 빨강 · 파랑 0 · 쪽 폭 가득 · 넘침 0 · 꾸준(#/l/j)은 띠 없음(이해한 것 5번 — 그대로 셈)
  //       · 사고팔 쪽 살 차례 첫 줄 「사고팔기를 멈춰서 사지 않아요.」 · 살 차례에 「사요」 글 0 · 예비 후보 칸 0 · 두 장부 오늘 단추 칸 「사고팔기를 멈춰서 눌러도 사고팔지 않아요.」 · 한눈에 어린이 말 첫 줄 「지금은 멈췄어요. 다시 하면 이렇게 사고팔아요.」
  //   다) 영어판 — 기록 탭 첫 쪽 띠에 한국어 0
  const W = '79 ', S79 = await J('/su/data/su21-settle.json').catch(() => null), E79 = STOP_CK[0], T79 = E79.day + ' ' + E79.hm, KR79 = /^g(0[1-9]|[12]\d|3[0-6])$/;
  const okS = S79?.stop?.rule === 'stop-v1' && JSON.stringify((Array.isArray(S79.stop.ev) ? S79.stop.ev : []).map(e => [e?.id, e?.day, e?.hm])) === JSON.stringify(STOP_CK.map(e => [e.id, e.day, e.hm])) && Number.isInteger(S79.stop.n) && S79.stop.n >= 0;
  const after = (S79?.buys ?? []).filter(b => Array.isArray(b) && stopCk(b[0], b[4] ?? '15:30')), vAfter = Object.keys(S79?.view?.days ?? {}).filter(d => stopCk(d, '14:59')), uAfter = (S79?.up?.rows ?? []).filter(r => Array.isArray(r) && stopCk(r[0], r[3] ?? '15:30'));
  const need79 = d => (d >= '2026-12-01' ? 3 : 5), want79 = Object.entries(S79?.noon ?? {}).filter(([d, r]) => stopCk(d, '14:59') && r?.g).map(([d, r]) => { const c = new Map(); for (const [k, L] of Object.entries(r.g)) if (KR79.test(k) && Array.isArray(L)) for (const x of new Set(L)) c.set(x, (c.get(x) ?? 0) + 1); return [d, [...c.values()].filter(n => n >= need79(d)).reduce((a, n) => a + n, 0)]; });
  const wantN79 = want79.reduce((a, x) => a + x[1], 0), held79 = (S79?.sell?.s ?? []).filter((x, i) => Array.isArray(x) && x[0] === 'h' && KR79.test(S79.kinds?.[S79.buys?.[i]?.[1]] ?? '')).length;
  check(okS && !after.length && !vAfter.length && !uAfter.length && held79 === 0 && S79.stop.n >= wantN79, W + '가) 자료 — 멈춤(stop-v1 · 말씀 ' + E79.id + ' · ' + T79 + ') 뒤 산 셈 0(꾀 · 여덟 묶음 · 겹친 곳) · 단추 0 · 더 사기 0 · 진짜 장부 들고 있는 것 0 · 멈춘 뒤 꾀가 고른 날 ' + want79.length + '날(산 셈이었을 것 ' + wantN79 + '번 이상 안 삼 · 자료 ' + (S79?.stop?.n ?? '없음') + '번)',
    JSON.stringify({stop: S79?.stop ?? null, after: after.slice(0, 3), nAfter: after.length, vAfter, uAfter: uAfter.length, held79, want79}).slice(0, 700));
  const hm79 = hm => { const h = +hm.slice(0, 2), m = +hm.slice(3, 5); return (h < 12 ? '오전 ' : '오후 ') + (h % 12 || 12) + '시' + (m ? ' ' + m + '분' : ''); };
  const LINES79 = [+E79.day.slice(5, 7) + '월 ' + +E79.day.slice(8, 10) + '일 ' + hm79(E79.hm) + ' 사장님 말씀부터예요.', '진짜 장부는 다시 하라고 하실 때까지 사지도 팔지도 않아요.', '견주는 장부도 새로 사지 않아요. 들고 있다고 친 것만 제 법대로 셈해요.'];
  const look79 = p => p.evaluate(() => { const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), M = document.querySelector('#su main.sj-page'), b = M?.querySelector(':scope > section.sj-halt'), bb = b?.querySelector(':scope > p.sj-haltk > b');
    const vis = b ? [...b.querySelectorAll('p, b')].filter(e => e.getBoundingClientRect().height > 0 && [...e.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim())) : [];
    const q1 = M?.querySelector('#sj-dp1'), kid = M?.querySelector(':scope > section.sj-kid > p.sj-gllead'), vb = M?.querySelector(':scope > section.sj-vb > p.sj-vbhalt');
    return {page: M?.dataset.page ?? null, has: !!b, first: !!b && M.firstElementChild === b, n: M ? M.querySelectorAll('section.sj-halt').length : 0, big: t(bb), bg: b ? getComputedStyle(b).backgroundColor : '', ink: vis.every(e => getComputedStyle(e).color === 'rgb(252, 254, 253)'), bigFs: bb ? parseFloat(getComputedStyle(bb).fontSize) : 0, lines: [...(b?.querySelectorAll(':scope > p.sj-halts') ?? [])].map(t),
      fs: vis.length ? Math.min(...vis.map(e => parseFloat(getComputedStyle(e).fontSize))) : 0, rb: vis.filter(e => /rgb\(211, 47, 47\)|rgb\(21, 101, 192\)/.test(getComputedStyle(e).color)).length, full: !!b && b.getBoundingClientRect().width >= M.getBoundingClientRect().width - 40, over: document.documentElement.scrollWidth - innerWidth,
      p1: q1 ? {first: t(q1.querySelector(':scope > p.sj-ttl')), buy: /사요/.test(t(q1)), pre: !!q1.querySelector('div.sj-prebox')} : null, kid: kid ? t(kid) : null, vb: vb ? t(vb) : null}; });
  const PAGES79 = [['#/l/q', 'rec4'], ['#/l/a', 'glance'], ['#/l/w', 'two'], ['#/l', 'ledger'], ['#/r/t', 'settle'], ['#/l/b', 'held'], ['#/l/s', 'sold'], ['#/l/c', 'cut6'], ['#/l/k', 'kan'], ['#/l/g', 'gyeon'], ['#/d', 'deal'], ['#/l/j', 'steady']];
  for (const width of [390, 320]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx); const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    const got = [], bad = [];
    for (const [hash, page] of width === 390 ? PAGES79 : PAGES79.filter(([, pg]) => ['rec4', 'deal', 'gyeon', 'steady'].includes(pg))) {
      await open(p, hash); await p.waitForSelector('#su main.sj-page[data-page="' + page + '"]', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(500);
      const g = await look79(p); got.push([page, g.has, g.first, g.fs]);
      if (g.page !== page) { bad.push(page + ' 쪽 못 엶 ' + g.page); continue; }
      if (page === 'steady') { if (g.n) bad.push('꾸준 띠 있음'); continue; }
      if (!(g.has && g.first && g.n === 1 && g.big === '사고팔기를 멈췄어요' && g.bigFs >= 27.95 && JSON.stringify(g.lines) === JSON.stringify(LINES79) && g.fs >= 16.95 && !g.rb && g.bg === 'rgb(32, 50, 58)' && g.ink && g.full && g.over <= 0)) bad.push(page + ' 띠 ' + JSON.stringify({has: g.has, first: g.first, n: g.n, big: g.big, bigFs: g.bigFs, lines: g.lines, fs: g.fs, rb: g.rb, bg: g.bg, ink: g.ink, full: g.full, over: g.over}).slice(0, 300));
      if (page === 'deal' && !(g.p1 && g.p1.first === '사고팔기를 멈춰서 사지 않아요.' && !g.p1.buy && !g.p1.pre)) bad.push('살 차례 ' + JSON.stringify(g.p1));
      if (page === 'glance' && g.kid !== '지금은 멈췄어요. 다시 하면 이렇게 사고팔아요.') bad.push('어린이 말 ' + g.kid);
      if (page === 'two' && g.vb !== '사고팔기를 멈춰서 눌러도 사고팔지 않아요.') bad.push('오늘 단추 ' + g.vb);
    }
    check(!bad.length && !errs.length, W + width + ' 나) 화면 — 기록 탭 첫 쪽 · 한눈에 · 두 장부 · 기록장 · 돈 셈 · 산 회사 · 판 회사 · 파는 줄 · 칸 · 견줌 · 사고팔 맨 위 띠 「사고팔기를 멈췄어요」(28 · 언제부터 · 진짜 장부 · 견주는 장부 · 17 · 먹색 바탕 흰 글 · 빨강 파랑 0 · 넘침 0) · 꾸준 띠 0 · 살 차례 「사요」 0 · 예비 후보 0 · 오늘 단추 · 어린이 말 멈춤 줄',
      JSON.stringify({bad: bad.slice(0, 4), got, errs: errs.slice(0, 2)}).slice(0, 900));
    await ctx.close();
  }
  { const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx); const p = await ctx.newPage();
    await p.goto(base + '/su/?hl=en&v=' + Date.now() + '#/l/q', {waitUntil: 'networkidle', timeout: 30000}).catch(() => {}); await p.waitForSelector('#su main.sj-page[data-page="rec4"] section.sj-halt', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(1500);
    const e = await p.evaluate(() => { const b = document.querySelector('#su main.sj-page[data-page="rec4"] > section.sj-halt'); return {lang: document.documentElement.lang, t: (b?.innerText ?? '').replace(/\s+/g, ' ').trim(), a: b?.getAttribute('aria-label') ?? ''}; });
    check(e.lang === 'en' && /^Buying and selling are stopped/.test(e.t) && !/[가-힣]/.test(e.t + e.a), W + '다) 영어판 기록 탭 첫 쪽 띠 — 한국어 0', JSON.stringify(e).slice(0, 400));
    await ctx.close(); }
}
{ // 80 꾀 일곱 새 장부(주문 1211-0150 · 사장님 2026-12-11(서울) 01:41 · 01:50 「총 2570개 종목중에 이 7가지에 꾀에 가까운 365개에 종목을 우선적으로 발굴해 단 만원 이하에 종목은 제외 …」 · 01:55 「응」
  //   — docs/design/pick7-2026-12-11/order-0150.txt · 검사 몸은 scripts/atlas11/next/check_p7.mjs(혼자 돌리기도 됨)
  //   가) 자료 su/data/su-pick7.json — 다섯 장날 · 꾀 일곱 · 6억 원 · 하루 1억 2천만 원 · 산 곳마다 같은 돈 · 주 수 · 산 값(3시 바로 전) · 꾀마다 · 모두 · 날마다 · 3곳 = 산 회사(이 검사가 따로 셈)
  //   나) 고른 셈 따로 다시 — su/data/su-pick7-in.json 으로 꾀마다 11곳 오를 몫(열두 각도) · 소거(하나씩 여덟 곳)를 이 검사의 씨앗으로 · 오차 안 · 3곳
  //   둘째 판(주문 1214-1655 · 12월 15일부터) — 장날마다 매주 · 하루 1억 2천만 원 · 회사마다 500만 번 · 서른여섯 가지 · 꾀마다 후보 40곳 → 3곳(같은 검사 몸이 판마다 셈)
  //   다) 화면 — 꾸준 탭 맨 위 칸(390 · 320 · 이 검사가 만든 글 · 빨강 파랑 · 17 · 48 · 넘침 · %) · 라) 영어판 한국어 0(회사 이름 빼고)
  await checkP7({base, browser, check, QUIET, W: '80 ', BG}); // BG = 서버 막힘 지킴(같은 것 · 주문 1213-2359)
}
{ // 81 업데이트 단추(주문 1214-1007 · 사장님 2026-12-14(서울) 10:07 「업데이트 버튼을 맨 상단에 제가 만들어 줘. 그러면 그 그 업데이트 버튼을면 손자병법에서 업데이트 해야 되는 게 다 업데이트 될 수 있도록 해.」 · 10:18 「응」)
  //   — docs/design/update-2026-12-14/order-1007.txt · 화면 셈 site/su/su-update-core.js · 서버 lib/atlas11/su-view.mjs /api/su-view/update · 깃허브 쪽 scripts/atlas11/next/su_update.mjs
  //   가) 390 · 360 · 320: 도구 줄 셋째 단추 「업데이트」 · 세 단추 한 줄(같은 높이) · 48 · 17 · 넘침 0 · 비번 칸 · 모습 줄은 숨김(비번 없는 휴대폰 — 첫 쪽 길이 그대로)
  //   나) 비번 없이 누르면 비번 칸(숫자 자판 · 네 자리 · 48) · 「숫자 네 자리 비번을 넣어 주세요.」 · 누른 때 읽기(GET /api/su-view/update · 누구나 · 누른 때만)
  //   다) 시험 서버만(진짜 사이트에서는 누르지 않음): 틀린 비번 → 「비번이 달라요.」 · 시험 비번 → 누른 때 적힘 · 「업데이트를 시작했어요.」 · 이 휴대폰에 비번 · 실린 것이 같은 누른 때면 「다 됐어요 · 때」
  //   라) 영어판 단추 「Update」 · 한국어 0
  const W = '81 ', LOCAL = /^http:\/\/(127\.0\.0\.1|localhost)(:|\/|$)/.test(base), TPIN = process.env.ATLAS_DEV_VIEW_PIN || (LOCAL ? '2468' : null);
  const SAY = {key: '숫자 네 자리 비번을 넣어 주세요.', bad: '비번이 달라요. 다시 넣어 주세요.', sent: '업데이트를 시작했어요. 이십 분쯤 걸려요.', again: '조금 전에 눌렀어요. 이십 분쯤 걸려요.'};
  for (const [w, hh] of [[390, 844], [360, 740], [320, 640]]) {
    const ctx = await browser.newContext({viewport: {width: w, height: hh}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx);
    const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    await open(p, '#/'); await p.waitForSelector('#su > div.sj-tbar > button.sj-upd', {timeout: 15000}).catch(() => {});
    const v = await p.evaluate(() => {
      const bar = document.querySelector('#su > div.sj-tbar'), bs = bar ? [...bar.querySelectorAll(':scope > button.sj-tb')] : [], u = bar?.querySelector(':scope > button.sj-upd');
      const box = e => { if (!e) return null; const r = e.getBoundingClientRect(), st = getComputedStyle(e); return {t: (e.textContent ?? '').trim(), top: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), fs: parseFloat(st.fontSize), shown: st.display !== 'none' && r.height > 0}; };
      return {n: bs.length, idx: u ? bs.indexOf(u) : -1, bs: bs.map(box), kbox: box(bar?.querySelector(':scope > .sj-updkr')), say: box(bar?.querySelector(':scope > .sj-updst')), aria: u?.getAttribute('aria-label') ?? '', over: document.documentElement.scrollWidth - innerWidth};
    });
    check(v.n === 3 && v.idx === 2 && v.bs[2].t === '업데이트' && v.aria === '업데이트 — 손자병법 값과 화면을 새로' && v.bs.every(b => b.h >= 47.5 && b.w >= 47.5 && b.fs >= 16.95 && b.top === v.bs[0].top) && v.kbox && !v.kbox.shown && v.say && !v.say.shown && v.over <= 0,
      W + `가) ${w} 도구 줄 셋째 단추 「업데이트」 — 세 단추 한 줄 · 48 · 17 · 넘침 0 · 비번 칸 · 모습 줄 숨김(비번 없는 휴대폰)`, JSON.stringify(v).slice(0, 400));
    if (w === 390) {
      await p.click('#su > div.sj-tbar > button.sj-upd');
      const k = await p.evaluate(() => { const bar = document.querySelector('#su > div.sj-tbar'), b = bar?.querySelector(':scope > .sj-updkr'), i = b?.querySelector('input.sj-updk'), g = b?.querySelector('button.sj-updkb'), s = bar?.querySelector(':scope > .sj-updst');
        const hh = e => Math.round(e?.getBoundingClientRect().height ?? 0); return {shown: !!b && getComputedStyle(b).display !== 'none', type: i?.type, mode: i?.getAttribute('inputmode'), max: i?.getAttribute('maxlength'), ih: hh(i), gh: hh(g), g: (g?.textContent ?? '').trim(), say: s && !s.hidden ? (s.textContent ?? '').trim() : null, fs: i ? parseFloat(getComputedStyle(i).fontSize) : 0}; });
      const g0 = await fetch(base + '/api/su-view/update', {cache: 'no-store'}).then(async r => ({st: r.status, j: await r.json().catch(() => null)})).catch(() => ({st: 0, j: null}));
      check(k.shown && k.type === 'password' && k.mode === 'numeric' && k.max === '4' && k.ih >= 47.5 && k.gh >= 47.5 && k.fs >= 16.95 && k.g === '비번 넣기' && k.say === SAY.key && g0.st === 200 && g0.j && JSON.stringify(Object.keys(g0.j).sort()) === JSON.stringify(['asked', 'now', 'schema']) && (g0.j.asked === null || typeof g0.j.asked === 'string'),
        W + '나) 비번 없이 누르면 비번 칸(숫자 자판 · 네 자리 · 48 · 17) · 「숫자 네 자리 비번을 넣어 주세요.」 · 누른 때 읽기는 누구나(누른 때만)', JSON.stringify({k, g0}).slice(0, 400));
      if (TPIN) { // 다) 시험 서버만 — 진짜 사이트에서는 누르지 않음(진짜 비번은 이 검사에 없음)
        await p.fill('#su > div.sj-tbar input.sj-updk', '1111'); await p.click('#su > div.sj-tbar button.sj-updkb'); await p.waitForTimeout(500);
        const bad = await p.evaluate(() => ({say: (document.querySelector('#su > div.sj-tbar > .sj-updst')?.textContent ?? '').trim(), val: document.querySelector('#su > div.sj-tbar input.sj-updk')?.value, ls: (() => { try { return localStorage.getItem('atlas11:su:pin'); } catch { return 'x'; } })()}));
        const t0 = Date.now();
        await p.fill('#su > div.sj-tbar input.sj-updk', TPIN); await p.click('#su > div.sj-tbar button.sj-updkb'); await p.waitForTimeout(800);
        const ok = await p.evaluate(() => { const bar = document.querySelector('#su > div.sj-tbar'); return {say: (bar?.querySelector(':scope > .sj-updst')?.textContent ?? '').trim(), st: bar?.querySelector(':scope > button.sj-upd')?.dataset.st ?? '', box: getComputedStyle(bar.querySelector(':scope > .sj-updkr')).display, ls: (() => { try { return !!localStorage.getItem('atlas11:su:pin'); } catch { return false; } })()}; });
        const g1 = await fetch(base + '/api/su-view/update', {cache: 'no-store'}).then(r => r.json()).catch(() => null), asked = g1?.asked ?? null, am = asked ? Date.parse(asked) : NaN;
        check(bad.say === SAY.bad && bad.val === '' && !bad.ls && (ok.say === SAY.sent || ok.say === SAY.again) && ok.st === 'run' && ok.box === 'none' && ok.ls && Number.isFinite(am) && am >= t0 - 4 * 60e3 && am <= Date.now() + 1000,
          W + '다) 시험 서버 — 틀린 비번은 「비번이 달라요.」(칸 비움 · 남기지 않음) · 시험 비번은 누른 때가 적히고 「업데이트를 시작했어요.」 · 이 휴대폰에 비번', JSON.stringify({bad, ok, asked}).slice(0, 400));
        // 실린 것이 같은 누른 때면 「다 됐어요 · 때」 — 화면 자료를 시험으로 바꿔 넣고 쪽을 다시 엶(비번이 든 휴대폰은 열 때 모습을 봄)
        const built = new Date(Date.now() - 60e3).toISOString(), kh = new Date(Date.parse(built) + 9 * 3600e3), hm = (kh.getUTCHours() < 12 ? '오전 ' : '오후 ') + (kh.getUTCHours() % 12 || 12) + '시' + (kh.getUTCMinutes() ? ' ' + kh.getUTCMinutes() + '분' : '');
        await p.route('**/su/data/update.json*', r => r.fulfill({status: 200, contentType: 'application/json', body: JSON.stringify({schema: 'su-update-1', asked, built})}));
        await open(p, '#/'); await p.waitForFunction(() => { const s = document.querySelector('#su > div.sj-tbar > .sj-updst'); return !!s && !s.hidden; }, null, {timeout: 15000}).catch(() => {});
        const dn = await p.evaluate(() => { const bar = document.querySelector('#su > div.sj-tbar'); return {say: (bar?.querySelector(':scope > .sj-updst')?.textContent ?? '').trim(), st: bar?.querySelector(':scope > button.sj-upd')?.dataset.st ?? ''}; });
        check(dn.st === 'done' && dn.say === '다 됐어요 · ' + hm + '.', W + '다) 실린 것이 같은 누른 때면 「다 됐어요 · ' + hm + '.」(이 쪽은 실린 뒤에 엶)', JSON.stringify(dn));
        await p.unroute('**/su/data/update.json*');
      }
      await p.goto(base + '/su/?hl=en&v=' + Date.now() + '#/', {waitUntil: 'networkidle', timeout: 30000}).catch(() => {}); await p.waitForSelector('#su > div.sj-tbar > button.sj-upd', {timeout: 15000}).catch(() => {}); await p.waitForTimeout(400);
      const e = await p.evaluate(() => { const u = document.querySelector('#su > div.sj-tbar > button.sj-upd'); return {lang: document.documentElement.lang, t: (u?.textContent ?? '').trim(), a: u?.getAttribute('aria-label') ?? ''}; });
      check(e.t === 'Update' && /^Update/.test(e.a) && !/[가-힣]/.test(e.t + e.a), W + '라) 영어판 단추 「Update」 · 한국어 0', JSON.stringify(e));
    }
    check(!errs.length, W + `${w} 쪽 오류 0`, errs.join(' | ').slice(0, 300));
    await ctx.close();
  }
}
{ // 82 웃음 탭(주문 1216-0036 · 사장님 2026-12-16(서울) 00:36 「탭을 한나더 만들어 웃음 이라고 그래서 매일 그 웃음꾀 에서 3개졸목 찾아서 매일 1억 2펀씩 매수해 5일동안」
  //   — docs/design/smile-2026-12-16/order-0036.txt · 검사 몸은 scripts/atlas11/next/check_smile.mjs(혼자 돌리기도 됨)
  //   가) 자료 su/data/su-smile.json — 장날 닷새 · 하루 1억 2천만 원 · 3곳까지 · 산 곳마다 같은 돈 · 3시 바로 전 값 · 지금 값 · 번 돈(su-smile-in.json 으로 이 검사가 따로 셈)
  //   나) 고른 셈 따로 다시 — 후보 7곳(꾀 점수 차례) · 앞 3곳 · 웃음 속 칼 뜻(오후 2시 값 > 스무 장날 앞 · < 닷새 앞 — 사이트 회사 자료로) · 1만 원 넘음
  //   다) 화면 — 웃음 탭(#/l/u · 390 · 320 · 아래 탭 여덟째 켜짐 · 이 검사가 만든 글 · 빨강 파랑 · 17 · 48 · 넘침 · %) · 라) 영어판 한국어 0(회사 이름 빼고)
  await checkSmile({base, browser, check, QUIET, W: '82 ', BG});
}
{ // 83 빗대어 탭(주문 1228-1554 · 사장님 2026-12-28(서울) 15:54 「웃음 옆에다 테이블을 하나 만들어빗대서 라고빗대서 그래서 꾀 중 이 지금 일등하고 있는빗서를 웃음처럼 하루에 일 100,000,002 천씩 그렇게 사」
  //   · 12-29 00:04 「맞아」 — docs/design/bit-2026-12-29/order-1554.txt) — 82 와 같은 검사(check_smile.mjs CKB): 가) 자료 · 나) 고른 셈 따로 다시(빗대어 꾸짖기 뜻 — 2시 값 ≥ 스무 장날 앞 · 업종 가운데 값 0 아래)
  //   · 다) 화면(#/l/v · 390 · 320 · 아래 탭 아홉째 「빗대어」 켜짐) · 라) 영어판 · 장날 닷새 12월 29 · 30일 · 1월 4 · 5 · 6일
  await checkSmile({base, browser, check, QUIET, W: '83 ', BG, C: CKB});
}
await browser.close();
{ // 서버 막힘 지킴 끝(주문 1213-1951) — 맡아 둔 막힌 파일(쪽 열기 · 그림 · 자료)을 다시 받아 봄 · 다시 받아지면 사이트 잘못이 아님(결과 파일 m.block 에 수만) · 끝까지 안 받아지면 실패
  const V = await BG.verify();
  R.m.block = BG.summary(V); R.m.net = netSummary();
  check(!V.bad.length, '서버 막힘 — 막혀서 맡아 둔 파일을 끝에 다시 받아 봄(주문 1213-1951 · 막힘 = 진짜 사이트 403 · 429 · 502 · 503 · 504 · 망 끊김)', `맡은 ${V.n}개 가운데 못 받은 ${V.bad.length}개 — ` + V.bad.slice(0, 3).map(x => x.join(' ')).join(' / '));
}
R.ok = R.counts.fail === 0;
console.log(`손자병법 두 길 검사 — 통과 ${R.counts.pass} · 실패 ${R.counts.fail}`);
if (OUT) await fs.writeFile(OUT, JSON.stringify(R, null, 1));
process.exit(R.ok ? 0 : 1);
