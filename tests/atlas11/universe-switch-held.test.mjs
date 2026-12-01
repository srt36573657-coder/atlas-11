// 묶음 바꾸기 — 그대로 둔 회사(held · 거래가 오래 멈췄는데 같은 업종에 대신할 회사가 없음)는 종가가 오지 않아도 바꿈(주문 1202-0214 · 사장님 2026-12-02 02:14 「… 최고에 선택을 해서 만들어내」)
//   365곳 빈자리 채우기(n365-v2): 버킷스튜디오 → SK텔레콤 · 엔케이젠바이오텍코리아 → 바디텍메드 · 방송 씨씨에스는 그대로(대신할 회사 없음 · 365곳을 지킴)
//   날마다 받기는 「새 묶음 오늘 종가가 모두 확정」일 때만 바꾸므로 그대로 둔 회사가 있으면 영영 못 바꿈 → 그 회사만 빼고 셈 · 그대로 둔 회사가 없으면 예전 잣대 그대로
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {runDaily} from '../../lib/atlas11/daily.mjs';
import {collect} from '../../scripts/atlas11/collect_naver.mjs';
import {readRecords, currentRecords} from '../../lib/atlas11/records.mjs';
import {loadRetired, UNIVERSE_CONFIG} from '../../lib/atlas11/universe-switch.mjs';
import {tempRoot, root, readJSON, INPUT_928} from './helpers.mjs';

const NOW = '2026-09-29T07:05:00.000Z', TODAY = '2026-09-29';
const noSleep = async () => {};
const ymd = d => d.replace(/-/g, '');
const xml = (symbol, rows) => `<?xml version="1.0" encoding="EUC-KR" ?><protocol><chartdata symbol="${symbol}" name="합성" count="${rows.length}" timeframe="day" precision="0">${rows.map(r => `<item data="${ymd(r.date)}|${r.open}|${r.high}|${r.low}|${r.close}|${r.volume}" />`).join('')}</chartdata></protocol>`;
const respond = (body, status = 200) => new Response(body, {status, headers: {'content-type': 'text/xml; charset=EUC-KR'}});

/** 새 묶음 = 옛 52곳 가운데 앞 50곳 그대로 + 51번째 자리에 새 회사(가짜 990010) + 52번째 회사는 그대로 두되 값이 오지 않음(held) */
async function setup({held = true} = {}) {
  const dir = await tempRoot();
  for (const [src, dst] of [[INPUT_928, 'public/data/input.json'], ['public/data/rolling-calendar.json', 'public/data/rolling-calendar.json']]) {
    await fs.mkdir(path.dirname(path.join(dir, dst)), {recursive: true}); await fs.copyFile(path.join(root, src), path.join(dir, dst));
  }
  const old = await readJSON(INPUT_928), stuck = old.assets[51].code;
  const fresh = {...old.assets[50], id: 51, code: '990010', name: '가짜990010', priceSource: {provider: 'NAVER', note: '합성'}, prices: old.assets[50].prices.map(p => ({date: p.date, close: p.close, volume: 1000}))};
  const assets = old.assets.map((a, i) => i === 50 ? fresh : a);
  const next = {...old, assets, universe: {id: 'u2-held', label: '그대로 둔 회사가 있는 묶음', rules: 'test', ...(held ? {held: [{code: stuck, name: old.assets[51].name, industry: '방송'}]} : {})}, priceRevisions: []};
  const text = JSON.stringify(next), nextFile = 'reports/atlas11/universe/held/next-input.json';
  await fs.mkdir(path.dirname(path.join(dir, nextFile)), {recursive: true}); await fs.writeFile(path.join(dir, nextFile), text);
  await fs.mkdir(path.dirname(path.join(dir, UNIVERSE_CONFIG)), {recursive: true});
  await fs.writeFile(path.join(dir, UNIVERSE_CONFIG), JSON.stringify({schema: 'atlas11-universe-config-1', order: {by: '사장님'}, current: {id: 'u1-sector52'}, next: {id: 'u2-held', count: assets.length, proposal: 'reports/atlas11/universe/held/proposal.json', input: nextFile, inputSHA256: createHash('sha256').update(text).digest('hex'), switchOn: TODAY}}));
  // 오늘 봉 하나(지난 종가 ×1.01) · 그대로 둔 회사(stuck)는 응답 없음(거래정지)
  const lastClose = new Map([...old.assets, ...assets].map(a => [a.code, a.prices.at(-1).close]));
  const fetch = async url => { const s = new URL(url).searchParams.get('symbol') ?? /\/item\/([^/]+)\/day/.exec(new URL(url).pathname)?.[1]; if (s === stuck) return respond('no', 404); const p = lastClose.get(s) ?? 10000, c = Math.round(p * 1.01); return respond(xml(s, [{date: TODAY, open: p, high: Math.max(p, c), low: Math.min(p, c), close: c, volume: 123456}])); };
  const collector = (input, window) => collect(input, window, {fetch, now: NOW, count: 1, finalityDelayMs: 0, politeDelayMs: 0, market: [], sleep: noSleep, retries: 0});
  const buildView = async () => ({boardId: 'b', files: 1});
  return {dir, old, next, stuck, collector, buildView};
}

