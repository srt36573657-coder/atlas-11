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
