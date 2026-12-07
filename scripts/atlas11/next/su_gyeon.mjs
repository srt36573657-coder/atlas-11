#!/usr/bin/env node
/** 견줌 · 1등 법(주문 1208-0557 · 사장님 2026-12-08(서울) 05:57 「응 상대비교 할수 있도록 챕을 만들어 직관적우로 볼수 있게 해라 잡스라면 애플이라면 어떻개 만들었겠는가 학습하고 최고에 방식을 찾아 만들어라」
 *    · 06:00 「응」 — 물음 「다음으로 연습 장부를 1등 법으로 바꿔 날마다 견줘 볼까요?」(주문 1208-0247 파는 법 서른여섯 끝 보고)의 답 · docs/design/gyeon-2026-12-08/order-0557.txt)
 *  1등 법 = 파는 법 서른여섯 1등 r04 「비탈 손절 끝까지 들기」(가지 sell36-1208 docs/design/sell36-2026-12-08/rules/r04.mjs 와 같은 셈)
 *   · 손절폭 sl = 9.85프로 − 0.25 × σ(산 날까지 60장날 하루 오름의 흔들림) · 산 값에서 0.5 × sl 내려가면 팔기 시작해 1.5 × sl 이면 다 팖(내려간 만큼 고르게 · 판 것은 되사지 않음)
 *   · σ 가 6프로 이상인 회사는 산 다음 장날 첫 때(9시)에 다 팖 · 정한 날은 쓰지 않음 · 오르면 팔지 않음 · 40장날째 장 끝에 남은 것을 다 팖
 *   · 값을 보는 때 = 산 다음 장날부터 9시 → 10시 ~ 3시 받은 값 → 장 끝(칸 kanOne 과 같은 값 · 같은 차례) · 산 날은 보지 않음(서른여섯 셈은 장 끝에 사서 다음 날부터 봄)
 *  견줌 = 칸(su_kan.mjs · 지금 법을 11월 13일부터 썼다면)과 같은 산 셈 · 같은 장날 · 같은 값으로 1등 법을 처음부터 판 셈 → 날마다 100원이 얼마(들고 있는 것 = 그날까지 가장 늦은 마지막 값)
 *  이 파일은 su21_settle.mjs 를 부르지 않음(그쪽이 부름) · 검사 check_su 77 이 따로 처음부터 다시 셈 */
import fs from 'node:fs';
import path from 'node:path';

export const GY = Object.freeze({rule: 'r04-v1', schema: 'su21-gyeon-1', name: '비탈 손절 끝까지 들기', from: '2026-11-13', slA: 0.0985, slB: 0.25, lo: 0.5, hi: 1.5, sigCut: 0.06, hold: 40,
  sigN: 60, sigMin: 11, sigDef: 0.02, sigLow: 0.005, opFrom: '2026-12-04', open: '09:00', close: '15:30', q: 10});
const DAY = /^\d{4}-\d{2}-\d{2}$/, CODE = /^[0-9A-Z]{6}$/;
const fin = v => typeof v === 'number' && Number.isFinite(v) && v > 0;
const readJson = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };

/** σ — m {날: 마지막 값} · d 산 날 → d 까지(d 포함) 마지막 61 값의 하루 로그 오름 60개 표준편차(모집단) · 11개 미만이면 0.02 · 0.005 아래면 0.005(서른여섯 엔진 sigOf 와 같은 셈) */
export function sigOf(m, d, K = GY) {
  const ds = Object.keys(m ?? {}).filter(x => DAY.test(x) && x <= d && fin(m[x])).sort().slice(-(K.sigN + 1));
  let s = 0, q = 0, n = 0;
  for (let j = 1; j < ds.length; j++) { const x = Math.log(m[ds[j]] / m[ds[j - 1]]); if (Number.isFinite(x)) { s += x; q += x * x; n++; } }
  const v = n >= K.sigMin ? Math.max(K.sigLow, Math.sqrt(Math.max(0, q / n - (s / n) ** 2))) : K.sigDef;
  return Math.round(v * 1e6) / 1e6;
}
/** 회사 값 모음 — co 긴 값(dist/atlas/data/co · 날 표 cal) 위에 지금 60날(view/stocks closes60) · 그 위에 장부 마지막 값(px) — 뒤에 온 것이 같은 날을 덮음 */
export function histOf(code, {coDir = null, cal = [], stocksDir = null, px = null} = {}) {
  const m = {};
  const co = coDir ? readJson(path.join(coDir, code + '.json')) : null;
  if (co && Array.isArray(co.close) && Number.isInteger(co.k0)) co.close.forEach((v, i) => { const d = cal[co.k0 + i]; if (DAY.test(d ?? '') && fin(v)) m[d] = v; });
  const st = stocksDir ? readJson(path.join(stocksDir, code + '.json')) : null;
  for (const x of Array.isArray(st?.closes60) ? st.closes60 : []) if (DAY.test(x?.date ?? '') && fin(x.close)) m[x.date] = x.close;
  for (const [d, v] of Object.entries(px ?? {})) if (DAY.test(d) && fin(v)) m[d] = v;
  return m;
}
/** 굳힌 σ 표 — reports/atlas11/su21/gyeon-sig.json {schema, rule, sig: {'날|번호': σ}} · 산 날에 한 번 셈 · 올리기 작업(--keep)만 새 것을 덧붙임 · 있던 값은 바꾸지 않음 */
export function readSigs(f) { const j = readJson(f); return j && j.schema === 'su21-gyeon-sig-1' && j.sig && typeof j.sig === 'object' ? j.sig : {}; }

