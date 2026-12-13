// 쪽 검사 공통 — 자료 다시 받기 · 화면 다시 열기 · 옛 쪽 · 새 쪽 시간 재기(2026-10-17 21:10 고도리 하나로 묶은 명령문 [1] 8 · 9 · 일꾼 G)
//   까닭(지금 사이트 검사에서 실패 셋 — en · range · rivals): 실행기에서 aaa7377.com 을 세게 두드리면(rivals 가 회사 파일 2,557개를 24개씩 4초 안에 받음)
//   그 실행기의 요청이 몇 분 동안 끊기거나 늦음 → 「fetch failed」 · 「자료를 못 받음」 · 회사 파일 수백 개 「자료 없음」 · 그다음 열 곳 남짓 「다 그리지 못함」(net::ERR_TIMED_OUT)
//   (같은 검사를 올리기 전 검사 — 실행기 안 시험 서버 — 로 돌리면 실패 0 · 2026-10-17 네 번 모두 같은 꼴)
//   그래서 ① 한꺼번에 두드리지 않고(pool) ② 자료 받기는 망 탈에만 기다렸다 다시(fetchJSON) ③ 화면은 망 탈이 있었던 열기를 믿지 않고 새로 고쳐 다시(settle)
//   — 망 탈이 아닌 실패(404 · 잘못 그림 · 망 탈 없이 못 그림)는 지금과 똑같이 실패 · 망 탈이 3분 넘게 이어지면 「망 막힘」 실패(조용히 넘기지 않음)
//   ④ 옛 쪽(/atlas/) · 새 쪽(/next/) 여는 데 쓴 초를 셈(timer) — 결과 파일 time = {old, new, wall, oldPct, oldShare}
const sleep = ms => new Promise(r => setTimeout(r, ms));
const jitter = ms => Math.round(ms * (0.75 + Math.random() * 0.5));
const LOCAL = /^https?:\/\/(127\.0\.0\.1|localhost|\[::1\])(:\d+)?(\/|$)/i;
/** 이 검사가 실제 사이트(원격)를 보나 — 시험 서버(127.0.0.1)면 한꺼번에 받아도 됨 */
export const isRemote = base => !LOCAL.test(String(base));

/** 받기 셈(결과 파일 net) — 다시 받은 수 · 기다린 초 · 까닭 */
export const NET = {req: 0, retry: 0, waitMs: 0, why: {}, page: {retry: 0, waitMs: 0, blocked: 0, why: {}}, downSince: null, cut: 0};
/** 실제 사이트 막힘이 길게 이어지면 더 기다리지 않음 — 받은 것(자료 · 화면)이 하나도 없이 5분이 넘으면 다시 받기 · 다시 열기를 그만두고 바로 「망 막힘」 실패
 *  (2026-10-20 실제 사이트 큰 시험: 한 작업 안의 쪽 넷이 「결과 없음」 — 작업 시간 75분을 넘김. 회사 파일 2,557개 · 화면 수천 개가 저마다 2분 30초 · 3분씩 기다리면 몇 시간이 됨)
 *  막힘이 풀려 하나라도 받으면 다시 처음처럼 기다렸다 받음 · 시험 서버(127.0.0.1)는 셈 밖 · NET_DOWN_MS 로 바꿀 수 있음(검사 자체 시험) */
export const DOWN_MS = Number(process.env.NET_DOWN_MS) > 0 ? Number(process.env.NET_DOWN_MS) : 300000;
const upNow = () => { NET.downSince = null; };
const downNow = () => { NET.downSince ??= Date.now(); };
/** 막힘이 DOWN_MS 넘게 이어지는 중인가(원격만) — 돌려줌 = 이어진 분(아니면 0) */
export const longDown = remote => (remote && NET.downSince != null && Date.now() - NET.downSince > DOWN_MS ? Math.max(1, Math.round((Date.now() - NET.downSince) / 60000)) : 0);
export const netSummary = () => ({req: NET.req, retry: NET.retry, waitSec: Math.round(NET.waitMs / 1000), why: NET.why, cut: NET.cut,
  page: {retry: NET.page.retry, waitSec: Math.round(NET.page.waitMs / 1000), blocked: NET.page.blocked, why: NET.page.why}});
