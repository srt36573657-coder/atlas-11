/* 회사 쪽 값과 실적 셈(주문 1120-1447) — 화면 없이 셀 수 있게 따로 둠(시험 tests/atlas11/su-find.test.mjs) · su-coval.js 가 씀 */
export const COVAL_RULE = 'coval-v1';
export const SPANS = Object.freeze([['1주', 5], ['1달', 20], ['3달', 60], ['1년', 250]]);
const NF = new Intl.NumberFormat('ko-KR');
const ok = v => typeof v === 'number' && Number.isFinite(v);
/** 억 원 → 「333.6조 원」 · 「4,360억 원」(부호는 이름 쪽에서) */
export const eok = v => { const a = Math.abs(v); return a >= 10000 ? (a / 10000).toFixed(1).replace(/\.0$/, '') + '조 원' : NF.format(Math.round(a)) + '억 원'; };
/** 장이 열린 날마다 값(맨 끝 = 지금) — 0 넘는 수만 */
export const closes = co => (Array.isArray(co?.close) ? co.close.filter(v => ok(v) && v > 0) : []);
/** 때마다 100원이 — [[이름, 비율]] · 그만큼 지난 값이 없으면 뺌 */
export function spans(cl) { const n = cl.length, now = cl[n - 1]; return SPANS.filter(([, d]) => n > d).map(([k, d]) => [k, now / cl[n - 1 - d] - 1]); }
/** 1년(또는 있는 만큼) 값 · 가장 크게 떨어진 때(그때까지 가장 높던 값에서 바닥까지) — {y, dd, pkI, loI, base, now, days} */
export function yearOf(cl) {
  const y = cl.slice(-Math.min(cl.length, 251)); if (y.length < 2) return null;
  let pk = y[0], pkAt = 0, dd = 0, pkI = 0, loI = 0;
  for (let i = 1; i < y.length; i++) { if (y[i] > pk) { pk = y[i]; pkAt = i; } const d = y[i] / pk - 1; if (d < dd) { dd = d; pkI = pkAt; loI = i; } }
  return {y, dd, pkI, loI, lo: y[loI], base: y[0], now: y[y.length - 1], days: y.length - 1};
}

/* ── 회사 쪽 여섯 칸 셈(주문 1130-1243 · 사장님 2026-11-30(서울) 12:43 「내 지인들이 소자병법을 보고 제안한 내용이다 … 이제안대로 만들어야 하는데 정말 초 전문가 답게」 · 13:23 「어 맞아」 · 14:07 이어서)
   박승혁 님 「회사」(찾기 · 주가 · 실적 · 사업 · 미래 전망 · 위험) → 한눈에 · 하는 일 · 번 돈 세 해 · 조심할 것 셋 · 지나온 길과 요즘 소식 — 「미래 전망」은 앞날 맞히기라 만들지 않음(본질 3)
   설계 docs/design/su-face-2026-11-30/prep36/C05.md · 자료 D04.md · 시험 tests/atlas11/su-coval-six.test.mjs · 그리기 su-coval.js · 검사 check_su.mjs 55
   자료: co = /atlas/data/co/<번호>.json(옛 판 · 값은 날짜 없이 줄만 — 날짜는 /atlas/data/days.json 의 k0 번째부터)
         view = /data/atlas11/view/stocks/<번호>.json(365곳만 · 날마다 새 판 · 60날 값 closes60 · 어제 값 prevClose · 뉴스 · 회사 알림)
   화면 글도 여기서 만듦(시험이 글을 바로 봄) — 「%」 0 · 한자 0 · 영어 글자 0 · 한 문장 30자 안(띄어쓰기 빼고) ── */
export const COSIX_RULE = 'cosix-v1';
/** 1년 = 값 252개(장이 열린 날 251번) — 판 자료(view info.high52 · low52)와 같은 잣대(2026-11-30 로컬 판 365곳 가운데 판이 새것인 361곳 모두 높은 값 · 낮은 값이 같음을 맞대 봄)
 *  한눈에 막대 · 조심할 것 하나 · 1년 꺾은선 · 「1년 동안 100원이」 모두 이 한 해(꺾은선 점선 = 「1년 동안」의 처음 값) */
export const YEAR_N = 252;
/** 지나온 길 셋(C05 ⑤) — 1주 · 1달은 옛 SPANS 그대로(「한 달은 장이 열린 날 스무 번」 · 꾀 칸 한 달 꺾은선과 같은 잣대) · 1년은 위 한 해의 처음 값 */
export const SPAN3 = Object.freeze([['1주', 5], ['1달', 20], ['1년', YEAR_N - 1]]);
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const dayOf = t => { const d = String(t ?? '').slice(0, 10); return DAY.test(d) ? d : null; };

