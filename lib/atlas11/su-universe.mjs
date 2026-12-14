/**
 * 손자병법 365곳 = 꾀 일곱 새 365곳(주문 1212-1409)
 *   사장님 2026-12-12(서울) 14:09 「응 맞아 그리고 365개 7개 꾀 가 변경 됬잖아  그걸 예전거 지우고 이번 새로운 365개로 올려 알겠지」
 *   → 여쭘 「사이트의 옛 365곳을 지우고, 새 365곳으로 모두 바꿔라.」(옛 365곳 = 분야마다 큰 회사 다섯 · 새 365곳 = 꾀 일곱에 가깝게 고른 곳 ·
 *      멈춤 탭 목록을 새 365곳으로 바꾸고 꾀 일곱으로 묶음 · 꾀 서른여섯도 새 365곳 안에서만 고름 · 장날에 365곳을 다시 고르면 그날 것으로 또 바꿈 ·
 *      지난 기록은 그대로) → 14:20 「응」
 *
 *   켜는 날 = config/atlas11/su-universe.json from(서울 날) · 그날부터 손자병법(/su/)의 365곳은 꾀 일곱 장부(reports/atlas11/su21/pick7.json)에서
 *   오늘(서울 날)까지 봉한 가장 늦은 장날의 365곳(pool) — 장날 오후 2시 고르기가 봉하면 그 뒤 올리기부터 그날 365곳.
 *   ATLAS 판(public/data/atlas11/view · public/data/input.json)과 /next/ 쪽은 그대로 — 손자병법이 보는 판만 su/data/view 에 따로 만든다.
 *
 *   새 판 = lib/atlas11/board.mjs buildBoard 그대로(같은 셈 · 같은 검사 validateBoard) — 넣는 회사 = 새 365곳 ·
 *     값 = 굴린 atlas 자료(atlas/data/co/<번호>.json close · days.json) · 이름 · 분야 = atlas/data/mkt.json(n · i — 옛 판과 같은 잘게 나눈 분야) ·
 *     회사 크기 차례 = atlas/data/cond.json cap · 우량 · 큰 흐름 갈래(kind) = 옛 판에 있던 회사만 옛 판 그대로(없으면 비움)
 *   꾀 묶음 = su/data/view/p7.json(꾀 일곱 차례 · 꾀 안은 회사 크기 큰 차례 — 좋고 나쁨의 차례가 아님) — 멈춤 탭이 꾀 일곱으로 묶어 보임
 *   켜지지 않았거나 봉한 장날이 없으면 옛 판(dist/data/atlas11/view)을 그대로 옮겨 씀(앞과 같음).
 *   판 날(upTo) = 옛 판(ATLAS · 장날 16시 정규장 종가로 만듦) 날과 굴린 자료 마지막 날 가운데 이른 날 — 장 중 굴린 자료의 오늘 값(아직 장 중 값)은 넣지 않음
 *     판 날 값 = 정규장 종가(옛 판 → 지금 시장 받기 15:30 뒤 첫 파일) · 없으면 굴린 일봉 값(판 날이 오늘이면 그 회사는 그날 값을 빼 늦은 회사로 — 일봉 종가는
 *     시간외 · NXT 값이 섞여 저녁 8시까지 바뀜 · collect_krx_close.mjs 풀이) · 저녁 8시 전 오늘 정규장 종가가 98% 넘게 모이지 않았으면 앞 장날까지만
 *     — 정산 · 장부는 판 날 값을 한 번만 적으므로(??=) 장 중 값 · 바뀌는 값을 적지 않게(미리 보기 2/11 ㉓에서 찾음)
 *   앞날을 맞히지 않음 · 사고팔기를 권하지 않음
 */
import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import path from 'node:path';
import {buildBoard} from './board.mjs';

