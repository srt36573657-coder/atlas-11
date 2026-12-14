#!/usr/bin/env node
/**
 * 꾀 일곱 새 장부 — 산 셈 · 번 돈(주문 1211-0150 · 사장님 2026-12-11(서울) 01:41 · 01:50 · 01:55 「응」 — docs/design/pick7-2026-12-11/order-0150.txt)
 *   고르기는 scripts/atlas11/next/su_pick7.py(오후 2시 값 · 2,557곳 → 1만 원 넘는 곳 → 꾀 일곱에 가까운 365곳 → 꾀마다 11 → 3 · 단계마다 1,000,000번) — 장부 reports/atlas11/su21/pick7.json
 *   이 파일: 고른 날마다 하루 1억 2천만 원을 산 곳마다 같은 돈으로 나눠 그날 3시 바로 전 값(분봉 14:59 봉까지 · 없으면 그날 장 끝 값)에 산 셈(가짜 돈)
 *     · 주 수 = 나눈 돈 ÷ 산 값(소수 버림) · 팔지 않고 들고 있음(파는 말씀 없음) · 꾀마다 산 돈 · 지금 값 · 번 돈 · 프로 · 날마다 장 끝 값 꺾은선
 *     · 첫 판 다섯 장날(12월 11일 ~ 17일 · 모두 6억 원) → 둘째 판(주문 1214-1655 · 12월 15일부터) 평일 장날마다 매주 이어 감(하루 1억 2천만 원)
 *   쓰는 법: node scripts/atlas11/next/su_pick7.mjs --repo <저장소> --live <dist> --out <dist>/su/data/su-pick7.json
 * 지키는 것: 앞날을 맞히지 않는다 · 사고팔기를 권하지 않는다 · 진짜 돈이 오가지 않는다 · 결측을 0 으로 채우지 않는다
 */
import fs from 'node:fs';
import path from 'node:path';

export const P7 = Object.freeze({rule: 'pick7-v1', schema: 'su-pick7-1', book: 'su-pick7-book-1', from: '2026-12-11',
  week: Object.freeze(['2026-12-11', '2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17']),
  kinds: Object.freeze(['g33', 'g23', 'g25', 'g31', 'g10', 'g05', 'g11']), money: 600_000_000, perDay: 120_000_000, pool: 365, eleven: 11, three: 3, px: 10_000, runs: 1_000_000, buyHm: '14:59',
  // 둘째 판(주문 1214-1655 · 사장님 2026-12-14(서울) 16:55 · 17:00 「응 맞아」) — 12월 15일부터 · 1만 원 넘는 곳마다 500만 번 흉내 · 서른여섯 가지 따지기 · 오를 가능성 큰 365곳 · 꾀마다 후보 40곳 → 3곳
  //   · 평일 장날마다 매주 이어 감(하루 1억 2천만 원 · 모두 얼마까지라는 끝 없음) · 첫 판 다섯 장날 가운데 앞 두 날(12월 11일 · 14일)은 첫 판 그대로
  rule2: 'pick7-v2', v2From: '2026-12-15', rules: Object.freeze(['pick7-v1', 'pick7-v2']), forty: 40, runsMc: 5_000_000});
export const P7_WEEK = P7.week;
/** 고를 날인가 — 12월 11일부터 평일(장이 안 연 날은 오후 2시 값이 없어 고르지 않음 · 장 달력이 있으면 그 쉬는 날도 뺌) */
export const p7Day = (d, hol = {}) => DAYRE.test(d ?? '') && d >= P7.from && ![0, 6].includes(new Date(d + 'T00:00:00Z').getUTCDay()) && !hol?.[d];
const DAYRE = /^\d{4}-\d{2}-\d{2}$/;
/** 그날의 후보(첫 판 = 꾀마다 11곳 eleven · 둘째 판 = 꾀마다 40곳까지 cands) */
export const p7Cands = rec => (rec?.rule === P7.rule2 ? rec?.cands : rec?.eleven) ?? {};
/** d 가 든 주의 월 ~ 금 */
export const p7WeekOf = d => { const t = Date.parse(d + 'T00:00:00Z'), wd = new Date(t).getUTCDay(), mon = t - ((wd + 6) % 7) * 864e5; return [0, 1, 2, 3, 4].map(i => new Date(mon + i * 864e5).toISOString().slice(0, 10)); };
/** 다음에 고를 날 — 오늘(서울)이 고를 날이고 아직 안 골랐으면 오늘 · 아니면 그 뒤 첫 고를 날(쉬는 날 hol 뺌) */
export const p7Next = (sealed, K, hol = {}) => { let d = K?.day ?? P7.from; if (d < P7.from) d = P7.from;
  for (let i = 0; i < 20; i++, d = new Date(Date.parse(d + 'T00:00:00Z') + 864e5).toISOString().slice(0, 10)) if (p7Day(d, hol) && !sealed.includes(d)) return d;
  return null; };
