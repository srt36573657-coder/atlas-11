/**
 * ATLAS 11 · 판 화면 묶음(public/data/atlas11/view/) — 예측 없음 · 곳 수는 묶음마다 다름(지금 180곳)
 *   2026-10-04 18:24 「알아서 해」(180곳 · 우량주 그리고 시대 트렌드): 회사마다 우량·트렌드 구분(kind)과 트렌드 갈래(theme · 고른 까닭)를 붙인다
 *   2026-10-04 20:52 사장님 「대표 52개념도 삭제해 총 180개에서 섹타를 구분해」 · 21:04 「업종 36개에서 180개 회사를 찾아서 요즘 불장인 11개를 찾아내고 다음 불장이 예상되는 22개 회사도 찾아내 180개 회사내에서」
 *     → 화면 묶음은 업종(네이버 증권 업종) · 요즘 불장 업종 11개 · 다음 불장 후보 22곳(lib/atlas11/industries.mjs · 지난 20거래일 종가로 센 차례)
 *   2026-10-04 15:37 사장님 「이제 예측을 하지 않는다 예측에 관련된 모든 기능과 화면을 삭제하고. 표현하지 마라」
 *   어디서 오나(지어낸 값 없음)
 *     · 지난 주가 = public/data/input.json 의 확정 종가(한국거래소 정규장 15:30 종가)
 *     · 수급·기사·공시 = 날마다 16:00 실행 때 모으는 관측 묶음(reports/atlas11/context)
 *     · 다가오는 일정 = 확인된 일정표(public/data/atlas11/schedule-events.json · 일정마다 공식 출처 주소)
 *   묶음 어디에도 앞날 값(전망·확률·방향·목표일)이 없어야 한다 — validateBoard 가 열쇠 이름 · 낱말 · 앞날 종가를 막는다.
 *   남의 글(기사 제목 · 공시 제목 · 일정 이름)에 앞날을 말하는 낱말(아래 PREDICTION_WORDS)이 들어 있으면 싣지 않고 몇 건 뺐는지만 적는다.
 */
import {createHash} from 'node:crypto';
import {buildAgenda} from './agenda.mjs';
import {decodeEntities} from './context.mjs';
import {trendGroupOf} from './universe.mjs';
import {memberStillOf} from './universe-refill.mjs';
import {industryOf, industryBoard, change20Of} from './industries.mjs';
import {similarBoard, movesOf} from './similar.mjs';
import {lead6Of, indexPosition, LEAD6} from './lead6.mjs';
import {startOf, checkStart} from './start.mjs';

export const BOARD_SCHEMA = 'atlas11-board-1';
/** 화면에 내지 않는 낱말 — 「송전망」「배전망」「조망」「전망대」는 앞날 말이 아니므로 뺀다 */
export const PREDICTION_WORDS = /(?<![송배조])전망(?!대)|예측|예상|확률|오를 쪽|내릴 쪽|목표\s?주?가|추천|투자의견|상승\s?여력|하락\s?여력|오를까|내릴까|기대감|컨센서스/;
/** 묶음에 있으면 안 되는 열쇠 이름(지난 예측 묶음이 쓰던 이름) */
export const FORBIDDEN_KEYS = Object.freeze(['p05', 'p10', 'p25', 'p50', 'p75', 'p90', 'p95', 'probabilities', 'forecast', 'forecastId', 'futureDates', 'direction', 'selected', 'closeCall', 'statisticalTie', 'scenario', 'day1', 'day5', 'day20', 'tomorrow', 'horizon', 'issuedAt', 'spark']);
export const hidesPrediction = text => PREDICTION_WORDS.test(String(text ?? ''));

const sha = x => createHash('sha256').update(x).digest('hex');
const finite = x => typeof x === 'number' && Number.isFinite(x);
const round = (x, d = 6) => finite(x) ? Number(x.toFixed(d)) : null;
const koreaDay = at => new Date(Date.parse(at) + 9 * 3600000).toISOString().slice(0, 10);
const ISO = /^\d{4}-\d{2}-\d{2}$/;

