// 사장님께 여쭐 일(주문 1202-0701 · 사장님 2026-12-02 07:01 「스마트한 시스템으로 해봐」 — 물음 「새로 오래 멈춘 회사가 생기면 감시 방 카톡 보고에서 먼저 여쭙게 할까요?」의 답)
//   날마다 받기가 새 판 manifest.asks 를 셈 → 감시 방이 카톡 「🙋 사장님 확인 기다림」으로 옮김
//   묻는 곳 = 거래가 오래 멈췄는데 아직 아무도 정하지 않은 곳만 · 그대로 둔 곳(held) · 그대로 두라 하신 곳(keep) · 바뀔 묶음에 든 곳(next)은 묻지 않음 · 다시 거래하면 저절로 빠짐
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {stillList, stillAsks, hidesPrediction} from '../../lib/atlas11/board.mjs';
import {refillPlan} from '../../lib/atlas11/universe-refill.mjs';
import {setKeep, keptCodes} from '../../scripts/atlas11/universe/refill.mjs';

const S = Array.from({length: 60}, (_, i) => new Date(Date.UTC(2026, 9, 1 + i)).toISOString().slice(0, 10)), asOf = S.at(-1);
/** 앞 n 장날만 값이 오고 넷째 장날부터 같은 값 — 끝에서 오래 멈춤(값이 안 온 장날 포함) */
const stuck = (code, name, industry, n = 30) => ({code, name, industry, prices: S.slice(0, n).map((date, i) => ({date, close: i < 3 ? 900 + i : 999}))});
const live = {code: '005930', name: '삼성전자', industry: '반도체', prices: S.map((date, i) => ({date, close: 1000 + (i % 7)}))};
const assets = [live, stuck('111110', '새로멈춤', '기계'), stuck('066790', '씨씨에스', '방송'), stuck('066410', '버킷스튜디오', '통신'), stuck('222220', '그대로둠', '음식'), stuck('333330', '바뀔곳그대로', '종이')];
const input = {universe: {id: 'u-test', held: [{code: '066790'}]}, calendar: {sessions: S.slice(0, 10)}, assets};
const universeNext = {dropped: [{code: '066410'}], held: [{code: '333330'}]};
const keep = [{code: '222220', at: '2026-12-02 08:00', why: '그대로'}];

test('묻는 곳은 아직 아무도 정하지 않은 곳만 — 그대로 둔 곳 · 그대로 두라 하신 곳 · 바뀔 묶음에서 빠질 곳 · 바뀔 묶음에서 그대로 둘 곳은 묻지 않음 · 거래하는 곳은 없음', () => {
  const still = stillList({input, sessions: S, asOf, universeNext, keep});
  assert.deepEqual(still.map(x => [x.code, x.held, x.kept, x.next]), [['111110', false, false, null], ['066790', true, false, null], ['066410', false, false, 'out'], ['222220', false, true, null], ['333330', false, false, 'held']]);
  const asks = stillAsks(still, asOf);
  assert.deepEqual(asks, [{kind: 'still', code: '111110', name: '새로멈춤', industry: '기계', since: '2026-10-04', line: '새로멈춤은 10월 4일부터 거래가 멈췄어요. 같은 업종 다음 차례로 바꿀까요?'}]);
  assert.deepEqual(stillAsks(stillList({input, sessions: S, asOf, universeNext, keep: ['111110', ...keep]}), asOf), [], '그대로 두라 하시면 다시 여쭙지 않음(번호 글도 받음)');
  const again = {...input, assets: input.assets.map(a => a.code === '111110' ? {...a, prices: S.map((date, i) => ({date, close: 900 + (i % 5)}))} : a)};
  assert.deepEqual(stillAsks(stillList({input: again, sessions: S, asOf, universeNext, keep}), asOf), [], '다시 거래하면 저절로 사라짐');
  assert.deepEqual(stillAsks(null), []); assert.deepEqual(stillAsks(stillList({input, sessions: S, asOf: null})), []);
});

