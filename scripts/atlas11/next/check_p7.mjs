#!/usr/bin/env node
/**
 * 꾀 일곱 새 장부 검사(주문 1211-0150 · 사장님 2026-12-11(서울) 01:41 · 01:50 · 01:55 「응」 — docs/design/pick7-2026-12-11/order-0150.txt)
 *   check_su.mjs 80 이 부름 · 혼자 돌리기: node scripts/atlas11/next/check_p7.mjs --base http://127.0.0.1:8826
 *   가) 자료 su/data/su-pick7.json — 이 검사가 따로 셈(고르기 su_pick7.py · 장부 su_pick7.mjs 를 부르지 않음)
 *       다섯 장날 · 꾀 일곱 · 6억 원 · 하루 1억 2천만 원 · 산 곳마다 같은 돈(하루 돈 ÷ 산 곳 수 · 원 아래 버림) · 주 수 = 나눈 돈 ÷ 산 값(소수 버림)
 *       · 산 값 = 3시 바로 전(14:59 봉까지) 또는 장 끝 값(15:30) · 산 돈 · 지금 값 · 번 돈 · 프로 · 꾀마다 · 모두 · 날마다 · 하루 돈 · 모든 돈 넘지 않음
 *       · 하루 안에 같은 회사 둘 0 · 11곳 오를 몫 큰 차례 · 3곳은 11곳 안 · 산 회사 = 그날 3곳
 *   둘째 판(주문 1214-1655 · 12월 15일부터): 장날마다 매주(이번 주 월 ~ 금 · 다음 고를 날 · 쉬는 날 = 장 달력 · 이 검사가 따로 셈) · 하루 1억 2천만 원 · 모든 돈 끝 없음
 *       · 꾀마다 후보 40곳까지(가까운 차례) · 증거 서른여섯(여섯 갈래 × 여섯) · 회사마다 500만 번 흉내
 *   나) 고른 셈 따로 다시 — su/data/su-pick7-in.json(꾀마다 후보(첫 판 11곳 · 둘째 판 40곳까지)의 지난 장날 로그 오름 · 같이 움직임 · 증거 · 그 셈의 오를 몫 · 남은 번 수)
 *       ① 오를 몫 = 열두 각도(250 · 120 · 60 장날 × 하루씩 뽑기 · 닷새 묶음 × 그대로 · 출렁임 맞춤)의 닷새 뒤 합이 0 보다 클 몫 — 닷새 묶음은 모두 셈 · 하루씩은 이 검사의 씨앗으로 흉내
 *       ② 소거 = 번마다 증거 일곱 무게(디리클레 1)로 반대가 가장 큰 곳부터 여덟 곳을 하나씩 뺌(일곱째 = 남은 곳과 같이 움직임 · 뺄 때마다 다시 셈) — 이 검사의 씨앗으로
 *       · 그 셈과 오차 안(번 수로 정한 폭) · 3곳 = 남은 번 수 큰 차례 · 이 검사의 3곳이 다르면 셋째와 넷째 사이가 오차 폭 안일 때만
 *   다) 화면 — 꾸준 탭(#/l/j) 맨 위 칸(390 · 320) 한눈에 판(주문 1212-0402) · 이 검사가 따로 만든 글 · 큰 한 줄(한 일) · 다섯 장날 곧은 선(점 다섯 같은 높이) · 꾀마다 산 회사가 누르지 않아도 보임(회사마다 번 돈 · 산 값 → 지금)
 *       · 꾀마다 작은 접이(날마다 · 11곳 가운데 남은 3곳) · 빨강 = 늘어남 · 파랑 = 줄어듦 · 글 17 · 누르는 줄 48 · 넘침 0 · % 0 · 영어판 한국어 0(회사 이름 빼고)
 * 지키는 것: 앞날을 맞히지 않는다 · 사고팔기를 권하지 않는다 · 가짜 돈
 */
import {createRequire} from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import {NAME as NM} from '../../../site/su/su-sonja-36.js';
import {screenHits, ruinHits} from '../../../site/next/words.js';
import {fetchJSON, guard, guardEnd} from './net.mjs'; // 자료 받기 — 막힘이면 기다렸다 다시(주문 1213-1951) · 서버 막힘 지킴(주문 1213-2359)

export const CK7 = Object.freeze({week: Object.freeze(['2026-12-11', '2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17']), kinds: Object.freeze(['g33', 'g23', 'g25', 'g31', 'g10', 'g05', 'g11']),
  money: 600_000_000, perDay: 120_000_000, pool: 365, eleven: 11, three: 3, evid: Object.freeze(['prob', 'down', 'wild', 'hot', 'small', 'far', 'same']), wins: Object.freeze([250, 120, 60]), horizon: 5,
  // 둘째 판(주문 1214-1655 · 사장님 2026-12-14(서울) 16:55 · 17:00 「응 맞아」) — 12월 15일부터 · 평일 장날마다 매주 · 1만 원 넘는 곳마다 500만 번 흉내 · 서른여섯 가지(여섯 갈래 × 여섯) · 꾀마다 후보 40곳 → 3곳
  from: '2026-12-11', rule1: 'pick7-v1', rule2: 'pick7-v2', v2From: '2026-12-15', forty: 40, runsMc: 5_000_000,
  lens: Object.freeze(['prob', 'room', 'down', 'split', 'base', 'ind', 'r20', 'r60', 'r120', 'ma20', 'ma120', 'today', 'hot', 'jump', 'high', 'streak', 'dn', 'skew',
    'wild', 'surge', 'limit', 'splitf', 'halt', 'tail', 'gap', 'short', 'small', 'late', 'cheap', 'flat', 'far', 'lagind', 'lagmk', 'beta', 'worst', 'same'])});
