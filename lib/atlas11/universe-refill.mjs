/**
 * ATLAS 11 · 365곳 묶음의 빈자리 채우기(n365-v2 ④) — 주문 1202-0214(사장님 2026-12-02 02:14 「음 예이전트 50개 만들어서 공부 해 이 분야 에 대해 그래서 토론해 그런 다음 최고에 선택을 해서 만들어내」)
 *   물음(주문 1202-0156 끝 보고) 「이렇게 세 자리만 바꿀까요?」 → 공부 40 · 토론 9 · 심판 1 → docs/design/halt-fill-2026-12-02/(심판 결정 F′)
 *
 * 하는 일(네트워크 없음 · 받은 원문만):
 *   ① 오래 멈춘 회사 찾기 — 묶음 회사의 값 줄 끝에서 같은 값으로 20장날 넘게(회사 쪽 「값이 멈춰 있어요」와 같은 잣대 · 값이 아예 안 온 장날도 셈)
 *   ② 같은 업종 다음 차례 — 묶음을 고른 날의 줄(예비 명단: 그 날 모음을 n365-v2 로 다시 줄 세움)에서, 지금 묶음에 없는 회사를 차례로 보고
 *      새 모음으로 들어올 잣대(n365-v2 ③)를 넘은 첫 회사 · 예비 명단이 비면 새 모음의 같은 업종 줄(1,300위 안)
 *   ③ 그래도 없으면 바꾸지 않고 그대로 둠(held — 365곳을 지킴 · 사장님께 여쭘)
 *   ④ 새 입력 — 남는 회사는 한 글자도 고치지 않고 · 빠진 자리(같은 번호)에 새 회사(받은 일봉)
 * 하지 않는 일: 묶음 바꾸기 자체(설정 next → 날마다 받기가 바꾸는 날 새 묶음 종가가 모두 확정되면 바꿈 · 옛 묶음은 보관본) · 지난 기록 고치기
 */
import {N365_V2, stillRunOf, whyLine} from './universe.mjs';

/** 묶음 회사 한 곳의 멈춤 — 값 줄(input.assets[].prices · 날마다 받는 줄은 거래량이 없으므로 값만 봄)
 *   steps = 끝에서 같은 값이 이어진 걸음(첫 날은 세지 않음 · 회사 쪽 stillOf 와 같음) · gone = 마지막 줄 뒤로 asOf 까지 값이 오지 않은 장날 */
export function memberStillOf(asset, sessions, asOf, n = N365_V2.stillMax) {
  const rows = (asset?.prices ?? []).filter(p => p && p.close > 0 && p.date <= asOf);
  const last = rows.at(-1) ?? null;
  if (!last) return {code: asset?.code ?? null, steps: 0, gone: null, since: null, last: null, long: false};
  let j = rows.length - 1; while (j > 0 && rows[j - 1].close === last.close) j--;
  const steps = rows.length - 1 - j, gone = sessions.filter(d => d > last.date && d <= asOf).length;
  return {code: asset.code, steps, gone, since: rows[j].date, last: last.date, long: steps + gone >= n};
}

