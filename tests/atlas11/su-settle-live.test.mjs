// 정산 한 시간마다(주문 1202-1033 · 사장님 2026-12-02(서울) 10:33 「그리고 지금 정산을 6시에만 한ㄴ데 매시간 하는걸로변경해」)
//   장날 9:01 ~ 16:01 한 시간마다 「지금 시장 받기」가 365곳 그때 값을 받음(reports/atlas11/su-now/latest.json) → 올리기(package.mjs)가 정산에 --now 로 넘김
//   화면 「지금」만 그때 값 · 판 날보다 새 장날일 때만 · 장부 · 날마다 기록 · 사고팔기 · 산 값은 그대로 종가(주문 1125-0049 「모든 거래는 종가 기준」)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {liveOf, applyLive, liveMk, MK_MIN} from '../../scripts/atlas11/next/su21_settle.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const src = f => fs.readFileSync(path.join(root, f), 'utf8');
const NOW = {schema: 'su-now-1', day: '2026-12-02', hm: '10:01', open: true, prices: {day: '2026-12-02', board: '2026-12-01', n: 3, of: 365, p: {'000001': 1200, '000002': 0, '000003': 3300}}};

test('지금 시장 값 꼴 — 판 날보다 새 장날 · 날 · 때 · 값 묶음이 있을 때만 · 아니면 null', () => {
  assert.deepEqual(liveOf(NOW, '2026-12-01'), {day: '2026-12-02', hm: '10:01', p: NOW.prices.p});
  assert.equal(liveOf(NOW, '2026-12-02'), null, '판이 그날 종가를 받으면 종가가 앞섬');
  assert.equal(liveOf(NOW, '2026-12-03'), null);
  assert.equal(liveOf(null, '2026-12-01'), null); assert.equal(liveOf({...NOW, prices: null}, '2026-12-01'), null); assert.equal(liveOf({...NOW, prices: {...NOW.prices, p: [1]}}, '2026-12-01'), null);
  assert.equal(liveOf({...NOW, day: '12월 2일'}, '2026-12-01'), null); assert.equal(liveOf({...NOW, hm: '10시'}, '2026-12-01'), null);
  assert.equal(liveOf({...NOW, prices: {...NOW.prices, day: '2026-12-01'}}, '2026-12-01'), null, '값 묶음 날이 다르면 안 씀');
});

test('화면 「지금」만 바꿈 — 그 회사 가장 새 종가 날보다 새 날 · 0 넘는 값만 · 산 셈 · 사고팔기 · 쌓인 기록은 그대로', () => {
  const site = {now: {'000001': [1000, '2026-12-01'], '000002': [2000, '2026-12-01'], '000003': [3000, '2026-12-02'], '000004': [4000, '2026-11-28']}, buys: [['2026-11-28', 0, '000001', 900]], sell: [{code: '000001', p: 950}], tr: {days: ['2026-12-01'], w: [1]}};
  const keep = JSON.stringify({buys: site.buys, sell: site.sell, tr: site.tr});
  const n = applyLive(site, liveOf(NOW, '2026-12-01'));
  assert.equal(n, 1);
  assert.deepEqual(site.now, {'000001': [1200, '2026-12-02'], '000002': [2000, '2026-12-01'], '000003': [3000, '2026-12-02'], '000004': [4000, '2026-11-28']}, '값 0 · 이미 그날 값 · 지금 시장에 없는 회사는 그대로');
  assert.equal(JSON.stringify({buys: site.buys, sell: site.sell, tr: site.tr}), keep);
  assert.equal(applyLive({now: {}}, liveOf(NOW, '2026-12-01')), 0); assert.equal(applyLive({}, null), 0);
});