/** 장 달력의 쉬는 날(저장소 public/data/rolling-calendar.json — 이 검사가 따로 읽음 · 없으면 빈 것) */
const HOL = (() => { try { const c = JSON.parse(fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), '../../../public/data/rolling-calendar.json'), 'utf8')); return c?.holidays && typeof c.holidays === 'object' ? c.holidays : {}; } catch { return {}; } })();
const wdOf = d => new Date(d + 'T00:00:00Z').getUTCDay(), addD = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
/** 고를 날(평일 · 12월 11일부터 · 쉬는 날 뺌) · 그 주 월 ~ 금 · 다음 고를 날 — 이 검사의 셈 */
export const ckDay = (d, hol = HOL) => /^\d{4}-\d{2}-\d{2}$/.test(d ?? '') && d >= CK7.from && wdOf(d) >= 1 && wdOf(d) <= 5 && !hol?.[d];
export const ckWeek = d => { const m = addD(d, -((wdOf(d) + 6) % 7)); return [0, 1, 2, 3, 4].map(i => addD(m, i)); };
export const ckNext = (sealed, today, hol = HOL) => { let d = today < CK7.from ? CK7.from : today; for (let i = 0; i < 20; i++, d = addD(d, 1)) if (ckDay(d, hol) && !sealed.includes(d)) return d; return null; };
const fin = v => typeof v === 'number' && Number.isFinite(v), same = (a, b) => JSON.stringify(a) === JSON.stringify(b), DAY = /^\d{4}-\d{2}-\d{2}$/;
const NF = new Intl.NumberFormat('ko-KR');
/** 이 검사의 돈 글(화면 코드를 쓰지 않음) — 「1억 2,000만원」 · 「95만 7,870원」 · 「0원」 */
export const wonK = v => { const a = Math.round(Math.abs(v)), e = Math.floor(a / 1e8), m = Math.floor((a % 1e8) / 1e4), r = a % 1e4; return [e ? NF.format(e) + '억' : '', m ? NF.format(m) + '만' : '', r || (!e && !m) ? NF.format(r) : ''].filter(Boolean).join(' ') + '원'; };
const WK = '일월화수목금토', mdK = d => +d.slice(5, 7) + '월 ' + +d.slice(8, 10) + '일', mdwK = d => mdK(d) + '(' + WK[new Date(d + 'T00:00:00Z').getUTCDay()] + ')';
const hmK = hm => { const h = +hm.slice(0, 2), m = +hm.slice(3, 5); return (h < 12 ? '오전 ' : '오후 ') + (h % 12 || 12) + '시' + (m ? ' ' + m + '분' : ''); };
const stK = v => (Math.round(v) > 0 ? 'up' : Math.round(v) < 0 ? 'dn' : 'eq');
export const gainK = (g, pro) => { const st = stK(g); return (st === 'up' ? '▲ ' : st === 'dn' ? '▼ ' : '') + wonK(g) + (fin(pro) ? ' · ' + (Math.round(Math.abs(pro) * 10) / 10).toFixed(1) + '프로' : ''); };
const proK = (v, c) => (c > 0 ? Math.round((v - c) / c * 1000) / 10 : null);

