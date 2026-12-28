#!/usr/bin/env node
/**
 * 사고팔기 때 값 받기(주문 1204-0557 · 사장님 2026-12-04(서울) 05:57 「그러면 이제부터 마수 매도를 가장 유릴한 시간에 몯 하게 시스템을 수정하라 그리고 매수 매도 시간을 기록 하라」
 *   · 06:02 「응」 — docs/design/time-2026-12-04/order-0557.txt)
 *   「지금 시장 받기」(.github/workflows/atlas11-su-now.yml · 장날 09:01 ~ 16:01 한 시간마다) 다음 걸음 — 판 회사 · 장부 회사마다 네이버 분봉(한국거래소만)에서
 *   ① 9시 시초가(그날 첫 봉 openPrice) ② 3시 바로 전 값(14:59 봉까지 마지막 봉 currentPrice) 를 받아 날마다 한 파일에 적는다.
 *   정산 장부(su21_settle.mjs)가 이 값으로 12월 4일부터 오후 1시 꾀를 그날 3시 바로 전 값에 사고 · 정한 날 · 88원 줄 다음 장날 9시 시초가에 판다.
 *
 *   node scripts/atlas11/next/su_bars.mjs [--root DIR] [--now ISO] [--fixtures DIR] [--codes 005930,000660] [--back 9]
 * 받는 날: 12월 4일(su21_settle.mjs TIME_FROM)부터 · 오늘에서 거꾸로 --back(9) 달력 날 안의 평일(네이버 분봉은 약 6 ~ 7 장날만 남음 — collect_krx_close.mjs BACKFILL_SESSIONS)
 *   · 오늘 시초가는 09:01 부터 · 오늘 3시 바로 전 값은 15:01 부터(14:59 봉이 끝난 뒤) · 쉬는 날(앞 열두 곳이 모두 빈 봉)은 건너뜀(파일을 쓰지 않음)
 * 쓰는 것: reports/atlas11/su-now/bars/<한국 날>.json — {schema, day, src, at, of, o: {번호: [값, 'HH:MM']}, t: {…}}
 *   · 한 번 적은 값은 고치지 않음(빈 회사만 채움) · 받지 못한 회사는 빈칸(0 으로 채우지 않음) · 바뀐 것이 없으면 쓰지 않음
 * 지키는 것: 앞날을 맞히지 않는다 · 사고팔기를 권하지 않는다 · 진짜 돈이 오가지 않는다(가짜 돈 장부)
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import {makeFetcher} from '../collect_context.mjs';
import {BARS_SCHEMA, BARS_SRC, barUrl, openOf, pre3Of, pre2Of, openWins, pre3Wins, pre2Wins, okBars} from '../../../lib/atlas11/su-bars.mjs';
import {p7Day, p7Codes} from './su_pick7.mjs';
import {smCodes} from './su_smile.mjs';
import {kstOf} from '../../../lib/atlas11/su-now.mjs';
import {suCodes} from '../../../lib/atlas11/su-universe.mjs'; // 손자병법 365곳 = 꾀 일곱 새 365곳(주문 1212-1409)
import {TIME_FROM} from './su21_settle.mjs';

const arg = (name, argv = process.argv) => { const i = argv.indexOf(name); return i < 0 ? null : argv[i + 1]; };
const DAY = /^\d{4}-\d{2}-\d{2}$/, CODE = /^[0-9A-Z]{6}$/;
async function pool(items, n, fn) { const out = new Array(items.length); let i = 0; await Promise.all(Array.from({length: Math.min(n, items.length)}, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k], k); } })); return out; }
const readJson = async f => { try { return JSON.parse(await fs.readFile(f, 'utf8')); } catch { return null; } };
export const barsFile = (rootDir, day) => path.join(rootDir, 'reports/atlas11/su-now/bars', day + '.json');

/** 받을 날 — 오늘에서 거꾸로 back 달력 날 안의 평일 · from(12월 4일) 부터 · {day, o, t, w}(오늘이면 시각에 따라)
 *  w = 오후 2시 바로 전 값(꾀 일곱 새 장부 — 12월 11일부터 평일 장날마다 · 오늘은 14:01 부터 — 주문 1211-0150 · 1214-1655 매주 이어 감) */