/** 지금 보는 묶음이 어떤 것인가 */
export function universeSetOf(input) {
  const u = input?.universe;
  if (!u) return {id: 'u1-sector52', label: '업종 대표 52종목', selectedOn: '2026-09-17', how: ['업종마다 대표 1종목씩 52업종']};
  return {id: u.id, label: u.label ?? u.id, rules: u.rules ?? null, selectedOn: Number.isFinite(Date.parse(u.selectedAt)) ? koreaDay(u.selectedAt) : null, how: Array.isArray(u.how) ? u.how : [], previous: u.previous ?? null,
    // 빈자리 채우기(n365-v2 · 주문 1202-0214) — 거래가 멈춰 뺀 회사와 같은 업종 다음 차례로 들어온 회사(회사 쪽 알림이 씀)
    ...refillOfUniverse(u)};
}
/** 빈자리 채우기 줄(n365-v2 · 주문 1202-0214) — refill(뺀 회사 → 들어온 회사) · held(대신할 회사가 없어 그대로 둔 회사) · 둘 다 없으면 빈 것(옛 꼴 그대로) */
export function refillOfUniverse(u) {
  const R = Array.isArray(u?.refill) ? u.refill.map(r => ({industry: r.industry ?? null, out: {code: r.out?.code ?? null, name: r.out?.name ?? null, since: r.out?.since ?? null}, in: {code: r.in?.code ?? null, name: r.in?.name ?? null}})) : [];
  const H = Array.isArray(u?.held) ? u.held.map(x => ({industry: x.industry ?? null, code: x.code ?? null, name: x.name ?? null, since: x.since ?? null})) : [];
  return {...(R.length ? {refill: R} : {}), ...(H.length ? {held: H} : {})};
}

/**
 * 바뀔 묶음 미리 보기(첫 화면 맨 위 · 바꾸기 전까지만) — 2026-10-04 07:40 사장님 「aaa7377에 올려」
 *   from = 바꾸는 날(config/atlas11/universe.json next.switchOn) 이후 거래일 가운데 그날 매일 실행(16:00 · 다시 시도는 17시 무렵까지)이 아직 안 끝난 첫날
 *          그날 실행에서 새 묶음 종가가 모두 확인되면 바뀐다 · 못 바꾸면 다음 거래일 실행에서 다시
 *   이미 바꿨으면(input.universe.id === next.id) null — 그때부터는 universeSet 이 새 묶음을 가리킨다.
 */
export function universeNextOf({config, nextInput, input, sessions = [], now = new Date().toISOString()}) {
  const n = config?.next;
  if (!n?.id || !n.switchOn || !nextInput?.assets?.length || !input?.assets?.length) return null;
  if ((input.universe?.id ?? 'u1-sector52') === n.id || nextInput.universe?.id !== n.id) return null;
  const t = Date.parse(now), day = koreaDay(now);
  const from = sessions.find(s => s >= n.switchOn && (s > day || (s === day && t < Date.parse(s + 'T18:00:00+09:00')))) ?? null;
  const have = new Set(input.assets.map(a => a.code)), next = new Set(nextInput.assets.map(a => a.code)), u = nextInput.universe;
  const companies = nextInput.assets.map(a => ({code: a.code, name: a.name, sector: a.sector ?? null, isNew: !have.has(a.code), kind: a.quality?.kind ?? null, group: industryOf(a.industry ?? a.sector).label}));
  return {id: n.id, label: u.label ?? n.label ?? n.id, rules: u.rules ?? n.rules ?? null, switchOn: n.switchOn, from,
    selectedOn: Number.isFinite(Date.parse(u.selectedAt)) ? koreaDay(u.selectedAt) : null,
    how: Array.isArray(u.how) ? u.how : [], now: universeSetOf(input).label, companies,
    kept: companies.filter(c => !c.isNew).length, added: companies.filter(c => c.isNew).length, kinds: companies.some(c => c.kind) ? {quality: companies.filter(c => c.kind === 'quality').length, trend: companies.filter(c => c.kind === 'trend').length, profit: companies.filter(c => c.kind === 'profit').length, size: companies.filter(c => c.kind === 'size').length} : null,
    dropped: input.assets.filter(a => !next.has(a.code)).map(a => ({code: a.code, name: a.name})), proposal: n.proposal ?? null, inputSHA256: n.inputSHA256 ?? null, ...refillOfUniverse(u)};
}