/* ── 글 조각 ── */
/** 날 — 「11월 13일」 · 견줄 날(ref)과 해가 다르면 「2025년 12월 3일」(1년 사이 두 날이 해를 넘을 때 차례가 거꾸로 읽히지 않게) */
export const dayText = (d, ref = null) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(d ?? '')); if (!m) return null; const r = /^(\d{4})-/.exec(String(ref ?? '')); return (r && r[1] !== m[1] ? m[1] + '년 ' : '') + +m[2] + '월 ' + +m[3] + '일'; };
export const wonText = v => NF.format(Math.round(v)) + '원';
/** 100원이 ○원(소수 한 자리 · su-sonja.js w100 과 같은 꼴) */
export const per100 = r => (100 * (1 + r)).toFixed(1).replace(/\.0$/, '') + '원';
/** 1년 이름 — 값이 1년치(장날 250번 넘게)면 「1년」 · 모자라면 「지난 ○번 장날」(있는 만큼만 · 지어내지 않음) */
export const yearName = days => (days >= 250 ? '1년' : '지난 ' + days + '번 장날');
const mOf = v => (v > 0 ? 'up' : v < 0 ? 'dn' : 'eq');

/** 값 줄 하나 — 날짜는 하나로(C05 ⑥) · co(옛 판) 앞쪽 + view(새 판 60날) 뒤쪽
 *  view 가 co 보다 새것이면: co 가운데 view 첫날보다 앞선 날 + view 60날 전부(겹친 날은 view 값 · 이음매는 60날 앞이라 지금 · 어제 · 한 달 값은 모두 한 자료)
 *  co 날짜를 못 세면(days.json 없음 · 길이 어긋남) · view 첫날이 co 마지막 날보다 늦으면(틈) → view 60날만 · view 가 없거나 옛것이면 → co 그대로
 *  → {c: [값], d: [날짜 | null], src: 'co' | 'mix' | 'view', from: view 가 시작하는 날 | null} */
export function seriesOf(co, days, view) {
  const cl = Array.isArray(co?.close) ? co.close : [], D = Array.isArray(days?.dates) ? days.dates : null, k0 = co?.k0;
  const dated = !!D && Number.isInteger(k0) && k0 >= 0 && cl.length > 0 && k0 + cl.length === D.length; // 올리기 작업이 늘 끝을 맞춤(2,557곳 모두 · 2026-11-30 셈)
  const cp = cl.map((c, i) => ({d: dated ? D[k0 + i] : null, c})).filter(p => ok(p.c) && p.c > 0 && (!dated || DAY.test(p.d ?? '')));
  const cLast = dated ? cp.at(-1)?.d ?? null : dayOf(co?.c?.priceDate);
  const vm = new Map(); for (const r of Array.isArray(view?.closes60) ? view.closes60 : []) if (DAY.test(r?.date ?? '') && ok(r.close) && r.close > 0) vm.set(r.date, r.close);
  const vp = [...vm].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([d, c]) => ({d, c}));
  const out = (ps, src, from = null) => ({c: ps.map(p => p.c), d: ps.map(p => p.d), src, from});
  if (vp.length < 2 || (cp.length && cLast && vp.at(-1).d <= cLast) || (cp.length >= 2 && !cLast)) return out(cp, 'co'); // 새 판이 없거나 옛것(10월에 멈춘 다섯 곳 · late) · co 날을 모름(견줄 수 없음 — co 그대로)
  if (dated && cp.length && vp[0].d <= cLast) { const head = cp.filter(p => p.d < vp[0].d); return out([...head, ...vp], head.length ? 'mix' : 'view', vp[0].d); }
  return out(vp, 'view', vp[0].d);
}

/** 한눈에(C05 ①) — 지금 값 · 그날 · 어제보다(같은 줄의 앞 장날) · 1년(또는 있는 만큼) 가장 낮을 때와 높을 때(같은 값이면 앞선 날) · 지금 자리(0 = 가장 낮음 · 1 = 가장 높음)
 *  어제보다: 새 판이 바로 앞 장날 값을 빠뜨렸으면(view.prevGap · board.mjs) 견준 날을 적음(gap) → null(값 둘 미만) | {now, day, prev, prevDay, move, gap, lo, loDay, hi, hiDay, pos, days} */
export function glanceOf(S, view = null) {
  const n = S?.c?.length ?? 0; if (n < 2) return null;
  const now = S.c[n - 1], prev = S.c[n - 2], day = S.d[n - 1] ?? null, prevDay = S.d[n - 2] ?? null;
  const gap = S.src !== 'co' && view?.prevGap === true && view?.prevDate === prevDay;
  const k = Math.max(0, n - YEAR_N); let lo = k, hi = k;
  for (let i = k + 1; i < n; i++) { if (S.c[i] < S.c[lo]) lo = i; if (S.c[i] > S.c[hi]) hi = i; }
  const L = S.c[lo], H = S.c[hi];
  return {now, day, prev, prevDay, move: now - prev, gap, lo: L, loDay: S.d[lo] ?? null, hi: H, hiDay: S.d[hi] ?? null, pos: H > L ? (now - L) / (H - L) : 0.5, days: n - 1 - k};
}
/** 어제보다 한 줄 → null | {m: 'up' | 'dn' | 'eq', t} — 「어제보다 2,000원 내렸어요.」 · 새 판이 앞 장날을 빠뜨렸으면 「11월 11일보다 …」 · today(한국 날)를 주면 값 날이 오늘이 아닐 때 「그날 2,000원 내렸어요.」 */
export function moveSay(G, today = null) {
  if (!G) return null;
  const m = mOf(G.move), base = G.gap ? dayText(G.prevDay, G.day) : null;
  if (!base && today && G.day && G.day !== today) return {m, t: m === 'eq' ? '그날은 값이 그대로였어요.' : '그날 ' + wonText(Math.abs(G.move)) + (m === 'up' ? ' 올랐어요.' : ' 내렸어요.')}; // 값 날이 오늘이 아니면 「어제보다」가 아니라 「그날」(주문 1202-1248 ② — 장날 오전 · 쉬는 날에 12월 1일 값을 11월 30일과 견주며 「어제보다」라 하던 것)
  return {m, t: m === 'eq' ? (base ? base + '과 같아요.' : '어제와 같아요.') : (base ? base + '보다 ' : '어제보다 ') + wonText(Math.abs(G.move)) + (m === 'up' ? ' 올랐어요.' : ' 내렸어요.')};
}
/** 조심할 것 하나(C05 ④ ⓐ · 손실 먼저) — 1년(또는 있는 만큼) 사이 가장 크게 떨어진 때: 그때까지 가장 높던 값(날)에서 바닥(날)까지 · 셈만(앞날 아님)
 *  → null(값 둘 미만) | {r: 바닥 ÷ 꼭대기 − 1(0 = 떨어진 적 없음), pk, pkDay, pkI, lo, loDay, loI(줄 안 자리), days} */
