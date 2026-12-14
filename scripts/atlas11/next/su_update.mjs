#!/usr/bin/env node
/**
 * 업데이트 단추 — 깃허브 쪽 셈 한 곳(주문 1214-1007 · 사장님 2026-12-14(서울) 10:07 「업데이트 버튼을 맨 상단에 제가 만들어 줘. 그러면 그 그 업데이트 버튼을면 손자병법에서 업데이트 해야 되는 게
 *   다 업데이트 될 수 있도록 해.」 · 10:18 「응」 — docs/design/update-2026-12-14/order-1007.txt)
 *   ① 사이트 맨 위 도구 줄 「업데이트」(사장님 비번) → 넷리파이 저장소에 「누른 때」(asked)만 적음(lib/atlas11/su-view.mjs · 깃허브 열쇠는 사이트에 없음)
 *   ② 깃허브 작업 atlas11-su-update(지킴이 — 한 번에 5시간 40분 동안 1분마다 · 끝나면 스스로 다음 지킴이를 누름)가 열쇠 없는 읽기(GET /api/su-view/update)로 보고 새로 누른 것이면 맡음(claim)
 *      (깃허브 자체 예약은 이 저장소에서 몇 시간씩 늦거나 안 돎 — 2026-12-14 5분마다 예약을 넣고 한 시간 넘게 0번 · atlas11-daily 16:01 예약이 다음 날 09:12 에 돎 · 예약은 끊긴 지킴이를 다시 켜는 데만)
 *      → 장날 08:55 ~ 16:10 이면 「지금 시장 받기」(atlas11-su-now · ask) · 그 밖이면 받을 값이 없어 「aaa7377.com 올리기」만
 *   ③ 지금 시장 받기가 값을 적을 때 「다 받음」(--done · asked)을 같이 적음 → 곧이어 그 작업이 누르는 올리기(package.mjs → suUpdateBuild)가
 *      화면 자료 su/data/update.json 에 {asked, built} — 화면(site/su/su-update-core.js)이 「다 됐어요」와 때를 보임
 * 쓰는 것: reports/atlas11/su-update/last.json — {schema, claimed, claimedAt, tries, how, asked, doneAt}(살피기 · 지금 시장 받기만 씀)
 *         reports/atlas11/su-update/built.json — {schema, asked, built}(올리기만 씀 — 「다 받음」이 처음 실린 때 · 쓰는 이가 달라 커밋이 부딪히지 않음)
 *   node scripts/atlas11/next/su_update.mjs --round <시작 ISO> --fetched <받은 ISO> [--gh-out <파일>]   단추 실행이 예약 회차를 가로채면 회차 받는 때까지 기다림(need=1)
 *   node scripts/atlas11/next/su_update.mjs --site https://aaa7377.com --watch <분> [--every <초>]   지킴이(1분마다 살피기 · 맡으면 넣고 누름 · 시험용 누른 때는 환경 TEST_ASK — 한 번만)
 *   node scripts/atlas11/next/su_update.mjs --site https://aaa7377.com [--gh-out FILE] [--root DIR] [--now ISO]   한 번 살피기 · 맡기(넣기 · 누르기 없음)
 *   node scripts/atlas11/next/su_update.mjs --done <누른 때 ISO> [--root DIR] [--now ISO]                        다 받음(지금 시장 받기)
 * 시험 tests/atlas11/su-update.test.mjs · 지키는 것: 비밀 값 없음(읽기는 열쇠 없는 GET) · 앞날을 맞히지 않음 · 사고팔기를 권하지 않음
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {fetchJSON} from './net.mjs';
import {SLOTS, waitPlan, kstParts, MARGIN_S, LATE_FILE} from './su_now_wait.mjs';

export const SCHEMA = 'su-update-1';
export const FILE = 'reports/atlas11/su-update/last.json';
export const FILE_BUILT = 'reports/atlas11/su-update/built.json';
/** 맡은 뒤 30분이 지나도 「다 받음」이 없으면 같은 길로 한 번 더(지금 시장 받기가 같은 차례의 다른 일에 밀려 지워진 때 — 차례에 기다리는 일은 하나뿐) · 모두 두 번까지 */
export const RETRY_MS = 30 * 60e3;
export const TRIES = 2;
/** 지금 시장 받기를 누르는 때 — 장날(월 ~ 금) 한국 08:55 ~ 16:10 · 그 밖에는 화면만 다시 올림 */
export const MARKET = Object.freeze({from: '08:55', to: '16:10'});
const ISO_Z = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$/;
export const isAsk = x => typeof x === 'string' && ISO_Z.test(x) && Number.isFinite(Date.parse(x));
const KST = 9 * 3600e3;
/** 한국 때 — {wd: 0(일) ~ 6(토), hm: 'HH:MM', day} */
export function seoul(ms) {
  const d = new Date(ms + KST);
  return {wd: d.getUTCDay(), hm: String(d.getUTCHours()).padStart(2, '0') + ':' + String(d.getUTCMinutes()).padStart(2, '0'), day: d.toISOString().slice(0, 10)};
}
export const marketTime = ms => { const t = seoul(ms); return t.wd >= 1 && t.wd <= 5 && t.hm >= MARKET.from && t.hm <= MARKET.to; };
/** 적어 둔 것 다듬기(깨진 칸은 null) */
export function cleanLast(x) {
  const o = x && typeof x === 'object' ? x : {};
  return {schema: SCHEMA, claimed: isAsk(o.claimed) ? o.claimed : null, claimedAt: isAsk(o.claimedAt) ? o.claimedAt : null, tries: Number.isInteger(o.tries) && o.tries > 0 ? o.tries : 0,
    how: o.how === 'now' || o.how === 'site' ? o.how : null, asked: isAsk(o.asked) ? o.asked : null, doneAt: isAsk(o.doneAt) ? o.doneAt : null};
}
export const cleanBuilt = x => ({schema: SCHEMA, asked: isAsk(x?.asked) ? x.asked : null, built: isAsk(x?.built) ? x.built : null});
const msOf = x => (x ? Date.parse(x) : -Infinity);
/**
 * 살피기 — 누른 때(ask) · 적어 둔 것(last) · 지금(now · ms) → {act: 'none' | 'now' | 'site', why, last(새로 적을 것)}
 *   · 누른 것 없음 · 「다 받음」이 더 새것이면 none
 *   · 이미 맡음(claimed ≥ ask): 맡은 뒤 30분 넘게 「다 받음」이 없고 두 번 안이면 같은 길로 한 번 더 · 아니면 none(하는 중)
 *   · 새로 누름 → 맡음(장날 08:55 ~ 16:10 = now · 그 밖 = site — site 는 받을 값이 없어 맡을 때 「다 받음」도 같이 적음)
 */
