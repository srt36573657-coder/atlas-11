// 꾀 일곱 새 장부(주문 1211-0150 · 사장님 2026-12-11(서울) 01:41 · 01:50 · 01:55 「응」 — docs/design/pick7-2026-12-11/order-0150.txt)
//   둘째 판(주문 1214-1655 · 사장님 2026-12-14(서울) 16:55 · 17:00 「응 맞아」 — docs/design/pick7v2-2026-12-14/order-1655.txt) — 12월 15일부터 매주 평일 장날마다 · 회사마다 500만 번 · 서른여섯 가지 · 꾀마다 후보 40곳 → 3곳
//   고르기(scripts/atlas11/next/su_pick7.py) · 산 셈(su_pick7.mjs) · 오후 2시 값 받기(su_bars.mjs w) · 지금 값 받기(su_now.mjs) · 따로 다시 세는 검사(check_p7.mjs · check_su 80)
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {P7, P7_WEEK, p7Codes, p7Ledger, p7None, p7Per, kstNow, p7Final, p7Day, p7WeekOf, p7Next} from '../../scripts/atlas11/next/su_pick7.mjs';
import {pre2Of, pre2Wins, barUrl, okBars} from '../../lib/atlas11/su-bars.mjs';
import {collectBars, targetDays} from '../../scripts/atlas11/next/su_bars.mjs';
import {collectNow} from '../../scripts/atlas11/next/su_now.mjs';
import {NOW_URLS} from '../../lib/atlas11/su-now.mjs';
import {p7Data, p7Redo, upOf, keepOf, rng32, wonK, gainK, CK7, ckDay, ckWeek, ckNext} from '../../scripts/atlas11/next/check_p7.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PY = path.join(root, 'scripts/atlas11/next/su_pick7.py');
const py = (args, opt = {}) => spawnSync('python3', [PY, ...args], {encoding: 'utf8', timeout: 240000, ...opt});

test('규칙 값 — 다섯 장날 · 꾀 일곱(꾸준 탭 사진 차례) · 6억 원 · 하루 1억 2천만 원 · 365곳 · 1만 원', () => {
  assert.deepEqual(P7_WEEK, ['2026-12-11', '2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17']);
  assert.deepEqual(P7.kinds, ['g33', 'g23', 'g25', 'g31', 'g10', 'g05', 'g11']);
  assert.equal(P7.money, 600_000_000); assert.equal(P7.perDay * P7_WEEK.length, P7.money); assert.equal(P7.pool, 365); assert.equal(P7.px, 10_000); assert.equal(P7.runs, 1_000_000);
  assert.deepEqual([CK7.week, CK7.kinds, CK7.money, CK7.perDay], [P7.week, P7.kinds, P7.money, P7.perDay], '검사가 따로 아는 값과 같음');
  const src = fs.readFileSync(PY, 'utf8');
  for (const [k, v] of [['RUNS', '1_000_000'], ['POOL', '365'], ['ELEVEN', '11'], ['THREE', '3'], ['PX_MIN', '10000.0'], ['HORIZON', '5']]) assert.match(src, new RegExp('^' + k + ' = ' + v.replace('.', '\\.') + '\\b', 'm'), k);
  assert.match(src, /^WEEK = \('2026-12-11', '2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17'\)/m); assert.match(src, /^KINDS7 = \('g33', 'g23', 'g25', 'g31', 'g10', 'g05', 'g11'\)/m);
  assert.equal(p7Per(21), 5_714_285); assert.equal(p7Per(0), 0);
  assert.deepEqual(kstNow('2026-12-11T05:01:00Z'), {day: '2026-12-11', hm: '14:01'});
  assert.ok(!p7Final('2026-12-11', kstNow('2026-12-11T06:30:00Z')) && p7Final('2026-12-11', kstNow('2026-12-11T07:00:00Z')) && p7Final('2026-12-11', kstNow('2026-12-14T00:00:00Z')), '장 끝 값은 16:00 부터 굳음');
  // 둘째 판 — 검사가 따로 아는 값 · 파이썬 값 · 서른여섯 가지 차례
  assert.deepEqual([P7.rule2, P7.v2From, P7.forty, P7.runsMc], [CK7.rule2, CK7.v2From, CK7.forty, CK7.runsMc]); assert.deepEqual([P7.v2From, P7.forty, P7.runsMc], ['2026-12-15', 40, 5_000_000]);
  for (const [k, v] of [['RULE2', "'pick7-v2'"], ['V2_FROM', "'2026-12-15'"], ['FORTY', '40'], ['RUNS_MC', '5_000_000'], ['RUNS_EL', '1_000_000']]) assert.match(src, new RegExp('^' + k + ' = ' + v + '(?![\\w])', 'm'), k);
  const lz = spawnSync('python3', ['-c', 'import sys, json; sys.path.insert(0, sys.argv[1]); import su_pick7 as P; print(json.dumps(list(P.LENS36)))', path.join(root, 'scripts/atlas11/next')], {encoding: 'utf8'});
  if (!/No module named 'numpy'/.test(lz.stderr)) { assert.equal(lz.status, 0, lz.stderr); assert.deepEqual(JSON.parse(lz.stdout), [...CK7.lens]); }
  assert.equal(CK7.lens.length, 36); assert.equal(new Set(CK7.lens).size, 36);
  // 고를 날 · 이번 주 · 다음 고를 날 — 평일(토 · 일 뺌) · 12월 11일부터 · 쉬는 날 뺌
  assert.ok(p7Day('2026-12-15') && p7Day('2026-12-18') && !p7Day('2026-12-19') && !p7Day('2026-12-10') && !p7Day('2026-12-25', {'2026-12-25': '성탄절'}) && p7Day('2026-12-25'));
  assert.deepEqual(p7WeekOf('2026-12-17'), ['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18']); assert.deepEqual(p7WeekOf('2026-12-21'), ['2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24', '2026-12-25']);
  assert.equal(p7Next(['2026-12-11', '2026-12-14'], kstNow('2026-12-14T08:00:00Z')), '2026-12-15', '오늘을 골랐으면 다음 평일');
  assert.equal(p7Next(['2026-12-11'], kstNow('2026-12-14T03:00:00Z')), '2026-12-14', '오늘 아직이면 오늘');
  assert.equal(p7Next(['2026-12-18'], kstNow('2026-12-18T08:00:00Z')), '2026-12-21', '금요일 뒤는 다음 주 월요일');
  assert.equal(p7Next(['2026-12-24'], kstNow('2026-12-24T08:00:00Z'), {'2026-12-25': '성탄절'}), '2026-12-28', '쉬는 날 건너뜀');
  assert.deepEqual([ckWeek('2026-12-17'), ckNext(['2026-12-24'], '2026-12-24', {'2026-12-25': 'x'}), ckDay('2026-12-25', {'2026-12-25': 'x'})], [p7WeekOf('2026-12-17'), '2026-12-28', false], '검사 셈도 같음');
});