export function dropOf(S) {
  const n = S?.c?.length ?? 0; if (n < 2) return null;
  const k = Math.max(0, n - YEAR_N); let pk = k, a = k, b = k, r = 0;
  for (let i = k + 1; i < n; i++) { if (S.c[i] > S.c[pk]) pk = i; const x = S.c[i] / S.c[pk] - 1; if (x < r) { r = x; a = pk; b = i; } }
  return {r, pk: S.c[a], pkDay: S.d[a] ?? null, pkI: a, lo: S.c[b], loDay: S.d[b] ?? null, loI: b, days: n - 1 - k};
}
/** 값이 멈춘 회사(주문 1201-2119 · 사장님 2026-12-01(서울) 21:19 「응」 — 물음 「값이 안 오는 세 회사가 화면에 어떻게 보이는지 살펴 고칠까요?」)
 *  끝에서부터 같은 값이 STILL_N 번 장날 넘게 이어지면 값이 멈춘 회사(사고팔기가 멈췄거나 값을 못 받음 · 2026-12 버킷스튜디오 2023-04-28 · 엔케이젠바이오텍코리아 2024-03-25 · 씨씨에스 2025-06-20부터 같은 값)
 *  — 「어제와 같아요」 · 「떨어진 날이 없었어요」 · 「100원이 100원」은 거짓 안심이라 그 자리에 멈춘 사실을 적음(지난 기록만 · 까닭은 짐작하지 않음)
 *  → null | {since: 그 값이 처음 나온 날 | null, n: 그 뒤 장날 수, now, first: 기록 첫날부터 같은가, got: 새 판이 마지막으로 값을 받은 날(바탕 날 · 값 줄 마지막 날 가운데 늦은 날보다 7일 넘게 앞설 때만) | null} */
export const STILL_N = 20;
export function stillOf(S, view = null, board = null) {
  const n = S?.c?.length ?? 0; if (n <= STILL_N) return null;
  const now = S.c[n - 1]; let j = n - 1; while (j > 0 && S.c[j - 1] === now) j--;
  if (n - 1 - j < STILL_N) return null;
  const g = dayOf(view?.date), b = [dayOf(board), dayOf(S.d?.[n - 1])].filter(Boolean).sort().at(-1) ?? null, old = !!g && !!b && (Date.parse(b) - Date.parse(g)) / 864e5 > 7; // 바탕 날이 없어도 값 줄이 더 늦은 날까지 있으면 셈(미리 보기 1/11 — 바탕 날을 못 받은 판)
  return {since: S.d[j] ?? null, n: n - 1 - j, now, first: j === 0, got: old ? g : null};
}
/** 값이 멈춘 회사 글 → {since: '2023년 4월 28일부터 같은 값이에요.' | null, got: '10월 2일 뒤로는 값을 받지 못했어요.' | null} · ref = 마지막 값의 날(해가 다르면 해를 붙임) */
export const STILL_HEAD = '값이 멈춰 있어요', STILL_DO = '사고팔기가 멈췄는지 회사 알림에서 먼저 봐요.', STILL_DROP = '값이 멈춰 있어 떨어진 때를 셀 수 없어요.', STILL_SPAN = '값이 멈춘 뒤로는 견줄 값이 없어요.';
export function stillSay(ST, ref = null) {
  if (!ST) return null;
  const a = dayText(ST.since, ref), b = dayText(ST.got, ref);
  return {since: a ? a + '부터 같은 값이에요.' : null, got: b ? b + ' 뒤로는 값을 받지 못했어요.' : null};
}
/** 365곳 빈자리 채우기(n365-v2 · 주문 1202-0214 · 사장님 2026-12-02 02:14 「… 토론해 그런 다음 최고에 선택을 해서 만들어내」 · 심판 결정 F′)
 *  새 판 manifest — universeNext(바꾸기 전 · from = 바꿀 장날) · universeSet(바꾼 뒤) 의 refill = [{industry, out: {code, name, since}, in: {code, name}}] · held = [{industry, code, name}](대신할 회사가 없어 그대로 둔 회사)
 *  → null | {side: 'out' | 'in' | 'held', when: 'soon' | 'done', on: 바꿀 장날 | null, other: 짝 회사 이름 | null, industry} */
