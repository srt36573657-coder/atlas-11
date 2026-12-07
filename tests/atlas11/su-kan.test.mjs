// 칸(주문 1208-0056 · 1208-0100) — 새 파는 법을 첫날부터 썼다면 · 모두 팔기 · 1만 번 맞댐(씨앗 고정 · 따로 짠 셈)
import test from 'node:test';
import assert from 'node:assert/strict';
import {kanOne, kanDays, kanOf, KAN} from '../../scripts/atlas11/next/su_kan.mjs';
import {allSell, SELL2} from '../../scripts/atlas11/next/su21_settle.mjs';

const TD = ['2026-11-27', '2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-07'];

test('칸 — 정한 날 9시(9시 값이 있으면) · 없는 옛날은 그날 마지막 값 · 12월 4일부터는 다음 장날', () => {
  const px = Object.fromEntries(TD.map(d => [d, 10000]));
  assert.deepEqual(kanOne(px, {'2026-12-01': 10100}, {}, TD, 0, 10000, 2, false), ['d', '2026-12-01', 10100, 2, '09:00']);
  assert.deepEqual(kanOne(px, {}, {}, TD, 0, 10000, 2, false), ['d', '2026-12-01', 10000, 2, '15:30']); // 9시 값이 없는 옛날 — 그날 마지막 값
  assert.deepEqual(kanOne(px, {'2026-12-07': 10200}, {}, TD, 4, 10000, 1, false), ['d', '2026-12-07', 10200, 2, '09:00']); // 12월 4일 9시 값 없음 → 다음 장날 9시
});
test('칸 — ① 12프로 · ② 오른 뒤 5프로(같아도) · 오르기 전 5프로는 안 팖', () => {
  const px = {'2026-11-27': 10000, '2026-11-30': 9500, '2026-12-01': 8800};
  assert.deepEqual(kanOne(px, {}, {}, TD, 0, 10000, 9, false), ['c', '2026-12-01', 8800, 2, '15:30']);
  const tk = {'2026-11-30': [['10:01', 12000], ['11:01', 11400]]};
  assert.deepEqual(kanOne({'2026-11-27': 10000}, {}, tk, TD, 0, 10000, 9, false), ['t', '2026-11-30', 11400, 1, '11:01']);
  assert.deepEqual(kanOne({'2026-11-27': 10000, '2026-11-30': 9600}, {}, {}, TD, 0, 10000, 9, false)[0], 'h');
});
test('칸 — 3시 바로 전에 산 날은 산 뒤 값만 · 들고 있음 꼴', () => {
  const tk = {'2026-11-27': [['14:01', 8000], ['15:01', 8700]]};
  assert.deepEqual(kanOne({'2026-11-27': 9000}, {}, tk, TD, 0, 10000, 9, true), ['c', '2026-11-27', 8700, 0, '15:01']);
  assert.deepEqual(kanOne({'2026-11-27': 10000, '2026-11-30': 10100}, {}, {}, TD, 0, 10000, 9, false), ['h', '2026-12-07', 10100, 1].slice(0, 0).length === 0 ? ['h', '2026-11-30', 10100, 1] : null);
});
test('모두 팔기 — ② 로 판 때 같은 회사를 들고 있는 다른 산 셈도 그때 그 값 · 그 뒤에 산 것 · 그 앞에 판 것은 그대로', () => {
  const at = new Map(TD.map((d, i) => [d, i])), buys = [['2026-11-27', 0, '000001', 100, '15:30'], ['2026-11-30', 0, '000001', 120, '15:30'], ['2026-12-03', 0, '000001', 90, '15:30'], ['2026-11-27', 0, '000002', 50, '15:30'], ['2026-11-27', 0, '000001', 100, '15:30']];
  const s = [['t', '2026-12-02', 114, 3, '11:01'], ['h', '2026-12-07', 118, 5], ['h', '2026-12-07', 95, 2], ['h', '2026-12-07', 55, 5], ['d', '2026-12-01', 105, 2, '09:00']];
  const af = allSell(buys, s, at, '2026-11-13');
  assert.deepEqual(af, [1]);
  assert.deepEqual(s[1], ['t', '2026-12-02', 114, 2, '11:01']);
  assert.deepEqual(s[2], ['h', '2026-12-07', 95, 2]); // 그 뒤에 산 것
  assert.deepEqual(s[4], ['d', '2026-12-01', 105, 2, '09:00']); // 그 앞에 판 것
  assert.equal(SELL2.all, true); assert.equal(SELL2.rule, 'sell-v3');
});
test('칸 — 날마다 셈과 합친 값(kanOf) · 지금 장부와 나란히', () => {
  const B = {px: {'000001': {'2026-11-27': 100, '2026-11-30': 110, '2026-12-01': 104}}, op: {}};
  const buys = [['2026-11-27', 8, '000001', 100, '15:30'], ['2026-11-27', 0, '000009', 1, '15:30']], real = [['h', '2026-12-01', 104, 2], null];
  const td = ['2026-11-27', '2026-11-30', '2026-12-01'];
  const K = kanOf({B, buys, real, tdays: td, nOf: ki => (ki === 8 ? 5 : 0), ticks: {'2026-12-01': [['10:01', {'000001': 103}]]}, all: (s, f) => allSell(buys, s, new Map(td.map((d, i) => [d, i])), f)});
  assert.deepEqual(K.s, [['t', '2026-12-01', 103, 2, '10:01'], null]);
  assert.deepEqual([K.days, K.c, K.v, K.rv, K.ns], [td, [1000, 1000, 1000], [1000, 1100, 1030], [1000, 1100, 1040], [0, 0, 1]]);
  assert.deepEqual(K.tot, {c: 1000, v: 1030, rv: 1040, n: 1, nd: 0, nc: 0, nt: 1, na: 0, nv: 0, nh: 0, r: {nd: 0, nc: 0, nt: 0, nv: 0, nh: 1}});
  assert.deepEqual(K.by, [['2026-11-27', 1, 1000, 1030, 1040]]);
  assert.deepEqual(kanDays(buys, K.s, td, B.px), {days: td, c: [1000, 1000, 1000], v: [1000, 1100, 1030], ns: [0, 0, 1]});
});
test('칸 — 1만 번 맞댐(따로 짠 셈 · 씨앗 고정)', () => {
  let seed = 7; const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }, ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const ref = (px, o9, tk, td, i0, buy, n, at0) => { // 때 줄을 먼저 다 만들고 차례로 봄
    const ev = []; if (at0) { for (const [hm, v] of tk[td[i0]] ?? []) if (hm > '14:59') ev.push([i0, hm, v, 'x']); ev.push([i0, '15:30', px[td[i0]], 'x']); }
    for (let j = i0 + 1; j < td.length; j++) { ev.push([j, '09:00', o9[td[j]], 'o']); for (const [hm, v] of tk[td[j]] ?? []) ev.push([j, hm, v, 'x']); ev.push([j, '15:30', px[td[j]], 'z']); }
    let pk = buy, last = [td[i0], buy, 0]; const isDue = j => j - i0 >= n;
    for (const [j, hm, v, w] of ev) {
      const d = td[j], k = j - i0;
      if (isDue(j)) { if (w === 'o') { if (v > 0) return ['d', d, v, k, '09:00']; continue; } if (d < KAN.opFrom && !(o9[d] > 0) && w === 'z') { if (v > 0) return ['d', d, v, k, '15:30']; continue; } }
      if (!(v > 0)) continue; last = [d, v, k];
      if (v * 100 <= buy * 88) return ['c', d, v, k, hm]; if (pk > buy && v * 100 <= pk * 95) return ['t', d, v, k, hm]; if (v > pk) pk = v;
    }
    return isDue(td.length - 1) && td.length - 1 > i0 ? ['h', ...last, null, 'd'] : ['h', ...last];
  };
  let bad = 0;
  for (let z = 0; z < 10000; z++) {
    const nd = ri(3, 14), td = Array.from({length: nd}, (_, j) => new Date(Date.UTC(2026, 10, 24) + j * 864e5).toISOString().slice(0, 10)), px = {}, o9 = {}, tk = {}; let v = ri(500, 50000);
    const st = () => (v = Math.max(10, Math.round(v * (1 + (rnd() - 0.5) * 0.14))));
    for (const d of td) { if (rnd() < 0.7) o9[d] = st(); const L = ['10:01', '11:01', '13:01', '14:01', '15:01'].filter(() => rnd() < 0.4).map(hm => [hm, st()]); if (L.length) tk[d] = L; if (rnd() < 0.9) px[d] = st(); }
    const i0 = ri(0, nd - 2), buy = px[td[i0]] ?? ri(500, 50000), n = ri(1, 8), at0 = rnd() < 0.5;
    const a = kanOne(px, o9, tk, td, i0, buy, n, at0), b = ref(px, o9, tk, td, i0, buy, n, at0);
    if (JSON.stringify(a) !== JSON.stringify(b)) { bad++; if (bad < 3) console.log(JSON.stringify({z, a, b, i0, n, at0, td, px, o9, tk}).slice(0, 600)); }
  }
  assert.equal(bad, 0);
});