export const SU_U_CONFIG = 'config/atlas11/su-universe.json';
export const SU_U_SCHEMA = 'su-u7-1';
export const SU_VIEW_DIR = 'su/data/view'; // dist 안 · 화면 주소 /su/data/view/
const DAY = /^\d{4}-\d{2}-\d{2}$/, CODE = /^[0-9A-Z]{6}$/;
export const kstDay = (iso = new Date().toISOString()) => new Date(Date.parse(iso) + 9 * 3600e3).toISOString().slice(0, 10);
const readJ = async (f, otherwise = null) => { try { return JSON.parse(await fs.readFile(f, 'utf8')); } catch (e) { if (otherwise !== undefined) return otherwise; throw e; } };

/** 오늘(서울 날) 손자병법 365곳 — 켜졌고 오늘까지 봉한 장날이 있으면 {active: true, day, codes, kinds, by: {꾀: [번호]}} · 아니면 {active: false, why} */
export function suUniverseOf(cfg, book, today) {
  if (!cfg || cfg.rule !== 'p7-pool' || !DAY.test(cfg.from ?? '') || !DAY.test(today ?? '')) return {active: false, why: 'off'};
  if (today < cfg.from) return {active: false, why: 'before', from: cfg.from};
  const kinds = Array.isArray(book?.kinds) ? book.kinds.filter(k => typeof k === 'string') : [];
  const days = Object.keys(book?.days ?? {}).filter(d => DAY.test(d) && d <= today && Array.isArray(book.days[d]?.pool) && book.days[d].pool.length).sort();
  const day = days.at(-1);
  if (!day || !kinds.length) return {active: false, why: 'no-pool', from: cfg.from};
  const by = Object.fromEntries(kinds.map(k => [k, []])), seen = new Set();
  for (const x of book.days[day].pool) if (x && CODE.test(x.c ?? '') && by[x.k] && !seen.has(x.c)) { seen.add(x.c); by[x.k].push(x.c); }
  return {active: true, day, from: cfg.from, rule: cfg.rule, pick: book.days[day]?.rule ?? null, kinds, by, codes: [...seen].sort()};
}
export async function loadSuUniverse(rootDir, today = kstDay()) {
  const cfg = await readJ(path.join(rootDir, SU_U_CONFIG), null);
  const book = cfg?.book ? await readJ(path.join(rootDir, cfg.book), null) : null;
  return suUniverseOf(cfg, book, today);
}
/** 지금 시장 받기(su_now · su_bars)가 값을 받을 회사 — 켜졌으면 새 365곳 · 아니면 옛 판 회사(board) */
export async function suCodes(rootDir, today = kstDay()) {
  const U = await loadSuUniverse(rootDir, today);
  if (U.active) return {active: true, day: U.day, codes: U.codes};
  const board = await readJ(path.join(rootDir, 'public/data/atlas11/view/board.json'), null);
  return {active: false, day: null, codes: [...new Set((board?.companies ?? []).map(c => c?.code).filter(c => CODE.test(c ?? '')))].sort()};
}