const note = (o, k) => { o[k] = (o[k] || 0) + 1; };

/**
 * 자료 받기 — 한 번에 20초 · 망 끊김(fetch failed · 시간 넘음 · 몸이 끊김) · 429 · 5xx · 실제 사이트의 403 이면 1 · 2 · 4 · 8 · 16 · 30초(흔들기 ±25% · Retry-After 따름) 뒤 다시 · 모두 2분 30초 안
 * 막힘이 DOWN_MS(5분) 넘게 이어지면 더 기다리지 않고 바로 「망 막힘」 · 그 밖의 답(404 · 시험 서버의 403 …)은 다시 받지 않고 바로 Error(label + ' ' + 번호) — 앞과 같은 글(정말 없는 파일은 지금처럼 실패)
 * @param {string} url
 * @param {string} label 실패 글 앞머리(예: 'core.json')
 * @param {{as?: 'json'|'text'|'response', init?: RequestInit, tries?: number, timeout?: number, budget?: number}} [o]
 */
export async function fetchJSON(url, label = url, {as = 'json', init = {}, tries = isRemote(url) ? 12 : 7, timeout = 20000, budget = isRemote(url) ? 300000 : 150000} = {}) { // 실제 사이트는 5분까지(2026-10-20 seven 5/11 chx 「core.json ETIMEDOUT · 7번 받아 봄」 — 그 실행기가 2분 30초 넘게 사이트에 못 닿음 · 막힘 5분이면 DOWN_MS 가 끊음)
  const t0 = Date.now();
  let last = '';
  for (let i = 0; ; i++) {
    NET.req++;
    let wait = jitter(Math.min(30000, 1000 * 2 ** i));
    try {
      const r = await fetch(url, {cache: 'no-store', ...init, signal: AbortSignal.timeout(timeout)});
      if (r.status === 429 || r.status >= 500 || (r.status === 403 && isRemote(url))) { // 실제 사이트 403 = 넷리파이가 세게 두드린 실행기를 잠깐 막음(2026-10-19 · 20 cal 403 · grow 회사 파일 수백 개) — 기다렸다 다시
        last = 'HTTP ' + r.status;
        const ra = Number(r.headers.get('retry-after'));
        if (ra > 0) wait = Math.min(30000, ra * 1000);
        await r.arrayBuffer().catch(() => null);
      } else if (!r.ok) {
        upNow(); const e = Error(label + ' ' + r.status); e.http = r.status; throw e; // 404 같은 보통 답 = 망은 삶
      } else if (as === 'response') { upNow(); return r; }
      else { const out = as === 'text' ? await r.text() : await r.json(); upNow(); return out; } // 몸이 끊기거나 반만 오면(SyntaxError · terminated) 아래에서 다시
    } catch (e) {
      if (e?.http) throw e;
      last = String(e?.cause?.code || e?.name || e?.message || e).slice(0, 60);
    }
    note(NET.why, last); downNow();
    const dn = longDown(isRemote(url));
    if (dn) { NET.cut++; throw Error(`${label} ${last} · 망 막힘(${dn}분 넘게 받은 것 없음 · 더 기다리지 않음)`); }
    if (i + 1 >= tries || Date.now() - t0 + wait > budget) throw Error(`${label} ${last} · ${i + 1}번 받아 봄`);
    NET.retry++; NET.waitMs += wait;
    await sleep(wait);
  }
}

/** 여럿을 n 개씩만(차례 그대로) — 실제 사이트를 한꺼번에 두드리지 않게 */
export async function pool(items, n, fn) {
  const out = new Array(items.length); let k = 0;
  await Promise.all(Array.from({length: Math.max(1, Math.min(n, items.length))}, async () => { while (k < items.length) { const i = k++; out[i] = await fn(items[i], i); } }));
  return out;
}

