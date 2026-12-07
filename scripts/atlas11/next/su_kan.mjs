#!/usr/bin/env node
/** 칸(주문 1208-0056 · 사장님 2026-12-08(서울) 00:56 「탭을 하나더 만들어 어떤 탬이냐면 칸 이라고 이름을 정해! 그래서 11월13일부터 너가 매수 매도한 모든 종목을
 *    지금 변경하는 기준으로 아부 정밀하게 작업해서 날짜별 수익율을 나태내고 종합값을 또 찾아내봐 … 그리고 교차검증 1만번해서 계산이 정확한지 확인해」
 *    · 01:12 「응」 — 파는 법은 주문 1208-0100(새 파는 법 + 모두 팔기) · docs/design/kan-2026-12-08/order-0056.txt)
 *  진짜 장부가 11월 13일부터 꾀마다 산 셈 모두(같은 날 · 같은 값 · 10주)를 새 파는 법으로 처음부터 팔았다면 — 장부에는 적지 않음(화면 자료 su/data/su21-kan.json 만)
 *  파는 법(장날마다 9시 → 10시 ~ 3시 받은 값 → 장 끝 · 먼저 닿는 것)
 *   ① 산 값보다 12프로 아래(같아도) 'c' ② 오른 뒤 가장 높았던 값보다 5프로 아래(같아도) 't' → 그때 같은 회사를 들고 있는 다른 산 셈도 모두('t' · allSell)
 *   ③ 꾀가 정한 날 9시 'd' ④ 「내릴 것 같다」 'v'(viewPass — 진짜 장부와 같음) · 같은 때면 ③ → ① → ②
 *  옛 날 값(받아 둔 것만 — 지어내지 않음)
 *   · 9시 값 = 장부 9시 시초가(12월 4일부터) · 그 앞 날은 지금 시장 받기 9시 값(reports/atlas11/su-now/<날>/09xx.json · 11월 27일부터 있음) · 둘 다 없으면 9시는 건너뜀
 *   · 정한 날 9시 값이 없는 옛 날(12월 4일 앞)은 그날 ① ② 를 본 뒤 그날 마지막 값에 'd' · 12월 4일부터는 진짜 장부와 같이 다음 장날 9시
 *   · 한 시간 값 = 지금 시장 받기 10:00 ~ 15:29(11월 18일부터 날마다 둘 ~ 여섯 번) · 장 끝 = 장부 그날 마지막 값
 *  이 파일은 su21_settle.mjs 를 부르지 않음(그쪽이 이 파일을 부름 — 셈 조각은 인자로 받음) · 검사 check_su 76 이 따로 처음부터 다시 셈 · 1만 번 맞댐 */
import fs from 'node:fs';
import path from 'node:path';

export const KAN = Object.freeze({rule: 'kan-v1', schema: 'su21-kan-1', from: '2026-11-13', cut: 88, drop: 5, all: true, opFrom: '2026-12-04', open: '09:00', close: '15:30', buy: '14:59',
  tick: Object.freeze(['10:00', '15:30']), nine: Object.freeze(['09:00', '10:00']), q: 10});
const DAY = /^\d{4}-\d{2}-\d{2}$/, CODE = /^[0-9A-Z]{6}$/;
const fin = v => typeof v === 'number' && Number.isFinite(v) && v > 0;
const readJson = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };

/** 지금 시장 받기 값 — dir/<날>/<시분>.json → {날: [[때 'HH:MM', {번호: 값}], …]} · [a, b) 때만 · 그날 값인 것만 · 같은 때 두 번이면 처음 것 · from ~ to 날 */
export function storedSnaps(dir, a, b, from = KAN.from, to = '9999-12-31') {
  const out = {};
  let ds = []; try { ds = fs.readdirSync(dir).filter(f => DAY.test(f) && f >= from && f <= to); } catch { return out; }
  for (const d of ds.sort()) {
    let fl = []; try { fl = fs.readdirSync(path.join(dir, d)).filter(f => /^\d{4}\.json$/.test(f)).sort(); } catch { continue; }
    const L = [], seen = new Set();
    for (const f of fl) {
      const j = readJson(path.join(dir, d, f)), hm = j?.hm, p = j?.prices?.p;
      if (j?.day !== d || typeof hm !== 'string' || !/^\d{2}:\d{2}$/.test(hm) || hm < a || hm >= b || seen.has(hm) || !p || typeof p !== 'object' || Array.isArray(p) || (j.prices.day != null && j.prices.day !== d)) continue;
      seen.add(hm); L.push([hm, Object.fromEntries(Object.entries(p).filter(([c, v]) => CODE.test(c) && fin(v)))]);
    }
    if (L.length) out[d] = L.sort((x, y) => x[0].localeCompare(y[0]));
  }
  return out;
}