export function decide(ask, last0, now) {
  const last = cleanLast(last0), iso = new Date(now).toISOString();
  if (!isAsk(ask)) return {act: 'none', why: '누른 것 없음', last};
  if (msOf(last.asked) >= msOf(ask)) return {act: 'none', why: '다 받음', last};
  const siteDone = how => (how === 'site' ? {asked: ask, doneAt: iso} : {});
  if (msOf(last.claimed) >= msOf(ask)) {
    if (now - msOf(last.claimedAt) > RETRY_MS && last.tries < TRIES && last.how) return {act: last.how, why: '한 번 더(맡은 뒤 30분 넘게 다 받음 없음)', last: {...last, claimedAt: iso, tries: last.tries + 1, ...siteDone(last.how)}};
    return {act: 'none', why: '맡아서 하는 중', last};
  }
  const how = marketTime(now) ? 'now' : 'site';
  return {act: how, why: '새로 누름', last: {...last, claimed: ask, claimedAt: iso, tries: 1, how, ...siteDone(how)}};
}
/** 다 받음(지금 시장 받기가 값을 적을 때) — 더 옛 누름이면 그대로 */
export function done(last0, ask, now) {
  const last = cleanLast(last0);
  if (!isAsk(ask) || msOf(last.asked) >= msOf(ask)) return last;
  return {...last, asked: ask, doneAt: new Date(now).toISOString()};
}
/** 올릴 때 — 화면 자료 {schema, asked, built} · 「다 받음」이 처음 실린 때(built)를 적어 둠(같은 「다 받음」이면 다음 올리기부터 그대로) */
export function build(last0, built0, now) {
  const last = cleanLast(last0), b0 = cleanBuilt(built0);
  const b = last.asked && b0.asked !== last.asked ? {schema: SCHEMA, asked: last.asked, built: new Date(now).toISOString()} : b0;
  return {built: b, view: {schema: SCHEMA, asked: last.asked, built: last.asked && b.asked === last.asked ? b.built : null}};
}
const readJ = async f => { try { return JSON.parse(await fs.readFile(f, 'utf8')); } catch { return null; } };
const writeJ = async (f, o) => { await fs.mkdir(path.dirname(f), {recursive: true}); await fs.writeFile(f, JSON.stringify(o, null, 1) + '\n'); };
export const readLast = async root => cleanLast(await readJ(path.join(root, FILE)));
export const writeLast = (root, last) => writeJ(path.join(root, FILE), cleanLast(last));
export const readBuilt = async root => cleanBuilt(await readJ(path.join(root, FILE_BUILT)));
/** package.mjs 가 부름 — dist/su/data/update.json 을 씀 · 「다 받음」이 처음 실리면 built.json 을 적음(올리기 작업이 reports/ 를 넣음) */
export async function suUpdateBuild({rootDir, dist, now = Date.now()}) {
  const b0 = await readBuilt(rootDir), {built, view} = build(await readLast(rootDir), b0, now);
  if (built.asked !== b0.asked || built.built !== b0.built) await writeJ(path.join(rootDir, FILE_BUILT), built);
  await fs.mkdir(path.join(dist, 'su/data'), {recursive: true});
  await fs.writeFile(path.join(dist, 'su/data/update.json'), JSON.stringify(view) + '\n');
  return view;
}

