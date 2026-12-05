#!/usr/bin/env node
/**
 * 손자병법 오후 단추 셋 받기(주문 1205-2005 · 사장님 2026-12-05(서울) 20:05 「내가 오후 3시에 매수 버튼을 클릭하개 만들어 …」 · 20:09 「응」)
 *   올리기 작업(atlas11-site · daily · evening — package.mjs 가 keepJob 일 때만 부름)이 정산 셈 전에 사이트 /api/su-view(누구나 읽기 · 날마다 고른 것만)를 받아
 *   reports/atlas11/su21/view.json 에 더함(같은 날은 사이트 것 · 사이트에 없는 날은 그대로 · 지우지 않음) → su21_settle.mjs --view 가 읽음
 *   깃허브 열쇠 · 사장님 열쇠 없음(읽기만) · 못 받으면 적어 둔 것 그대로(정산은 그대로 돎) · 10초 넘으면 그만
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {mergeViews, cleanViews} from '../../../lib/atlas11/su-view.mjs';

export const VIEW_URL = 'https://aaa7377.com/api/su-view';
const readJson = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };

/** 받아서 더하기 — {ok, changed, n, got, why} · 파일은 바뀐 때만 씀 */
export async function pullViews({file, url = VIEW_URL, fetchImpl = globalThis.fetch, timeoutMs = 10000} = {}) {
  const old = readJson(file), before = JSON.stringify(cleanViews(old));
  let remote = null, why = null;
  try {
    const ac = new AbortController(), tm = setTimeout(() => ac.abort(), timeoutMs);
    try {
      const r = await fetchImpl(url, {headers: {accept: 'application/json'}, signal: ac.signal});
      if (!r.ok) why = 'http ' + r.status; else remote = await r.json();
    } finally { clearTimeout(tm); }
  } catch (e) { why = String(e?.name === 'AbortError' ? 'timeout' : e?.message ?? e).slice(0, 120); }
  if (!remote || remote.schema !== 'su-view-1') return {ok: false, changed: false, n: Object.keys(cleanViews(old)).length, got: 0, why: why ?? 'schema'};
  const merged = mergeViews(old, remote), changed = JSON.stringify(merged.days) !== before;
  if (changed) { fs.mkdirSync(path.dirname(file), {recursive: true}); const tmp = file + '.tmp' + process.pid; fs.writeFileSync(tmp, JSON.stringify(merged, null, 1) + '\n'); fs.renameSync(tmp, file); }
  return {ok: true, changed, n: Object.keys(merged.days).length, got: Object.keys(cleanViews(remote)).length, why: null};
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2), arg = k => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : null; };
  const out = arg('--out');
  if (!out) { console.error('--out 이 필요함'); process.exit(2); }
  const r = await pullViews({file: out, url: arg('--url') ?? VIEW_URL});
  console.log(r.ok ? `오후 단추 — 받은 날 ${r.got} · 적은 날 ${r.n}${r.changed ? ' · 새로 적음' : ' · 그대로'}` : `오후 단추 받기 못 함(${r.why}) — 적어 둔 것 그대로 · 적은 날 ${r.n}`);
}