/* ── 서버 막힘 지킴 ─────────────────────────────────────────────────────────────
 * 주문 1213-1951 — 사장님 2026-12-13(서울) 19:51 「응」 = 「다음으로 큰 시험이 서버 막힘에 걸리지 않게, 막히면 다시 받아 보게 할까요?」
 *   까닭(진짜 사이트 큰 시험 40번 가운데): su 「[390] 화면 오류 0 — Failed to load resource … 403」 여섯 번(12-07 두 번 · 12-09 · 12-12 · 12-13 두 번)
 *     = 쪽 열기 한 번이 넷리파이 확인 쪽(「We are verifying your connection」 · 403)에 걸렸다가 3초 뒤 다시 열어 제대로 뜸 — 걸린 것은 막힌 그 한 번의 오류 줄뿐
 *     · why 「429 makbi-hello.svg」 두 번(12-11 · 12-12) · su ㉕ 다) 검사 자신이 받는 회사 파일 403(12-13 — 같은 판 55 는 같은 파일로 통과)
 *   그래서 이 사이트 · GET · 막힘(403 은 진짜 사이트만 · 429 · 502 · 503 · 504 · 망 끊김)으로 생긴 「Failed to load resource」 줄 하나는 바로 세지 않고 맡아 둠(hold)
 *   → 검사 끝(verify)에 맡은 주소마다 다시 받아 봄(쪽 문서는 그 브라우저가 같은 길을 제대로 받았으면 그것으로) · 다시 받아지면 사이트 잘못이 아님(맡은 수만 결과 파일에)
 *   · 끝까지 안 받아지면 그 주소로 실패(부른 쪽이 적음 — 조용히 넘기지 않음)
 *   맡지 않는 것(지금처럼 바로 셈): 404 · 500 · 다른 곳 · GET 아닌 요청 · 검사가 일부러 막은 요청(abort = net::ERR_FAILED) · 앱이 스스로 낸 오류(pageerror · console.error 글)
 *   · 응답보다 먼저 온 오류 줄(막힘인지 모름 — 셈)
 */
/** 망 끊김(크로미움 requestfailed 글) — 이것만 막힘으로 맡음 */
const NETCUT = /^net::ERR_(CONNECTION_RESET|CONNECTION_CLOSED|CONNECTION_TIMED_OUT|TIMED_OUT|EMPTY_RESPONSE|HTTP2_PROTOCOL_ERROR|HTTP2_PING_FAILED|NETWORK_CHANGED|SSL_PROTOCOL_ERROR)$/;
/** 크로미움 화면 오류 줄 「Failed to load resource: …」 — 번호(403 …) 또는 망 끊김 글 */
const LOADFAIL = /^Failed to load resource: (?:the server responded with a status of (\d{3})\b|(net::ERR_[A-Z0-9_]+))/;
/**
 * @param {string} base 검사하는 사이트(https://aaa7377.com · http://127.0.0.1:8826)
 * @param {{remote?: boolean, fetcher?: (url: string) => Promise<unknown>}} [o] remote = 403 을 막힘으로 볼까(기본: 진짜 사이트만) · fetcher = 끝에 다시 받기(시험용 · 기본 fetchJSON)
 */
