// 꾸준 — 꾀 서른여섯이 고른 회사를 고른 날 장 끝 값에 샀다고 보고 팔지 않고 들고 있었다면 그린 꺾은선과 「꾸준함」 차례
//   (주문 1209-0841 · 사장님 2026-12-09(서울) 08:41 「이자료를 지금 6개 탭이밚아 7번째 택을 만들어서 직관적이면서도 상세한 도식화로 …」 · 08:44 「응」)
//   앞선 물음: 1209-0823 「매도 와 상관없이 가장 안정적인 상승 그래프를 그린 것이 어떤 꾀 였냐」 · 1209-0834 「36위까지 다 보여줘봐」
// 셈(따로 짠 검사 check_su 78 · 시험 su-steady 와 같은 뜻):
//   ① 장부 s36 {날: {g01: [회사 …]}} 에서 꾀마다 고른 회사 모두 — 같은 회사를 다른 날 또 고르면 따로 한 몫
//   ② 산 값 = 고른 날 장 끝 값(px) · 그날 값이 없으면 그 몫은 셈하지 않음(nx 로 셈) · 회사마다 같은 돈(값 1 어치)
//   ③ 장날마다 그 전 장날까지 산 몫의 값 바뀜으로 그날 오른 크기 r = Σ(오늘 값 − 어제 값)/산 값 ÷ Σ 어제 값/산 값(값이 없는 날은 앞 값 그대로)
//   ④ 꺾은선 I = 100 에서 시작 · I[k] = I[k−1] × (1 + r[k]) · 첫 장날(11월 13일)은 산 날이라 100
//   ⑤ 꾸준함 sh = r 의 평균 ÷ r 의 출렁임(모 표준편차) — 출렁임 0 이면 0 · 큰 차례(같으면 끝 값 큰 쪽 · 그다음 꾀 번호) · 오름 · 내림 색은 끝 값(100보다 위 · 아래)으로
//   ⑥ 가장 크게 떨어진 폭 mdd = 꺾은선이 그전 가장 높은 값에서 가장 많이 내려간 몫 · 오른 날 up = r > 0 인 날 수
export const ST = Object.freeze({rule: 'steady-v1', schema: 'su21-steady-1', from: '2026-11-13', base: 100});
const DAY = /^\d{4}-\d{2}-\d{2}$/, fin = v => typeof v === 'number' && Number.isFinite(v);
export const ST_IDS = Object.freeze(Array.from({length: 36}, (_, i) => 'g' + String(i + 1).padStart(2, '0')));

/** 장날 — px 에 값이 있는 날 가운데 from ~ to(끝 포함) */
export function stDays(px, from = ST.from, to = null) {
  const s = new Set();
  for (const m of Object.values(px ?? {})) for (const [d, v] of Object.entries(m ?? {})) if (DAY.test(d) && d >= from && (!to || d <= to) && fin(v) && v > 0) s.add(d);
  return [...s].sort();
}

/** 꾀 하나의 몫 — [[고른 날, 회사, 산 값]] · 값 없어 뺀 수 */
export function stPicks(s36, px, id, days) {
  const L = [], first = days[0], last = days[days.length - 1]; let nx = 0;
  for (const d of Object.keys(s36 ?? {}).sort()) {
    if (!DAY.test(d) || d < first || d > last) continue;
    for (const code of s36[d]?.[id] ?? []) { const p = px?.[code]?.[d]; if (fin(p) && p > 0) L.push([d, String(code), p]); else nx++; }
  }
  return {L, nx};
}

/** 꺾은선 — I(장날마다 · 첫 날 100) · R(둘째 장날부터 그날 오른 크기) */
export function stLine(L, px, days) {
  const last = new Array(L.length).fill(null), I = [], R = []; let v = ST.base;
  days.forEach((d, k) => {
    let ch = 0, base = 0;
    for (let j = 0; j < L.length; j++) {
      const [bd, code, bp] = L[j];
      if (bd >= d) continue; // 고른 날 장 끝에 샀으니 그다음 장날부터 움직임
      const p0 = last[j] ?? bp, q = px?.[code]?.[d], p1 = fin(q) && q > 0 ? q : p0;
      ch += (p1 - p0) / bp; base += p0 / bp; last[j] = p1;
    }
    const r = base > 0 ? ch / base : 0;
    if (k > 0) { R.push(r); v *= 1 + r; }
    I.push(v);
  });
  return {I, R};
}

