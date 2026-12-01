// 365곳 빈자리 채우기(n365-v2) 시험 — 주문 1202-0214(사장님 2026-12-02 02:14 「음 예이전트 50개 만들어서 공부 해 이 분야 에 대해 그래서 토론해 그런 다음 최고에 선택을 해서 만들어내」)
//   거래가 오래 멈춘 회사(버킷스튜디오 · 엔케이젠바이오텍코리아 · 씨씨에스)를 같은 업종 다음 차례로 채움 · 남는 곳은 그대로 · 지난 기록은 고치지 않음
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {N365, N365_V2, stillRunOf, historyCheck, selectSplit365} from '../../lib/atlas11/universe.mjs';
import {memberStillOf, enterWhyNot, refillPlan, refillInput} from '../../lib/atlas11/universe-refill.mjs';

const root = path.resolve(new URL('../..', import.meta.url).pathname);
// 장날 620개(평일) — 2024-01-01 부터
const sessions = (() => { const out = []; for (let t = Date.UTC(2024, 0, 1); out.length < 620; t += 864e5) { const d = new Date(t); if (d.getUTCDay() % 6) out.push(d.toISOString().slice(0, 10)); } return out; })();
const asOf = sessions.at(-1);
const walk = (base, quietTail = 0, k = 1) => sessions.map((date, i) => { const still = i >= sessions.length - quietTail; const p = still ? null : base + ((i * 37 * k) % 11) - 5; return {date, close: p, volume: still ? 0 : 1000 + i}; })
  .map((r, i, a) => r.close == null ? {...r, close: a.slice(0, i).reverse().find(x => x.close != null).close} : r);
const cand = (code, cap, {sector = '시험업종', quiet = 0, profit = true, ok = true} = {}) => {
  const rows = walk(1000 + cap % 500, quiet);
  return {code, name: '회사' + code, sector, ksic: null, endType: 'stock', capRank: 1000 - cap, marketCapEok: cap,
    metrics: ok ? {fiscalYear: '2025.12', op: 10, opPrev: 9, net: 8, netPrev: 7, roe: 9, debt: 50} : profit ? {fiscalYear: '2025.12', op: 10, opPrev: -1, net: 8, netPrev: -2, roe: 3, debt: 50} : {fiscalYear: '2025.12', op: -10, opPrev: -9, net: -8, netPrev: -7, roe: -3, debt: 50},
    history: historyCheck(rows, sessions, {asOf}), _rows: rows, fchart: {url: 'u' + code, fetchedAt: '2026-12-01T17:30:00Z'}};
};

test('끝에서 거래 없이 같은 값인 줄 수 · 가격 이력 점검에 still', () => {
  const rows = [{date: '2026-01-01', close: 5, volume: 3}, {date: '2026-01-02', close: 7, volume: 9}, {date: '2026-01-05', close: 7, volume: 0}, {date: '2026-01-06', close: 7, volume: 0}];
  assert.equal(stillRunOf(rows), 2);
  assert.equal(stillRunOf(rows, '2026-01-02'), 0, 'asOf 뒤 줄은 보지 않음');
  assert.equal(stillRunOf([]), 0);
  assert.equal(stillRunOf([...rows, {date: '2026-01-07', close: 8, volume: 0}]), 1, '값이 바뀐 날부터 셈');
  assert.equal(historyCheck(walk(1000, 25), sessions, {asOf}).still, 25);
  assert.equal(historyCheck(walk(1000, 25), sessions, {asOf}).ok, true, 'n365-v1 잣대(거래 없는 날 허락)는 그대로 — 그래서 멈춘 회사가 들어왔음');
});

test('n365-v2 고르기: 끝에서 거래 없이 같은 값 20장날 이상이면 뺌 · n365-v1 은 옛 결과 그대로', () => {
  assert.equal(N365_V2.version, 'n365-v2'); assert.equal(N365_V2.stillMax, 20); assert.equal(N365.stillMax, undefined);
  const cands = [cand('100000', 900), cand('100010', 800), cand('100020', 700), cand('100030', 600, {quiet: 30}), cand('100040', 500, {quiet: 19}), cand('100050', 400), cand('100060', 300)];
  const one = {...N365, industries: 1, count: 5}, two = {...N365_V2, industries: 1, count: 5};
  assert.deepEqual(selectSplit365(cands, one).picked.map(c => c.code), ['100000', '100010', '100020', '100030', '100040'], 'v1 은 멈춘 회사도 고름(옛 셈 그대로)');
  const v2 = selectSplit365(cands, two);
  assert.deepEqual(v2.picked.map(c => c.code), ['100000', '100010', '100020', '100040', '100050'], 'v2 는 30장날 멈춘 회사를 빼고 다음 차례 · 19장날은 아직 멈춤이 아님');
  assert.deepEqual(v2.queues.get('시험업종').map(c => c.code), ['100000', '100010', '100020', '100040', '100050', '100060'], '업종 차례 전부(예비 명단)');
});