test('고르기 셀프 시험(가짜 바탕 · 1만 원 이하 뺌 · 365곳 겹침 없음 · 3 ⊂ 11 ⊂ 365 · 같은 바탕 같은 결과 · 빠른 소거 = 느린 소거)', () => {
  const r = py(['--selftest']);
  assert.equal(r.status, 0, r.stderr.slice(-800)); assert.match(r.stdout, /통과/);
});

/** 가짜 바탕 — 회사 n 곳 · end(12월 10일)까지 평일 280날 종가 · 앞 40곳은 1만 원 아래 */
function fakeLive(dir, n = 300, end = '2026-12-10') {
  const dates = []; for (let t = Date.parse(end + 'T00:00:00Z'); dates.length < 280; t -= 864e5) { const d = new Date(t); if (d.getUTCDay() % 6) dates.unshift(d.toISOString().slice(0, 10)); }
  const rnd = rng32(11), codes = Array.from({length: n}, (_, j) => String(100000 + j * 7).padStart(6, '0')), co = {}, mk = {};
  fs.mkdirSync(path.join(dir, 'atlas/data/co'), {recursive: true});
  codes.forEach((c, j) => { let p = j < 40 ? 4000 : 20000 + j * 100; const close = dates.map(() => (p = Math.max(100, Math.round(p * Math.exp((rnd() - 0.49) * 0.04))))); co[c] = close;
    fs.writeFileSync(path.join(dir, 'atlas/data/co', c + '.json'), JSON.stringify({k0: 0, close})); mk[c] = {n: '회사' + j, i: '업종' + (j % 9)}; });
  fs.writeFileSync(path.join(dir, 'atlas/data/days.json'), JSON.stringify({dates}));
  fs.writeFileSync(path.join(dir, 'atlas/data/mkt.json'), JSON.stringify({companies: mk}));
  fs.writeFileSync(path.join(dir, 'atlas/data/cond.json'), JSON.stringify({co: {c: codes, cap: codes.map((c, j) => 1e11 + j * 1e9)}}));
  return {dates, codes, co};
}

