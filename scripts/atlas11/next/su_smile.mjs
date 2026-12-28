#!/usr/bin/env node
/**
 * 웃음 탭 — 웃음 속 칼 장부 산 셈 · 번 돈(주문 1216-0036 · 사장님 2026-12-16(서울) 00:36 「탭을 한나더 만들어 웃음 이라고 그래서 매일 그 웃음꾀 에서 3개졸목 찾아서
 *   매일 1억 2펀씩 매수해 5일동안」 — docs/design/smile-2026-12-16/order-0036.txt)
 *   고르기는 scripts/atlas11/next/su_smile.py(오후 2시 값 · 1만 원 넘는 곳 → 사이트 꾀 셈 웃음 속 칼 → 앞 3곳) — 장부 reports/atlas11/su21/smile.json
 *   이 파일: 고른 날마다 하루 1억 2천만 원을 산 곳마다 같은 돈으로 나눠 그날 3시 바로 전 값(분봉 14:59 봉까지 · 없으면 그날 장 끝 값)에 산 셈(가짜 돈)
 *     · 주 수 = 나눈 돈 ÷ 산 값(소수 버림) · 팔지 않고 들고 있음(파는 말씀 없음) · 장날 닷새(12월 16 · 17 · 18 · 21 · 22일) · 모두 6억 원 안
 *     · 셈은 꾀 일곱 새 장부(su_pick7.mjs p7Ledger)와 같은 법(산 값 · 지금 값 · 굳은 장 끝 값 · 한 시간 값)
 *   쓰는 법: node scripts/atlas11/next/su_smile.mjs --repo <저장소> --live <dist> [--which smile|bit] --out <dist>/su/data/su-smile.json
 *   빗대어 탭(주문 1228-1554 · 2026-12-29 00:04 「맞아」 — docs/design/bit-2026-12-29/order-1554.txt) — --which bit · 같은 셈 · 꾀 빗대어 꾸짖기(g26)
 *     · 장날 닷새 12월 29 · 30일 · 1월 4 · 5 · 6일 · 장부 reports/atlas11/su21/bit.json → <dist>/su/data/su-bit.json(+ su-bit-in.json)
 * 지키는 것: 앞날을 맞히지 않는다 · 사고팔기를 권하지 않는다 · 진짜 돈이 오가지 않는다 · 결측을 0 으로 채우지 않는다
 */
import fs from 'node:fs';
import path from 'node:path';
import {kstNow, p7Final} from './su_pick7.mjs';

export const SM = Object.freeze({id: 'smile', name: '웃음', rule: 'smile-v1', schema: 'su-smile-1', book: 'su-smile-book-1', kind: 'g10', three: 3, perDay: 120_000_000, px: 10_000, buyHm: '14:59',
  file: 'reports/atlas11/su21/smile.json', inSchema: 'su-smile-in-1', days: Object.freeze(['2026-12-16', '2026-12-17', '2026-12-18', '2026-12-21', '2026-12-22'])});
/** 빗대어 탭(주문 1228-1554) — 꾀 탭 많이 오른 차례 12월 28일 1등 빗대어 꾸짖기 · 12월 31일 연말 휴장 · 1월 1일 신정 */
export const BT = Object.freeze({id: 'bit', name: '빗대어', rule: 'bit-v1', schema: 'su-bit-1', book: 'su-bit-book-1', kind: 'g26', three: 3, perDay: 120_000_000, px: 10_000, buyHm: '14:59',
  file: 'reports/atlas11/su21/bit.json', inSchema: 'su-bit-in-1', days: Object.freeze(['2026-12-29', '2026-12-30', '2027-01-04', '2027-01-05', '2027-01-06'])});
export const BOOKS = Object.freeze({smile: SM, bit: BT});
const DAY = /^\d{4}-\d{2}-\d{2}$/, CODE = /^\d{6}$/;
const fin = v => typeof v === 'number' && Number.isFinite(v);
/** 장부 꼴 */
export const smBookOk = (b, C = SM) => !!b && b.schema === C.book && b.rule === C.rule && b.kind === C.kind && b.days && typeof b.days === 'object';
/** 장부가 고른 회사 모두(번호 차례) — 3시 바로 전 값 받기(su_bars.mjs)가 함께 받음 */
export const smCodes = book => [...new Set(Object.values(book?.days ?? {}).flatMap(r => (r?.three ?? []).map(x => x?.c)).filter(c => CODE.test(c ?? '')))].sort();
/** 산 곳마다 나눈 돈 — 하루 돈 ÷ 산 곳 수(원 아래 버림) */
export const smPer = (n, C = SM) => (n > 0 ? Math.floor(C.perDay / n) : 0);
/** 다음에 고를 날 — 닷새 가운데 아직 안 고른 첫 날(오늘 이후) · 닷새를 다 골랐으면 null */
export const smNext = (sealed, K, C = SM) => C.days.find(d => !sealed.includes(d) && (!K || d >= K.day)) ?? null;

