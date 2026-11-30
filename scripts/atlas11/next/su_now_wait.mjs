#!/usr/bin/env node
/**
 * 지금 시장 받기 — 받는 때 맞추기(깃허브 일 .github/workflows/atlas11-su-now.yml 의 첫 단계)
 *   주문 1130-0907 · 사장님 2026-11-30(서울) 09:07 「업데이트 9시 부터 1시간 간격으로 8번 하라 아주 정밀하게 하라 그리고 시스템에 세팅 하라」
 *   — docs/design/su-now-2026-11-30/order-0907.txt · 옛 판: 주문 1126-1743 하루 일곱 번(09:01 ~ 15:01)
 *
 *   ① 정각 1분: 받는 때 = 장이 열리는 날(평일) 한국 시각 09:01 · 10:01 · … · 16:01(하루 여덟 번 · 16:01 은 장이 끝난 뒤 값).
 *      예약 작업이 받는 때 몇 분 앞에 누르면, 그 때(+2초)까지 기다렸다가 받는다(LEAD_MIN 안에 누른 것만 · 밤에 손으로 누른 것은 안 기다림).
 *   ② 장이 늦게 여는 날(주문 1119-0226 · 사장님 2026-11-19(마카오) 02:26 「응」 · docs/design/su-now-2026-11-18/late-open.json):
 *      아침 회차는 장이 연 지 61분 뒤까지 기다린다(10:00 에 열면 11:01) — 예약이 몇 분 앞에 누르므로 08:50 부터 누른 것.
 *   ③ 장이 늦게 닫는 날(late-open.json 의 close 가 15:30 보다 늦음 · 수능 날 16:30): 마지막 회차(16:01)는 장이 닫힌 지 31분 뒤까지 기다린다(17:01).
 *   목록을 못 읽으면 ② · ③ 은 하지 않고 ① 만 한다.
 *
 *   node scripts/atlas11/next/su_now_wait.mjs   (NOW_ISO = 지금 대신 쓸 때 · DRY = 기다리지 않고 셈만 · LATE = 목록 파일)
 * 지키는 것: 앞날을 맞히지 않는다 · 사고팔기를 권하지 않는다 · 받는 때만 맞춘다(받는 값은 그대로)
 */
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';

export const SLOTS = Object.freeze(['09:01', '10:01', '11:01', '12:01', '13:01', '14:01', '15:01', '16:01']); // 하루 여덟 번(주문 1130-0907)
export const LEAD_MIN = 6;      // 받는 때 6분 안에 누른 것만 기다림(예약 작업은 5분 앞 · :56 에 깨어남)
export const MARGIN_S = 2;      // 받는 때 + 2초(시계가 조금 일러도 「정각 1분」 안에 받게)
export const AM_FROM = '08:50'; // 늦게 여는 날 아침 기다림을 시작하는 때(옛 판 09:00 — 예약이 08:56 에 깨어나 누르므로 당김)
export const PM_FROM = '15:50'; // 늦게 닫는 날 마지막 회차 기다림을 시작하는 때
export const CLOSE = '15:30';   // 보통 날 장이 닫히는 때
export const LATE_FILE = 'docs/design/su-now-2026-11-18/late-open.json';

const KST = 9 * 3600000, HM = /^\d{2}:\d{2}$/;
const hm2s = s => { const [h, m] = s.split(':').map(Number); return (h * 60 + m) * 60; };
const s2hm = s => { const m = Math.floor(s / 60); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };

export function kstParts(ms) {
  const d = new Date(ms + KST);
  return {day: d.toISOString().slice(0, 10), sec: d.getUTCHours() * 3600 + d.getUTCMinutes() * 60 + d.getUTCSeconds() + d.getUTCMilliseconds() / 1000, wd: d.getUTCDay()};
}

// 늦게 여는 날 — 목록 days 에 든 날 · 새해 첫 거래일(1월 2일부터 첫 평일 · janHolidays 건넘 · 오전 10시에 엶)
export function lateOf(day, cal) {
  if (!cal || typeof cal !== 'object' || typeof day !== 'string') return null;
  const e = (Array.isArray(cal.days) ? cal.days : []).find(x => x && x.day === day);
  if (e) return e;
  const y = +day.slice(0, 4), hol = new Set(cal.janHolidays?.[String(y)] ?? []);
  let d = new Date(Date.UTC(y, 0, 2));
  while (d.getUTCDay() === 0 || d.getUTCDay() === 6 || hol.has(d.toISOString().slice(0, 10))) d = new Date(d.getTime() + 86400000);
  return d.toISOString().slice(0, 10) === day ? {day, open: '10:00', why: '새해 첫 거래일(스스로 셈)'} : null;
}

// 지금(ms) 누른 일이 언제 받아야 하나 — {day, now, slot, target, wait(초), why}
export function waitPlan(ms, cal) {
  const k = kstParts(ms), weekday = k.wd >= 1 && k.wd <= 5, why = [];
  let target = null;
  const slot = weekday ? SLOTS.find(s => k.sec < hm2s(s) && hm2s(s) - k.sec <= LEAD_MIN * 60) ?? null : null;
  if (slot) { target = hm2s(slot); why.push(slot + ' 회차 — 정각 1분까지'); }
  const e = weekday ? lateOf(k.day, cal) : null;
  if (e && HM.test(e.open ?? '')) {
    const am = hm2s(e.open) + 61 * 60;
    if (k.sec >= hm2s(AM_FROM) && k.sec < am) { target = Math.max(target ?? 0, am); why.push((e.why ?? '늦게 여는 날') + ' — ' + e.open + ' 에 엶 · 연 지 61분 뒤까지'); }
  }
  if (e && HM.test(e.close ?? '') && e.close > CLOSE) {
    const pm = hm2s(e.close) + 31 * 60;
    if (k.sec >= hm2s(PM_FROM) && k.sec < pm) { target = Math.max(target ?? 0, pm); why.push((e.why ?? '늦게 닫는 날') + ' — ' + e.close + ' 에 닫음 · 닫힌 지 31분 뒤까지'); }
  }
  const wait = target == null ? 0 : Math.max(0, Math.ceil(target - k.sec) + MARGIN_S);
  return {day: k.day, now: s2hm(k.sec), slot, target: target == null ? null : s2hm(target), wait, why: why.join(' · ') || '기다리지 않음'};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  let cal = null;
  try { cal = JSON.parse(fs.readFileSync(process.env.LATE || LATE_FILE, 'utf8')); }
  catch (e) { console.log('늦게 여는 날 목록을 못 읽음 — 정각 1분 맞추기만 함:', String(e?.message ?? e).slice(0, 160)); }
  const ms = process.env.NOW_ISO ? Date.parse(process.env.NOW_ISO) : Date.now();
  if (Number.isNaN(ms)) { console.log('NOW_ISO 를 읽지 못함 — 기다리지 않음'); process.exit(0); }
  const p = waitPlan(ms, cal);
  console.log(JSON.stringify(p));
  console.log(p.wait > 0 ? `한국 ${p.day} ${p.now} — ${p.why} · ${Math.floor(p.wait / 60)}분 ${p.wait % 60}초 기다렸다가 받음` : `한국 ${p.day} ${p.now} — 기다리지 않고 바로 받음`);
  if (p.wait > 0 && !process.env.DRY) await new Promise(r => setTimeout(r, p.wait * 1000));
}