test('고르기 → 장부 → 화면 자료 → 따로 다시 세는 검사(가짜 바탕 · 작은 번 수) · 지킴(2시 값 파일 · 모자란 값 · 옛 자료 · 적기는 올리기 작업만)', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'su-pick7-')), live = path.join(tmp, 'live'), repo = path.join(tmp, 'repo');
  const {dates, codes, co} = fakeLive(live);
  const bookF = path.join(repo, 'reports/atlas11/su21/pick7.json'), barsF = path.join(repo, 'reports/atlas11/su-now/bars/2026-12-11.json');
  fs.mkdirSync(path.dirname(barsF), {recursive: true});
  const at = ['--live', live, '--repo', repo, '--runs', '21000', '--now', '2026-12-11T05:05:00Z'];
  let r = py([...at, '--keep']); assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /오후 2시 값 파일 없음/); assert.ok(!fs.existsSync(bookF));
  const w = Object.fromEntries(codes.map(c => [c, [Math.round(co[c][co[c].length - 1] * 1.002), '13:59']]));
  fs.writeFileSync(barsF, JSON.stringify({schema: 'su-bars-1', day: '2026-12-11', o: {}, t: {}, w: Object.fromEntries(Object.entries(w).slice(0, 200))}));
  r = py([...at, '--keep']); assert.match(r.stdout, /모자람/, '2시 값이 9할 아래면 고르지 않음'); assert.ok(!fs.existsSync(bookF));
  fs.writeFileSync(barsF, JSON.stringify({schema: 'su-bars-1', day: '2026-12-11', o: {}, t: {}, w}));
  r = py([...at.slice(0, 6), '--now', '2026-12-11T04:50:00Z', '--keep']); assert.match(r.stdout, /새로 고를 날 없음/, '오늘은 14:01 부터'); assert.ok(!fs.existsSync(bookF));
  r = py(at); assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /장부에 적지 않음/); assert.ok(!fs.existsSync(bookF), '올리기 작업이 아니면 적지 않음');
  // 옛 자료(바로 앞 장날 종가가 없음) — 고르지 않음
  const old = path.join(tmp, 'old'); fs.cpSync(live, old, {recursive: true}); fs.writeFileSync(path.join(old, 'atlas/data/days.json'), JSON.stringify({dates: dates.slice(0, -1)}));
  r = py(['--live', old, ...at.slice(2), '--keep']); assert.match(r.stdout, /고르지 않음/); assert.ok(!fs.existsSync(bookF));
  r = py([...at, '--keep']); assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /장부에 적음 — 2026-12-11/);
  const book = JSON.parse(fs.readFileSync(bookF, 'utf8')), rec = book.days['2026-12-11'];
  assert.equal(book.schema, 'su-pick7-book-1'); assert.equal(rec.universe.all, 300); assert.ok(rec.universe.cheap >= 40 && rec.pool.every(x => x.px2 > 10000), '1만 원 이하 뺌');
  assert.ok(rec.pool.length <= 365 && new Set(rec.pool.map(x => x.c)).size === rec.pool.length);
  const t3 = P7.kinds.flatMap(k => rec.three[k].map(x => x.c)); assert.equal(new Set(t3).size, t3.length, '꾀끼리 겹치지 않음');
  for (const k of P7.kinds) { const e = rec.eleven[k].map(x => x.c); assert.ok(e.length <= 11 && rec.three[k].every(x => e.includes(x.c)) && rec.three[k].length === Math.min(3, e.length), k); }
  r = py([...at, '--keep', '--now', '2026-12-11T06:10:00Z']); assert.match(r.stdout, /새로 고를 날 없음/, '봉한 날은 다시 세지 않음');
  assert.equal(JSON.stringify(JSON.parse(fs.readFileSync(bookF, 'utf8'))), JSON.stringify(book));
  // 장부 → 화면 자료(3시 바로 전 값 · 지금 값) → 검사
  const t = Object.fromEntries(p7Codes(book).map(c => [c, [Math.round(w[c][0] * 1.001), '14:59']]));
  fs.writeFileSync(barsF, JSON.stringify({schema: 'su-bars-1', day: '2026-12-11', o: {}, t, w}));
  fs.writeFileSync(path.join(repo, 'reports/atlas11/su-now/latest.json'), JSON.stringify({day: '2026-12-11', hm: '15:01', prices: {p: Object.fromEntries(p7Codes(book).map(c => [c, Math.round(t[c][0] * 1.01)]))}}));
  const out = path.join(tmp, 'out/su-pick7.json');
  const j = spawnSync('node', [path.join(root, 'scripts/atlas11/next/su_pick7.mjs'), '--repo', repo, '--live', live, '--out', out, '--now', '2026-12-11T06:10:00Z'], {encoding: 'utf8'});
  assert.equal(j.status, 0, j.stderr); const P = JSON.parse(fs.readFileSync(out, 'utf8')), IN = JSON.parse(fs.readFileSync(out.replace(/\.json$/, '-in.json'), 'utf8'));
  assert.equal(P.total.n, t3.length); assert.ok(P.total.cost <= 120_000_000 && P.total.gain > 0); assert.equal(P.at, '2026-12-11 15:01');
  const D = p7Data(P); assert.deepEqual(D.bad, []);
  const R = p7Redo(P, IN, {upRuns: 8000, elRuns: 8000}); assert.deepEqual(R.bad, []);
  // 망가뜨리면 걸림
  const P2 = structuredClone(P); P2.lots[0].q += 1; assert.ok(p7Data(P2).bad.length);
  const P3 = structuredClone(P); const k3 = P.kinds.find(k => (P.funnel.cands[k]?.length ?? 0) > 3); const e = P3.funnel.cands[k3].map(x => x.c).find(c => !P3.funnel.three[k3].includes(c)); P3.funnel.three[k3][2] = e;
  assert.ok(p7Redo(P3, IN, {upRuns: 2000, elRuns: 2000}).bad.length && p7Data(P3).bad.length);
});