/** 꾸준함 · 가장 크게 떨어진 폭 · 오른 날 */
export function stStat(I, R) {
  const n = R.length, m = n ? R.reduce((a, b) => a + b, 0) / n : 0;
  const sd = n ? Math.sqrt(R.reduce((a, b) => a + (b - m) ** 2, 0) / n) : 0;
  let peak = I[0] ?? ST.base, mdd = 0;
  for (const x of I) { if (x > peak) peak = x; const dd = peak > 0 ? (peak - x) / peak : 0; if (dd > mdd) mdd = dd; }
  return {end: I.length ? I[I.length - 1] : ST.base, sh: sd > 0 ? m / sd : 0, mdd, up: R.filter(r => r > 0).length, nd: n, mean: m, sd};
}

/** 꾸준 모두 — {B: 장부(s36 · px), names: {g01: 이름}, to} → 화면 자료 su21-steady.json */
export function steadyOf({B, names = {}, to = null, ids = ST_IDS}) {
  const px = B?.px ?? {}, s36 = B?.s36 ?? {}, days = stDays(px, ST.from, to);
  if (days.length < 2) return null;
  const rows = ids.map(id => {
    const {L, nx} = stPicks(s36, px, id, days), {I, R} = stLine(L, px, days), st = stStat(I, R);
    return {id, name: names[id] ?? id, n: L.length, nx, I: I.map(x => Math.round(x * 1e4) / 1e4), end: Math.round(st.end * 1e4) / 1e4, sh: Math.round(st.sh * 1e6) / 1e6, mdd: Math.round(st.mdd * 1e6) / 1e6, up: st.up, nd: st.nd};
  });
  const order = [...rows].sort((a, b) => b.sh - a.sh || b.end - a.end || (a.id < b.id ? -1 : 1));
  order.forEach((r, i) => { r.rank = i + 1; });
  return {schema: ST.schema, rule: ST.rule, from: days[0], to: days[days.length - 1], days, base: ST.base, rows: order, up: order.filter(r => r.end > ST.base).length, down: order.filter(r => r.end < ST.base).length};
}

/** 셈 바탕 — 검사(check_su 78)가 처음부터 따로 다시 세도록 함께 싣는 것 · {px: {회사: [장날마다 장 끝 값 · 없으면 0]}, pk: {꾀: [[장날 번호, 회사]]}, out: {꾀: 장날 아닌 날 고른 수}}
 *  pk 는 값이 없어 뺀 몫(nx)도 담음 — 검사는 px 가 0 인 몫을 nx 로 셈 */
export function stSrc(B, days, ids = ST_IDS) {
  const px = B?.px ?? {}, s36 = B?.s36 ?? {}, at = new Map(days.map((d, i) => [d, i])), pk = {}, out = {}, codes = new Set();
  for (const id of ids) {
    const a = []; let x = 0;
    for (const d of Object.keys(s36).sort()) {
      if (!DAY.test(d) || d < days[0] || d > days[days.length - 1]) continue;
      for (const code of s36[d]?.[id] ?? []) { if (at.has(d)) { a.push([at.get(d), String(code)]); codes.add(String(code)); } else x++; }
    }
    pk[id] = a; if (x) out[id] = x;
  }
  const P = {}; for (const c of [...codes].sort()) P[c] = days.map(d => { const v = px[c]?.[d]; return fin(v) && v > 0 ? v : 0; });
  return {px: P, pk, out};
}

/** 꾸준 + 전 장날 자리 — 그 전 장날까지 셈한 차례(prev · 장날이 셋 안 되면 null) · 화면 「전 장날에는 ○번째였어요」 · 셈 바탕(src) */
export function steadyAll({B, names = {}, to = null, ids = ST_IDS}) {
  const G = steadyOf({B, names, to, ids});
  if (!G) return null;
  const P = G.days.length > 2 ? steadyOf({B, names, to: G.days[G.days.length - 2], ids}) : null, at = new Map((P?.rows ?? []).map(r => [r.id, r.rank]));
  for (const r of G.rows) r.prev = at.get(r.id) ?? null;
  G.prevTo = P?.to ?? null;
  G.src = stSrc(B, G.days, ids);
  return G;
}