test('그대로 둔 회사(held)가 있으면 그 회사만 빼고 셈 — 나머지 51곳 오늘 종가가 모두 확정이면 바꿈 · 옛 입력은 보관 · 바꾼 기록 하나', async () => {
  const {dir, old, next, stuck, collector, buildView} = await setup();
  const r = await runDaily({now: NOW, rootDir: dir, collector, buildView});
  assert.equal(r.universe?.switched, true, JSON.stringify({u: r.universe, w: r.warnings}).slice(0, 500));
  assert.equal(r.universe.to, 'u2-held'); assert.equal(r.universe.kept, 51); assert.equal(r.universe.added, 1);
  const now = JSON.parse(await fs.readFile(path.join(dir, 'public/data/input.json'), 'utf8'));
  assert.equal(now.universe.id, 'u2-held'); assert.deepEqual(now.assets.map(a => a.code), next.assets.map(a => a.code));
  assert.ok(now.assets.filter(a => a.code !== stuck).every(a => a.prices.at(-1).date === TODAY), '그대로 둔 회사 말고는 모두 오늘 종가');
  assert.notEqual(now.assets.find(a => a.code === stuck).prices.at(-1).date, TODAY, '그대로 둔 회사는 오늘 종가 없음(지어내지 않음)');
  assert.equal(r.exitCode, 2, '그대로 둔 회사 종가가 없으니 그날은 「다 못 받음」(예비 예약 문이 오래 값이 안 오는 곳으로 셈)');
  const retired = await loadRetired(dir); assert.equal(retired.length, 1); assert.deepEqual(retired[0].input.assets.map(a => a.code), old.assets.map(a => a.code));
  assert.equal(currentRecords(await readRecords(dir, 'operation')).filter(x => x.body.kind === 'universe_switch').length, 1);
});

test('그대로 둔 회사 표시가 없으면 예전 잣대 그대로 — 새 묶음 한 곳이라도 종가가 없으면 바꾸지 않음', async () => {
  const {dir, collector, buildView} = await setup({held: false});
  const r = await runDaily({now: NOW, rootDir: dir, collector, buildView});
  assert.equal(r.universe?.switched, false);
  assert.match(r.universe.reason, /^새 52곳 오늘\(2026-09-29\) 확정 종가 51\/52 · 52곳 모두 확인될 때만 바꿈/);
  const now = JSON.parse(await fs.readFile(path.join(dir, 'public/data/input.json'), 'utf8'));
  assert.notEqual(now.universe?.id, 'u2-held');
});
