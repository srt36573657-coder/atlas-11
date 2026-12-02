/* 수르 두 길 — 자료 고르기(화면 없음 · 시험이 그대로 부름)
   사장님 2026-11-03 15:49(+04) 「… 잡스라면 수르에 본질 꽃이 될회사 그리고 돈이 몰리는 회사를 찾는데 특화된 수르를 만든다면 어떻게 만들거야 그리고 만들어봐」
   (원문 · 설계 docs/design/su-two-2026-11-03/order-2049.txt)
   새 셈은 없다 — 지금 사이트 자료(theme-bloom · theme · flow-why · atlas/data)를 그대로 골라 보일 줄로만 바꿈 */

export const CODE = /^[0-9A-Z]{6}$/;
/** 자료 받기 한 곳(주문 1202-1543 · 사장님 2026-12-02(서울) 15:43 「응」 — 「받지 못했어요」 화면의 「다시 받기」) — su.js · su-why.js 가 같이 씀(같은 주소 두 번 받기 0)
 *  같은 주소는 한 번만 받아 기억 · 못 받은 것(null · 끊김 · 404)은 기억하지 않음 → 다시 열거나 「다시 받기」를 누르면 새로 받음(옛 셈은 실패도 기억해 그 창에서는 다시 안 받았음)
 *  받기 한 번 15초까지(끝없는 「여는 중」 0) · makeGet(받기, 끝 ms) = 시험이 가짜 받기로 셈(tests/atlas11/su-retry.test.mjs) */
export const GET_MS = 15000;
export function makeGet(fetchFn = (u, o) => fetch(u, o), ms = GET_MS) {
  const cache = new Map();
  const get = url => {
    if (!cache.has(url)) {
      const ac = typeof AbortController === 'function' ? new AbortController() : null, tm = ac ? setTimeout(() => ac.abort(), ms) : null;
      const p = Promise.resolve().then(() => fetchFn(url, ac ? {signal: ac.signal} : undefined)).then(r => (r && r.ok ? r.json() : null)).catch(() => null).finally(() => { if (tm) clearTimeout(tm); });
      cache.set(url, p); p.then(v => { if (v == null && cache.get(url) === p) cache.delete(url); });
    }
    return cache.get(url);
  };
  get.cache = cache;
  return get;
}
export const get = makeGet();
const fin = v => typeof v === 'number' && Number.isFinite(v);
const str = v => (typeof v === 'string' && v ? v : null);

/* 옛 pct(「+31.9%」) · moreLess(「8.9% 더」)는 지움 — 부르는 곳이 모두 won100 · more100 으로 바뀜(주문 1114-1306 · 화면에 「%」 없음) */
/** 「%」 대신 쓰는 말(사장님 2026-11-14 「「몇 %」를 「100원이 ○원」으로 바꾸는 일 … 다 해」 · 주문 1114-1306) — 31.93 → 「100원이 131.9원」 · −5.67 → 「100원이 94.3원」 · 0 → 「100원이 100원」
 *  값 글 하나(쪽마다 같은 말 · 검사 check_su won100Of 와 같은 셈) */
export function won100(v) {
  if (!fin(v)) return '?';
  const t = Math.round((100 + v) * 10) / 10;
  return '100원이 ' + t.toLocaleString('ko-KR', {maximumFractionDigits: 1}) + '원';
}
/** 업종 · 회사가 시장보다 — 8.87 → 「100원에 8.9원 더」 · −32.15 → 「100원에 32원 덜」(10 넘으면 자연수 · 앞에 「시장보다」는 부르는 쪽이 붙임) */
export function more100(v) {
  if (!fin(v)) return '?';
  const a = Math.abs(v), t = a < 10 ? a.toFixed(1) : String(Math.round(a));
  return '100원에 ' + t + '원 ' + (v >= 0 ? '더' : '덜');
}
/** '2026-11-03' → 「11월 3일」 */
export function dateKo(d) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(d ?? ''));
  return m ? `${+m[2]}월 ${+m[3]}일` : '?';
}
const recOf = r => (r && fin(r.rate) && fin(r.base) ? {rate: Math.round(r.rate), base: Math.round(r.base), n: fin(r.n) ? r.n : null, hits: fin(r.hits) ? r.hits : null} : null);

/** 꽃이 될 회사 — 오늘 고른 회사(pick) · 없는 날은 조건에 가장 가까운 회사(near · 주문 1512 · 고른 회사와 섞지 않음) · 둘 다 없으면 none
    say = 그달 조건(말) · miss = 가까운 회사가 못 맞춘 조건 하나 · rec = 지난 기록(100번에 몇 번 · 아무 회사 몇 번) */