test('산 셈 — 산 곳마다 같은 돈 · 주 수 소수 버림 · 3시 바로 전 값 · 없으면 굳은 장 끝 값 · 장 중 일봉은 쓰지 않음 · 지금 값 · 꾀마다 · 날마다', () => {
  const rec = {three: Object.fromEntries(P7.kinds.map((k, i) => [k, i < 2 ? [{c: '00000' + (i * 2 + 1)}, {c: '00000' + (i * 2 + 2)}] : []]))};
  const book = {schema: 'su-pick7-book-1', rule: 'pick7-v1', days: {'2026-12-11': rec}};
  assert.deepEqual(p7Codes(book), ['000001', '000002', '000003', '000004']);
  const bars = {'2026-12-11': {t: {'000001': [10000, '14:59'], '000002': [33333, '14:58'], '000003': [7000, '15:10']}}};
  const closes = {'000003': {'2026-12-11': 7100}, '000004': {'2026-12-11': 50000}};
  // 15:20 — 000003 은 3시 뒤 봉이라 쓰지 않고 장 끝 값도 아직(굳지 않음) → 아직 · 000004 도 아직
  let L = p7Ledger({book, bars, closes, dates: ['2026-12-11'], now: '2026-12-11T06:20:00Z'});
  assert.equal(L.days[0].per, 30_000_000); assert.deepEqual(L.lots.map(x => [x.c, x.done, x.q]), [['000001', true, 3000], ['000002', true, 900], ['000003', false, 0], ['000004', false, 0]]);
  assert.equal(L.lots[1].cost, 900 * 33333); assert.equal(L.total.n, 2); assert.equal(L.byKind.g23.n, 0);
  // 다음 날 — 굳은 장 끝 값으로 삼 · 지금 값 = 그 장 끝 값(한 시간 값이 더 늦으면 그 값)
  L = p7Ledger({book, bars, closes: {...closes, '000001': {'2026-12-11': 10100}}, dates: ['2026-12-11', '2026-12-14'], tick: {day: '2026-12-14', hm: '10:01', p: {'000001': 10500}}, now: '2026-12-14T01:05:00Z'});
  assert.deepEqual(L.lots.map(x => [x.c, x.done, x.px, x.hm, x.q, x.now]), [['000001', true, 10000, '14:59', 3000, 10500], ['000002', true, 33333, '14:58', 900, 33333], ['000003', true, 7100, '15:30', 4225, 7100], ['000004', true, 50000, '15:30', 600, 50000]]);
  assert.equal(L.byKind.g33.cost, 3000 * 10000 + 900 * 33333); assert.equal(L.byKind.g33.value, 3000 * 10500 + 900 * 33333);
  assert.equal(L.byKind.g33.pro, Math.round((L.byKind.g33.value - L.byKind.g33.cost) / L.byKind.g33.cost * 1000) / 10);
  assert.deepEqual(L.byKind.g33.line.map(r => r[0]), ['2026-12-11', '2026-12-14 10:01'], '날마다 = 장 끝 값 날 + 지금');
  assert.equal(L.byKind.g33.line[0][1], 3000 * 10100 + 900 * 33333, '그날 장 끝 값 · 없으면 산 값');
  assert.deepEqual(p7Data(L).bad.filter(x => !/고른 길/.test(x) && !/꼴/.test(x)), [], '검사 셈과 같음(고른 길 · 꼴은 이 작은 장부에 없음)');
  assert.equal(p7None(2557).none, true); assert.deepEqual(p7Data(p7None(2557)).bad, []);
  assert.equal(wonK(120_000_000), '1억 2,000만원'); assert.equal(gainK(-957_870, -0.81), '▼ 95만 7,870원 · 0.8프로'); assert.equal(gainK(0, 0), '0원 · 0.0프로');
});

test('오후 2시 값 받기 — 13:59 봉까지 가장 늦은 봉 · 12월 11일부터 평일 장날마다(둘째 판 매주) · 오늘은 14:01 부터 · 고른 날은 더 받지 않음 · 모든 회사', async () => {
  const bar = (d, hms, o, c) => ({localDateTime: d.replaceAll('-', '') + hms, currentPrice: c, openPrice: o, accumulatedTradingVolume: 9}); // 네이버 분봉 꼴(su-time.test.mjs 와 같음)
  assert.deepEqual(pre2Of(JSON.stringify([bar('2026-12-11', '135800', 100, 101), bar('2026-12-11', '135900', 101, 102), bar('2026-12-11', '140000', 102, 103)]), '2026-12-11'), {p: 102, t: '13:59'});
  assert.equal(pre2Of(JSON.stringify([bar('2026-12-10', '135900', 1, 2)]), '2026-12-11'), null);
  assert.deepEqual(pre2Wins()[0], ['1340', '1400']); assert.ok(pre2Wins().every(([a, b]) => a < b && b <= '1400'));
  assert.deepEqual(targetDays('2026-12-11T04:59:00Z').at(-1), {day: '2026-12-11', o: true, t: false}, '13:59 — 아직 2시 값 없음');
  assert.deepEqual(targetDays('2026-12-11T05:01:30Z').at(-1), {day: '2026-12-11', o: true, t: false, w: true});
  assert.ok(!('w' in targetDays('2026-12-10T07:00:00Z').at(-1)), '12월 11일 앞'); assert.equal(targetDays('2026-12-18T07:00:00Z').at(-1).w, true, '둘째 판 — 다섯 장날 뒤도 평일마다');
  assert.ok(targetDays('2026-12-21T07:00:00Z').filter(x => x.w).map(x => x.day).every(d => p7Day(d)), '평일만');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'su-pick7-bars-'));
  fs.mkdirSync(path.join(tmp, 'public/data/atlas11/view'), {recursive: true}); fs.mkdirSync(path.join(tmp, 'site/atlas/data'), {recursive: true});
  fs.writeFileSync(path.join(tmp, 'public/data/atlas11/view/board.json'), JSON.stringify({companies: [{code: '005930'}]}));
  fs.writeFileSync(path.join(tmp, 'site/atlas/data/mkt.json'), JSON.stringify({companies: {'005930': {}, '000660': {}, '123456': {}}}));
  const R = {[barUrl('005930', '2026-12-11', '0900', '1530')]: JSON.stringify([bar('2026-12-11', '090000', 100, 101)]), [barUrl('005930', '2026-12-11', '0900', '0910')]: JSON.stringify([bar('2026-12-11', '090000', 100, 101)]),
    [barUrl('005930', '2026-12-11', '1340', '1400')]: JSON.stringify([bar('2026-12-11', '135900', 100, 105)]), [barUrl('000660', '2026-12-11', '1340', '1400')]: JSON.stringify([bar('2026-12-11', '134500', 200, 207)])};
  let asked = []; const fetcher = {get: async url => { asked.push(url); return R[url] ? {ok: true, url, text: R[url]} : {ok: true, url, text: '[]'}; }};
  const res = await collectBars({now: '2026-12-11T05:01:30Z', rootDir: tmp, fetcher, back: 0});
  const f = JSON.parse(fs.readFileSync(path.join(tmp, 'reports/atlas11/su-now/bars/2026-12-11.json'), 'utf8'));
  assert.ok(okBars(f)); assert.deepEqual(f.w, {'000660': [207, '13:45'], '005930': [105, '13:59']}); assert.equal(res[0].wOf, 3);
  fs.mkdirSync(path.join(tmp, 'reports/atlas11/su21'), {recursive: true});
  fs.writeFileSync(path.join(tmp, 'reports/atlas11/su21/pick7.json'), JSON.stringify({schema: 'su-pick7-book-1', rule: 'pick7-v1', days: {'2026-12-11': {three: {g33: [{c: '000660'}]}}}}));
  asked = []; await collectBars({now: '2026-12-11T06:01:30Z', rootDir: tmp, fetcher, back: 0});
  assert.ok(!asked.some(u => /123456/.test(u)), '고른 날은 2시 값을 더 받지 않음'); assert.ok(asked.some(u => /000660\/minute\?startDateTime=202612111440/.test(u)), '고른 회사는 3시 바로 전 값을 받음');
});

