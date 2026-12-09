// 사장님 모두 팔기(주문 1209-1355 · 사장님 2026-12-09(서울) 13:55 「지금 매수한 종목을 모두 매도 하라」 · 14:01 「응」 — docs/design/sellall-2026-12-09/order-1355.txt)
//   말씀하신 때에 진짜 장부가 들고 있던 꾀 장부 산 셈을 그 뒤 첫 값(그날 한 시간 값 → 장 끝 → 다음 장날 9시 → …)에 모두 팖('o') · 그 첫 값까지 제 법으로 판 것은 그대로
import test from 'node:test';
import assert from 'node:assert/strict';
import {OWN, ownSell, sellsOf, KINDS, SELL2} from '../../scripts/atlas11/next/su21_settle.mjs';

const T = ['2026-12-04', '2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10'];
const E = [{id: 't', day: '2026-12-09', hm: '13:55'}];
const tkOf = M => code => M[code] ?? {};

test('바탕 — 말씀 하나(1209-1355 · 12월 9일 13:55) · 규칙 이름', () => {
  assert.deepEqual(JSON.parse(JSON.stringify(OWN)), {rule: 'own-v1', ev: [{id: '1209-1355', day: '2026-12-09', hm: '13:55'}]});
});

test('들고 있는 것 · 뒤에 팔 셈이던 것 = 그 뒤 첫 한 시간 값에 팖 · 앞에 판 것 · 뒤에 산 것은 그대로', () => {
  const buys = [['2026-12-07', 8, 'A', 1000, '15:30'], ['2026-12-08', 9, 'A', 1100, '14:59'], ['2026-12-07', 8, 'B', 500, '15:30'], ['2026-12-08', 8, 'C', 300, '15:30'], ['2026-12-09', 8, 'A', 1050, '14:59']];
  const s = [['h', '2026-12-09', 1040, 2], ['d', '2026-12-10', 1070, 2, '09:00'], ['t', '2026-12-09', 480, 2, '11:01'], ['c', '2026-12-09', 260, 1, '14:01'], ['h', '2026-12-09', 1050, 0]];
  const tk = {A: {'2026-12-09': [['13:01', 1030], ['14:01', 1045], ['15:01', 1060]]}, B: {'2026-12-09': [['14:01', 470]]}, C: {'2026-12-09': [['14:01', 260]]}};
  const out = ownSell(buys, s, T, {op: {}, px: {}}, tkOf(tk), E);
  assert.deepEqual(out, [0, 1]);
  assert.deepEqual(s[0], ['o', '2026-12-09', 1045, 2, '14:01'], '들고 있던 것 — 13:55 뒤 첫 값 14:01');
  assert.deepEqual(s[1], ['o', '2026-12-09', 1045, 1, '14:01'], '정한 날(다음 날 9시)에 팔 셈이던 것도 14:01 에');
  assert.deepEqual(s[2], ['t', '2026-12-09', 480, 2, '11:01'], '말씀 앞에 판 것은 그대로');
  assert.deepEqual(s[3], ['c', '2026-12-09', 260, 1, '14:01'], '첫 값과 같은 때 제 법으로 판 것은 그대로');
  assert.deepEqual(s[4], ['h', '2026-12-09', 1050, 0], '말씀 뒤(14:59)에 산 것은 안 팖');
});

test('그때 뒤 값이 없는 회사 — 장 끝 · 다음 장날 9시 · 아직 없으면 그대로(다음 셈에)', () => {
  const buys = [['2026-12-07', 8, 'A', 1000, '15:30'], ['2026-12-07', 8, 'B', 500, '15:30'], ['2026-12-07', 8, 'C', 300, '15:30']];
  const s = [['h', '2026-12-08', 990, 1], ['h', '2026-12-08', 510, 1], ['h', '2026-12-08', 310, 1]];
  const B = {px: {A: {'2026-12-09': 1001}}, op: {B: {'2026-12-10': 520}}};
  const out = ownSell(buys, s, T, B, tkOf({}), E);
  assert.deepEqual(out, [0, 1]);
  assert.deepEqual(s[0], ['o', '2026-12-09', 1001, 2, '15:30'], '한 시간 값이 없으면 그날 장 끝 값');
  assert.deepEqual(s[1], ['o', '2026-12-10', 520, 3, '09:00'], '그날 값이 없으면(멈춘 날) 다음 장날 9시 시초가');
  assert.deepEqual(s[2], ['h', '2026-12-08', 310, 1], '아직 그 뒤 값이 없으면 그대로');
});