/** 새 365곳 → buildBoard 입력(넣는 회사 차례 = 번호 차례) — co(번호) = atlas/data/co 파일 · dates = days.json dates · mkt = mkt.json companies · cap = {번호: 회사 크기} · kindOf = 옛 판 갈래 */
export function suInputOf(U, {dates, co, mkt, cap = {}, kindOf = () => null, at = null, upTo = null, official = null, strict = false}) {
  const capRank = new Map(Object.entries(cap).filter(([, v]) => Number.isFinite(v) && v > 0).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([c], i) => [c, i + 1]));
  const assets = [], missing = [], closes = {day: upTo, atlas: 0, now: 0, co: 0, late: 0}; // 판 날 값을 어디서 왔나(정규장 종가 · 굴린 일봉 · 늦은 회사)
  for (const code of U.codes) {
    const f = co(code), close = Array.isArray(f?.close) ? f.close : null, k0 = Number.isInteger(f?.k0) ? f.k0 : null;
    const prices = close && k0 != null ? close.map((v, j) => ({date: dates[k0 + j], close: v})).filter(p => DAY.test(p.date ?? '') && Number.isFinite(p.close) && p.close > 0 && !(upTo && p.date > upTo)) : [];
    if (upTo && prices.at(-1)?.date === upTo) { // 판 날 값 = 정규장 종가(있으면) · 없고 판 날이 오늘이면 그날 값을 뺌(늦은 회사)
      const o = official?.get?.(code);
      if (o) { prices[prices.length - 1] = {date: upTo, close: o.close, closeBasis: o.src === 'atlas' ? 'krx_closing_auction_1530_minute_bar' : 'su_now_after_1530'}; closes[o.src]++; }
      else if (strict) { prices.pop(); closes.late++; } else closes.co++;
    } else if (upTo && prices.length) closes.late++;
    if (!prices.length) { missing.push(code); continue; }
    const m = mkt[code] ?? {}, ind = typeof m.i === 'string' && m.i.trim() ? m.i.trim() : (typeof f?.c?.i === 'string' ? f.c.i : null);
    assets.push({id: assets.length + 1, code, name: (typeof m.n === 'string' && m.n.trim() ? m.n.trim() : f?.c?.name) ?? code, sector: ind, industry: ind, ksic: null,
      quality: {rules: 'p7-pool', kind: kindOf(code), capRank: capRank.get(code) ?? null, marketCapEok: Number.isFinite(cap[code]) ? cap[code] : null}, prices});
  }
  const input = {schema: 2, place: 'kr', calendar: {sessions: upTo ? dates.filter(d => d <= upTo) : dates}, assets,
    universe: {id: 'su-p7-' + U.day, label: '꾀 일곱 365곳', rules: 'p7-pool', selectedAt: at, how: [`꾀 일곱 장부 ${U.day} 장날 오후 2시에 고른 365곳(${U.pick === 'pick7-v2' ? '오를 가능성이 큰 곳' : '꾀 일곱에 가까운 곳'} · 1만 원 넘는 곳)`, '장날마다 다시 고르면 그날 것으로 바꿈']}}; // 둘째 판(주문 1214-1655) = 회사마다 500만 번 흉내 · 서른여섯 가지로 오를 가능성이 큰 곳
  return {input, missing, closes};
}

/** 멈춤 탭 다섯(주문 1213-0828 · 사장님 2026-12-13(서울) 08:28 「어떤 기준에 올렸는지 기록 하고 등록한 날짜를 기록하고 … 필터를 5개」 · 09:12 「응」)
 *  reg = 회사마다 처음 365곳에 들어온 장날(장부 장날 차례로 처음 pool 에 든 날) · how = 고른 기준(그 장날 · 시각 · 모든 회사 · 2시 값 받은 곳 · 1만 원 넘고 기록 1년 넘는 곳 · 365곳)
 *  eleven = 오를 듯한 곳(그 장날 꾀마다 후보 — 첫 판 = 지난 기록 흉내에서 닷새 뒤 오른 몫이 큰 11곳 · 둘째 판(주문 1214-1655) = 꾀에 가까운 차례 40곳까지 — 앞날을 맞히지 않음) · how.rule = 그 장날 고른 판 */
export function suMetaOf(U, book) {
  const set = new Set(U?.codes ?? []), reg = {}, n = v => (Number.isInteger(v) && v >= 0 ? v : null);
  const days = Object.keys(book?.days ?? {}).filter(d => DAY.test(d) && d <= (U?.day ?? '')).sort();
  for (const d of days) for (const x of Array.isArray(book.days[d]?.pool) ? book.days[d].pool : []) if (set.has(x?.c) && !reg[x.c]) reg[x.c] = d;
  const D = book?.days?.[U?.day] ?? {}, u = D.universe ?? {};
  const E = D.rule === 'pick7-v2' ? D.cands : D.eleven;
  const eleven = [...new Set(Object.values(E && typeof E === 'object' ? E : {}).flatMap(v => (Array.isArray(v) ? v : [])).map(x => x?.c).filter(c => set.has(c)))];
  return {reg, how: {day: U?.day ?? null, hm: /^\d{2}:\d{2}$/.test(D.hm ?? '') ? D.hm : null, all: n(u.all), priced: n(u.priced), in: n(u.in), n: set.size, rule: typeof D.rule === 'string' ? D.rule : null}, eleven};
}

