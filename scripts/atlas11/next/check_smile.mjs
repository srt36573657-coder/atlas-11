#!/usr/bin/env node
/**
 * 웃음 탭 검사(주문 1216-0036 · 사장님 2026-12-16(서울) 00:36 「탭을 한나더 만들어 웃음 이라고 그래서 매일 그 웃음꾀 에서 3개졸목 찾아서 매일 1억 2펀씩 매수해 5일동안」
 *   — docs/design/smile-2026-12-16/order-0036.txt) · check_su.mjs 82 가 부름 · 혼자 돌리기: node scripts/atlas11/next/check_smile.mjs --base http://127.0.0.1:8826
 *   가) 자료 su/data/su-smile.json — 이 검사가 su/data/su-smile-in.json(장부 · 3시 바로 전 값 · 장 끝 값 · 한 시간 값)으로 따로 셈(su_smile.py · su_smile.mjs 를 부르지 않음)
 *       장날 닷새(12월 16 · 17 · 18 · 21 · 22일) · 하루 1억 2천만 원 · 하루 3곳까지 · 산 곳마다 같은 돈(하루 돈 ÷ 산 곳 수 · 원 아래 버림) · 주 수 = 나눈 돈 ÷ 산 값(소수 버림)
 *       · 산 값 = 그날 3시 바로 전 값(14:59 봉까지) · 없으면 굳은 장 끝 값(15:30) · 둘 다 없으면 아직 안 산 것 · 지금 값 · 번 돈 · 프로 · 날마다 · 모두(6억 원 넘지 않음) · 다음 고를 날
 *   나) 고른 셈 따로 다시 — 장부의 후보 7곳까지 · 꾀 점수 큰 차례 · 산 3곳 = 앞 3곳 · 거름 수(값 있는 곳 − 1만 원 이하 − 기록 짧은 곳 = 고른 바탕)
 *       · 웃음 속 칼 뜻 = 오후 2시 값이 스무 장날 앞 장 끝 값보다 높고 닷새 앞 장 끝 값보다 낮음 — 사이트 회사 자료(atlas/data/co · days)로 이 검사가 다시 셈
 *       · 오후 2시 값 = 그날 받은 값(13:59 봉까지) · 1만 원 넘음
 *   다) 화면 — 웃음 탭(#/l/u · 390 · 320): 아래 탭 여덟째 「웃음」 켜짐(보임 · 48 · 17) · 이 검사가 따로 만든 글(큰 한 줄 · 장날 닷새 곧은 선 · 산 돈 · 지금 값 · 번 돈 · 산 회사
 *       · 후보 보기 · 어떻게 골랐나요) · 빨강 = 늘어남 · 파랑 = 줄어듦 · 글 17 · 누르는 줄 48 · 넘침 0 · % 0 · 빈 값 0 · 쓰지 않을 말 0
 *   라) 영어판 — 한국어 0(회사 이름 = 남의 이름 data-proper 빼고 · 펼친 줄까지) · 넘침 0
 *   빗대어 탭(주문 1228-1554 · 2026-12-29 00:04 「맞아」) — 같은 검사를 CKB 로(check_su 83 · 혼자 돌리기 --which bit) · 꾀 빗대어 꾸짖기(g26) 뜻 = 자기 한 달이 0 아래가 아님(2시 값 ≥ 스무 장날 앞 장 끝 값
 *     · 사이트 회사 자료로 다시 셈) · 같은 업종 다른 회사들 한 달 가운데 값 < 0(장부의 i20) · 아래 탭 아홉째 「빗대어」(#/l/v) · 장날 닷새 12월 29 · 30일 · 1월 4 · 5 · 6일
 * 지키는 것: 앞날을 맞히지 않는다 · 사고팔기를 권하지 않는다 · 가짜 돈
 */
import {createRequire} from 'node:module';
import path from 'node:path';
import {screenHits, ruinHits} from '../../../site/next/words.js';
import {fetchJSON, guard, guardEnd} from './net.mjs'; // 자료 받기 — 막힘이면 기다렸다 다시(주문 1213-1951) · 서버 막힘 지킴(주문 1213-2359)
import {wonK, gainK} from './check_p7.mjs';

export const CKS = Object.freeze({id: 'smile', schema: 'su-smile-1', book: 'su-smile-book-1', inSchema: 'su-smile-in-1', rule: 'smile-v1', kind: 'g10', perDay: 120_000_000, three: 3, seven: 7, px: 10_000, all: 600_000_000,
  days: Object.freeze(['2026-12-16', '2026-12-17', '2026-12-18', '2026-12-21', '2026-12-22']), data: '/su/data/su-smile.json', dataIn: '/su/data/su-smile-in.json', hash: '#/l/u', page: 'smile', tabI: 7,
  h1: '웃음', h2: '웃음 속 칼 장부', next: '#/l/j', label: '웃음', kname: '웃음 속 칼', mean: '웃음 속 칼은 한 달 동안 오르다가 지난 닷새 동안 내린 회사를 골라요.', when: '12월 16 · 17 · 18 · 21 · 22일',
  notes: Object.freeze(['오후 2시 값으로 고르고, 오후 3시 바로 전 값에 사요.', '하루 돈을 산 곳마다 같은 돈으로 나눠요.', '산 회사는 팔지 않고 들고 있어요.', '12월 16일부터 장날 닷새 동안 사요.', '2025년 1월부터 지난 기록으로 셌을 때, 장이 오를 때도 내릴 때도 번 꾀예요.'])});