/**
 * 장부 + 값 → 화면 자료
 *  book = smile.json · bars = {날: {t: {번호: [값, 'HH:MM']}}} · closes = {번호: {날: 장 끝 값}} · dates = 장날 차례 · tick = {day, hm, p: {번호: 값}} | null · names = {번호: 이름} · now = 셈한 때(ISO)
 *  산 값 = 그날 3시 바로 전 값(분봉 14:59 봉까지) · 그 값이 끝내 없으면 그날 장 끝 값(굳은 뒤에만) · 둘 다 없으면 아직 안 산 것(done false · 0 으로 채우지 않음)
 *  지금 값 = 가장 늦은 굳은 장 끝 값 · 그보다 늦은 날의 한 시간 값이 있으면 그 값
 */
export function smLedger({book, bars = {}, closes = {}, dates = [], tick = null, names = {}, now = new Date().toISOString(), C = SM}) {
  if (!smBookOk(book, C)) return null;
  const K = kstNow(now), fd = d => p7Final(d, K);
  const sealed = Object.keys(book.days).filter(d => C.days.includes(d) && book.days[d]?.rule === C.rule).sort();
  const lastClose = c => { const m = closes[c] ?? {}; const ds = Object.keys(m).filter(d => DAY.test(d) && fd(d) && fin(m[d]) && m[d] > 0).sort(); return ds.length ? [ds[ds.length - 1], m[ds[ds.length - 1]]] : null; };
  const days = [], lots = [];
  for (const d of sealed) {
    const L = (book.days[d].three ?? []).map(x => x?.c).filter(c => CODE.test(c ?? '')), per = smPer(L.length, C), out = [];
    for (const c of L) {
      const t = bars[d]?.t?.[c], cl = closes[c]?.[d];
      const buy = Array.isArray(t) && fin(t[0]) && t[0] > 0 && /^\d{2}:\d{2}$/.test(String(t[1])) && String(t[1]) <= C.buyHm ? [t[0], String(t[1])] : fd(d) && fin(cl) && cl > 0 ? [cl, '15:30'] : null;
      const q = buy ? Math.floor(per / buy[0]) : 0;
      const lot = {d, c, name: names[c] ?? c, per, px: buy ? buy[0] : null, hm: buy ? buy[1] : null, q, cost: buy ? q * buy[0] : 0, done: !!buy && q > 0};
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
  // 날마다 꺾은선(첫 산 날부터 · 굳은 장 끝 값 · 값이 없는 날은 앞 값 그대로 · 산 날의 장 끝 값이 없으면 산 값) + 맨 끝에 지금(굳은 마지막 날보다 늦은 한 시간 값이 있을 때)
  const first = sealed[0] ?? null, ld = first ? [...new Set(dates)].filter(d => DAY.test(d) && d >= first && fd(d)).sort() : [];
  const pxOn = (x, d) => { const m = closes[x.c] ?? {}; let v = null; for (const y of Object.keys(m).filter(y => y >= x.d && y <= d && fd(y)).sort()) if (fin(m[y]) && m[y] > 0) v = m[y]; return v ?? x.px; };
  const done = lots.filter(x => x.done), total = sum(lots);
  const line = ld.map(d => { const H = done.filter(x => x.d <= d); const c = H.reduce((a, x) => a + x.cost, 0), v = H.reduce((a, x) => a + x.q * pxOn(x, d), 0); return [d, v, c, pro(v, c)]; }).filter(r => r[2] > 0);
  if (tick && DAY.test(tick.day ?? '') && (!ld.length || tick.day > ld[ld.length - 1]) && total.cost > 0) line.push([tick.day + ' ' + tick.hm, total.value, total.cost, total.pro]);
  const last = sealed.length ? book.days[sealed[sealed.length - 1]] : null;
  const atAll = done.filter(x => x.at).map(x => x.at).sort();
  return {schema: C.schema, rule: C.rule, kind: C.kind, week: [...C.days], perDay: C.perDay, three: C.three, px: C.px,
    sealed, next: smNext(sealed, K, C), at: atAll.length ? atAll[atAll.length - 1] : null, made: now,
    days, lots: lots.map(({d, c, name, per, px, hm, q, cost, done: dn, now: nw, at, value, gain}) => ({d, c, name, per, px, hm, q, cost, done: dn, now: nw, at, value, gain})),
    total, line,
    funnel: last ? {day: last.day, universe: last.universe, funnel: last.funnel,
      cands: (last.cands ?? []).filter(x => CODE.test(x?.c ?? '')).map(x => ({c: x.c, name: names[x.c] ?? x.c, score: fin(x.score) ? x.score : null})),
      three: (last.three ?? []).map(x => x.c)} : null};
}

/** 아직 고른 날이 없을 때 화면 자료 — 다음 고를 날 = 닷새 가운데 오늘 이후 첫 날 */
export const smNone = (now = new Date().toISOString(), C = SM) => ({schema: C.schema, rule: C.rule, kind: C.kind, none: true, week: [...C.days], perDay: C.perDay, three: C.three, px: C.px, sealed: [], next: smNext([], kstNow(now), C), made: now});

/* ── 바탕 읽기 · 쓰기 ── */
const arg = (k, d = null) => { const i = process.argv.indexOf(k); return i < 0 ? d : process.argv[i + 1]; };
const readJson = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
export function smInputs(repo, live, C = SM) {
  const book = readJson(path.join(repo, C.file));
  const codes = smCodes(book), bars = {}, closes = {}, names = {};
  for (const d of Object.keys(book?.days ?? {}).filter(x => DAY.test(x))) { const b = readJson(path.join(repo, 'reports/atlas11/su-now/bars', d + '.json')); if (b) bars[d] = {t: b.t ?? {}, w: b.w ?? {}}; }
  const dates = readJson(path.join(live, 'atlas/data/days.json'))?.dates ?? [];
  const mk = readJson(path.join(live, 'atlas/data/mkt.json'))?.companies ?? {};
  for (const c of codes) {
    names[c] = mk[c]?.n ?? c;
    const co = readJson(path.join(live, 'atlas/data/co', c + '.json')); const m = {};
    if (co && Array.isArray(co.close) && Number.isInteger(co.k0)) co.close.forEach((v, j) => { const d = dates[j + co.k0]; if (DAY.test(d ?? '') && fin(v) && v > 0 && d >= C.days[0]) m[d] = v; });
    closes[c] = m;
  }
  for (const rec of Object.values(book?.days ?? {})) for (const x of rec?.cands ?? []) if (CODE.test(x?.c ?? '') && !names[x.c]) names[x.c] = mk[x.c]?.n ?? x.c;
  const nowJ = readJson(path.join(repo, 'reports/atlas11/su-now/latest.json'));
  const tick = nowJ?.prices?.p && DAY.test(nowJ.day ?? '') ? {day: nowJ.day, hm: nowJ.hm, p: nowJ.prices.p} : null;
  return {book, bars, closes, dates: dates.filter(d => d >= C.days[0]), tick, names};
}

if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) {
  const repo = arg('--repo', process.cwd()), live = arg('--live'), out = arg('--out'), C = BOOKS[arg('--which', 'smile')];
  if (!C) { console.error('--which 는 smile 또는 bit'); process.exit(2); }
  const I = smInputs(repo, live, C), S = smLedger({...I, now: arg('--now', new Date().toISOString()), C});
  if (!S) { console.log(C.name + ' — 아직 고른 날이 없어요(장부 없음)'); if (out) { fs.mkdirSync(path.dirname(out), {recursive: true}); fs.writeFileSync(out, JSON.stringify(smNone(arg('--now', new Date().toISOString()), C)) + '\n'); } process.exit(0); }
  if (out) {
    fs.mkdirSync(path.dirname(out), {recursive: true}); fs.writeFileSync(out, JSON.stringify(S) + '\n');
    // 검사용 바탕(화면은 읽지 않음) — 장부 · 3시 바로 전 값 · 오후 2시 값(후보) · 장 끝 값 · 한 시간 값 · 이름(검사가 이것으로 따로 다시 셈)
    const cs = smCodes(I.book), tk = I.tick ? {day: I.tick.day, hm: I.tick.hm, p: Object.fromEntries(cs.filter(c => fin(I.tick.p[c])).map(c => [c, I.tick.p[c]]))} : null;
    const cw = d => (I.book?.days?.[d]?.cands ?? []).map(x => x?.c).filter(c => CODE.test(c ?? ''));
    const bt = Object.fromEntries(Object.entries(I.bars).map(([d, b]) => [d, {t: Object.fromEntries(cs.filter(c => b.t?.[c]).map(c => [c, b.t[c]])), w: Object.fromEntries(cw(d).filter(c => b.w?.[c]).map(c => [c, b.w[c]]))}]));
    fs.writeFileSync(out.replace(/\.json$/, '-in.json'), JSON.stringify({schema: C.inSchema, book: I.book, bars: bt, closes: I.closes, dates: I.dates, tick: tk, names: I.names, now: S.made}) + '\n');
  }
  console.log(`${C.name} — 고른 날 ${S.sealed.length} · 산 곳 ${S.total.n} · 산 돈 ${S.total.cost.toLocaleString('ko-KR')}원 · 지금 ${S.total.value.toLocaleString('ko-KR')}원`);
}
