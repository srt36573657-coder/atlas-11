/**
 * 손자병법 · 오후 단추 셋(주문 1205-2005 · 사장님 2026-12-05(서울) 20:05 「내가 오후 3시에 매수 버튼을 클릭하개 만들어 요즘 상승할곳이냐 횡보할것이냐 하락 것이냐를 …」 · 20:09 「응」
 *   — docs/design/view-2026-12-05/order-2005.txt) — 서버 쪽 셈 한 곳(넷리파이 함수 functions/atlas11/suview.mjs 가 부름 · 경로 /api/su-view · /api/su-view/*)
 *   한 줄: 장날 오후 2시 ~ 3시 20분(한국 시각)에 사장님이 「오를 것 같다(up) · 옆으로 갈 것 같다(flat) · 내릴 것 같다(down)」 가운데 하나를 누름 → 그날 것으로 적음(그날 마지막으로 누른 것)
 *   · 쓰기 = 단추 비번(머리글 x-atlas-pin · 숫자 네 자리 · viewPinOk — 주문 1206-0359) 또는 옛 사장님 열쇠(머리글 x-atlas-owner · invite.mjs ownerKeyOk — 편지 여는 밤과 같은 열쇠 · 같은 해시)
 *     · 읽기 = 누구나(날마다 고른 것 · 누른 때만 · 비번 · 열쇠 · 기기 표시 없음)
 *   · 정산(su21_settle.mjs)은 올리기 작업(atlas11-site)이 셈 전에 이 읽기로 받아 reports/atlas11/su21/view.json 에 적은 것을 씀 — 깃허브 열쇠는 사이트에 없음
 * 이 파일은 넷리파이에 묶이지 않는다: 저장소(store)는 get · setJSON 둘만 씀(시험은 메모리 저장소 — letter.mjs memoryStore)
 * 저장소 열쇠: views — {schema, days: {날: {v, at}}}(두는 기간 400일 · 지난 것은 쓸 때 지움)
 */
import {createHash, timingSafeEqual} from 'node:crypto';
import {ownerKeyOk, OWNER_KEY_SHA256} from './invite.mjs';

/** 단추 비번(주문 1206-0359 · 사장님 2026-12-06(서울) 03:59 「열쇠 너무 어려워 그냥 비번으로 해 [네 자리 비번]로」 · 04:04 「응」 — docs/design/viewpin-2026-12-06/order-0359.txt)
 *  · 숫자 네 자리 · 비번 숫자는 어디에도 적지 않음 — 여기에는 「VIEW_PIN_SALT + 비번」의 SHA-256 만(넷리파이 함수만 맞대 봄 · 화면 파일에는 지문도 없음)
 *  · 사장님 말씀대로 첫 화면 비번(site/su/su-gate.js)과 같은 수 — 그 비번을 아는 사람은 단추도 누를 수 있음(사장님께 알리고 「응」 · 가벼운 잠금)
 *  · 지문은 첫 화면 지문에서 바로 셈(비번을 치지 않음) · 시험 tests/atlas11/su-viewpin.test.mjs 가 두 지문의 비번이 같은지 따로 찾아 맞댐 */
export const VIEW_PIN_SALT = 'sonja-view-pin-1206:';
export const VIEW_PIN_SHA256 = '46487725dcce7c9b2d9eceb242582d16f23f9852670e2a0f1363bb5ef01c9185';
const PIN = /^\d{4}$/, HEX64 = /^[0-9a-f]{64}$/;
/** 단추 비번이 맞나 — 숫자 네 자리가 아니면 바로 아님 · 같은 길이 해시를 일정 시간 비교 */
export function viewPinOk(pin, hash = VIEW_PIN_SHA256) {
  if (typeof pin !== 'string' || !PIN.test(pin) || typeof hash !== 'string' || !HEX64.test(hash)) return false;
  const a = createHash('sha256').update(VIEW_PIN_SALT + pin, 'utf8').digest(), b = Buffer.from(hash, 'hex');
  return a.length === b.length && timingSafeEqual(a, b);
}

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