/** 그날 정규장 종가(주문 1212-1409) — 옛 판(ATLAS board · 그날 판이면 15:30 종가 단일가 봉) → 지금 시장 받기(reports/atlas11/su-now/<날>/<시분>.json · 15:30 뒤 첫 파일 · prices.day 가 그날)
 *  → Map(번호 → {close, src: 'atlas' | 'now'}) · 굴린 일봉(네이버 일봉 종가)은 시간외 · NXT 값이 섞여 넣지 않음 */
export function officialCloses({rootDir, day, atlasBoard = null}) {
  const out = new Map(), ok = v => Number.isFinite(v) && v > 0;
  if (!DAY.test(day ?? '')) return out;
  const dir = path.join(rootDir, 'reports/atlas11/su-now', day);
  try {
    const f = fsSync.readdirSync(dir).filter(n => /^\d{4}\.json$/.test(n) && n >= '1530.json').sort()[0];
    const P = f ? JSON.parse(fsSync.readFileSync(path.join(dir, f), 'utf8'))?.prices : null;
    if (P?.day === day && P.p && typeof P.p === 'object') for (const [c, v] of Object.entries(P.p)) if (CODE.test(c) && ok(v)) out.set(c, {close: v, src: 'now'});
  } catch { /* 그날 파일 없음 */ }
  if (atlasBoard?.asOf === day) for (const c of atlasBoard.companies ?? []) if (CODE.test(c?.code ?? '') && c.date === day && ok(c.close)) out.set(c.code, {close: c.close, src: 'atlas'});
  return out;
}
/** 판 날(upTo) — 옛 판 날과 굴린 자료 마지막 날 가운데 이른 장날 · 그날이 오늘이고 저녁 8시 전(일봉 종가가 아직 바뀜)이면 엄격:
 *  정규장 종가가 98% 넘게 모였을 때만 그날(없는 회사는 그날 값을 뺌) · 아니면 앞 장날 · 저녁 8시 뒤 · 지난 날은 정규장 종가가 없으면 일봉 값 → {upTo, official, strict} */
export function suDayOf({rootDir, dates, atlasBoard = null, codes = [], now = new Date().toISOString()}) {
  const cal = (dates ?? []).filter(d => DAY.test(d ?? '')).sort(), lastCo = cal.at(-1) ?? null, today = kstDay(now);
  const live = d => d >= today && new Date(Date.parse(now) + 9 * 3600e3).toISOString().slice(11, 16) < '20:00'; // 그날 일봉이 아직 바뀌는 때(서울 오늘 · 저녁 8시 전)
  if (!lastCo) return {upTo: null, official: new Map(), strict: false};
  const A = DAY.test(atlasBoard?.asOf ?? '') ? atlasBoard.asOf : lastCo;
  let upTo = cal.filter(d => d <= (A < lastCo ? A : lastCo)).at(-1) ?? lastCo, official = officialCloses({rootDir, day: upTo, atlasBoard});
  if (live(upTo) && codes.length && codes.filter(c => official.has(c)).length < Math.ceil(codes.length * 0.98)) {
    const prev = cal.filter(d => d < upTo).at(-1);
    if (prev) { upTo = prev; official = officialCloses({rootDir, day: upTo, atlasBoard}); }
  }
  return {upTo, official, strict: live(upTo)};
}

/** 꾀 묶음 파일(멈춤 탭) — 꾀 일곱 차례 · 꾀 안은 회사 크기 큰 차례(같으면 번호) · 판에 든 회사만 */
export function suP7Of(U, {have, cap = {}, names = {}}) {
  const k = {};
  for (const kind of U.kinds) k[kind] = (U.by[kind] ?? []).filter(c => have.has(c)).sort((a, b) => (cap[b] ?? -1) - (cap[a] ?? -1) || a.localeCompare(b));
  return {schema: SU_U_SCHEMA, day: U.day, from: U.from, rule: U.rule, kinds: U.kinds, names, n: Object.values(k).reduce((s, v) => s + v.length, 0), k};
}

