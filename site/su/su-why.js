/* 큐피트 — 「왜 사?」 열한 질문(7) · 내 매매일지(8 · 끝) — 빈 파일에서 새로 쓴 쪽(주문 1616 · docs/design/su-full-2026-11-04/order-1616.txt)
   질문 · 답 · 한마디 · 왜 묻나 · 판정 셈 · 기록 열쇠와 꼴 · 한 달 뒤 셈은 예전 앱 /next/p-why.js · why-look.js 와 글자 그대로(시험 tests/atlas11/su.test.mjs 가 맞댐 — 바꾸면 안 되는 약속)
   화면(꽃잎 열하나 · 한 달 뒤 활 · 기록 시간 줄 · 판정 기둥)은 새로 씀(시안 11 「사기 전에 멈춤」) · 주문 1807: 값마다 「그래서」 뜻 줄 · 「전문가용 자세히」(점수 셈 · 판정 문턱 · 기록 줄) */
import {CODE, won100, dateKo, get} from '/su/su-data.js'; // get = 받기 한 곳(su.js 와 같은 기억 · 못 받은 것은 기억하지 않음 · 15초 — 주문 1202-1543)
import {NEED, val, eQuizResult, eJournal} from '/su/su-six.js';
import {h, s} from '/su/su-fig.js';
import {retryBtn} from '/su/su-sonja-top.js'; // 다시 받기(주문 1202-1543)
import {whyPic, journalPic, groupInk, tallyInk} from '/su/su-sonja-ink.js'; // 먹그림(주문 1116-0300 — 옛 꽃잎 · 시간 줄 · 기둥 · 막대 그림을 지우고 손자병법 판으로)
import {REASON_MAX, readBuys, noteOf, saveNote, setAct, moveNote, hasNote, worthOf, amtAt, w100Text, wonIn, wonKo, reasonIn} from '/su/su-note-core.js'; // 내 공책 · 지금 얼마?(주문 1130-1243 · 열쇠 su-buy-v1 · 이 휴대폰에만 · 매매일지 줄은 안 바꿈)
import {seriesOf, stillOf, stillSay, STILL_HEAD, STILL_DO} from '/su/su-coval-core.js'; // 값이 멈춘 회사(주문 1201-2313 — 회사 쪽과 같은 셈 · 같은 글)
import {tally} from '/next/tally.js'; // 합계 칸 신호(① 멈춤 · 약속) — 예전 앱 「왜 사?」와 같은 한 곳
import {readStops, saveStop, stopDays} from '/su/su-stops.js'; // 「오늘은 안 사요」 멈춘 날(주문 1128-1038 · 이 휴대폰에만 · 신호 안 보냄 · 이어진 날은 세지 않음)
import {STOP365_URL, STOP365_P7, STOP_T, STOP7_T, stopMean, stopMean7, stopGroups, stopGroups7, p7Fits, STOP5_T, BANDS, critDate, critFunnel, regText, monthText, dayText, sparkPts, stopRows7, stopPass, indList, shownText} from '/su/su-stop365-core.js'; // 멈춤 탭 365곳 업종별(주문 1202-1015) · 꾀 일곱 새 365곳(주문 1212-1409) · 기준 · 등록한 날 · 한 달 꺾은선 · 골라 보기 다섯(주문 1213-0828)
import {NAME as NM36} from '/su/su-sonja-36.js'; // 꾀 이름(멈춤 탭 꾀 일곱 묶음 제목 · 꾸준 탭과 같은 이름)

const D = {H: '/atlas/data/home.json', co: c => '/atlas/data/co/' + c + '.json'};

/* 「왜 사?」 열한 질문 — 예전 앱 site/next/p-why.js QS · GROUPS 글자 그대로(시험 tests/atlas11/su.test.mjs 가 맞댐) · 답하기와 기록은 예전 앱 쪽과 같은 열쇠(합계 칸 ① 멈춤 · ② 약속 셈이 그쪽) */
export const WHY_QS = Object.freeze(['왜 사?', '이 회사를 알아봤어요?', '이 회사는 뭐가 좋아요?', '돈을 얼마나 넣어요?', '요즘 값은 어떻게 움직여요?', '값이 벌써 얼마나 올랐어요?', '값이 내리면 어디서 팔지 정했어요?', '값이 오르면 어디서 팔지 정했어요?', '이 돈은 언제 써야 해요?', '지금 마음은 어때요?', '여러 회사에 나눠 넣어요?']);
export const WHY_GROUPS = Object.freeze([['이유', [1, 2, 3]], ['돈', [4, 9, 11]], ['때', [5, 6]], ['마음', [7, 8, 10]]]);
/* 「왜 사?」 답하기 — 새 판(주문 1506 · 사장님 2026-11-04 10:06(+04) 「어」 — 물음 「「왜 사?」 답하는 쪽도 새 판 모양으로 바꿀까요?」)
   답 셋 · 한마디 = p-why.js QS 의 a 글자 그대로(차례도 그대로) · 왜 묻나 = why-look.js LOOK 의 why 그대로 · 판정 이름 = why-look.js TYPE_OF 그대로(시험이 맞댐)
   판정 셈 = p-why.js judge 와 같음 · 기록 = 같은 열쇠 · 같은 꼴(매매일지 · 예전 앱 기록 칸 · 한 달 약속이 그대로 이어짐) · 합계 칸 신호 = tally.js(stop · stop_rest) */
export const WHY_A = Object.freeze([
  [['r', '친구 말', '친구 말만 듣고 사면 팔 때도 친구 말만 기다려요.'], ['y', '뉴스', '뉴스는 모두가 같이 봐요. 내 이유를 하나 더 찾아봐요.'], ['g', '내가 따져 봄', '좋아요. 내 이유가 있으면 값이 오르내려도 버텨요.']],
  [['g', '알아봤다', '좋아요. 많이 알수록 덜 무서워요.'], ['y', '조금', '조금 더 알아봐요. 무엇을 파는 회사인지부터 봐요.'], ['r', '안 알아봤다', '모르는 회사는 값이 내릴 때 더 무서워요.']],
  [['g', '돈을 잘 번다', '돈을 잘 버는 회사는 오래 지켜볼 수 있어요.'], ['y', '클 일이 있다', '그 일이 정말 일어날까요? 날짜를 적어 둬요.'], ['r', '그냥 오를 것 같다', '느낌은 이유가 아니에요. 한 번 더 생각해 봐요.']],
  [['g', '내 돈 열에 하나까지', '좋아요. 잃어도 다시 할 수 있어요.'], ['y', '반쯤', '반은 많아요. 조금 줄이면 마음이 편해요.'], ['r', '거의 다·빌린 돈', '빌린 돈은 값이 내려도 갚아야 해요. 내 돈 열에 하나부터 해 봐요.']],
  [['g', '조용히 조금씩 오름', '조용히 오를 때는 마음 편히 볼 수 있어요.'], ['y', '떨어지는 중', '내리는 값은 언제 멈출지 몰라요. 멈추는지 먼저 봐요.'], ['r', '다들 떠들며 갑자기 오름', '다들 떠들 때는 벌써 늦었을 수 있어요.']],
  [['g', '아직 안 오름', '아직 안 올랐으면 서두를 까닭이 없어요.'], ['y', '조금 오름', '조금 올랐으면 어디까지 볼지 정해 둬요.'], ['r', '벌써 두 배', '두 배 오른 뒤에는 많이 내릴 수도 있어요.']],
  [['g', '팔 곳 정함', '좋아요. 정한 대로만 하면 돼요.'], ['y', '생각만 함', '생각만 하면 그때 가서 흔들려요. 숫자로 적어 둬요.'], ['r', '안 정함', '정하지 않으면 내릴 때 버티다 더 잃기 쉬워요. 얼마에 팔지 숫자로 적어 봐요.']],
  [['g', '정해 둠', '좋아요. 욕심이 나면 그 숫자를 봐요.'], ['y', '아직 모름', '오를 때 어디서 나눠 팔지 미리 정해요.'], ['r', '끝까지 들고 감', '끝이 어디인지는 아무도 몰라요. 나눠서 챙겨요.']],
  [['g', '1년 넘게 안 씀', '오래 둘 돈이면 기다릴 수 있어요.'], ['y', '몇 달 안에 씀', '몇 달 안에 쓸 돈은 값이 내리면 곤란해요.'], ['r', '곧', '곧 쓸 돈은 값이 내려도 기다릴 수 없어요. 한 해 넘게 안 쓸 돈으로 해 봐요.']],
  [['g', '차분함', '차분하면 좋은 값을 기다릴 수 있어요.'], ['r', '놓칠까 급함', '급하면 가장 비싼 값에 사게 돼요.'], ['r', '잃은 돈 되찾고 싶음', '되찾으려는 마음이 크면 더 많이 넣기 쉬워요. 하루 쉬고 다시 봐요.']],
  [['g', '세 곳 이상', '좋아요. 한 곳이 내려도 괜찮아요.'], ['y', '두 곳', '한 곳 더 나눠 넣으면 마음이 편해요.'], ['r', '한 곳', '한 곳에만 넣으면 그곳이 내릴 때 많이 잃어요.']],
]);
export const WHY_WHY = Object.freeze([
  '남의 말만 듣고 사면 남의 말에 쉽게 흔들려요. 내 이유가 있는지 봐요.',
  '많이 알수록 덜 무서워요. 값이 내려도 버틸 수 있어요.',
  '느낌과 이유는 달라요. 이유가 있어야 오래 지켜볼 수 있어요.',
  '잃어도 다시 할 수 있는 만큼만 넣어요. 그래야 마음이 편해요.',
  '모두가 떠들 때 사면 비싸게 살 수 있어요. 요즘 값이 어떻게 움직이는지 봐요.',
  '많이 오른 뒤에는 많이 내릴 수도 있어요.',
  '사기 전에 팔 곳을 정해 둬요. 그러면 값이 오르내려도 덜 무서워요.',
  '값이 오르면 욕심이 커져요. 미리 정한 숫자가 마음을 잡아 줘요.',
  '곧 쓸 돈은 값이 내려도 기다릴 수 없어요.',
  '급한 마음으로 사면 비싸게 사기 쉬워요. 그래서 지금 마음부터 봐요.',
  '여러 회사에 나눠 넣으면 덜 위험해요. 한 곳이 내려도 다른 곳이 버텨 줘요.',
]);
export const WHY_TYPE = Object.freeze({go: ['꼼꼼히 준비한 사람', '내 이유를 따져 봤어요. 정해 둔 대로 하는 편이에요.'], wait: ['반쯤 준비한 사람', '이유는 있어요. 그런데 가끔 마음이 급해져요.'], rest: ['오늘은 쉬어 갈 사람', '준비가 덜 된 곳이 많아요. 한 곳씩 채우고 다시 봐요.', '빌린 돈이나 곧 쓸 돈은 값이 내려도 기다릴 수 없어요. 넣을 돈부터 다시 정해요.', '팔 곳을 정해 두면 값이 내려도 덜 흔들려요. 팔 곳부터 정하고 다시 봐요.']});
const WHY_PT = {g: 0, y: 1, r: 2}, WHY_MAX = WHY_QS.length * 2, WHY_KEY = 'atlas:godori-why';
/* 쉬어 가는 답(점수와 상관없이 「오늘은 쉬어 가자」 — p-why.js REST_MONEY · REST_SELL 과 같음 · 시험이 맞댐) — 돈 둘(4번 「거의 다·빌린 돈」 · 9번 「곧」)
   · 팔 곳 하나(7번 「떨어지면?」에 「안 정함」 — 주문 1114-1306 ④ 「떨어지면? 안 정함은 바로 쉬어」) · 질문 차례는 그대로(기록 열쇠 · 답 자리가 이어짐) */