test('길 — 올리기가 지금 시장 값을 정산에 넘김 · 장부 · 날마다 기록 · 사고팔기를 다 센 뒤 화면에만 · 바꾼 회사가 있으면 live(날 · 때 · 수) · 화면 풀이 한 줄', () => {
  const pk = src('scripts/atlas11/package.mjs'), st = src('scripts/atlas11/next/su21_settle.mjs'), kk = src('site/su/su-sonja-kkoe.js'), en = src('site/su/su-en.js');
  assert.ok(pk.includes("'--cal', path.join(dd, 'days.json'), '--view', viewF, ...(fsSync.existsSync(nowF) ? ['--now', nowF] : []), ...(keepJob ? ['--keep'] : [])]")); // --view = 오후 단추 셋(주문 1205-2005)
  const iTT = st.indexOf('site.tt = trackTotal(T, TD);'), iLive = st.indexOf("const live = liveOf(arg('--now') ? readJson(arg('--now')) : null, board.asOf), nLive = live ? applyLive(site, live) : 0;"), iOut = st.indexOf("if (out) fs.writeFileSync(out, JSON.stringify(site) + '\\n');"), iBook = st.indexOf("if (keep) { const tmp = bookF + '.tmp'");
  assert.ok(iTT > 0 && iLive > iTT && iOut > iLive && iBook > iOut, '날마다 기록 · 쌓인 값을 다 센 뒤 · 화면 파일 쓰기 바로 앞 · 장부 쓰기와 무관');
  assert.ok(st.includes('if (nLive) {') && st.includes('site.live = {day: live.day, hm: live.hm, n: nLive};'));
  assert.ok(kk.includes("'「지금」은 ' + mday(D.live.day) + ' 값이에요. ' + hmKo(D.live.hm) + '에 받았어요. 장이 열린 날은 한 시간마다 새로 셈해요.'") && (kk.match(/nowNote\(D, NOW_OLD\)/g) ?? []).length === 1 && (kk.match(/recEnd\(D, T, S\)\]/g) ?? []).length === 6, '돈 셈 · 기록장 · 한눈에 · 두 장부(주문 1205-2005) · 파는 줄(주문 1206-1715) · 물음 넷(주문 1206-2154) 끝 줄 — 한 틀 recEnd(주문 1202-2259)');
  assert.ok(en.includes('에 받았어요\\\\. 장이 열린 날은 한 시간마다 새로 셈해요\\\\.$`)'), '영어판 틀');
});

test('「모든 회사에 나눠 넣었으면」 한 칸 — 판 날 종가가 있는 회사의 그때 값 ÷ 종가 고른 평균 · 0.7 ~ 1.3 · MK_MIN 곳 넘을 때만', () => {
  const cos = Array.from({length: MK_MIN}, (_, i) => ({code: String(100000 + i), date: '2026-12-01', close: 1000}));
  const p = Object.fromEntries(cos.map((c, i) => [c.code, i % 2 ? 1100 : 900]));
  assert.equal(liveMk({asOf: '2026-12-01', companies: cos}, {p}), 1);
  assert.equal(liveMk({asOf: '2026-12-01', companies: cos}, {p: {...p, [cos[0].code]: 5000}}), null, '1.3 넘는 값은 거름 → 남은 곳이 MK_MIN 아래면 null');
  assert.equal(liveMk({asOf: '2026-12-01', companies: cos.slice(1)}, {p}), null, 'MK_MIN 곳이 안 되면 null');
  assert.equal(liveMk({asOf: '2026-12-02', companies: cos}, {p}), null, '판 날 종가가 아닌 회사는 뺌');
  const st = src('scripts/atlas11/next/su21_settle.mjs');
  assert.ok(st.includes('const r = liveMk(board, live); if (r && fin(site.mk?.[board.asOf]) && site.mk[live.day] == null) site.mk[live.day] = Math.round(site.mk[board.asOf] * r * 1e6) / 1e6;'));
});