test('묶음 회사 멈춤 — 끝에서 같은 값 걸음 + 값이 안 온 장날이 20 이상', () => {
  const mk = (prices) => ({code: '066790', name: '씨씨에스', industry: '방송', prices});
  const flat = sessions.slice(0, 600).map((date, i) => ({date, close: i < 300 ? 1000 + i : 2205}));
  const st = memberStillOf(mk(flat), sessions, asOf);
  assert.equal(st.since, sessions[300]); assert.equal(st.steps, 299); assert.equal(st.gone, 20); assert.equal(st.long, true);
  const live = sessions.map((date, i) => ({date, close: 1000 + (i % 7)}));
  assert.equal(memberStillOf(mk(live), sessions, asOf).long, false, '날마다 움직이면 멈춤 아님');
  const short = sessions.map((date, i) => ({date, close: i >= sessions.length - 20 ? 5 : 1000 + (i % 7)}));
  assert.equal(memberStillOf(mk(short), sessions, asOf).steps, 19); assert.equal(memberStillOf(mk(short), sessions, asOf).long, false, '19걸음은 아직 아님(회사 쪽 잣대와 같음)');
  const gone = sessions.slice(0, -20).map((date, i) => ({date, close: 1000 + (i % 7)}));
  assert.equal(memberStillOf(mk(gone), sessions, asOf).long, true, '값이 20장날 오지 않음');
  assert.equal(memberStillOf(mk([]), sessions, asOf).long, false, '값 줄이 없으면 판단하지 않음');
});

test('들어올 회사 확인(n365-v2 ③) — 오래 멈춤 · 끝 250장날 거래 없는 날 60 이하 · 끝 20장날 18 이상 거래하고 값이 바뀜 · 이력 · 보통주 · 1300위 · 조심 알림', () => {
  const o = {sessions, asOf};
  assert.equal(enterWhyNot(cand('200000', 500), N365_V2, o), null);
  assert.equal(enterWhyNot(null, N365_V2, o), '새 모음에 없음');
  assert.equal(enterWhyNot(cand('200010', 500, {quiet: 25}), N365_V2, o), '거래가 오래 멈춤');
  assert.equal(enterWhyNot(cand('200020', 500, {quiet: 3}), N365_V2, o), '끝 20장날 가운데 거래한 날 17');
  assert.equal(enterWhyNot(cand('200021', 500, {quiet: 2}), N365_V2, o), null, '18장날 거래면 들어옴(심판 잣대 18)');
  const spread = cand('200030', 500); spread._rows = spread._rows.map((r, i) => i >= sessions.length - 250 && i < sessions.length - 30 && i % 3 === 0 ? {...r, volume: 0} : r);
  assert.match(enterWhyNot(spread, N365_V2, o), /^끝 250장날 가운데 거래 없는 날 7\d$/, '거래 없는 날이 60 넘음');
  const flat = cand('200040', 500); flat._rows = flat._rows.map((r, i) => i >= sessions.length - 20 ? {...r, close: 777} : r);
  assert.equal(enterWhyNot(flat, N365_V2, o), '끝 20장날 값이 한 번도 안 바뀜');
  assert.equal(enterWhyNot({...cand('200050', 500), endType: 'etf'}, N365_V2, o), '보통주 아님');
  assert.equal(enterWhyNot({...cand('200060', 500), capRank: 1306}, N365_V2, o), '시가총액 1300위 밖', '1,300위 밖에서는 채우지 않음(KNN 1,306위)');
  const short = cand('200070', 500); assert.match(enterWhyNot({...short, history: {...short.history, ok: false}}, N365_V2, o), /^가격 이력 부족/);
  assert.match(enterWhyNot(cand('200080', 500), N365_V2, {...o, notices: ['(주)회사 관리종목지정']}), /^조심 알림 — /);
  assert.equal(enterWhyNot(cand('200090', 500), N365_V2, {...o, notices: ['(주)회사 주주총회소집결의']}), null, '여느 알림은 괜찮음');
});

