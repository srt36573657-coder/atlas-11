/* 내 공책 · 그때와 지금 — 셈만(화면 없음 · 가져오는 것 0 · 시험 tests/atlas11/su-note.test.mjs)
   주문 1130-1243(사장님 2026-11-30(서울) 12:43 「내 지인들이 소자병법을 보고 제안한 내용이다 … 이제안대로 만들어야 하는데 정말 초 전문가 답게」 · 13:23 「어 맞아」)
   박승혁 님 「기록(매수 이유 · 금액 · 매수 가격 · 현재 수익률 · 판단)」 · 「과거 기록(지난 주가와 판단을 지금과 견줌)」 — 설계 docs/design/su-face-2026-11-30/prep36/C07.md · B09.md · C08.md
   ① 내 공책(su-why.js) — 열쇠 su-buy-v1 하나 · 이 휴대폰에만(서버와 맞추는 넷 site/next/kakao.js KEYS 밖 · 신호 안 보냄)
      매매일지 줄(atlas:godori-why)은 한 글자도 안 바꿈 — 끈 from = 그 줄의 at
      꼴 = 보유종목(atlas:godori-hold · site/next/p-hold.js)과 같은 {id, code, name, buy, qty, day, at}
        + from · reason(왜 사요? 40자) · amt(넣을 돈) · sell(값이 내리면 팔 곳) · act('buy' 샀어요 · 'no' 안 샀어요) · acts(바꿔도 쌓고 지우지 않음) · ed(고친 때) · froms(다시 끝내 옮긴 옛 끈)
      buy = 내가 산 값 · day = 산 날(그 매매일지 줄의 서울 날짜 — 「그날 샀어요」 · 산 값을 처음 적거나 「샀어요」를 누를 때 한 번) · qty = 몇 주(이 칸은 묻지 않아 null — 꼴만 같게)
   ② 지금 얼마?(su-why.js) — 내가 산 값을 적고 「샀어요」인 장만 · 산 날부터 그날 마지막 값 가운데 가장 낮은 값 먼저 · 그다음 지금
      「100원이 ○원」(「%」 0 · 수익 자랑 0 · 소수 한 자리)
   ③ 그때와 지금(su-sonja-kkoe.js · 기록 탭 한눈에 #/l/a) — 첫 쪽 기록(su21.json sunLog = 그날 오늘의 꾀) × 정산 장부 산 셈(settleRows)
      그 뒤 값이 있는 줄만(지어내지 않음 · 기록 없는 날은 채우지 않음) · 날마다 한 묶음 · 묶음 안은 많이 내린 것부터(손실 먼저)
      같은 날 같은 돈을 모든 회사에 나눠 넣은 셈(장부 mk 길 · 장부 맨 위 「모든 회사에 나눠 넣었으면」과 같은 말)과 비교 — 그 길이 없는 줄은 두 셈에서 함께 뺌 */
export const BUY_KEY = 'su-buy-v1';
export const REASON_MAX = 40;
const MAX = 200, ACTS_MAX = 50, DAY = /^\d{4}-\d{2}-\d{2}$/, KK = /^g(0[1-9]|[12]\d|3[0-6])$/, ACTS = Object.freeze(['buy', 'no']);
const fin = v => typeof v === 'number' && Number.isFinite(v);
const pos = v => fin(v) && v > 0;
/** 서울 날짜 YYYY-MM-DD(한국은 서머타임 없음) */
export const noteDay = (ms = Date.now()) => new Date(ms + 9 * 3600e3).toISOString().slice(0, 10);
/** 넣는 칸 글 → 원 — 빈칸은 null · 쉼표 · 띄어쓰기 · 「원」은 뺌 · 0보다 큰 온 수(열세 자리까지)가 아니면 NaN */
export const wonIn = s => { const t = String(s ?? '').replace(/[,\s원]/g, ''); if (!t) return null; return /^\d{1,13}$/.test(t) && +t > 0 ? +t : NaN; };
/** 왜 사요? 한 줄 — 빈칸은 null · 띄어쓰기는 하나로 · 40자까지 */
export const reasonIn = s => { const t = String(s ?? '').replace(/\s+/g, ' ').trim(); return t ? [...t].slice(0, REASON_MAX).join('') : null; };
/** 「100원이 ○원」의 ○ — 산 값 b 에 견준 값 x(소수 한 자리 · 같은 반올림을 검사 check_su.mjs 57 이 따로 셈) */
export const per100 = (x, b) => Math.round(x / b * 1000) / 10;
/** 「100원이 104.2원」 */
export const w100Text = v => '100원이 ' + v.toLocaleString('ko-KR', {maximumFractionDigits: 1}) + '원';
/** 넣는 칸 밑 읽기 — 1000000 → 「100만원」 · 123456789 → 「1억 2,345만 6,789원」(숫자를 한 자리 더 적거나 덜 적지 않게 · 쪽마다 쓰는 돈 꼴과 같음) · 0 이하 · 숫자 아님은 '' */
export const wonKo = v => {
  if (!pos(v)) return '';
  const a = Math.round(v), e = Math.floor(a / 1e8), m = Math.floor((a % 1e8) / 1e4), r = a % 1e4, F = n => n.toLocaleString('ko-KR');
  return [e ? F(e) + '억' : '', m ? F(m) + '만' : '', r ? F(r) : ''].filter(Boolean).join(' ') + '원';
};