test('여쭙는 글 — 은 · 는 · 지난해면 해까지 · 쉬운 말 문(영어 소문자 · 「%」 · 괄호 · 「·」 둘 · 앞날 말 0 · 한 문장 35자 · 숫자 셋까지)', () => {
  const one = (name, since) => stillAsks([{code: '000001', name, industry: '통신', since, held: false, kept: false, next: null}], '2026-12-02')[0].line;
  assert.equal(one('씨씨에스', '2025-06-20'), '씨씨에스는 2025년 6월 20일부터 거래가 멈췄어요. 같은 업종 다음 차례로 바꿀까요?');
  assert.equal(one('SK텔레콤', '2026-11-03'), 'SK텔레콤은 11월 3일부터 거래가 멈췄어요. 같은 업종 다음 차례로 바꿀까요?');
  assert.equal(one('엔케이젠바이오텍코리아', '2024-03-25'), '엔케이젠바이오텍코리아는 2024년 3월 25일부터 거래가 멈췄어요. 같은 업종 다음 차례로 바꿀까요?');
  assert.equal(one('ABC', null), 'ABC는 거래가 멈췄어요. 같은 업종 다음 차례로 바꿀까요?');
  for (const t of [one('씨씨에스', '2025-06-20'), one('엔케이젠바이오텍코리아', '2024-03-25'), one('SK텔레콤', '2026-11-03')]) {
    assert.doesNotMatch(t, /[a-z]|%|[()]|·.*·/, t); assert.equal(hidesPrediction(t), false, t);
    for (const s of t.split(/(?<=[.?])\s+/)) { assert.ok(s.replace(/\s/g, '').length <= 35, '한 문장 35자 — ' + s); assert.ok((s.match(/\d+/g) ?? []).length <= 3, '숫자 셋까지 — ' + s); }
  }
});

test('빈자리 채우기는 그대로 두라 하신 곳을 건너뜀(skip) · 그대로 적기(setKeep)는 한 번만 · 지우지 않음 · 번호 · 때 · 말씀이 없으면 막음', async () => {
  const plan = s => refillPlan({input: {...input, universe: {id: 'u-test'}}, sessions: S, asOf, ref: {queues: new Map()}, fresh: new Map(), skip: s}).map(p => p.out.code);
  assert.deepEqual(plan(null), ['111110', '066790', '066410', '222220', '333330']);
  assert.deepEqual(plan(new Set(['222220'])), ['111110', '066790', '066410', '333330']);
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'keep-'));
  await fs.mkdir(path.join(dir, 'config/atlas11'), {recursive: true});
  await fs.writeFile(path.join(dir, 'config/atlas11/universe.json'), JSON.stringify({schema: 'atlas11-universe-config-1', current: {id: 'u-test'}, next: null}));
  assert.deepEqual([...await keptCodes(dir)], []);
  const a = await setKeep(dir, {code: '066790', name: '씨씨에스', at: '2026-12-02 08:00', why: '그대로 둬'});
  assert.equal(a.added, true); assert.deepEqual([...await keptCodes(dir)], ['066790']);
  const b = await setKeep(dir, {code: '066790', at: '2026-12-03 08:00', why: '또'}); assert.equal(b.added, false);
  const cfg = JSON.parse(await fs.readFile(path.join(dir, 'config/atlas11/universe.json'), 'utf8'));
  assert.deepEqual(cfg.keep, [{code: '066790', name: '씨씨에스', at: '2026-12-02 08:00', by: '사장님', why: '그대로 둬'}]); assert.equal(cfg.current.id, 'u-test', '다른 칸은 그대로');
  await assert.rejects(setKeep(dir, {code: '66790', at: 'x', why: 'y'}), /KEEP_ARGS/); await assert.rejects(setKeep(dir, {code: '066790', at: '', why: 'y'}), /KEEP_ARGS/);
  await fs.rm(dir, {recursive: true, force: true});
});