export function targetDays(now, {back = 9, from = TIME_FROM} = {}) {
  const k = kstOf(now); if (!k) return [];
  const out = [], base = Date.parse(k.day + 'T00:00:00Z');
  for (let i = back; i >= 0; i--) {
    const d = new Date(base - i * 864e5), day = d.toISOString().slice(0, 10), wd = d.getUTCDay();
    if (wd === 0 || wd === 6 || day < from) continue;
    const today = day === k.day;
    const w = p7Day(day) && (!today || k.hm >= '14:01');
    out.push({day, o: !today || k.hm >= '09:01', t: !today || k.hm >= '15:01', ...(w ? {w} : {})}); // w 는 있을 때만(옛 꼴 그대로)
  }
  return out.filter(x => x.o || x.t || x.w);
}

/** 한 회사 · 한 날 · 한 값(o 시초가 · t 3시 바로 전) — 첫 창에 없으면 30분 창을 차례로(늦게 연 날 · 거래가 드문 회사) · {v: [값, 'HH:MM'] | null, fail} */
async function one(get, code, day, part) {
  const wins = part === 'o' ? openWins() : part === 'w' ? pre2Wins() : pre3Wins(), read = part === 'o' ? openOf : part === 'w' ? pre2Of : pre3Of;
  for (const [a, b] of wins) {
    const r = await get(barUrl(code, day, a, b));
    if (!r.ok) return {v: null, fail: true};
    const x = read(r.text, day);
    if (x) return {v: [x.p, x.t], fail: false};
  }
  return {v: null, fail: false};
}
/** 그날 장이 열렸나 — 앞 열두 곳의 하루 창(09:00 ~ 15:30) 한 번씩 · 받은 글이 모두 그날 봉 없음이면 false · 못 받은 곳이 있으면 null(모름 — 받아 봄) */
async function openDay(get, list, day, concurrency) {
  const r = await pool(list.slice(0, 12), concurrency, async c => { const x = await get(barUrl(c, day, '0900', '1530')); if (!x.ok) return null; let rows; try { rows = JSON.parse(x.text); } catch { return null; } return Array.isArray(rows) ? rows.some(y => String(y?.localDateTime ?? '').startsWith(day.replaceAll('-', ''))) : null; });
  return r.some(x => x === true) ? true : r.length && r.every(x => x === false) ? false : null;
}