/* ── ① 내 공책 ── */
const okNote = r => !!r && typeof r === 'object' && !Array.isArray(r) && typeof r.at === 'string';
/** {all, broken} · 저장소가 막힌 기계는 null · 깨진 글은 다음에 적을 때 옆 열쇠에 남김(지우지 않음 · p-hold.js 와 같은 길) */
function load() {
  let raw; try { raw = localStorage.getItem(BUY_KEY); } catch { return null; }
  if (raw == null) return {all: [], broken: null};
  try { const x = JSON.parse(raw); if (Array.isArray(x)) return {all: x, broken: null}; } catch { /* 깨진 글 */ }
  return {all: [], broken: raw};
}
function store(S, ms) {
  try {
    if (S.broken != null) { localStorage.setItem(BUY_KEY + ':broken:' + ms, S.broken); S.broken = null; }
    localStorage.setItem(BUY_KEY, JSON.stringify(S.all.slice(0, MAX))); return true;
  } catch { return false; }
}
/** 공책 모두 — 새것 먼저 · 저장소가 막힌 기계는 null */
export function readBuys() { const S = load(); return S ? S.all.filter(okNote) : null; }
/** 매매일지 줄(그 줄의 at)에 이은 공책 한 장 · 없으면 null */
export const noteOf = (L, from) => (typeof from === 'string' && from && Array.isArray(L) ? L.find(r => okNote(r) && r.from === from) ?? null : null);
const newId = ms => 'b' + ms.toString(36) + Math.random().toString(36).slice(2, 6);
const blank = (from, ms) => ({id: newId(ms), code: null, name: null, buy: null, qty: null, day: null, at: new Date(ms).toISOString(), from, reason: null, amt: null, sell: null, act: null, acts: []});
/** 샀어요 · 안 샀어요 — 바뀔 때만 acts 에 한 줄 더함(옛 줄은 지우지 않음) · 샀어요면 산 날(처음 한 번 · 그 매매일지 줄의 날 d0 — 「그날 샀어요」 · 없으면 누른 날) */
function actOn(o, a, ms, d0 = null) {
  if (o.act !== a) { o.act = a; o.acts = [...(Array.isArray(o.acts) ? o.acts : []), {a, at: new Date(ms).toISOString()}].slice(-ACTS_MAX); }
  if (a === 'buy' && !DAY.test(String(o.day ?? ''))) o.day = DAY.test(String(d0 ?? '')) ? d0 : noteDay(ms);
}
/** 한 장을 고쳐 남김 — 같은 매매일지 줄이면 그 장(새 장 0) · 남긴 장(못 남기면 null) */
function edit(from, f, ms, fn) {
  if (typeof from !== 'string' || !from) return null;
  const S = load(); if (!S) return null;
  const i = S.all.findIndex(r => okNote(r) && r.from === from), o = i >= 0 ? {...S.all[i]} : blank(from, ms);
  for (const k of ['code', 'name']) if (typeof f?.[k] === 'string' && f[k]) o[k] = f[k];
  fn(o); o.ed = new Date(ms).toISOString();
  if (i >= 0) S.all[i] = o; else S.all.unshift(o);
  return store(S, ms) ? o : null;
}
/** 공책 적기 — f 에 든 칸만 고침(reason · amt · buy · sell · 빈칸은 null) · 내가 산 값을 적으면 「샀어요」(산 날 = f.day · 없으면 처음 적은 날) */
export function saveNote(from, f = {}, ms = Date.now()) {
  return edit(from, f, ms, o => {
    if ('reason' in f) o.reason = reasonIn(f.reason);
    for (const k of ['amt', 'buy', 'sell']) if (k in f) o[k] = pos(f[k]) ? Math.round(f[k]) : null;
    if (pos(o.buy)) actOn(o, 'buy', ms, f.day);
  });
}
/** 샀어요('buy') · 안 샀어요('no') — f.day = 그 매매일지 줄의 날(샀어요면 산 날) · 남긴 장(못 남기면 null) */
export function setAct(from, a, f = {}, ms = Date.now()) { return ACTS.includes(a) ? edit(from, f, ms, o => actOn(o, a, ms, f.day)) : null; }
/** 같은 자리에서 「왜 사?」를 다시 끝내면(다시 정해 보기 · 다시 하기) 공책 한 장도 새 매매일지 줄로 옮김 — 지우지 않고 끈(from)만 바꿈 · 옛 끈은 froms 에 남김
 *  새 줄에 이미 공책이 있으면 그대로(옮기지 않음) · 옮긴 장(없거나 못 남기면 null) */