const WHY_MONEY = [[3, WHY_A[3].findIndex(a => a[1] === '거의 다·빌린 돈')], [8, WHY_A[8].findIndex(a => a[1] === '곧')]];
const WHY_SELL = [6, WHY_A[6].findIndex(a => a[1] === '안 정함')];
const WHY_REST = [...WHY_MONEY, WHY_SELL];
const WHY_SELL_SAY = '팔 곳을 정하기 전에는 사지 않아요.'; // 결과 쪽 안내 한 줄(7번에 「안 정함」일 때 — 큰 값 밑 「그래서」 줄 · p-why.js SELL_SAY 와 같은 글)
const WHY_BIG = [2, WHY_A[2].findIndex(a => a[1] === '클 일이 있다')];
const WHY_FIX = Object.freeze({3: '넣을 돈 다시 정해 보기', 6: '팔 곳 다시 정해 보기', 8: '쓸 날 다시 정해 보기'}); // 결과 「다시 정해 보기」 단추 이름(질문 자리 4 · 7 · 9번 — 주문 1130-1243)
/* 판정 이름 셋(주문 1114-1306 ④ — 「좋아, 정해 둔 대로만」은 사도 된다는 말로 읽혀 「준비됐어, 정해 둔 대로만」으로 · 「반만 준비됐어」 · 「오늘은 쉬어 가자」 그대로)
   마지막 옛 이름은 이미 남은 기록을 읽을 때만(기록 열쇠 · 꼴은 그대로 — 화면에는 shownV 로 새 이름) */
export const WHY_V = Object.freeze({'준비됐어, 정해 둔 대로만': 'go', '반만 준비됐어': 'wait', '오늘은 쉬어 가자': 'rest', '좋아, 정해 둔 대로만': 'go'});
/** 판정 문턱 풀이 — judgeWhy 셈 그대로(「이상」 · 쉬어 가는 답 셋 — 질문 차례대로) · 판정 짧은 이름은 쉬어 · 반만 · 준비됨(손실 먼저 차례) */
const JUDGE_HOW = '이런 답이 있으면 점수와 상관없이 쉬어요. 「돈을 얼마나 넣어요?」에 거의 다·빌린 돈. 「값이 내리면 어디서 팔지 정했어요?」에 안 정함. 「이 돈은 언제 써야 해요?」에 곧. 답 점수가 12 이상이어도 쉬어요. 빨간 답이 넷 이상이어도 쉬어요. 답 점수가 6 이상이면 반만이에요. 그보다 낮으면 준비됨이에요.';
const VSHORT = {rest: '쉬어', wait: '반만', go: '준비됨'};
/** 판정 — 점수 · 빨간 답 수 · 묶음 · 판정 글(p-why.js judge 와 같은 셈) · money = 돈 답으로 쉬어 · sell = 팔 곳을 안 정함 */
export function judgeWhy(ans) {
  const pts = ans.map((k, i) => WHY_PT[WHY_A[i][k][0]]);
  const score = pts.reduce((s, x) => s + x, 0), reds = pts.filter(x => x === 2).length, stop = WHY_REST.some(([q, k]) => k >= 0 && ans[q] === k);
  const groups = Object.fromEntries(WHY_GROUPS.map(([n, qs]) => [n, qs.reduce((s, q) => s + pts[q - 1], 0)]));
  const verdict = stop || score >= 12 || reds >= 4 ? '오늘은 쉬어 가자' : score >= 6 ? '반만 준비됐어' : '준비됐어, 정해 둔 대로만';
  return {score, ready: WHY_MAX - score, reds, groups, verdict, stop, money: WHY_MONEY.some(([q, k]) => k >= 0 && ans[q] === k), sell: WHY_SELL[1] >= 0 && ans[WHY_SELL[0]] === WHY_SELL[1]};
}
/** 매매일지에 한 줄 더함(예전 앱 p-why.js save 와 같은 열쇠 · 같은 꼴 · 200줄까지) — 남겼나 */
function saveWhy(rec) {
  try {
    let all = []; try { const x = JSON.parse(localStorage.getItem(WHY_KEY) || '[]'); all = Array.isArray(x) ? x : []; } catch { all = []; }
    all.unshift(rec); localStorage.setItem(WHY_KEY, JSON.stringify(all.slice(0, 200))); return true;
  } catch { return false; }
}

/* ── 매매일지 셈(예전 앱 p-why.js 와 같은 열쇠 · 같은 꼴 · 같은 셈 — 장 스무 번 = /atlas/data/days.json · 달력 서른 날) ── */
export const readWhy = () => { try { const x = JSON.parse(localStorage.getItem(WHY_KEY) || '[]'); return Array.isArray(x) ? x : []; } catch { return null; } }; // null = 기억 못 하는 기계
export const fullWhy = r => !!r && typeof r === 'object' && Array.isArray(r.answers) && r.answers.length === WHY_QS.length && r.answers.every((k, i) => Number.isInteger(k) && k >= 0 && k < WHY_A[i].length);
const readyOfRec = r => (Number.isFinite(r?.score) ? WHY_MAX - r.score : null);
export const seoulDay = ms => new Date(ms + 9 * 36e5).toISOString().slice(0, 10);
const dayOf = r => { const x = Date.parse(r?.at); return Number.isFinite(x) ? seoulDay(x) : null; };
const won = n => Math.floor(n).toLocaleString('ko-KR') + '원';
const toneOf = v => (v === 'go' ? 'g' : v === 'rest' ? 'r' : 'y');
const VNAME = {go: '준비됐어, 정해 둔 대로만', wait: '반만 준비됐어', rest: '오늘은 쉬어 가자'};
/** 기록의 판정 글을 화면에 — 옛 이름(「좋아, 정해 둔 대로만」)도 새 이름으로 보임(기록은 바꾸지 않음) · 모르는 글은 그대로 · 없으면 null */
const shownV = v => VNAME[WHY_V[v]] ?? (v == null ? null : String(v));
/** 그날 정한 대로 했나 — 그 기록에만 남김(지우지 않음 · p-why.js keep 과 같은 꼴) · 남겼나 */
function keepWhy(r, yes) {
  const v = {a: yes ? 'yes' : 'no', at: new Date().toISOString()};
  r.kept = v;
  try {
    const all = readWhy() ?? [], k = all.findIndex(x => x && typeof x === 'object' && x.at === r.at && (x.code ?? null) === (r.code ?? null));
    if (k < 0) return false;
    all[k] = {...all[k], kept: v}; localStorage.setItem(WHY_KEY, JSON.stringify(all)); return true;
  } catch { return false; }
}
/* 첫 쪽 「한 달 전 약속」 띠(주문 1120-0001 · 참모 서른여섯 2차 표 m04 「네 번째 비행」 18표 — 일지 깊이 묻힌 약속을 첫 쪽으로 · 누름 하나로 답함)
   물을 기록 = 한 달 지남 · 아직 안 물음 · 오래된 것부터(매매일지 dueBox 와 같은 셈) · 기록이 없으면 받지도 않음 */
export async function duesNow() {
  const full = (readWhy() ?? []).filter(fullWhy); if (!full.length) return [];
  const metas = await Promise.all(full.map(async r => ({r, ...(await dueOfRec(r))})));
  return metas.filter(m => m.due && !(m.r.kept?.a === 'yes' || m.r.kept?.a === 'no')).map(m => m.r).sort((a, b) => (Date.parse(a.at) || 0) - (Date.parse(b.at) || 0));
}
/** 약속 답 — 그 기록에만 남김 · 합계 칸 신호(매매일지 dueBox 와 같음) · 남겼나 */
export function answerDue(r, yes) { const ok = keepWhy(r, yes); tally(yes ? 'promise_yes' : 'promise'); return ok; }
export const recDay = r => dayOf(r);
const LATER = 20; // 한 달 = 장 스무 번(p-why.js 와 같음)
/** 기록의 한 달 칸 — 시작 날(그날 값 날짜 · 자료 날 · 기록한 서울 날짜 · 그날이나 그 앞 마지막 장 날) → 스무 번째 장 날(아직이면 null) */
async function windowOfRec(r) {
  const days = await get('/atlas/data/days.json'), DD = Array.isArray(days?.dates) && days.dates.length ? days.dates : null;
  if (!DD) return null;
  const okD = x => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x);
  const t0 = okD(r.day) ? r.day : okD(r.asOf) ? r.asOf : dayOf(r);
  if (!t0 || t0 > DD[DD.length - 1]) return {k: -1, s: t0, e: null};
  let k = -1; for (let j = DD.length - 1; j >= 0; j--) if (DD[j] <= t0) { k = j; break; }
  return k < 0 ? {k, s: null, e: null} : {k, s: DD[k], e: DD[k + LATER] ?? null};
}
/** 한 달 지났나 — 장 스무 번이 지났거나 달력으로 서른 날(사이트 자료가 멈춰도 물음은 옴) */
async function dueOfRec(r) {
  let W = null; try { W = await windowOfRec(r); } catch (e) { console.error(e); }
  const cal = Number.isFinite(Date.parse(r.at)) && (Date.now() - Date.parse(r.at)) / 864e5 >= 30;
  return {due: W?.e ? true : cal, W};
}
const pctOf = (a, b) => (a > 0 && b > 0 ? (b / a - 1) * 100 : null);
/** 한 달 뒤 값 셋 — 그 회사 시작 날 종가 → 스무 번째 장 날 종가 · 같은 때 코스피 · 같은 때 모든 회사 가운데 값(/next/data/median20.json) · 못 찾으면 null */
async function laterOf(r, W) {
  if (!W?.e) return null;
  const [co, H, M] = await Promise.all([r.code && CODE.test(r.code) ? get(D.co(r.code)) : null, get(D.H), get('/next/data/median20.json')]);
  const cl = Array.isArray(co?.close) ? co.close : null, k0 = Number.isInteger(co?.k0) ? co.k0 : 0;
  const K = H?.idx?.KOSPI, kr = new Map(Array.isArray(K?.rows) ? K.rows.filter(x => Array.isArray(x)).map(x => [x[0], x[1]]) : []);
  if (typeof K?.date === 'string' && K.close > 0 && !kr.has(K.date)) kr.set(K.date, K.close);
  const mr = Array.isArray(M?.rows) ? M.rows.find(x => Array.isArray(x) && x[0] === W.s && x[1] === W.e) : null;
  return {s: W.s, e: W.e, co: cl ? pctOf(cl[W.k - k0], cl[W.k + LATER - k0]) : null, kospi: pctOf(kr.get(W.s), kr.get(W.e)), med: mr && Number.isFinite(mr[2]) ? mr[2] : null};
}