/** 업데이트 단추(주문 1214-1007 · 사장님 2026-12-14(서울) 10:07 「업데이트 버튼을 맨 상단에 제가 만들어 줘. 그러면 그 그 업데이트 버튼을면 손자병법에서 업데이트 해야 되는 게 다 업데이트 될 수 있도록 해.」 · 10:18 「응」
 *   — docs/design/update-2026-12-14/order-1007.txt)
 *  · POST /api/su-view/update = 단추 비번 또는 사장님 열쇠 — 「누른 때」(asked)만 적음 · 3분 안에 또 누르면 앞의 것 그대로(again)
 *  · GET /api/su-view/update = 누구나 — {asked} 만(누른 사람 · 기기 · 비번 표시 없음)
 *  · 깃허브 열쇠는 사이트에 없음 — 깃허브 작업 atlas11-su-update(5분마다 · scripts/atlas11/next/su_update.mjs)가 이 읽기로 보고 지금 시장 받기 → 올리기를 누름
 *  저장소 열쇠: update — {schema, asked, n} */
export const UPDATE_SCHEMA = 'su-update-1';
export const UPDATE_AGAIN_MS = 3 * 60e3;
const ISO_Z = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$/;
/** 적어 둔 것 다듬기 — 깨졌으면 {asked: null, n: 0} */
export const cleanAsk = x => (x && typeof x.asked === 'string' && ISO_Z.test(x.asked) && Number.isFinite(Date.parse(x.asked)) ? {asked: x.asked, n: Number.isInteger(x.n) && x.n > 0 ? x.n : 1} : {asked: null, n: 0});
const readAsk = async store => { try { return cleanAsk(await store.get('update', {type: 'json'})); } catch { return cleanAsk(null); } };

/** /api/su-view — GET(누구나: 날마다 고른 것 · 지금 열렸나) · GET /me(단추 비번 또는 사장님 열쇠가 맞나) · POST {v}(단추 비번 또는 사장님 열쇠 · 열린 때만) · GET · POST /update(업데이트 단추 — 주문 1214-1007) */
export async function handleSuView(req, {store, now = () => new Date(), ownerHash = OWNER_KEY_SHA256, pinHash = VIEW_PIN_SHA256} = {}) {
  try {
    const url = new URL(req.url), sub = url.pathname.replace(/^\/api\/su-view\/?/, '').replace(/\/$/, ''), t = seoulNow(now().getTime());
    const owner = viewPinOk(req.headers.get('x-atlas-pin'), pinHash) || ownerKeyOk(req.headers.get('x-atlas-owner'), ownerHash);
    if (req.method === 'GET') {
      if (sub === 'me') return owner ? json(200, {owner: true}) : json(403, {error: 'owner_only'});
      if (sub === 'update') return json(200, {schema: UPDATE_SCHEMA, asked: (await readAsk(store)).asked, now: now().toISOString()}); // 누구나 — 누른 때만
      if (sub) return json(404, {error: 'not_found'});
      return json(200, {schema: SU_VIEW_SCHEMA, today: t.day, hm: t.hm, open: isOpen(t), window: {...WINDOW}, days: await readViews(store)});
    }
    if (req.method === 'POST') {
      if (sub === 'update') { // 업데이트 단추(주문 1214-1007) — 비번 또는 열쇠 · 누른 때만 적음 · 3분 안에 또 누르면 앞의 것 그대로
        if (!owner) return json(403, {error: 'owner_only'});
        const a = await readAsk(store), t0 = now().getTime(), last = a.asked ? Date.parse(a.asked) : NaN;
        if (Number.isFinite(last) && t0 >= last && t0 - last < UPDATE_AGAIN_MS) return json(200, {schema: UPDATE_SCHEMA, asked: a.asked, again: true});
        const asked = now().toISOString();
        await store.setJSON('update', {schema: UPDATE_SCHEMA, asked, n: a.n + 1});
        return json(200, {schema: UPDATE_SCHEMA, asked, again: false});
      }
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