export function refillOf(mf, code) {
  const c = String(code ?? ''), nm = x => typeof x === 'string' && x ? x : null;
  for (const [U, when] of [[mf?.universeNext, 'soon'], [mf?.universeSet, 'done']]) {
    if (!U || typeof U !== 'object') continue;
    const rows = Array.isArray(U.refill) ? U.refill : [], o = rows.find(r => r?.out?.code === c), i = rows.find(r => r?.in?.code === c), h = (Array.isArray(U.held) ? U.held : []).find(x => x?.code === c);
    const on = when === 'soon' ? dayOf(U.from) : null;
    if (o) return {side: 'out', when, on, other: nm(o.in?.name), industry: o.industry ?? null};
    if (i) return {side: 'in', when, on, other: nm(i.out?.name), industry: i.industry ?? null};
    if (h) return {side: 'held', when, on: null, other: null, industry: h.industry ?? null};
  }
  return null;
}
/** 빈자리 글 — {head, lines[], pair: {k, name} | null, tail[]} · 쉬운 말 · 한 문장 30자 안 · 짝 회사 이름은 따로 한 줄(남의 이름 data-proper — 토씨를 붙이지 않음)
 *  고르기를 권하는 말 없음(「좋아서 고른 게 아니라 순서대로예요」 — 토론 3번 초보·어르신 자리 · 심판: 「넣었어요」가 「사라」로 읽히지 않게) · ref = 마지막 값의 날(해가 다르면 해를 붙임) */
export function refillSay(R, ref = null) {
  if (!R) return null;
  const soon = R.when === 'soon', on = soon && R.on ? dayText(R.on, ref) : null;
  if (R.side === 'held') return {head: '365곳에 그대로 있어요', lines: ['같은 업종에 대신할 회사가 없어 그대로 둬요.', '꾀와 가짜 돈은 이 회사를 고르지 않아요.'], pair: null, tail: ['다음 점검 때 다시 봐요.']};
  if (R.side === 'out') return {head: soon ? '곧 365곳에서 빠져요' : '365곳에서 빠졌어요', lines: [soon ? (on ? '거래가 오래 멈춰서 ' + on + '에 빠져요.' : '거래가 오래 멈춰서 곧 빠져요.') : '거래가 오래 멈춰서 목록에서 빠졌어요.'],
    pair: R.other ? {k: soon ? '대신 들어올 회사' : '대신 들어온 회사', name: R.other} : null, tail: ['옛 기록은 그대로 볼 수 있어요.']};
  return {head: soon ? '곧 365곳에 들어와요' : '365곳에 들어왔어요', lines: [soon ? (on ? '같은 업종 다음 차례라서 ' + on + '에 들어와요.' : '같은 업종 다음 차례라서 곧 들어와요.') : '같은 업종 다음 차례라서 들어왔어요.'],
    pair: R.other ? {k: soon ? '거래가 멈춰 빠질 회사' : '거래가 멈춰 빠진 회사', name: R.other} : null, tail: ['좋아서 고른 게 아니라 순서대로예요.']};
}
/** 조심할 것 하나 글 → null | {none: true} | {v: '52.1원', from: '6월 18일 362,500원에서', to: '11월 6일 188,700원까지 내렸어요.'} · ref = 마지막 값의 날 */
export function dropSay(D, ref = null) {
  if (!D) return null;
  if (!(D.r < 0)) return {none: true};
  const a = dayText(D.pkDay, ref), b = dayText(D.loDay, ref);
  return {v: per100(D.r), from: (a ? a + ' ' : '') + wonText(D.pk) + '에서', to: (b ? b + ' ' : '') + wonText(D.lo) + '까지 내렸어요.'};
}
/** 지나온 길(C05 ⑤) — 1주 · 1달 · 1년 100원이 · 그만큼 지난 값이 없으면 뺌 → [{k, r, v: '100원이 ○원', m, from}] */
export function spansOf(S) {
  const n = S?.c?.length ?? 0, now = S?.c?.[n - 1];
  return n < 2 ? [] : SPAN3.filter(([, d]) => n > d).map(([k, d]) => { const r = now / S.c[n - 1 - d] - 1; return {k, r, v: '100원이 ' + per100(r), m: mOf(Math.round(r * 1000)), from: S.d[n - 1 - d] ?? null}; });
}