/** 산 셈 하나(칸) — px {날: 그날 마지막 값} · o9 {날: 9시 값} · tk {날: [[때, 값], …]}(10:00 ~ 15:29 · 때 차례) · tdays 장날 · i0 산 날 차례 · buy 산 값 · n 정한 날 · at0 3시 바로 전에 삼
 *  → 판 셈 [how('d' | 'c' | 't'), 날, 값, 며칠째, 때 'HH:MM'] · 들고 있음 ['h', 가장 늦게 본 날, 그 값, 며칠째] · 정한 날이 지났는데 9시 값을 기다림 ['h', …, null, 'd'] */
export function kanOne(px, o9, tk, tdays, i0, buy, n, at0, K = KAN) {
  if (i0 == null || !fin(buy) || !(n >= 1)) return null;
  let lastD = null, lastV = null, lastK = 0, due = null, peak = buy;
  const see = (t, k, v, hm) => {
    if (!fin(v)) return null;
    lastD = t; lastV = v; lastK = k;
    if (v * 100 <= buy * K.cut) return ['c', t, v, k, hm];
    if (peak > buy && v * 100 <= peak * (100 - K.drop)) return ['t', t, v, k, hm];
    if (v > peak) peak = v;
    return null;
  };
  const day = (t, k, after) => { // 10시 ~ 3시 받은 값 → 장 끝 · after = 이 때 뒤만(3시 바로 전에 산 날)
    for (const [hm, v] of Array.isArray(tk?.[t]) ? tk[t] : []) { if (after && !(hm > after)) continue; const r = see(t, k, v, hm); if (r) return r; }
    return see(t, k, px?.[t], K.close);
  };
  const t0 = tdays[i0];
  if (at0) { const r = day(t0, 0, K.buy); if (r) return r; } // 3시 바로 전에 산 날 — 산 뒤 값(그날 마지막 값으로 산 것은 다음 장날부터)
  for (let k = 1; i0 + k < tdays.length; k++) {
    const t = tdays[i0 + k];
    if (!due && k >= n) due = 'd';
    if (due === 'd') {
      if (fin(o9?.[t])) return ['d', t, o9[t], k, K.open]; // ③ 정한 날 9시
      if (t < K.opFrom) { // 9시 값이 없는 옛 날 — ① ② 를 본 뒤 그날 마지막 값
        for (const [hm, v] of Array.isArray(tk?.[t]) ? tk[t] : []) { const r = see(t, k, v, hm); if (r) return r; }
        if (fin(px?.[t])) return ['d', t, px[t], k, K.close];
        continue;
      }
    } else { const r = see(t, k, o9?.[t], K.open); if (r) return r; } // 9시
    const r = day(t, k, null); if (r) return r;
  }
  return due ? ['h', lastD ?? t0, lastV ?? buy, lastK, null, due] : ['h', lastD ?? t0, lastV ?? buy, lastK];
}

/** 날마다 산 돈 · 값 — 산 셈 s 로(판 것 = 판 값 · 들고 있음 = 그날까지 가장 늦은 마지막 값 · 없으면 산 값) · 꾀 산 셈만 · 장날마다 그날까지 산 것이 있는 날만
 *  → {days, c, v, ns(그날 판 수)} — 진짜 장부 sell.tt 와 같은 셈(검사가 맞댐) */
export function kanDays(buys, s, tdays, px, q = KAN.q) {
  const out = {days: [], c: [], v: [], ns: []}, last = new Map();
  for (const t of tdays) {
    let c = 0, v = 0, n = 0, ns = 0;
    buys.forEach(([d, , code, buy], i) => {
      const x = s[i]; if (!Array.isArray(x) || !(buy > 0) || d > t) return;
      const p = px?.[code]?.[t]; if (fin(p)) last.set(i, p);
      const sold = x[0] !== 'h' && x[1] <= t;
      c += buy * q; v += (sold ? x[2] : last.get(i) ?? buy) * q; n++;
      if (x[0] !== 'h' && x[1] === t) ns++;
    });
    if (n) { out.days.push(t); out.c.push(Math.round(c)); out.v.push(Math.round(v)); out.ns.push(ns); }
  }
  return out;
}

/** 칸 셈 하나 — B 장부(px · op · p3) · buys 진짜 장부 산 셈 · real 진짜 장부 판 셈(sell.s) · tdays 장날 · nOf(ki) = 그 꾀 정한 날(꾀 아니면 0)
 *  ticks = storedSnaps 10:00 ~ 15:29 · nine = storedSnaps 09:00 ~ 09:59 · vp(s) = 「내릴 것 같다」(viewPass · s 를 고침) · all(s, from) = 모두 팔기(allSell · s 를 고침 · 함께 판 차례)
 *  → 화면 · 검사 자료 {schema, rule, from, to, sell, s, af, days, c, v, rv, ns, rns, by, tot, o9, hr} */