export function blockGuard(base, {remote = isRemote(base), fetcher = null, gotoWait = [3000, 6000, 12000]} = {}) {
  const origin = new URL(base).origin;
  const go = {retry: 0, ok: 0, still: 0}; // 쪽 열기(goto)가 막혀 다시 연 수 · 다시 열어 받은 수 · 끝까지 막힌 수(주문 1213-2359)
  const stBlock = s => s === 429 || s === 502 || s === 503 || s === 504 || (s === 403 && remote);
  const keyOf = u => { try { const x = new URL(String(u)); return x.origin === origin ? x.origin + x.pathname + x.search : null; } catch { return null; } }; // # 뺌
  const pathOf = k => k.replace(/\?.*$/, '');
  const bad = new Map(), docOk = new Set(), held = new Map(); // 막힌 주소 → 까닭 · 제대로 받은 쪽 문서 길 · 맡은 주소 → {why, n, where, doc}
  const docBad = new Set(); // 막힌 쪽 문서 주소(쪽 열기)
  const G = {
    remote,
    /** 응답 하나 — 막힘(이 사이트 · GET · 막힘 번호)이면 적고 true · 쪽 문서를 제대로 받았으면 그 길을 적음 */
    blocked(r) {
      const k = keyOf(r.url()); if (!k) return false;
      const s = r.status(), q = r.request(), doc = q.resourceType() === 'document';
      if (s < 400) { if (doc) docOk.add(pathOf(k)); return false; }
      if (!stBlock(s) || q.method() !== 'GET') return false;
      bad.set(k, 'HTTP ' + s); if (doc) docBad.add(k);
      return true;
    },
    /** 끊김 하나 — 이 사이트 · GET · 망 끊김이면 적고 true */
    cut(q) {
      const k = keyOf(q.url()), t = String(q.failure()?.errorText ?? '').trim();
      if (!k || q.method() !== 'GET' || !NETCUT.test(t)) return false;
      bad.set(k, t); if (q.resourceType() === 'document') docBad.add(k);
      return true;
    },
    /** 막힌 응답 자체를 오류로 세던 검사(why — 400 넘는 응답을 화면 오류로 셈)용 — 막힘이면 맡고 true(끝에 다시 받아 봄 · 오류 줄이 오지 않아도) · 아니면 false(지금처럼 셈) */
    take(r) {
      if (!G.blocked(r)) return false;
      const k = keyOf(r.url());
      if (!held.has(k)) held.set(k, {why: bad.get(k), n: 0, where: '', doc: docBad.has(k)});
      return true;
    },
    /** 브라우저 칸(context) 하나를 봄 — newContext 마다 한 번 */
    ctx(c) {
      if (c._bg) return c; c._bg = true;
      c.on('response', r => { G.blocked(r); }); c.on('requestfailed', q => { G.cut(q); });
      const np = c.newPage.bind(c); c.newPage = async (...a) => G.page(await np(...a)); // 새 쪽마다 막힌 쪽 열기 다시 열기(page)
      return c;
    },
    /**
     * 쪽 하나 — 쪽 열기(goto)가 막힌 답(이 사이트 · GET · 막힘 번호 · 넷리파이 확인 쪽 403 같은 것)을 받으면 3 · 6 · 12초 쉬고 그 쪽을 다시 엶(reload · 세 번까지)
     *   (주문 1213-2359 — su 는 open() 이 3초 뒤 다시 열어 늘 제대로 떴음 · 그 길을 모든 검사의 쪽 열기에) · 그래도 막히면 막힌 답을 그대로 돌려줌(검사는 그대로 실패)
     *   막힌 그 열기의 「Failed to load resource」 줄은 hold 가 맡고 끝에 「다시 열어 받음」으로 셈 · 404 같은 보통 답 · 망 끊김(던짐)은 손대지 않음(settle 이 다룸)
     */
    page(p) {
      if (p._bg) return p; p._bg = true;
      const g0 = p.goto.bind(p);
      p.goto = async (url, o) => {
        let r = await g0(url, o);
        for (let i = 0; r && G.docBlocked(r) && i < gotoWait.length; i++) {
          go.retry++;
          await sleep(jitter(gotoWait[i]));
          // 다시 열기 = reload — 같은 주소(# 까지 같음)로 goto 하면 크로미움은 # 만 바뀐 열기로 보고 문서를 다시 받지 않음(이 상자 진짜 브라우저 시험 · 답 null)
          const r2 = await p.reload({...(o?.waitUntil ? {waitUntil: o.waitUntil} : {}), ...(o?.timeout != null ? {timeout: o.timeout} : {})}).catch(() => null);
          if (!r2) break; // 다시 열기 오류 · 답 없음 — 막힌 답을 그대로 돌려줌(settle · 검사가 다룸)
          r = r2;
          if (!G.docBlocked(r)) go.ok++;
        }
        if (r && G.docBlocked(r)) go.still++;
        return r;
      };
      return p;
    },
    /** 쪽 열기 답이 막힌 답인가 */
    docBlocked(r) { try { return !!keyOf(r.url()) && stBlock(r.status()) && r.request().method() === 'GET'; } catch { return false; } },
    /** 화면 오류 줄 하나 — 위 막힘으로 생긴 「Failed to load resource」 한 줄이면 맡고 true(부른 쪽은 세지 않음) · 아니면 false(지금처럼 셈) */
    hold(m) {
      if (m?.type?.() !== 'error') return false;
      const x = LOADFAIL.exec(String(m.text?.() ?? '')); if (!x) return false;
      const k = keyOf(m.location?.()?.url ?? ''); if (!k) return false;
      const why = bad.get(k); if (!why || why !== (x[1] ? 'HTTP ' + x[1] : x[2])) return false;
      const h = held.get(k) ?? {why, n: 0, where: '', doc: docBad.has(k)}; h.n++;
      if (!h.where) { try { h.where = String(m.page?.()?.url?.() ?? '').slice(0, 120); } catch { /* 닫힌 쪽 */ } }
      held.set(k, h);
      return true;
    },
    /**
     * 화면 오류(pageerror) 하나 — 막힌 모듈 파일 때문에 「Failed to fetch dynamically imported module: 주소」가 난 것이면 맡고 true(주문 1213-2359 — 12-06 진짜 사이트 큰 시험 grow 「429」 + 이 줄 셋)
     *   주소가 막힘으로 적힌 것일 때만 · 그 밖(404 모듈 · 앱 오류)은 false(지금처럼 셈) · 끝에 그 주소를 다시 받아 봄
     */
    holdErr(e) {
      const x = /Failed to fetch dynamically imported module: (\S+)/.exec(String(e?.message ?? e ?? '')); if (!x) return false;
      const k = keyOf(x[1]); if (!k || !bad.has(k)) return false;
      const h = held.get(k) ?? {why: bad.get(k), n: 0, where: '', doc: docBad.has(k)}; h.n++; held.set(k, h);
      return true;
    },
    /** 맡은 수(지금까지) */
    get heldN() { return held.size; },
    /**
     * 끝 — 맡은 주소마다 다시 받아 봄 · 쪽 문서는 그 브라우저가 같은 길(? 뺌)을 제대로 받았으면 그것으로 · 모두 total 안(넘으면 남은 것은 실패로)
     * @returns {Promise<{n: number, lines: number, ok: string[][], bad: string[][], sec: number}>}
     */
    async verify({tries = remote ? 6 : 3, budget = remote ? 90000 : 15000, total = remote ? 240000 : 60000, n = 2} = {}) {
      const t0 = Date.now(), ok = [], no = [];
      const get = fetcher ?? (u => fetchJSON(u, u, {as: 'text', tries, budget}));
      await pool([...held.keys()], n, async k => {
        const h = held.get(k), short = k.slice(origin.length);
        if (h.doc && docOk.has(pathOf(k))) { ok.push([short, h.why + ' → 다시 열어 받음']); return; }
        if (Date.now() - t0 > total) { no.push([short, h.why + ' → 시간이 모자라 다시 받아 보지 못함']); return; }
        try { await get(k); ok.push([short, h.why + ' → 다시 받음']); } catch (e) { no.push([short, h.why + ' → ' + String(e?.message ?? e).replace(origin, '').slice(0, 140)]); }
      });
      return {n: held.size, lines: [...held.values()].reduce((a, h) => a + h.n, 0), ok, bad: no, sec: Math.round((Date.now() - t0) / 1000)};
    },
    /** 결과 파일 몫 — 막힌 응답 수 · 맡은 주소 수 · 다시 받은 수 · 못 받은 것(앞 다섯) */
    summary(V) { return {blocked: bad.size, held: V?.n ?? held.size, lines: V?.lines ?? null, ok: V?.ok?.length ?? null, bad: V?.bad?.slice(0, 5) ?? null, sample: V?.ok?.slice(0, 5) ?? null, sec: V?.sec ?? null, goto: {...go}}; },
  };
  return G;
}
/**
 * 브라우저 하나에 서버 막힘 지킴을 씌움(주문 1213-2359 — 큰 시험 모든 쪽 검사) — 새 칸(newContext · newPage)마다 G.ctx · 새 쪽마다 G.page
 *   부른 쪽이 할 일: 화면 오류 줄 셈에 G.hold(m) · 화면 오류(pageerror)에 G.holdErr(e) · 400 넘는 응답을 오류로 세면 G.take(r) · 끝에 G.verify() 뒤 못 받은 것이 있으면 실패
 * @returns {ReturnType<typeof blockGuard>}
 */