test('지금 값 받기 — 꾀 일곱 장부가 산 곳도 받음', async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'su-pick7-now-'));
  fs.mkdirSync(path.join(tmp, 'public/data/atlas11/view'), {recursive: true}); fs.mkdirSync(path.join(tmp, 'reports/atlas11/su21'), {recursive: true});
  fs.writeFileSync(path.join(tmp, 'public/data/atlas11/view/board.json'), JSON.stringify({asOf: '2026-12-10', companies: [{code: '005930'}]}));
  fs.writeFileSync(path.join(tmp, 'reports/atlas11/su21/pick7.json'), JSON.stringify({schema: 'su-pick7-book-1', rule: 'pick7-v1', days: {'2026-12-11': {three: {g05: [{c: '000660'}]}}}}));
  const asked = []; const fetcher = {get: async url => { asked.push(url); return {ok: false, url, error: 'X'}; }};
  const out = await collectNow({now: '2026-12-11T06:01:00Z', rootDir: tmp, fetcher});
  assert.equal(out.prices.of, 2); assert.ok(asked.includes(NOW_URLS.stock('000660')) && asked.includes(NOW_URLS.stock('005930')));
});

test('따로 다시 세는 검사 — 오를 몫 · 소거가 고르기(파이썬)와 같은 셈(가짜 바탕 · 오차 안)', () => {
  const rnd = rng32(5), n = 11, H = 250;
  const lr = Array.from({length: n}, (_, i) => Array.from({length: H}, (_, d) => (d % 37 === 0 ? null : Math.round(((rnd() - 0.5) * 0.04 + (i - 5) * 0.0006) * 1e6) / 1e6)));
  lr[0] = lr[0].map((v, d) => [0.01, -0.01, 0, 0][d % 4]); // 제자리로 돌아오는 값(닷새 합이 딱 0 인 때가 많음 — 오름 아님 · 두 셈이 같은 잣대)
  const ev = Array.from({length: 6}, () => Array.from({length: n}, () => Math.round(rnd() * 1e6) / 1e6));
  const cabs = Array.from({length: n}, (_, i) => Array.from({length: n}, (_, j) => (i === j ? 0 : Math.round(Math.abs(Math.sin(i * 7 + j * 7 + i * j)) * 1e6) / 1e6)));
  const r = spawnSync('python3', ['-c', `
import sys, json, numpy as np
sys.path.insert(0, ${JSON.stringify(path.join(root, 'scripts/atlas11/next'))})
import su_pick7 as P7
I = json.loads(sys.stdin.read())
LR = np.array([[np.nan if v is None else v for v in row] for row in I['lr']])
up, mean, low = P7.future_mc(LR, 240000, 'test', 'g05')
keep = P7.eliminate_three(np.array(I['ev']), np.array(I['cabs']), 120000, 'test', 'g05')
print(json.dumps({'up': [float(x) for x in up], 'keep': [float(x) / 120000 for x in keep]}))
`], {input: JSON.stringify({lr, ev, cabs}), encoding: 'utf8', timeout: 240000});
  assert.equal(r.status, 0, r.stderr.slice(-800)); const Pz = JSON.parse(r.stdout);
  const g = rng32(9), up = lr.map(row => upOf(row, 20000, g)), keep = keepOf(ev, cabs, 30000, g);
  assert.ok(up.every((u, i) => Math.abs(u - Pz.up[i]) < 0.012), JSON.stringify([up, Pz.up]));
  assert.ok(keep.every((u, i) => Math.abs(u - Pz.keep[i]) < 0.02), JSON.stringify([keep, Pz.keep]));
  assert.ok(Math.abs(keep.reduce((a, b) => a + b, 0) - 3) < 1e-9, '번마다 3곳 남음');
  assert.ok(upOf(Array(250).fill(0.01), 100, g) === 1 && upOf(Array(250).fill(-0.01), 100, g) === 0 && upOf(Array(250).fill(0), 100, g) === 0, '모두 오름 · 모두 내림 · 제자리');
});