/** 빗대어 탭(주문 1228-1554) — 이 검사가 따로 아는 값 */
export const CKB = Object.freeze({id: 'bit', schema: 'su-bit-1', book: 'su-bit-book-1', inSchema: 'su-bit-in-1', rule: 'bit-v1', kind: 'g26', perDay: 120_000_000, three: 3, seven: 7, px: 10_000, all: 600_000_000,
  days: Object.freeze(['2026-12-29', '2026-12-30', '2027-01-04', '2027-01-05', '2027-01-06']), data: '/su/data/su-bit.json', dataIn: '/su/data/su-bit-in.json', hash: '#/l/v', page: 'bit', tabI: 8,
  h1: '빗대어', h2: '빗대어 꾸짖기 장부', next: '#/l/u', label: '빗대어', kname: '빗대어 꾸짖기', mean: '빗대어 꾸짖기는 같은 일을 하는 회사들이 한 달 동안 내릴 때, 혼자 버틴 회사를 골라요.', when: '12월 29 · 30일 · 1월 4 · 5 · 6일',
  notes: Object.freeze(['오후 2시 값으로 고르고, 오후 3시 바로 전 값에 사요.', '하루 돈을 산 곳마다 같은 돈으로 나눠요.', '산 회사는 팔지 않고 들고 있어요.', '12월 29일부터 장날 닷새 동안 사요.', '연말과 새해 첫날은 장이 쉬어서 끝날은 1월 6일이에요.', '12월 28일 꾀 탭 많이 오른 차례에서 1등이던 꾀예요.'])});
/** 아래 탭 아홉(주문 1228-1554) */
export const TABS9 = '오늘 꾀 사고팔 멈춤 기록 견줌 꾸준 웃음 빗대어';
const fin = v => typeof v === 'number' && Number.isFinite(v), same = (a, b) => JSON.stringify(a) === JSON.stringify(b), DAY = /^\d{4}-\d{2}-\d{2}$/, CODE = /^\d{6}$/;
const NF = new Intl.NumberFormat('ko-KR');
const WK = '일월화수목금토', mdK = d => +d.slice(5, 7) + '월 ' + +d.slice(8, 10) + '일', mdwK = d => mdK(d) + '(' + WK[new Date(d + 'T00:00:00Z').getUTCDay()] + ')';
const hmK = hm => { const h = +hm.slice(0, 2), m = +hm.slice(3, 5); return (h < 12 ? '오전 ' : '오후 ') + (h % 12 || 12) + '시' + (m ? ' ' + m + '분' : ''); };
const stK = v => (Math.round(v) > 0 ? 'up' : Math.round(v) < 0 ? 'dn' : 'eq');
const proK = (v, c) => (c > 0 ? Math.round((v - c) / c * 1000) / 10 : null);
/** 서울 때 · 장 끝 값이 굳은 날(지난날 · 그날은 오후 4시부터) — 이 검사의 셈 */
const kstK = iso => { const t = Date.parse(iso ?? ''); if (!Number.isFinite(t)) return null; const k = new Date(t + 9 * 36e5).toISOString(); return {day: k.slice(0, 10), hm: k.slice(11, 16)}; };
const finalK = (d, K) => !!K && (d < K.day || (d === K.day && K.hm >= '16:00'));
const nextK = (sealed, K, C = CKS) => C.days.find(d => !sealed.includes(d) && (!K || d >= K.day)) ?? null;