export function guard(browser, base, o) {
  const G = blockGuard(base, o);
  const nc = browser.newContext.bind(browser); browser.newContext = async (...a) => G.ctx(await nc(...a));
  if (typeof browser.newPage === 'function') { const bp = browser.newPage.bind(browser); browser.newPage = async (...a) => { const p = await bp(...a); G.ctx(p.context()); return G.page(p); }; }
  return G;
}
/** 끝 — 맡은 것을 다시 받아 보고 못 받은 것이 있으면 fail(이름, 까닭) 한 번 · 결과 파일 몫(net.block)을 돌려줌(주문 1213-2359) */
export async function guardEnd(G, fail, label = '서버 막힘 — 막혀서 맡아 둔 파일을 끝에 다시 받아 봄(주문 1213-2359)') {
  const V = await G.verify();
  if (V.bad.length) fail(label, `맡은 ${V.n}개 가운데 못 받은 ${V.bad.length}개 — ` + V.bad.slice(0, 3).map(x => x.join(' ')).join(' / '));
  return G.summary(V);
}

/**
 * 화면 망 지킴 — 이 사이트로 가는 요청 가운데 망 탈(끊김 · 시간 넘음 · 429 · 5xx)을 셈 · 오래 걸려 있는 요청(멈춤)을 앎
 * 셈 밖: 다른 곳 요청 · 404 같은 보통 답 · 길을 바꿔 그만둔 요청(ERR_ABORTED) · 검사가 일부러 막은 요청(p.route · 이 칸에서는 쓰지 않음)
 */
