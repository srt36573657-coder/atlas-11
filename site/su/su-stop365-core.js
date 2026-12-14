/* 멈춤 탭 — 365곳 회사를 업종별로 모두(주문 1202-1015 · 사장님 2026-12-02(서울) 10:15 「멈춤탭을 365개 종목을 다 나열하고 업종별로 해」)
   쪽 = #/q/all(아래 탭 「멈춤」 · 멈춤 갈래 「왜 사?」가 여기로) · 회사를 누르면 그 회사 「왜 사?」 열한 질문(#/q/<번호>) · 회사 없이 물어보기(#/q)는 그대로
   자료 = 새 판 /data/atlas11/view/board.json(날마다 받기가 만듦 · 고치지 않음 — groups: 업종마다 회사 번호(업종 안은 시가총액 큰 차례) · companies: 이름)
   업종 차례 = 업종 이름 가나다(오름 차례가 아님 — 서두르게 하지 않음) · 업종 안 = 판 차례 그대로(큰 회사부터 · 좋고 나쁨의 차례가 아님)
   판에 업종이 없는 회사는 「그 밖 분야」(7단 기록 길과 같은 말) · 한 회사는 한 번만 · 업종 이름의 영어 글자 「IT」는 「정보 기술」(회사 쪽과 같은 셈)
   앞날을 맞히지 않음 · 사고팔기를 권하지 않음 · 보안 규칙: 셈만(화면은 su-why.js vStop365)
   새 365곳(주문 1212-1409 · 사장님 2026-12-12(서울) 14:09 「그걸 예전거 지우고 이번 새로운 365개로 올려」 · 14:20 「응」 — 「멈춤 탭 목록을 새 365곳으로 바꾸고, 꾀 일곱으로 묶어요.」)
     자료 = 손자병법 판 /su/data/view/board.json(꾀 일곱 장부에서 오늘까지 봉한 가장 늦은 장날의 365곳 · lib/atlas11/su-universe.mjs) + 꾀 묶음 /su/data/view/p7.json
     꾀 묶음이 판과 맞으면 꾀 일곱으로(꾀 차례 = 꾸준 탭 「꾀 일곱 새 장부」 차례 · 꾀 안은 회사 크기 큰 차례 — 좋고 나쁨의 차례가 아님) · 아니면 옛것처럼 분야로 */
import {sectorText} from './su-coval-core.js';

