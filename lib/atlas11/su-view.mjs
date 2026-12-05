/**
 * 손자병법 · 오후 단추 셋(주문 1205-2005 · 사장님 2026-12-05(서울) 20:05 「내가 오후 3시에 매수 버튼을 클릭하개 만들어 요즘 상승할곳이냐 횡보할것이냐 하락 것이냐를 …」 · 20:09 「응」
 *   — docs/design/view-2026-12-05/order-2005.txt) — 서버 쪽 셈 한 곳(넷리파이 함수 functions/atlas11/suview.mjs 가 부름 · 경로 /api/su-view · /api/su-view/*)
 *   한 줄: 장날 오후 2시 ~ 3시 20분(한국 시각)에 사장님이 「오를 것 같다(up) · 옆으로 갈 것 같다(flat) · 내릴 것 같다(down)」 가운데 하나를 누름 → 그날 것으로 적음(그날 마지막으로 누른 것)
 *   · 쓰기 = 사장님 열쇠(머리글 x-atlas-owner · invite.mjs ownerKeyOk — 편지 여는 밤과 같은 열쇠 · 같은 해시) · 읽기 = 누구나(날마다 고른 것 · 누른 때만 · 열쇠 · 기기 표시 없음)
 *   · 정산(su21_settle.mjs)은 올리기 작업(atlas11-site)이 셈 전에 이 읽기로 받아 reports/atlas11/su21/view.json 에 적은 것을 씀 — 깃허브 열쇠는 사이트에 없음
 * 이 파일은 넷리파이에 묶이지 않는다: 저장소(store)는 get · setJSON 둘만 씀(시험은 메모리 저장소 — letter.mjs memoryStore)
 * 저장소 열쇠: views — {schema, days: {날: {v, at}}}(두는 기간 400일 · 지난 것은 쓸 때 지움)
 */
import {ownerKeyOk, OWNER_KEY_SHA256} from './invite.mjs';

export const SU_VIEW_SCHEMA = 'su-view-1';
export const SU_VIEW_STORE = 'su-view-v1';
/** 단추 셋 · 열리는 때(한국 시각 · 장날 월 ~ 금) · 두는 날 */
export const VIEWS = Object.freeze(['up', 'flat', 'down']);
export const WINDOW = Object.freeze({open: '14:00', close: '15:20', keepDays: 400});

const KST = 9 * 3600e3;
const HEAD = {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow, noarchive', 'Referrer-Policy': 'no-referrer', 'X-Content-Type-Options': 'nosniff'};
const json = (status, body) => new Response(JSON.stringify(body), {status, headers: HEAD});
const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** 한국 시각 — {day: 'YYYY-MM-DD', hm: 'HH:MM', wd: 0(일) ~ 6(토)} */
export function seoulNow(ms) {
  const d = new Date(ms + KST), iso = d.toISOString();
  return {day: iso.slice(0, 10), hm: iso.slice(11, 16), wd: d.getUTCDay()};
}
/** 지금 단추가 열렸나 — 월 ~ 금 · 14:00 이상 15:20 이하 */
export const isOpen = t => t.wd >= 1 && t.wd <= 5 && t.hm >= WINDOW.open && t.hm <= WINDOW.close;
/** 저장된 꼴을 고름 — 날 꼴 · 단추 셋 · 누른 때 글만 · 지난 것(keepDays 넘음) 뺌 */
export function cleanViews(x, today = null) {
  const out = {};
  const days = x && typeof x === 'object' && x.days && typeof x.days === 'object' && !Array.isArray(x.days) ? x.days : {};
  const lo = today ? new Date(Date.parse(today + 'T00:00:00Z') - WINDOW.keepDays * 864e5).toISOString().slice(0, 10) : '';
  for (const d of Object.keys(days).sort()) {
    const r = days[d];
    if (!DAY.test(d) || d < lo || !r || !VIEWS.includes(r.v) || typeof r.at !== 'string') continue;
    out[d] = {v: r.v, at: r.at.slice(0, 40)};
  }
  return out;
}
const readViews = async store => { try { return cleanViews(await store.get('views', {type: 'json'})); } catch { return {}; } };
/** 올리기 작업이 받아 적는 파일(reports/atlas11/su21/view.json)에 사이트에서 받은 것을 더함 — 같은 날은 사이트 것(그날 마지막으로 누른 것) · 사이트에 없는 날은 적어 둔 것 그대로(지우지 않음)
 *  → {schema, days} · 받은 것이 깨졌으면 적어 둔 것 그대로 */
export function mergeViews(local, remote) {
  const a = cleanViews(local), b = cleanViews(remote);
  const days = {...a, ...b};
  return {schema: SU_VIEW_SCHEMA, days: Object.fromEntries(Object.keys(days).sort().map(d => [d, days[d]]))};
}

/** /api/su-view — GET(누구나: 날마다 고른 것 · 지금 열렸나) · GET /me(사장님 열쇠 맞나) · POST {v}(사장님 열쇠 · 열린 때만) */
export async function handleSuView(req, {store, now = () => new Date(), ownerHash = OWNER_KEY_SHA256} = {}) {
  try {
    const url = new URL(req.url), sub = url.pathname.replace(/^\/api\/su-view\/?/, '').replace(/\/$/, ''), t = seoulNow(now().getTime());
    const owner = ownerKeyOk(req.headers.get('x-atlas-owner'), ownerHash);
    if (req.method === 'GET') {
      if (sub === 'me') return owner ? json(200, {owner: true}) : json(403, {error: 'owner_only'});
      if (sub) return json(404, {error: 'not_found'});
      return json(200, {schema: SU_VIEW_SCHEMA, today: t.day, hm: t.hm, open: isOpen(t), window: {...WINDOW}, days: await readViews(store)});
    }
    if (req.method === 'POST') {
      if (sub) return json(404, {error: 'not_found'});
      if (!owner) return json(403, {error: 'owner_only'});
      const text = await req.text();
      if (text.length > 512) return json(413, {error: 'too_big'});
      let body = null; try { body = JSON.parse(text); } catch { return json(400, {error: 'bad_json'}); }
      const v = body?.v;
      if (!VIEWS.includes(v)) return json(400, {error: 'bad_view'});
      if (!isOpen(t)) return json(409, {error: 'closed', today: t.day, hm: t.hm, window: {...WINDOW}});
      const days = cleanViews({days: await readViews(store)}, t.day);
      days[t.day] = {v, at: now().toISOString()};
      await store.setJSON('views', {schema: SU_VIEW_SCHEMA, days});
      return json(200, {schema: SU_VIEW_SCHEMA, day: t.day, v, at: days[t.day].at, open: true});
    }
    return json(405, {error: 'method'});
  } catch {
    return json(500, {error: 'server'});
  }
}
