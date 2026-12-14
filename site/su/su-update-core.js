/* 업데이트 단추 — 화면 셈 한 곳(주문 1214-1007 · 사장님 2026-12-14(서울) 10:07 「업데이트 버튼을 맨 상단에 제가 만들어 줘. 그러면 그 그 업데이트 버튼을면 손자병법에서 업데이트 해야 되는 게
   다 업데이트 될 수 있도록 해.」 · 10:18 「응」 — docs/design/update-2026-12-14/order-1007.txt)
   맨 위 도구 줄(su-sonja-top.js toolBar) 셋째 단추 「업데이트」 — 사장님 비번(네 자리 · 오늘 단추와 같은 PIN_LS)이 든 휴대폰에서 누르면 /api/su-view/update 에 「누른 때」만 적음
   → 깃허브 작업(5분마다 · scripts/atlas11/next/su_update.mjs)이 지금 시장 받기 → 올리기 → 화면 자료 su/data/update.json {asked, built} → 이 셈이 「다 됐어요」와 때
   모습: none(보일 것 없음) · run(하는 중 · 45분 안) · late(45분이 지나도 안 됨 — 한 번 더) · done(다 됐어요 · 실린 지 3시간 안)
   비번이 든 휴대폰에서만 모습 줄을 보임(다른 사람 화면 길이 그대로 · 첫 쪽 두 화면) · 시험 tests/atlas11/su-update.test.mjs · 검사 check_su 53 · 87
   이 파일은 들여오는 것이 없음(노드 시험이 바로 읽음) · 「%」 0 · 한 문장 30자 안(띄어쓰기 빼고) · 앞날을 맞히지 않음 · 사고팔기를 권하지 않음 */
export const UPD_API = '/api/su-view/update';
export const UPD_ME = '/api/su-view/me';
export const UPD_DATA = '/su/data/update.json';
export const UPD_PIN_LS = 'atlas11:su:pin'; // 오늘 단추 비번(su-view-core.js PIN_LS 와 같은 이름 — 한 번 넣은 휴대폰은 두 단추 모두)
export const UPD_OWNER_LS = 'atlas11:invite:owner'; // 옛 사장님 열쇠(su-view-core.js OWNER_LS 와 같은 이름)
export const UPD_PIN_RE = /^\d{4}$/;
export const UPD_RUN_MS = 45 * 60e3; // 누른 뒤 45분이 지나도 다 되지 않으면 「한 번 더」
export const UPD_SHOW_MS = 3 * 3600e3; // 「다 됐어요」는 실린 지 3시간 안만
export const UPD_LOOK_MS = 60e3; // 하는 중이면 1분마다 다시 봄(쪽을 열어 둔 동안)
export const UPD_T = Object.freeze({
  btn: '업데이트', aria: '업데이트 — 손자병법 값과 화면을 새로',
  run: '업데이트하고 있어요. 이십 분쯤 걸려요.', sent: '업데이트를 시작했어요. 이십 분쯤 걸려요.', again: '조금 전에 눌렀어요. 이십 분쯤 걸려요.',
  late: '아직 안 됐어요. 한 번 더 눌러 주세요.', fail: '보내지 못했어요. 다시 눌러 주세요.', fresh: '새로 열면 새 값이 보여요.',
  keyIn: '비번', keyGo: '비번 넣기', keySay: '숫자 네 자리 비번을 넣어 주세요.', keyBad: '비번이 달라요. 다시 넣어 주세요.', keyNo: '비번을 맞대 보지 못했어요. 다시 눌러 주세요.'});
const ISO_Z = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$/;
const msOf = x => (typeof x === 'string' && ISO_Z.test(x) ? Date.parse(x) : NaN);
/** 한국 때 「오전 10시 32분」 · 「오후 3시」 */
export function hmKo(ms) {
  if (!Number.isFinite(ms)) return '';
  const d = new Date(ms + 9 * 3600e3), h = d.getUTCHours(), m = d.getUTCMinutes();
  return (h < 12 ? '오전 ' : '오후 ') + (h % 12 || 12) + '시' + (m ? ' ' + m + '분' : '');
}
export const doneSay = (built, stale) => '다 됐어요 · ' + hmKo(built) + '.' + (stale ? ' ' + UPD_T.fresh : '');
/**
 * 모습 — asked(서버에 적힌 누른 때) · dep(실린 것 {asked, built}) · now · pageAt(이 쪽을 연 때) → {state, text}
 *   · 누른 것 없음 → none · 실린 「다 받음」이 누른 때와 같거나 새것 · 실린 때가 있음 → done(3시간 안) 또는 none
 *   · 그 밖 → 누른 지 45분 안 = run · 넘음 = late
 */
export function updState(asked, dep, now, pageAt = now) {
  const s = msOf(asked), a = msOf(dep?.asked), b = msOf(dep?.built);
  if (!Number.isFinite(s)) return {state: 'none', text: ''};
  if (Number.isFinite(a) && a >= s && Number.isFinite(b)) return now - b > UPD_SHOW_MS ? {state: 'none', text: ''} : {state: 'done', text: doneSay(b, pageAt < b)};
  return now - s > UPD_RUN_MS ? {state: 'late', text: UPD_T.late} : {state: 'run', text: UPD_T.run};
}