/** 가) 자료 따로 셈 — {bad: [까닭], view: 화면에 나올 글(이 검사가 만든 것)} */
export function smData(P, IN, C = CKS) {
  const bad = [], B = (ok, why) => { if (!ok) bad.push(why); return ok; };
  if (!B(!!P && P.schema === C.schema && P.rule === C.rule && P.kind === C.kind && same(P.week, C.days) && P.perDay === C.perDay && P.three === C.three && P.px === C.px,
    '꼴 ' + JSON.stringify({schema: P?.schema, rule: P?.rule, kind: P?.kind, week: P?.week, perDay: P?.perDay, three: P?.three}).slice(0, 240))) return {bad, view: null};
  const K = kstK(P.made), book = IN?.book ?? null, sealed = [], want = [];
  if (P.none) {
    B(Array.isArray(P.sealed) && !P.sealed.length && !Object.keys(book?.days ?? {}).length, '아직 — 고른 날 0');
    B(P.next === nextK([], K, C), '다음 고를 날 ' + JSON.stringify({got: P.next, want: nextK([], K, C)}));
  } else {
    if (!B(!!IN && IN.schema === C.inSchema && !!book && book.schema === C.book && book.rule === C.rule && book.kind === C.kind && IN.now === P.made, '검사 바탕 꼴 ' + JSON.stringify({in: IN?.schema, book: book?.schema, now: IN?.now, made: P.made}))) return {bad, view: null};
    sealed.push(...Object.keys(book.days).filter(d => C.days.includes(d) && book.days[d]?.rule === C.rule).sort());
    B(same(P.sealed, sealed), '고른 날 ' + JSON.stringify({got: P.sealed, want: sealed}));
    B(P.next === nextK(sealed, K, C), '다음 고를 날 ' + JSON.stringify({got: P.next, want: nextK(sealed, K, C)}));
    for (const d of sealed) {
      const L = (book.days[d].three ?? []).map(x => x?.c);
      B(L.length <= C.three && L.every(c => CODE.test(c ?? '')) && new Set(L).size === L.length, d + ' 3곳 꼴 ' + JSON.stringify(L));
      const per = L.length ? Math.floor(C.perDay / L.length) : 0;
      for (const c of L) {
        const t = IN.bars?.[d]?.t?.[c], cl = IN.closes?.[c]?.[d];
        const buy = Array.isArray(t) && fin(t[0]) && t[0] > 0 && /^\d{2}:\d{2}$/.test(String(t[1])) && String(t[1]) <= '14:59' ? [t[0], String(t[1])] : finalK(d, K) && fin(cl) && cl > 0 ? [cl, '15:30'] : null;
        const q = buy ? Math.floor(per / buy[0]) : 0;
        want.push({d, c, name: IN.names?.[c] ?? c, per, px: buy ? buy[0] : null, hm: buy ? buy[1] : null, q, cost: buy ? q * buy[0] : 0, done: !!buy && q > 0});
      }
    }
    const nowOf = c => { // 지금 값 = 가장 늦은 굳은 장 끝 값 · 그보다 늦은 날의 한 시간 값이 있으면 그 값
      const m = IN.closes?.[c] ?? {}; let lc = null;
      for (const d of Object.keys(m).sort()) if (DAY.test(d) && finalK(d, K) && fin(m[d]) && m[d] > 0) lc = [d, m[d]];
      const tp = IN.tick?.p?.[c];
      if (fin(tp) && tp > 0 && DAY.test(IN.tick?.day ?? '') && (!lc || IN.tick.day > lc[0])) return [tp, IN.tick.day + ' ' + IN.tick.hm];
      return lc ? [lc[1], lc[0] + ' 15:30'] : null; };
    for (const x of want) { const n = x.done ? nowOf(x.c) : null; x.now = x.done ? (n ? n[0] : x.px) : null; x.at = n ? n[1] : null; x.value = x.done ? x.q * x.now : 0; x.gain = x.value - x.cost; }
    const KEYS = ['d', 'c', 'name', 'per', 'px', 'hm', 'q', 'cost', 'done', 'now', 'at', 'value', 'gain'], got = Array.isArray(P.lots) ? P.lots : [];
    const lotBad = want.map((w, i) => (got[i] && KEYS.every(k => (got[i][k] ?? null) === (w[k] ?? null)) ? null : [i, got[i] ?? null, w])).filter(Boolean);
    B(got.length === want.length && !lotBad.length, '산 셈(3시 바로 전 값 · 나눈 돈 · 주 수 · 지금 값) ' + JSON.stringify(lotBad.slice(0, 2)).slice(0, 500));
    const daysW = sealed.map(d => { const L = want.filter(x => x.d === d); return {d, n: L.length, per: L.length ? Math.floor(C.perDay / L.length) : 0, bought: L.filter(x => x.done).length, cost: L.reduce((a, x) => a + x.cost, 0)}; });
    B(same(P.days, daysW) && daysW.every(x => x.cost <= C.perDay), '날마다 산 돈(하루 1억 2천만 원 안) ' + JSON.stringify({got: P.days, want: daysW}).slice(0, 400));
    const D = want.filter(x => x.done), cost = D.reduce((a, x) => a + x.cost, 0), value = D.reduce((a, x) => a + x.value, 0), TT = {n: D.length, cost, value, gain: value - cost, pro: proK(value, cost)};
    B(same(P.total, TT) && cost <= C.all, '모두 합(6억 원 안) ' + JSON.stringify({got: P.total, want: TT}));
    const ats = D.filter(x => x.at).map(x => x.at).sort(); B(P.at === (ats.length ? ats[ats.length - 1] : null), '지금 값 때 ' + JSON.stringify([P.at, ats.at(-1) ?? null]));
    const last = sealed.length ? book.days[sealed[sealed.length - 1]] : null, F = P.funnel;
    B(last ? !!F && F.day === last.day && same(F.universe, last.universe) && same(F.funnel, last.funnel) && same(F.three, (last.three ?? []).map(x => x.c))
      && same((F.cands ?? []).map(x => [x.c, x.name, x.score]), (last.cands ?? []).map(x => [x.c, IN.names?.[x.c] ?? x.c, fin(x.score) ? x.score : null])) : F === null, '고른 길 = 마지막 고른 날 기록');
  }
  // 화면 글(이 검사가 만듦)
  const T = P.none ? {n: 0, cost: 0, value: 0, gain: 0, pro: null} : P.total, days = P.none ? [] : P.days, wait = days.find(x => x.bought < x.n), lastD = days[days.length - 1];
  const big = !sealed.length ? mdwK(P.next ?? C.days[0]) + ' 오후 2시 값으로 처음 골라요.' : wait ? mdwK(wait.d) + ' 고른 ' + NF.format(wait.n) + '곳을 오후 3시 바로 전 값에 사요.'
    : !P.next ? '닷새 모두 샀어요. 팔지 않고 들고 있어요.' : !lastD.n ? mdwK(lastD.d) + ' 고른 곳이 없어서 사지 않았어요.' : mdwK(lastD.d) + ' ' + NF.format(lastD.bought) + '곳을 샀어요.';
  const money = T.cost > 0, atM = /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2})$/.exec(String(P.at ?? '')), ST = {done: '다 샀어요', picked: '골랐어요', wait: '기다려요'};
  const ds = [...new Set(want.map(x => x.d))].sort().reverse(), F = P.none ? null : P.funnel, U = F?.universe ?? {}, Z = F?.funnel ?? {};
  const view = {
    lead: ['장날마다 가짜 돈 ' + wonK(C.perDay) + '으로 3곳을 사요.', ...(!money && sealed.length ? ['아직 산 것이 없어요.'] : [])], big,
    next: sealed.length && P.next && !wait ? '다음은 ' + mdwK(P.next) + ' 오후 2시에 골라요.' : null,
    money: money ? [['산 돈', wonK(T.cost), 'cost', ''], ['지금 값', wonK(T.value), 'value', ''], ['번 돈', gainK(T.gain, T.pro), 'gain', stK(T.gain)]] : [],
    at: money && atM ? '지금 값은 ' + mdK(atM[1]) + ' ' + (atM[2] === '15:30' ? '장 끝 값' : hmK(atM[2]) + ' 값') + '이에요.' : null,
    track: C.days.map(d => { const x = days.find(y => y.d === d), st = x ? (x.bought >= x.n ? 'done' : 'picked') : 'wait'; return [String(+d.slice(8, 10)), st, mdwK(d) + ' ' + ST[st]]; }),
    lh: want.length ? (want.some(x => x.done) ? '산 회사' : '고른 회사') : null,
    lots: ds.flatMap(d => [['day', mdK(d) + (want.filter(x => x.d === d).every(x => x.done) ? ' 산 것' : ' 고른 것')], ...want.filter(x => x.d === d).map(x => ['lot', x.c, x.name, x.done ? gainK(x.gain, null) : '아직 안 샀어요', x.done ? stK(x.gain) : 'none',
      x.done ? '산 값 ' + wonK(x.px) + ' → 지금 ' + wonK(x.now) : '오후 3시 바로 전 값에 사요.'])]),
    more: F?.cands?.length ? '후보 보기' : null,
    candH: F?.cands?.length ? mdK(F.day) + ' ' + NF.format(F.cands.length) + '곳 가운데 남은 ' + NF.format(new Set(F.three).size) + '곳' : null,
    cands: (F?.cands ?? []).map(x => [x.c, x.name, F.three.includes(x.c)]),
    funnel: [U.all, U.in, Z.all, F?.cands?.length, F?.three?.length].map(n => (fin(n) ? NF.format(n) + '곳' : '아직'))};
  return {bad, view};
}