/* ── 지킴이(주문 1214-1007 — 깃허브 자체 예약이 이 저장소에서 몇 시간씩 늦어 5분마다 예약으로는 「이십 분쯤」을 못 지킴) ── */
const execOut = async (cmd, args) => { const {execFile} = await import('node:child_process'); return new Promise((ok, no) => execFile(cmd, args, {maxBuffer: 1e7}, (e, out, err) => (e ? no(Object.assign(e, {err: String(err ?? '')})) : ok(String(out ?? ''))))); };
/** 저장소 넣기 — 맡은 표시만(reports/atlas11/su-update/) · 앞선 기록이 먼저 들어갔으면 받아 붙이고 다시(다섯 번) */
export async function gitPush(root, msg, run = execOut) {
  const g = a => run('git', ['-C', root, ...a]);
  await g(['add', 'reports/atlas11/su-update/']);
  try { await g(['diff', '--cached', '--quiet']); return 'same'; } catch { /* 넣을 것 있음 */ }
  await g(['commit', '-q', '-m', msg]);
  for (let i = 1; i <= 5; i++) {
    try { await g(['pull', '--rebase', '-q']); await g(['push', '-q']); return 'pushed'; }
    catch { try { await g(['rebase', '--abort']); } catch { /* 없음 */ } await sleepMs(i * 5000); }
  }
  throw new Error('맡은 표시 넣기 실패');
}
const sleepMs = ms => new Promise(r => setTimeout(r, ms));
/** 누르기 — 장날 = 지금 시장 받기(ask) · 그 밖 = aaa7377.com 올리기 */
export const ghArgs = (act, ask, ms) => (act === 'now' ? ['workflow', 'run', 'atlas11-su-now.yml', '--ref', 'main', '-f', 'ask=' + ask]
  : ['workflow', 'run', 'atlas11-site.yml', '--ref', 'main', '-f', 'reason=업데이트 단추 ' + seoul(ms).hm]);
/** 누른 때 읽기(열쇠 없음) — 못 읽으면 null */
export async function readAsk(site, get = fetchJSON) {
  try { const j = await get(site + '/api/su-view/update', '/api/su-view/update', {tries: 3, budget: 30000}); return {ask: isAsk(j?.asked) ? j.asked : null, ok: true}; }
  catch (e) { return {ask: null, ok: false, why: String(e?.message ?? e).slice(0, 120)}; }
}
/**
 * 한 번 — 누른 때를 보고(ask) · 새것이면 저장소를 새로 받아(다른 작업이 넣은 「다 받음」까지) 다시 살핀 뒤 맡음을 넣고 누름
 * @returns {Promise<{act, ask, why}>}
 */