/** 산 셈 하나(1등 법) — px {날: 마지막 값} · o9 {날: 9시 값} · tk {날: [[때, 값], …]}(10:00 ~ 15:29) · tdays 장날 · i0 산 날 차례 · buy 산 값 · sig σ
 *  → [how('h' 들고 있음 | 'c' 비탈로 다 팖 | 's' 흔들림 커서 다 팖 | 'e' 40장날 장 끝), 가장 늦게 본 날, 지금 몫 값(판 값 + 남은 몫 × 그 값), 며칠째, 때, 남은 몫, 판 조각 [[몫, 날, 값, 며칠째, 때, 까닭]], 가장 늦게 본 값] */
export function gyOne(px, o9, tk, tdays, i0, buy, sig, K = GY) {
  if (i0 == null || !fin(buy) || !fin(sig)) return null;
  const sl = Math.min(1, Math.max(0, K.slA - K.slB * sig)), lo = K.lo * sl, hi = K.hi * sl, z = [];
  const t0 = tdays[i0], c0 = fin(px?.[t0]) ? px[t0] : null; // 산 날은 팔지 않음 — 값만 그날 마지막 값으로(들고 있는 값 · 진짜 장부와 같은 날 값)
  let held = 1, lastD = t0, lastV = c0 ?? buy, lastK = 0, lastHm = c0 ? K.close : null;
  const see = (t, k, v, hm) => { // 그 때 값 — 다 팔았으면 true
    if (!fin(v)) return false;
    lastD = t; lastV = v; lastK = k; lastHm = hm;
    if (sig >= K.sigCut) { z.push([held, t, v, k, hm, 's']); held = 0; return true; }
    const keep = Math.min(1, Math.max(0, (hi - (1 - v / buy)) / (hi - lo)));
    if (held - keep > 1e-6) { const f = keep <= 1e-6 ? held : held - keep; z.push([f, t, v, k, hm, 'c']); held -= f; if (keep <= 1e-6) { held = 0; return true; } }
    return false;
  };
  let end = false;
  for (let k = 1; !end && i0 + k < tdays.length; k++) {
    const t = tdays[i0 + k];
    if (see(t, k, o9?.[t], K.open)) break;
    for (const [hm, v] of Array.isArray(tk?.[t]) ? tk[t] : []) if (see(t, k, v, hm)) { end = true; break; }
    if (end) break;
    if (see(t, k, px?.[t], K.close)) break;
    if (k >= K.hold && fin(px?.[t])) { z.push([held, t, px[t], k, K.close, 'e']); held = 0; break; } // 40장날째 장 끝
  }
  const sold = z.reduce((a, x) => a + x[0] * x[2], 0), how = held > 1e-9 ? 'h' : z[z.length - 1][5];
  if (held <= 1e-9) held = 0;
  return [how, lastD, sold + held * lastV, lastK, lastHm, held, z, lastV];
}
/** 그날 끝 값(산 셈 하나 · 한 주) — x = gyOne · t 날 · close(t) = 그날까지 가장 늦은 마지막 값(없으면 산 값) → 판 조각(그날까지) + 남은 몫 × close */
export function gyVal(x, t, close) {
  let sold = 0, f = 0; for (const z of x[6]) if (z[1] <= t) { sold += z[0] * z[2]; f += z[0]; }
  const rest = Math.max(0, 1 - f); return sold + (rest > 1e-9 ? rest * close : 0);
}
/** 날마다 산 돈 · 값(칸 kanDays 와 같은 꼴) — buys · s(gyOne) · tdays · px → {days, c, v, ns(그날 다 판 수)} */
export function gyDays(buys, s, tdays, px, q = GY.q) {
  const out = {days: [], c: [], v: [], ns: []}, last = new Map();
  for (const t of tdays) {
    let c = 0, v = 0, n = 0, ns = 0;
    buys.forEach(([d, , code, buy], i) => {
      const x = s[i]; if (!Array.isArray(x) || !(buy > 0) || d > t) return;
      const p = px?.[code]?.[t]; if (fin(p)) last.set(i, p);
      c += buy * q; v += gyVal(x, t, last.get(i) ?? buy) * q; n++;
      if (x[0] !== 'h' && x[6].length && x[6][x[6].length - 1][1] === t) ns++;
    });
    if (n) { out.days.push(t); out.c.push(Math.round(c)); out.v.push(Math.round(v)); out.ns.push(ns); }
  }
  return out;
}
/** 견줌 셈 — B 장부(px · op) · buys 진짜 장부 산 셈 · tdays 장날 · nOf(ki) 꾀면 정한 날(0 = 꾀 아님 · 칸과 같은 산 셈만) · ticks · nine(칸과 같은 받은 값) · sigOf(날, 번호) → σ · kan = 칸 셈(지금 법 · 같은 날)
 *  → 화면 · 검사 자료 {schema, rule, name, from, to, sell, sig, s, days, c, v, now, ns, tot, o9, hr} */