/** 번 돈 세 해(C05 ③) — fin(확정 결산 · 억 원) → [{t: '2023', rev, op, net, debt}] 옛 해 먼저 · 짐작한 해(「2026E」 같은 꼴)는 뺌 · 값이 하나도 없는 해는 뺌 */
export function finRows(F) {
  if (!F || !Array.isArray(F.years)) return [];
  const v = (a, i) => (Array.isArray(a) && ok(a[i]) ? a[i] : null);
  return F.years.map((y, i) => ({y: String(y ?? ''), t: String(y ?? '').slice(0, 4), rev: v(F.rev, i), op: v(F.op, i), net: v(F.net, i), debt: v(F.debt, i)}))
    .filter(r => /^\d{4}(?:\.\d{1,2})?$/.test(r.y) && (r.rev != null || r.op != null || r.net != null))
    .sort((a, b) => (a.t < b.t ? -1 : a.t > b.t ? 1 : 0)).map(({y, ...r}) => r);
}
/** 번 돈 갈래 셋 — [열쇠, 이름, 0 아래일 때 이름] */
export const FIN_K = Object.freeze([['rev', '판 돈', '판 돈'], ['op', '장사로 번 돈', '장사로 잃은 돈'], ['net', '남은 돈', '잃은 돈']]);
/** 줄어든 해 · 잃은 해 — 앞 해보다 줄어든 해(판 돈 · 장사로 번 돈 · 남은 돈 따로) · 0 아래인 해 → {rev, op, net, opLoss, netLoss}(해 이름 목록) */
export function shrinkOf(rows) {
  const o = {rev: [], op: [], net: [], opLoss: [], netLoss: []};
  (rows ?? []).forEach((r, i) => {
    for (const k of ['rev', 'op', 'net']) { const a = i ? rows[i - 1][k] : null; if (a != null && r[k] != null && r[k] < a) o[k].push(r.t); }
    if (r.op != null && r.op < 0) o.opLoss.push(r.t);
    if (r.net != null && r.net < 0) o.netLoss.push(r.t);
  });
  return o;
}
/** 막대 줄 값 — 「258.9조 원」 · 0 아래면 「잃음 1,234억 원」(파랑) */
export const finVal = v => (v < 0 ? '잃음 ' : '') + eok(v);
/** 「줄어든 해」 한 줄(③ · C05 「줄어든 해 · 없어요 / ○○년」) — 판 돈 · 장사로 번 돈 · 남은 돈 가운데 하나라도 앞 해보다 줄어든 해 · 어느 갈래인지는 바로 위 파란 막대가 보임 · 두 해가 안 되면 null */
export function shrinkSay(SH, F) {
  if (!F || F.length < 2) return null;
  const ys = F.filter(r => FIN_K.some(([k]) => SH[k].includes(r.t))).map(r => r.t + '년');
  return '줄어든 해 · ' + (ys.length ? ys.join(', ') : '없어요');
}
const yrs = a => a.map(t => t + '년').join(', ');
/** 조심할 것 셋 글(④) — 장사로 번 돈이 줄어든 해 · 장사로 잃은 해 · 한 해 동안 잃은 해 → [{t, dn}] */
export function opSays(SH, F) {
  if (!F || F.length < 2) return [{t: '번 돈 자료가 모자라요.', dn: false}];
  return [{t: SH.op.length ? yrs(SH.op) + '에 장사로 번 돈이 줄었어요.' : '장사로 번 돈이 줄어든 해는 없어요.', dn: SH.op.length > 0},
    SH.opLoss.length ? {t: yrs(SH.opLoss) + '에는 장사로 돈을 잃었어요.', dn: true} : null,
    SH.netLoss.length ? {t: yrs(SH.netLoss) + '에는 한 해 동안 돈을 잃었어요.', dn: true} : null].filter(Boolean);
}
/** 조심할 것 둘(C05 ④ ⓑ) — 자기 돈 100원마다 빚(fin.debt 부채비율 · site/next/p-co.js 와 같은 말) → [{t, v: 원(반올림)}] */
export const debtOf = rows => (rows ?? []).filter(r => r.debt != null && r.debt >= 0).map(r => ({t: r.t, v: Math.round(r.debt)}));
/** 빚 흐름 한 줄 — 해마다 늘고 준 차례 그대로(「늘었어요」 · 「줄었어요」 · 「늘었다가 줄었어요」 · 「줄었다가 늘었어요」 · 「그대로예요」) · 두 해가 안 되면 null */
export function debtSay(DB) {
  if (!DB || DB.length < 2) return null;
  const sg = DB.slice(1).map((r, i) => Math.sign(r.v - DB[i].v)).filter(x => x !== 0), up = sg.includes(1), dn = sg.includes(-1);
  const w = !sg.length ? '그대로예요.' : up && !dn ? '늘었어요.' : dn && !up ? '줄었어요.' : sg[0] > 0 ? '늘었다가 줄었어요.' : '줄었다가 늘었어요.';
  return ({2: '두 해', 3: '세 해'}[DB.length] ?? DB.length + '해') + ' 동안 ' + w;
}

/** 요즘 소식(C05 ⑤ · D04 ②) — 뉴스 · 회사 알림은 수와 날만(제목은 남이 쓴 글이라 쓰지 않을 말 · 한자 · 영어 · 앞날 짐작이 섞임 — 싣지 않음)
 *  시장이 조심하라고 낸 알림(회사 알림 제목에 아래 낱말 · D04 ③) 가운데 가장 늦은 날 · 없으면 null(있을 때만 적음)
 *  → null(새 판 자료 없음) | {news: {n, first, last}, notes: {n, first, last}, warn, day} */
