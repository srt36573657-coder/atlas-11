// 1년 한 시간 값 다시 받기(주문 1205-0655 · 사장님 2026-12-05(서울) 06:55 「13일부터 … 내가 세운 기준 … 이 기준 말고 가장 최고의 … 매수 매도 전략 … 에이전트 100 개가 … 찾아」 · 07:01 「응」) — 바탕은 주문 1204-0421 · 사장님 2026-12-04(서울) 04:21 「지난 1년 동안 … 369개 종목을 다 주사해 … 시초가에 사가지고 … 10시에 … 11시 열두시에 1시에 두시에 3시에 사는 게 가장 유리한 건지 다 조아라 에이전트 100개 … 교차 검증 1000 벌 해」 · 04:34 「응」)
//   깃허브 일꾼에서만 돎(이 방의 바깥 길은 막혀 있음) — 365곳마다 야후 차트 60분 막대(1년) · 1일 막대(1년)를 받아 한 파일(gzip)로
//   비밀 값 없음 · 사이트에 쓰지 않음 · main 에 쓰지 않음(가지 strat-data-1205 하나만) · 코스피 · 코스닥 지수(^KS11 · ^KQ11)도 함께
//   네이버 분 값은 얼마나 옛날까지 주는지 한 회사로만 살핌(probe) — 고르는 데 쓰지 않고 견줌용
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const arg = k => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : null; };
const LIST = JSON.parse(fs.readFileSync(arg('list'), 'utf8')).items, OUT = arg('out') ?? 'out', ONLY = arg('only');
fs.mkdirSync(OUT, {recursive: true});
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function get(url, tries = 6) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, {headers: {'User-Agent': UA, Accept: 'application/json,text/plain,*/*'}, signal: AbortSignal.timeout(20000)});
      if (r.status === 429 || r.status >= 500) { await sleep(3000 * (i + 1)); continue; }
      return {status: r.status, text: await r.text()};
    } catch (e) { await sleep(2000 * (i + 1)); }
  }
  return {status: 0, text: ''};
}
async function chart(sym, interval, range) {
  for (const host of ['query1.finance.yahoo.com', 'query2.finance.yahoo.com']) {
    const r = await get(`https://${host}/v8/finance/chart/${encodeURIComponent(sym)}?range=${range}&interval=${interval}&includePrePost=false`);
    if (r.status !== 200) continue;
    try { const R = JSON.parse(r.text)?.chart?.result?.[0]; if (R && Array.isArray(R.timestamp)) return R; } catch {}
  }
  return null;
}
const r2 = x => (typeof x === 'number' && Number.isFinite(x) ? Math.round(x * 100) / 100 : null);
const pack = R => { const q = R.indicators?.quote?.[0] ?? {}; return {t: R.timestamp, o: (q.open ?? []).map(r2), h: (q.high ?? []).map(r2), l: (q.low ?? []).map(r2), c: (q.close ?? []).map(r2), v: (q.volume ?? []).map(x => (Number.isFinite(x) ? x : null)), tz: R.meta?.exchangeTimezoneName ?? null, off: R.meta?.gmtoffset ?? null}; };

// 네이버 분 값 살피기(한 회사 · 1년 전 하루 · 지난주 하루)
const probe = {};
for (const [k, u] of [['naver-1y-ago', 'https://fchart.stock.naver.com/siseJson.nhn?symbol=005930&requestType=1&startTime=20251204&endTime=20251204&timeframe=minute'],
  ['naver-last-week', 'https://fchart.stock.naver.com/siseJson.nhn?symbol=005930&requestType=1&startTime=20261127&endTime=20261127&timeframe=minute']]) {
  const r = await get(u, 2); probe[k] = {status: r.status, len: r.text.length, head: r.text.slice(0, 300), lines: r.text.split('\n').length};
}
fs.writeFileSync(path.join(OUT, 'probe.json'), JSON.stringify(probe, null, 1));
console.log('probe', JSON.stringify(Object.fromEntries(Object.entries(probe).map(([k, v]) => [k, [v.status, v.len, v.lines]]))));

const res = {schema: 'hour-1y-1', order: '1205-0655', at: new Date().toISOString(), src: 'Yahoo Finance chart v8 — 60m range 1y · 1d range 1y · includePrePost false', items: {}, miss: []};
const todo = ONLY ? LIST.filter(a => ONLY.split(',').includes(a.code)) : LIST;
for (const [i, a] of todo.entries()) {
  const sym = a.code + (a.market === 'KOSDAQ' ? '.KQ' : '.KS');
  const h = await chart(sym, '60m', '1y'); await sleep(400);
  const d = await chart(sym, '1d', '1y'); await sleep(400);
  if (!h || !d) { res.miss.push(a.code); console.log('miss', sym, !!h, !!d); continue; }
  res.items[a.code] = {sym, h: pack(h), d: pack(d)};
  if (i % 20 === 0) console.log(i, sym, h.timestamp.length, d.timestamp.length);
}
res.index = {};
for (const sym of ['^KS11', '^KQ11']) { // 시장 지수 — 시장 거르개용(코스피 · 코스닥)
  const h = await chart(sym, '60m', '1y'); await sleep(400);
  const d = await chart(sym, '1d', '1y'); await sleep(400);
  if (h && d) res.index[sym] = {h: pack(h), d: pack(d)}; else res.miss.push(sym);
}
fs.writeFileSync(path.join(OUT, 'hour-1y.json.gz'), zlib.gzipSync(JSON.stringify(res), {level: 9}));
fs.writeFileSync(path.join(OUT, 'summary.json'), JSON.stringify({at: res.at, n: Object.keys(res.items).length, miss: res.miss, bars: Object.fromEntries(Object.entries(res.items).slice(0, 5).map(([k, v]) => [k, [v.h.t.length, v.d.t.length]]))}, null, 1));
console.log('done', Object.keys(res.items).length, 'miss', res.miss.length, res.miss.join(','));