test('낮 꾀 값 채우기(틀림 장부 328) — 봉한 날 판이 새 365곳으로 바뀌어 지금 시장 값이 80% 를 못 채우면 그날 오후 2시 바로 전 값(분봉 w)으로 채움 · 채워도 모자라면 못 셈 · 넉넉하면 지금 시장 값 그대로', () => {
  const S = fs.readFileSync(path.join(root, 'scripts/atlas11/next/su21.py'), 'utf8');
  assert.match(S, /try: NNCOL = _noon_col\(\) if NOWJ and isinstance\(NOWJ\.get\('hm'\), str\) and _nlo <= NOWJ\['hm'\] <= _nhi else None\n/);
  assert.match(S, /\nif NNCOL is not None:\n {4}try:\n {8}_ncol = _np\.where\(_np\.isfinite\(NNCOL\), NNCOL, PM\[:, CTX\.T\]\)/);
  assert.ok(!/\nif NCOL is not None and isinstance\(NOWJ\.get\('hm'\)/.test(S), '옛 조건(지금 시장 값 80% 만) 없음');
  const fn = S.match(/\ndef _noon_col\(\):\n(?: {4}.*\n)+/)?.[0]; assert.ok(fn, '_noon_col 있음');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'su-noon-')), bars = path.join(dir, 'reports/atlas11/su-now/bars');
  fs.mkdirSync(bars, {recursive: true});
  const harness = `
import sys, json, types
import numpy as _np
J = lambda p: json.load(open(p, encoding='utf-8'))
A = types.SimpleNamespace(repo=sys.argv[1])
CODES = ['%06d' % i for i in range(1, 11)]; DATES = ['2026-12-11']; CTX = types.SimpleNamespace(T=0); PM = _np.ones((10, 1))
exec(sys.stdin.read())
out = {}
def run(case, ncol, p, w):
    global NCOL, NOWJ
    NCOL = ncol
    NOWJ = {'schema': 'atlas11-su-now-1', 'day': '2026-12-14', 'hm': '14:01', 'idxToday': True, 'prices': {'day': '2026-12-14', 'p': p}}
    json.dump({'w': w}, open(sys.argv[1] + '/reports/atlas11/su-now/bars/2026-12-14.json', 'w'))
    c = _noon_col(); out[case] = None if c is None else [None if not _np.isfinite(x) else float(x) for x in c]
p7 = {c: 100 + i for i, c in enumerate(CODES[:7])}
run('fill', None, p7, {CODES[7]: [55, '13:59'], CODES[8]: [66, '13:58'], CODES[0]: [1, '13:59']})
run('edge', None, p7, {CODES[7]: [55, '13:59']})
run('short', None, p7, {})
run('keep', _np.full(10, 9.0), p7, {})
run('bad', None, p7, {CODES[7]: ['x', '13:59'], CODES[8]: [0, '13:59']})
print(json.dumps(out))
`;
  const r = spawnSync('python3', ['-c', harness, dir], {encoding: 'utf8', input: fn});
  if (r.status !== 0 && /No module named 'numpy'/.test(r.stderr)) return; // 넘파이 없는 곳은 건너뜀(올리기 · 검사 상자는 있음)
  assert.equal(r.status, 0, r.stderr);
  const o = JSON.parse(r.stdout);
  assert.deepEqual(o.fill, [100, 101, 102, 103, 104, 105, 106, 55, 66, null], '지금 시장 값 일곱 그대로(분봉 값이 있어도) · 없는 둘은 분봉 w · 아홉 / 열 = 90%');
  assert.deepEqual(o.edge, [100, 101, 102, 103, 104, 105, 106, 55, null, null], '여덟 / 열 = 80% 는 셈'); assert.equal(o.short, null, '일곱 / 열(70%)이면 못 셈 — 앞과 같음'); assert.deepEqual(o.keep, Array(10).fill(9), '지금 시장 값이 넉넉하면(NCOL) 그대로');
  assert.equal(o.bad, null, '분봉 값이 수가 아니거나 0 이면 안 씀');
});