export const STOP365_URL = '/su/data/view/board.json';
export const STOP365_P7 = '/su/data/view/p7.json';
/** 꾀 일곱 묶음 쪽 글(주문 1212-1409) — 분야 글 자리에 */
export const STOP7_T = Object.freeze({jump: '꾀로 바로 가기', jump0: '꾀 고르기', order: '꾀 안은 큰 회사부터예요. 좋고 나쁨의 차례가 아니에요.', unit: '꾀'});
export const stopMean7 = (n, day) => `${n === 7 ? '꾀 일곱으로' : '꾀 ' + n + '개로'} 나눴어요. ${+day.slice(5, 7)}월 ${+day.slice(8, 10)}일 오후 2시에 고른 곳이에요.`;
/** 꾀 묶음(p7.json)이 판과 맞나 — 꾀 일곱 · 꾀마다 번호 목록 · 판 회사가 모두 한 번씩 · 꾀 이름이 있음 */
export function p7Fits(board, p7, names) {
  const cos = new Set((Array.isArray(board?.companies) ? board.companies : []).map(c => c?.code).filter(c => CODE6.test(c ?? '')));
  if (!p7 || p7.schema !== 'su-u7-1' || !/^\d{4}-\d{2}-\d{2}$/.test(p7.day ?? '') || !Array.isArray(p7.kinds) || p7.kinds.length !== 7 || !p7.kinds.every(k => typeof names?.[k] === 'string') || !p7.k || typeof p7.k !== 'object') return false;
  const all = p7.kinds.flatMap(k => (Array.isArray(p7.k[k]) ? p7.k[k] : [null]));
  return all.length === cos.size && new Set(all).size === all.length && all.every(c => cos.has(c));
}
/** 꾀 일곱 묶음 — {asOf, day, total, groups: [{kind, label, rows: [{code, name}]}]} · 꾀 차례 = p7.kinds · 꾀 안 = p7 차례(회사 크기 큰 차례) */
export function stopGroups7(board, p7, names) {
  const cos = new Map((Array.isArray(board?.companies) ? board.companies : []).filter(c => c && CODE6.test(c.code ?? '')).map(c => [c.code, c]));
  const row = code => { const c = cos.get(code); return {code, name: typeof c?.name === 'string' && c.name.trim() ? c.name.trim() : code}; };
  const groups = p7.kinds.map(k => ({kind: k, label: names[k], rows: p7.k[k].map(row)})).filter(g => g.rows.length);
  return {asOf: typeof board?.asOf === 'string' ? board.asOf : null, day: p7.day, total: groups.reduce((s, g) => s + g.rows.length, 0), groups};
}
/* 멈춤 탭 다섯(주문 1213-0828 · 사장님 2026-12-13(서울) 08:28 「멈춤에 … 어떤 기준에 올렸는지 기록 하고 등록한 날짜를 기록하고 각 종목마다 꺾은선 그래프 한달 짜리 올리고
     그리고 필터를 5개 만들어 가격대 업종 그리고 상승 한것 하락한것 상승할듯한 거」 · 09:12 「응」 — 여쭌 그림 「바꿀 모습」 그대로)
   맨 위 「고른 기준 · 등록한 날」(p7.json how) · 회사마다 한 달 꺾은선(판 c 스물하나 · 처음과 끝 견줌 · 빨강 오름 · 파랑 내림) · 처음 365곳에 든 날(p7.json reg)
   골라 보기 다섯 = 가격대 · 업종(고르기 칸 둘) · 오른 곳 · 내린 곳 · 오를 듯한 곳(누름 단추 셋 · 하나만 · 다시 누르면 꺼짐)
   오른 곳 · 내린 곳 = 한 달 꺾은선의 처음과 끝 · 오를 듯한 곳 = p7.json eleven(꾀마다 지난 기록 흉내에서 오른 몫이 큰 11곳 — 앞날을 맞히지 않음) */
export const STOP5_T = Object.freeze({crit: '고른 기준 · 등록한 날', again: '장날 오후 2시에 다시 고르면, 그날로 바꿔 적어요.', flt: '골라 보기 다섯',
  band: '가격대', ind: '업종', all: '전체', up: '오른 곳', dn: '내린 곳', p7: '오를 듯한 곳', reset: '모두 보기', none: '맞는 회사가 없어요.',
  mvSay: '오른 곳과 내린 곳은 한 달 꺾은선의 처음과 끝을 견줘요.', p7Say: '오를 듯한 곳은 꾀마다 지난 기록 흉내에서 오른 몫이 큰 곳이에요. 앞날을 맞히지 않아요.',
  key: '꺾은선은 한 달 값이에요. 빨강은 오름, 파랑은 내림이에요.',
  // 견주는 때 둘(주문 1213-1807 · 사장님 2026-12-13(서울) 18:07 「응」 = 「다음으로 오른 곳과 내린 곳을 어제보다로도 고를 수 있게 할까요?」) — 한 달(처음) · 어제보다
  basis: '견주는 때', bm: '한 달', bd: '어제보다', dSay: '오른 곳과 내린 곳은 어제 값과 견줘요.'});
