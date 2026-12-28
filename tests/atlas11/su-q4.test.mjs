// 기록 창 물음 넷(주문 1206-2154 · 사장님 2026-12-06(서울) 21:54 「응」 — 물음 「다음으로 이 판대로 기록 창을 만들까요?」의 답)
//   셈: su21_settle.mjs C7 · sellOne all(옛 셈 날도 그 줄) · sellsOf c7(88원 줄 = 진짜 장부 s 그대로) · 화면: su-sonja-kkoe.js vQ4 · 길: su.js #/l/q · 아래 탭 「기록」 = #/l/q
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {C7, SELL_CUT, sellOne} from '../../scripts/atlas11/next/su21_settle.mjs';

const src = f => fs.readFileSync(new URL('../../site/su/' + f, import.meta.url), 'utf8');

test('C7 — 줄 일곱(96.5 → 86.5 · 88원 줄 제자리)', () => {
  assert.equal(C7.rule, 'cut7-v1');
  assert.deepEqual([...C7.lines], [96.5, 94.5, 92.5, 90.5, 88.5, 88, 86.5]);
  assert.ok(C7.lines.includes(SELL_CUT), '88원 줄 = 진짜 장부');
});

test('sellOne all — 옛 셈 날도 그 줄로 · all 없으면 88원 줄 그대로', () => {
  const tdays = ['2026-11-13', '2026-11-14', '2026-11-17', '2026-11-18'], px = {'2026-11-13': 100, '2026-11-14': 96, '2026-11-17': 97, '2026-11-18': 99};
  assert.deepEqual(sellOne(px, tdays, 0, 100, 3, {op: {}, from: '2026-12-04', cut: 96.5, all: true}), ['c', '2026-11-14', 96, 1, '15:30'], '96 ≤ 96.5 → 그날 종가에 팖');
  assert.deepEqual(sellOne(px, tdays, 0, 100, 3, {op: {}, from: '2026-12-04', cut: 96.5}), ['d', '2026-11-18', 99, 3, '15:30'], 'all 없으면 옛 셈 날은 88원 줄(정한 날에 팖)');
  assert.deepEqual(sellOne(px, tdays, 0, 100, 3, {op: {}, from: '2026-12-04', cut: 88, all: true}), sellOne(px, tdays, 0, 100, 3, {op: {}, from: '2026-12-04'}), '88원 줄 all = 진짜 장부와 같음');
});

test('sellsOf c7 — 88원 줄은 진짜 장부 s 그대로 · 다른 줄은 all · 「내릴 것 같다」도 같음', () => {
  const t = fs.readFileSync(new URL('../../scripts/atlas11/next/su21_settle.mjs', import.meta.url), 'utf8');
  assert.ok(t.includes("const sL = L === SELL_CUT ? s : buys.map(") && t.includes('T0(code, hm, {cut: L, all: true})') && t.includes('if (XV && L !== SELL_CUT) viewPass(B, buys, sL, tdays, XV);')); // 새 파는 법(주문 1207-2144) — 줄마다 같은 셈 때(T0 · XV)
  assert.ok(t.includes('out.c7 = {rule: C7.rule, lines: [...C7.lines], base: SELL_CUT, from: tt.days[0] ?? null'));
});

test('화면 — 아래 탭 「기록」 = #/l/q · 카드 다섯 · 갈래 줄 없음 · 돈은 만 원 아래 버림', () => {
  const top = src('su-sonja-top.js'), su = src('su.js'), k = src('su-sonja-kkoe.js'), css = src('su-sonja.css'), en = src('su-en.js'), dict = src('su-en-dict.js');
  assert.ok(top.includes("['멈춤', '#/q/all'], ['기록', '#/l/q'], ['견줌', '#/l/g'], ['꾸준', '#/l/j'], ['웃음', '#/l/u'], ['빗대어', '#/l/v']]);")); // 탭 일곱(주문 1209-0841) · 견줌(주문 1208-1303)
  assert.ok(su.includes("if (hh === '#/l/q') { const M = await kkoeM(); return await paintSj(hh, root, () => M.vQ4(XS)); }"));
  assert.ok(k.includes("return frame({title: '기록', page: 'rec4', kids, tab: 4, when: D});"), '맨 위 갈래 줄 없음(rec 없음)');
  for (const w of ["money: '얼마 벌었나요?'", "buy: '무엇을 샀나요?'", "sell: '무엇을 팔았나요?'", "line: '파는 줄마다 어땠나요?'", "more: '다른 기록'"]) assert.ok(k.includes(w), w);
  assert.ok(k.includes("export const q4Won = v => (!fin(v) ? '?' : Math.abs(v) >= 1e4 ? won(Math.trunc(v / 1e4) * 1e4) : won(v));"));
  assert.ok(k.includes("export const q4LineName = L => q4Drop(L) + '프로 내리면';"));
  assert.ok(!/style=/.test(k.slice(k.indexOf('export const Q4_T'), k.indexOf('export async function vSettle36'))), '인라인 꾸밈 0');
  assert.ok(css.includes('#su .sj-q4rv[data-st="up"] { color: #D32F2F; }') && css.includes('#su .sj-q4rv[data-st="dn"] { color: #1565C0; }'));
  assert.ok(en.includes('% 내리면$/') && dict.includes("'얼마 벌었나요?': 'How much did it make?'"));
});