test('둘째 판 고르기 → 장부 → 화면 자료 → 따로 다시 세는 검사(주문 1214-1655 · 가짜 바탕 · 작은 번 수) — 12월 11일 첫 판 그대로 · 12월 15일 둘째 판 · 이번 주 · 다음 고를 날', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'su-pick7v2-')), live = path.join(tmp, 'live'), repo = path.join(tmp, 'repo');
  const {dates, codes, co} = fakeLive(live, 420, '2026-12-14');
  const bookF = path.join(repo, 'reports/atlas11/su21/pick7.json'), bd = path.join(repo, 'reports/atlas11/su-now/bars');
  fs.mkdirSync(bd, {recursive: true});
  const at = d => Math.max(0, dates.indexOf(d) - 1); // 그날 앞 장날 종가 차례
  const wOf = d => Object.fromEntries(codes.map(c => [c, [Math.round(co[c][dates.indexOf(d) >= 0 ? dates.indexOf(d) : co[c].length - 1] * 1.002), '13:5' + (c.charCodeAt(5) % 10)]]));
  // 12월 11일(첫 판) — 그날 앞 장날까지 종가로 고름
  const w11 = Object.fromEntries(codes.map(c => [c, [Math.round(co[c][at('2026-12-11') + 1] * 1.002), '13:59']]));
  fs.writeFileSync(path.join(bd, '2026-12-11.json'), JSON.stringify({schema: 'su-bars-1', day: '2026-12-11', o: {}, t: {}, w: w11}));
  let r = py(['--live', live, '--repo', repo, '--runs', '21000', '--day', '2026-12-11', '--now', '2026-12-11T05:05:00Z', '--keep']);
  assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /장부에 적음 — 2026-12-11/);
  // 12월 15일(둘째 판) — 12월 14일까지 종가 · 오후 2시 값
  const w15 = wOf('2026-12-14');
  fs.writeFileSync(path.join(bd, '2026-12-15.json'), JSON.stringify({schema: 'su-bars-1', day: '2026-12-15', o: {}, t: {}, w: w15}));
  r = py(['--live', live, '--repo', repo, '--runs', '14000', '--runs-mc', '2000', '--now', '2026-12-15T05:05:00Z', '--keep']);
  assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /2026-12-14 — 오후 2시 값 파일 없음/); assert.match(r.stdout, /장부에 적음 — 2026-12-15/);
  const book = JSON.parse(fs.readFileSync(bookF, 'utf8')), v1 = book.days['2026-12-11'], v2 = book.days['2026-12-15'];
  assert.equal(v1.rule, 'pick7-v1'); assert.ok(v1.eleven && !v1.cands, '첫 판 기록 그대로');
  assert.deepEqual([book.rule, book.weekly, book.v2from, v2.rule], ['pick7-v2', true, '2026-12-15', 'pick7-v2']);
  assert.deepEqual(v2.lens, [...CK7.lens]); assert.equal(v2.runs.mc, 2000); assert.equal(v2.runs.mcAll, 2000 * v2.universe.in);
  assert.ok(v2.pool.length === Math.min(365, v2.universe.in) && new Set(v2.pool.map(x => x.c)).size === v2.pool.length && v2.pool.every(x => x.px2 > 10000), '365곳 · 1만 원 넘는 곳');
  for (const k of P7.kinds) {
    const E = v2.cands[k], e = E.map(x => x.c), t3 = v2.three[k].map(x => x.c), nr = E.map(x => x.near);
    assert.ok(E.length <= 40 && t3.every(c => e.includes(c)) && t3.length === Math.min(3, e.length) && JSON.stringify(nr) === JSON.stringify([...nr].sort((a, b) => b - a)), k);
    assert.ok(E.every(x => x.ev.length === 35 && v2.pool.find(y => y.c === x.c)?.k === k), k + ' 서른다섯 · 그 꾀 무리');
  }
  const t3 = P7.kinds.flatMap(k => v2.three[k].map(x => x.c)); assert.equal(new Set(t3).size, t3.length, '꾀끼리 겹치지 않음');
  const ck = JSON.parse(fs.readFileSync(path.join(repo, 'reports/atlas11/su21/pick7-chk/2026-12-15.json'), 'utf8'));
  assert.deepEqual([ck.rule, ck.evid.length, ck.day], ['pick7-v2', 36, '2026-12-15']);
  // 다시 돌려도 봉한 날은 그대로
  r = py(['--live', live, '--repo', repo, '--runs', '14000', '--runs-mc', '2000', '--now', '2026-12-15T06:10:00Z', '--keep']); assert.match(r.stdout, /새로 고를 날 없음/);
  // 장부 → 화면 자료(3시 바로 전 값) → 검사
  const t = Object.fromEntries(t3.map(c => [c, [Math.round(w15[c][0] * 1.001), '14:59']]));
  fs.writeFileSync(path.join(bd, '2026-12-15.json'), JSON.stringify({schema: 'su-bars-1', day: '2026-12-15', o: {}, t, w: w15}));
  const t11 = Object.fromEntries(P7.kinds.flatMap(k => v1.three[k].map(x => x.c)).map(c => [c, [Math.round(w11[c][0] * 1.001), '14:59']]));
  fs.writeFileSync(path.join(bd, '2026-12-11.json'), JSON.stringify({schema: 'su-bars-1', day: '2026-12-11', o: {}, t: t11, w: w11}));
  const out = path.join(tmp, 'out/su-pick7.json');
  const j = spawnSync('node', [path.join(root, 'scripts/atlas11/next/su_pick7.mjs'), '--repo', repo, '--live', live, '--out', out, '--now', '2026-12-15T06:10:00Z'], {encoding: 'utf8'});
  assert.equal(j.status, 0, j.stderr); const P = JSON.parse(fs.readFileSync(out, 'utf8')), IN = JSON.parse(fs.readFileSync(out.replace(/\.json$/, '-in.json'), 'utf8'));
  assert.deepEqual([P.rule, P.weekly, P.money, P.next, P.week, P.off, P.sealed], ['pick7-v2', true, null, '2026-12-16', ['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18'], [], ['2026-12-11', '2026-12-15']]);
  assert.ok(P.total.cost <= 2 * 120_000_000 && P.days.every(d => d.cost <= 120_000_000), '하루 1억 2천만 원 안');
  assert.ok(P.kinds.some(k => P.funnel.cands[k].length > 3) && P.kinds.every(k => P.funnel.cands[k].every(x => Number.isFinite(x.near))), '후보 · 가까움');
  assert.deepEqual(p7Data(P).bad, []);
  const R = p7Redo(P, IN, {upRuns: 8000, elRuns: 8000, mc: 2000}); assert.deepEqual(R.bad, []);
  assert.ok(p7Redo(P, IN, {upRuns: 2000, elRuns: 2000}).bad.some(x => /검사 바탕/.test(x)), '진짜는 회사마다 500만 번이어야 함');
  // 망가뜨리면 걸림 — 다음 고를 날 · 이번 주 · 3곳 · 후보 차례
  const P2 = structuredClone(P); P2.next = '2026-12-17'; assert.ok(p7Data(P2).bad.some(x => /다음 고를 날/.test(x)));
  const k3 = P.kinds.find(k => P.funnel.cands[k].length > 3);
  const P3 = structuredClone(P); const e = P3.funnel.cands[k3].map(x => x.c).find(c => !P3.funnel.three[k3].includes(c)); P3.funnel.three[k3][2] = e;
  assert.ok(p7Redo(P3, IN, {upRuns: 2000, elRuns: 2000, mc: 2000}).bad.length && p7Data(P3).bad.length);
  const P4 = structuredClone(P); P4.funnel.cands[k3].reverse(); assert.ok(p7Data(P4).bad.some(x => /가까운 차례/.test(x)));
  // 고른 길 첫 줄 = 그날 고르기가 실제로 센 모든 회사(funnel.universe.all) — 화면 자료 all(숫자만 된 번호만 셈)이 달라도 그 수(틀림 장부 330)
  const P6 = structuredClone(P); P6.all = P6.funnel.universe.all - 28; assert.equal(p7Data(P6).view.funnel[0], new Intl.NumberFormat('ko-KR').format(P.funnel.universe.all) + '곳');
  // 첫 판 날만 있으면 판 이름 첫 판 · 이번 주는 다음 고를 날의 주
  const P5 = p7Ledger({book: {...book, days: {'2026-12-11': v1}}, bars: {}, closes: {}, dates: [], now: '2026-12-11T07:00:00Z'});
  assert.deepEqual([P5.rule, P5.next, P5.week[0], P5.nCand, P5.runs], ['pick7-v1', '2026-12-14', '2026-12-14', 11, 1_000_000]);
  assert.deepEqual([P.nCand, P.runs], [40, 2000]);
});

