#!/usr/bin/env node
/**
 * 두 방식 견주기(주문 1207-1542 · 사장님 2026-12-07(서울) 15:42 「응」 — 물음 「다음으로 한 주 뒤에 두 방식 가운데 어느 쪽이 나았는지 견줘서 보고할까요?」의 답)
 *   새 방식(s36-v4 · 장부 noon — 12월 8일부터 실제로 사는 방식) ↔ 지금 방식(s36-v3 · 장부 noonW — 같은 오후 2시 값으로 따로 고름 · 사지 않음)
 *   견주는 법(12월 7일에 미리 정함 — 결과를 보고 법을 바꾸지 않음):
 *     ① 두 방식이 같은 날 같은 때(오후 2시) 고른 날만 셈 — 한쪽만 적힌 날은 뺌
 *     ② 그날 꾀 셋 이상이 함께 고른 회사를 산 셈(진짜 장부의 사는 법과 같음 · 주문 1130-1529) · 고른 꾀마다 10주
 *     ③ 산 값 = 그날 오후 3시 바로 전 값(장부 p3 · 없으면 그날 마지막 값 px) — 진짜 장부와 같은 값
 *     ④ 견줄 값 = 견주는 날(--at) 또는 그 전 가장 늦은 장날의 마지막 값(장부 px) — 두 방식 모두 팔지 않고 같은 날 값으로 맞댐
 *     ⑤ 늘고 준 돈 = 주 수 × (견줄 값 − 산 값) · 100원이 얼마가 됐나 = 견줄 값 합 ÷ 산 값 합 × 100 · 오른 곳 · 내린 곳 · 같은 곳
 *     ⑥ 값이 없는 회사는 셈에서 빼고 그 수를 따로 적음(지어내지 않음)
 *   진짜 장부의 파는 법(꾀마다 날수 · 파는 줄)과는 다름 — 두 방식을 같은 잣대로 맞대려고 판 셈 없이 같은 날 값으로 봄
 *   쓰는 법: node scripts/atlas11/next/way_compare.mjs --book reports/atlas11/su21/settle.json --from 2026-12-08 --to 2026-12-14 [--at 2026-12-14] [--out <파일>]
 *   시험: tests/atlas11/way-compare.test.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

export const SCHEMA = 'atlas11-way-compare-1', NEED = 3, QTY = 10;
const DAY = /^\d{4}-\d{2}-\d{2}$/, CODE = /^[0-9A-Z]{6}$/, KR = /^g(0[1-9]|[12]\d|3[0-6])$/;
const fin = v => typeof v === 'number' && Number.isFinite(v) && v > 0;

/** 그날 꾀가 고른 회사마다 고른 꾀 수 */
export function countOf(g) {
  const n = new Map();
  for (const [k, cs] of Object.entries(g && typeof g === 'object' ? g : {})) {
    if (!KR.test(k) || !Array.isArray(cs)) continue;
    for (const c of new Set(cs.map(String))) if (CODE.test(c)) n.set(c, (n.get(c) ?? 0) + 1);
  }
  return n;
}

/** 견줄 값 — at 또는 그 전 가장 늦은 날(산 날 뒤 · 같은 날 포함)의 마지막 값 */
export function lastPx(px, code, from, at) {
  const m = px?.[code];
  if (!m || typeof m !== 'object') return null;
  const ds = Object.keys(m).filter(d => DAY.test(d) && d >= from && d <= at && fin(m[d])).sort();
  return ds.length ? {d: ds[ds.length - 1], v: m[ds[ds.length - 1]]} : null;
}