/** 회사 한 곳의 확정 종가 줄(날짜 차례 · limitDay 뒤 날짜는 없음) — 판 · 「지난 6개월 앞서 달린 곳」(lead6.mjs)이 같은 줄을 쓴다 */
export const finalRows = (a, limitDay) => (a.prices ?? []).filter(p => ISO.test(p.date ?? '') && p.date <= limitDay && finite(p.close) && p.close > 0 && p.finalClose !== false).sort((x, y) => x.date.localeCompare(y.date));
/** 판 날짜 = 회사들 마지막 확정 종가 날 가운데 가장 늦은 날(buildBoard 의 asOf 와 같음) — 지수 종가를 이어 붙일 때 이 날까지만 */
export const boardAsOf = (input, now = new Date().toISOString()) => (input?.assets ?? []).map(a => finalRows(a, koreaDay(now)).at(-1)?.date).filter(Boolean).sort().at(-1) ?? null;

/** 회사 한 곳의 지난 주가 — 확정 종가만(limitDay 뒤 날짜는 없음) */
export function companyOf(a, {limitDay, sessions = null}) {
  const rows = finalRows(a, limitDay);
  const last = rows.at(-1) ?? null, prev = rows.at(-2) ?? null, back = n => rows.length > n ? rows[rows.length - 1 - n].close : null;
  const win = rows.slice(-252).map(r => r.close), hi = win.length ? Math.max(...win) : null, lo = win.length ? Math.min(...win) : null;
  const road = rows.slice(-21);
  const theme = trendGroupOf(a.sector), kind = ['quality', 'trend', 'profit', 'size'].includes(a.quality?.kind) ? a.quality.kind : null;
  // ksic: 한국거래소 KIND 업종(한국표준산업분류) — 2026-10-05 05:07 「업종도 늘리고 더 세분화」(365곳 묶음부터 · 없으면 null)
  // nameEn: 미국 판 회사의 영문 이름(있을 때만 · 「찾기」가 영문으로도 찾게 — 2026-10-05 20:24) · 한국 판 묶음은 그대로
  return {code: a.code, name: a.name, ...(a.nameEn ? {nameEn: a.nameEn} : {}), sector: a.sector ?? null, ksic: a.ksic ?? null, group: industryOf(a.industry ?? a.sector), theme: theme ? {id: theme.id, label: theme.label} : null, kind, date: last?.date ?? null, close: last?.close ?? null, prevDate: prev?.date ?? null, prevClose: prev?.close ?? null,
    change1: last && prev ? round(last.close / prev.close - 1) : null,
    // 바로 앞 거래일 종가가 빠져 있으면(받지 못한 날) 견준 날이 「전날」이 아니다 — 화면이 견준 날을 적는다
    prevGap: Boolean(last && prev && Array.isArray(sessions) && sessions.includes(last.date) && sessions[sessions.indexOf(last.date) - 1] !== prev.date),
    // 출목표(바카라 표) — 지난 21거래일 종가(20거래일의 오르내림)
    c: road.map(r => round(r.close, 2)), cFrom: road[0]?.date ?? null, change20: change20Of(road.map(r => r.close)),
    info: {high52: hi, low52: lo, pos52: hi != null && hi > lo ? round((last.close - lo) / (hi - lo), 4) : null, days52: win.length,
      ret21: back(21) ? round(last.close / back(21) - 1) : null, ret252: back(252) ? round(last.close / back(252) - 1) : null},
    rows60: rows.slice(-60).map(r => ({date: r.date, close: r.close})),
    closeSource: last ? {basis: last.closeBasis ?? last.priceBasis ?? null, url: /^https:\/\//.test(last.sourceUrl ?? '') ? last.sourceUrl : null, observedAt: last.observedAt ?? null} : null};
}

/** 관측 묶음 → 회사 한 곳의 수급·기사·공시 (기사·공시 제목에 앞날 말이 있으면 빼고 수만 적는다) */
export function contextOf(snap, code) {
  if (!snap) return null;
  const fl = (snap.flows ?? []).find(x => x.code === code), nw = (snap.news ?? []).find(x => x.code === code), ds = (snap.disclosures ?? []).find(x => x.code === code);
  const news = (nw?.items ?? []).filter(i => !i.duplicateOf && typeof i.publishedAt === 'string').map(i => ({publishedAt: i.publishedAt, office: i.office ?? null, title: decodeEntities(i.title ?? ''), url: /^https:\/\/\S+$/.test(i.url ?? '') ? i.url : null}));
  const disc = (ds?.items ?? []).filter(i => typeof i.publishedAt === 'string').map(i => ({publishedAt: i.publishedAt, title: decodeEntities(i.title ?? ''), corporateAction: i.corporateAction === true, actionWord: i.actionWord ?? null}));
  const keep = x => !hidesPrediction(x.title);
  return {day: snap.day ?? null, fetchedAt: snap.fetchedAt ?? null,
    flows: fl ? fl.rows.slice(-5).map(r => ({date: r.date, foreignNet: r.foreignNet ?? null, institutionNet: r.institutionNet ?? null, individualNet: r.individualNet ?? null, foreignHoldRatioPct: r.foreignHoldRatioPct ?? null, status: r.status ?? null})) : [], flowsSourceUrl: fl?.sourceUrl ?? null,
    news: news.filter(keep).sort((x, y) => y.publishedAt.localeCompare(x.publishedAt)).slice(0, 6), newsHidden: news.filter(x => !keep(x)).length, newsRepublished: nw?.republished ?? 0,
    disclosures: disc.filter(keep).sort((x, y) => y.publishedAt.localeCompare(x.publishedAt)).slice(0, 4), disclosuresHidden: disc.filter(x => !keep(x)).length,
    missing: [!fl && '수급', !nw && '기사', !ds && '공시'].filter(Boolean)};
}

/**
 * 회사 한 곳의 짧은 요약 — 출목표 한 판 칸 · 업종 카드에 선 그래프와 함께 싣는다(2026-10-04 22:51 사장님 「출목표만 있으면 않돼 그래프로 있어야 해 그리고 그 회사들 뉴스와 수급도」)
 *   stocks/<code>.json 의 context 와 같은 값에서만 만든다 — 수급은 최근 5거래일 합(주 · 값이 빈 날은 빼고 날 수를 적음 · 0 으로 채우지 않음) · 기사는 가장 최근 1건(앞날 말이 든 제목은 이미 빠짐)
 */
const plain = x => String(x ?? '').replace(/\s+/g, '').toLowerCase();
/** 기사 제목에 회사 이름이 들어 있나(띄어쓰기·영문 대소문자 무시) — 네이버 종목 기사 목록에는 그 회사와 상관없는 시장 기사도 섞여 온다 */
export const namesCompany = (title, name) => Boolean(plain(name)) && plain(title).includes(plain(name));
export function briefOf(ctx, name = null) {
  if (!ctx) return null;
  const rows = (ctx.flows ?? []).filter(r => ISO.test(r.date ?? '') && finite(r.foreignNet) && finite(r.institutionNet));
  const sum = k => rows.reduce((t, r) => t + r[k], 0), list = ctx.news ?? [], n = list.find(x => namesCompany(x.title, name)) ?? null;
  // 외국인 보유 비율(%) — 같은 5거래일의 처음 · 마지막(둘 다 있을 때만 · 「불장 닮은 7곳」 공통점 「외국인 보유 늘어남」)
  const hold = rows.filter(r => finite(r.foreignHoldRatioPct));
  return {day: ctx.day ?? null,
    flows: rows.length ? {from: rows[0].date, to: rows.at(-1).date, days: rows.length, foreign: sum('foreignNet'), institution: sum('institutionNet'),
      individual: rows.every(r => finite(r.individualNet)) ? sum('individualNet') : null, provisional: rows.filter(r => r.status && r.status !== 'reported').map(r => r.date),
      ...(hold.length >= 2 ? {holdPct: {from: hold[0].date, to: hold.at(-1).date, first: hold[0].foreignHoldRatioPct, last: hold.at(-1).foreignHoldRatioPct}} : {})} : null,
    // 가장 최근 기사 가운데 회사 이름이 든 것 1건 · 없으면 비워 두고 몇 건이 있었는지만(상관없는 기사를 그 회사 기사처럼 보이지 않게)
    news: n ? {publishedAt: n.publishedAt, office: n.office ?? null, title: n.title} : null, newsCount: list.length, newsNamed: list.filter(x => namesCompany(x.title, name)).length,
    missing: [...(ctx.missing ?? [])]};
}

/** 시장 띠(코스피·코스닥) — 관측 묶음의 지수 원문 행 · 값이 비거나 숫자가 아니면 싣지 않는다 */
export function marketOf(snap, file = null) {
  if (!snap?.index?.length) return null;
  const items = snap.index.filter(i => i.rows?.length).map(i => { const r = i.rows.find(x => x.date === snap.day) ?? i.rows.at(-1);
    return {symbol: i.symbol, name: i.symbol === 'KOSPI' ? '코스피' : i.symbol === 'KOSDAQ' ? '코스닥' : i.symbol, date: r.date, close: r.close, changePct: r.changePct, sourceName: '네이버 증권 지수', sourceUrl: i.sourceUrl ?? null}; })
    .filter(x => finite(x.close) && finite(x.changePct) && ISO.test(x.date ?? ''));
  return items.length ? {day: snap.day, fetchedAt: snap.fetchedAt, record: file, items, closeTimeKST: '15:30'} : null;
}

/**
 * input: 지금 묶음(public/data/input.json) · snap: 관측 묶음(없어도 됨) · events: 확인된 일정 · universeNext: 바뀔 묶음(없어도 됨)
 * 반환: Map(이름 → 값) — manifest.json · board.json · agenda.json · stocks/<code>.json
 */
/** 365곳에서 거래가 오래 멈춘 회사(n365-v2 · 주문 1202-0214 · 사장님 2026-12-02 02:14) — 끝에서 같은 값 20걸음 넘게(값이 안 온 장날 포함 · sessions = 이어 붙인 거래일 달력)
 *   held = 대신할 회사가 없어 그대로 둔 곳(지금 묶음) · next = 바뀔 묶음에서 빠질 곳(out) · 그대로 둘 곳(held) · 감시 방이 held · next 가 없는 곳만 사장님께 「바꿀까요?」
 *   kept = 사장님이 「그대로」라고 하신 곳(config/atlas11/universe.json keep · 주문 1202-0701 — 다시 여쭙지 않음) */
export function stillList({input, sessions = null, asOf = null, universeNext = null, keep = null}) {
  if (!asOf) return [];
  const S = Array.isArray(sessions) && sessions.length ? sessions : input?.calendar?.sessions ?? [];
  const heldNow = new Set((Array.isArray(input?.universe?.held) ? input.universe.held : []).map(h => h?.code)), out = new Set((universeNext?.dropped ?? []).map(d => d?.code)), stay = new Set((universeNext?.held ?? []).map(h => h?.code));
  const kept = new Set((Array.isArray(keep) ? keep : []).map(k => typeof k === 'string' ? k : k?.code).filter(Boolean));
  return (input?.assets ?? []).map(a => ({a, s: memberStillOf(a, S, asOf)})).filter(x => x.s.long)
    .map(({a, s}) => ({code: a.code, name: a.name, industry: a.industry ?? null, since: s.since, last: s.last, steps: s.steps, gone: s.gone, held: heldNow.has(a.code), kept: kept.has(a.code), next: out.has(a.code) ? 'out' : stay.has(a.code) ? 'held' : null}));
}

/** 사장님께 여쭐 일(주문 1202-0701 · 사장님 2026-12-02 07:01 「스마트한 시스템으로 해봐」 — 물음 「새로 오래 멈춘 회사가 생기면 감시 방 카톡 보고에서 먼저 여쭙게 할까요?」의 답)
 *   거래가 오래 멈춘 회사 가운데 아직 아무도 정하지 않은 곳만 한 줄씩 — 그대로 둔 곳(held) · 사장님이 그대로 두라 하신 곳(kept) · 바뀔 묶음에 이미 든 곳(next)은 묻지 않음
 *   날마다 받기가 새 판을 만들 때마다 다시 셈 → 다시 거래하면 still 에서 빠져 저절로 사라짐 · 감시 방(「일하는 방 감시 · 카톡 보고」)이 line 을 그대로 「🙋 사장님 확인 기다림」에 옮김
 *   「응」 = 같은 업종 다음 차례로 바꾸기 · 「그대로」 = keep 에 적기(docs/design/still-ask-2026-12-02/go.md) */
export function stillAsks(still, asOf = null) {
  const year = String(asOf ?? '').slice(0, 4);
  const topic = w => { const c = String(w).at(-1)?.charCodeAt(0) ?? 0; return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? '은' : '는'); };
  return (Array.isArray(still) ? still : []).filter(x => x?.code && !x.held && !x.kept && !x.next).map(x => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(x.since ?? ''), from = m ? `${m[1] !== year ? m[1] + '년 ' : ''}${+m[2]}월 ${+m[3]}일부터 ` : '';
    return {kind: 'still', code: x.code, name: x.name ?? x.code, industry: x.industry ?? null, since: x.since ?? null, line: `${topic(x.name ?? x.code)} ${from}거래가 멈췄어요. 같은 업종 다음 차례로 바꿀까요?`};
  });
}