export const WARN_RE = /투자주의|투자경고|투자위험|단기과열|매매거래정지|관리종목|상장폐지|상장적격성|정리매매/; // 뒤 셋 = 주문 1201-2119(값이 멈춘 회사의 「상장폐지」 · 「상장적격성 실질심사」 · 「정리매매」 알림)
/** 우선주만 두고 낸 알림(제목 끝 「(한국금융지주우)」 「(대한항공우)」) — 보통주 쪽에는 적지 않음 */
export const WARN_PREF = /\([^()]*우[A-C]?\)\s*$/;
export const warnOf = t => WARN_RE.test(String(t ?? '')) && !WARN_PREF.test(String(t ?? ''));
export function newsOf(view) {
  const c = view?.context; if (!c || typeof c !== 'object') return null;
  const ds = a => (Array.isArray(a) ? a.map(x => dayOf(x?.publishedAt)).filter(Boolean).sort() : []);
  const nd = ds(c.news), dd = ds(c.disclosures), w = ds((Array.isArray(c.disclosures) ? c.disclosures : []).filter(x => warnOf(x?.title)));
  return {news: {n: nd.length, first: nd[0] ?? null, last: nd.at(-1) ?? null}, notes: {n: dd.length, first: dd[0] ?? null, last: dd.at(-1) ?? null}, warn: w.at(-1) ?? null, day: dayOf(c.day)};
}
/** 소식 줄 하나 — {n: '6개', d: '11월 13일까지' | '없어요'} */
export const newsRow = (x, ref = null) => ({n: x.n + '개', d: x.n && x.last ? dayText(x.last, ref) + '까지' : '없어요'});
/** 시장 조심 알림 두 문장(있을 때만) */
export const warnSays = (day, ref = null) => (day ? ['주식 시장이 조심하라고 알린 적이 있어요.', '가장 늦은 날은 ' + dayText(day, ref) + '이에요.'] : []);

/** 하는 일(C05 ② · A04 ③) — 자료 c.products(회사가 쓴 말)를 쉬운 말 표로 · 표에 없는 말이 하나라도 남으면 null(→ 「○○ 분야 회사예요」 · 지어내지 않음)
 *  표 = [쉬운 말, 하는 꼴] · 하는 꼴: mk 만들어요 · sl 팔아요 · run 해요 · bd 지어요 · hd 거느려요
 *  글 속 「제조」 「판매」 「공사」가 하는 꼴을 정함 — 뒤에 붙은 꼴은 앞 조각에도 미침(「의약품, 의료기기 도소매」 = 둘 다 팔아요 · 「반도체,컴퓨터,통신기기 제조」 = 셋 다 만들어요) */