/* ── 새로 쓴 화면 — 7 「왜 사?」(결) · 8 내 매매일지(결 · 끝) ──
   질문 쪽: 큰 값 = 몇 번째 질문 · 큰 그림 = 꽃잎 열하나(답한 잎은 답 색 · 지금 잎은 굵은 테 · 시안 11) · 답 셋(● ▲ ■ 모양과 글) · 한마디 · 다음 질문
   결과 쪽: 큰 값 = 준비 점수 · 큰 그림 = 내 답 꽃잎 열하나 + 오늘에서 한 달 뒤로 가는 활(「그날 정한 대로 했어?」를 물을 날 · 시안 11) · 네 묶음 막대
   매매일지: 큰 값 = 멈춘 횟수 · 큰 그림 = 기록 시간 줄(한 달 뒤 동그라미) · 판정 기둥 셋 · 네 묶음 평균 · 한 달 전 약속 · 쌓인 기록 */
const SHAPE = {g: '●', y: '▲', r: '■'}, TONE_W = {g: '좋아요', y: '한 번 더 생각', r: '멈춰요'};
const PETAL = 'M0 0 C 10 -14, 10 -40, 0 -58 C -10 -40, -10 -14, 0 0 Z';
/** 꽃잎 열하나 — tones[k] = 'g' | 'y' | 'r' | null · cur = 지금 질문 */
/** 네 묶음 — 준비된 만큼(높을수록 좋음) · 먹 붓 막대 */
const groupFig = rows => groupInk(rows.map(r => ({n: r.n, ready: r.ready, max: r.max})));
const groupRowsOf = groups => WHY_GROUPS.map(([n, qs]) => { const max = qs.length * 2, v = groups?.[n]; const val = Number.isFinite(v) ? v : null; return {n, max, ready: val == null ? null : Math.round((max - val) * 10) / 10, tone: val == null ? 'y' : val === 0 ? 'g' : val * 2 >= max ? 'r' : 'y'}; });

/** 잃을 수 있는 돈 먼저(주문 1120-0001 · m01) — 4번 「얼마 넣어?」(넣는 몫) × 7번 「떨어지면?」(팔 곳) 내 답 그대로 · 값을 맞히지 않음 */
export const LOSS_IN = Object.freeze(['넣는 돈은 내 돈의 열에 하나까지예요.', '넣는 돈은 내 돈의 반쯤이에요.', '넣는 돈이 내 돈 거의 다예요. 빌린 돈이면 내 돈보다 더 잃을 수 있어요.']);
export const LOSS_OUT = Object.freeze(['팔 곳을 정했어요. 정한 대로 팔면 그 값 가까이에서 멈춰요.', '팔 곳을 숫자로 적지 않았어요. 생각보다 더 잃을 수 있어요.', '팔 곳을 안 정했어요. 넣은 돈을 모두 잃을 수도 있어요.']);
export function lossFirst(ans) {
  const a = ans?.[3], b = ans?.[6]; if (!LOSS_IN[a] || !LOSS_OUT[b]) return null;
  return h('section', {class: 'su-why su-lossf', 'aria-label': '잃을 수 있는 돈'}, h('h2', {class: 'su-ft', text: '먼저, 잃을 수 있는 돈'}),
    h('p', {class: 'su-lf1', 'data-say': '', text: LOSS_IN[a]}), h('p', {class: 'su-lf2', 'data-say': '', text: LOSS_OUT[b]}),
    h('p', {class: 'su-note', text: '내가 고른 답으로만 셌어요. 값이 어떻게 될지는 맞히지 않아요.'}));
}

/** 멈춤 탭 — 365곳 회사를 업종별로 모두(주문 1202-1015 · 사장님 2026-12-02(서울) 10:15 「멈춤탭을 365개 종목을 다 나열하고 업종별로 해」 · su-stop365-core.js)
 *  맨 위 = 마지막에 본 회사(있으면) · 회사 없이 물어보기 → 분야로 바로 가기(고르기 칸 하나) → 분야마다 제목 · 회사 줄(누르면 그 회사 「왜 사?」 #/q/<번호>)
 *  업종 이름 · 회사 이름은 고유 이름(data-proper — 쉬운 말 셈 · 영어판이 건드리지 않음) · lc = 마지막에 본 회사 {code, name} */