test('사고 팔기 셈 — 「들고 있음」만 그때 값(같은 때 견줌 · 검사 ㊲ 「들고 있음 값 = 지금」) · 판 것(88원 줄 · 정한 날)은 종가 그대로 · 며칠째 그대로 · 그때 값이 없는 회사는 그대로', () => {
  const site = {now: {'000001': [1000, '2026-12-01'], '000003': [3000, '2026-11-28'], '000009': [900, '2026-12-01']},
    buys: [['2026-11-20', 0, '000001', 900], ['2026-11-21', 0, '000001', 950], ['2026-11-20', 1, '000003', 3100], ['2026-11-25', 2, '000009', 1000]],
    sell: {s: [['h', '2026-12-01', 1000, 7], ['c', '2026-11-27', 830, 4], ['h', '2026-11-28', 3000, 6], ['h', '2026-12-01', 900, 4]], px: {d: ['2026-11-28', '2026-12-01'], c: {'000001': [980, 1000], '000003': [3000, null], '000009': [880, 900]}}}};
  const n = applyLive(site, liveOf({...NOW, prices: {...NOW.prices, p: {'000001': 1200, '000003': 3300}}}, '2026-12-01'));
  assert.equal(n, 2);
  assert.deepEqual(site.sell.s, [['h', '2026-12-02', 1200, 7], ['c', '2026-11-27', 830, 4], ['h', '2026-12-02', 3300, 6], ['h', '2026-12-01', 900, 4]]);
  for (const [i, b] of site.buys.entries()) { const x = site.sell.s[i]; if (x[0] === 'h') assert.equal(x[2], site.now[b[2]][0], '들고 있음 값 = 지금 ' + i); }
  assert.deepEqual(site.sell.px, {d: ['2026-11-28', '2026-12-01', '2026-12-02'], c: {'000001': [980, 1000, 1200], '000003': [3000, null, 3300], '000009': [880, 900, null]}}, '꺾은선도 그때 값 한 점(없으면 빈 점)');
  const again = applyLive(site, liveOf({...NOW, prices: {...NOW.prices, p: {'000001': 1210}}}, '2026-12-01')); assert.equal(again, 0, '같은 날 두 번은 안 바꿈'); assert.equal(site.sell.px.d.length, 3);
});

test('수익률 추이 — 그때 한 점 더(끝 점 = 총 평가 금액 · 꾀마다 더하면 모두와 같음 · 판 것은 판 값) · 같은 날 두 번은 안 더함', () => {
  const site = {qty: 10, kinds: ['hot', 'g01', 'g02'], now: {'000001': [1000, '2026-12-01'], '000002': [2000, '2026-12-01']},
    buys: [['2026-11-28', 1, '000001', 900], ['2026-11-28', 2, '000002', 2100], ['2026-11-28', 0, '000002', 2100]],
    sell: {s: [['h', '2026-12-01', 1000, 2], ['c', '2026-12-01', 1800, 2], null], tt: {days: ['2026-11-28', '2026-12-01'], c: [30000, 30000], v: [30000, 28000]}, tk: {k: ['g01', 'g02'], c: [[9000, 9000], [21000, 21000]], v: [[9000, 10000], [21000, 18000]]}}};
  assert.equal(applyLive(site, liveOf({...NOW, prices: {...NOW.prices, p: {'000001': 1100, '000002': 2500}}}, '2026-12-01')), 2);
  assert.deepEqual(site.sell.tt, {days: ['2026-11-28', '2026-12-01', '2026-12-02'], c: [30000, 30000, 30000], v: [30000, 28000, 29000]}, '들고 있음 1100 × 10 + 판 것 1800 × 10');
  assert.deepEqual(site.sell.tk, {k: ['g01', 'g02'], c: [[9000, 9000, 9000], [21000, 21000, 21000]], v: [[9000, 10000, 11000], [21000, 18000, 18000]]});
  const S = site.sell, last = S.tt.v.at(-1) / S.tt.c.at(-1), sum = S.s.reduce((a, x, i) => (x ? {c: a.c + site.buys[i][3] * 10, v: a.v + x[2] * 10} : a), {c: 0, v: 0});
  assert.equal(last, sum.v / sum.c, '끝 점 = 총 평가 금액 셈');
  assert.equal(applyLive(site, liveOf({...NOW, prices: {...NOW.prices, p: {'000001': 1200}}}, '2026-12-01')), 0); assert.equal(site.sell.tt.days.length, 3);
});