/** 두 방식 견주기 — book = 정산 장부(noon · noonW · p3 · px) */
export function compareWays(book, {from, to, at = to, need = NEED, qty = QTY} = {}) {
  if (!DAY.test(from ?? '') || !DAY.test(to ?? '') || !DAY.test(at ?? '') || from > to) throw Error('from · to · at 날짜가 필요함');
  const N = book?.noon ?? {}, W = book?.noonW ?? {};
  const days = Object.keys(N).filter(d => DAY.test(d) && d >= from && d <= to && W[d] && N[d]?.hm === W[d]?.hm).sort();
  const skipped = [...new Set([...Object.keys(N), ...Object.keys(W)])].filter(d => DAY.test(d) && d >= from && d <= to && !days.includes(d)).sort();
  const side = () => ({lots: 0, shares: 0, cost: 0, value: 0, gain: 0, up: 0, down: 0, flat: 0, miss: 0, per100: null, rows: []});
  const R = {new: side(), now: side()}, per = [];
  for (const d of days) {
    const pick = {new: countOf(N[d].g), now: countOf(W[d].g)}, buy = {};
    for (const m of ['new', 'now']) {
      buy[m] = new Set([...pick[m]].filter(([, n]) => n >= need).map(([c]) => c));
      for (const c of [...buy[m]].sort()) {
        const n = pick[m].get(c), q = qty * n, p3 = book?.p3?.[c]?.[d], b = fin(p3) ? p3 : book?.px?.[c]?.[d], v = lastPx(book?.px, c, d, at), X = R[m];
        if (!fin(b) || !v) { X.miss++; X.rows.push([d, c, n, q, fin(b) ? b : null, v?.v ?? null, null]); continue; }
        const g = q * (v.v - b);
        X.lots++; X.shares += q; X.cost += q * b; X.value += q * v.v; X.gain += g;
        if (v.v > b) X.up++; else if (v.v < b) X.down++; else X.flat++;
        X.rows.push([d, c, n, q, b, v.v, g]);
      }
    }
    const both = [...buy.new].filter(c => buy.now.has(c)).length;
    per.push({day: d, hm: N[d].hm, new: buy.new.size, now: buy.now.size, both, onlyNew: buy.new.size - both, onlyNow: buy.now.size - both});
  }
  for (const m of ['new', 'now']) { const X = R[m]; X.per100 = X.cost > 0 ? Math.round(X.value / X.cost * 100 * 100) / 100 : null; X.cost = Math.round(X.cost); X.value = Math.round(X.value); X.gain = Math.round(X.gain); }
  const better = !days.length || R.new.cost <= 0 || R.now.cost <= 0 ? null : R.new.per100 === R.now.per100 ? 'same' : R.new.per100 > R.now.per100 ? 'new' : 'now';
  return {schema: SCHEMA, from, to, at, need, qty, days, skipped, per, new: R.new, now: R.now, better,
    how: '두 방식이 같은 날 같은 때 고른 날만 · 꾀 셋 이상이 함께 고른 회사를 고른 꾀마다 10주 · 그날 오후 3시 바로 전 값에 산 셈 · 견주는 날 마지막 값으로 맞댐(팔지 않음) · 값이 없는 회사는 빼고 수를 적음'};
}

/** 사장님께 드릴 쉬운 줄(퍼센트 · 수익률 말 없이 · 100원 말) */
export function sayWays(C) {
  if (!C.days.length) return ['두 방식을 함께 적은 날이 아직 없어요.'];
  const won = v => Math.abs(v).toLocaleString('ko-KR') + '원', md = d => +d.slice(5, 7) + '월 ' + +d.slice(8, 10) + '일';
  const L = [md(C.days[0]) + '부터 ' + md(C.days[C.days.length - 1]) + '까지 ' + C.days.length + '장날을 견줬어요.'];
  for (const [m, nm] of [['new', '새 방식'], ['now', '지금 방식']]) {
    const X = C[m];
    L.push(nm + '은 ' + X.lots + '번 샀어요. ' + (X.gain >= 0 ? won(X.gain) + ' 늘었어요.' : won(X.gain) + ' 줄었어요.'));
    if (X.per100 != null) L.push(nm + '은 100원이 ' + X.per100 + '원이 됐어요.');
  }
  L.push(C.better === 'new' ? '새 방식이 더 나았어요.' : C.better === 'now' ? '지금 방식이 더 나았어요.' : C.better === 'same' ? '두 방식이 같았어요.' : '견줄 값이 모자라요.');
  return L;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2), arg = k => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : null; };
  const book = JSON.parse(fs.readFileSync(arg('--book') ?? 'reports/atlas11/su21/settle.json', 'utf8'));
  const C = compareWays(book, {from: arg('--from'), to: arg('--to'), at: arg('--at') ?? arg('--to')});
  if (arg('--out')) fs.writeFileSync(arg('--out'), JSON.stringify(C, null, 1));
  console.log(JSON.stringify({...C, new: {...C.new, rows: C.new.rows.length}, now: {...C.now, rows: C.now.rows.length}}));
  for (const s of sayWays(C)) console.log(s);
}