const copyDir = async (from, to) => { await fs.mkdir(to, {recursive: true}); for (const e of await fs.readdir(from, {withFileTypes: true})) { const a = path.join(from, e.name), b = path.join(to, e.name); if (e.isDirectory()) await copyDir(a, b); else await fs.copyFile(a, b); } };

/**
 * 손자병법 판 만들기 — dist/su/data/view/(board.json · manifest.json · agenda.json · stocks/<번호>.json · 켜졌으면 p7.json)
 *   켜졌으면 새 365곳으로 buildBoard · 아니면(또는 새 판이 멈추면) 옛 판(dist/data/atlas11/view)을 그대로 옮김 — 반환 {active, day, n, missing, board}
 *   names = {꾀: 이름}(멈춤 탭 묶음 제목 · 꾸준 탭과 같은 이름)
 */
export async function buildSuView({rootDir, dist, now = new Date().toISOString(), names = {}}) {
  const out = path.join(dist, SU_VIEW_DIR), atlasView = path.join(dist, 'data/atlas11/view');
  await fs.rm(out, {recursive: true, force: true});
  const U = await loadSuUniverse(rootDir, kstDay(now));
  const old = async why => { await copyDir(atlasView, out); return {active: false, why, day: null, n: null, missing: [], board: path.join(out, 'board.json')}; };
  if (!U.active) return old(U.why);
  try {
    const dd = path.join(dist, 'atlas/data'), days = await readJ(path.join(dd, 'days.json')), mktJ = await readJ(path.join(dd, 'mkt.json')), cond = await readJ(path.join(dd, 'cond.json'), null);
    const cap = {}; (cond?.co?.c ?? []).forEach((c, i) => { const v = cond.co.cap?.[i]; if (CODE.test(c ?? '') && Number.isFinite(v)) cap[c] = v; });
    const oldBoard = await readJ(path.join(atlasView, 'board.json'), null), kinds = new Map((oldBoard?.companies ?? []).map(c => [c.code, c.kind ?? null]));
    const co = code => { const f = path.join(dd, 'co', code + '.json'); return fsSync.existsSync(f) ? JSON.parse(fsSync.readFileSync(f, 'utf8')) : null; };
    const book = await readJ(path.join(rootDir, (await readJ(path.join(rootDir, SU_U_CONFIG))).book), null);
    const {upTo, official, strict} = suDayOf({rootDir, dates: days.dates ?? [], atlasBoard: oldBoard, codes: U.codes, now});
    const {input, missing, closes} = suInputOf(U, {dates: days.dates ?? [], co, mkt: mktJ.companies ?? {}, cap, kindOf: c => kinds.get(c) ?? null, at: book?.days?.[U.day]?.at ?? null, upTo, official, strict});
    if (input.assets.length < Math.min(300, U.codes.length)) throw Error(`FEW_ASSETS ${input.assets.length}/${U.codes.length}`);
    const files = buildBoard({input, now, sessions: input.calendar.sessions});
    await fs.mkdir(path.join(out, 'stocks'), {recursive: true});
    for (const [name, value] of files) await fs.writeFile(path.join(out, name), JSON.stringify(value));
    const p7 = suP7Of(U, {have: new Set(input.assets.map(a => a.code)), cap, names});
    await fs.writeFile(path.join(out, 'p7.json'), JSON.stringify({...p7, missing, closes, ...suMetaOf(U, book)})); // 등록한 날 · 고른 기준 · 오를 듯한 곳(주문 1213-0828)
    return {active: true, day: U.day, n: input.assets.length, missing, closes, board: path.join(out, 'board.json')};
  } catch (e) {
    console.warn('손자병법 새 365곳 판 못 만듦 — 옛 판 그대로: ' + String(e?.stack ?? e).slice(0, 300));
    return old('build-failed');
  }
}