/** 나) 고른 셈 따로 다시 — book = 장부 · bars = {날: {w: {번호: [값, 'HH:MM']}}} · dates = 사이트 장날(atlas/data/days.json) · co = {번호: {close, k0}}(사이트 회사 자료) */
export function smPick(book, bars, dates, co, C = CKS) {
  const bad = [], B = (ok, why) => { if (!ok) bad.push(why); return ok; }, rows = {};
  const sealed = Object.keys(book?.days ?? {}).filter(d => C.days.includes(d)).sort();
  const closeAt = (c, d) => { const Q = co?.[c], i = dates.indexOf(d); if (!Q || !Array.isArray(Q.close) || !Number.isInteger(Q.k0) || i < 0) return null; const v = Q.close[i - Q.k0]; return fin(v) && v > 0 ? v : null; };
  for (const d of sealed) {
    const r = book.days[d], E = Array.isArray(r?.cands) ? r.cands : [], codes = E.map(x => x?.c), sc = E.map(x => x?.score), T3 = (r?.three ?? []).map(x => x?.c), U = r?.universe ?? {}, Z = r?.funnel ?? {};
    B(r?.rule === C.rule && r?.kind === C.kind && r?.day === d && r?.hm === '14:00', d + ' 기록 꼴 ' + JSON.stringify({rule: r?.rule, kind: r?.kind, day: r?.day}));
    B(E.length <= C.seven && codes.every(c => CODE.test(c ?? '')) && new Set(codes).size === codes.length && sc.every(fin) && same(sc, [...sc].sort((a, b) => b - a)), d + ' 후보 7곳까지 · 꾀 점수 큰 차례 ' + JSON.stringify(E.map(x => [x?.c, x?.score])).slice(0, 300));
    B(same(T3, codes.slice(0, C.three)), d + ' 산 3곳 = 앞 3곳 ' + JSON.stringify({T3, top: codes.slice(0, 3)}));
    B([U.all, U.priced, U.cheap, U.short, U.in].every(Number.isInteger) && U.in === U.priced - U.cheap - U.short && U.priced <= U.all && Z.n === U.in && Number.isInteger(Z.all) && Z.all >= E.length && Z.k === E.length,
      d + ' 거름 수 ' + JSON.stringify({U, Z}));
    const past = dates.filter(x => x < d), d5 = past[past.length - 5] ?? null, d20 = past[past.length - 20] ?? null;
    B(r?.d5 === d5 && r?.d20 === d20, d + ' 닷새 앞 · 스무 장날 앞 날 ' + JSON.stringify({got: [r?.d5, r?.d20], want: [d5, d20]}));
    const ev = E.map(x => { const w = bars?.[d]?.w?.[x.c], c5 = closeAt(x.c, d5), c20 = closeAt(x.c, d20);
      const base = Array.isArray(w) && w[0] === x.px && /^\d{2}:\d{2}$/.test(String(w[1])) && String(w[1]) <= '13:59' && x.p5 === c5 && x.p20 === c20 && x.px > C.px;
      // 꾀 뜻 — 웃음 속 칼(g10): 2시 값 > 스무 장날 앞 · < 닷새 앞 · 빗대어 꾸짖기(g26): 2시 값 ≥ 스무 장날 앞(자기 한 달 0 아래 아님) · 같은 업종 다른 회사들 한 달 가운데 값 < 0
      const mean = C.kind === 'g26' ? x.px >= c20 && fin(x.i20) && x.i20 < 0 && Number.isInteger(x.peers) && x.peers >= 1 && typeof x.ind === 'string' && x.ind.length > 0 : x.px > c20 && x.px < c5;
      return {c: x.c, ok: base && mean, px: x.px, w: w ?? null, p5: [x.p5, c5], p20: [x.p20, c20], i20: x.i20 ?? null}; });
    B(ev.every(x => x.ok), d + ' ' + C.kname + ' 뜻(' + (C.kind === 'g26' ? '2시 값이 스무 장날 앞보다 낮지 않음 · 같은 업종 다른 회사들 한 달 가운데 값 0 아래' : '오후 2시 값이 스무 장날 앞보다 높고 닷새 앞보다 낮음') + ' · 1만 원 넘음 · 사이트 회사 자료로 다시 셈) ' + JSON.stringify(ev.filter(x => !x.ok).slice(0, 2)));
    rows[d] = {n: E.length, three: T3, d5, d20};
  }
  return {bad, rows};
}

