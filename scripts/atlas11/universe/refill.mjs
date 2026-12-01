/**
 * ATLAS 11 · 365곳 빈자리 채우기(n365-v2 ②) — 주문 1202-0214(사장님 2026-12-02 02:14 「음 예이전트 50개 만들어서 공부 해 이 분야 에 대해 그래서 토론해 그런 다음 최고에 선택을 해서 만들어내」)
 *   node scripts/atlas11/universe/refill.mjs --check [--input public/data/input.json] [--calendar public/data/rolling-calendar.json]
 *       → 오래 멈춘 묶음 회사만 찾아 알림(쓰지 않음 · 모음 없이) — 다음부터 저녁 확인이 부름: 있으면 사장님께 「바꿀까요?」
 *   node scripts/atlas11/universe/refill.mjs --ref-bundle <묶음 고른 날 모음> --fresh-bundle <새 모음> --out-dir reports/atlas11/universe/<날>-refill --now ISO
 *       [--set-next --switch-on YYYY-MM-DD --at "<KST 시각>" --order "<말씀>" …]
 *       → 같은 업종 다음 차례로 채운 제안(proposal.json) · 새 입력(next-input.json) · (--set-next) 설정 next(날마다 받기가 새 묶음 종가가 모두 확정된 날 바꿈)
 *   대신할 회사가 없는 곳은 그대로 둠(held · 365곳을 지킴) · 채운 곳이 하나도 없으면 쓰지 않고 끝 코드 3(사람이 정함 — 묶음은 그대로)
 *   --check 끝 코드 4 = 그대로 두기로 한 곳(held · keep) 말고 새로 오래 멈춘 묶음 회사가 있음 → 사장님께 「○○ 대신 같은 업종 다음 차례로 바꿀까요?」
 *   node scripts/atlas11/universe/refill.mjs --keep <번호> --at "<KST 시각>" --why "<말씀>"
 *       → 사장님이 「그대로」라고 하신 곳을 설정 keep 에 적음(주문 1202-0701 — 감시 방이 다시 여쭙지 않고 빈자리 채우기도 건너뜀 · 지우지 않음)
 *   여쭙기: 날마다 받기가 새 판 manifest.asks 를 만들고 감시 방이 카톡 「🙋 사장님 확인 기다림」으로 옮김(lib/atlas11/board.mjs stillAsks · docs/design/still-ask-2026-12-02/go.md)
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import zlib from 'node:zlib';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {N365_V2, selectSplit365, UNIVERSE_SCHEMA, whyLine} from '../../../lib/atlas11/universe.mjs';
import {memberStillOf, refillPlan, refillInput} from '../../../lib/atlas11/universe-refill.mjs';
import {candidatesFromBundle, lastCompletedSession} from '../collect_universe.mjs';
import {UNIVERSE_CONFIG} from '../../../lib/atlas11/universe-switch.mjs';

const sha = s => createHash('sha256').update(s).digest('hex');
const kstDay = iso => new Date(Date.parse(iso) + 9 * 3600000).toISOString().slice(0, 10);
const readJSON = async f => JSON.parse(await fs.readFile(f, 'utf8'));
const readBundle = async f => JSON.parse(zlib.gunzipSync(await fs.readFile(f)).toString('utf8'));

/** 오래 멈춘 묶음 회사(쓰지 않음) */
export function stillMembers(input, sessions, asOf, n = N365_V2.stillMax) {
  return input.assets.map(a => ({name: a.name, industry: a.industry ?? null, ...memberStillOf(a, sessions, asOf, n)})).filter(x => x.long);
}