export async function runOnce({root, ask, now = Date.now(), run = execOut, log = console.log}) {
  let r = decide(ask, await readLast(root), now);
  if (r.act === 'none') return {act: 'none', ask, why: r.why};
  try { await run('git', ['-C', root, 'pull', '--rebase', '-q']); } catch { /* 받기 못 함 — 가진 것으로 */ }
  r = decide(ask, await readLast(root), now);
  if (r.act === 'none') return {act: 'none', ask, why: r.why};
  await writeLast(root, r.last);
  try { await gitPush(root, `atlas11 업데이트 단추 맡음 ${ask} [skip ci]`, run); }
  catch (e) { try { await run('git', ['-C', root, 'reset', '-q', '--hard', '@{u}']); } catch { /* 없음 */ } throw e; } // 못 넣으면 받은 그대로 되돌려 다음 1분에 처음부터
  for (let i = 1; ; i++) { // 누르기 — 세 번까지(못 하면 30분 뒤 한 번 더 길이 받쳐 줌)
    try { await run('gh', ghArgs(r.act, ask, now)); break; } catch (e) { if (i >= 3) throw e; await sleepMs(i * 5000); }
  }
  log(`업데이트 단추 — 누른 때 ${ask} · ${r.why} · ${r.act === 'now' ? '지금 시장 받기를 누름' : 'aaa7377.com 올리기를 누름'}`);
  return {act: r.act, ask, why: r.why};
}

/* ── 예약 회차 가로채지 않기(12-14 틀림 장부 327 — 단추 시험 실행(13:52 시작 · 13:54 받음)을 예약 작업 「손자병법 지금 시장 받기」(13:56)가
 *    「30분 안에 시작한 실행」이라 14:01 회차로 치고 누르지 않아 그 회차가 빠짐 → 오후 2시 값 · 오후 2시 꾀가 그 회차에 안 적힘) ──
 *  예약 작업은 받는 때(정각 1분) 5분 앞(:56)에 깨어나 ① 도는 · 기다리는 실행이 있으면 그 실행을 기다려 회차로 침 ② 가장 새 실행이 30분 안에 시작했으면 회차로 침 ③ 아니면 누름
 *  → 단추로 누른 실행이 다음 회차 예약 누름 45분 앞 ~ 2분 뒤에 시작했고 바로 받은 때가 회차 받는 때 전이면,
 *    그 회차 받는 때(정각 1분 · 늦게 여는 날 · 늦게 닫는 날은 받기 기다림과 같은 셈)까지 기다렸다가 예약 회차와 똑같이 한 번 더 받음
 *    — 그사이 이 실행이 돌고 있으니 예약 작업은 ① 로 이 실행을 기다림(회차가 꼭 한 번 · 제때) */
export const KICK_MS = 5 * 60e3, ROUND_BEFORE = 45 * 60e3, ROUND_AFTER = 2 * 60e3;
const hm2s = s => { const [h, m] = s.split(':').map(Number); return (h * 60 + m) * 60; };
/**
 * @param {{start: number, fetched?: number|null, cal?: object|null}} a — start = 이 실행이 시작한 때(ms) · fetched = 바로 받은 때(ms)
 * @returns {{need: boolean, slot: string|null, target: number|null, why: string}} target = 회차로 받을 때(ms · 받는 때 + 2초)
 */
export function roundPlan({start, fetched = null, cal = null}) {
  const none = why => ({need: false, slot: null, target: null, why});
  if (!Number.isFinite(start)) return none('시작한 때 없음');
  const k = kstParts(start); if (k.wd < 1 || k.wd > 5) return none('장날 아님(주말)');
  const day0 = start - Math.round(k.sec * 1000); // 그날 한국 0시
  for (const s of SLOTS) {
    const kick = day0 + hm2s(s) * 1000 - KICK_MS;
    if (start < kick - ROUND_BEFORE || start >= kick + ROUND_AFTER) continue;
    const p = waitPlan(kick, cal), target = day0 + hm2s(p.target ?? s) * 1000 + MARGIN_S * 1000;
    if (Number.isFinite(fetched) && fetched >= target - MARGIN_S * 1000) return {need: false, slot: s, target, why: '바로 받은 것이 ' + s + ' 회차(받는 때 뒤에 받음)'};
    return {need: true, slot: s, target, why: s + ' 회차 예약 누름 ' + Math.max(0, Math.round((kick - start) / 60e3)) + '분 앞에 시작 — 회차 받는 때 ' + (p.target ?? s) + ' 까지 기다렸다가 한 번 더 받음'};
  }
  return none('가로채는 회차 없음');
}
/** 뒤에 기다리는 「지금 시장 받기」 실행(예약 작업이 누른 회차 · 또 누른 단추) — 있으면 그 실행이 회차를 맡음(그 실행은 받기 기다림이 정각 1분에 맞춤) */
export async function laterRun(run = execOut, me = process.env.GITHUB_RUN_ID ?? '') {
  try {
    const L = JSON.parse(await run('gh', ['run', 'list', '--workflow', 'atlas11-su-now.yml', '--limit', '8', '--json', 'databaseId,status']) || '[]');
    const x = (Array.isArray(L) ? L : []).find(r => String(r?.databaseId) !== String(me) && r?.status !== 'completed' && r?.status !== 'in_progress');
    return x ? String(x.databaseId) : null;
  } catch { return null; }
}