/** 가격대 넷(1만 원 이하는 365곳에 없음) — [아래, 위) */
export const BANDS = Object.freeze([{k: 'b1', label: '3만 원 아래', lo: 0, hi: 30000}, {k: 'b2', label: '3만~10만 원', lo: 30000, hi: 100000}, {k: 'b3', label: '10만~30만 원', lo: 100000, hi: 300000}, {k: 'b4', label: '30만 원 넘게', lo: 300000, hi: Infinity}]);
export const bandOf = v => (Number.isFinite(v) && v > 0 ? BANDS.find(b => v >= b.lo && v < b.hi)?.k ?? null : null);
const DAY10 = /^\d{4}-\d{2}-\d{2}$/, md = d => `${+d.slice(5, 7)}월 ${+d.slice(8, 10)}일`, nk = v => v.toLocaleString('ko-KR');
/** 「오후 2시」 · 「오후 2시 5분」 */
export const hmKo = hm => { if (!/^\d{2}:\d{2}$/.test(hm ?? '')) return null; const H = +hm.slice(0, 2), M = +hm.slice(3, 5); return `${H < 12 ? '오전' : '오후'} ${H % 12 || 12}시${M ? ' ' + M + '분' : ''}`; };
/** 고른 기준 두 줄 — how 가 모자라면 null */
export const critDate = how => (DAY10.test(how?.day ?? '') && hmKo(how?.hm) ? `${md(how.day)} ${hmKo(how.hm)} 값으로 골라 등록했어요.` : null);
export const critFunnel = how => ([how?.all, how?.in, how?.n].every(v => Number.isInteger(v) && v > 0) ? `${nk(how.all)}곳 → 1만 원 넘는 곳 ${nk(how.in)}곳 → ${how.rule === 'pick7-v2' ? '오를 가능성이 큰' : '꾀 일곱에 가까운'} ${nk(how.n)}곳` : null); // 둘째 판(주문 1214-1655) = 회사마다 500만 번 흉내 · 서른여섯 가지
export const regText = d => (DAY10.test(d ?? '') ? `${md(d)} 등록` : null);
/** 한 달 꺾은선 — 판 c(스물하나 · 모두 값) → {c, d, mv: up|dn|eq} · 모자라면 null */
export const monthOf = c => (Array.isArray(c) && c.length >= 2 && c.every(v => Number.isFinite(v) && v > 0) ? (d => ({c, d, mv: d > 0 ? 'up' : d < 0 ? 'dn' : 'eq'}))(c[c.length - 1] - c[0]) : null);
export const monthText = d => (Number.isFinite(d) ? (d ? `한 달 ${d > 0 ? '+' : '−'}${nk(Math.abs(d))}원` : '한 달 그대로') : null);
/** 어제보다 — 판 c 끝 둘(그날 · 바로 앞 장날) → {d, mv} · 모자라면 null(주문 1213-1807) */
export const dayOf = c => (Array.isArray(c) && c.length >= 2 && c.slice(-2).every(v => Number.isFinite(v) && v > 0) ? (d => ({d, mv: d > 0 ? 'up' : d < 0 ? 'dn' : 'eq'}))(c[c.length - 1] - c[c.length - 2]) : null);
export const dayText = d => (Number.isFinite(d) ? (d ? `어제보다 ${d > 0 ? '+' : '−'}${nk(Math.abs(d))}원` : '어제와 같아요') : null);
/** 꺾은선 점(가로 W · 세로 H · 틈 p) — 'x,y x,y …' · 마지막 점 [x, y] */
export function sparkPts(c, W = 120, H = 40, p = 4) {
  const lo = Math.min(...c), hi = Math.max(...c), r = hi - lo || 1, n = c.length - 1;
  const pts = c.map((v, i) => [+(p + (i / n) * (W - 2 * p)).toFixed(1), +(H - p - ((v - lo) / r) * (H - 2 * p)).toFixed(1)]);
  return {pts: pts.map(q => q.join(',')).join(' '), end: pts[pts.length - 1]};
}
/** 줄 자료 — 판 회사 · p7(reg · eleven) → Map(번호 → {close, band, month, ind, reg, p7}) · ind = 회사 쪽과 같은 분야 이름 */
export function stopRows7(board, p7) {
  const el = new Set(Array.isArray(p7?.eleven) ? p7.eleven : []), reg = p7?.reg && typeof p7.reg === 'object' ? p7.reg : {}, out = new Map();
  for (const c of Array.isArray(board?.companies) ? board.companies : []) {
    if (!CODE6.test(c?.code ?? '')) continue;
    const close = Number.isFinite(c.close) && c.close > 0 ? c.close : null;
    out.set(c.code, {close, band: bandOf(close), month: monthOf(c.c), day: dayOf(c.c), ind: sectorText(c.sector ?? c.group?.label ?? null), reg: DAY10.test(reg[c.code] ?? '') ? reg[c.code] : null, p7: el.has(c.code)});
  }
  return out;
}
/** 골라 보기 — f = {band, ind, mv: '' | 'up' | 'dn' | 'p7', by: 'm'(한 달 · 처음) | 'd'(어제보다)} */
export const stopPass = (r, f) => !!r && (!f?.band || r.band === f.band) && (!f?.ind || r.ind === f.ind) && (!f?.mv || (f.mv === 'p7' ? r.p7 : (f.by === 'd' ? r.day : r.month)?.mv === f.mv));
/** 업종 고르기 칸 — 365곳에 있는 분야 이름 가나다 */
export const indList = rows => [...new Set([...rows.values()].map(r => r.ind).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'ko'));
export const shownText = n => `${n}곳이 보여요.`;
export const STOP365_HASH = '#/q/all';
export const STOP_T = Object.freeze({
  title: '멈춤 · 회사 고르기', kick: '사기 전에 · 멈춤', h1: '어느 회사를 사려고 하나요?',
  say: '회사를 누르면 「왜 사?」 열한 질문이 나와요. 사기 전에 한 번 멈춰요.',
  bigLabel: '고를 수 있는 회사', jump: '분야로 바로 가기', jump0: '분야 고르기',
  lastK: '마지막에 본 회사', lastGo: '이 회사로 「왜 사?」 해 보기', free: '회사 없이 물어보기', freeGo: '회사를 정하지 않고 열한 질문에 답해요.',
  order: '분야 안은 큰 회사부터예요. 좋고 나쁨의 차례가 아니에요.', none: '오늘 회사 목록을 받지 못했어요. 잠시 뒤 다시 열어 주세요.', other: '그 밖 분야'});