const DAY = /^\d{4}-\d{2}-\d{2}$/, CODE = /^\d{6}$/;
const fin = v => typeof v === 'number' && Number.isFinite(v);
/** 장부가 고른 회사 모두(번호 차례) */
export const p7Codes = book => [...new Set(Object.values(book?.days ?? {}).flatMap(r => P7.kinds.flatMap(k => (r?.three?.[k] ?? []).map(x => x?.c))).filter(c => CODE.test(c ?? '')))].sort();
/** 장부 꼴 */
export const p7BookOk = b => !!b && b.schema === P7.book && P7.rules.includes(b.rule) && b.days && typeof b.days === 'object';
/** 장날 하루 산 몫 — [{k, c}] (꾀 차례 · 꾀 안 차례) */
export const p7Lots = rec => P7.kinds.flatMap(k => (rec?.three?.[k] ?? []).filter(x => CODE.test(x?.c ?? '')).map(x => ({k, c: x.c})));
/** 산 곳마다 나눈 돈 — 하루 돈 ÷ 산 곳 수(원 아래 버림) */
export const p7Per = n => (n > 0 ? Math.floor(P7.perDay / n) : 0);

/** 한국 날 · 때 — {day: 'YYYY-MM-DD', hm: 'HH:MM'} */
export const kstNow = iso => { const t = Date.parse(iso); if (!Number.isFinite(t)) return null; const k = new Date(t + 9 * 36e5).toISOString(); return {day: k.slice(0, 10), hm: k.slice(11, 16)}; };
/** 장 끝 값이 굳은 날인가 — 지난날 · 오늘은 16:00 부터(장 중 일봉은 지금 값이라 장 끝 값으로 쓰지 않음) */
export const p7Final = (d, K) => !!K && (d < K.day || (d === K.day && K.hm >= '16:00'));

/**
 * 장부 + 값 → 화면 자료
 *  book = pick7.json · bars = {날: {t: {번호: [값, 'HH:MM']}}} · closes = {번호: {날: 장 끝 값}} · dates = 장날 차례 · tick = {day, hm, p: {번호: 값}} | null · names = {번호: 이름} · now = 셈한 때(ISO) · all = 모든 회사 수
 *  산 값 = 그날 3시 바로 전 값(분봉 14:59 봉까지) · 그 값이 끝내 없으면 그날 장 끝 값(굳은 뒤에만) · 둘 다 없으면 아직 안 산 것(done false · 0 으로 채우지 않음)
 *  지금 값 = 가장 늦은 굳은 장 끝 값 · 그보다 늦은 날의 한 시간 값이 있으면 그 값
 */