/* ── 다) 화면 ── */
const QUIET0 = ctx => ctx.route('**/api/price*', r => r.fulfill({status: 200, contentType: 'application/json', body: JSON.stringify({schema: 'su-price-1', day: '0000-00-00', status: 'closed', items: {}})}));
const lookSm = (p, pg = 'smile') => p.evaluate(pg => {
  const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), M = document.querySelector('#su main.sj-page[data-page="' + pg + '"]'), S = M?.querySelector(':scope > section.sj-sm');
  const vis = e => { const r = e.getBoundingClientRect(); if (!r.width || !r.height) return false; if (e.closest('details:not([open]) > :not(summary)')) return false; for (let x = e; x && x !== document.body; x = x.parentElement) { const s = getComputedStyle(x); if (s.display === 'none' || s.visibility === 'hidden') return false; } return true; };
  const fs = []; let rbBad = 0;
  if (M) { const w = document.createTreeWalker(M, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) { const e = n.parentElement; if (!n.nodeValue.trim() || !e || e.closest('svg') || !vis(e)) continue; fs.push(parseFloat(getComputedStyle(e).fontSize));
    const c = getComputedStyle(e).color, st = e.closest('[data-st]')?.getAttribute('data-st') ?? ''; if ((c === 'rgb(211, 47, 47)' && st !== 'up') || (c === 'rgb(21, 101, 192)' && st !== 'dn')) rbBad++; } }
  const col = e => (e ? getComputedStyle(e).color : ''), hb = e => { const r = e?.getBoundingClientRect(); return r ? [Math.round(r.width), Math.round(r.height)] : [0, 0]; };
  const nav = document.querySelector('#su nav.sj-tabs'), nr = nav?.getBoundingClientRect();
  const tabs = [...(nav?.querySelectorAll('a.sj-tab') ?? [])].map(a => { const sp = a.querySelector('span'), rg = document.createRange(); rg.selectNodeContents(sp); const tr = rg.getBoundingClientRect(), q = a.getBoundingClientRect();
    return [(sp?.textContent ?? '').trim(), a.getAttribute('href'), a.getAttribute('aria-current') === 'page', Math.round(q.width), Math.round(q.height), parseFloat(getComputedStyle(sp).fontSize), tr.left >= q.left - 0.5 && tr.right <= q.right + 0.5, q.left >= nr.left - 1 && q.right <= nr.right + 1]; });
  const more = S?.querySelector(':scope > details.sj-smmore'), how = S?.querySelector(':scope > details.sj-smhow');
  return {has: !!S, h1: t(M?.querySelector('h1')), mean: t(M?.querySelector(':scope > p.sj-smmean')), safe: t(M?.querySelector(':scope > p.sj-safe')), next: document.querySelector('#su .sj-next')?.getAttribute('href') ?? null, tabs,
    h2: t(S?.querySelector(':scope > h2.sj-p7h')), lead: [...(S?.querySelectorAll(':scope > p.sj-p7lead') ?? [])].map(t), big: t(S?.querySelector(':scope > p.sj-p7big')), nx: t(S?.querySelector(':scope > p.sj-p7next')) || null,
    money: [...(S?.querySelectorAll(':scope > ul.sj-p7m > li') ?? [])].map(li => [t(li.querySelector('.sj-p7mk')), t(li.querySelector('.sj-p7mv')), li.dataset.k, li.querySelector('.sj-p7mv')?.dataset.st ?? '', col(li.querySelector('.sj-p7mv'))]),
    at: t(S?.querySelector(':scope > p.sj-p7at')) || null,
    track: [...(S?.querySelectorAll(':scope > ol.sj-p7track > li') ?? [])].map(li => [t(li.querySelector('.sj-p7tk')), li.dataset.st ?? '', li.getAttribute('aria-label') ?? '', Math.round(li.querySelector('.sj-p7dot')?.getBoundingClientRect().top ?? -1)]),
    lh: t(S?.querySelector(':scope > h3.sj-p7lh')) || null,
    lots: [...(S?.querySelectorAll(':scope > ul.sj-smlots > li') ?? [])].map(li => { if (li.classList.contains('sj-p7lday')) return ['day', t(li)];
      const g = li.querySelector(':scope > .sj-p7l1 > .sj-p7lg'), co = li.querySelector(':scope > .sj-p7l1 > b.sj-p7co'), r = li.getBoundingClientRect();
      return ['lot', li.dataset.c, t(co), t(g), g?.dataset.st ?? '', t(li.querySelector(':scope > p.sj-p7lt')), co?.hasAttribute('data-proper') === true, col(g), r.height > 0 && r.width > 0]; }),
    more: more ? t(more.querySelector(':scope > summary')) : null, moreHW: hb(more?.querySelector(':scope > summary')), howS: t(how?.querySelector(':scope > summary')), howHW: hb(how?.querySelector(':scope > summary')),
    fs: fs.length ? Math.min(...fs) : 0, rbBad, over: document.documentElement.scrollWidth - innerWidth, text: M?.innerText ?? '', all: t(M), junk: /\b(null|undefined|NaN)\b|\?원/.test(t(M))};
}, pg);
const lookOpen = (p, pg = 'smile') => p.evaluate(pg => { const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), S = document.querySelector('#su main.sj-page[data-page="' + pg + '"] > section.sj-sm');
  const more = S?.querySelector(':scope > details.sj-smmore'), how = S?.querySelector(':scope > details.sj-smhow');
  return {moreOpen: !!more?.open, candH: t(more?.querySelector(':scope > h3.sj-p7h3')) || null, cands: [...(more?.querySelectorAll(':scope > ol.sj-p7e > li') ?? [])].map(li => [li.dataset.c, t(li.querySelector(':scope > b')), li.dataset.keep === '1', li.querySelector(':scope > b')?.hasAttribute('data-proper') === true, !!li.querySelector('.sj-p7tag')]),
    howOpen: !!how?.open, funnel: [...(how?.querySelectorAll(':scope ol.sj-smf > li .sj-p7fn') ?? [])].map(t), notes: [...(how?.querySelectorAll(':scope > p.sj-note') ?? [])].map(t)}; }, pg);