export async function vStop365(X, lc = null) {
  const [{asOf, S}, board, p7] = await Promise.all([X.base(), get(STOP365_URL), Promise.resolve(get(STOP365_P7)).catch(() => null)]);
  // 새 365곳(주문 1212-1409) — 꾀 묶음이 판과 맞으면 꾀 일곱으로 묶음(꾸준 탭 차례 · 꾀 안은 큰 회사부터) · 아니면 옛것처럼 분야로
  const P7 = p7Fits(board, p7, NM36) ? p7 : null, G = P7 ? stopGroups7(board, P7, NM36) : stopGroups(board), T = P7 ? {...STOP_T, ...STOP7_T} : STOP_T, n = G.groups.length;
  const big = G.total ? val(G.total, '곳', T.bigLabel, {누가: '손자병법', 언제: G.asOf ? dateKo(G.asOf) : '오늘', 어디서: '이 판', 무엇을: '살피는 회사 모두', 어떻게: P7 ? '꾀 일곱 새 장부 차례 · 꾀 안은 큰 회사부터' : '분야 이름 가나다 차례 · 분야 안은 큰 회사부터', 왜: '사기 전에 한 번 멈추려고'}, {mean: P7 ? stopMean7(n, P7.day) : stopMean(n)}) : null;
  const last = lc?.code && CODE.test(lc.code) ? h('a', {class: 'su-ask su-ask1 su-slast', href: '#/q/' + lc.code}, h('b', {}, h('span', {text: T.lastK}), h('span', {text: ' · '}), h('span', {'data-proper': '', text: typeof lc.name === 'string' && lc.name ? lc.name : lc.code})), h('span', {text: T.lastGo})) : null;
  const free = h('a', {class: 'su-ask su-sfree', href: '#/q'}, h('b', {text: T.free}), h('span', {text: T.freeGo}));
  let jump = null;
  if (n > 1) {
    const sel = h('select', {class: 'su-sjump', 'aria-label': T.jump}, h('option', {value: '', text: T.jump0}), ...G.groups.map((g, i) => h('option', {value: String(i), 'data-proper': '', text: g.label})));
    sel.addEventListener('change', () => { const sec = document.getElementById('su-sind-' + sel.value); if (sec) sec.scrollIntoView({block: 'start'}); sel.value = ''; });
    jump = h('label', {class: 'su-sjumpl'}, h('span', {class: 'su-sjumpk', text: T.jump}), sel);
  }
  // 꾀 일곱이면 줄마다 값 · 한 달 꺾은선 · 분야 · 등록한 날(주문 1213-0828) · 아니면 옛것처럼 이름만
  const R7 = P7 ? stopRows7(board, P7) : null;
  const row7 = r => { const x = R7.get(r.code), m = x?.month, sp = m ? sparkPts(m.c) : null, rg = regText(x?.reg);
    return h('a', {class: 'su-sco su-sco7', href: '#/q/' + r.code, 'data-code': r.code, 'data-band': x?.band ?? '', 'data-ind': x?.ind ?? '', 'data-mv': m?.mv ?? '', 'data-dv': x?.day?.mv ?? '', 'data-p7': x?.p7 ? '1' : '0'},
      h('span', {class: 'su-sco1'}, h('b', {class: 'su-sconm', 'data-proper': '', text: r.name}), x?.close ? h('b', {class: 'su-scopx', text: x.close.toLocaleString('ko-KR') + '원'}) : null),
      h('span', {class: 'su-sco2'}, sp ? s('svg', {class: 'su-spk', viewBox: '0 0 120 40', 'data-mv': m.mv, 'aria-hidden': 'true', focusable: 'false'}, s('polyline', {points: sp.pts}), s('circle', {cx: String(sp.end[0]), cy: String(sp.end[1]), r: '3.5'})) : null,
        h('span', {class: 'su-scom'}, m ? h('span', {class: 'su-scomv', 'data-mv': m.mv, text: monthText(m.d)}) : null, x?.day ? h('span', {class: 'su-scodv', 'data-mv': x.day.mv, text: dayText(x.day.d)}) : null, // 어제보다(주문 1213-1807)
          h('span', {class: 'su-scorg'}, x?.ind ? h('span', {'data-proper': '', text: x.ind}) : null, x?.ind && rg ? h('span', {text: ' · '}) : null, rg ? h('span', {class: 'su-scord', text: rg}) : null)))); };
  const secs = G.groups.map((g, i) => h('section', {class: 'su-sind', id: 'su-sind-' + i, 'data-ind': g.label, 'aria-label': g.label},
    h('h2', {class: 'su-sindh'}, h('b', {'data-proper': '', text: g.label}), h('span', {class: 'su-sindn', text: g.rows.length + '곳'})),
    h('ul', {class: R7 ? 'su-sindl su-sindl7' : 'su-sindl'}, ...g.rows.map(r => h('li', {}, R7 ? row7(r) : h('a', {class: 'su-sco', href: '#/q/' + r.code, 'data-code': r.code}, h('b', {'data-proper': '', text: r.name})))))));
  // 고른 기준 · 등록한 날 칸 · 골라 보기 다섯(주문 1213-0828)
  const how = P7?.how ?? null, cd = critDate(how), cf = critFunnel(how);
  const crit = P7 && cd && cf ? h('section', {class: 'su-scrit', 'aria-label': STOP5_T.crit}, h('h2', {class: 'su-scrith', text: STOP5_T.crit}), h('p', {class: 'su-scritd', text: cd}), h('p', {class: 'su-scritf', text: cf}), h('p', {class: 'su-scrita', text: STOP5_T.again})) : null;
  let flt = null;
  if (R7) {
    const F = {band: '', ind: '', mv: '', by: 'm'}, sel = (cls, label, opts) => { const e = h('select', {class: 'su-sfsel ' + cls, 'aria-label': label}, h('option', {value: '', text: STOP5_T.all}), ...opts); return [h('label', {class: 'su-sfl'}, h('span', {class: 'su-sflk', text: label}), e), e]; };
    const [bl, bs] = sel('su-sfband', STOP5_T.band, BANDS.map(b => h('option', {value: b.k, text: b.label}))), [il, is] = sel('su-sfind', STOP5_T.ind, indList(R7).map(x => h('option', {value: x, 'data-proper': '', text: x})));
    const btn = (k, label) => h('button', {class: 'su-sfb', type: 'button', 'data-f': k, 'aria-pressed': 'false', text: label});
    const bts = [btn('up', STOP5_T.up), btn('dn', STOP5_T.dn), btn('p7', STOP5_T.p7)];
    // 견주는 때 둘 — 한 달(처음) · 어제보다(주문 1213-1807) · 오른 곳 · 내린 곳의 잣대와 줄 글(한 달 ↔ 어제보다)을 함께 바꿈
    const bys = [['m', STOP5_T.bm], ['d', STOP5_T.bd]].map(([k, label]) => h('button', {class: 'su-sfm', type: 'button', 'data-by': k, 'aria-pressed': String(k === 'm'), text: label}));
    const say = h('p', {class: 'su-note su-sfsay su-sfsaym', text: STOP5_T.mvSay});
    const n0 = h('p', {class: 'su-sfn', role: 'status', text: shownText(G.total)}), none = h('p', {class: 'su-note su-sfnone', hidden: true, text: STOP5_T.none});
    const reset = h('button', {class: 'su-sfr', type: 'button', hidden: true, text: STOP5_T.reset});
    const apply = () => { let all = 0;
      for (const sec of secs) { let k = 0; for (const li of sec.querySelectorAll('ul.su-sindl > li')) { const a = li.querySelector('a.su-sco'), ok = stopPass(R7.get(a?.getAttribute('data-code')), F); li.hidden = !ok; if (ok) k++; }
        sec.hidden = !k; const nn = sec.querySelector('.su-sindn'); if (nn) nn.textContent = k + '곳'; all += k; }
      n0.textContent = shownText(all); none.hidden = !!all; reset.hidden = !F.band && !F.ind && !F.mv && F.by === 'm';
      for (const b of bts) b.setAttribute('aria-pressed', String(F.mv === b.getAttribute('data-f')));
      for (const b of bys) b.setAttribute('aria-pressed', String(F.by === b.getAttribute('data-by')));
      say.textContent = F.by === 'd' ? STOP5_T.dSay : STOP5_T.mvSay; for (const sec of secs) sec.querySelector('ul.su-sindl')?.setAttribute('data-by', F.by); };
    bs.addEventListener('change', () => { F.band = bs.value; apply(); }); is.addEventListener('change', () => { F.ind = is.value; apply(); });
    for (const b of bts) b.addEventListener('click', () => { const k = b.getAttribute('data-f'); F.mv = F.mv === k ? '' : k; apply(); });
    for (const b of bys) b.addEventListener('click', () => { F.by = b.getAttribute('data-by'); apply(); });
    reset.addEventListener('click', () => { F.band = ''; F.ind = ''; F.mv = ''; F.by = 'm'; bs.value = ''; is.value = ''; apply(); });
    for (const sec of secs) sec.querySelector('ul.su-sindl')?.setAttribute('data-by', 'm');
    flt = h('section', {class: 'su-sflt', 'aria-label': STOP5_T.flt}, h('h2', {class: 'su-sflth', text: STOP5_T.flt}), h('div', {class: 'su-sfrow'}, bl, il),
      h('div', {class: 'su-sfby', role: 'group', 'aria-label': STOP5_T.basis}, h('span', {class: 'su-sflk', text: STOP5_T.basis}), h('div', {class: 'su-sfrow su-sfrow2'}, ...bys)), h('div', {class: 'su-sfrow su-sfrow3'}, ...bts),
      say, h('p', {class: 'su-note su-sfsay', text: STOP5_T.p7Say}), h('div', {class: 'su-sfbar'}, n0, reset), none);
  }
  return {title: T.title, page: 'stop365', tab: 3, step: 4, kick: T.kick, h1: T.h1, big, seal: '멈춤', say: T.say, act: [last, free],
    body: G.total ? [crit, flt, jump, ...secs, R7 ? h('p', {class: 'su-note su-skey', text: STOP5_T.key}) : null, h('p', {class: 'su-note su-sorder', text: T.order})] : [h('p', {class: 'su-note', text: T.none}), retryBtn()],
    pro: P7 ? [{k: '회사 수', v: G.total ? G.total + '곳' : NEED, how: '꾀 일곱에 가깝게 고른 365곳 · 장날 오후 2시에 새로 골라요'}, {k: '꾀', v: n ? n + '개' : NEED, how: '꾀 일곱 새 장부 차례 · 꾀 안은 큰 회사부터(좋고 나쁨이 아님)'}]
      : [{k: '회사 수', v: G.total ? G.total + '곳' : NEED, how: '손자병법이 날마다 살피는 회사 모두 · 날마다 새 판'}, {k: '분야', v: n ? n + '개' : NEED, how: '분야 이름 가나다 차례 · 분야 안은 큰 회사부터(좋고 나쁨이 아님)'}],
    next: {href: '#/j', label: '내 기록은 몇 번?', step: 5}, asOf: G.asOf ?? asOf, S, note: '회사를 누르면 그 회사로 「왜 사?」 열한 질문에 답해요. 답은 이 휴대폰에만 남아요.'};
}

/* ── 내 공책(주문 1130-1243 · 사장님 2026-11-30(서울) 12:43 · 13:23 「어 맞아」 — 박승혁 님 「기록(매수 이유 · 금액 · 매수 가격 · 현재 수익률 · 판단)」 · prep36 C07 · B09)
   「왜 사?」 결과 쪽 = 「먼저, 잃을 수 있는 돈」 바로 밑 접힌 칸 「내 공책 한 장 · 적지 않아도 돼요」 — 왜 사요?(한 줄 40자) · 넣을 돈 · 내가 산 값 · 값이 내리면 팔 곳(모두 빈칸이어도 됨 · 예시 숫자 0 · 돈 칸 밑에 「100만원」 읽기)
   매매일지 줄 = 내가 쓴 글 · 「샀어요 / 안 샀어요」(그날 = 그 줄의 날) · 내가 산 값을 적은 줄만 「지금 얼마?」(산 뒤 가장 낮을 때 먼저 · 그다음 지금 · 「100원이 ○원」 · 「%」 · 수익 자랑 0 · 오른 값도 검정)
   한 달 뒤 약속 = 그날 내가 쓴 글을 먼저 · 그다음 「그날 정한 대로 했어?」(글 그대로) — 결과보다 그날 생각을 먼저(뒤늦게 「알았다」고 믿는 버릇 · Biais · Weber 2009)
   말투 = 혼내지 않고 알려 주는 말(서우 님 「동네 할아버지한테 혼나는 기분」 · 사장님 14:07 「어」) — 왜 그런지 한 줄 · 어떻게 하는지 한 줄
   이름: 내가 적은 것 = 「내 ~」(내 공책 · 내가 산 값 · 내 까닭) · 열쇠 su-buy-v1 하나(su-note-core.js · 이 휴대폰에만 · 서버로 안 감) · 매매일지 줄은 한 글자도 안 바꿈 · 내가 쓴 글은 남의 글 표시(data-proper) ── */