/** 들어올 회사 확인(n365-v2 ③ · 새 모음 후보 c — candidatesFromBundle 꼴 · notices = 회사 알림 제목들(있을 때만 봄)) — 까닭 글(안 되면) 또는 null(됨) */
export const NOTICE_RE = /상장폐지|상장적격성|관리종목|정리매매|매매거래정지|거래정지/;
export function enterWhyNot(c, rules = N365_V2, {sessions, asOf, notices = null} = {}) {
  if (!c) return '새 모음에 없음';
  if (c.endType && c.endType !== 'stock') return '보통주 아님';
  if (!c.history?.ok) return c.history ? `가격 이력 부족(빠진 날 ${c.history.missing})` : '가격 이력 없음';
  if (!(c.capRank <= rules.poolTop)) return `시가총액 ${rules.poolTop}위 밖`;
  const rows = c._rows ?? [];
  if ((c.history.still ?? stillRunOf(rows, asOf)) >= rules.stillMax) return '거래가 오래 멈춤';
  const by = new Map(rows.map(r => [r.date, r])), upTo = sessions.filter(d => d <= asOf);
  const q = rules.enterQuiet ?? {days: 250, max: 60}, quiet = upTo.slice(-q.days).filter(d => !(by.get(d)?.volume > 0)).length;
  if (quiet > q.max) return `끝 ${q.days}장날 가운데 거래 없는 날 ${quiet}`;
  const t = rules.enterTraded ?? {days: 20, min: 18}, last = upTo.slice(-t.days), traded = last.filter(d => by.get(d)?.volume > 0).length, closes = last.map(d => by.get(d)?.close).filter(v => v > 0);
  if (last.length < t.days || traded < t.min) return `끝 ${t.days}장날 가운데 거래한 날 ${traded}`;
  if (new Set(closes).size < 2) return `끝 ${t.days}장날 값이 한 번도 안 바뀜`;
  const hit = (notices ?? []).find(x => NOTICE_RE.test(String(x)));
  if (hit) return '조심 알림 — ' + String(hit).slice(0, 40);
  return null;
}

/**
 * 빈자리 채우기 차례 — input(지금 묶음) · ref(묶음 고른 날 모음의 줄: selectSplit365(…, N365_V2) · queues) · fresh(새 모음 후보: code → c) · freshSel(새 모음 줄 · 없으면 안 씀) · notices(code → 알림 제목들 · 없어도 됨)
 * 반환 [{out: {code, name, industry, id, steps, gone, since, last}, in: c | null(그대로 둠), from: 'ref' | 'fresh' | null, tried: [{code, name, from, why}]}]
 */
export function refillPlan({input, sessions, asOf, ref, fresh, freshSel = null, rules = N365_V2, notices = null, skip = null}) {
  const taken = new Set(input.assets.map(a => a.code)), plan = [];
  for (const a of input.assets) {
    if (skip?.has?.(a.code)) continue; // 사장님이 「그대로」라고 하신 곳(설정 keep · 주문 1202-0701)은 바꾸지 않음
    const st = memberStillOf(a, sessions, asOf, rules.stillMax);
    if (!st.long) continue;
    const tried = []; let pick = null, from = null;
    for (const [src, queue] of [['ref', ref?.queues?.get(a.industry) ?? []], ['fresh', freshSel?.queues?.get(a.industry) ?? []]]) {
      for (const q of queue) {
        if (taken.has(q.code) || tried.some(t => t.code === q.code)) continue;
        const c = fresh.get(q.code) ?? null, why = enterWhyNot(c, rules, {sessions, asOf, notices: notices?.get?.(q.code) ?? null});
        tried.push({code: q.code, name: c?.name ?? q.name, from: src, why});
        // 업종 · 칸(우량 · 트렌드 · 흑자 · 큰 회사)은 줄을 세운 자료(예비 명단)의 것 · 값 · 가격 이력 · 결산 · 시가총액은 새 모음의 것
        if (!why) { pick = {...c, industry: q.industry ?? a.industry, ksic: q.ksic ?? c.ksic ?? null, groupBy: q.groupBy ?? null, kind: q.kind ?? null, trend: q.trend ?? null, fails: q.fails ?? [], debtExempt: q.debtExempt ?? false, refRank: queue.indexOf(q) + 1, refCapRank: q.capRank ?? null}; from = src; break; }
      }
      if (pick) break;
    }
    if (pick) taken.add(pick.code);
    plan.push({out: {code: a.code, name: a.name, industry: a.industry, id: a.id, ...st}, in: pick, from, tried});
  }
  return plan;
}

