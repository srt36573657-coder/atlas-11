// 예비 예약 문 — 오래 값이 안 오는 곳만 남은 날 · 앞선 날 예약이 늦게 돈 때(주문 1201-2026 · 사장님 2026-12-01(서울) 20:26 「응」)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {alreadyDone, runDone, lastDaysOf, LONG_GONE_DAYS} from '../../scripts/atlas11/already_done.mjs';

const root = path.resolve(new URL('../..', import.meta.url).pathname);
const day = '2026-12-01';
const base = {dayKST: day, at: '2026-12-01T07:59:00Z', session: true, status: 'partial', exitCode: 2, confirmedTodayStocks: 362, expectedStocks: 365, unconfirmedCodes: ['066410', '182400', '066790']};
const gone = {'066410': '2026-10-02', '182400': '2026-10-02', '066790': '2026-10-02'};
const evening = '2026-12-01T09:58:00Z'; // 18:58 KST

test('오래 값이 안 오는 세 곳만 남은 날은 끝난 것 — 같은 날 예비 예약은 건너뜀', () => {
  const r = alreadyDone(base, evening, gone);
  assert.equal(r.skip, true);
  assert.match(r.reason, /^오늘 실행 완료\(.* · 362\/365 · 남은 3곳은 오래 값이 안 옴\(066410 2026-10-02 · 182400 2026-10-02 · 066790 2026-10-02\)\)$/);
  assert.equal(runDone(base, gone).done, true);
});

test('남은 곳 가운데 하나라도 요즘 값이 있던 곳(어제까지 옴)이면 다시 받음', () => {
  assert.equal(alreadyDone(base, evening, {...gone, '066790': '2026-11-30'}).skip, false);
  assert.equal(alreadyDone(base, evening, {'066410': '2026-10-02', '182400': '2026-10-02'}).skip, false, '마지막 값 날을 못 읽은 곳이 있으면 다시 받음');
  const edge = {...gone, '066790': '2026-11-24'}; // 7일 앞 = 「7일 넘게」가 아님
  assert.equal(LONG_GONE_DAYS, 7);
  assert.equal(alreadyDone(base, evening, edge).skip, false, '꼭 7일 앞은 아직 오래가 아님');
  assert.equal(alreadyDone(base, evening, {...gone, '066790': '2026-11-23'}).skip, true, '8일 앞은 오래');
});

test('수가 맞지 않거나 · 남은 곳이 너무 많거나 · 실패면 다시 받음', () => {
  assert.equal(alreadyDone({...base, confirmedTodayStocks: 361}, evening, gone).skip, false, '확정 + 남은 곳 ≠ 묶음 곳 수');
  const many = Array.from({length: 11}, (_, i) => String(100000 + i));
  assert.equal(alreadyDone({...base, confirmedTodayStocks: 354, unconfirmedCodes: many}, evening, Object.fromEntries(many.map(c => [c, '2026-10-02']))).skip, false, '열한 곳 넘게 남음');
  assert.equal(alreadyDone({...base, status: 'failed'}, evening, gone).skip, false);
  assert.equal(alreadyDone({...base, exitCode: 1}, evening, gone).skip, false);
  assert.equal(alreadyDone({...base, unconfirmedCodes: []}, evening, gone).skip, false, '남은 곳 없는 partial');
  assert.equal(alreadyDone({...base, unconfirmedCodes: undefined}, evening, gone).skip, false, '옛 기록(남은 곳 목록 없음)');
});

test('앞선 날 예약이 다음 날 새벽 · 낮에 늦게 돈 때 — 15:40 전이고 앞선 날 일이 끝났으면 건너뜀', () => {
  const lateNight = '2026-12-01T19:58:00Z'; // 12-02 04:58 KST
  const r = alreadyDone(base, lateNight, gone);
  assert.equal(r.skip, true);
  assert.match(r.reason, /^앞선 날\(2026-12-01\) 일은 끝남 · 오늘 장 값은 15:40 뒤/);
  assert.equal(alreadyDone({...base, status: 'complete', exitCode: 0, confirmedTodayStocks: 365, unconfirmedCodes: []}, '2026-12-02T06:00:00Z').skip, true, '15:00 KST · 앞선 날 모두 확정');
  assert.equal(alreadyDone(base, lateNight, {...gone, '066790': '2026-11-30'}).skip, false, '앞선 날 일이 덜 끝났으면 늦게라도 받음');
  assert.equal(alreadyDone(base, '2026-12-02T06:40:00Z', gone).skip, false, '15:40 KST 부터는 오늘 장을 받음');
  assert.equal(alreadyDone({dayKST: '2026-12-05', status: 'complete', session: false}, '2026-12-05T20:00:00Z').skip, true, '토요일 휴장 기록 · 일요일 05:00');
});

test('예전 규칙 그대로 — 모두 확정 · 휴장 · 부분 · 어제 기록(15:40 뒤)', () => {
  const now = '2026-09-30T07:37:00.000Z';
  assert.equal(alreadyDone(null, now).skip, false);
  assert.equal(alreadyDone({dayKST: '2026-09-29', status: 'complete', exitCode: 0, confirmedTodayStocks: 52}, now).skip, false, '어제 기록 · 16:37 KST');
  assert.equal(alreadyDone({dayKST: '2026-09-30', at: '2026-09-30T07:05:00Z', status: 'complete', exitCode: 0, confirmedTodayStocks: 52}, now).reason, '오늘 실행 완료(2026-09-30T07:05:00Z · 52/52)');
  assert.equal(alreadyDone({dayKST: '2026-09-30', status: 'partial', exitCode: 2, confirmedTodayStocks: 51}, now).reason, '오늘 앞선 실행이 끝나지 않음(partial · 종료코드 2 · 확정 51/52)');
  assert.equal(alreadyDone({dayKST: '2026-10-05', status: 'complete', session: false}, '2026-10-05T07:07:00Z').reason, '휴장일 기록 이미 있음');
});

test('명령 — 남은 곳의 마지막 값 날을 view 파일에서 읽어 거름', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'done-long-'));
  await fs.mkdir(path.join(dir, 'reports/atlas11/operations'), {recursive: true});
  await fs.mkdir(path.join(dir, 'public/data/atlas11/view/stocks'), {recursive: true});
  const today = new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10);
  await fs.writeFile(path.join(dir, 'reports/atlas11/operations/latest.json'), JSON.stringify({...base, dayKST: today, at: new Date().toISOString()}));
  for (const c of base.unconfirmedCodes) await fs.writeFile(path.join(dir, 'public/data/atlas11/view/stocks', c + '.json'), JSON.stringify({code: c, date: '2026-10-02'}));
  assert.deepEqual(await lastDaysOf(dir, [...base.unconfirmedCodes, '../x', 7]), gone, '번호 꼴이 아닌 것은 읽지 않음');
  const out = execFileSync(process.execPath, [path.join(root, 'scripts/atlas11/already_done.mjs')], {cwd: dir, encoding: 'utf8'});
  assert.match(out, /^skip=true\nreason=오늘 실행 완료\(.* · 362\/365 · 남은 3곳은 오래 값이 안 옴/);
  await fs.rm(path.join(dir, 'public/data/atlas11/view/stocks/066790.json'));
  const out2 = execFileSync(process.execPath, [path.join(root, 'scripts/atlas11/already_done.mjs')], {cwd: dir, encoding: 'utf8'});
  assert.match(out2, /^skip=false\nreason=오늘 앞선 실행이 끝나지 않음/, '한 곳 파일을 못 읽으면 다시 받음');
  await fs.rm(dir, {recursive: true, force: true});
});