test('sellsOf — 진짜 장부 s 에만 · 파는 줄 여섯 · 일곱 다른 줄은 그대로 · 화면 자료 own', () => {
  // 1000 에 산 g01(정한 날 4일) — 12월 9일 14:01 에 1020 · 들고 있음 → 말씀 뒤 첫 값 1020 에 'o'
  const g = KINDS.indexOf('g01'), B = {px: {A: {'2026-12-04': 1000, '2026-12-07': 1010, '2026-12-08': 1015}}, op: {A: {'2026-12-09': 1012}}};
  const buys = [['2026-12-04', g, 'A', 1000, '15:30']];
  const ticks = {'2026-12-09': [['10:01', {A: 1013}], ['14:01', {A: 1020}]]};
  const S = sellsOf(B, buys, '2026-12-09', '2026-11-12', {view: {}, hours: {}, upC: {}, ticks, own: OWN.ev}); // 올리기 셈(main)은 OWN.ev 를 넣음
  const S0 = sellsOf(B, buys, '2026-12-09', '2026-11-12', {view: {}, hours: {}, upC: {}, ticks}); assert.equal(S0.s[0][0], 'h', '말씀을 안 넣으면(다른 시험) 그대로'); assert.deepEqual(S0.own, {rule: 'own-v1', ev: [], n: 0});
  assert.equal(SELL2.from <= '2026-12-09', true);
  assert.deepEqual(S.s[0], ['o', '2026-12-09', 1020, 3, '14:01']);
  assert.deepEqual(S.own, {rule: 'own-v1', ev: [{id: '1209-1355', day: '2026-12-09', hm: '13:55'}], n: 1});
  assert.ok(S.s6.every(sL => sL[0][0] === 'h'), '파는 줄 여섯은 그대로(견주는 장부)');
  const r88 = S.c7.rows.find(r => r.line === 88); assert.equal(r88.ns, 1, '88원 줄 = 진짜 장부 — 판 것 하나'); assert.equal(r88.nh, 0);
});

test('따로 짠 셈과 500번 맞댐(지어낸 값)', () => {
  let seed = 1209135; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const HM = ['10:01', '11:01', '12:01', '13:01', '14:01', '15:01'];
  // 따로 짠 셈 — 때마다 [날 때] 모두 펼쳐 차례로 보고 그때 뒤 첫 값을 찾음
  const ref = (buys, s0, B, tk, ev) => buys.map((b, i) => {
    const x = s0[i], T0 = ev.day + ' ' + ev.hm; if (!x || !(b[0] + ' ' + b[4] < T0)) return x;
    const all = []; for (const d of T) { all.push([d, '09:00', B.op?.[b[2]]?.[d]]); for (const [hm, v] of tk[b[2]]?.[d] ?? []) all.push([d, hm, v]); all.push([d, '15:30', B.px?.[b[2]]?.[d]]); }
    const f = all.filter(([d, hm, v]) => v > 0 && d + ' ' + hm > T0).sort((p, q) => (p[0] + p[1] < q[0] + q[1] ? -1 : 1))[0];
    if (!f) return x; if (x[0] !== 'h' && x[1] + ' ' + x[4] <= f[0] + ' ' + f[1]) return x;
    return ['o', f[0], f[2], T.indexOf(f[0]) - T.indexOf(b[0]), f[1]];
  });
  let nO = 0, nKeep = 0;
  for (let t = 0; t < 500; t++) {
    const codes = ['A', 'B', 'C', 'D'], B = {px: {}, op: {}}, tk = {};
    for (const c of codes) { B.px[c] = {}; B.op[c] = {}; tk[c] = {}; for (const d of T) { if (rnd() < 0.7) B.px[c][d] = ri(100, 200); if (rnd() < 0.7) B.op[c][d] = ri(100, 200); const L = HM.filter(() => rnd() < 0.5).map(hm => [hm, ri(100, 200)]); if (L.length) tk[c][d] = L; } }
    const ev = {id: 'x', day: T[ri(1, 3)], hm: ['09:30', '11:30', '13:55', '15:10'][ri(0, 3)]};
    const buys = Array.from({length: ri(1, 8)}, () => [T[ri(0, 4)], 8, codes[ri(0, 3)], ri(100, 200), rnd() < 0.5 ? '14:59' : '15:30']);
    const s0 = buys.map(b => { const i0 = T.indexOf(b[0]); if (rnd() < 0.4) return ['h', T[ri(i0, 4)], ri(100, 200), ri(0, 3)]; const d = T[ri(i0, 4)]; return [['c', 'd', 't'][ri(0, 2)], d, ri(100, 200), T.indexOf(d) - i0, ['09:00', '11:01', '14:01', '15:30'][ri(0, 3)]]; });
    const want = ref(buys, s0, B, tk, ev), s = s0.map(x => [...x]);
    ownSell(buys, s, T, B, tkOf(tk), [ev]);
    assert.deepEqual(s, want, String(t));
    nO += s.filter(x => x[0] === 'o').length; nKeep += s.filter((x, i) => x[0] !== 'o' && JSON.stringify(x) === JSON.stringify(s0[i])).length;
  }
  assert.ok(nO > 300 && nKeep > 300, nO + ' / ' + nKeep);
});