export function bloomList(B) {
  const say = Array.isArray(B?.today?.rule?.say) ? B.today.rule.say.filter(s => typeof s === 'string' && s) : [];
  const inds = Array.isArray(B?.today?.inds) ? B.today.inds : [];
  const picks = inds.flatMap(i => (Array.isArray(i?.co) ? i.co : [])
    .filter(r => Array.isArray(r) && CODE.test(r[0] ?? ''))
    .map(r => ({code: r[0], name: str(r[1]) ?? r[0], ind: str(i?.n) ?? ''})));
  if (picks.length) return {mode: 'pick', rows: picks, say, miss: null, min: null, rec: recOf(B?.honest)};
  const nt = Array.isArray(B?.near?.today) ? B.near.today.filter(r => Array.isArray(r) && CODE.test(r[0] ?? '')) : [];
  if (nt.length) return {mode: 'near', rows: nt.map(r => ({code: r[0], name: str(r[1]) ?? r[0], ind: str(r[2]) ?? '', ix: fin(r[3]) ? r[3] : null})),
    say, miss: str(B?.near?.rule?.say), min: fin(B?.near?.rule?.min) ? B.near.rule.min : null, rec: recOf(B?.near?.rec)};
  return {mode: 'none', rows: [], say, miss: null, min: null, rec: recOf(B?.honest)};
}

/** 돈이 몰린 까닭(flow-why) — 업종 이름 → 한 줄 · 켜진 까닭(외국인 · 기관 · 좋은 소식 …) */
export function whyOf(W, name) {
  const d = (Array.isArray(W?.inds) ? W.inds : []).find(i => i?.n === name);
  if (!d) return null;
  return {line: Array.isArray(d.why?.ko) ? d.why.ko.filter(s => typeof s === 'string').join(' ') : null,
    items: (Array.isArray(d.items) ? d.items : []).filter(it => it?.s === 'on' && typeof it?.ko?.t === 'string').map(it => ({k: it.k, t: it.ko.t, sub: str(it.ko.sub) ?? ''}))};
}

/** 돈이 몰린 회사 — 한 달 동안 시장보다 더 오른 업종 n 곳(theme.json x 큰 차례 · 첫 화면 「돈이 몰린 종목」과 같은 셈 · home-new.js flowRows)의 대장 회사 */
export function moneyList(TH, W, n = 3) {
  // 대장 회사를 모르는 업종은 먼저 빼고 셋을 채움(첫 화면 flowRows 는 셋을 고른 뒤 뺌 — 대장이 다 있는 날은 같은 셋)
  return (Array.isArray(TH?.inds) ? TH.inds : []).filter(i => fin(i?.x) && typeof i?.n === 'string' && i.x > 0)
    .map(i => ({code: CODE.test(i.lead?.[0] ?? '') ? i.lead[0] : null, name: str(i.lead?.[1]), ind: i.n, x: i.x}))
    .filter(r => r.code && r.name).sort((a, b) => b.x - a.x).slice(0, n).map(r => ({...r, why: whyOf(W, r.ind)}));
}

/** 이 회사가 왜 여기 있나 — 고른 회사 · 가까운 회사 · 돈이 몰린 회사(둘 다면 둘 다) · 없으면 빈 목록 */
export function reasonsFor(code, bl, money) {
  const out = [], p = bl.rows.find(r => r.code === code);
  if (p && bl.mode === 'pick') out.push({kind: 'pick', ok: bl.say, no: [], ind: p.ind, rec: bl.rec});
  if (p && bl.mode === 'near') out.push({kind: 'near', ok: bl.say.filter(s => s !== bl.miss), no: bl.miss ? [bl.miss] : [], ind: p.ind, ix: p.ix, min: bl.min, rec: bl.rec});
  const m = money.find(r => r.code === code);
  if (m) out.push({kind: 'money', ind: m.ind, x: m.x, why: m.why});
  return out;
}

/** 지수 한 달 줄 — 회사 줄(co line · 기준일 = 100)과 같은 날들 · 코스닥 회사는 코스닥 */
export function idxLine(H, market, base, asOf) {
  const k = market === 'KOSDAQ' ? 'KOSDAQ' : 'KOSPI', rows = H?.idx?.[k]?.rows;
  if (!Array.isArray(rows) || !str(base) || !str(asOf)) return null;
  const sel = rows.filter(r => Array.isArray(r) && typeof r[0] === 'string' && r[0] >= base && r[0] <= asOf && fin(r[1]) && r[1] > 0);
  if (sel.length < 2) return null;
  const b = sel[0][1];
  return {name: k === 'KOSDAQ' ? '코스닥' : '코스피', line: sel.map(r => r[1] / b * 100), from: sel[0][0], to: sel[sel.length - 1][0]};
}
/** 회사 한 달 줄 — co.line(기준일 = 10000) → 100 */
export function coLine(co) {
  const l = Array.isArray(co?.line) ? co.line.filter(fin) : [];
  return l.length >= 2 ? l.map(v => v / 100) : null;
}