test('둘째 판 따로 다시 세는 검사 — 회사마다 흉내(파이썬 mc_company) · 40곳 → 3곳 소거(eliminate_cands · 서른여섯)가 검사 셈과 같음(오차 안)', () => {
  const rnd = rng32(15), n = 40, H = 250;
  const lr = Array.from({length: 6}, (_, i) => Array.from({length: H}, (_, d) => (d % 41 === 0 ? null : Math.round(((rnd() - 0.5) * 0.04 + (i - 3) * 0.0007) * 1e6) / 1e6)));
  const ev = Array.from({length: 35}, () => Array.from({length: n}, () => Math.round(rnd() * 1e6) / 1e6));
  const cabs = Array.from({length: n}, (_, i) => Array.from({length: n}, (_, j) => (i === j ? 0 : Math.round(Math.abs(Math.sin(i * 5 + j * 5 + i * j)) * 1e6) / 1e6)));
  const r = spawnSync('python3', ['-c', `
import sys, json, numpy as np
sys.path.insert(0, ${JSON.stringify(path.join(root, 'scripts/atlas11/next'))})
import su_pick7 as P7
I = json.loads(sys.stdin.read())
ups = [P7.mc_company(np.array([np.nan if v is None else v for v in row]), 600000, 3)[0] for row in I['lr']]
keep = P7.eliminate_cands(np.array(I['ev']), np.array(I['cabs']), 40000, 'test', 'g10')
print(json.dumps({'up': [float(x) for x in ups], 'keep': [float(x) / 40000 for x in keep]}))
`], {input: JSON.stringify({lr, ev, cabs}), encoding: 'utf8', timeout: 240000});
  if (r.status !== 0 && /No module named 'numpy'/.test(r.stderr)) return;
  assert.equal(r.status, 0, r.stderr.slice(-800)); const Pz = JSON.parse(r.stdout);
  const g = rng32(21), up = lr.map(row => upOf(row, 20000, g)), keep = keepOf(ev, cabs, 40000, g);
  assert.ok(up.every((u, i) => Math.abs(u - Pz.up[i]) < 0.01), JSON.stringify([up, Pz.up]));
  assert.ok(keep.every((u, i) => Math.abs(u - Pz.keep[i]) < 0.012), JSON.stringify(keep.map((u, i) => [Math.round(u * 1e4) / 1e4, Math.round(Pz.keep[i] * 1e4) / 1e4])));
  assert.ok(Math.abs(keep.reduce((a, b) => a + b, 0) - 3) < 1e-9 && Math.abs(Pz.keep.reduce((a, b) => a + b, 0) - 3) < 1e-9, '번마다 3곳 남음');
});
