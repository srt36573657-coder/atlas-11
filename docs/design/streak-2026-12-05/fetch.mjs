// 코스피 · 코스닥 날마다 값 받기(주문 1205-1249 · 사장님 2026-12-05(서울) 12:49 「지난 6개월 동안 코스닥 코스피를 합쳐가지고 … 오를 때는 며칠 오르고 하락 할 때는 며칠 하락 하는지 그 평균을 내 봐 …」 · 12:53 「응」)
//   깃허브 일꾼에서만 돎(이 방의 바깥 길은 막혀 있음) — 같은 지수를 서로 다른 곳에서 받아 맞대기용으로 따로따로 적음
//   ① 네이버 증권 siseJson(일봉 · 두 주소) ② 야후 차트 v8(1d · 2y) ③ 한국거래소 정보데이터시스템(전체지수 시세 · 되면) ④ 네이버 모바일 지수 값(되면)
//   비밀 값 없음 · 사이트에 쓰지 않음 · main 에 쓰지 않음(가지 streak-data-1205-<번호> 하나만)
import fs from 'node:fs';
import path from 'node:path';

const arg = k => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : null; };
const OUT = arg('out') ?? 'out', FROM = arg('from') ?? '20250101', TO = arg('to') ?? '20261205';
fs.mkdirSync(path.join(OUT, 'raw'), {recursive: true});
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function req(url, opt = {}, tries = 5) {
  let last = {status: 0, text: '', headers: {}};
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, {...opt, headers: {'User-Agent': UA, Accept: '*/*', ...(opt.headers ?? {})}, signal: AbortSignal.timeout(25000)});
      last = {status: r.status, text: await r.text(), headers: Object.fromEntries(r.headers.entries()), cookie: r.headers.getSetCookie?.() ?? []};
      if (r.status === 429 || r.status >= 500) { await sleep(2500 * (i + 1)); continue; }
      return last;
    } catch (e) { last = {status: 0, text: String(e), headers: {}}; await sleep(2000 * (i + 1)); }
  }
  return last;
}
const iso = s => { const t = String(s).replace(/[^0-9]/g, ''); return t.length >= 8 ? `${t.slice(0, 4)}-${t.slice(4, 6)}-${t.slice(6, 8)}` : null; };
const num = s => { const v = Number(String(s ?? '').replace(/,/g, '')); return Number.isFinite(v) ? v : null; };
const save = (name, text) => fs.writeFileSync(path.join(OUT, 'raw', name), text);
const res = {schema: 'streak-index-1', order: '1205-1249', at: new Date().toISOString(), from: FROM, to: TO, src: {}, rows: {}};

