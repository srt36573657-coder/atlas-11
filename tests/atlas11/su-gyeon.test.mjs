// 견줌 · 1등 법(주문 1208-0557 · 사장님 2026-12-08(서울) 05:57 「응 상대비교 할수 있도록 챕을 만들어 직관적우로 볼수 있게 해라 …」 · 06:00 「응」)
//   1등 법 = 파는 법 서른여섯 1등 r04 — 손절폭 9.85프로 − 0.25σ · 0.5배에서 팔기 시작 · 1.5배면 다 팖 · σ 6프로 넘으면 다음 장날 첫 때 · 40장날째 장 끝 · 산 날은 팔지 않음
import test from 'node:test';
import assert from 'node:assert/strict';
import {GY, sigOf, gyOne, gyVal, gyDays, gyOf} from '../../scripts/atlas11/next/su_gyeon.mjs';

const TD = Array.from({length: 45}, (_, j) => new Date(Date.UTC(2026, 10, 13) + j * 864e5).toISOString().slice(0, 10));

test('바탕 — 1등 법 값(서른여섯 r04 와 같은 수)', () => {
  assert.deepEqual([GY.rule, GY.name, GY.from, GY.slA, GY.slB, GY.lo, GY.hi, GY.sigCut, GY.hold, GY.sigN], ['r04-v1', '비탈 손절 끝까지 들기', '2026-11-13', 0.0985, 0.25, 0.5, 1.5, 0.06, 40, 60]);
});

test('σ — 산 날까지 마지막 61 값 · 하루 로그 오름 표준편차 · 11개 미만이면 0.02 · 아래 0.005', () => {
  const m = {}; TD.slice(0, 30).forEach((d, j) => { m[d] = 1000 * (j % 2 ? 1.02 : 1); });
  const r = Math.log(1.02); // 오르내림이 번갈아 ±r → 표준편차 r
  const s = sigOf(m, TD[29]); assert.ok(Math.abs(s - r) < 1e-3, String(s));
  assert.equal(sigOf({[TD[0]]: 1000, [TD[1]]: 1010}, TD[1]), 0.02);
  const flat = Object.fromEntries(TD.slice(0, 20).map(d => [d, 1000])); assert.equal(sigOf(flat, TD[19]), 0.005);
  assert.equal(sigOf(m, TD[5]), 0.02, '그날 뒤 값은 안 씀');
});

test('비탈 — 내릴수록 조금씩 팔고 판 것은 되사지 않음 · 남은 몫 · 값 = 판 조각 + 남은 몫', () => {
  const px = {[TD[0]]: 10000, [TD[1]]: 9400, [TD[2]]: 9700, [TD[3]]: 9000}, sig = 0.02; // sl = 9.35프로 · 9,532원 아래부터 · 8,597.5원이면 다
  const x = gyOne(px, {}, {}, TD.slice(0, 4), 0, 10000, sig);
  assert.equal(x[0], 'h'); assert.equal(x[6].length, 2);
  const keep = v => Math.min(1, Math.max(0, (0.14025 - (1 - v / 10000)) / (0.14025 - 0.04675)));
  assert.ok(Math.abs(x[6][0][0] - (1 - keep(9400))) < 1e-12 && x[6][0][1] === TD[1] && x[6][0][2] === 9400 && x[6][0][5] === 'c');
  assert.ok(Math.abs(x[5] - keep(9000)) < 1e-12, '9,700 으로 올라도 되사지 않음 · 9,000 에서 더 팖');
  assert.ok(Math.abs(x[2] - (x[6][0][0] * 9400 + x[6][1][0] * 9000 + x[5] * 9000)) < 1e-9);
  assert.equal(gyVal(x, TD[1], 9400), x[6][0][0] * 9400 + (1 - x[6][0][0]) * 9400);
});

test('흔들림 6프로 넘는 회사 — 다음 장날 첫 때(9시)에 다 팖 · 산 날은 팔지 않음', () => {
  const x = gyOne({[TD[0]]: 10000, [TD[1]]: 10500}, {[TD[1]]: 10300}, {}, TD.slice(0, 2), 0, 10000, 0.07);
  assert.deepEqual(x, ['s', TD[1], 10300, 1, '09:00', 0, [[1, TD[1], 10300, 1, '09:00', 's']], 10300]);
  const y = gyOne({[TD[0]]: 5000}, {}, {}, TD.slice(0, 1), 0, 10000, 0.02); // 산 날 마지막 값이 비탈 밑이어도 산 날은 안 팖
  assert.deepEqual(y, ['h', TD[0], 5000, 0, '15:30', 1, [], 5000]);
});

test('40장날째 장 끝에 남은 것 다 팖 · 오르면 정한 날 없이 들고 감', () => {
  const px = Object.fromEntries(TD.map((d, j) => [d, 10000 + j * 10]));
  const x = gyOne(px, {}, {}, TD, 0, 10000, 0.03);
  assert.deepEqual(x, ['e', TD[40], px[TD[40]], 40, '15:30', 0, [[1, TD[40], px[TD[40]], 40, '15:30', 'e']], px[TD[40]]]);
});