const arg = (name, argv = process.argv) => { const i = argv.indexOf(name); return i < 0 ? null : argv[i + 1]; };
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = arg('--root') ?? process.cwd(), nowArg = arg('--now'), now = nowArg ? Date.parse(nowArg) : Date.now();
  if (!Number.isFinite(now)) { console.error('--now 가 때가 아님'); process.exit(2); }
  if (arg('--done') != null) { // 지금 시장 받기 — 「다 받음」
    const ask = arg('--done'); if (!isAsk(ask)) { console.error('--done 누른 때가 ISO 가 아님'); process.exit(2); }
    const last = done(await readLast(root), ask, now); await writeLast(root, last);
    console.log(`업데이트 단추 — 다 받음 ${last.asked}`);
    process.exit(0);
  }
  if (arg('--round') != null) { // 지금 시장 받기(단추 실행) — 예약 회차를 가로채면 회차 받는 때까지 기다림(뒤 단계가 받고 넣고 올리기를 누름)
    const start = Date.parse(arg('--round')), f = Date.parse(arg('--fetched') ?? '');
    let cal = null; try { cal = JSON.parse(await fs.readFile(path.join(root, LATE_FILE), 'utf8')); } catch { /* 목록 없음 — 정각 1분만 */ }
    let p = roundPlan({start, fetched: Number.isFinite(f) ? f : null, cal});
    if (p.need) { const later = await laterRun(); if (later) p = {...p, need: false, why: '뒤에 기다리는 실행 ' + later + ' 이 ' + p.slot + ' 회차를 맡음'}; }
    console.log(`업데이트 단추 뒤 회차 — ${p.why}`);
    const out = arg('--gh-out'); if (out) await fs.appendFile(out, `need=${p.need ? 1 : 0}\nslot=${p.slot ?? ''}\n`);
    if (p.need) { const w = p.target - Date.now(); if (w > 0) await sleepMs(w); console.log(`${p.slot} 회차 받는 때 — 이제 받음`); }
    process.exit(0);
  }
  const test = process.env.TEST_ASK || '', site = (arg('--site') ?? 'https://aaa7377.com').replace(/\/$/, '');
  if (test && !isAsk(test)) { console.error('TEST_ASK 가 ISO 가 아님'); process.exit(2); }
  if (arg('--watch') != null) { // 지킴이 — 정한 분 동안 1분마다(시험 누른 때가 있으면 한 번만)
    const end = Date.now() + Math.max(1, Number(arg('--watch')) || 340) * 60e3, every = Math.max(10, Number(arg('--every')) || 60) * 1000;
    let n = 0, acts = 0, miss = 0;
    for (;;) {
      n++;
      const a = test ? {ask: test, ok: true} : await readAsk(site);
      if (!a.ok && ++miss % 10 === 1) console.log(`::warning::업데이트 단추 — 사이트를 읽지 못함(다음 1분에 다시) · ${a.why}`);
      try { const r = await runOnce({root, ask: a.ask, now: Date.now()}); if (r.act !== 'none') acts++; }
      catch (e) { console.log(`::warning::업데이트 단추 — 맡기 · 누르기 못 함(다음에 다시) · ${String(e?.message ?? e).slice(0, 160)}`); }
      if (test || Date.now() + every >= end) break;
      await sleepMs(every);
    }
    console.log(`업데이트 단추 지킴이 — ${n}번 살핌 · 누른 것 ${acts}번 · 못 읽음 ${miss}번`);
    process.exit(0);
  }
  let ask = null, src = '사이트';
  if (test) { ask = test; src = '시험'; }
  else { const a = await readAsk(site); ask = a.ask; if (!a.ok) { console.log(`::warning::업데이트 단추 — 사이트를 읽지 못함 · ${a.why}`); src = '사이트(못 읽음)'; } }
  const r = decide(ask, await readLast(root), now);
  if (r.act !== 'none') await writeLast(root, r.last);
  console.log(`업데이트 단추 — ${src} 누른 때 ${ask ?? '없음'} · ${r.why} · ${r.act}`);
  const gh = arg('--gh-out');
  if (gh) await fs.appendFile(gh, `act=${r.act}\nask=${r.act === 'none' ? '' : ask}\n`);
}