/** 업종 회사 — mkt.json 에서 그 업종 모두 · 한 달 동안 많이 오른 차례(지금 사이트 업종 쪽 「많이 오른 순」과 같음) · 값을 모르면 뒤에 이름 차례 */
export function indRows(M, name) {
  const cs = M?.companies && typeof M.companies === 'object' ? M.companies : {};
  return Object.entries(cs).filter(([code, v]) => CODE.test(code) && v?.i === name && str(v?.n))
    .map(([code, v]) => ({code, name: v.n, c: fin(v.c) ? v.c : null}))
    .sort((a, b) => (b.c ?? -Infinity) - (a.c ?? -Infinity) || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
}

/* ── 토씨 — 받침에 맞는 은 · 는 · 이 · 가(새 엔진 su-six.js 가 씀) ── */
const batchim = w => { const t = String(w ?? ''), c = t.charCodeAt(t.length - 1) - 0xac00; return c >= 0 && c <= 11171 && c % 28 !== 0; };
const PAIRS = Object.freeze({은: ['은', '는'], 이: ['이', '가'], 을: ['을', '를'], 과: ['과', '와'], 이에요: ['이에요', '예요']});
/** 받침에 맞는 토씨 — jo('삼성생명', '은') → 「삼성생명은」 · jo('제이에스링크', '은') → 「제이에스링크는」 */
export function jo(w, p) { const t = String(w ?? ''), pr = PAIRS[p]; return pr ? t + (batchim(t) ? pr[0] : pr[1]) : t + p; }
export const MARKET_KO = Object.freeze({KOSPI: '코스피', KOSDAQ: '코스닥'});
/* 옛 여섯 칸 셈(w5hCo · w5hInd · w5hRec · say5)은 주문 1616 새 엔진(su-six.js — 값마다 여섯 칸 · 빈 칸 「확인 필요」)으로 바뀜 — 엔진은 한 곳 */

/** 첫 화면이 된 뒤(사장님 2026-11-03 18:33(+04) 「응」 — 물음 「이 새 수르를 첫 화면으로 바꿀까요?」) — 지금 수르(/next/) 고리로 온 사람은 그쪽으로 그대로 이어 줌
    수르 두 길 = '' · '#' · '#/' · '#/c/…' · '#/i/…' · '#/b' · '#/k' · '#/r' · '#/p' · '#/q'(+ '/<번호>' · 주문 1238 · 1506 새 판 길) · 그 밖의 #/…(#/w/ · #/t/ · #/s/ 보낸 것 · #/why …)는 지금 수르 쪽
    물음표 표 중 lang(말) · sw(말 바꿈) · kakao(카톡 들어오기 결과) · dev 가 있으면 지금 수르 쪽 — 그 밖의 표(?v= · 광고 표 …)는 그대로 둠 · 이어 줄 곳 또는 null */
export const KEEP_Q = Object.freeze(['lang', 'sw', 'kakao', 'dev']);
export function forwardTo(search, hash) {
  const q = String(search ?? ''), hh = String(hash ?? '');
  const su = /^(#\/?)?$/.test(hh) || /^#\/(c|i)\/./.test(hh) || /^#\/[bkrpq](\/[0-9A-Z]{6})?$/.test(hh) || /^#\/r\/[mwdynkicst]$/.test(hh) || hh === '#/j' || hh === '#/n' || hh === '#/s' || /^#\/m(\/[\w-]+)?$/.test(hh) || hh === '#/f' || /^#\/g(\/[a-z]+)?$/.test(hh) || /^#\/k\/g(0[1-9]|[12]\d|3[0-6])$/.test(hh); // 주문 1115-2328 — 꾀 한 가지 쪽(#/k/g01 ~ g36)도 손자병법 길 // 주문 2044 21곳 길 — #/m 땅 지도 · #/m/<땅> · #/f 친구에게 // 새 판 길(주문 1238 · 1506 · 1519 · 주문 1616 기록 서랍 #/r/m 달마다 · #/r/w 못 된 까닭 · #/r/d 날마다 · #/r/y 해마다 · #/r/n 가까운 회사 · 회사 번호를 붙여도 됨 · 주문 2235 #/r/i 한국 투자자 특징 열하나)
  // 주문 1120-0001(참모 서른여섯 m02 · m08 — 없는 번호 주소(#/q/1 · #/k/99 · 아무 글자)를 열면 옛 수르 화면이 떠 「꽃이 될 종목」 · 「%」가 보였음)
  // → 옛 수르 쪽 이름(OLDR · 보낸 것 #/w · #/t · #/s · #/why · 선물 · 고객센터 …)과 옛 회사 · 사람 길(#/c/ · #/p/<글>)만 넘기고, 그 밖의 모르는 주소는 손자병법 첫 쪽(su.js 가 주소도 #/ 로)
  const mine = !OLDR.test(hh) && !/^#\/(c|p)(\/|$)/.test(hh) || /^#\/[qkjr]\/./.test(hh);
  let keep = false;
  try { const sp = new URLSearchParams(q); keep = KEEP_Q.some(k => sp.has(k)); } catch { keep = false; }
  return (su || mine) && !keep ? null : '/next/' + q + hh;
}
/** 옛 수르(/next/) 쪽 이름 — 이 이름으로 온 고리만 그쪽으로(주문 1120-0001) */
export const OLDR = /^#\/(t|why|w|ch|x|sage|s|gdr|find|shorts|gift|up|today|sub|me|jinhwa|help|roman|time|info|game|cond|surge|cal|admin|talk|dori|share|hello|invite|letter)(\/.*)?$/;