/** 가) 자료 따로 셈 — {bad: [까닭], view: 화면에 나올 글(이 검사가 만든 것)} */
export function p7Data(P) {
  const bad = [], B = (ok, why) => { if (!ok) bad.push(why); return ok; };
  if (!B(!!P && P.schema === 'su-pick7-1' && [CK7.rule1, CK7.rule2].includes(P.rule) && P.weekly === true && P.money === null && same(P.kinds, CK7.kinds) && P.perDay === CK7.perDay && Array.isArray(P.week) && P.week.length === 5,
    '꼴 ' + JSON.stringify({schema: P?.schema, rule: P?.rule, weekly: P?.weekly, week: P?.week, kinds: P?.kinds, money: P?.money, perDay: P?.perDay}).slice(0, 200))) return {bad, view: null};
  const sealed = P.none ? [] : P.sealed, today = typeof P.made === 'string' ? new Date(Date.parse(P.made) + 9 * 36e5).toISOString().slice(0, 10) : CK7.from;
  const wantNext = P.none ? CK7.from : ckNext(sealed ?? [], today), wantWeek = ckWeek(wantNext ?? sealed?.[sealed.length - 1] ?? CK7.from);
  B(P.next === wantNext && same(P.week, wantWeek) && same(P.off ?? [], wantWeek.filter(d => !ckDay(d))), '다음 고를 날 · 이번 주 ' + JSON.stringify({next: P.next, wantNext, week: P.week, wantWeek, off: P.off}));
  if (P.none) B(Array.isArray(P.sealed) && !P.sealed.length, '아직 — 고른 날 0');
  else {
    B(Array.isArray(sealed) && sealed.every(d => ckDay(d, {})) && same(sealed, [...new Set(sealed)].sort()), '고른 날 ' + JSON.stringify(sealed));
    B(Array.isArray(P.days) && same(P.days.map(x => x.d), sealed), '날 목록');
    B(Array.isArray(P.lots), '산 셈 목록');
  }
  const lots = P.none ? [] : (P.lots ?? []);
  for (const d of sealed) {
    const L = lots.filter(x => x.d === d), n = L.length, per = n ? Math.floor(CK7.perDay / n) : 0, D = P.days.find(x => x.d === d) ?? {};
    B(n > 0 && n <= CK7.kinds.length * CK7.three && D.n === n && D.per === per && L.every(x => x.per === per), d + ' 산 곳 수 · 나눈 돈 ' + JSON.stringify({n, per, D}));
    B(CK7.kinds.every(k => L.filter(x => x.k === k).length <= CK7.three) && new Set(L.map(x => x.c)).size === n && L.every(x => CK7.kinds.includes(x.k) && /^\d{6}$/.test(x.c)), d + ' 꾀마다 셋 · 같은 회사 둘 0');
    const cost = L.reduce((a, x) => a + (x.cost ?? 0), 0);
    B(D.bought === L.filter(x => x.done).length && D.cost === cost && cost <= CK7.perDay, d + ' 그날 산 돈 ' + JSON.stringify({cost, D}));
  }
  for (const x of lots) {
    const ok = x.done ? fin(x.px) && x.px > 0 && typeof x.hm === 'string' && ((/^\d{2}:\d{2}$/.test(x.hm) && x.hm <= '14:59') || x.hm === '15:30') && Number.isInteger(x.q) && x.q === Math.floor(x.per / x.px) && x.q > 0
      && x.cost === x.q * x.px && fin(x.now) && x.now > 0 && x.value === x.q * x.now && x.gain === x.value - x.cost && (typeof x.at === 'string' || (x.at === null && x.now === x.px)) // 산 뒤 값이 아직 없으면 산 값 그대로
      : x.px === null && x.q === 0 && x.cost === 0 && x.value === 0 && x.gain === 0 && x.now === null;
    B(ok && typeof x.name === 'string' && !!x.name, '한 산 셈 ' + JSON.stringify(x).slice(0, 200));
  }
  const sumK = L => { const D = L.filter(x => x.done), cost = D.reduce((a, x) => a + x.cost, 0), value = D.reduce((a, x) => a + x.value, 0); return {n: D.length, cost, value, gain: value - cost, pro: proK(value, cost)}; };
  if (!P.none) {
    for (const k of CK7.kinds) {
      const W = sumK(lots.filter(x => x.k === k)), G = P.byKind?.[k];
      B(!!G && G.n === W.n && G.cost === W.cost && G.value === W.value && G.gain === W.gain && G.pro === W.pro, k + ' 꾀 합 ' + JSON.stringify({G: G && {...G, line: undefined}, W}));
      const line = G?.line ?? [];
      B(Array.isArray(line) && line.every(r => Array.isArray(r) && /^\d{4}-\d{2}-\d{2}( \d{2}:\d{2})?$/.test(r[0]) && r[2] > 0 && fin(r[1]) && r[3] === proK(r[1], r[2])) && same(line.map(r => r[0]), [...line.map(r => r[0])].sort()) && new Set(line.map(r => r[0])).size === line.length
        && (!line.length || !/ /.test(line[line.length - 1][0]) || (line[line.length - 1][1] === W.value && line[line.length - 1][2] === W.cost)) && (W.n > 0 || !line.length), k + ' 날마다 ' + JSON.stringify(line).slice(0, 200));
    }
    const TT = sumK(lots); B(same(P.total, TT) && TT.cost <= CK7.perDay * sealed.length, '모두 합 ' + JSON.stringify({got: P.total, want: TT}));
    const ats = lots.filter(x => x.done && x.at).map(x => x.at).sort(); B(P.at === (ats.length ? ats[ats.length - 1] : null), '지금 값 때 ' + P.at);
    const F = P.funnel, last = sealed[sealed.length - 1], v2 = last >= CK7.v2From;
    if (B(!!F && F.day === last && F.rule === (v2 ? CK7.rule2 : CK7.rule1) && P.rule === F.rule && fin(F.universe?.all) && fin(F.universe?.in) && F.universe.in <= F.universe.all && Number.isInteger(F.pool) && F.pool <= CK7.pool, '고른 길 ' + JSON.stringify({rule: F?.rule, u: F?.universe ?? null}))) {
      for (const k of CK7.kinds) {
        const E = F.cands?.[k] ?? [], T3 = F.three?.[k] ?? [], codes = E.map(x => x.c), ups = E.map(x => x.up), nears = E.map(x => x.near);
        B(new Set(codes).size === codes.length && ups.every(fin) && (v2 ? E.length <= CK7.forty && nears.every(fin) && same(nears, [...nears].sort((a, b) => b - a)) : E.length <= CK7.eleven && same(ups, [...ups].sort((a, b) => b - a))),
          k + (v2 ? ' 후보 40곳(가까운 차례)' : ' 11곳') + ' ' + JSON.stringify(E).slice(0, 160));
        B(T3.length === Math.min(CK7.three, E.length) && T3.every(c => codes.includes(c)) && same([...T3].sort(), lots.filter(x => x.d === last && x.k === k).map(x => x.c).sort()), k + ' 3곳 = 산 회사 ' + JSON.stringify(T3));
      }
      B(CK7.kinds.reduce((a, k) => a + (F.cands?.[k]?.length ?? 0), 0) <= F.pool, '후보들은 365곳 안');
      // 꾀마다 365곳(주문 1212-1409) — 꾀 일곱 모두 · 번호 겹침 없음 · 합 = 365곳 수 · 11곳은 그 꾀의 365곳 안
      const PK = F.poolK, allK = CK7.kinds.flatMap(k => (Array.isArray(PK?.[k]) ? PK[k] : []));
      B(!!PK && CK7.kinds.every(k => Array.isArray(PK[k])) && allK.length === F.pool && new Set(allK).size === allK.length && CK7.kinds.every(k => (F.cands?.[k] ?? []).every(x => PK[k].includes(x.c))), '꾀마다 365곳 ' + JSON.stringify(CK7.kinds.map(k => PK?.[k]?.length ?? null)));
    }
  }
  // 화면 글(이 검사가 만듦) — 한눈에 판(주문 1212-0402): 큰 한 줄 = 한 일 · 다섯 장날 곧은 선 · 꾀마다 산 회사가 늘 보임(회사마다 번 돈 · 산 값 → 지금) · 꾀마다 작은 접이(날마다 · 고른 11곳)
  const T = P.none ? {n: 0, cost: 0, value: 0, gain: 0, pro: null} : P.total, wait = (P.days ?? []).find(x => x.bought < x.n);
  const big = !sealed.length ? mdwK(P.next ?? CK7.from) + ' 오후 2시 값으로 처음 골라요.' : wait ? mdwK(wait.d) + ' 고른 ' + NF.format(wait.n) + '곳을 오후 3시 바로 전 값에 사요.'
    : !P.next ? '다섯 장날 모두 샀어요. 팔지 않고 들고 있어요.' : mdwK(sealed[sealed.length - 1]) + ' ' + NF.format(lots.filter(x => x.d === sealed[sealed.length - 1] && x.done).length) + '곳을 샀어요.';
  const atM = /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2})$/.exec(String(P.at ?? '')), money = T.cost > 0;
  const F = P.funnel ?? null, all = fin(F?.universe?.all) ? F.universe.all : fin(P.all) ? P.all : null; // 화면 p7Funnel 과 같은 차례 — 그날 고르기가 센 모든 회사 먼저(틀림 장부 330)
  const ST = {done: '다 샀어요', picked: '골랐어요', wait: '기다려요', off: '쉬는 날'}, V2 = F?.rule === CK7.rule2;
  const view = {
    lead: ['장날마다 가짜 돈 ' + wonK(CK7.perDay) + '으로 꾀마다 3곳을 사요.'], big,
    next: sealed.length && P.next && !wait ? '다음은 ' + mdwK(P.next) + ' 오후 2시에 골라요.' : null,
    money: money ? [['산 돈', wonK(T.cost), 'cost'], ['지금 값', wonK(T.value), 'value'], ['번 돈', gainK(T.gain, T.pro), 'gain', stK(T.gain)]] : null,
    none: !money && sealed.length ? '아직 산 것이 없어요.' : null,
    at: money && atM ? '지금 값은 ' + mdK(atM[1]) + ' ' + (atM[2] === '15:30' ? '장 끝 값' : hmK(atM[2]) + ' 값') + '이에요.' : null,
    track: wantWeek.map(d => { const x = (P.days ?? []).find(y => y.d === d), st = x ? (x.bought >= x.n ? 'done' : 'picked') : !ckDay(d) ? 'off' : 'wait'; return [String(+d.slice(8, 10)), st, mdwK(d) + ' ' + ST[st]]; }),
    lh: lots.length ? '꾀마다 산 회사' : '꾀 일곱',
    rows: CK7.kinds.map((k, i) => { const G = P.none ? {n: 0, line: []} : P.byKind[k], L = lots.filter(x => x.k === k), e11 = F?.cands?.[k] ?? [], ds = [...new Set(L.map(x => x.d))].sort();
      const line = G.line ?? [], more = line.length > 1 || e11.length > 0;
      return {k, no: String(i + 1), name: NM[k], v: G.n ? gainK(G.gain, G.pro) : '아직 안 샀어요', st: G.n ? stK(G.gain) : 'none',
        lots: ds.flatMap(d => L.filter(x => x.d === d).map(x => ({c: x.c, name: x.name, g: x.done ? gainK(x.gain, null) : '아직 안 샀어요', gst: x.done ? stK(x.gain) : 'none', lt: x.done ? '산 값 ' + wonK(x.px) + ' → 지금 ' + wonK(x.now) : '오후 3시 바로 전 값에 사요.'}))),
        ldays: ds.length > 1 ? ds.map(d => mdK(d) + ' 산 것') : [],
        more: more ? (line.length > 1 ? (V2 ? '날마다 · 후보 보기' : '날마다 · 고른 11곳 보기') : (V2 ? '후보 보기' : '고른 11곳 보기')) : null,
        daily: line.length > 1 ? line.map(r => { const m = /^(\d{4}-\d{2}-\d{2})(?: (\d{2}:\d{2}))?$/.exec(r[0]), g = stK(r[1] - r[2]); return [m ? mdK(m[1]) + (m[2] ? ' ' + hmK(m[2]) : '') : r[0], (g === 'up' ? '▲ ' : g === 'dn' ? '▼ ' : '') + (fin(r[3]) ? (Math.round(Math.abs(r[3]) * 10) / 10).toFixed(1) + '프로' : wonK(r[1] - r[2]))]; }) : [],
        e11: e11.map(x => [x.c, (F.three?.[k] ?? []).includes(x.c)]), e11h: e11.length ? mdK(F.day) + ' ' + NF.format(e11.length) + '곳 가운데 남은 ' + NF.format((F.three?.[k] ?? []).length) + '곳' : null}; }),
    funnel: [all, F ? F.universe?.in : null, F ? F.pool : CK7.pool, F ? CK7.kinds.reduce((a, k) => a + (F.cands?.[k]?.length ?? 0), 0) : (P.rule === CK7.rule2 ? 280 : 77), F ? CK7.kinds.reduce((a, k) => a + (F.three?.[k]?.length ?? 0), 0) : 21].map(n => (fin(n) ? NF.format(n) + '곳' : '1만 원 넘는 곳'))};
  return {bad, view};
}