export function buildBoard({input, snap = null, contextFile = null, events = [], eventsSource = null, universeNext = null, evening = [], indexHistory = null, sessions = null, keep = null, now = new Date().toISOString()}) {
  const limitDay = koreaDay(now), files = new Map();
  const all = (input?.assets ?? []).map(a => companyOf(a, {limitDay, sessions: input?.calendar?.sessions ?? null}));
  // 「지난 6개월 앞서 달린 곳」(lead6.mjs · 2026-10-06 14:55 「해」) — 회사 · 업종 120거래일 변화와 위 20% 표시 · 지도 탭 맨 아래 접힌 상자 하나만 쓴다
  const L6 = lead6Of((input?.assets ?? []).map((a, k) => ({code: a.code, groupId: all[k].group?.id ?? 'none', rows: finalRows(a, limitDay)})), {place: input?.place && input.place !== 'kr' ? 'us' : 'kr'});
  for (const c of all) { const v = L6.companies.get(c.code); c.change120 = v?.change120 ?? null; c.lead6 = Boolean(v?.lead); }
  const asOf = all.map(c => c.date).filter(Boolean).sort().at(-1) ?? null;
  const inputSHA256 = sha(JSON.stringify(input));
  const boardId = `board-${asOf}-${sha(inputSHA256 + '|' + now).slice(0, 8)}`;
  const late = all.filter(c => c.date !== asOf).map(c => ({code: c.code, name: c.name, date: c.date}));
  const set = universeSetOf(input);
  // 업종: 네이버 증권 업종 그대로 · 지난 20거래일 오름이 큰 업종부터 · 업종 안은 시가총액 큰 순(고를 때 순위 · 없으면 들어온 차례)
  //   요즘 불장 업종 11개 · 다음 불장 후보 22곳 — 지난 종가로 센 차례(lib/atlas11/industries.mjs)
  const hasKind = all.some(c => c.kind), capRank = new Map((input?.assets ?? []).map(a => [a.code, Number.isFinite(a.quality?.capRank) ? a.quality.capRank : null]));
  const ctxs = new Map(all.map(c => [c.code, contextOf(snap, c.code)]));
  const {groups, hot, next} = industryBoard(all.map(c => ({code: c.code, name: c.name, group: c.group, kind: c.kind, capRank: capRank.get(c.code), change20: c.change20, cFrom: c.cFrom, date: c.date})));
  for (const g of groups) { const v = L6.groups.get(g.id); g.change120 = v?.change120 ?? null; g.lead6 = Boolean(v?.lead); }
  const ixPos = indexHistory?.rows?.length ? indexPosition(indexHistory.rows, {upTo: asOf}) : null;
  const lead6 = {days: L6.days, top: L6.top, jump: L6.jump, from: L6.from, to: L6.to, measured: L6.measured, lead: L6.lead, cut: L6.cut,
    index: ixPos ? {symbol: indexHistory.symbol, name: indexHistory.name ?? indexHistory.symbol, ...ixPos, yearDays: LEAD6.yearDays, source: indexHistory.source ?? null} : null,
    indexMissing: ixPos ? null : (indexHistory?.rows?.length ? `지수 종가가 ${LEAD6.yearDays}거래일보다 적음` : '지수 종가 기록 없음')};
  const ranked = [...capRank.values()].some(v => v != null);
  // 아래 탭 「처음」(start.mjs · 2026-10-07 00:40 「틀리더라도 일단 찍어」 · 00:49 「이대로 사이트에 올려줘」) — 우량 · 시가총액 100위 안 · 지난 3년 가장 덜 떨어진 다섯 · 3년 종가가 모자란 판은 「언제부터」만
  const start = startOf((input?.assets ?? []).map((a, k) => ({code: a.code, name: all[k].name, group: all[k].group ?? null, kind: all[k].kind, capRank: capRank.get(a.code), roe: a.quality?.roe, debt: a.quality?.debt, debtExempt: a.quality?.debtExempt, rows: finalRows(a, limitDay)})),
    {place: input?.place && input.place !== 'kr' ? 'us' : 'kr', indexRows: indexHistory?.rows ?? null, indexName: indexHistory?.name ?? indexHistory?.symbol ?? null});
  const companies = all.map(({rows60, closeSource, ...c}) => ({...c, brief: briefOf(ctxs.get(c.code), c.name)}));
  // 「불장 닮은 7곳」(lib/atlas11/similar.mjs) · 저녁 7시 기록끼리의 들고 남(이 묶음의 기록만)
  const similar = similarBoard(companies, new Set(hot.items.map(x => x.id)));
  const moves = movesOf((evening ?? []).filter(r => r.universe === set.id));
  files.set('board.json', {schema: BOARD_SCHEMA, boardId, asOf, order: `업종은 지난 20거래일 오름이 큰 순 · 업종 안은 ${ranked ? '시가총액 큰 순(고를 때 순위)' : '들어온 차례'}`, late, groups, hot, next, similar, moves, lead6, start,
    kinds: hasKind ? {quality: all.filter(c => c.kind === 'quality').length, trend: all.filter(c => c.kind === 'trend').length, profit: all.filter(c => c.kind === 'profit').length, size: all.filter(c => c.kind === 'size').length} : null,
    companies});
  for (const c of all) {
    const {rows60, ...rest} = c;
    files.set('stocks/' + c.code + '.json', {schema: 'atlas11-board-stock-1', boardId, ...rest, closes60: rows60, context: ctxs.get(c.code)});
  }
  files.set('agenda.json', {...buildAgenda({events, input, snap, now, eventsSource, hide: hidesPrediction}), boardId});
  const still = stillList({input, sessions, asOf, universeNext, keep});
  const manifest = {schema: 'atlas11-board-manifest-1', boardId, generatedAt: now, prediction: 'off', orderFile: 'config/atlas11/no-prediction.json', asOf, companies: all.length, late, still, asks: stillAsks(still, asOf), // asks = 감시 방이 사장님께 여쭐 일(주문 1202-0701)
    universeSet: set, ...(universeNext ? {universeNext} : {}), market: marketOf(snap, contextFile), inputSHA256,
    counts: {hot: hot.items.length, next: next.items.length, similar: similar.items.length, groups: groups.length}, files: {}};
  for (const [name, value] of files) { const text = JSON.stringify(value); manifest.files[name] = {sha256: sha(text), bytes: Buffer.byteLength(text)}; }
  files.set('manifest.json', manifest);
  validateBoard(files, {input, now});
  return files;
}