/** 큰 값 「그래서」 줄 — 분야 수(화면 말은 「분야」 — 「업종」은 쉬운 말 사전의 어려운 말 · 회사 쪽 「○○ 분야」와 같은 말) */
export const stopMean = n => `분야 ${n}개로 나눴어요. 분야는 가나다 차례예요.`;

const CODE6 = /^[0-9A-Z]{6}$/;
/** 판(board.json) → {asOf, total, groups: [{industry, label, rows: [{code, name}]}]} — 업종 이름 가나다 · 업종 안은 판 차례 · 한 회사 한 번 · 이름이 없으면 번호 */
export function stopGroups(board) {
  const cos = new Map((Array.isArray(board?.companies) ? board.companies : []).filter(c => c && CODE6.test(c.code ?? '')).map(c => [c.code, c]));
  const seen = new Set(), row = code => { seen.add(code); const c = cos.get(code); return {code, name: typeof c?.name === 'string' && c.name.trim() ? c.name.trim() : code}; };
  const groups = [];
  for (const g of Array.isArray(board?.groups) ? board.groups : []) {
    const rows = (Array.isArray(g?.codes) ? g.codes : []).filter(c => cos.has(c) && !seen.has(c)).map(row);
    if (rows.length) groups.push({industry: g.industry ?? g.label ?? null, label: sectorText(g.label ?? g.industry) ?? STOP_T.other, rows});
  }
  const rest = [...cos.keys()].filter(c => !seen.has(c)).map(row);
  if (rest.length) groups.push({industry: null, label: STOP_T.other, rows: rest});
  // 같은 이름 업종(이름만 같고 판 칸이 다름)은 한 칸으로 · 가나다(그 밖 업종은 맨 끝)
  const byLabel = new Map();
  for (const g of groups) { const x = byLabel.get(g.label); if (x) x.rows.push(...g.rows); else byLabel.set(g.label, {...g, rows: [...g.rows]}); }
  const out = [...byLabel.values()].sort((a, b) => (a.label === STOP_T.other) - (b.label === STOP_T.other) || a.label.localeCompare(b.label, 'ko'));
  return {asOf: typeof board?.asOf === 'string' ? board.asOf : null, total: out.reduce((s, g) => s + g.rows.length, 0), groups: out};
}