test('채우기 차례 — 예비 명단(고른 날 줄)에서 들어올 잣대를 넘은 첫 회사 · 없으면 새 모음 줄 · 그래도 없으면 그대로 둠(365곳)', () => {
  const flatAsset = (code, name, industry, id) => ({id, code, name, industry, prices: sessions.slice(0, 590).map((date, i) => ({date, close: i < 100 ? 900 + i : 1153}))});
  const liveAsset = (code, industry, id) => ({id, code, name: '회사' + code, industry, prices: sessions.map((date, i) => ({date, close: 1000 + (i % 9)}))});
  const input = {assets: [liveAsset('300000', '통신', 1), flatAsset('066410', '버킷스튜디오', '통신', 2), liveAsset('300010', '방송', 3), flatAsset('066790', '씨씨에스', '방송', 4)]};
  const fresh = new Map([['017670', cand('017670', 900)], ['036800', cand('036800', 800)], ['036630', cand('036630', 700, {quiet: 3})], ['058400', cand('058400', 300)]]);
  const ref = {queues: new Map([['통신', [{code: '300000'}, {code: '036630', name: '세종텔레콤'}, {code: '017670', name: 'SK텔레콤'}, {code: '036800'}]], ['방송', [{code: '300010'}]]])};
  const freshSel = {queues: new Map([['방송', [{code: '300010'}, {code: '058400', name: 'KNN'}]]])};
  const plan = refillPlan({input, sessions, asOf, ref, fresh, freshSel});
  assert.equal(plan.length, 2, '멈춘 두 곳만');
  assert.equal(plan[0].out.code, '066410'); assert.equal(plan[0].in.code, '017670', '세종텔레콤은 끝 20장날에 거래 없는 날이 있어 건너뜀');
  assert.deepEqual(plan[0].tried.map(t => [t.code, t.from, t.why]), [['036630', 'ref', '끝 20장날 가운데 거래한 날 17'], ['017670', 'ref', null]]);
  assert.equal(plan[1].in.code, '058400'); assert.equal(plan[1].from, 'fresh', '예비 명단이 비면 새 모음 줄');
  const none = refillPlan({input, sessions, asOf, ref, fresh, freshSel: null});
  assert.equal(none[1].in, null, '채울 회사가 없으면 그대로 둠(held — 365곳을 지킴)');
  assert.equal(none[0].in.code, '017670', '다른 자리는 그대로 채움');
  assert.equal(refillPlan({input: {assets: [liveAsset('300000', '통신', 1)]}, sessions, asOf, ref, fresh}).length, 0, '멈춘 곳이 없으면 할 일 없음');
});