export function gyOf({B, buys, tdays, nOf, ticks = {}, nine = {}, sig = () => GY.sigDef, kan = null, K = GY}) {
  const at = new Map(tdays.map((d, i) => [d, i])), lastT = tdays[tdays.length - 1] ?? null;
  const TK = Object.fromEntries(Object.entries(ticks ?? {}).filter(([d, L]) => DAY.test(d) && d >= K.from && lastT && d <= lastT && at.has(d) && Array.isArray(L)));
  const N9 = Object.fromEntries(Object.entries(nine ?? {}).filter(([d, L]) => DAY.test(d) && d >= K.from && d < K.opFrom && at.has(d) && Array.isArray(L) && L.length));
  const tkC = new Map(), tkOf = code => { if (!tkC.has(code)) tkC.set(code, Object.fromEntries(Object.entries(TK).map(([d, L]) => [d, L.filter(([, pm]) => fin(pm?.[code])).map(([hm, pm]) => [hm, pm[code]])]).filter(([, a]) => a.length))); return tkC.get(code); };
  const o9C = new Map(), o9Of = code => { // 칸과 같은 9시 값 — 장부 9시 시초가가 먼저 · 12월 4일 앞 날은 9시 받기 값(그 시의 첫 것)
    if (!o9C.has(code)) { const o = {}; for (const [d, L] of Object.entries(N9)) { const v = L[0]?.[1]?.[code]; if (fin(v)) o[d] = v; } for (const [d, v] of Object.entries(B?.op?.[code] ?? {})) if (DAY.test(d) && fin(v) && at.has(d)) o[d] = v; o9C.set(code, o); }
    return o9C.get(code);
  };
  const sg = buys.map(([d, ki, code]) => (nOf(ki) && d >= K.from && at.has(d) && CODE.test(code ?? '') ? sig(d, code) : null));
  const s = buys.map(([d, , code, buy], i) => (sg[i] != null ? gyOne(B?.px?.[code], o9Of(code), tkOf(code), tdays, at.get(d), buy, sg[i], K) : null));
  const D = gyDays(buys, s, tdays, B?.px, K.q), L = D.days.length - 1;
  const now = kan && Array.isArray(kan.days) && JSON.stringify(kan.days) === JSON.stringify(D.days) && JSON.stringify(kan.c) === JSON.stringify(D.c) ? kan.v : null; // 같은 날 · 같은 산 돈일 때만(아니면 검사가 잡음)
  // 검사가 따로 다시 셀 값 — 1등 법이 본 날의 9시 값 · 한 시간 값(칸보다 오래 들고 가서 칸 자료로는 모자람 · 회사마다 산 날부터 판 날 · 들고 있으면 마지막 날까지)
  const need = new Map();
  buys.forEach((b, i) => { const x = s[i]; if (!Array.isArray(x)) return; const z = x[0] === 'h' ? lastT : x[6][x[6].length - 1][1]; for (const t of tdays) if (t >= b[0] && t <= z) { if (!need.has(b[2])) need.set(b[2], new Set()); need.get(b[2]).add(t); } });
  const o9 = {}, hrD = {}, hrC = {};
  for (const code of [...need.keys()].sort()) {
    const ds = [...need.get(code)].sort(), O = o9Of(code), T = {};
    for (const d of ds) { if (fin(O[d])) T[d] = O[d]; if (TK[d]) { hrD[d] ??= TK[d].map(([hm]) => hm); const vs = TK[d].map(([, pm]) => (fin(pm?.[code]) ? pm[code] : null)); if (vs.some(v => v != null)) (hrC[code] ??= {})[d] = vs; } }
    if (Object.keys(T).length) o9[code] = T;
  }
  const cnt = {n: 0, nh: 0, np: 0, nc: 0, ns: 0, ne: 0, big: 0};
  s.forEach(x => { if (!Array.isArray(x)) return; cnt.n++; if (x[0] === 'h') { cnt.nh++; if (x[6].length) cnt.np++; } else cnt[{c: 'nc', s: 'ns', e: 'ne'}[x[0]]]++; });
  return {schema: K.schema, rule: K.rule, name: K.name, from: K.from, to: lastT, sell: {slA: K.slA, slB: K.slB, lo: K.lo, hi: K.hi, sigCut: K.sigCut, hold: K.hold, open: K.open, close: K.close},
    sig: sg, s, days: D.days, c: D.c, v: D.v, now, ns: D.ns, tot: L >= 0 ? {c: D.c[L], v: D.v[L], now: now ? now[L] : null, ...cnt} : null,
    o9, hr: {d: Object.fromEntries(Object.keys(hrD).sort().map(d => [d, hrD[d]])), c: hrC}};
}