export async function refill({rootDir = process.cwd(), inputFile = 'public/data/input.json', calendarFile = 'public/data/rolling-calendar.json', refBundle, freshBundle, outDir, now, rules = N365_V2, order = null}) {
  const input = await readJSON(path.resolve(rootDir, inputFile)), cal = await readJSON(path.resolve(rootDir, calendarFile)), sessions = cal.sessions ?? cal.calendar?.sessions;
  const fb = await readBundle(path.resolve(rootDir, freshBundle)), asOf = lastCompletedSession(sessions, fb.now);
  const rb = refBundle ? await readBundle(path.resolve(rootDir, refBundle)) : null, refAsOf = rb ? lastCompletedSession(sessions, rb.now) : null;
  // 새 모음이 한국거래소 업종표(KIND)를 못 받았으면(2026-12-02 02:35 모음: FETCH_FAILED) 고른 날 모음의 업종표를 빌림 — 잘게 나눈 업종(방송 · 통신 …)을 같은 이름으로 셈
  const kindFrom = (fb.kind?.text ?? '').length > 1000 || !rb ? 'fresh' : 'ref';
  const freshCands = candidatesFromBundle(kindFrom === 'ref' ? {...fb, kind: rb.kind} : fb, {sessions, asOf, input}), fresh = new Map(freshCands.map(c => [c.code, c]));
  const freshSel = selectSplit365(freshCands, rules);
  const ref = rb ? selectSplit365(candidatesFromBundle(rb, {sessions, asOf: refAsOf, input}), rules) : null;
  const plan = refillPlan({input, sessions, asOf, ref: ref ?? freshSel, fresh, freshSel, rules, skip: await keptCodes(rootDir)});
  const day = kstDay(now), id = `u2-${rules.version}-${day}`;
  const filled = plan.filter(p => p.in), held = plan.filter(p => !p.in);
  const proposal = {schema: UNIVERSE_SCHEMA, kind: 'refill', id, createdAt: now, collectedAt: fb.collectedAt ?? null, asOf, refAsOf, ok: filled.length > 0, rules: {...rules},
    previous: {id: input.universe?.id ?? null, codes: input.assets.map(a => a.code)},
    refill: plan.map(p => ({industry: p.out.industry, out: p.out, in: p.in ? {code: p.in.code, name: p.in.name, kind: p.in.kind ?? null, capRank: p.in.capRank, marketCapEok: p.in.marketCapEok, refRank: p.in.refRank ?? null, why: whyLine(p.in), from: p.from, history: p.in.history} : null, held: !p.in, tried: p.tried})),
    bundles: {ref: refBundle ?? null, fresh: freshBundle, kindFrom}, order};
  if (!plan.length) return {proposal: {...proposal, ok: false, reason: '오래 멈춘 묶음 회사 없음'}, wrote: false};
  if (!filled.length) return {proposal: {...proposal, reason: `대신할 회사가 없음(${held.length}곳) — 그대로 둠(사람이 정함)`}, wrote: false};
  // 대신할 회사가 없는 곳은 그대로 둠(held — 365곳을 지킴 · 심판 결정 F′ 의 마지막 길: 364곳이면 받기 · 꾀 · 장부 · 찾기가 365곳을 전제 — 사장님 2026-10-05 09:22 「… 365개 아니야 문제 찾이내서 해결해」)
  const histories = Object.fromEntries(filled.map(p => [p.in.code, {rows: (p.in._rows ?? []).filter(r => r.date <= asOf), url: p.in.fchart?.url ?? null, fetchedAt: p.in.fchart?.fetchedAt ?? null}]));
  const next = refillInput(input, plan, {histories, now, proposalId: id, rules, order});
  const dir = path.resolve(rootDir, outDir); await fs.mkdir(dir, {recursive: true});
  const text = JSON.stringify(next); await fs.writeFile(path.join(dir, 'next-input.json'), text);
  proposal.nextInput = {file: path.join(outDir, 'next-input.json'), sha256: sha(text), assets: next.assets.length, lastDates: [...new Set(next.assets.map(a => a.prices.at(-1)?.date))].sort()};
  proposal.overlap = {kept: next.assets.filter(a => input.assets.some(b => b.code === a.code)).map(a => a.code), added: filled.map(p => p.in.code), dropped: filled.map(p => p.out.code), held: held.map(p => p.out.code)};
  await fs.writeFile(path.join(dir, 'proposal.json'), JSON.stringify(proposal, null, 1));
  return {proposal, next, text, wrote: true};
}

/** 사장님이 「그대로」라고 하신 곳(설정 keep · 주문 1202-0701) — 번호 묶음 */
export async function keptCodes(rootDir) {
  const cfg = await readJSON(path.join(rootDir, UNIVERSE_CONFIG)).catch(() => null);
  return new Set((Array.isArray(cfg?.keep) ? cfg.keep : []).map(k => k?.code).filter(Boolean));
}

/** 「그대로」 적기 — 설정 keep 에 한 줄 더함(이미 있으면 그대로 · 지우지 않음) */
export async function setKeep(rootDir, {code, name = null, at, why}) {
  if (!/^[0-9A-Z]{6}$/.test(code ?? '') || !at || !why) throw Error('KEEP_ARGS — --keep <번호 여섯 자리> --at "<KST 시각>" --why "<말씀>"');
  const file = path.join(rootDir, UNIVERSE_CONFIG), cfg = await readJSON(file);
  const keep = Array.isArray(cfg.keep) ? cfg.keep : [];
  if (keep.some(k => k?.code === code)) return {added: false, keep};
  cfg.keep = [...keep, {code, name, at, by: '사장님', why}];
  await fs.writeFile(file, JSON.stringify(cfg, null, 1) + '\n');
  return {added: true, keep: cfg.keep};
}