export function p7Ledger({book, bars = {}, closes = {}, dates = [], tick = null, names = {}, now = new Date().toISOString(), all = null, hol = {}}) {
  if (!p7BookOk(book)) return null;
  const K = kstNow(now), fd = d => p7Final(d, K);
  const sealed = Object.keys(book.days).filter(d => DAY.test(d) && d >= P7.from && P7.rules.includes(book.days[d]?.rule ?? P7.rule)).sort(); // 판 이름이 없는 옛 기록 = 첫 판
  const lastClose = c => { const m = closes[c] ?? {}; const ds = Object.keys(m).filter(d => DAY.test(d) && fd(d) && fin(m[d]) && m[d] > 0).sort(); return ds.length ? [ds[ds.length - 1], m[ds[ds.length - 1]]] : null; };
  const days = [], lots = [];
  for (const d of sealed) {
    const L = p7Lots(book.days[d]), per = p7Per(L.length), out = [];
    for (const {k, c} of L) {
      const t = bars[d]?.t?.[c], cl = closes[c]?.[d];
      const buy = Array.isArray(t) && fin(t[0]) && t[0] > 0 && /^\d{2}:\d{2}$/.test(String(t[1])) && String(t[1]) <= P7.buyHm ? [t[0], String(t[1])] : fd(d) && fin(cl) && cl > 0 ? [cl, '15:30'] : null;
      const q = buy ? Math.floor(per / buy[0]) : 0;
      const lot = {d, k, c, name: names[c] ?? c, per, px: buy ? buy[0] : null, hm: buy ? buy[1] : null, q, cost: buy ? q * buy[0] : 0, done: !!buy && q > 0};
      out.push(lot); lots.push(lot);
    }
    days.push({d, n: L.length, per, bought: out.filter(x => x.done).length, cost: out.reduce((a, x) => a + x.cost, 0)});
  }
  const nowOf = c => { const lc = lastClose(c), tp = tick?.p?.[c];
    if (fin(tp) && tp > 0 && DAY.test(tick?.day ?? '') && (!lc || tick.day > lc[0])) return {p: tp, at: tick.day + ' ' + tick.hm};
    return lc ? {p: lc[1], at: lc[0] + ' 15:30'} : null; };
  for (const x of lots) { const n = x.done ? nowOf(x.c) : null; x.now = x.done ? (n ? n.p : x.px) : null; x.at = n ? n.at : null; x.value = x.done ? x.q * x.now : 0; x.gain = x.value - x.cost; }
  const pro = (v, c) => (c > 0 ? Math.round((v - c) / c * 1000) / 10 : null);
  const sum = L => { const cost = L.reduce((a, x) => a + x.cost, 0), value = L.reduce((a, x) => a + x.value, 0); return {n: L.filter(x => x.done).length, cost, value, gain: value - cost, pro: pro(value, cost)}; };
  // 날마다(꾀마다 · 첫 산 날부터 · 굳은 장 끝 값 · 값이 없는 날은 앞 값 그대로 · 산 날의 장 끝 값이 없으면 산 값) + 맨 끝에 지금(굳은 마지막 날보다 늦은 한 시간 값이 있을 때)
  const first = sealed[0] ?? null, ld = first ? [...new Set(dates)].filter(d => DAY.test(d) && d >= first && fd(d)).sort() : [];
  const pxOn = (x, d) => { const m = closes[x.c] ?? {}; let v = null; for (const y of Object.keys(m).filter(y => y >= x.d && y <= d && fd(y)).sort()) if (fin(m[y]) && m[y] > 0) v = m[y]; return v ?? x.px; };
  const tickLater = !!tick && DAY.test(tick.day ?? '') && (!ld.length || tick.day > ld[ld.length - 1]);
  const byKind = {};
  for (const k of P7.kinds) {
    const L = lots.filter(x => x.k === k && x.done);
    const line = ld.map(d => { const H = L.filter(x => x.d <= d); const c = H.reduce((a, x) => a + x.cost, 0), v = H.reduce((a, x) => a + x.q * pxOn(x, d), 0); return [d, v, c, pro(v, c)]; }).filter(r => r[2] > 0);
    const S = sum(lots.filter(x => x.k === k));
    if (tickLater && S.cost > 0) line.push([tick.day + ' ' + tick.hm, S.value, S.cost, S.pro]);
    byKind[k] = {...S, line};
  }
  const last = sealed.length ? book.days[sealed[sealed.length - 1]] : null;
  const atAll = lots.filter(x => x.done && x.at).map(x => x.at).sort();
  const next = p7Next(sealed, K, hol), wk = p7WeekOf(next ?? sealed[sealed.length - 1] ?? P7.from), rule = last ? (last.rule ?? P7.rule) : P7.rule;
  return {schema: P7.schema, rule, from: P7.from, weekly: true, v2From: P7.v2From, week: wk, off: wk.filter(d => !p7Day(d, hol)), kinds: [...P7.kinds], money: null, perDay: P7.perDay, pool: P7.pool, px: P7.px,
    runs: rule === P7.rule2 ? (last?.runs?.mc ?? P7.runsMc) : P7.runs, nCand: rule === P7.rule2 ? P7.forty : P7.eleven, all,
    sealed, next, at: atAll.length ? atAll[atAll.length - 1] : null, made: now,
    days, lots: lots.map(({d, k, c, name, per, px, hm, q, cost, done, now: nw, at, value, gain}) => ({d, k, c, name, per, px, hm, q, cost, done, now: nw, at, value, gain})),
    byKind, total: sum(lots),
    funnel: last ? {day: last.day, rule, universe: last.universe, near: last.near, pool: last.pool?.length ?? 0, cand: last.cand, runs: last.runs,
      cands: Object.fromEntries(P7.kinds.map(k => [k, (p7Cands(last)[k] ?? []).map(x => ({c: x.c, name: names[x.c] ?? x.c, up: x.up, ...(rule === P7.rule2 && fin(x.near) ? {near: x.near} : {})}))])), // 둘째 판은 가까운 차례(검사가 맞댐)
      three: Object.fromEntries(P7.kinds.map(k => [k, (last.three?.[k] ?? []).map(x => x.c)])),
      poolK: Object.fromEntries(P7.kinds.map(k => [k, (last.pool ?? []).filter(x => x.k === k).map(x => x.c)]))} : null}; // 꾀마다 365곳(주문 1212-1409 — 손자병법 365곳 · 멈춤 탭 꾀 일곱 묶음 검사가 맞댐)
}