export async function collectBars({now = new Date().toISOString(), rootDir = process.cwd(), fixtures = null, codes = null, fetcher = null, concurrency = 8, back = 9} = {}) {
  const {get} = fetcher ?? makeFetcher({fixtures, retries: 1});
  const board = await readJson(path.join(rootDir, 'public/data/atlas11/view/board.json')), book = await readJson(path.join(rootDir, 'reports/atlas11/su21/settle.json'));
  const p7 = await readJson(path.join(rootDir, 'reports/atlas11/su21/pick7.json')); // 꾀 일곱 새 장부가 고른 곳(주문 1211-0150) — 3시 바로 전 값으로 삼
  const sm = await readJson(path.join(rootDir, 'reports/atlas11/su21/smile.json')); // 웃음 탭 장부가 고른 곳(주문 1216-0036) — 3시 바로 전 값으로 삼
  const bt = await readJson(path.join(rootDir, 'reports/atlas11/su21/bit.json')); // 빗대어 탭 장부가 고른 곳(주문 1228-1554) — 3시 바로 전 값으로 삼
  const su = await suCodes(rootDir, kstOf(now)?.day); // 손자병법 365곳 — 켜졌으면 꾀 일곱 새 365곳 · 아니면 옛 판 회사(주문 1212-1409)
  const all = [...new Set([...(su.active ? su.codes : (board?.companies ?? []).map(c => c?.code)), ...Object.keys(book?.px ?? {}), ...p7Codes(p7), ...smCodes(sm), ...smCodes(bt)].filter(c => CODE.test(c ?? '')))].sort();
  const list = codes ? all.filter(c => codes.includes(c)) : all, out = [];
  // 오후 2시 바로 전 값 — 모든 회사(site/atlas/data/mkt.json · 2,557곳) · 꾀 일곱 장부가 아직 고르지 않은 날만
  const mk = await readJson(path.join(rootDir, 'site/atlas/data/mkt.json'));
  const wAll = Object.keys(mk?.companies ?? {}).filter(c => CODE.test(c)).sort(), wList = codes ? wAll.filter(c => codes.includes(c)) : wAll;
  for (const T of targetDays(now, {back})) {
    // cur 는 old 의 사본 — 같은 것을 고치면 「바뀐 것 없음」으로 보여 파일을 쓰지 않음(12월 4일 15:01 회차 3시 바로 전 값 364곳을 받고도 못 적음 · 아침에 적은 파일에 오후 값을 더할 때)
    const f = barsFile(rootDir, T.day), old = await readJson(f), cur = okBars(old) && old.day === T.day ? structuredClone(old) : {schema: BARS_SCHEMA, day: T.day, src: BARS_SRC, at: null, of: 0, o: {}, t: {}};
    const wNeed = T.w && !p7?.days?.[T.day]; if (wNeed && !cur.w) cur.w = {};
    const want = [...['o', 't'].filter(p => T[p]).flatMap(p => list.filter(c => !cur[p][c]).map(c => [c, p])), ...(wNeed ? wList.filter(c => !cur.w[c]).map(c => [c, 'w']) : [])];
    if (!want.length) { out.push({day: T.day, skipped: 'FULL', o: Object.keys(cur.o).length, t: Object.keys(cur.t).length}); continue; }
    // 쉬는 날 — 앞 열두 곳의 하루 창이 모두 그날 봉 없음이면 그날은 건너뜀(받지 못한 것과 다름 · 파일을 쓰지 않음 · 늦게 연 날은 연 뒤 봉이 있어 받음)
    if (!Object.keys(cur.o).length && !Object.keys(cur.t).length && !Object.keys(cur.w ?? {}).length && await openDay(get, list, T.day, concurrency) === false) { out.push({day: T.day, skipped: 'CLOSED'}); continue; }
    const left = want;
    let fails = 0;
    const got = await pool(left, concurrency, ([c, p]) => one(get, c, T.day, p));
    got.forEach((x, i) => { const [c, p] = left[i]; if (x.fail) fails++; if (x.v && !cur[p][c]) cur[p][c] = x.v; });
    const changed = JSON.stringify(old?.o ?? {}) !== JSON.stringify(cur.o) || JSON.stringify(old?.t ?? {}) !== JSON.stringify(cur.t) || JSON.stringify(old?.w ?? {}) !== JSON.stringify(cur.w ?? {});
    const res = {day: T.day, o: Object.keys(cur.o).length, t: Object.keys(cur.t).length, ...(cur.w ? {w: Object.keys(cur.w).length, wOf: wList.length} : {}), of: list.length, asked: left.length, fails};
    if (changed) {
      cur.of = Math.max(cur.of ?? 0, list.length); cur.at = now;
      cur.o = Object.fromEntries(Object.keys(cur.o).sort().map(c => [c, cur.o[c]])); cur.t = Object.fromEntries(Object.keys(cur.t).sort().map(c => [c, cur.t[c]]));
      if (cur.w) cur.w = Object.fromEntries(Object.keys(cur.w).sort().map(c => [c, cur.w[c]]));
      await fs.mkdir(path.dirname(f), {recursive: true});
      const tmp = f + '.tmp' + process.pid; await fs.writeFile(tmp, JSON.stringify(cur) + '\n'); await fs.rename(tmp, f);
      res.file = path.relative(rootDir, f);
    }
    out.push(res);
  }
  return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) {
  const rootDir = arg('--root') ?? process.cwd(), back = Number(arg('--back') ?? 9);
  const res = await collectBars({now: arg('--now') ?? new Date().toISOString(), rootDir, fixtures: arg('--fixtures'), codes: arg('--codes')?.split(',') ?? null, back: Number.isInteger(back) && back >= 0 && back <= 14 ? back : 9});
  console.log(JSON.stringify(res));
}