export function watch(p, base) {
  const origin = new URL(base).origin, pend = new Map();
  const net = p._net = {n: 0, last: '', pend};
  const mine = u => u.startsWith(origin), KEEP = new Set(['document', 'script', 'stylesheet', 'fetch', 'xhr', 'image', 'font']); // 영상(media) 같은 긴 받기는 멈춤 셈 밖
  p.on('request', rq => { if (mine(rq.url()) && KEEP.has(rq.resourceType())) pend.set(rq, Date.now()); });
  p.on('requestfinished', rq => { pend.delete(rq); });
  p.on('requestfailed', rq => {
    pend.delete(rq);
    const t = rq.failure()?.errorText || '';
    if (!mine(rq.url()) || /ERR_ABORTED/.test(t)) return;
    net.n++; net.last = t + ' ' + rq.url().slice(origin.length, origin.length + 70);
  });
  const remote = net.remote = isRemote(base);
  p.on('response', rs => { const s = rs.status(); if ((s === 429 || s >= 500 || (s === 403 && remote)) && mine(rs.url())) { net.n++; net.last = 'HTTP ' + s + ' ' + rs.url().slice(origin.length, origin.length + 70); } });
  return p;
}
/** 지금 15초 넘게 답이 없는 이 사이트 요청 수 */
const stalled = p => { let n = 0; const now = Date.now(); for (const t of p._net?.pend?.values() ?? []) if (now - t > 15000) n++; return n; };

