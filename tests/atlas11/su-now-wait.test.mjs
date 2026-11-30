// 지금 시장 받기 — 받는 때 맞추기(주문 1130-0907 · 사장님 2026-11-30(서울) 09:07 「업데이트 9시 부터 1시간 간격으로 8번 하라 아주 정밀하게 하라 그리고 시스템에 세팅 하라」)
//   하루 여덟 번(09:01 ~ 16:01) · 정각 1분까지 기다림 · 늦게 여는 날 아침(주문 1119-0226) · 늦게 닫는 날 마지막 회차
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {SLOTS, LEAD_MIN, waitPlan, lateOf} from '../../scripts/atlas11/next/su_now_wait.mjs';

const at = kst => Date.parse(kst + '+09:00'); // 한국 시각 글 → ms
const SUNEUNG = {day: '2027-11-18', open: '10:00', close: '16:30', why: '수능 날(시험용)'};
const CAL = {days: [SUNEUNG], janHolidays: {}};

test('하루 여덟 번 — 09:01 부터 16:01 까지 한 시간마다', () => {
  assert.deepEqual([...SLOTS], ['09:01', '10:01', '11:01', '12:01', '13:01', '14:01', '15:01', '16:01']);
  assert.ok(SLOTS.some(s => /^13:[0-5]\d$/.test(s)), '오후 1시 꾀(주문 1129-0018)는 13:00 ~ 13:59 값');
  assert.ok(LEAD_MIN >= 5 && LEAD_MIN < 60);
});

test('정각 1분 — 몇 분 앞에 누르면 그 때(+2초)까지 기다림', () => {
  assert.equal(new Date(Date.UTC(2026, 11, 1)).getUTCDay(), 2); // 12월 1일 화요일
  const a = waitPlan(at('2026-12-01T08:58:30'), CAL);
  assert.equal(a.slot, '09:01'); assert.equal(a.target, '09:01'); assert.equal(a.wait, 152);
  const b = waitPlan(at('2026-12-01T15:56:10'), CAL);
  assert.equal(b.slot, '16:01'); assert.equal(b.wait, 292);
  const c = waitPlan(at('2026-12-01T12:56:00'), CAL);
  assert.equal(c.slot, '13:01'); assert.equal(c.wait, 302);
  for (const s of SLOTS) { // 회차마다: 5분 앞에 누르면 그 회차까지
    const [h, m] = s.split(':').map(Number), p = waitPlan(at(`2026-12-01T${String(h - 1).padStart(2, '0')}:${String(m + 55).padStart(2, '0')}:00`), CAL);
    assert.equal(p.slot, s); assert.equal(p.wait, 302);
  }
});

test('늦게 누른 것 · 밤 · 주말은 기다리지 않음', () => {
  assert.equal(waitPlan(at('2026-12-01T09:03:00'), CAL).wait, 0);
  assert.equal(waitPlan(at('2026-12-01T16:05:00'), CAL).wait, 0);
  assert.equal(waitPlan(at('2026-12-01T23:00:00'), CAL).wait, 0);
  assert.equal(waitPlan(at('2026-12-01T08:40:00'), CAL).wait, 0); // 6분보다 앞
  assert.equal(new Date(Date.UTC(2026, 11, 5)).getUTCDay(), 6); // 12월 5일 토요일
  assert.equal(waitPlan(at('2026-12-05T08:58:00'), CAL).wait, 0);
  assert.equal(waitPlan(at('2026-12-01T09:01:30'), CAL).wait, 0); // 받는 때가 지났으면 바로
});

test('늦게 여는 날 — 아침 회차는 장이 연 지 61분 뒤 · 마지막 회차는 장이 닫힌 지 31분 뒤', () => {
  assert.equal(new Date(Date.UTC(2027, 10, 18)).getUTCDay(), 4); // 2027년 11월 18일 목요일
  const a = waitPlan(at('2027-11-18T08:56:30'), CAL);
  assert.equal(a.target, '11:01'); assert.equal(a.wait, 7472);
  assert.equal(waitPlan(at('2027-11-18T09:56:30'), CAL).wait, 3872);
  assert.equal(waitPlan(at('2027-11-18T10:56:30'), CAL).wait, 272);
  const z = waitPlan(at('2027-11-18T15:56:30'), CAL);
  assert.equal(z.target, '17:01'); assert.equal(z.wait, 3872);
  assert.equal(waitPlan(at('2027-11-18T13:56:30'), CAL).wait, 272); // 낮 회차는 보통 날처럼
  assert.equal(waitPlan(at('2027-11-18T07:00:00'), CAL).wait, 0); // 밤 · 새벽에 손으로 누른 것
});

test('새해 첫 거래일은 스스로 셈 — 오전 10시에 엶 · 닫는 때는 보통', () => {
  assert.equal(lateOf('2027-01-04', {days: []})?.open, '10:00'); // 1월 2 · 3일이 주말
  assert.equal(lateOf('2027-01-05', {days: []}), null);
  assert.equal(lateOf('2027-01-05', {days: [], janHolidays: {'2027': ['2027-01-04']}})?.open, '10:00');
  assert.equal(waitPlan(at('2027-01-04T08:56:30'), {days: []}).target, '11:01');
  assert.equal(waitPlan(at('2027-01-04T15:56:30'), {days: []}).wait, 272);
});

test('목록을 못 읽어도 정각 1분 맞추기는 함', () => {
  assert.equal(waitPlan(at('2026-12-01T08:58:30'), null).wait, 152);
  assert.equal(waitPlan(at('2027-11-18T08:56:30'), null).wait, 272);
  assert.equal(lateOf('2027-11-18', null), null);
});

test('깃허브 일 첫 단계가 받는 때 맞추기 · 받기보다 앞', () => {
  const wf = fs.readFileSync(new URL('../../.github/workflows/atlas11-su-now.yml', import.meta.url), 'utf8');
  const w = wf.indexOf('node scripts/atlas11/next/su_now_wait.mjs'), g = wf.indexOf('node scripts/atlas11/next/su_now.mjs');
  assert.ok(w > 0 && g > w, '받는 때 맞추기가 받기 앞에 있어야 함');
  assert.ok(!/cron:/.test(wf), '깃허브 자체 예약은 두지 않음(주문 1119-0218)');
  assert.match(wf, /timeout-minutes:\s*(9\d|1\d\d)/, '늦게 여는 날 아침 · 늦게 닫는 날 마지막 회차를 기다릴 시간');
});

test('스스로 부르기 — DRY 면 셈만 하고 바로 끝', () => {
  const out = execFileSync(process.execPath, [new URL('../../scripts/atlas11/next/su_now_wait.mjs', import.meta.url).pathname],
    {env: {...process.env, NOW_ISO: '2026-12-01T08:58:30+09:00', DRY: '1', LATE: '/nonexistent/late-open.json'}, encoding: 'utf8'});
  const p = JSON.parse(out.split('\n').find(l => l.startsWith('{')));
  assert.equal(p.slot, '09:01'); assert.equal(p.wait, 152);
  assert.match(out, /2분 32초 기다렸다가 받음/);
});