test('날마다 값 — 판 조각은 판 날부터 · 남은 몫은 그날까지 가장 늦은 마지막 값', () => {
  const px = {A: {[TD[0]]: 10000, [TD[1]]: 9400, [TD[2]]: 9500}}, buys = [[TD[0], 0, 'A', 10000]];
  const s = [gyOne(px.A, {}, {}, TD.slice(0, 3), 0, 10000, 0.02)], D = gyDays(buys, s, TD.slice(0, 3), px, 10);
  assert.deepEqual(D.days, TD.slice(0, 3)); assert.deepEqual(D.c, [100000, 100000, 100000]);
  const f = s[0][6][0][0]; assert.equal(D.v[2], Math.round((f * 9400 + (1 - f) * 9500) * 10)); assert.deepEqual(D.ns, [0, 0, 0]);
});

test('견줌 셈 — 꾀 산 셈만 · σ 함수 · 칸 지금 법은 같은 날 · 같은 산 돈일 때만 now', () => {
  const B = {px: {'000010': {[TD[0]]: 10000, [TD[1]]: 9000}}, op: {}};
  const buys = [[TD[0], 0, '000010', 10000, '14:59'], [TD[0], 1, '000010', 10000, '14:59']];
  const kan = {days: TD.slice(0, 2), c: [200000 / 2, 100000], v: [100000, 95000]};
  const G = gyOf({B, buys, tdays: TD.slice(0, 2), nOf: ki => (ki === 0 ? 3 : 0), sig: () => 0.02, kan});
  assert.equal(G.s[1], null); assert.equal(G.sig[1], null); assert.equal(G.sig[0], 0.02);
  assert.deepEqual(G.days, TD.slice(0, 2)); assert.deepEqual(G.c, [100000, 100000]); assert.deepEqual(G.now, [100000, 95000]);
  assert.equal(G.tot.n, 1); assert.equal(G.tot.nh, 1); assert.equal(G.tot.np, 1);
});

test('따로 짠 셈과 2천 번 맞댐(지어낸 값)', () => {
  let seed = 1208; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const ref = (px, o9, tk, td, i0, buy, sig) => { // 따로 짠 셈(검사 77 과 같은 꼴)
    const sl = Math.min(1, Math.max(0, 0.0985 - 0.25 * sig)), a = 0.5 * sl, z = 1.5 * sl, parts = [], c0 = px[td[i0]] > 0 ? px[td[i0]] : null;
    let left = 1, last = [td[i0], c0 ?? buy, 0, c0 ? '15:30' : null];
    const look = (d, k, hm, v) => { if (!(v > 0)) return false; last = [d, v, k, hm]; if (sig >= 0.06) { parts.push([left, d, v, k, hm, 's']); left = 0; return true; }
      const keep = Math.min(1, Math.max(0, (z - (1 - v / buy)) / (z - a))); if (left - keep > 1e-6) { const f = keep <= 1e-6 ? left : left - keep; parts.push([f, d, v, k, hm, 'c']); left -= f; if (keep <= 1e-6) { left = 0; return true; } } return false; };
    walk: for (let j = i0 + 1; j < td.length; j++) { const d = td[j], k = j - i0; if (look(d, k, '09:00', o9[d])) break; for (const [hm, v] of tk[d] ?? []) if (look(d, k, hm, v)) break walk; const c = px[d]; if (look(d, k, '15:30', c)) break; if (k >= 40 && c > 0) { parts.push([left, d, c, k, '15:30', 'e']); left = 0; break; } }
    const got = parts.reduce((g, p) => g + p[0] * p[2], 0); if (left <= 1e-9) left = 0;
    return [left > 0 ? 'h' : parts[parts.length - 1][5], last[0], got + left * last[1], last[2], last[3], left, parts, last[1]];
  };
  for (let n = 0; n < 2000; n++) {
    const nd = ri(2, 45), td = TD.slice(0, nd), px = {}, o9 = {}, tk = {}; let v = ri(1000, 50000); const vol = 0.02 + rnd() * 0.1;
    for (const d of td) { const st = () => (v = Math.max(50, Math.round(v * (1 + (rnd() - 0.52) * vol)))); if (rnd() < 0.8) o9[d] = st(); if (rnd() < 0.5) tk[d] = [['10:01', st()], ['13:01', st()]]; if (rnd() < 0.95) px[d] = st(); }
    const i0 = ri(0, nd - 1), buy = px[td[i0]] ?? 10000, sig = rnd() < 0.15 ? 0.065 : 0.005 + rnd() * 0.05;
    assert.deepEqual(gyOne(px, o9, tk, td, i0, buy, sig), ref(px, o9, tk, td, i0, buy, sig));
  }
});