// ① 네이버 siseJson — [['날짜','시가','고가','저가','종가','거래량','외국인소진율'], ['20250102', …], …]
function naverRows(text) {
  const out = [];
  for (const m of text.matchAll(/\[\s*"(\d{8})"\s*,([^\]]*)\]/g)) {
    const f = m[2].split(',').map(x => x.trim().replace(/"/g, ''));
    out.push({date: iso(m[1]), open: num(f[0]), high: num(f[1]), low: num(f[2]), close: num(f[3]), volume: num(f[4])});
  }
  return out;
}
for (const sym of ['KOSPI', 'KOSDAQ']) {
  for (const [host, key] of [['https://api.finance.naver.com/siseJson.naver', 'naver'], ['https://fchart.stock.naver.com/siseJson.nhn', 'naver2']]) {
    const r = await req(`${host}?symbol=${sym}&requestType=1&startTime=${FROM}&endTime=${TO}&timeframe=day`);
    save(`${key}-${sym}.txt`, r.text);
    const rows = r.status === 200 ? naverRows(r.text) : [];
    res.src[`${key}:${sym}`] = {url: `${host}?symbol=${sym}&requestType=1&startTime=${FROM}&endTime=${TO}&timeframe=day`, status: r.status, n: rows.length, first: rows[0]?.date ?? null, last: rows.at(-1)?.date ?? null};
    res.rows[`${key}:${sym}`] = rows;
    await sleep(600);
  }
}

// ② 야후 차트 v8 — 1d · 2y(서울 시각 날짜로 바꿈)
for (const [sym, name] of [['^KS11', 'KOSPI'], ['^KQ11', 'KOSDAQ']]) {
  let rows = [], st = 0, url = '';
  for (const host of ['query1.finance.yahoo.com', 'query2.finance.yahoo.com']) {
    url = `https://${host}/v8/finance/chart/${encodeURIComponent(sym)}?range=2y&interval=1d&includePrePost=false`;
    const r = await req(url, {headers: {Accept: 'application/json'}});
    st = r.status; save(`yahoo-${name}.json`, r.text);
    if (r.status !== 200) continue;
    try {
      const R = JSON.parse(r.text)?.chart?.result?.[0], q = R?.indicators?.quote?.[0] ?? {};
      rows = (R?.timestamp ?? []).map((t, i) => ({date: new Date((t + 9 * 3600) * 1000).toISOString().slice(0, 10), open: q.open?.[i] ?? null, high: q.high?.[i] ?? null, low: q.low?.[i] ?? null, close: q.close?.[i] ?? null, volume: q.volume?.[i] ?? null}));
      break;
    } catch {}
  }
  res.src[`yahoo:${name}`] = {url, status: st, n: rows.length, first: rows[0]?.date ?? null, last: rows.at(-1)?.date ?? null, nullClose: rows.filter(x => x.close == null).map(x => x.date)};
  res.rows[`yahoo:${name}`] = rows;
  await sleep(600);
}

// ③ 한국거래소 정보데이터시스템 — 전체지수 시세(되면 · 안 되면 까닭만 적음)
{
  const ref = 'https://data.krx.co.kr/contents/MDC/MDI/mdiLoader/index.cmd?menuId=MDC0201010105';
  const p = await req(ref, {}, 2);
  const cookie = (p.cookie ?? []).map(c => c.split(';')[0]).join('; ');
  for (const [name, idx, nm] of [['KOSPI', '1', '코스피'], ['KOSDAQ', '2', '코스닥']]) {
    const body = new URLSearchParams({bld: 'dbms/MDC/STAT/standard/MDCSTAT00301', locale: 'ko_KR', tboxindIdx_finder_equidx0_1: nm, indIdx: idx, indIdx2: '001',
      codeNmindIdx_finder_equidx0_1: nm, param1indIdx_finder_equidx0_1: '', strtDd: FROM, endDd: TO, share: '2', money: '3', csvxls_isNo: 'false'});
    const r = await req('https://data.krx.co.kr/comm/bldAttendant/getJsonData.cmd', {method: 'POST', body: body.toString(),
      headers: {'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', Referer: ref, Origin: 'https://data.krx.co.kr', 'X-Requested-With': 'XMLHttpRequest', ...(cookie ? {Cookie: cookie} : {})}}, 3);
    save(`krx-${name}.json`, r.text);
    let rows = [];
    try {
      const J = JSON.parse(r.text), L = J.output ?? J.OutBlock_1 ?? J.block1 ?? [];
      rows = L.map(o => ({date: iso(o.TRD_DD), open: num(o.OPNPRC_IDX), high: num(o.HGPRC_IDX), low: num(o.LWPRC_IDX), close: num(o.CLSPRC_IDX), volume: num(o.ACC_TRDVOL)})).filter(x => x.date).sort((a, b) => a.date.localeCompare(b.date));
    } catch {}
    res.src[`krx:${name}`] = {url: 'https://data.krx.co.kr/comm/bldAttendant/getJsonData.cmd (MDCSTAT00301 · 전체지수 시세)', status: r.status, n: rows.length, first: rows[0]?.date ?? null, last: rows.at(-1)?.date ?? null, head: r.text.slice(0, 160)};
    res.rows[`krx:${name}`] = rows;
    await sleep(800);
  }
}

// ④ 네이버 모바일 지수 값(되면) — 한 쪽 60줄 · 날짜 거꾸로
for (const name of ['KOSPI', 'KOSDAQ']) {
  const rows = []; let st = 0;
  for (let page = 1; page <= 12; page++) {
    const r = await req(`https://m.stock.naver.com/api/index/${name}/price?pageSize=60&page=${page}`, {headers: {Accept: 'application/json'}}, 3);
    st = r.status; if (page === 1) save(`naverm-${name}-p1.json`, r.text);
    if (r.status !== 200) break;
    let L = [];
    try { L = JSON.parse(r.text); } catch { break; }
    if (!Array.isArray(L) || !L.length) break;
    for (const o of L) rows.push({date: iso(o.localTradedAt), open: num(o.openPrice), high: num(o.highPrice), low: num(o.lowPrice), close: num(o.closePrice)});
    if (rows.at(-1)?.date && rows.at(-1).date < iso(FROM)) break;
    await sleep(400);
  }
  rows.sort((a, b) => a.date.localeCompare(b.date));
  res.src[`naverm:${name}`] = {url: `https://m.stock.naver.com/api/index/${name}/price?pageSize=60&page=N`, status: st, n: rows.length, first: rows[0]?.date ?? null, last: rows.at(-1)?.date ?? null};
  res.rows[`naverm:${name}`] = rows;
}

fs.writeFileSync(path.join(OUT, 'index-daily.json'), JSON.stringify(res));
fs.writeFileSync(path.join(OUT, 'summary.json'), JSON.stringify({at: res.at, src: res.src}, null, 1));
console.log(JSON.stringify(Object.fromEntries(Object.entries(res.src).map(([k, v]) => [k, [v.status, v.n, v.first, v.last]]))));