export const DO_VERB = Object.freeze({mk: '만들어요', sl: '팔아요', run: '해요', bd: '지어요', hd: '거느려요'});
export const DO_EASY = Object.freeze({
  // 삼성전자처럼 업종 분류 말로 쓴 것(A04 ③ 표 그대로)
  '통신 및 방송 장비 제조(무선) 제품': ['무선 통신 기계', 'mk'], '반도체 제조(메모리) 제품': ['반도체', 'mk'], '전자부품 제조(디스플레이) 제품': ['화면 부품', 'mk'], '영상 및 음향기기 제조(영상기기) 제품': ['영상 기계', 'mk'],
  // 전자 · 기계
  '반도체': ['반도체', 'mk'], '반도체 장비': ['반도체 기계', 'mk'], '반도체장비': ['반도체 기계', 'mk'], '반도체 제조용 기계': ['반도체 기계', 'mk'], '반도체검사장비': ['반도체 검사 기계', 'mk'], '반도체 테스트': ['반도체 검사', 'run'],
  '컴퓨터': ['컴퓨터', 'mk'], '통신기기': ['통신 기계', 'mk'], '정보통신기기': ['통신 기계', 'mk'], '전자부품': ['전자 부품', 'mk'], '전자재료': ['전자 재료', 'mk'], '휴대폰': ['휴대폰', 'mk'], '스마트폰': ['휴대폰', 'mk'],
  '텔레비전': ['텔레비전', 'mk'], '냉장고': ['냉장고', 'mk'], '세탁기': ['세탁기', 'mk'], '에어컨': ['에어컨', 'mk'],
  '의료기기': ['의료 기계', 'mk'], '로봇': ['로봇', 'mk'], '협동로봇': ['로봇', 'mk'], '엔진': ['엔진', 'mk'], '2차전지': ['충전지', 'mk'], '이차전지': ['충전지', 'mk'], '배터리': ['충전지', 'mk'],
  '양극활물질': ['충전지 재료', 'mk'], '이차전지 양극활물질': ['충전지 재료', 'mk'], '연료전지': ['연료 전지', 'mk'], '풍력발전타워': ['풍력 발전 탑', 'mk'],
  '전력선': ['전깃줄', 'mk'], '통신케이블': ['통신 줄', 'mk'], '관이음쇠': ['관 이음쇠', 'mk'], '연': ['납', 'mk'], '아연괴': ['아연', 'mk'],
  // 탈것
  '자동차': ['자동차', 'mk'], '승용차': ['승용차', 'mk'], '트럭': ['트럭', 'mk'], '버스': ['버스', 'mk'], '중대형버스': ['버스', 'mk'], '민수특수차량': ['특수차', 'mk'], '군수차량': ['군용차', 'mk'],
  '자동차부품': ['자동차 부품', 'mk'], '자동차전착도료': ['자동차 페인트', 'mk'], '차량정비사업': ['자동차 정비', 'run'], '타이어': ['타이어', 'mk'], '선박': ['배', 'mk'], '항공기': ['비행기', 'mk'],
  // 먹을 것 · 마실 것
  '식품': ['식품', 'mk'], '라면': ['라면', 'mk'], '스낵': ['과자', 'mk'], '과자': ['과자', 'mk'], '스낵 등 과자류': ['과자', 'mk'], '빵': ['빵', 'mk'], '유제품': ['우유 식품', 'mk'], '식용유': ['식용유', 'mk'], '설탕': ['설탕', 'mk'], '밀가루': ['밀가루', 'mk'],
  '장유': ['간장', 'mk'], '향신료': ['향신료', 'mk'], '커피': ['커피', 'mk'], '음료': ['음료수', 'mk'], '청량음료': ['음료수', 'mk'], '건강음료': ['건강 음료', 'mk'], '맥주': ['맥주', 'mk'], '소주': ['소주', 'mk'], '주류': ['술', 'mk'],
  '먹는샘물': ['먹는 물', 'mk'], '건강기능식품': ['건강식품', 'mk'], '사료': ['동물 먹이', 'mk'], '담배': ['담배', 'mk'], '잎담배': ['담배', 'mk'], '홍삼': ['홍삼', 'mk'],
  // 약 · 몸
  '의약품': ['약', 'mk'], '원료의약품': ['약 원료', 'mk'], '동물약품': ['동물 약', 'mk'], '화장품': ['화장품', 'mk'], '생활용품': ['생활용품', 'mk'], '화장지': ['휴지', 'mk'], '안경렌즈': ['안경알', 'mk'],
  '의류': ['옷', 'mk'], '스포츠의류': ['운동복', 'mk'], '신발': ['신발', 'mk'], '가방': ['가방', 'mk'], '가구': ['가구', 'mk'],
  // 짓는 것 · 재료
  '시멘트': ['시멘트', 'mk'], '레미콘': ['콘크리트', 'mk'], '철근': ['철근', 'mk'], '페인트': ['페인트', 'mk'], '건축용페인트': ['페인트', 'mk'], '공업용페인트': ['페인트', 'mk'], '판유리': ['유리', 'mk'], '유리': ['유리', 'mk'], '종이': ['종이', 'mk'],
  '유지': ['기름', 'mk'], '합성수지': ['플라스틱 원료', 'mk'],
  '건축공사': ['건물', 'bd'], '건축': ['건물', 'bd'], '건설': ['건물', 'bd'], '아파트': ['아파트', 'bd'], '토목공사': ['길과 다리', 'bd'], '토목': ['길과 다리', 'bd'],
  // 가게 · 일
  '백화점': ['백화점', 'run'], '할인점': ['할인점', 'run'], '편의점': ['편의점', 'run'], '홈쇼핑': ['홈쇼핑', 'run'], '면세점': ['면세점', 'run'], '카지노': ['카지노', 'run'], '호텔': ['호텔', 'run'], '관광호텔': ['호텔', 'run'],
  '골프장': ['골프장', 'run'], '스키장': ['스키장', 'run'], '체육시설 운영': ['운동 시설', 'run'], '영화상영': ['영화관', 'run'], '영화관 운영': ['영화관', 'run'], '택배': ['택배', 'run'], '은행': ['은행', 'run'], '은행업': ['은행', 'run'],
  '인터넷 서비스': ['인터넷 서비스', 'run'], '게임': ['게임', 'mk'], '모바일게임': ['휴대폰 게임', 'mk'], '온라인게임': ['컴퓨터 게임', 'mk'], '영화': ['영화', 'mk'], '드라마': ['드라마', 'mk'], '광고': ['광고', 'mk'],
  '보험': ['보험', 'sl'], '손해보험': ['보험', 'sl'], '생명보험': ['보험', 'sl'], '생명보험상품': ['보험', 'sl'], '자동차보험': ['보험', 'sl'], '화재보험': ['보험', 'sl'], '해상보험': ['보험', 'sl'], '특종보험': ['보험', 'sl'], '장기보험': ['보험', 'sl'],
  '도시가스': ['도시가스', 'sl'], '면세품': ['면세품', 'sl'], '여행알선': ['여행 상품', 'sl'],
  '지주회사': ['여러 회사', 'hd'], '지주사업': ['여러 회사', 'hd'], '금융지주회사': ['여러 금융 회사', 'hd'], '금융지주': ['여러 금융 회사', 'hd'], '자회사 관리 지주사업': ['여러 회사', 'hd'],
});
const DO_KIND = [[/제조|제작|생산|가공/, 'mk'], [/판매|도소매|도매|소매|유통|수출입|수출|수입|무역/, 'sl'], [/공사|시공/, 'bd']];
const DO_STRIP = /제조판매|제조|제작|생산|가공|판매|도소매|도매|소매|유통|수출입|수출|수입|무역|공사|시공|임대|정비|수리|설치/g;
const bat = w => { const c = String(w).charCodeAt(String(w).length - 1) - 0xac00; return c >= 0 && c <= 11171 && c % 28 !== 0; }; // 끝 글자 받침
const nsLen = t => t.replace(/\s/g, '').length;
/** 괄호 속 낱말 지우기(겹괄호까지) — 짝이 안 맞으면 null */
const noParen = p => { let t = p, u; do { u = t; t = t.replace(/\([^()]*\)/g, ' '); } while (t !== u); return /[()]/.test(t) ? null : t.replace(/\s+/g, ' ').trim(); };
/** 한 번 읽기 — [쉬운 말, 표의 꼴, 글이 정한 꼴 | null][] | null(표에 없는 말) */
function doRead(p) {
  const got = [];
  for (const raw0 of p.split(/\s*[,，/]\s*/)) {
    const raw = raw0.replace(/\s*등\s*$/, '').trim(); if (!raw) continue;
    if (DO_EASY[raw]) { got.push([...DO_EASY[raw], null]); continue; }
    const bare = raw.replace(/\([^)]*\)/g, ' ').replace(/\s*제품\s*$/, '').replace(/\s+/g, ' ').trim();
    if (DO_EASY[bare]) { got.push([...DO_EASY[bare], null]); continue; }
    for (const sub of bare.split(/\s+및\s+/)) {
      const kind = DO_KIND.find(([re]) => re.test(sub))?.[1] ?? null, core = sub.replace(DO_STRIP, ' ').replace(/\s+/g, ' ').trim();
      if (!core) { if (kind && got.length && !got.at(-1)[2]) got.at(-1)[2] = kind; continue; } // 「판매」 「도매」처럼 꼴만 쓴 조각 — 바로 앞 조각이 꼴을 안 정했으면 그 꼴(「의약품 제조,판매」는 앞에서 정함)
      const hit = DO_EASY[core] ?? DO_EASY[core.replace(/\s/g, '')];
      if (!hit) return null; // 표에 없는 말 — 지어내지 않음
      got.push([...hit, kind]);
    }
  }
  return got;
}
/** 쉬운 말 목록 → [{v: 하는 꼴, w: [쉬운 말]}](나온 차례 · 같은 말은 한 번 · 꼴은 둘까지) | null */
export function doesOf(products) {
  const p = typeof products === 'string' ? products.trim() : ''; if (!p) return null;
  let got = doRead(p); if (!got) { const q = noParen(p); got = q && q !== p ? doRead(q) : null; } // 괄호 속 쉼표(「2차전지 (소형,ESS,자동차전지)」) — 괄호를 지우고 한 번 더
  if (!got || !got.length) return null;
  for (let i = got.length - 1, next = null; i >= 0; i--) { if (got[i][2]) next = got[i][2]; else if (next) got[i][2] = next; } // 뒤에 붙은 꼴이 앞 조각에도 미침
  const groups = [];
  for (const [w, v0, kind] of got) { const v = kind && (v0 === 'mk' || v0 === 'sl') ? kind : v0; if (groups.some(g => g.w.includes(w))) continue; const g = groups.find(x => x.v === v); if (g) g.w.push(w); else groups.push({v, w: [w]}); }
  return groups.length && groups.length <= 2 ? groups : null;
}
/** 하는 일 한두 줄 — 「반도체, 무선 통신 기계를 만들어요.」(한 줄 띄어쓰기 빼고 30자 안 · 넘으면 뒤 말을 줄이고 「등」) · 표로 못 바꾸면 「○○ 분야 회사예요.」 · 분야도 없으면 null
 *  → {says: [문장], from: 'products' | 'sector'} | null */