/** 묶음 검사 — 입력의 곳 수 그대로 · 같은 boardId · 화면 사이 같은 종가 · 업종 칸이 회사를 한 번씩만(회사의 업종과 같은 칸) · 불장 11·후보 22가 판 숫자와 맞음 · 앞날 종가 없음 · 예측 열쇠·낱말 없음 */
export function validateBoard(files, {input, now = new Date().toISOString()} = {}) {
  const m = files.get('manifest.json'), b = files.get('board.json'), ag = files.get('agenda.json');
  if (!m || !b || !ag) throw Error('BOARD_FILES');
  if (m.prediction !== 'off') throw Error('BOARD_PREDICTION_FLAG');
  const codes = (input?.assets ?? []).map(a => a.code);
  if (b.companies.length !== codes.length || new Set(b.companies.map(c => c.code)).size !== codes.length || b.companies.some((c, i) => c.code !== codes[i])) throw Error('BOARD_COMPANIES');
  const ids = new Set([m.boardId, b.boardId, ag.boardId]), day = koreaDay(now);
  for (const c of b.companies) {
    const s = files.get('stocks/' + c.code + '.json');
    if (!s) throw Error('BOARD_STOCK_MISSING ' + c.code);
    ids.add(s.boardId);
    if (s.close !== c.close || s.date !== c.date || (s.closes60.length && (s.closes60.at(-1).close !== c.close || s.closes60.at(-1).date !== c.date))) throw Error('BOARD_STOCK_MISMATCH ' + c.code);
    if (c.date && c.date > day) throw Error('BOARD_FUTURE_CLOSE ' + c.code);
    if (s.closes60.some(r => r.date > day)) throw Error('BOARD_FUTURE_CLOSE ' + c.code);
    if (!ag.byCode?.[c.code]) throw Error('BOARD_AGENDA ' + c.code);
    // 판의 짧은 요약(수급 5거래일 합 · 최근 기사) = 회사 파일의 context 에서 다시 만든 값
    if ('brief' in c && JSON.stringify(c.brief) !== JSON.stringify(briefOf(s.context ?? null, s.name))) throw Error('BOARD_BRIEF ' + c.code);
  }
  if (ids.size !== 1) throw Error('BOARD_ID_MISMATCH');
  if (b.groups) { const inGroups = b.groups.flatMap(g => g.codes), where = new Map(b.groups.flatMap(g => g.codes.map(c => [c, g.id]))); if (inGroups.length !== b.companies.length || new Set(inGroups).size !== b.companies.length || b.groups.some(g => g.count !== g.codes.length) || b.companies.some(c => c.group && where.get(c.code) !== c.group.id)) throw Error('BOARD_GROUPS'); }
  if (b.hot) {
    const g = new Map((b.groups ?? []).map(x => [x.id, x])), hot = b.hot.items ?? [];
    if (hot.length > (b.hot.want ?? 11) || hot.some((h, i) => !g.get(h.id)?.hot || !(h.change20 > 0) || h.change20 !== g.get(h.id).change20 || (i && hot[i - 1].change20 < h.change20))) throw Error('BOARD_HOT');
  }
  if (b.next) {
    const g = new Map((b.groups ?? []).map(x => [x.id, x])), byCode = new Map(b.companies.map(c => [c.code, c]));
    if ((b.next.items ?? []).length > (b.next.want ?? 22) || (b.next.items ?? []).some(n => !byCode.has(n.code) || byCode.get(n.code).group?.id !== n.groupId || g.get(n.groupId)?.hot || n.change20 !== byCode.get(n.code).change20)) throw Error('BOARD_NEXT');
  }
  if (b.similar) {
    // 닮은 7곳: 판에 있는 회사 · 불장 업종 밖 · 업종 이름·20거래일 변화가 판과 같음 · 가진 공통점 수 = 적힌 공통점 · 한 업종 perIndustry 곳까지 · 공통점 많은 차례
    const g = new Map((b.groups ?? []).map(x => [x.id, x])), byCode = new Map(b.companies.map(c => [c.code, c])), items = b.similar.items ?? [], common = new Set(b.similar.common ?? []), per = new Map();
    for (const [i, x] of items.entries()) {
      const c = byCode.get(x.code); per.set(x.groupId, (per.get(x.groupId) ?? 0) + 1);
      if (!c || c.group?.id !== x.groupId || g.get(x.groupId)?.hot || x.change20 !== c.change20 || x.matched !== x.has.length || x.has.some(t => !common.has(t)) || x.matched < (b.similar.need ?? 1) || (i && items[i - 1].matched < x.matched)) throw Error('BOARD_SIMILAR ' + x.code);
    }
    if (items.length > (b.similar.want ?? 7) || [...per.values()].some(n => n > (b.similar.perIndustry ?? 2))) throw Error('BOARD_SIMILAR');
  }
  if (b.start) { const bad = checkStart(b.start, b.companies); if (bad.length) throw Error('BOARD_START ' + bad.slice(0, 3).join(' | ')); } // 「처음」 다섯이 기준대로인가
  if (b.lead6) {
    // 지난 6달: 위 20% 표시는 120거래일 변화가 있는 것에만 · 업종 · 회사 위 20% 수와 두 겹 수가 판 값과 맞음 · 지수 자리 날짜는 판 날짜 안 · 자리 = 종가 ÷ 가장 높은 값 − 1
    const L = b.lead6, gl = (b.groups ?? []).filter(g => g.lead6), cl = b.companies.filter(c => c.lead6), gById = new Map((b.groups ?? []).map(g => [g.id, g]));
    if (gl.some(g => !finite(g.change120)) || cl.some(c => !finite(c.change120)) || gl.length !== L.lead.groups || cl.length !== L.lead.companies || cl.filter(c => gById.get(c.group?.id)?.lead6).length !== L.lead.both) throw Error('BOARD_LEAD6');
    if (L.index && (L.index.date > b.asOf || L.index.high < L.index.close || Math.abs(L.index.close / L.index.high - 1 - L.index.gap) > 1e-6)) throw Error('BOARD_LEAD6_INDEX');
  }
  for (const [name, value] of files) if (name !== 'manifest.json' && m.files[name]?.sha256 !== sha(JSON.stringify(value))) throw Error('BOARD_HASH ' + name);
  const keys = [], words = [];
  const walk = (v, at) => {
    if (typeof v === 'string') { if (hidesPrediction(v)) words.push(at + '=' + v.slice(0, 40)); return; }
    if (Array.isArray(v)) { v.forEach((x, i) => walk(x, at + '[' + i + ']')); return; }
    if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { if (FORBIDDEN_KEYS.includes(k)) keys.push(at + '.' + k); walk(x, at + '.' + k); }
  };
  for (const [name, value] of files) walk(value, name);
  if (keys.length) throw Error('BOARD_PREDICTION_KEYS ' + keys.slice(0, 8).join(' | '));
  if (words.length) throw Error('BOARD_PREDICTION_WORDS ' + words.slice(0, 8).join(' | '));
  return true;
}