/** 망 탈로 열기에 실패해 크로미움 오류 쪽(chrome-error://)에 머문 화면인가 — 이때 주소만 바꿔서는 아무것도 열리지 않음 */
const dead = p => /^chrome-error:/.test(p.url());
const NETERR = /net::ERR_|ERR_(CONNECTION|TIMED_OUT|NAME|NETWORK|EMPTY_RESPONSE|HTTP2|SSL)|Navigation timeout|Timeout \d+ms exceeded/;
/** 열던 화면이 그사이 다시 열려 끊김 — 망 탈로 다시 연(reload) 것이 늦게 붙거나 · 옛 앱이 스스로 다시 열 때(2026-10-20 seven 5/11 rivals 「Execution context was destroyed」 로 멈춤) · 망 탈처럼 기다렸다 다시 */
const CUT = /Execution context was destroyed|frame was detached/;
/**
 * 화면 열기 — attempt(k) 가 true(다 그림)를 내고 그동안 망 탈이 없으면 끝
 *   망 탈이 있었으면(못 받은 자료로 「?」를 그렸을 수 있음 · 앱은 못 받은 자료를 15초 · 쪽 모듈은 끝까지 기억) 이 열기를 믿지 않고
 *   2 · 5 · 10 · 20 · 30초 기다렸다 마지막 바른 주소로 새로 열어(앱이 기억한 실패를 지움) 다시 엶 · 그 열기의 화면 오류 줄(받기 실패)은 지움
 *   못 그렸는데 15초 넘게 답 없는 요청이 걸려 있으면(net::ERR_TIMED_OUT 전) · 화면이 크로미움 오류 쪽이면 · 열기가 망 오류로 멈추면 그것도 망 탈
 *   (2026-10-17 흉내 시험: 새로 열기가 망 탈에 걸려 오류 쪽에 머물자 그 뒤 모든 회사가 「다 그리지 못함」 — 오류 쪽이면 attempt 를 부르지 않고 다시 엶)
 *   망 탈 없이 못 그리면 false(앞과 같은 실패 — 부른 쪽이 「다 그리지 못함」 등) · 망 탈이 budget(3분) 넘게 이어지면 fail('망 막힘', what) 뒤 null
 * @returns {Promise<boolean|null>} true = 깨끗이 다 그림 · false = 망 탈 없이 못 그림 · null = 망 막힘(이미 실패로 적음)
 */
export async function settle(p, attempt, {what = '', fail = null, budget = 180000} = {}) {
  const t0 = Date.now();
  let good = dead(p) ? null : p.url(); // 다시 열 곳 — 마지막으로 제대로 열린 주소(처음 열기 전이면 about:blank — 그때는 attempt 가 엶)
  let n0 = p._net?.n ?? 0; // 망 탈 셈의 시작 — 다시 열기(reload) 앞에서 잡음: 다시 연 문서가 503 · 끊김이면 그 바퀴의 망 탈로 셈(앱 없는 「busy」 쪽에서 주소만 바꾸다 「다 그리지 못함」이 된 일 · 흉내 시험)
  for (let k = 0; ; k++) {
    let why = '', ok = false, bad = 0, stuck = 0;
    if (dead(p) && good) why = '오류 쪽'; // 돌아갈 주소가 있으면 먼저 그리로(아래) — 없으면(처음 열기) attempt 가 엶
    else if (k > 0 && (p._net?.n ?? 0) > n0) { bad = p._net.n - n0; why = '다시 열기 망 탈'; } // 다시 연 것부터 망 탈 — 그 쪽에서 attempt 를 부르지 않고 또 기다림
    else {
      const e0 = p._errs?.length ?? 0;
      try { ok = await attempt(k); } catch (e) { const m = String(e?.message); if (!NETERR.test(m) && !CUT.test(m) && !dead(p)) throw e; why = m.match(NETERR)?.[0] ?? (CUT.test(m) ? '열기 끊김' : '열기 오류'); if (CUT.test(m)) await p.waitForLoadState('domcontentloaded', {timeout: 30000}).catch(() => null); }
      bad = (p._net?.n ?? 0) - n0; stuck = ok ? 0 : stalled(p);
      if (!why && !bad && !stuck && !dead(p)) { upNow(); return !!ok; }
      why ||= dead(p) ? '오류 쪽' : bad ? (p._net.last.replace(/ \/.*$/, '') || '망 탈') : '답 없는 요청';
      if (p._errs) p._errs.length = e0; // 망 탈 때 쌓인 「Failed to load resource」 · 그 열기의 화면 오류는 다시 연 열기로 판정
      if (!dead(p) && !/^about:blank/.test(p.url())) good = p.url();
    }
    note(NET.page.why, why); downNow();
    if (process.env.NET_DEBUG) console.error(`[settle] ${what} 번 ${k} ok=${ok} bad=${bad} stuck=${stuck} ${why} ${p._net?.last ?? ''} ${Math.round((Date.now() - t0) / 1000)}s`);
    const wait = jitter([2000, 5000, 10000, 20000, 30000][Math.min(k, 4)]), dn = longDown(!!p._net?.remote);
    if (dn || Date.now() - t0 + wait > budget) {
      if (dn) NET.cut++;
      NET.page.blocked++;
      if (fail) fail('망 막힘', `${what} · ${Math.round((Date.now() - t0) / 1000)}초 동안 ${k + 1}번 열어 봄${dn ? ` · ${dn}분 넘게 받은 것 없음(더 기다리지 않음)` : ''} · ${why} ${p._net?.last ?? ''}`.trim());
      return null;
    }
    NET.page.retry++; NET.page.waitMs += wait;
    await sleep(wait);
    n0 = p._net?.n ?? 0;
    // 새로 엶 — 앱이 기억한 실패를 지움 · 살아 있는 화면은 reload(같은 주소 goto 는 # 만 같아 새로 열리지 않음) · 오류 쪽이면 마지막 바른 주소로 goto(실패하면 다음 바퀴가 다시)
    if (!dead(p)) await p.reload({waitUntil: 'domcontentloaded', timeout: 30000}).catch(() => null);
    else if (good && !/^about:blank/.test(good)) await p.goto(good, {waitUntil: 'domcontentloaded', timeout: 30000}).catch(() => null);
  }
}