/* ── 나) 고른 셈 따로 다시 ── */
/** 이 검사의 씨앗 — mulberry32 */
export function rng32(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const seedOf = s => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const UP_EPS = 1e-5; // 닷새 뒤 합이 이만큼 넘어야 오름(제자리 닷새 · 셈 찌꺼기는 오름 아님 — su_pick7.py UP_EPS 와 같은 잣대)
const nanstd = a => { const v = a.filter(fin); if (!v.length) return NaN; const m = v.reduce((s, x) => s + x, 0) / v.length; return Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / v.length); };
/** ① 오를 몫(한 회사) — lr = 지난 장날 로그 오름(빈 값 null) · 닷새 묶음 각도는 모두 셈 · 하루씩 각도는 runs 번 흉내 */
export function upOf(lr, runs, rnd) {
  const Z = lr.map(v => (fin(v) ? v : 0)), v20 = nanstd(lr.slice(-20)), H = CK7.horizon;
  let acc = 0, na = 0;
  for (const w of CK7.wins) for (const blk of [false, true]) for (const sc of [false, true]) {
    let X = Z.slice(-w);
    if (sc) { const vw = nanstd(lr.slice(-w)), f = vw > 0 && fin(v20) ? v20 / vw : 1; X = X.map(x => x * f); }
    if (blk) { let c = 0, up = 0; const cs = [0]; for (const x of X) cs.push((c += x)); for (let i = H; i < cs.length; i++) if (cs[i] - cs[i - H] > UP_EPS) up++; acc += up / (cs.length - H); }
    else { let up = 0; const m = X.length; for (let r = 0; r < runs; r++) { let s2 = 0; for (let h = 0; h < H; h++) s2 += X[Math.floor(rnd() * m)]; if (s2 > UP_EPS) up++; } acc += up / runs; }
    na++;
  }
  return acc / na;
}
/** ② 소거(한 꾀) — ev = 증거(일곱 또는 서른여섯에서 「같이 움직임」 뺀 것) × n · cabs = n × n(대각 0) → 남은 몫(n)
 *  「남은 곳과 같이 움직임」 = 남은 곳끼리 같이 움직인 합(뺄 때마다 뺀 곳 몫을 덜어 다시 셈) · 남은 곳 안 차례(0 ~ 1) — 후보 40곳도 빠르게(차례는 거의 그대로라 끼워 넣기 정렬) */