export function moveNote(from, to, ms = Date.now()) {
  if (typeof from !== 'string' || !from || typeof to !== 'string' || !to || from === to) return null;
  const S = load(); if (!S) return null;
  const i = S.all.findIndex(r => okNote(r) && r.from === from);
  if (i < 0 || S.all.some(r => okNote(r) && r.from === to)) return null;
  const o = {...S.all[i], from: to, froms: [...(Array.isArray(S.all[i].froms) ? S.all[i].froms : []), from].slice(-ACTS_MAX), ed: new Date(ms).toISOString()};
  S.all[i] = o;
  return store(S, ms) ? o : null;
}
/** 공책에 적은 것이 있나(까닭 · 넣을 돈 · 산 값 · 팔 곳 · 샀나) */
export const hasNote = o => !!o && (!!o.reason || pos(o.amt) || pos(o.buy) || pos(o.sell) || ACTS.includes(o.act));

/* ── ② 지금 얼마? ── */
/** 내가 산 값 buy · 산 날 d0 · 장날 dates(days.json) · 그 회사 그날 마지막 값 closes(첫 값 = dates[k0])
 *  → {buy, lo, loDay, now, nowDay, lo100, now100} · 산 날 뒤(그날 포함) 값이 없으면 null
 *  가장 낮은 값 먼저(손실 먼저 · 같은 값이면 앞 날) · 지금 = 가장 늦은 날 값 */
export function worthOf(buy, d0, dates, closes, k0 = 0) {
  if (!pos(buy) || !DAY.test(String(d0 ?? '')) || !Array.isArray(dates) || !Array.isArray(closes)) return null;
  const off = Number.isInteger(k0) ? k0 : 0; let lo = null, loDay = null, now = null, nowDay = null;
  for (let j = 0; j < closes.length; j++) {
    const d = dates[j + off], c = closes[j];
    if (typeof d !== 'string' || !DAY.test(d) || d < d0 || !pos(c)) continue;
    if (lo == null || c < lo) { lo = c; loDay = d; }
    if (nowDay == null || d >= nowDay) { now = c; nowDay = d; }
  }
  return now == null ? null : {buy, lo, loDay, now, nowDay, lo100: per100(lo, buy), now100: per100(now, buy)};
}
/** 넣은 돈 amt 를 그 값으로 치면(원 · 반올림) */
export const amtAt = (amt, x, buy) => (pos(amt) && pos(x) && pos(buy) ? Math.round(amt * x / buy) : null);

/* ── ③ 그때와 지금 ── */
/** 첫 쪽 기록 줄 sun(sunLog rows {day, k}) × 산 셈 줄 rows(settleRows {day, k, code, name, buy, now, nowDay, cost, mv})
 *  → [{day, k, rows, dn, up, eq, nowDay, n, pick100, mkt100}] 옛 날부터(그 뒤 값이 있는 줄이 하나라도 있는 날만)
 *  rows = 그날 오늘의 꾀가 고른 회사 · 그 뒤 값이 있는 줄만(nowDay > day) · 많이 내린 것부터(지금 ÷ 그날 값이 작은 것 · 같으면 번호)
 *  pick100 = 고른 곳에 100원씩 넣었다면 · mkt100 = 같은 날 같은 돈을 모든 회사에 나눠 넣었다면(장부 mv) · n = 둘 다 셀 수 있는 줄 수 */
export function thenNowOf(sun, rows) {
  const ok = x => !!x && DAY.test(String(x.day ?? '')) && KK.test(String(x.k ?? ''));
  const days = [], seenDay = new Set();
  for (const x of (Array.isArray(sun) ? sun : []).filter(ok).sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : 0))) { if (!seenDay.has(x.day)) { seenDay.add(x.day); days.push({day: x.day, k: x.k}); } }
  const R = (Array.isArray(rows) ? rows : []).filter(r => r && pos(r.buy) && pos(r.now) && typeof r.nowDay === 'string' && DAY.test(r.nowDay));
  const avg = xs => (xs.length ? Math.round(xs.reduce((s, x) => s + x, 0) / xs.length * 1000) / 10 : null);
  return days.map(({day, k}) => {
    const seen = new Set(), L = R.filter(r => r.day === day && r.k === k && r.nowDay > day && !seen.has(r.code) && seen.add(r.code))
      .map(r => ({day, k, code: r.code, name: typeof r.name === 'string' && r.name ? r.name : r.code, buy: r.buy, now: r.now, nowDay: r.nowDay, diff: r.now - r.buy,
        st: r.now < r.buy ? 'dn' : r.now > r.buy ? 'up' : 'eq', m: pos(r.mv) && pos(r.cost) ? r.mv / r.cost : null}))
      .sort((a, b) => a.now / a.buy - b.now / b.buy || String(a.code).localeCompare(String(b.code)));
    const both = L.filter(r => r.m != null);
    return {day, k, rows: L, dn: L.filter(r => r.st === 'dn').length, up: L.filter(r => r.st === 'up').length, eq: L.filter(r => r.st === 'eq').length,
      nowDay: L.reduce((a, r) => (r.nowDay > a ? r.nowDay : a), ''), n: both.length, pick100: avg(both.map(r => r.now / r.buy)), mkt100: avg(both.map(r => r.m))};
  }).filter(g => g.rows.length);
}