/**
 * 새 입력 — 남는 회사는 그대로(같은 객체) · 빠진 자리(같은 id)에 새 회사 · 채울 회사가 없는 곳은 그대로 둠(held) · 값 고침 기록은 남는 회사 것만(빠진 회사 것은 옛 입력 보관본에)
 *   새 회사 값 줄 = 받은 일봉(달력 첫날부터 · asOf 까지) · 그 뒤는 날마다 받기가 이어 붙임
 */
export function refillInput(base, plan, {histories, now, proposalId, rules = N365_V2, order = null}) {
  const first = base.calendar.sessions[0], swap = new Map(plan.filter(p => p.in).map(p => [p.out.code, p]));
  const assets = base.assets.map(a => {
    const p = swap.get(a.code); if (!p) return a;
    const c = p.in, h = histories[c.code];
    return {id: a.id, code: c.code, name: c.name, sector: c.sector, ...(c.industry ? {industry: c.industry} : {}), ...(c.ksic ? {ksic: c.ksic} : {}),
      leaderStatus: `${rules.label} · ${rules.version} · ${proposalId} 채움(${a.name} 자리 · 거래가 오래 멈춤 · 같은 업종 다음 차례) · ${whyLine(c)}`,
      priceSource: {provider: 'NAVER', url: h.url, retrievedAt: h.fetchedAt, quality: 'single_source', note: '빈자리 채울 때 받은 일봉 이력(네이버 · 수정주가) · 이후는 매일 수집기가 15:30 종가로 이어 붙임'},
      quality: {rules: rules.version, rank: a.quality?.rank ?? a.id, score: null, capRank: c.capRank, marketCapEok: c.marketCapEok, fiscalYear: c.metrics?.fiscalYear ?? null, roe: c.metrics?.roe ?? null, debt: c.debtExempt ? null : c.metrics?.debt ?? null, debtExempt: !!c.debtExempt, op: c.metrics?.op ?? null, net: c.metrics?.net ?? null, market: c.market ?? null,
        ...(c.kind ? {kind: c.kind, trend: c.trend ? {id: c.trend.id, label: c.trend.label} : null, fails: c.kind === 'quality' ? [] : (c.fails ?? []).map(x => x.replace(/\(.*\)/, ''))} : {}), refill: {out: a.code, outName: a.name, from: p.from}},
      prices: h.rows.filter(r => r.date >= first).map(r => ({date: r.date, close: r.close, open: r.open, high: r.high, low: r.low, volume: r.volume}))};
  });
  const outCodes = new Set(swap.keys());
  const refill = plan.filter(p => p.in).map(p => ({industry: p.out.industry, out: {code: p.out.code, name: p.out.name, since: p.out.since, last: p.out.last}, in: {code: p.in.code, name: p.in.name, kind: p.in.kind ?? null, capRank: p.in.capRank, from: p.from}}));
  const held = plan.filter(p => !p.in).map(p => ({industry: p.out.industry, code: p.out.code, name: p.out.name, since: p.out.since, why: '같은 업종에 대신할 회사가 없음(1,300위 안 · 들어올 잣대) — 그대로 둠 · 정기 점검 때 다시 봄'}));
  return {...base, assets, informationAsOf: now,
    universe: {...base.universe, id: proposalId, rules: rules.version, label: rules.label, says: rules.says, how: [...(base.universe?.how ?? []), '거래가 오래 멈춘 회사(끝에서 거래 없이 같은 값 20장날 넘게)는 사장님 「응」 뒤 그 자리만 같은 업종 다음 차례로 채움 · 대신할 회사가 없으면 그대로 둠(n365-v2)'],
      selectedAt: now, previous: base.universe?.id ?? null, refill, held, ...(order ? {order} : {})},
    priceRevisions: (base.priceRevisions ?? []).filter(r => !outCodes.has(r.code)),
    priceBasisReview: base.priceBasisReview ? {...base.priceBasisReview, carriedCodes: (base.priceBasisReview.carriedCodes ?? []).filter(c => !outCodes.has(c))} : base.priceBasisReview};
}