export function keepOf(ev, cabs, runs, rnd) {
  const n = ev[0].length, keep = new Array(n).fill(0), E = ev.length;
  const col0 = Array.from({length: n}, (_, j) => { let s = 0; for (let i = 0; i < n; i++) s += cabs[i][j]; return s; });
  const sm = new Array(n), rk = new Array(n), base = new Array(n), g = new Array(E + 1), W = new Array(E + 1);
  for (let r = 0; r < runs; r++) {
    let sg = 0; for (let x = 0; x <= E; x++) { g[x] = -Math.log(1 - rnd()); sg += g[x]; } for (let x = 0; x <= E; x++) W[x] = g[x] / sg;
    for (let j = 0; j < n; j++) { let s = 0; for (let x = 0; x < E; x++) s += W[x] * ev[x][j]; base[j] = s; sm[j] = col0[j]; }
    const less = (a, b) => sm[a] < sm[b] || (sm[a] === sm[b] && a < b);
    const ord = [...Array(n).keys()];
    const isort = () => { for (let p = 1; p < ord.length; p++) { const v = ord[p]; let q = p - 1; while (q >= 0 && less(v, ord[q])) { ord[q + 1] = ord[q]; q--; } ord[q + 1] = v; } };
    isort();
    for (let step = 0; step < n - CK7.three; step++) {
      const na = ord.length, den = Math.max(na - 1, 1);
      for (let p = 0; p < na; p++) rk[ord[p]] = p;
      let worst = -1, ws = -Infinity;
      for (let p = 0; p < na; p++) { const j = ord[p], sc = base[j] + W[E] * (rk[j] / den) + j * 1e-12; if (sc > ws || (sc === ws && j < worst)) { ws = sc; worst = j; } }
      ord.splice(rk[worst], 1);
      for (const j of ord) sm[j] -= cabs[worst][j];
      isort();
    }
    for (const j of ord) keep[j]++;
  }
  return keep.map(x => x / runs);
}
/** 나) 그 셈과 맞댐 — {bad, rows: {k: {up: [[그 셈, 이 검사]…], keep: […], three, mine}}} */
export function p7Redo(P, IN, {upRuns = 30000, elRuns = 40000, mc = CK7.runsMc} = {}) { // mc = 둘째 판 회사마다 흉내 번 수(시험만 작게)
  const bad = [], rows = {}, B = (ok, why) => { if (!ok) bad.push(why); return ok; };
  const sealed = P?.none ? [] : (P?.sealed ?? []);
  if (!sealed.length) { B(IN == null, '고른 날이 없는데 검사 바탕이 있음'); return {bad, rows}; }
  const F = P.funnel, last = sealed[sealed.length - 1], v2 = last >= CK7.v2From, EV = v2 ? CK7.lens : CK7.evid, nEl = elRuns; // 둘째 판 = 서른여섯 가지 · 꾀마다 후보 40곳까지
  if (!B(!!IN && IN.schema === 'su-pick7-chk-1' && IN.rule === (v2 ? CK7.rule2 : CK7.rule1) && IN.day === last && same(IN.evid, EV) && same(IN.wins, CK7.wins) && IN.horizon === CK7.horizon && IN.k && typeof IN.k === 'object',
    '검사 바탕 꼴 ' + JSON.stringify({schema: IN?.schema, rule: IN?.rule, day: IN?.day, last}))) return {bad, rows};
  for (const k of CK7.kinds) {
    const E = F?.cands?.[k] ?? [], T3 = F?.three?.[k] ?? [], C = IN.k[k];
    if (E.length <= CK7.three) { B(C == null && same(T3, E.map(x => x.c)), k + ' 후보가 셋 이하 — 모두 남음'); continue; }
    const n = E.length;
    if (!B(!!C && same(C.c, E.map(x => x.c)) && same(C.up, E.map(x => x.up)) && Array.isArray(C.lr) && C.lr.length === n && C.lr.every(r => Array.isArray(r) && r.length >= 60 && r.length <= 250 && r.every(v => v === null || fin(v)))
      && Array.isArray(C.cabs) && C.cabs.length === n && C.cabs.every((r, i) => r.length === n && r[i] === 0 && r.every((v, j) => fin(v) && v >= 0 && v <= 1 && Math.abs(v - C.cabs[j][i]) < 1e-9))
      && Array.isArray(C.ev) && C.ev.length === EV.length - 1 && C.ev.every(r => r.length === n && r.every(v => fin(v) && v >= 0 && v <= 1)) && (!v2 || C.mc === mc)
      && Number.isInteger(C.nb) && C.nb > 0 && Array.isArray(C.keep) && C.keep.length === n && C.keep.every(v => Number.isInteger(v) && v >= 0 && v <= C.nb), k + ' 검사 바탕 ' + JSON.stringify({c: C?.c?.length, nb: C?.nb}))) continue;
    // 그 셈의 3곳 = 남은 번 수 큰 차례(같으면 오를 몫 · 번호)
    const pr = C.keep.map(v => v / C.nb), o = [...Array(n).keys()].sort((a, b) => C.keep[b] - C.keep[a] || C.up[b] - C.up[a] || (C.c[a] < C.c[b] ? -1 : 1));
    B(same(o.slice(0, CK7.three).map(i => C.c[i]), T3), k + ' 3곳 = 남은 번 수 큰 차례 ' + JSON.stringify({T3, want: o.slice(0, 3).map(i => C.c[i])}));
    const rnd = rng32(seedOf('check-p7|' + IN.day + '|' + k));
    const ups = C.lr.map(r => upOf(r, upRuns, rnd)), tolU = 5 * Math.sqrt(0.25 / (v2 ? C.mc : C.nb) + 0.25 / (24 * upRuns)) + 0.002;
    const keep = keepOf(C.ev, C.cabs, nEl, rnd), tolK = 5 * Math.sqrt(0.25 / C.nb + 0.25 / nEl) + 0.002;
    const badU = ups.map((u, i) => [C.c[i], C.up[i], Math.round(u * 1e4) / 1e4]).filter(([, a, b]) => Math.abs(a - b) > tolU);
    const badK = keep.map((u, i) => [C.c[i], Math.round(pr[i] * 1e4) / 1e4, Math.round(u * 1e4) / 1e4]).filter(([, a, b]) => Math.abs(a - b) > tolK);
    B(!badU.length, k + ' 오를 몫 따로 셈 오차 ' + tolU.toFixed(4) + ' 넘음 ' + JSON.stringify(badU).slice(0, 200));
    B(!badK.length, k + ' 소거 따로 셈 오차 ' + tolK.toFixed(4) + ' 넘음 ' + JSON.stringify(badK).slice(0, 200));
    const mine = [...Array(n).keys()].sort((a, b) => keep[b] - keep[a] || a - b).slice(0, CK7.three).map(i => C.c[i]), gap = pr[o[CK7.three - 1]] - pr[o[CK7.three]];
    B(same([...mine].sort(), [...T3].sort()) || gap <= 2 * tolK, k + ' 이 검사의 3곳 ' + JSON.stringify({mine, T3, gap: Math.round(gap * 1e4) / 1e4}));
    rows[k] = {tolU, tolK, gap, up: ups.map((u, i) => [C.up[i], Math.round(u * 1e4) / 1e4]), keep: keep.map((u, i) => [Math.round(pr[i] * 1e4) / 1e4, Math.round(u * 1e4) / 1e4]), three: T3, mine};
  }
  return {bad, rows};
}