test('새 입력 — 남는 회사는 한 글자도 그대로 · 같은 번호 자리에 새 회사 · 빠진 회사 값 고침 기록은 옛 보관본에', () => {
  const keep = {id: 1, code: '300000', name: '남는회사', industry: '통신', leaderStatus: '옛 글', quality: {rank: 1}, priceSource: {provider: 'NAVER'}, prices: [{date: sessions[0], close: 5}]};
  const out = {id: 2, code: '066410', name: '버킷스튜디오', industry: '통신', quality: {rank: 2}, prices: [{date: sessions[0], close: 1153}]};
  const base = {calendar: {sessions}, assets: [keep, out], universe: {id: 'u2-n365-v1-2026-10-05', label: '업종 73개 · 365곳', how: ['옛 줄']}, priceRevisions: [{code: '300000', date: 'x'}, {code: '066410', date: 'y'}], priceBasisReview: {asOf: '2026-10-01', carriedCodes: ['300000', '066410']}};
  const c = {...cand('017670', 900), name: 'SK텔레콤', industry: '통신', kind: 'profit', trend: null, fails: ['ROE 5% 미만']};
  const plan = [{out: {code: '066410', name: '버킷스튜디오', industry: '통신', since: '2023-06-14', last: '2026-10-02'}, in: c, from: 'ref', tried: []}];
  const next = refillInput(base, plan, {histories: {'017670': {rows: c._rows, url: 'u', fetchedAt: 't'}}, now: '2026-12-01T18:00:00Z', proposalId: 'u2-n365-v2-2026-12-02'});
  assert.equal(next.assets[0], keep, '남는 회사는 같은 객체');
  assert.equal(next.assets[1].id, 2); assert.equal(next.assets[1].code, '017670'); assert.equal(next.assets[1].prices.length, sessions.length);
  assert.match(next.assets[1].leaderStatus, /채움\(버킷스튜디오 자리 · 거래가 오래 멈춤 · 같은 업종 다음 차례\)/);
  assert.deepEqual(next.assets[1].quality.refill, {out: '066410', outName: '버킷스튜디오', from: 'ref'});
  assert.equal(next.universe.id, 'u2-n365-v2-2026-12-02'); assert.equal(next.universe.previous, 'u2-n365-v1-2026-10-05'); assert.equal(next.universe.rules, 'n365-v2');
  assert.deepEqual(next.universe.refill, [{industry: '통신', out: {code: '066410', name: '버킷스튜디오', since: '2023-06-14', last: '2026-10-02'}, in: {code: '017670', name: 'SK텔레콤', kind: 'profit', capRank: c.capRank, from: 'ref'}}]);
  assert.deepEqual(next.priceRevisions, [{code: '300000', date: 'x'}]); assert.deepEqual(next.priceBasisReview.carriedCodes, ['300000']);
  assert.deepEqual(base.assets[1].code, '066410', '옛 입력은 고치지 않음');
  assert.deepEqual(next.universe.held, []);
  // 대신할 회사가 없는 자리는 그대로 둠(held) — 그 회사는 묶음에 남고 · 줄에 까닭
  const held = {id: 3, code: '066790', name: '씨씨에스', industry: '방송', prices: [{date: sessions[0], close: 2205}]};
  const b2 = {...base, assets: [keep, out, held]}, p2 = [...plan, {out: {code: '066790', name: '씨씨에스', industry: '방송', since: '2025-06-20'}, in: null, from: null, tried: []}];
  const n2 = refillInput(b2, p2, {histories: {'017670': {rows: c._rows, url: 'u', fetchedAt: 't'}}, now: '2026-12-01T18:00:00Z', proposalId: 'u2-n365-v2-2026-12-02'});
  assert.equal(n2.assets.length, 3); assert.equal(n2.assets[2], held, '그대로 둔 회사는 같은 객체');
  assert.deepEqual(n2.universe.held.map(h => [h.code, h.industry, h.since]), [['066790', '방송', '2025-06-20']]);
  assert.match(n2.universe.held[0].why, /대신할 회사가 없음/);
  assert.match(n2.universe.how.at(-1), /n365-v2/);
});

test('명령 --check — 오래 멈춘 묶음 회사가 있으면 끝 코드 4 · 없으면 0(쓰지 않음)', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'refill-'));
  await fs.mkdir(path.join(dir, 'public/data'), {recursive: true});
  const live = {id: 1, code: '300000', name: '움직임', industry: '통신', prices: sessions.map((date, i) => ({date, close: 1000 + (i % 9)}))};
  const flat = {id: 2, code: '066410', name: '버킷스튜디오', industry: '통신', prices: sessions.slice(0, 590).map((date, i) => ({date, close: i < 9 ? 900 + i : 1153}))};
  await fs.writeFile(path.join(dir, 'public/data/rolling-calendar.json'), JSON.stringify({sessions}));
  await fs.writeFile(path.join(dir, 'public/data/input.json'), JSON.stringify({universe: {id: 'u'}, assets: [live, flat]}));
  let code = 0, out = '';
  try { out = execFileSync(process.execPath, [path.join(root, 'scripts/atlas11/universe/refill.mjs'), '--check'], {cwd: dir, encoding: 'utf8'}); } catch (e) { code = e.status; out = e.stdout; }
  assert.equal(code, 4); const j = JSON.parse(out);
  assert.equal(j.asOf, asOf); assert.deepEqual(j.still.map(s => [s.code, s.since, s.gone]), [['066410', sessions[9], 30]]);
  await fs.writeFile(path.join(dir, 'public/data/input.json'), JSON.stringify({universe: {id: 'u'}, assets: [live]}));
  assert.deepEqual(JSON.parse(execFileSync(process.execPath, [path.join(root, 'scripts/atlas11/universe/refill.mjs'), '--check'], {cwd: dir, encoding: 'utf8'})).still, []);
  await fs.rm(dir, {recursive: true, force: true});
});
