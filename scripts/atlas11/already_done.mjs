#!/usr/bin/env node
/**
 * 예비 예약(16:37 · 17:07 KST)이 같은 날 일을 두 번 하지 않게 거르는 문.
 *   GitHub 예약은 매시 정각 부근에 몰리면 늦거나 빠질 수 있어(공식 문서) 예약을 여러 번 걸어 두었다.
 *   오늘 실행이 이미 끝났으면(그 묶음 종목 모두 확정 · 정상 종료 또는 휴장 기록) skip=true 를 내보낸다. 손으로 시작한 실행은 거르지 않는다(워크플로에서 schedule 일 때만 부름).
 *   출력: GITHUB_OUTPUT 형식 두 줄(skip=…, reason=…)
 *
 * 2026-12-01 주문 1201-2026(사장님 20:26 「응」 — 물음 「이렇게 다시 도는 것을 멈추게 고칠까요?」):
 *   ① 오래 값이 안 오는 곳만 남은 실행도 끝난 것으로 친다 — 10월 2일부터 값이 안 오는 세 곳(066410 · 182400 · 066790) 때문에
 *      실행이 늘 partial(확정 362/365 · 오류 21 = 세 곳 × 일곱 장날)로 끝나 예비 예약이 날마다 세 번 다시 돌았다.
 *      남은 곳이 1 ~ 10곳 · 확정 + 남은 곳 = 그 묶음 곳 수 · 남은 곳마다 마지막 값 날(view/stocks/<번호>.json date)이 그 실행 날보다 7일 넘게 앞섬.
 *   ② 앞선 날 예약이 다음 날 새벽 · 낮에 늦게 돈 때(GitHub 예약은 몇 시간 늦음 · 11-30 예약이 12-01 04:58 ~ 05:28 에 셋) —
 *      오늘 장 값이 아직 없는 때(한국 15:40 전)이고 앞선 날 일이 끝났으면 거른다(오늘 장은 16:05 예약 작업이 누름).
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const koreaDay = at => new Date(Date.parse(at) + 9 * 3600000).toISOString().slice(0, 10);
const koreaHM = at => new Date(Date.parse(at) + 9 * 3600000).toISOString().slice(11, 16);
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const dayGap = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86400000);
export const LONG_GONE_DAYS = 7; // 마지막 값 날이 그 실행 날보다 이만큼 넘게 앞서면 「오래 값이 안 오는 곳」 — 다시 받아도 오지 않음
export const LONG_GONE_MAX = 10; // 남은 곳이 이보다 많으면 오래 안 오는 곳으로 치지 않음(받기가 크게 막힌 것일 수 있음)
export const TODAY_FROM = '15:40'; // 오늘 장 값을 받을 수 있는 때(한국 · 장 끝 15:30 + 10분)

/** 그 실행으로 그날 일이 끝났나 — lastDay = {번호: 마지막 값 날} (남은 곳만) */
export function runDone(latest, lastDay = {}) {
  if (!latest) return {done: false, why: '기록 없음'};
  const want = Number.isInteger(latest.expectedStocks) ? latest.expectedStocks : 52;
  if (latest.session === false && latest.status === 'complete') return {done: true, why: '휴장일 기록', want};
  if (latest.status === 'complete' && latest.exitCode === 0 && latest.confirmedTodayStocks === want) return {done: true, why: `${want}/${want}`, want};
  const un = Array.isArray(latest.unconfirmedCodes) ? latest.unconfirmedCodes : null;
  if (un && un.length >= 1 && un.length <= LONG_GONE_MAX && (latest.status === 'partial' || latest.status === 'complete') && (latest.exitCode === 0 || latest.exitCode === 2)
      && Number.isInteger(latest.confirmedTodayStocks) && latest.confirmedTodayStocks + un.length === want && typeof latest.dayKST === 'string' && DAY.test(latest.dayKST)) {
    const gone = un.filter(c => typeof lastDay?.[c] === 'string' && DAY.test(lastDay[c]) && dayGap(lastDay[c], latest.dayKST) > LONG_GONE_DAYS);
    if (gone.length === un.length) return {done: true, why: `${latest.confirmedTodayStocks}/${want} · 남은 ${un.length}곳은 오래 값이 안 옴(${un.map(c => c + ' ' + lastDay[c]).join(' · ')})`, want, gone};
  }
  return {done: false, why: `${latest.status ?? '상태 없음'} · 종료코드 ${latest.exitCode ?? '—'} · 확정 ${latest.confirmedTodayStocks ?? '—'}/${want}`, want};
}

export function alreadyDone(latest, now = new Date().toISOString(), lastDay = {}) {
  const today = koreaDay(now);
  if (!latest || typeof latest.dayKST !== 'string') return {skip: false, reason: '오늘 실행 기록 없음'};
  const r = runDone(latest, lastDay);
  if (latest.dayKST === today) {
    if (r.done) return {skip: true, reason: r.why === '휴장일 기록' ? '휴장일 기록 이미 있음' : `오늘 실행 완료(${latest.at} · ${r.why})`};
    return {skip: false, reason: `오늘 앞선 실행이 끝나지 않음(${r.why})`};
  }
  if (DAY.test(latest.dayKST) && latest.dayKST < today && koreaHM(now) < TODAY_FROM && r.done) return {skip: true, reason: `앞선 날(${latest.dayKST}) 일은 끝남 · 오늘 장 값은 ${TODAY_FROM} 뒤(${r.why})`};
  return {skip: false, reason: '오늘 실행 기록 없음'};
}

/** 남은 곳의 마지막 값 날 — public/data/atlas11/view/stocks/<번호>.json 의 date(못 읽으면 빼둠 = 오래 안 오는 곳으로 치지 않음) */
export async function lastDaysOf(rootDir, codes) {
  const out = {};
  for (const c of (Array.isArray(codes) ? codes : []).slice(0, LONG_GONE_MAX + 1)) {
    if (typeof c !== 'string' || !/^[0-9A-Z]{6}$/.test(c)) continue;
    try { const v = JSON.parse(await fs.readFile(path.join(rootDir, 'public/data/atlas11/view/stocks', c + '.json'), 'utf8')); if (typeof v?.date === 'string' && DAY.test(v.date)) out[c] = v.date; } catch { /* 못 읽음 */ }
  }
  return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) {
  let latest = null; try { latest = JSON.parse(await fs.readFile(path.join(process.cwd(), 'reports/atlas11/operations/latest.json'), 'utf8')); } catch {}
  const r = alreadyDone(latest, new Date().toISOString(), await lastDaysOf(process.cwd(), latest?.unconfirmedCodes));
  console.log(`skip=${r.skip}`); console.log(`reason=${r.reason.replace(/\n/g, ' ')}`);
}