/* ── 다) 화면 ── */
const QUIET0 = ctx => ctx.route('**/api/price*', r => r.fulfill({status: 200, contentType: 'application/json', body: JSON.stringify({schema: 'su-price-1', day: '0000-00-00', status: 'closed', items: {}})}));
const lookSec = p => p.evaluate(() => {
  const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), M = document.querySelector('#su main.sj-page[data-page="steady"]'), S = M?.querySelector(':scope > section.sj-p7');
  const kj = M?.querySelector(':scope > section.sj-kj'), order = !!S && !!kj && !!(S.compareDocumentPosition(kj) & Node.DOCUMENT_POSITION_FOLLOWING);
  const vis = e => { const r = e.getBoundingClientRect(); if (!r.width || !r.height) return false; if (e.closest('details:not([open]) > :not(summary)')) return false; for (let x = e; x && x !== document.body; x = x.parentElement) { const s = getComputedStyle(x); if (s.display === 'none' || s.visibility === 'hidden') return false; } return true; };
  const fs = []; let rbBad = 0;
  if (S) { const w = document.createTreeWalker(S, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) { const e = n.parentElement; if (!n.nodeValue.trim() || !e || e.closest('svg') || !vis(e)) continue; fs.push(parseFloat(getComputedStyle(e).fontSize));
    const c = getComputedStyle(e).color, st = e.closest('[data-st]')?.getAttribute('data-st') ?? ''; if ((c === 'rgb(211, 47, 47)' && st !== 'up') || (c === 'rgb(21, 101, 192)' && st !== 'dn')) rbBad++; } }
  const col = e => (e ? getComputedStyle(e).color : '');
  const track = [...(S?.querySelectorAll(':scope > ol.sj-p7track > li') ?? [])].map(li => [t(li.querySelector('.sj-p7tk')), li.dataset.st ?? '', li.getAttribute('aria-label') ?? '', Math.round(li.querySelector('.sj-p7dot')?.getBoundingClientRect().top ?? -1), getComputedStyle(li.querySelector('.sj-p7tk') ?? li, '::after').content]);
  const rows = [...(S?.querySelectorAll(':scope > ol.sj-p7l > li.sj-p7li') ?? [])].map(li => { const v = li.querySelector(':scope > .sj-p7hd .sj-p7v'), ms = li.querySelector(':scope > details.sj-p7more > summary.sj-p7ms'), mr = ms?.getBoundingClientRect();
    return {k: li.dataset.k ?? '', st: li.dataset.st ?? '', no: t(li.querySelector(':scope > .sj-p7hd .sj-p7no')), name: t(li.querySelector(':scope > .sj-p7hd .sj-p7nm')), v: t(v), col: col(v),
      lots: [...li.querySelectorAll(':scope > ul.sj-p7lots > li.sj-p7lot')].map(x => { const g = x.querySelector(':scope > .sj-p7l1 > .sj-p7lg'), co = x.querySelector(':scope > .sj-p7l1 > b.sj-p7co'), r = x.getBoundingClientRect();
        return {c: x.dataset.c, name: t(co), proper: co?.hasAttribute('data-proper') === true, g: t(g), gst: g?.dataset.st ?? '', gcol: col(g), lt: t(x.querySelector(':scope > p.sj-p7lt')), seen: r.height > 0 && r.width > 0}; }),
      ldays: [...li.querySelectorAll(':scope > ul.sj-p7lots > li.sj-p7lday')].map(t), more: ms ? t(ms) : null, moreH: mr ? Math.round(mr.height) : 0, moreW: mr ? Math.round(mr.width) : 0}; });
  return {has: !!S, order, h2: t(S?.querySelector(':scope > h2.sj-p7h')), lead: [...(S?.querySelectorAll(':scope > p.sj-p7lead') ?? [])].map(t), big: t(S?.querySelector(':scope > p.sj-p7big')), next: t(S?.querySelector(':scope > p.sj-p7next')) || null,
    money: [...(S?.querySelectorAll(':scope > ul.sj-p7m > li') ?? [])].map(li => [t(li.querySelector('.sj-p7mk')), t(li.querySelector('.sj-p7mv')), li.dataset.k, li.querySelector('.sj-p7mv')?.dataset.st ?? '', getComputedStyle(li.querySelector('.sj-p7mv') ?? li).color]),
    at: t(S?.querySelector(':scope > p.sj-p7at')) || null, track, lh: t(S?.querySelector(':scope > h3.sj-p7lh')), rows,
    funnel: [...(S?.querySelectorAll(':scope ol.sj-p7f > li .sj-p7fn') ?? [])].map(t), howH: Math.round(S?.querySelector(':scope > details.sj-p7how > summary')?.getBoundingClientRect().height ?? 0),
    fs: fs.length ? Math.min(...fs) : 0, rbBad, over: document.documentElement.scrollWidth - innerWidth, text: S?.innerText ?? '', all: t(S), junk: /\b(null|undefined|NaN)\b/.test(t(S))};
});
const lookMore = (p, k) => p.evaluate(k => { const t = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim(), d = document.querySelector('#su section.sj-p7 details.sj-p7more[data-k="' + k + '"]');
  return {open: !!d?.open, daily: [...(d?.querySelectorAll(':scope > ol.sj-p7dl > li') ?? [])].map(li => [t(li.querySelector('.sj-p7dd')), t(li.querySelector('.sj-p7dv'))]),
    e11h: t([...(d?.querySelectorAll(':scope > h3.sj-p7h3') ?? [])].find(h => /가운데 남은/.test(h.textContent))) || null, e11: [...(d?.querySelectorAll(':scope > ol.sj-p7e > li') ?? [])].map(li => [li.dataset.c, li.dataset.keep === '1', li.querySelector(':scope > b')?.hasAttribute('data-proper') === true, !!li.querySelector('.sj-p7tag')])}; }, k);