test('파는 줄 일곱(기록 창 ④) — 장 중 「들고 있음」은 그때 값 · 88원 줄 = 진짜 장부(「얼마 벌었나요?」 큰 수와 같음) · 판 것 · 판 수 · 들고 있는 수는 그대로 · 줄마다 판 셈이 없으면 그대로(주문 1207-1125)', () => {
  const s = [['h', '2026-12-01', 1000, 7], ['c', '2026-11-27', 830, 4], ['h', '2026-12-01', 900, 4]];
  const mk = (withSl = true) => { const S = s.map(x => [...x]), L1 = [['h', '2026-12-01', 1000, 7], ['h', '2026-12-01', 950, 4], ['c', '2026-11-30', 880, 3]];
    const c7 = {rule: 'cut7-v1', lines: [96.5, 88], base: 88, rows: [{line: 96.5, g: -2500, ns: 1, nh: 2}, {line: 88, g: -3200, ns: 1, nh: 2}]};
    if (withSl) Object.defineProperty(c7, 'sl', {value: [L1, S], enumerable: false});
    return {qty: 10, now: {'000001': [1000, '2026-12-01'], '000002': [950, '2026-12-01'], '000009': [900, '2026-12-01']},
      buys: [['2026-11-20', 1, '000001', 1100], ['2026-11-21', 1, '000002', 950], ['2026-11-25', 1, '000009', 1000]], sell: {s: S, c7}}; };
  const site = mk();
  assert.equal(applyLive(site, liveOf({...NOW, prices: {...NOW.prices, p: {'000001': 1200, '000002': 1000}}}, '2026-12-01')), 2);
  // 96.5 줄: 000001 들고 있음 1200(그때) · 000002 들고 있음 1000(그때) · 000009 판 것 880 → (1200 − 1100 + 1000 − 950 + 880 − 1000) × 10 = 300
  assert.deepEqual(site.sell.c7.rows.map(r => [r.line, r.g, r.ns, r.nh]), [[96.5, 300, 1, 2], [88, -1200, 1, 2]], '88원 줄 = (1200 − 1100 + 830 − 950 + 900 − 1000) × 10');
  const big = site.sell.s.reduce((a, x, i) => a + (x[2] - site.buys[i][3]) * 10, 0);
  assert.equal(site.sell.c7.rows[1].g, big, '88원 줄 = 진짜 장부(그때 값)');
  assert.ok(!Object.keys(site.sell.c7).includes('sl') && !JSON.stringify(site.sell.c7).includes('"sl"'), '줄마다 판 셈은 JSON 에 안 씀');
  // 줄마다 판 셈이 없는 옛 자료 — 그대로
  const old = mk(false); const rows0 = JSON.stringify(old.sell.c7.rows);
  applyLive(old, liveOf({...NOW, prices: {...NOW.prices, p: {'000001': 1200}}}, '2026-12-01')); assert.equal(JSON.stringify(old.sell.c7.rows), rows0);
});

test('sellsOf — 줄마다 판 셈(c7.sl)을 JSON 밖에 둠 · 88원 줄은 진짜 장부 s 그 배열(주문 1207-1125)', () => {
  const t = src('scripts/atlas11/next/su21_settle.mjs');
  assert.ok(t.includes("Object.defineProperty(out.c7, 'sl', {value: c7s, enumerable: false});") && t.includes('c7s.push(sL);'));
  assert.ok(t.indexOf('const R7 = site?.sell?.c7, S7 = R7?.sl;') > t.indexOf('export function applyLive('), 'applyLive 가 다시 셈');
});