const pos = v => Number.isFinite(v) && v > 0;
const DAYRE = /^\d{4}-\d{2}-\d{2}$/;
const chevS = () => s('svg', {class: 'sj-chev', viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false'}, s('path', {d: 'M5 9l7 7 7-7'}));
const wonV = v => (pos(v) ? Math.round(v).toLocaleString('ko-KR') : null);
/** 넣는 칸 하나 — [칸 묶음, 칸] · hint = 이름 옆 작은 글 · money = 숫자 자판 + 칸 밑 읽기(「100만원」 — 숫자를 한 자리 잘못 적지 않게) */
function noteIn(cls, label, attrs = {}, v = null, {hint = null, money = false} = {}) {
  const i = h('input', {class: 'su-nbi ' + cls, type: 'text', autocomplete: 'off', ...(money ? {inputmode: 'numeric'} : {}), ...attrs, value: v});
  const rd = money ? h('span', {class: 'su-nbh'}) : null;
  if (rd) { const say = () => { const n = wonIn(i.value); rd.textContent = n == null ? '' : Number.isNaN(n) ? '숫자만 적을 수 있어요.' : wonKo(n); }; i.addEventListener('input', say); say(); }
  return [h('div', {class: 'su-nbc'}, h('label', {class: 'su-nbl'}, h('span', {class: 'su-nbt'}, h('span', {text: label}), hint ? h('span', {class: 'su-nbk', text: hint}) : null), i), rd), i];
}
/** 「왜 사?」 결과 쪽 접힌 칸 — from = 방금 남긴 매매일지 줄의 at(공책은 그 줄을 가리키기만 함) */
function noteBox(from, code, name) {
  const o = noteOf(readBuys() ?? [], from), M = {money: true};
  const [l1, why] = noteIn('su-nbw', '왜 사요?', {maxlength: String(REASON_MAX), enterkeyhint: 'next'}, o?.reason ?? null, {hint: '한 줄 · 40자까지'});
  const [l2, amt] = noteIn('su-nba', '넣을 돈(원)', {enterkeyhint: 'next'}, wonV(o?.amt), M), [l3, buy] = noteIn('su-nbb', '내가 산 값(원)', {enterkeyhint: 'next'}, wonV(o?.buy), M);
  const [l4, sell] = noteIn('su-nbs', '값이 내리면 팔 곳(원)', {enterkeyhint: 'done'}, wonV(o?.sell), M);
  const msg = h('p', {class: 'su-nbm', role: 'status'});
  const f = h('form', {class: 'su-nbf', novalidate: true, 'aria-label': '내 공책 한 장'}, l1, l2, l3, l4, h('button', {class: 'su-nbgo', type: 'submit', text: '공책에 적기'}), msg);
  f.addEventListener('submit', e => {
    e.preventDefault();
    const v = {reason: reasonIn(why.value), amt: wonIn(amt.value), buy: wonIn(buy.value), sell: wonIn(sell.value)};
    if ([v.amt, v.buy, v.sell].some(Number.isNaN)) { msg.textContent = '돈은 숫자만 적을 수 있어요.'; return; }
    if (!v.reason && v.amt == null && v.buy == null && v.sell == null) { msg.textContent = '아직 적은 것이 없어요. 적지 않아도 돼요.'; return; }
    msg.textContent = saveNote(from, {code, name, day: dayOf({at: from}), ...v}) ? '공책에 적었어요. 매매일지에서 다시 볼 수 있어요.' : '이 휴대폰은 공책을 남길 수 없어요.';
  });
  return h('details', {class: 'su-why su-note1', open: hasNote(o) || null}, h('summary', {}, h('span', {text: '내 공책 한 장 · 적지 않아도 돼요'}), chevS()),
    h('p', {class: 'su-note', text: '값이 움직이면 그날 생각을 잊기 쉬워요. 적어 두면 한 달 뒤에 그대로 보여 줘요.'}), f,
    h('p', {class: 'su-note', text: '적은 것은 이 휴대폰에만 남아요. 밖으로 보내지 않아요.'}));
}
/** 지금 얼마? 값 — 그 회사 그날 마지막 값(/atlas/data/co/<번호>.json close · laterOf 와 같은 길) · 장날(days.json) · 못 받으면 null · 회사가 없는 기록은 {nocode} · 산 날 뒤 값이 아직 없으면 {wait} */
async function worthFor(o, r) {
  const code = CODE.test(o?.code ?? '') ? o.code : CODE.test(r?.code ?? '') ? r.code : null;
  if (!pos(o?.buy)) return null;
  if (!code) return {nocode: true};
  const [days, co] = await Promise.all([get('/atlas/data/days.json'), get(D.co(code))]);
  if (!Array.isArray(days?.dates) || !Array.isArray(co?.close)) return null;
  return worthOf(o.buy, DAYRE.test(String(o.day ?? '')) ? o.day : dayOf(r), days.dates, co.close, Number.isInteger(co.k0) ? co.k0 : 0) ?? {wait: true};
}
const st100 = v => (v < 100 ? 'dn' : v > 100 ? 'up' : 'eq');
/** 지금 얼마?(박승혁 님 「현재 수익률」을 「%」 · 수익 자랑 없이) — 내가 산 값 · 산 뒤 가장 낮을 때 먼저(손실 먼저) · 그다음 지금 · 넣은 돈을 적었으면 그 돈으로도 */
function worthEl(o, w) {
  const amtL = x => (pos(o.amt) ? h('span', {class: 'su-jwa'}, h('span', {text: '넣은 돈으로 치면 '}), h('b', {text: won(amtAt(o.amt, x, o.buy))})) : null);
  const row = (f, k, v, d, x) => h('div', {class: 'su-jwr', 'data-f': f, 'data-st': st100(v), 'data-v': String(v)}, h('dt', {text: k}), h('dd', {}, h('b', {class: 'su-jwv', text: w100Text(v)}), h('span', {class: 'su-jwd', text: d}), amtL(x)));
  const ok = w != null && !w.nocode && !w.wait;
  return h('div', {class: 'su-jw', 'data-w': ok ? 'ok' : w == null ? 'none' : w.nocode ? 'nocode' : 'wait'}, h('p', {class: 'su-jwh', text: '지금 얼마?'}),
    h('p', {class: 'su-jwb'}, h('span', {text: '내가 산 값 '}), h('b', {text: won(o.buy)}), ...(DAYRE.test(String(o.day ?? '')) ? [h('span', {text: ' · '}), h('span', {class: 'su-jwbd', text: dateKo(o.day)})] : [])), // 「○월 ○일」은 한 덩이(날이 두 줄로 갈라지지 않게)
    !ok ? h('p', {class: 'su-note', text: w == null ? '이 회사 값을 받지 못했어요.' : w.nocode ? '회사를 고르지 않은 기록이라 지금 값은 없어요.' : '아직 산 뒤 값이 없어요.'})
      : h('dl', {class: 'su-jwl'}, row('lo', '산 뒤 가장 낮을 때', w.lo100, dateKo(w.loDay), w.lo), row('now', '지금', w.now100, dateKo(w.nowDay) + ' 마지막 값', w.now)),
    ok ? h('p', {class: 'su-note su-jwn', text: '내가 산 값을 100원으로 놓고 셌어요.'}) : null);
}
/** 매매일지 줄 안 내 공책 — 내 까닭 · 팔 곳 · 넣을 돈 · 「샀어요 / 안 샀어요」 · 산 값 적기 · 지금 얼마? · 누르면 이 자리만 다시 그림(쪽 맨 위로 가지 않음 · 누른 단추에 그대로 머묾) */
function noteArea(r, o0, w0) {
  const box = h('div', {class: 'su-jn', 'data-from': r.at}), f0 = () => ({code: r.code ?? null, name: r.name ?? null, day: dayOf(r)}); // 그날 = 이 줄의 날(「그날 샀어요」)
  let o = o0, w = w0;
  const again = async (focus = null) => { w = o?.act === 'buy' && pos(o?.buy) ? await worthFor(o, r).catch(() => null) : null; draw(); if (focus) box.querySelector(focus)?.focus?.(); };
  const buyForm = () => {
    const [l1, buy] = noteIn('su-nbb', '내가 산 값(원)', {}, null, {money: true}), [l2, amt] = noteIn('su-nba', '넣은 돈(원)', {}, wonV(o?.amt), {money: true});
    const msg = h('p', {class: 'su-nbm', role: 'status'}), f = h('form', {class: 'su-nbf su-jnf', novalidate: true, 'aria-label': '내가 산 값 적기'}, l1, l2, h('button', {class: 'su-nbgo', type: 'submit', text: '적기'}), msg);
    f.addEventListener('submit', e => {
      e.preventDefault(); const b = wonIn(buy.value), a = wonIn(amt.value);
      if (Number.isNaN(b) || Number.isNaN(a)) { msg.textContent = '돈은 숫자만 적을 수 있어요.'; return; }
      if (b == null) { msg.textContent = '내가 산 값이 비어 있어요.'; return; }
      const n = saveNote(r.at, {...f0(), buy: b, ...(a != null ? {amt: a} : {})});
      if (!n) { msg.textContent = '이 휴대폰은 공책을 남길 수 없어요.'; return; }
      o = n; again('.su-jw');
    });
    return f;
  };
  const btn = (a, t) => { const b = h('button', {class: 'su-jnb', type: 'button', 'data-act': a, 'aria-pressed': String(o?.act === a), text: t});
    b.addEventListener('click', () => { if (o?.act === a) return; const n = setAct(r.at, a, f0()); if (n) { o = n; again('button.su-jnb[data-act="' + a + '"]'); } }); return b; };
  const draw = () => {
    const nums = [pos(o?.sell) ? ['값이 내리면 팔 곳', o.sell] : null, pos(o?.amt) ? [o.act === 'buy' ? '넣은 돈' : '넣을 돈', o.amt] : null].filter(Boolean);
    box.dataset.act = o?.act ?? '';
    box.replaceChildren(...[
      o?.reason ? h('p', {class: 'su-jnr'}, h('span', {class: 'su-jnk', text: '내 까닭'}), h('span', {text: ' '}), h('q', {'data-proper': '', text: o.reason})) : null,
      ...nums.map(([k, v]) => h('p', {class: 'su-jnn'}, h('span', {text: k}), h('span', {text: ' '}), h('b', {text: won(v)}))), // 한 줄에 하나(휴대폰에서 숫자가 갈라지지 않게)
      h('div', {class: 'su-jnbs', role: 'group', 'aria-label': '그날 샀어요?'}, btn('buy', '샀어요'), btn('no', '안 샀어요')),
      o?.act === 'no' ? h('p', {class: 'su-jnx', text: '그날은 안 샀어요.'}) : null,
      o?.act === 'buy' && !pos(o.buy) ? buyForm() : null,
      o?.act === 'buy' && pos(o.buy) ? worthEl(o, w) : null].filter(Boolean));
  };
  draw();
  return box;
}
/** 한 달 뒤 — 그날 내가 쓴 글을 먼저(prep36 C07 ④ · B09 ④ — 뒤늦게 「알았다」고 믿는 버릇을 막음) · 차례 = 까닭 → 팔 곳 → 샀나 → 값 → 돈 · 공책이 없으면 0 */
const mineLine = (k, v) => h('p', {class: 'su-dmn'}, h('span', {text: k}), h('span', {text: ' '}), h('b', {text: won(v)}));
const mineBox = o => (hasNote(o) ? h('div', {class: 'su-dmine'}, h('p', {class: 'su-dmk', text: '그날 내가 쓴 글이에요.'}),
  o.reason ? h('p', {class: 'su-dmr'}, h('q', {'data-proper': '', text: o.reason})) : null,
  pos(o.sell) ? mineLine('값이 내리면 팔 곳', o.sell) : null,
  o.act ? h('p', {class: 'su-dmn', text: o.act === 'buy' ? '그날은 샀어요.' : '그날은 안 샀어요.'}) : null,
  o.act === 'buy' && pos(o.buy) ? mineLine('내가 산 값', o.buy) : null,
  pos(o.amt) ? mineLine(o.act === 'buy' ? '넣은 돈' : '넣을 돈', o.amt) : null) : null);
/** 7 「왜 사?」 — 질문 하나씩 · 다 답하면 결과(같은 쪽에서 다시 그림) */
export async function vQuiz(code0, X) {
  const {asOf, S} = await X.base();
  const code = code0 && CODE.test(code0) ? code0 : null;
  const [co, days] = code ? await Promise.all([get(D.co(code)), get('/atlas/data/days.json')]) : [null, null], c = co?.c ?? null, name = typeof c?.name === 'string' ? c.name : null;
  // 값이 멈춘 회사(주문 1201-2313 · 사장님 2026-12-01(서울) 23:13 「응」 — 물음 「「왜 사?」 쪽에도 값이 멈춘 회사라고 알릴까요?」) — 첫 질문 답 셋 바로 위 · 결과 맨 위(회사 쪽과 같은 셈 · 같은 글)
  const SR = co ? seriesOf(co, days, null) : null, ST = SR ? stillOf(SR) : null, SS = ST ? stillSay(ST, SR.d.at(-1)) : null; // 회사 값 줄(co)만 — 새 판까지 받으면 첫 질문이 늦게 뜸(느린 휴대폰)
  const stillBox = full => (ST ? h('div', {class: 'su-still', role: 'note', 'data-since': ST.since ?? ''}, h('b', {class: 'su-stillk', text: STILL_HEAD}), SS?.since ? h('p', {class: 'su-stillt', text: SS.since}) : null, full ? h('p', {class: 'su-stillt', text: STILL_DO}) : null) : null);
  if (code && name) X.setCur({code, name, ind: typeof c.i === 'string' ? c.i : null});
  const Q = {i: 0, ans: new Array(WHY_QS.length).fill(null), J: null, saved: false};
  const tonesNow = () => Q.ans.map((k, i) => (k == null ? null : WHY_A[i][k][0]));
  const btn = (cls, kids, on) => { const b = h('button', {class: cls, type: 'button'}, kids); b.addEventListener('click', on); return b; };
  const redraw = (keep = false) => {
    const root = document.getElementById('su'), y = window.scrollY;
    root.replaceChildren(...X.page(model()).filter(Boolean));
    X.afterPaint?.(root);
    if (keep) { window.scrollTo(0, y); root.querySelector('.su-qnext')?.scrollIntoView?.({block: 'nearest'}); } else window.scrollTo(0, 0);
  };
  /* 답 = 다음(주문 1120-0001 · 참모 서른여섯 2차 표 d09 「한 돌 한 판」 13표 — 누름 22번 → 11번 · 앞 답의 한마디는 다음 질문 맨 위 · 11번째 답이면 바로 결과) */
  // 다시 정해 보기(주문 1130-1243 · 서우 님 「동네 할아버지한테 혼나는 기분」 · 사장님 14:07 「어」) — 결과에서 쉬어 가는 답 하나만 다시 고르면 다른 답은 그대로 두고 바로 결과로
  const choose = (i, k) => { Q.ans[i] = k; if (i === WHY_QS.length - 1 || (Q.fix && Q.ans.every(x => x != null))) { Q.fix = false; finish(); } else { Q.i = i + 1; redraw(); } };
  const SEEN = '방금 고른 답';
  /* 「오늘은 안 사요」(주문 1128-1038 · 사장님 10:38 「… 본질답게 … 혁신적이면서 직관적이면서 깊이가 있는 방법으로」 · 공부 서른 7 「안 산 날 장부」 · 9 「큰 단추는 오늘은 안 산다」 · 10 「그만둔 횟수는 덜 잃은 날」 · 26 「오늘은 여기까지」)
     질문 어디서든 · 끝 화면에서도 · 누르면 멈춘 날 한 줄을 이 휴대폰에만 남기고 조용한 끝 화면 · 이어진 날은 세지 않음 · 상 · 폭죽 없음 */
  const nobuy = q => btn('su-nobuy', [h('span', {text: '오늘은 안 사요'})], () => { Q.back = Q.i; Q.stopOk = saveStop({code, name, q}); Q.i = 'stop'; redraw(); });
  const stopped = () => {
    const L = readStops(), n = Q.stopOk && L ? stopDays(L) : null;
    const big = val(n, '번', '사기 전에 멈춘 날', {누가: '나', 언제: '오늘', 어디서: '이 휴대폰', 무엇을: (name ? name + ' · ' : '') + '오늘은 안 사기로 했어요', 어떻게: '「오늘은 안 사요」를 누른 날만 세요. 같은 날은 한 번이에요.', 왜: '안 사는 것도 내 돈을 지키는 일이에요.'},
      {mean: n ? '이 휴대폰에서 사기 전에 멈춘 날이 ' + n + '번이라는 뜻이에요. 며칠 잇달아 멈췄는지는 세지 않아요.' : '이 휴대폰은 기록을 남길 수 없어요. 그래도 오늘 멈춘 것은 그대로예요.'});
    return {title: '오늘은 안 사요', tab: 3, step: 4, kick: '사기 전에' + (name ? ' · ' + name : '') + ' · 멈춤', h1: '오늘은 안 사요', big,
      seal: '멈춤', ink: whyPic(tonesNow(), null), say: '오늘은 사지 않기로 했어요. 안 사는 것도 내 돈을 지키는 일이에요.',
      act: [h('a', {class: 'su-ask su-ask1 su-calm', href: '#/'}, h('b', {text: '오늘은 여기까지'}), h('span', {text: '처음 쪽으로 돌아가요.'})),
        btn('su-qback', [h('i', {'aria-hidden': 'true', text: '‹'}), h('span', {text: '질문으로 돌아가기'})], () => { Q.i = Number.isInteger(Q.back) ? Q.back : Q.J ? 'res' : 0; redraw(); })],
      body: [h('p', {class: 'su-note', text: '멈춘 날은 이 휴대폰에만 남아요. 밖으로 보내지 않아요. 며칠 잇달아 멈췄는지는 세지 않아요. 상도 주지 않아요.'}),
        h('a', {class: 'su-ask', href: '#/j'}, h('b', {text: '내 매매일지 보기'}), h('span', {text: '멈춘 날과 쌓인 답이 한곳에 있어요.'}))],
      pro: [{k: '멈춘 날', v: n == null ? NEED : n + '번', how: '「오늘은 안 사요」를 누른 날을 서울 날짜로 세요. 같은 날 여러 번 눌러도 하루예요. 이 휴대폰에만 남아요.'}],
      next: {href: '#/j', label: '내 기록은 몇 번?', step: 5}, asOf, S, note: '멈춘 날과 답은 이 휴대폰에만 남아요.'};
  };
  const finish = () => {
    const J = judgeWhy(Q.ans), v = WHY_V[J.verdict], ok = Number.isFinite(c?.price) && c.price > 0, at = new Date().toISOString(), prev = Q.saved ? Q.at : null;
    Q.J = J; Q.at = at; // 내 공책 끈(주문 1130-1243 — 공책 한 장이 이 매매일지 줄의 at 을 가리킴 · 줄 꼴은 그대로)
    Q.saved = saveWhy({at, asOf: asOf ?? null, code, name, price: ok ? c.price : null, day: ok && typeof c.priceDate === 'string' ? c.priceDate : null,
      answers: [...Q.ans], score: J.score, reds: J.reds, verdict: J.verdict, groups: J.groups, bigDay: Q.ans[WHY_BIG[0]] === WHY_BIG[1] ? '' : null, why: null, promise: null, picks: []});
    if (prev && Q.saved) moveNote(prev, at); // 같은 자리에서 다시 끝내면(다시 정해 보기 · 다시 하기) 적어 둔 공책도 새 줄로 옮김(지우지 않음 · 주문 1130-1243)
    tally(v === 'rest' ? 'stop_rest' : 'stop'); // 합계 칸 ① 멈춤 — 지금 수르 「왜 사?」 끝냄과 같은 신호
    Q.i = 'res'; redraw();
  };
  const ask = () => {
    const i = Q.i, a = Q.ans[i], gi = WHY_GROUPS.findIndex(([, qs]) => qs.includes(i + 1)), pa = i > 0 ? Q.ans[i - 1] : null, ch = pa != null ? WHY_A[i - 1][pa] : null; // ch = 앞 질문에 고른 답(한마디를 이 질문 맨 위에)
    const nDone = Q.ans.filter(x => x != null).length;
    const big = val((i + 1) + ' / ' + WHY_QS.length, '', '질문 · ' + WHY_GROUPS[gi][0] + ' 묶음', {누가: '내가 고른 답', 언제: '오늘', 어디서: '이 휴대폰', 무엇을: (name ? name + ' · ' : '') + WHY_QS[i], 어떻게: '답 셋 가운데 하나를 골라요', 왜: WHY_WHY[i]},
      {mean: '지금 ' + (i + 1) + '번째 질문이에요. ' + (nDone ? '답한 질문은 ' + nDone + '개예요.' : '답은 아직 0개예요.')});
    return {title: '왜 사?', tab: 3, step: 4, kick: '사기 전에' + (name ? ' · ' + name : '') + ' · ' + WHY_GROUPS[gi][0] + ' 묶음', h1: WHY_QS[i], big,
      pro: [{k: '질문 수', v: WHY_QS.length + '개', how: '네 묶음 · ' + WHY_GROUPS.map(([n, q]) => n + ' ' + q.length).join(' · ')}, {k: '지금 질문', v: (i + 1) + ' / ' + WHY_QS.length, how: WHY_GROUPS[gi][0] + ' 묶음'},
        {k: '답 셋의 점수', v: '● 0 · ▲ 1 · ■ 2', how: '■ 은 빨간 답이에요. 답마다 이 점수를 모두 더하면 답 점수예요. 답 점수는 낮을수록 준비가 잘 된 거예요. ' + WHY_MAX + '에서 답 점수를 빼면 준비 점수예요. 준비 점수는 높을수록 준비가 잘 된 거예요.'},
        {k: '결과를 나누는 법', v: '쉬어 · 반만 · 준비됨', how: JUDGE_HOW},
        {k: '답한 질문', v: Q.ans.filter(x => x != null).length + ' / ' + WHY_QS.length, how: '이 휴대폰에서 지금 답한 수'}],
      seal: '멈춤', ink: whyPic(tonesNow(), i), say: '사기 전에 한 번 멈춰요. ' + (i + 1) + '번째 질문이에요. 맞히는 시험이 아니에요. 내 마음 그대로 답해요.',
      act: [ch ? h('div', {class: 'su-reply su-prev ' + ch[0], role: 'status'}, h('p', {class: 'su-rk'}, h('i', {'aria-hidden': 'true', text: SHAPE[ch[0]]}), h('b', {text: SEEN + ' · ' + TONE_W[ch[0]]})), h('p', {class: 'su-rt2', text: ch[2]})) : null,
        h('ul', {class: 'su-ans', 'aria-label': '답 셋 · 누르면 바로 다음 질문'}, WHY_A[i].map(([tone, label], k) => h('li', {}, // 누르는 곳은 질문 바로 아래 · 첫 화면 안(주문 1120-0001)
          btn('su-a' + (a === k ? ' on' : ''), [h('i', {class: 'su-shape ' + tone, 'aria-hidden': 'true', text: SHAPE[tone]}), h('span', {text: label})], () => choose(i, k))))),
        i === 0 ? stillBox(false) : null, // 값이 멈춘 회사 — 첫 질문 답 셋 바로 아래(답 셋은 질문 바로 아래 · 첫 화면 안 그대로 · 주문 1120-0001 · 1201-2313)
        i > 0 ? btn('su-qback', [h('i', {'aria-hidden': 'true', text: '‹'}), h('span', {text: '앞 질문'})], () => { Q.i = i - 1; redraw(); }) : null,
        nobuy(i + 1)], // 질문 어디서든 그만두기(공부 서른 9 · 10 · 28 — 그만둔 것은 실패가 아니라 멈춘 날)
      body: [h('p', {class: 'su-qwhy', text: WHY_WHY[i]}), h('p', {class: 'su-note', text: '답을 누르면 바로 다음 질문으로 가요. 답을 고치고 싶으면 「앞 질문」을 눌러요.'})],
      next: {href: '#/j', label: '내 기록은 몇 번?', step: 5}, asOf, S, note: '답은 이 휴대폰에만 남아요.'};
  };
  const result = () => {
    const J = Q.J, v = WHY_V[J.verdict], T = WHY_TYPE[v], rows = groupRowsOf(J.groups);
    const weak = rows.filter(r => r.ready < r.max).sort((a, b) => a.ready / a.max - b.ready / b.max)[0] ?? null;
    const e = eQuizResult({score: J.ready, max: WHY_MAX, verdict: J.verdict, reds: J.reds, type: T[0], day: seoulDay(Date.now()), name});
    const fixQ = WHY_REST.map(([q, k]) => (k >= 0 && Q.ans[q] === k ? q : null)).filter(q => q != null).sort((a, b) => a - b)[0] ?? null; // 쉬어 가는 답 가운데 앞 질문 하나(4 · 7 · 9번)
    const big = J.sell ? Object.freeze({...e.big, mean: WHY_SELL_SAY}) : e.big; // 7번 「안 정함」 — 큰 값 밑 「그래서」 줄(그림 밖에 보이는 설명 두 줄)이 안내 한 줄(주문 1114-1306 ④)
    return {title: '왜 사? 결과', tab: 3, step: 4, kick: '사기 전에' + (name ? ' · ' + name : '') + ' · 결과', h1: J.verdict, big,
      seal: '멈춤', ink: whyPic(tonesNow(), null), say: ['질문 열한 개에 모두 답했어요.', '준비는 ' + WHY_MAX + '점 가운데 ' + J.ready + '점이에요.',
          J.money && J.sell ? '그런데 빌린 돈이나 곧 쓸 돈이에요. 팔 곳도 안 정했어요.' : J.money ? '그런데 내 돈 거의 다나 빌린 돈을 넣어요. 아니면 곧 쓸 돈이에요.' : J.sell ? '그런데 값이 내릴 때 팔 곳을 안 정했어요.'
            : weak ? '그런데 ' + weak.n + ' 묶음이 가장 덜 준비됐어요.' : '그런데 답은 오늘 마음일 뿐이에요.',
          v === 'go' ? '그래서 정해 둔 대로만 해요. 사도 된다는 뜻이 아니에요.' : v === 'wait' ? '그래서 덜 준비된 묶음부터 채워요.' : '그래서 이것부터 정하고 다시 봐요.'].join(' '),
      figs: [groupFig(rows)],
      pro: [{k: '준비 점수', v: J.ready + ' / ' + WHY_MAX, how: '●는 0점, ▲는 1점, ■는 2점이에요. 답마다 이 점수를 더해요. 그 값을 ' + WHY_MAX + '에서 빼요.'}, {k: '빨간 답', v: J.reds + '개', how: '■ 멈춰요 쪽 답'},
        ...WHY_GROUPS.map(([g, qs]) => ({k: g + ' 묶음 점수', v: (J.groups[g] ?? 0) + ' / ' + qs.length * 2, how: '질문 ' + qs.join(' · ') + '번 · 낮을수록 준비됨'})),
        {k: '결과를 나누는 법', v: '쉬어 · 반만 · 준비됨', how: JUDGE_HOW}],
      body: [lossFirst(Q.ans), // 잃을 수 있는 돈 먼저(주문 1120-0001 · 참모 서른여섯 2차 표 m01 「잃을 돈 먼저」 — 4번 「얼마 넣어?」 · 7번 「떨어지면?」 내 답으로만 · 앞날이 아니라 내 계획의 셈)
        Q.saved ? noteBox(Q.at, code, name) : null, // 내 공책 한 장(주문 1130-1243 · 박승혁 님 「기록」 — 접힌 칸 · 적지 않아도 됨 · 매매일지 줄을 남긴 때만 — 공책은 그 줄을 가리킴)
        h('p', {class: 'su-quote', text: '“' + (v === 'rest' && J.money ? T[2] : v === 'rest' && J.sell ? T[3] : T[1]) + '”'}), // 쉬어 가는 까닭 — 돈 답 · 팔 곳 안 정함 · 그 밖(점수 · 빨간 답)
        h('p', {class: 'su-note', text: '이 결과는 사도 된다는 뜻이 아니에요. 내 마음이 준비됐는지만 봐요.'}),
        h('section', {class: 'su-why', 'aria-label': '내 답'}, h('h2', {class: 'su-ft', text: '내 답 열한 개'}), h('ol', {class: 'su-myans'}, WHY_QS.map((q, k) => { const [tone, label] = WHY_A[k][Q.ans[k]];
          return h('li', {}, h('span', {class: 'su-mq', text: (k + 1) + ' · ' + q}), h('b', {class: 'su-ma ' + tone}, h('i', {'aria-hidden': 'true', text: SHAPE[tone]}), h('span', {text: label}))); }))),
        h('p', {class: 'su-note', text: Q.saved ? '오늘 답을 날짜와 함께 매매일지에 남겼어요. 한 달 뒤에 「그날 정한 대로 했어?」를 물어요.' : '이 휴대폰은 기록을 남길 수 없어요. 답은 이 화면에만 있어요.'}),
        h('a', {class: 'su-ask', href: '#/j'}, h('b', {text: '내 매매일지 보기'}), h('span', {text: '쌓인 답과 한 달 뒤 약속이 한곳에 있어요.'})),
        btn('su-qback su-again', [h('i', {'aria-hidden': 'true', text: '↺'}), h('span', {text: '다시 하기'})], () => { Q.i = 0; Q.ans.fill(null); Q.J = null; redraw(); })],
      act: [stillBox(true), fixQ != null ? btn( // 값이 멈춘 회사면 결과 바로 아래 맨 위(주문 1201-2313)
        'su-ask su-ask1 su-fix', [h('b', {text: WHY_FIX[fixQ]}), h('span', {text: '다른 답은 그대로 두고 이 질문만 다시 골라요.'})], () => { Q.fix = true; Q.i = fixQ; redraw(); }) : null, // 끝내는 대신 「다시 정해 보기」를 먼저(주문 1130-1243 · 사장님 14:07 「어」)
        h('a', {class: 'su-ask' + (fixQ != null ? ' su-ask2' : ' su-ask1'), href: '#/j'}, h('b', {text: '내 매매일지 보기'})), nobuy(12)].filter(Boolean), // 누르는 곳 하나는 그림 바로 아래 · 답을 다 하고도 안 사기로 했으면 「오늘은 안 사요」(주문 1128-1038)
      next: {href: '#/j', label: '내 기록은 몇 번?', step: 5}, asOf, S, note: '답과 기록은 이 휴대폰에만 남아요.'};
  };
  const model = () => (Q.i === 'res' ? result() : Q.i === 'stop' ? stopped() : ask());
  return model();
}

function dueBox(dues, X, notes = []) {
  const r = dues[0], b1 = h('button', {class: 'su-kb', type: 'button', text: '했어'}), b2 = h('button', {class: 'su-kb', type: 'button', text: '안 했어'});
  const ask = yes => () => { if (b1.disabled) return; b1.disabled = b2.disabled = true; keepWhy(r, yes); tally(yes ? 'promise_yes' : 'promise'); window.dispatchEvent(new HashChangeEvent('hashchange')); };
  b1.addEventListener('click', ask(true)); b2.addEventListener('click', ask(false));
  const rd = readyOfRec(r);
  return h('section', {class: 'su-why su-due', 'aria-label': '한 달 전 약속'}, h('h2', {class: 'su-ft', text: '한 달 전 약속'}),
    h('p', {class: 'su-lead'}, h('b', {text: dateKo(dayOf(r))}), r.name || r.code ? h('span', {text: ' · '}) : null, r.name || r.code ? h('span', {'data-proper': '', text: String(r.name || r.code)}) : null,
      h('span', {text: ' · 준비 ' + (rd ?? '?') + ' / ' + WHY_MAX + ' · ' + (shownV(r.verdict) ?? '?')})),
    mineBox(noteOf(notes, r.at)), // 그날 내가 쓴 글 먼저(주문 1130-1243 · 공책이 없으면 0)
    h('p', {class: 'su-kq', text: '그날 정한 대로 했어?'}), h('div', {class: 'su-kbs', role: 'group', 'aria-label': '그날 정한 대로 했어?'}, b1, b2),
    dues.length > 1 ? h('p', {class: 'su-note', text: '한 달 지난 약속이 ' + (dues.length - 1) + '개 더 있어요.'}) : null);
}
/** 한 달 뒤 값 — 「100원이 ○원」(주문 1114-1306 ① · su-data.js won100 한 곳 · 쪽마다 같은 말) · 줄었으면 dn · 못 찾으면 「확인 필요」 */
const wonSpan = x => h('b', {class: 'su-lv' + (x != null && x < 0 ? ' dn' : ''), text: x == null ? NEED : won100(x)});
function recCard(r, W, L, o = null, w = null) {
  const rd = readyOfRec(r), tone = toneOf(WHY_V[r.verdict]);
  return h('li', {class: 'su-jr'},
    h('p', {class: 'su-jrh'}, h('b', {text: dateKo(dayOf(r))}), h('span', {class: 'su-ma ' + tone}, h('i', {'aria-hidden': 'true', text: SHAPE[tone]}), h('span', {text: shownV(r.verdict) ?? '?'}))),
    h('p', {class: 'su-jrs'}, h('span', {text: '준비 ' + (rd ?? '?') + ' / ' + WHY_MAX}), r.code || r.name ? h('span', {text: ' · '}) : null, r.code || r.name ? h('span', {'data-proper': '', text: String(r.name || r.code)}) : null,
      r.code || r.name ? h('span', {text: r.price > 0 ? ' · 그날 값 ' + won(r.price) : ' · 그날 값 ' + NEED}) : null),
    typeof r.at === 'string' && r.at ? noteArea(r, o, w) : null, // 내 공책 · 샀어요 / 안 샀어요 · 지금 얼마?(주문 1130-1243)
    r.kept ? h('p', {class: 'su-jrk ' + (r.kept.a === 'yes' ? 'g' : 'r')}, h('i', {'aria-hidden': 'true', text: r.kept.a === 'yes' ? SHAPE.g : SHAPE.r}), h('span', {text: r.kept.a === 'yes' ? '한 달 뒤 — 정한 대로 했어요.' : '한 달 뒤 — 정한 대로 못 했어요.'})) : null,
    r.kept && L ? h('p', {class: 'su-jrv'}, h('span', {text: dateKo(L.s) + ' → ' + dateKo(L.e) + ' · '}), r.code || r.name ? h('span', {text: '이 회사 '}) : null, r.code || r.name ? wonSpan(L.co) : null,
      h('span', {text: ' · 코스피 '}), wonSpan(L.kospi), h('span', {text: ' · 모든 회사 가운데 값 '}), wonSpan(L.med)) : null,
    !r.kept && !W?.e ? h('p', {class: 'su-note', text: '한 달이 지나면 그날 정한 대로 했는지 먼저 물어요.'}) : null);
}
/** 기록 → 먹그림 돌(날짜 자리 0 ~ 1 · 판정 모양 · 한 달 지남 · 약속 답) */
function inkItems(metas) {
  const ts = metas.map(m => Date.parse(m.r.at)).filter(Number.isFinite), now = Date.now(), t0 = ts.length ? Math.min(...ts) : now - 30 * 864e5, t1 = Math.max(now, ...ts) + 1;
  return metas.slice(0, 40).map(m => { const t = Date.parse(m.r.at); return Number.isFinite(t) ? {x: (t - t0) / Math.max(1, t1 - t0), tone: toneOf(WHY_V[m.r.verdict]), due: !!m.due, kept: m.r.kept?.a ?? null} : null; }).filter(Boolean);
}
/** 8 내 매매일지(결 · 끝) */
export async function vJournal(X) {
  const {S, asOf} = await X.base();
  const raw = readWhy(), can = raw != null, full = (raw ?? []).filter(fullWhy);
  const metas = await Promise.all(full.map(async r => ({r, ...(await dueOfRec(r))})));
  const dues = metas.filter(m => m.due && !(m.r.kept?.a === 'yes' || m.r.kept?.a === 'no')).map(m => m.r).sort((a, b) => (Date.parse(a.at) || 0) - (Date.parse(b.at) || 0));
  const shown = metas.slice(0, 30), laters = await Promise.all(shown.map(m => (m.r.kept && m.W?.e ? laterOf(m.r, m.W).catch(() => null) : null)));
  const notes = readBuys() ?? [], mineOf = r => noteOf(notes, r.at); // 내 공책(주문 1130-1243 · su-buy-v1) — 지금 얼마? 값은 내가 산 값을 적고 「샀어요」인 줄만 받음
  const worths = await Promise.all(shown.map(m => { const o = mineOf(m.r); return o?.act === 'buy' && pos(o.buy) ? worthFor(o, m.r).catch(() => null) : null; }));
  const vc = {go: 0, wait: 0, rest: 0}; full.forEach(r => { const v = WHY_V[r.verdict]; if (v) vc[v]++; });
  const kept = full.filter(r => r.kept?.a === 'yes').length, asked = full.filter(r => r.kept?.a === 'yes' || r.kept?.a === 'no').length;
  const avg = {}; for (const [n] of WHY_GROUPS) { const v = full.map(r => r.groups?.[n]).filter(Number.isFinite); avg[n] = v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; }
  const e = eJournal({recs: full, due: dues.length, kept, asked, lastDay: full[0] ? dayOf(full[0]) : null});
  const SL = readStops(), sd = SL ? stopDays(SL) : 0; // 「오늘은 안 사요」 멈춘 날(주문 1128-1038 · 이어진 날은 세지 않음)
  return {title: '매매일지', tab: 4, rec: 5, step: 5, kick: '내 기록 · 이 휴대폰에만', h1: '내 매매일지', big: e.big,
    seal: '일지', ink: journalPic(inkItems(metas)), say: [e.say].flat().filter(Boolean).slice(0, 2).join(' '),
    figs: full.length ? [tallyInk([{name: VSHORT.rest, v: vc.rest}, {name: VSHORT.wait, v: vc.wait}, {name: VSHORT.go, v: vc.go}]), groupFig(groupRowsOf(avg))] : [whyPic(new Array(WHY_QS.length).fill(null), null)], // 기록이 없으면 빈 돌 열하나(판정 칸은 첫 기록 뒤에)
    act: dues.length ? [dueBox(dues, X, notes)] : null, // 한 달 전 약속 — 답할 것이 있을 때만 그림 바로 아래(누르는 곳 · 주문 1023 [2] 3)
    body: [
      h('section', {class: 'su-why su-stops', 'aria-label': '사기 전에 멈춘 날'}, h('h2', {class: 'su-ft', text: '사기 전에 멈춘 날 ' + sd + '번'}),
        h('p', {class: 'su-note', text: sd ? '「왜 사?」에서 「오늘은 안 사요」를 누른 날이에요. 안 산 날도 내 돈을 지킨 날이에요. 며칠 잇달아 멈췄는지는 세지 않아요.' : '「왜 사?」 질문 어디서든 「오늘은 안 사요」를 눌러요. 그러면 그날이 여기에 남아요. 며칠 잇달아 멈췄는지는 세지 않아요.'})),
      full.length ? h('section', {class: 'su-why', 'aria-label': '쌓인 기록'}, h('h2', {class: 'su-ft', text: '쌓인 기록 ' + full.length + '번'}),
        h('p', {class: 'su-note', text: '틀린 것도 지우지 않아요. 한 달이 지나면 그날 정한 대로 했는지 먼저 물어요. 그다음 한 달 뒤 값을 보여 줘요. 같은 때 코스피와 모든 회사 가운데 값도 함께 보여 줘요.'}),
        h('ol', {class: 'su-jl'}, shown.map((m, i) => recCard(m.r, m.W, laters[i], mineOf(m.r), worths[i]))),
        h('p', {class: 'su-note', text: '한 달 뒤 값은 맞고 틀림을 가르는 표가 아니에요. 그날 정한 대로 했는지만 봐요.'}),
        full.length > 30 ? h('p', {class: 'su-note', text: '새 기록 서른 줄만 보여요. 나머지 ' + (full.length - 30) + '줄도 지우지 않고 그대로 있어요.'}) : null) : null,
      full.length ? h('a', {class: 'su-ask', href: '#/r/t'}, h('b', {text: '서른여섯 꾀 돈 셈과 함께 보기'}), h('span', {text: '꾀마다 10주씩 샀다고 쳐 봤어요. 그 결과와 한 달 뒤 값을 비교해 봐요.'})) : null, // 옛 꽃 기록 단추(주문 1115-2328 — 꽃 쪽은 지움)
      can ? null : h('p', {class: 'su-note', text: '이 휴대폰은 기록을 남길 수 없어요.'})],
    pro: [{k: '사기 전에 멈춘 날', v: sd + '번', how: '「오늘은 안 사요」를 누른 날을 서울 날짜로 세요. 같은 날 여러 번 눌러도 하루예요. 이 휴대폰에만 남아요.'}, {k: '쌓인 기록', v: full.length + '번', how: '이 휴대폰에만 남아요. 틀린 것도 지우지 않아요. 새 기록 200줄까지 남아요. 저장 공간을 비우면 사라져요.'}, {k: '결과 · 쉬어 · 반만 · 준비됨', v: vc.rest + ' · ' + vc.wait + ' · ' + vc.go, how: '「왜 사?」 결과를 센 값이에요. 쉬어 간 날은 싸우지 않고 지킨 날이에요.'},
      {k: '한 달 뒤 물은 기록 · 못 한 기록 · 한 기록', v: asked + ' · ' + (asked - kept) + ' · ' + kept, how: '한 달은 주식 시장이 열린 날 스무 번이에요. 달력으로 서른 날이 먼저 지나면 그날까지예요. 한 달이 지난 기록에만 물어요. 지금 물을 기록은 ' + dues.length + '번이에요.'},
      ...WHY_GROUPS.map(([n]) => ({k: n + ' 묶음 보통 점수', v: Number.isFinite(avg[n]) ? String(Math.round(avg[n] * 10) / 10) : NEED, how: '기록마다 낸 묶음 점수의 보통 값이에요. 낮을수록 준비가 잘된 거예요.'})),
      ...full.slice(0, 30).map(r => ({k: (dayOf(r) ?? NEED) + (r.name ? ' · ' + r.name : ''), v: (readyOfRec(r) ?? NEED) + ' / ' + WHY_MAX + ' · ' + (shownV(r.verdict) ?? NEED), how: '그날 값 ' + (r.price > 0 ? won(r.price) : NEED) + ' · 빨간 답 ' + (Number.isFinite(r.reds) ? r.reds : NEED) + ' · 한 달 뒤 ' + (r.kept ? (r.kept.a === 'yes' ? '정한 대로 함' : '못 함') : '아직')}))],
    next: {href: '#/', label: '처음으로 · 오늘 시장은?', k: '1 / 5'}, asOf, S, note: '기록은 이 휴대폰에만 있어요. 이름도 비밀번호도 받지 않아요.'}; // 길 다섯 화면의 끝(주문 1115-2328 — 옛 「친구에게」 쪽은 지움)
}