export function kanOf({B, buys, real, tdays, nOf, ticks = {}, nine = {}, vp = null, all = null, K = KAN}) {
  const at = new Map(tdays.map((d, i) => [d, i])), lastT = tdays[tdays.length - 1] ?? null;
  const TK = Object.fromEntries(Object.entries(ticks ?? {}).filter(([d, L]) => DAY.test(d) && d >= K.from && lastT && d <= lastT && at.has(d) && Array.isArray(L)));
  const N9 = Object.fromEntries(Object.entries(nine ?? {}).filter(([d, L]) => DAY.test(d) && d >= K.from && d < K.opFrom && at.has(d) && Array.isArray(L) && L.length));
  const tkC = new Map(), tkOf = code => { if (!tkC.has(code)) tkC.set(code, Object.fromEntries(Object.entries(TK).map(([d, L]) => [d, L.filter(([, pm]) => fin(pm?.[code])).map(([hm, pm]) => [hm, pm[code]])]).filter(([, a]) => a.length))); return tkC.get(code); };
  const o9C = new Map(), o9Of = code => { // 9시 값 — 장부 9시 시초가가 먼저 · 12월 4일 앞 날은 9시 받기 값(그 시의 첫 것)
    if (!o9C.has(code)) { const o = {}; for (const [d, L] of Object.entries(N9)) { const v = L[0]?.[1]?.[code]; if (fin(v)) o[d] = v; } for (const [d, v] of Object.entries(B?.op?.[code] ?? {})) if (DAY.test(d) && fin(v) && at.has(d)) o[d] = v; o9C.set(code, o); }
    return o9C.get(code);
  };
  const s = buys.map(([d, ki, code, buy, hm]) => { const n = nOf(ki); return n && d >= K.from && at.has(d) ? kanOne(B?.px?.[code], o9Of(code), tkOf(code), tdays, at.get(d), buy, n, hm === K.buy, K) : null; });
  if (vp) vp(s);
  const af = all ? all(s, K.from) : [];
  const D = kanDays(buys, s, tdays, B?.px, K.q), R = kanDays(buys, buys.map((b, i) => (s[i] ? real?.[i] ?? null : null)), tdays, B?.px, K.q);
  const endOf = (x, i) => { const [, , code, buy] = buys[i]; if (x[0] !== 'h') return x[2]; let v = null; for (const t of tdays) if (t >= buys[i][0] && fin(B?.px?.[code]?.[t])) v = B.px[code][t]; return v ?? buy; };
  const byM = new Map(), cnt = {n: 0, nd: 0, nc: 0, nt: 0, na: af.length, nv: 0, nh: 0}, rc = {nd: 0, nc: 0, nt: 0, nv: 0, nh: 0};
  buys.forEach((b, i) => {
    const x = s[i], y = real?.[i]; if (!Array.isArray(x) || !Array.isArray(y)) return;
    const r = byM.get(b[0]) ?? (byM.set(b[0], {d: b[0], n: 0, c: 0, v: 0, rv: 0}), byM.get(b[0]));
    r.n++; r.c += b[3] * K.q; r.v += endOf(x, i) * K.q; r.rv += endOf(y, i) * K.q;
    cnt.n++; cnt[{d: 'nd', c: 'nc', t: 'nt', v: 'nv', h: 'nh'}[x[0]]]++; rc[{d: 'nd', c: 'nc', t: 'nt', v: 'nv', h: 'nh'}[y[0]]]++;
  });
  const by = [...byM.values()].sort((a, b) => a.d.localeCompare(b.d)).map(r => [r.d, r.n, Math.round(r.c), Math.round(r.v), Math.round(r.rv)]);
  const L = D.days.length - 1;
  // 검사가 따로 다시 셀 값 — 9시 값(쓴 것) · 한 시간 값(꾀 산 셈이 본 날 · 회사만)
  const need = new Map();
  buys.forEach((b, i) => { const x = s[i]; if (!Array.isArray(x)) return; const z = x[0] === 'h' ? lastT : x[1]; for (const t of tdays) if (t >= b[0] && t <= z) { if (!need.has(b[2])) need.set(b[2], new Set()); need.get(b[2]).add(t); } });
  const o9 = {}, hrD = {}, hrC = {};
  for (const code of [...need.keys()].sort()) {
    const ds = [...need.get(code)].sort(), O = o9Of(code), T = {};
    for (const d of ds) { if (fin(O[d])) T[d] = O[d]; if (TK[d]) { hrD[d] ??= TK[d].map(([hm]) => hm); const vs = TK[d].map(([, pm]) => (fin(pm?.[code]) ? pm[code] : null)); if (vs.some(v => v != null)) (hrC[code] ??= {})[d] = vs; } }
    if (Object.keys(T).length) o9[code] = T;
  }
  return {schema: K.schema, rule: K.rule, from: K.from, to: lastT, sell: {cut: K.cut, drop: K.drop, all: K.all, open: K.open, close: K.close, buy: K.buy, opFrom: K.opFrom},
    s, af, days: D.days, c: D.c, v: D.v, rv: R.v, ns: D.ns, rns: R.ns, by,
    tot: L >= 0 ? {c: D.c[L], v: D.v[L], rv: R.v[L], ...cnt, r: rc} : null,
    o9, hr: {d: Object.fromEntries(Object.keys(hrD).sort().map(d => [d, hrD[d]])), c: hrC}};
}