/** 설정 next — 지금 묶음(current)은 그대로 · 날마다 받기가 switchOn 뒤 첫 장날 새 묶음 종가가 모두 확정되면 바꿈(옛 묶음은 보관본) */
export async function setNext(rootDir, {proposal, outDir, text, switchOn, order}) {
  const file = path.join(rootDir, UNIVERSE_CONFIG), cfg = await readJSON(file);
  if (cfg.next?.id && cfg.next.id !== proposal.id) cfg.history = [...(cfg.history ?? []), {order: cfg.order ?? null, next: cfg.next, status: `바꾸기 전에 ${proposal.id} 로 대신함(${order?.at ?? ''})`}];
  else if (cfg.order && cfg.order !== order) cfg.history = [...(cfg.history ?? []), {order: cfg.order, current: cfg.current ?? null, status: `지금 묶음(${cfg.current?.id ?? '?'})을 고른 지시 — ${proposal.id}(빈자리 채우기)가 next 로 올라 여기 남김(지우지 않음)`}];
  cfg.order = order; // 날마다 받기가 바꿀 때 장부(universe_switch)에 이 지시를 적음
  cfg.next = {id: proposal.id, label: proposal.rules.label, rules: proposal.rules.version, count: proposal.nextInput.assets, proposal: path.join(outDir, 'proposal.json'), input: path.join(outDir, 'next-input.json'), inputSHA256: sha(text), switchOn,
    note: `빈자리 채우기(${proposal.refill.filter(r => r.in).map(r => `${r.out.name} → ${r.in.name}`).join(' · ')}${proposal.overlap.held.length ? ` · 대신할 회사가 없어 그대로 둠: ${proposal.refill.filter(r => !r.in).map(r => r.out.name).join(' · ')}` : ''}) · 남는 ${proposal.overlap.kept.length}곳은 그대로 · 바꾸는 날(${switchOn}) 날마다 받기가 새 묶음 종가가 모두 확정되면 바꿈(못 하면 다음 장날)`};
  cfg.selectRules = proposal.rules.version;
  await fs.writeFile(file, JSON.stringify(cfg, null, 1) + '\n');
  return cfg.next;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const arg = k => { const i = process.argv.indexOf(k); return i < 0 ? null : process.argv[i + 1]; };
  const all = k => process.argv.flatMap((x, i) => x === k ? [process.argv[i + 1]] : []);
  const rootDir = process.cwd(), inputFile = arg('--input') ?? 'public/data/input.json', calendarFile = arg('--calendar') ?? 'public/data/rolling-calendar.json';
  if (process.argv.includes('--keep')) {
    const input = await readJSON(path.resolve(rootDir, inputFile)).catch(() => null), code = arg('--keep');
    const r = await setKeep(rootDir, {code, name: input?.assets?.find(a => a.code === code)?.name ?? null, at: arg('--at'), why: arg('--why')});
    console.log(JSON.stringify({keep: code, added: r.added, count: r.keep.length}));
    process.exit(0);
  }
  if (process.argv.includes('--check')) {
    const input = await readJSON(path.resolve(rootDir, inputFile)), cal = await readJSON(path.resolve(rootDir, calendarFile)), sessions = cal.sessions ?? cal.calendar?.sessions;
    const asOf = arg('--as-of') ?? [...new Set(input.assets.map(a => a.prices.at(-1)?.date).filter(Boolean))].sort().at(-1);
    const still = stillMembers(input, sessions, asOf), held = new Set((input.universe?.held ?? []).map(h => h.code)), kept = await keptCodes(rootDir);
    const fresh = still.filter(s => !held.has(s.code) && !kept.has(s.code));
    console.log(JSON.stringify({asOf, universe: input.universe?.id ?? null, stillMax: N365_V2.stillMax, still: still.map(s => ({code: s.code, name: s.name, industry: s.industry, since: s.since, last: s.last, steps: s.steps, gone: s.gone, held: held.has(s.code), kept: kept.has(s.code)})), ask: fresh.map(s => s.code)}));
    process.exit(fresh.length ? 4 : 0);
  }
  const now = arg('--now') ?? new Date().toISOString();
  const order = arg('--at') ? {at: arg('--at'), by: '사장님', text: all('--order'), decided: all('--decided')} : null;
  const r = await refill({rootDir, inputFile, calendarFile, refBundle: arg('--ref-bundle'), freshBundle: arg('--fresh-bundle'), outDir: arg('--out-dir'), now, order});
  const show = {id: r.proposal.id, ok: r.proposal.ok, asOf: r.proposal.asOf, refAsOf: r.proposal.refAsOf, reason: r.proposal.reason ?? null, refill: r.proposal.refill.map(x => ({industry: x.industry, out: `${x.out.code} ${x.out.name} (${x.out.since}부터 · 걸음 ${x.out.steps} · 안 온 장날 ${x.out.gone})`, in: x.in ? `${x.in.code} ${x.in.name} · ${x.in.kind} · ${x.in.capRank}위 · ${x.in.from} ${x.in.refRank}번째` : '그대로 둠', tried: x.tried.map(t => `${t.code} ${t.name} ${t.from} ${t.why ?? '됨'}`)})), nextInput: r.proposal.nextInput ?? null};
  if (r.wrote && process.argv.includes('--set-next')) show.next = await setNext(rootDir, {proposal: r.proposal, outDir: arg('--out-dir'), text: r.text, switchOn: arg('--switch-on'), order});
  console.log(JSON.stringify(show, null, 1));
  process.exit(r.wrote ? 0 : 3);
}