export function doSay(products, sector) {
  const G = doesOf(products);
  if (G) {
    const says = G.map(({v, w}) => { let k = w.length, t;
      for (;;) { const list = w.slice(0, k).join(', ') + (k < w.length ? ' 등' : ''); t = list + (bat(list) ? '을 ' : '를 ') + DO_VERB[v] + '.'; if (nsLen(t) <= 30 || k === 1) break; k--; }
      return t; });
    return {says, from: 'products'};
  }
  const s = typeof sector === 'string' ? sector.trim() : '';
  return s ? {says: [s + ' 분야 회사예요.'], from: 'sector'} : null;
}
/** 분야 이름을 화면 말로 — 영어 글자 「IT」는 「정보 기술」로(한국어 화면 영어 글자 0 · 회사 자료 업종 이름 가운데 영어 글자가 든 것은 「IT서비스」 · 「IT 시스템 통합」 둘뿐 · 2026-11-30 2,557곳 셈) */
export const sectorText = s => (typeof s === 'string' && s.trim() ? s.trim().replace(/IT\s?/g, '정보 기술 ').replace(/\s+/g, ' ').trim() : null);
/** 분야로 물러설 때 덧붙이는 한 줄(지어내지 않았음을 밝힘) — 회사 자료에 하는 일이 없을 때 · 있지만 쉬운 말 표로 못 옮길 때 */
export const doNote = products => (typeof products === 'string' && products.trim() ? '하는 일을 쉬운 말로 옮기지 못해 분야만 적었어요.' : '하는 일 자료가 없어 분야만 적었어요.');