/** 아직 고른 날이 없을 때 화면 자료 */
export const p7None = (all = null) => ({schema: P7.schema, rule: P7.rule, none: true, from: P7.from, weekly: true, v2From: P7.v2From, week: p7WeekOf(P7.from), off: p7WeekOf(P7.from).filter(d => !p7Day(d)), kinds: [...P7.kinds], money: null, perDay: P7.perDay, pool: P7.pool, px: P7.px, runs: P7.runs, nCand: P7.eleven, all, sealed: [], next: P7.from});

/* ── 바탕 읽기 · 쓰기 ── */
const arg = (k, d = null) => { const i = process.argv.indexOf(k); return i < 0 ? d : process.argv[i + 1]; };
const readJson = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
export function p7Inputs(repo, live) {
  const book = readJson(path.join(repo, 'reports/atlas11/su21/pick7.json'));
  const codes = p7Codes(book), bars = {}, closes = {}, names = {};
  for (const d of Object.keys(book?.days ?? {}).filter(x => DAY.test(x))) { const b = readJson(path.join(repo, 'reports/atlas11/su-now/bars', d + '.json')); if (b) bars[d] = {t: b.t ?? {}}; }
  const cal = readJson(path.join(repo, 'public/data/rolling-calendar.json')), hol = cal?.holidays && typeof cal.holidays === 'object' ? cal.holidays : {};
  const dates = readJson(path.join(live, 'atlas/data/days.json'))?.dates ?? [];
  const mk = readJson(path.join(live, 'atlas/data/mkt.json'))?.companies ?? {};
  for (const c of codes) {
    names[c] = mk[c]?.n ?? c;
    const co = readJson(path.join(live, 'atlas/data/co', c + '.json')); const m = {};
    if (co && Array.isArray(co.close) && Number.isInteger(co.k0)) co.close.forEach((v, j) => { const d = dates[j + co.k0]; if (DAY.test(d ?? '') && fin(v) && v > 0 && d >= P7.from) m[d] = v; });
    closes[c] = m;
  }
  for (const rec of Object.values(book?.days ?? {})) for (const k of P7.kinds) for (const x of p7Cands(rec)[k] ?? []) if (CODE.test(x?.c ?? '') && !names[x.c]) names[x.c] = mk[x.c]?.n ?? x.c;
  const nowJ = readJson(path.join(repo, 'reports/atlas11/su-now/latest.json'));
  const tick = nowJ?.prices?.p && DAY.test(nowJ.day ?? '') ? {day: nowJ.day, hm: nowJ.hm, p: nowJ.prices.p} : null;
  // 장 끝 값이 아직 없는 오늘은 한 시간 값으로만 — 꺾은선 날 = 장날(days.json) 가운데 첫 산 날부터
  return {book, bars, closes, dates: dates.filter(d => d >= P7.from), tick, names, all: Object.keys(mk).filter(c => CODE.test(c)).length || null, hol};
}

if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) {
  const repo = arg('--repo', process.cwd()), live = arg('--live'), out = arg('--out');
  const I = p7Inputs(repo, live), S = p7Ledger({...I, now: arg('--now', new Date().toISOString())});
  if (!S) { console.log('꾀 일곱 새 장부 — 아직 고른 날이 없어요(장부 없음)'); if (out) { fs.mkdirSync(path.dirname(out), {recursive: true}); fs.writeFileSync(out, JSON.stringify(p7None(I.all)) + '\n'); } process.exit(0); }
  if (out) {
    fs.mkdirSync(path.dirname(out), {recursive: true}); fs.writeFileSync(out, JSON.stringify(S) + '\n');
    const lastD = S.sealed[S.sealed.length - 1], ck = lastD ? readJson(path.join(repo, 'reports/atlas11/su21/pick7-chk', lastD + '.json')) : null;
    if (ck) fs.writeFileSync(out.replace(/\.json$/, '-in.json'), JSON.stringify(ck) + '\n'); // 검사용 바탕(화면은 읽지 않음)
  }
  console.log(`꾀 일곱 새 장부 — 고른 날 ${S.sealed.length} · 산 곳 ${S.total.n} · 산 돈 ${S.total.cost.toLocaleString('ko-KR')}원 · 지금 ${S.total.value.toLocaleString('ko-KR')}원`);
}