/** 다) 화면 검사 — check(ok, 이름, 까닭) 로 적음 */
export async function checkP7({base, browser, check, QUIET = QUIET0, W = '80 ', BG = null}) { // BG = 서버 막힘 지킴(net.mjs guard · 주문 1213-2359 — 부른 쪽 것을 같이 씀)
  const J = u => fetchJSON(base + u, u); // 막힘(429 · 5xx · 진짜 사이트 403 · 망 끊김)이면 기다렸다 다시(주문 1213-1951) · 404 같은 보통 답은 바로 Error(주소 + 번호)
  const P = await J('/su/data/su-pick7.json').catch(() => null), IN = await J('/su/data/su-pick7-in.json').catch(() => null);
  const {bad, view} = p7Data(P);
  check(!bad.length, W + '가) 자료 — 장날마다 매주(이번 주 · 다음 고를 날 · 쉬는 날) · 꾀 일곱 · 하루 1억 2천만 원 · 산 곳마다 같은 돈 · 주 수 · 산 값(3시 바로 전) · 꾀마다 · 모두 · 날마다 · 같은 회사 둘 0 · 3곳 = 산 회사(이 검사가 따로 셈) · 고른 날 ' + (P?.sealed?.length ?? '?'),
    JSON.stringify({bad: bad.slice(0, 4), sealed: P?.sealed ?? null}).slice(0, 900));
  const t0 = Date.now(), R2 = view ? p7Redo(P, IN) : {bad: ['자료 꼴'], rows: {}};
  check(!R2.bad.length, W + '나) 고른 셈 따로 다시 — 꾀마다 후보(첫 판 11곳 · 둘째 판 40곳까지) 오를 몫(열두 각도 · 닷새 뒤) · 소거(하나씩 빼 3곳 · 증거 일곱 · 둘째 판 서른여섯) 이 검사의 씨앗으로 · 오차 안 · 3곳(' + (Date.now() - t0) + 'ms)',
    JSON.stringify({bad: R2.bad.slice(0, 4), rows: Object.fromEntries(Object.entries(R2.rows).map(([k, r]) => [k, {gap: r.gap, mine: r.mine, three: r.three}]))}).slice(0, 900));
  if (!view) return;
  const COL = {up: 'rgb(211, 47, 47)', dn: 'rgb(21, 101, 192)'};
  const colOk = (st, c) => (st === 'up' || st === 'dn' ? c === COL[st] : c !== COL.up && c !== COL.dn);
  const firstK = view.rows.find(r => r.more)?.k ?? null;
  for (const width of [390, 320]) {
    const ctx = await browser.newContext({viewport: {width, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx); const p = await ctx.newPage(), errs = []; p.on('pageerror', e => { if (!BG?.holdErr(e)) errs.push(String(e?.message ?? e).slice(0, 200)); });
    await p.goto(base + '/su/?v=' + Date.now() + '#/l/j', {waitUntil: 'networkidle', timeout: 30000}).catch(() => {}); await p.waitForSelector('#su main.sj-page[data-page="steady"] section.sj-p7', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(400);
    const g = await lookSec(p), why = [];
    if (!(g.has && g.order && g.h2 === '꾀 일곱 새 장부')) why.push('칸 ' + JSON.stringify([g.has, g.order, g.h2]));
    if (!same(g.lead, view.lead) || g.big !== view.big || (g.next ?? null) !== view.next) why.push('글 ' + JSON.stringify({lead: g.lead, big: g.big, next: g.next, want: [view.lead, view.big, view.next]}));
    const wantM = view.money ? view.money.map(([a, b, k, st]) => [a, b, k, st ?? '']) : [];
    if (!same(g.money.map(x => x.slice(0, 4)), wantM) || (view.money && !g.money.every(x => colOk(x[3], x[4])))) why.push('돈 ' + JSON.stringify({got: g.money, want: wantM}));
    if ((g.at ?? null) !== view.at) why.push('때 ' + JSON.stringify([g.at, view.at]));
    if (view.none && !g.text.includes(view.none)) why.push('아직 산 것 없음 글');
    // 다섯 장날 곧은 선 — 날 숫자 · 칠한 모양 · 이름표 · 점 다섯이 한 줄(같은 높이) · 「일」 붙음
    const trOk = same(g.track.map(x => x.slice(0, 3)), view.track) && new Set(g.track.map(x => x[3])).size === 1 && g.track.every(x => x[4] === '"일"');
    if (!trOk) why.push('다섯 장날 곧은 선 ' + JSON.stringify({got: g.track, want: view.track}));
    if (g.lh !== view.lh) why.push('꾀마다 산 회사 머리 ' + JSON.stringify([g.lh, view.lh]));
    // 꾀 일곱 덩이 — 누르지 않아도 회사마다 이름 · 번 돈(빨강 · 파랑) · 산 값 → 지금
    const rowBad = view.rows.map((w, i) => { const r = g.rows[i]; if (!r) return [i, null];
      const lotsOk = r.lots.length === w.lots.length && w.lots.every((x, j) => { const o = r.lots[j]; return o.c === x.c && o.name === x.name && o.proper && o.g === x.g && o.gst === x.gst && colOk(x.gst, o.gcol) && o.lt === x.lt && o.seen; });
      return r.k === w.k && r.no === w.no && r.name === w.name && r.v === w.v && r.st === w.st && colOk(w.st, r.col) && lotsOk && same(r.ldays, w.ldays) && (r.more ?? null) === w.more && (!w.more || (r.moreH >= 47.5 && r.moreW >= 47.5))
        ? null : [i, {...r, lots: r.lots.slice(0, 2)}, {...w, lots: w.lots.slice(0, 2), e11: undefined, daily: undefined}]; }).filter(Boolean);
    if (g.rows.length !== 7 || rowBad.length) why.push('꾀 일곱 덩이 ' + JSON.stringify(rowBad.slice(0, 2)));
    if (!same(g.funnel, view.funnel) || g.howH < 47.5) why.push('고른 길 ' + JSON.stringify({got: g.funnel, want: view.funnel, h: g.howH}));
    if (g.fs < 16.95 || g.over > 0 || /%/.test(g.all) || g.junk || g.rbBad || errs.length) why.push('17 · 넘침 · % · 빈 값 · 빨강 파랑 ' + JSON.stringify({fs: g.fs, over: g.over, pct: /%/.test(g.all), junk: g.junk, rb: g.rbBad, errs: errs.slice(0, 2)}));
    const hit = [...screenHits(g.text), ...ruinHits(g.text)].map(x => x.word ?? x); if (hit.length) why.push('쓰지 않을 말 ' + JSON.stringify(hit));
    // 작은 접이 — 첫 꾀의 날마다 · 고른 11곳 가운데 남은 3곳 · 고른 길
    if (firstK) {
      await p.click('#su section.sj-p7 details.sj-p7more[data-k="' + firstK + '"] > summary').catch(() => {}); await p.waitForTimeout(300);
      await p.click('#su section.sj-p7 details.sj-p7how > summary').catch(() => {}); await p.waitForTimeout(300);
      const o = await lookMore(p, firstK), w = view.rows.find(r => r.k === firstK), g2 = await lookSec(p);
      const e11Ok = same(o.e11.map(x => [x[0], x[1]]), w.e11) && o.e11.every(x => x[2] && x[3] === x[1]) && (o.e11h ?? null) === w.e11h;
      if (!(o.open && same(o.daily, w.daily) && e11Ok)) why.push('작은 접이 ' + JSON.stringify({o: {...o, e11: o.e11.slice(0, 3)}, want: {daily: w.daily, e11: w.e11.slice(0, 3), e11h: w.e11h}}));
      if (g2.fs < 16.95 || g2.over > 0 || /%/.test(g2.all) || g2.rbBad) why.push('펼친 뒤 17 · 넘침 · % · 빨강 파랑 ' + JSON.stringify({fs: g2.fs, over: g2.over, rb: g2.rbBad}));
      const hit2 = [...screenHits(g2.text), ...ruinHits(g2.text)].map(x => x.word ?? x); if (hit2.length) why.push('펼친 뒤 쓰지 않을 말 ' + JSON.stringify(hit2));
    }
    check(!why.length, W + width + ' 다) 꾸준 탭 맨 위 「꾀 일곱 새 장부」 한눈에 판 — 첫 칸 · 큰 한 줄(한 일) · 이번 주 장날 곧은 선 · 산 돈 · 지금 값 · 번 돈(빨강 늘어남 · 파랑 줄어듦) · 꾀마다 산 회사(누르지 않아도 · 회사마다 번 돈 · 산 값 → 지금) · 작은 접이(48 · 날마다 · 후보 가운데 남은 3곳) · 고른 길 · 17 · 넘침 0 · % 0',
      JSON.stringify(why.slice(0, 4)).slice(0, 1200));
    await ctx.close();
  }
  { // 영어판 — 칸 안 한국어 0(회사 이름 = 남의 이름 data-proper 은 그대로) · 펼친 줄 · 고른 길까지
    const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
    await QUIET(ctx); const p = await ctx.newPage();
    await p.goto(base + '/su/?hl=en&v=' + Date.now() + '#/l/j', {waitUntil: 'networkidle', timeout: 30000}).catch(() => {}); await p.waitForSelector('#su main.sj-page[data-page="steady"] section.sj-p7', {timeout: 20000}).catch(() => {}); await p.waitForTimeout(1500);
    if (firstK) { await p.click('#su section.sj-p7 details.sj-p7more[data-k="' + firstK + '"] > summary').catch(() => {}); await p.waitForTimeout(300); }
    await p.click('#su section.sj-p7 details.sj-p7how > summary').catch(() => {}); await p.waitForTimeout(1200);
    const e = await p.evaluate(() => { const S = document.querySelector('#su section.sj-p7'), out = []; if (S) { const w = document.createTreeWalker(S, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) { const t = n.nodeValue.trim(); if (t && /[가-힣]/.test(t) && !n.parentElement.closest('[data-proper]')) out.push(t.slice(0, 50)); } }
      return {lang: document.documentElement.lang, has: !!S, ko: out, lab: [...(S?.querySelectorAll('[aria-label]') ?? []), ...(S ? [S] : [])].map(x => x.getAttribute('aria-label') ?? '').filter(x => /[가-힣]/.test(x)), over: document.documentElement.scrollWidth - innerWidth}; });
    check(e.lang === 'en' && e.has && !e.ko.length && !e.lab.length && e.over <= 0, W + '라) 영어판 「꾀 일곱 새 장부」 — 한국어 0(회사 이름 빼고 · 펼친 줄 · 고른 길까지) · 넘침 0', JSON.stringify(e).slice(0, 600));
    await ctx.close();
  }
}

// 혼자 돌리기 — node scripts/atlas11/next/check_p7.mjs --base http://127.0.0.1:8826
if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) {
  const argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
  const require = createRequire(String(arg('--pw', process.env.PW_DIR || '/opt/node-tools/')).replace(/\/?$/, '/'));
  let chromium; try { ({chromium} = require('playwright')); } catch { ({chromium} = createRequire(import.meta.url)('playwright')); }
  const base = String(arg('--base', 'http://127.0.0.1:8826')).replace(/\/$/, ''), R = {pass: 0, fail: 0};
  const check = (ok, name, why = '') => { if (ok) R.pass++; else { R.fail++; console.log('실패', name, why ? '— ' + String(why).slice(0, 600) : ''); } };
  const browser = await chromium.launch(process.env.PW_EXE ? {executablePath: process.env.PW_EXE} : {});
  const BG = guard(browser, base); // 서버 막힘 지킴(주문 1213-2359)
  await checkP7({base, browser, check, BG}); await browser.close();
  await guardEnd(BG, (k, x) => check(false, k, x)); // 끝 — 맡은 것을 다시 받아 봄 · 못 받으면 실패
  console.log(`꾀 일곱 새 장부 검사 — 통과 ${R.pass} · 실패 ${R.fail}`); process.exit(R.fail ? 1 : 0);
}