/** 화면이 쓰는 모양 파일(link stylesheet)이 다 붙을 때까지(실제 사이트에서 쪽 모듈 .css 가 늦게 와 누르는 자리를 23px 로 잰 일 — #/info) · 못 붙은 것 목록(없으면 []) */
export async function stylesReady(p, timeout = 15000) {
  const ok = await p.waitForFunction(() => [...document.querySelectorAll('link[rel="stylesheet"]')].every(l => l.sheet), null, {timeout}).then(() => true, () => false);
  return ok ? [] : p.evaluate(() => [...document.querySelectorAll('link[rel="stylesheet"]')].filter(l => !l.sheet).map(l => l.getAttribute('href')));
}

/**
 * 옛 쪽 · 새 쪽 시간 — tm.old(fn) · tm.new(fn) 으로 감싼 때를 셈(둘을 함께 열면 겹친 때도 제 몫으로 셈)
 * get() → {old, new, wall(초), oldPct = 옛 쪽 ÷ 검사 전체, oldShare = 옛 쪽 ÷ (옛 + 새)}
 */
export function timer(t0 = Date.now()) {
  const T = {old: 0, new: 0, nOld: 0, nNew: 0};
  const wrap = k => async fn => { const s = Date.now(); try { return await fn(); } finally { T[k] += Date.now() - s; T[k === 'old' ? 'nOld' : 'nNew']++; } };
  return {old: wrap('old'), new: wrap('new'), raw: T,
    get() { const wall = Date.now() - t0, r = x => Math.round(x / 100) / 10;
      return {old: r(T.old), new: r(T.new), wall: r(wall), opensOld: T.nOld, opensNew: T.nNew, oldPct: wall ? Math.round(T.old / wall * 1000) / 10 : 0, oldShare: T.old + T.new ? Math.round(T.old / (T.old + T.new) * 1000) / 10 : 0}; }};
}
/** 화면 하나의 일(goto · evaluate · waitForFunction · click …)에 쓴 때를 tm 의 옛 쪽 · 새 쪽 몫으로 셈 — side = 'old' | 'new' | null(그때 주소로: /atlas/ = 옛 쪽) */
export function timePage(p, tm, side = null) {
  for (const k of ['goto', 'reload', 'evaluate', 'waitForFunction', 'waitForSelector', 'waitForTimeout', 'click', 'textContent']) {
    const f = p[k].bind(p);
    p[k] = (...a) => tm[side ?? (/\/atlas\//.test(k === 'goto' ? String(a[0]) : p.url()) ? 'old' : 'new')](() => f(...a)); // goto 는 갈 주소로
  }
  return p;
}