const SAFE = '지난 기록을 센 것이에요. 앞날을 맞히지 않아요. 사고팔기를 권하지 않아요.';

/** 다) · 라) 화면 검사 — check(ok, 이름, 까닭) 로 적음 */
export async function checkSmile({base, browser, check, QUIET = QUIET0, W = '82 ', BG = null, C = CKS}) { // BG = 서버 막힘 지킴(net.mjs guard — 부른 쪽 것을 같이 씀) · C = CKS(웃음) · CKB(빗대어)
  const J = u => fetchJSON(base + u, u), SEL = '#su main.sj-page[data-page="' + C.page + '"] section.sj-sm';
  const P = await J(C.data).catch(() => null), IN = P && !P.none ? await J(C.dataIn).catch(() => null) : null;
  const {bad, view} = smData(P, IN, C);
  check(!bad.length, W + '가) ' + C.label + ' 자료 — 장날 닷새(' + C.when + ') · 하루 1억 2천만 원 · 3곳까지 · 산 곳마다 같은 돈 · 주 수 · 산 값(3시 바로 전 · 없으면 굳은 장 끝 값) · 지금 값 · 번 돈 · 날마다 · 모두(6억 원 안) · 다음 고를 날(이 검사가 따로 셈)',
    JSON.stringify({bad: bad.slice(0, 4), sealed: P?.sealed ?? null}).slice(0, 900));
  if (P && !P.none && IN?.book) {
    const dates = (await J('/atlas/data/days.json').catch(() => null))?.dates ?? [], codes = [...new Set(Object.values(IN.book.days ?? {}).flatMap(r => (r?.cands ?? []).map(x => x?.c)).filter(c => CODE.test(c ?? '')))], co = {};
    for (const c of codes) co[c] = await J('/atlas/data/co/' + c + '.json').catch(() => null);
    const R2 = smPick(IN.book, IN.bars, dates, co, C);
    check(!R2.bad.length && Object.keys(R2.rows).length === P.sealed.length, W + '나) ' + C.label + ' 고른 셈 따로 다시 — 후보 7곳까지(꾀 점수 큰 차례) · 산 3곳 = 앞 3곳 · 거름 수 · ' + C.kname + ' 뜻(사이트 회사 자료로 다시 셈) · 1만 원 넘음',
      JSON.stringify({bad: R2.bad.slice(0, 3), rows: R2.rows}).slice(0, 900));
  }
  if (!view) return;
  const COL = {up: 'rgb(211, 47, 47)', dn: 'rgb(21, 101, 192)'}, colOk = (st, c) => (st === 'up' || st === 'dn' ? c === COL[st] : c !== COL.up && c !== COL.dn);
  for (const width of [390, 320]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx); const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG?.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    await p.goto(base + '/su/?v=' + Date.now() + C.hash, {waitUntil: 'networkidle', timeout: 30000}).catch(() => {}); await p.waitForSelector(SEL, {timeout: 20000}).catch(() => {}); await p.waitForTimeout(400);
    const g = await lookSm(p, C.page), why = [], I = C.tabI;
    const tabOk = g.tabs.length === 9 && g.tabs.map(x => x[0]).join(' ') === TABS9 && g.tabs[I][1] === C.hash && g.tabs[I][2] && g.tabs[I][7] && g.tabs.filter(x => x[2]).length === 1 && g.tabs.every(x => x[3] >= 47.5 && x[4] >= 47.5 && x[5] >= 16.95 && x[6]);
    if (!tabOk) why.push('아래 탭 「' + C.label + '」 ' + JSON.stringify(g.tabs.map(x => [x[0], x[2], x[3], x[4], x[6], x[7]])));
    if (!(g.has && g.h1 === C.h1 && g.mean === C.mean && g.safe === SAFE && g.next === C.next && g.h2 === C.h2)) why.push('쪽 꼴 ' + JSON.stringify({has: g.has, h1: g.h1, mean: g.mean, safe: g.safe, next: g.next, h2: g.h2}));
    if (!same(g.lead, view.lead) || g.big !== view.big || g.nx !== view.next) why.push('글 ' + JSON.stringify({lead: g.lead, big: g.big, next: g.nx, want: [view.lead, view.big, view.next]}));
    if (!same(g.money.map(x => x.slice(0, 4)), view.money) || !g.money.every(x => colOk(x[3], x[4]))) why.push('돈 ' + JSON.stringify({got: g.money, want: view.money}));
    if (g.at !== view.at) why.push('때 ' + JSON.stringify([g.at, view.at]));
    if (!same(g.track.map(x => x.slice(0, 3)), view.track) || new Set(g.track.map(x => x[3])).size !== 1) why.push('장날 닷새 곧은 선 ' + JSON.stringify({got: g.track, want: view.track}));
    if (g.lh !== view.lh) why.push('산 회사 머리 ' + JSON.stringify([g.lh, view.lh]));
    const lotsOk = g.lots.length === view.lots.length && view.lots.every((w, i) => { const o = g.lots[i]; return o && o[0] === w[0] && (w[0] === 'day' ? o[1] === w[1] : o[1] === w[1] && o[2] === w[2] && o[3] === w[3] && o[4] === w[4] && o[5] === w[5] && o[6] && colOk(w[4], o[7]) && o[8]); });
    if (!lotsOk) why.push('산 회사 ' + JSON.stringify({got: g.lots.slice(0, 4), want: view.lots.slice(0, 4)}));
    if (g.more !== view.more || (view.more && (g.moreHW[0] < 47.5 || g.moreHW[1] < 47.5)) || g.howS !== '어떻게 골랐나요' || g.howHW[1] < 47.5) why.push('접이 ' + JSON.stringify({more: g.more, want: view.more, mh: g.moreHW, how: g.howS, hh: g.howHW}));
    if (g.fs < 16.95 || g.over > 0 || /%/.test(g.all) || g.junk || g.rbBad || errs.length) why.push('17 · 넘침 · % · 빈 값 · 빨강 파랑 ' + JSON.stringify({fs: g.fs, over: g.over, pct: /%/.test(g.all), junk: g.junk, rb: g.rbBad, errs: errs.slice(0, 2)}));
    const hit = [...screenHits(g.text), ...ruinHits(g.text)].map(x => x.word ?? x); if (hit.length) why.push('쓰지 않을 말 ' + JSON.stringify(hit));
    // 접이 둘을 펼침 — 후보(남은 3곳 표 · 회사 이름 = 남의 이름) · 어떻게 골랐나요(거름 수 · 알림 다섯)
    if (view.more) { await p.click('#su section.sj-sm details.sj-smmore > summary').catch(() => {}); await p.waitForTimeout(300); }
    await p.click('#su section.sj-sm details.sj-smhow > summary').catch(() => {}); await p.waitForTimeout(300);
    const o = await lookOpen(p, C.page), g2 = await lookSm(p, C.page);
    const candOk = !view.more || (o.moreOpen && o.candH === view.candH && same(o.cands.map(x => [x[0], x[1], x[2]]), view.cands) && o.cands.every(x => x[3] && x[4] === x[2]));
    if (!candOk || !o.howOpen || !same(o.funnel, view.funnel) || !same(o.notes, C.notes)) why.push('펼친 줄 ' + JSON.stringify({o, want: {candH: view.candH, cands: view.cands, funnel: view.funnel}}).slice(0, 600));
    if (g2.fs < 16.95 || g2.over > 0 || /%/.test(g2.all) || g2.junk || g2.rbBad) why.push('펼친 뒤 17 · 넘침 · % · 빈 값 · 빨강 파랑 ' + JSON.stringify({fs: g2.fs, over: g2.over, junk: g2.junk, rb: g2.rbBad}));
    const hit2 = [...screenHits(g2.text), ...ruinHits(g2.text)].map(x => x.word ?? x); if (hit2.length) why.push('펼친 뒤 쓰지 않을 말 ' + JSON.stringify(hit2));
    check(!why.length, W + width + ' 다) ' + C.label + ' 탭 — 아래 탭 「' + C.label + '」 켜짐(보임 · 48 · 17 · 탭 아홉) · 큰 한 줄 · 장날 닷새 곧은 선 · 산 돈 · 지금 값 · 번 돈(빨강 늘어남 · 파랑 줄어듦) · 산 회사(날마다 · 산 값 → 지금) · 후보 보기 · 어떻게 골랐나요 · 17 · 48 · 넘침 0 · % 0(이 검사가 만든 글)',
      JSON.stringify(why.slice(0, 4)).slice(0, 1200));
    await ctx.close();
  }
  for (const width of [390, 320]) { // 라) 영어판 — 한국어 0(회사 이름 = 남의 이름 data-proper 빼고 · 펼친 줄까지) · 켜진 탭 보임 · 넘침 0
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx); const p = await ctx.newPage();
    await p.goto(base + '/su/?hl=en&v=' + Date.now() + C.hash, {waitUntil: 'networkidle', timeout: 30000}).catch(() => {}); await p.waitForSelector(SEL, {timeout: 20000}).catch(() => {}); await p.waitForTimeout(800);
    if (view.more) { await p.click('#su section.sj-sm details.sj-smmore > summary').catch(() => {}); await p.waitForTimeout(300); }
    await p.click('#su section.sj-sm details.sj-smhow > summary').catch(() => {}); await p.waitForTimeout(1200);
    const e = await p.evaluate(pg => { const M = document.querySelector('#su main.sj-page[data-page="' + pg + '"]'), nav = document.querySelector('#su nav.sj-tabs'), nr = nav?.getBoundingClientRect();
      const lab = [...(M?.querySelectorAll('[aria-label]') ?? []), ...(nav ? [nav, ...nav.querySelectorAll('[aria-label]')] : [])].map(x => x.getAttribute('aria-label')).join(' ');
      const strip = el => { let s = el?.innerText ?? ''; const vs = [...new Set([...(el?.querySelectorAll('[data-proper]') ?? [])].map(x => x.innerText).filter(Boolean))].sort((a, b) => b.length - a.length); for (const v of vs) s = s.split(v).join(' '); return s; }; // 긴 이름부터 뺌(틀림 장부 331)
      const tabs = [...(nav?.querySelectorAll('a.sj-tab') ?? [])].map(a => { const sp = a.querySelector('span'), rg = document.createRange(); rg.selectNodeContents(sp); const tr = rg.getBoundingClientRect(), q = a.getBoundingClientRect(); return [(sp?.textContent ?? '').trim(), a.getAttribute('aria-current') === 'page', Math.round(q.width), Math.round(q.height), tr.left >= q.left - 0.5 && tr.right <= q.right + 0.5, q.left >= nr.left - 1 && q.right <= nr.right + 1]; });
      return {lang: document.documentElement.lang, has: !!M?.querySelector('section.sj-sm'), t: (strip(M) + ' ' + (nav?.innerText ?? '')).replace(/\s+/g, ' ').trim(), lab, tabs, over: document.documentElement.scrollWidth - innerWidth}; }, C.page);
    const tabOk = e.tabs.length === 9 && e.tabs.filter(x => x[1]).length === 1 && e.tabs[C.tabI][1] && e.tabs[C.tabI][5] && e.tabs.every(x => x[2] >= 47.5 && x[3] >= 47.5 && x[4]);
    check(e.lang === 'en' && e.has && !!e.t && !/[가-힣]/.test(e.t + e.lab) && tabOk && e.over <= 0, W + width + ' 라) 영어판 ' + C.label + ' 탭 — 한국어 0(회사 이름 빼고 · 펼친 줄까지) · 켜진 탭 보임 · 넘침 0',
      JSON.stringify({lang: e.lang, tabOk, over: e.over, bad: (e.t + ' ' + e.lab).match(/[가-힣][^ ]*/g)?.slice(0, 6) ?? [], tabs: e.tabs.map(x => [x[0], x[1], x[2], x[4], x[5]]), t: e.t.slice(0, 120)}).slice(0, 700));
    await ctx.close();
  }
}

// 혼자 돌리기 — node scripts/atlas11/next/check_smile.mjs --base http://127.0.0.1:8826
if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) {
  const argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
  const require = createRequire(String(arg('--pw', process.env.PW_DIR || '/opt/node-tools/')).replace(/\/?$/, '/'));
  let chromium; try { ({chromium} = require('playwright')); } catch { ({chromium} = createRequire(import.meta.url)('playwright')); }
  const base = String(arg('--base', 'http://127.0.0.1:8826')).replace(/\/$/, ''), R = {pass: 0, fail: 0};
  const check = (ok, name, why = '') => { if (ok) R.pass++; else { R.fail++; console.log('실패', name, why ? '— ' + String(why).slice(0, 900) : ''); } };
  const browser = await chromium.launch(process.env.PW_EXE ? {executablePath: process.env.PW_EXE} : {});
  const BG = guard(browser, base); // 서버 막힘 지킴(주문 1213-2359)
  const which = arg('--which', 'all'), CS = which === 'smile' ? [CKS] : which === 'bit' ? [CKB] : [CKS, CKB]; // 혼자 돌리기 — 둘 다(웃음 82 · 빗대어 83)
  for (const C of CS) await checkSmile({base, browser, check, BG, C, W: C === CKB ? '83 ' : '82 '});
  await browser.close();
  await guardEnd(BG, (k, x) => check(false, k, x));
  console.log(`웃음 · 빗대어 탭 검사 — 통과 ${R.pass} · 실패 ${R.fail}`); process.exit(R.fail ? 1 : 0);
}
