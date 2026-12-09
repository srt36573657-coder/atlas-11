// 꾸준(주문 1209-0841 · 사장님 2026-12-09(서울) 08:41 「… 7번째 택을 만들어서 직관적이면서도 상세한 도식화로 …」 · 08:44 「응」)
//   꾀 서른여섯이 고른 회사를 고른 날 장 끝 값에 샀다고 보고 팔지 않고 들고 있었다면 그린 꺾은선 · 꾸준함 = 날마다 오른 크기 평균 ÷ 출렁임
import test from 'node:test';
import assert from 'node:assert/strict';
import {ST, ST_IDS, stDays, stPicks, stLine, stStat, stSrc, steadyOf, steadyAll} from '../../scripts/atlas11/next/su_steady.mjs';

const TD = Array.from({length: 30}, (_, j) => new Date(Date.UTC(2026, 10, 13) + j * 864e5).toISOString().slice(0, 10));

test('바탕 — 규칙 이름 · 11월 13일부터 · 100에서 시작 · 꾀 서른여섯', () => {
  assert.deepEqual([ST.rule, ST.schema, ST.from, ST.base, ST_IDS.length, ST_IDS[0], ST_IDS[35]], ['steady-v1', 'su21-steady-1', '2026-11-13', 100, 36, 'g01', 'g36']);
});

test('장날 — 값이 있는 날만 · 11월 13일 앞은 빼고 · 끝 날까지', () => {
  const px = {A: {'2026-11-12': 10, [TD[0]]: 11, [TD[1]]: 0, [TD[2]]: 12}, B: {[TD[1]]: 5}};
  assert.deepEqual(stDays(px), [TD[0], TD[1], TD[2]]);
  assert.deepEqual(stDays(px, ST.from, TD[1]), [TD[0], TD[1]]);
});

test('고른 몫 — 산 값 = 고른 날 장 끝 값 · 값이 없으면 빼고 셈 · 같은 회사를 또 고르면 따로', () => {
  const px = {A: {[TD[0]]: 100, [TD[1]]: 110}, B: {[TD[1]]: 50}};
  const s36 = {[TD[0]]: {g01: ['A', 'B']}, [TD[1]]: {g01: ['A']}};
  const {L, nx} = stPicks(s36, px, 'g01', [TD[0], TD[1]]);
  assert.deepEqual(L, [[TD[0], 'A', 100], [TD[1], 'A', 110]]); assert.equal(nx, 1);
});

test('꺾은선 — 고른 날은 안 움직이고 다음 장날부터 · 같은 돈 · 값 없는 날은 앞 값', () => {
  const px = {A: {[TD[0]]: 100, [TD[1]]: 110, [TD[3]]: 121}, B: {[TD[0]]: 50, [TD[1]]: 45, [TD[2]]: 45, [TD[3]]: 54}};
  const L = [[TD[0], 'A', 100], [TD[0], 'B', 50]], D = TD.slice(0, 4);
  const {I, R} = stLine(L, px, D);
  // 둘째 날: A +10프로 · B −10프로 → 0 · 셋째 날: A 값 없음(110 그대로) · B 그대로 → 0 · 넷째 날: A 110→121 · B 45→54
  const r3 = ((121 - 110) / 100 + (54 - 45) / 50) / (110 / 100 + 45 / 50);
  assert.equal(I[0], 100); assert.ok(Math.abs(R[0]) < 1e-12 && Math.abs(R[1]) < 1e-12); assert.ok(Math.abs(R[2] - r3) < 1e-12);
  assert.ok(Math.abs(I[3] - 100 * (1 + r3)) < 1e-9); assert.equal(I.length, 4); assert.equal(R.length, 3);
});

test('꾸준함 · 가장 크게 떨어진 폭 · 오른 날', () => {
  const I = [100, 110, 99, 120], R = [0.1, -0.1, 120 / 99 - 1], s = stStat(I, R);
  const m = (R[0] + R[1] + R[2]) / 3, sd = Math.sqrt(R.reduce((a, r) => a + (r - m) ** 2, 0) / 3);
  assert.ok(Math.abs(s.sh - m / sd) < 1e-12); assert.ok(Math.abs(s.mdd - 11 / 110) < 1e-12); assert.equal(s.up, 2); assert.equal(s.nd, 3); assert.equal(s.end, 120);
  assert.equal(stStat([100, 100], [0]).sh, 0, '출렁임 0 이면 0');
});

test('차례 — 꾸준함 큰 차례 · 같으면 끝 값 · 그다음 꾀 번호 · 오름 내림 수는 끝 값으로', () => {
  const px = {A: {[TD[0]]: 100, [TD[1]]: 101, [TD[2]]: 102}, B: {[TD[0]]: 100, [TD[1]]: 104, [TD[2]]: 101}, C: {[TD[0]]: 100, [TD[1]]: 99, [TD[2]]: 98}};
  const B = {px, s36: {[TD[0]]: {g01: ['C'], g02: ['B'], g03: ['A']}}};
  const G = steadyOf({B, names: {g01: '가', g02: '나', g03: '다'}, ids: ['g01', 'g02', 'g03']});
  assert.deepEqual(G.rows.map(r => r.id), ['g03', 'g02', 'g01']); assert.deepEqual(G.rows.map(r => r.rank), [1, 2, 3]);
  assert.equal(G.up, 2); assert.equal(G.down, 1); assert.equal(G.from, TD[0]); assert.equal(G.to, TD[2]); assert.equal(G.rows[0].name, '다');
  assert.equal(steadyOf({B: {px: {A: {[TD[0]]: 1}}, s36: {}}}), null, '장날 둘이 안 되면 없음');
});

test('따로 짠 셈과 1000번 맞댐(지어낸 값)', () => {
  let seed = 1209841; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  // 따로 짠 셈 — 날마다 「그날까지 가장 늦은 값」을 찾아 씀(앞 값 이어 쓰기와 같은 뜻 · 다른 짜임)
  const ref = (B, ids) => {
    const days = [...new Set(Object.values(B.px).flatMap(m => Object.entries(m).filter(([d, v]) => d >= ST.from && v > 0).map(([d]) => d)))].sort();
    const at = (code, d, bd, bp) => { let best = null, bdd = ''; for (const [x, v] of Object.entries(B.px[code] ?? {})) if (x >= bd && x <= d && v > 0 && x > bdd) { bdd = x; best = v; } return best ?? bp; };
    return ids.map(id => {
      const L = []; for (const d of Object.keys(B.s36).sort()) if (d >= days[0] && d <= days.at(-1)) for (const c of B.s36[d][id] ?? []) { const p = B.px[c]?.[d]; if (p > 0) L.push([d, c, p]); }
      const I = [100], R = [];
      for (let k = 1; k < days.length; k++) {
        let num = 0, den = 0;
        for (const [bd, c, bp] of L) { if (bd >= days[k]) continue; const a = at(c, days[k - 1], bd, bp), b = at(c, days[k], bd, bp); num += (b - a) / bp; den += a / bp; }
        const r = den > 0 ? num / den : 0; R.push(r); I.push(I.at(-1) * (1 + r));
      }
      const m = R.reduce((a, b) => a + b, 0) / R.length, sd = Math.sqrt(R.reduce((a, b) => a + (b - m) ** 2, 0) / R.length);
      let pk = 100, mdd = 0; for (const v of I) { pk = Math.max(pk, v); mdd = Math.max(mdd, (pk - v) / pk); }
      return {id, n: L.length, end: I.at(-1), sh: sd > 0 ? m / sd : 0, mdd, up: R.filter(r => r > 0).length, I};
    });
  };
  for (let t = 0; t < 1000; t++) {
    const nd = ri(2, 25), D = TD.slice(0, nd), codes = Array.from({length: ri(2, 12)}, (_, i) => String(100000 + i)), px = {}, s36 = {}, ids = ST_IDS.slice(0, ri(1, 6));
    for (const c of codes) { px[c] = {}; let v = ri(1000, 90000); for (const d of D) { v = Math.max(50, Math.round(v * (1 + (rnd() - 0.5) * 0.2))); if (rnd() < 0.85) px[c][d] = v; } }
    for (const d of D) if (rnd() < 0.8) { s36[d] = {}; for (const id of ids) if (rnd() < 0.9) s36[d][id] = Array.from({length: ri(0, 4)}, () => codes[ri(0, codes.length - 1)]); }
    const B = {px, s36}, G = steadyOf({B, ids});
    if (!G) continue;
    const want = Object.fromEntries(ref(B, ids).map(x => [x.id, x]));
    for (const r of G.rows) {
      const w = want[r.id];
      assert.equal(r.n, w.n); assert.equal(r.up, w.up); assert.equal(r.I.length, w.I.length);
      assert.ok(Math.abs(r.end - w.end) < 1e-3, `${t} end ${r.end} ${w.end}`); assert.ok(Math.abs(r.sh - w.sh) < 1e-5, `${t} sh ${r.sh} ${w.sh}`); assert.ok(Math.abs(r.mdd - w.mdd) < 1e-5, `${t} mdd`);
    }
    const ord = [...G.rows].map(r => r.id), wantOrd = Object.values(want).sort((a, b) => b.sh - a.sh || b.end - a.end || (a.id < b.id ? -1 : 1)).map(x => x.id);
    // 반올림(소수 여섯째)으로 아주 가까운 둘은 자리가 바뀔 수 있음 — 꾸준함이 1e-6 넘게 다를 때만 차례를 맞댐
    for (let i = 1; i < ord.length; i++) { const a = want[ord[i - 1]], b = want[ord[i]]; assert.ok(a.sh >= b.sh - 2e-6, `${t} 차례 ${ord} ${wantOrd}`); }
  }
});

test('셈 바탕(src) — 값 없어 뺀 몫 · 장날 아닌 날 고른 몫 · 검사가 이것만으로 처음부터 다시 셈(전 장날 자리까지)', () => {
  const px = {A: {[TD[0]]: 100, [TD[1]]: 110, [TD[3]]: 121}, B: {[TD[1]]: 50, [TD[3]]: 55}};
  const s36 = {[TD[0]]: {g01: ['A', 'B'], g02: ['A']}, [TD[1]]: {g01: ['B']}, [TD[2]]: {g02: ['A']}};
  const ids = ['g01', 'g02'], G = steadyAll({B: {px, s36}, ids});
  assert.deepEqual(G.days, [TD[0], TD[1], TD[3]]);
  assert.deepEqual(G.src, {px: {A: [100, 110, 121], B: [0, 50, 55]}, pk: {g01: [[0, 'A'], [0, 'B'], [1, 'B']], g02: [[0, 'A']]}, out: {g02: 1}});
  assert.deepEqual(stSrc({px, s36}, G.days, ids), G.src);
  // 따로 셈 — 배열 값만으로(그날까지 가장 늦은 0 아닌 값)
  const re = (days, src, upTo) => ids.map(id => {
    const L = (src.pk[id] ?? []).filter(([i]) => i <= upTo), ok = L.filter(([i, c]) => src.px[c][i] > 0), last = (c, i, b) => { for (let k = i; k >= b; k--) if (src.px[c][k] > 0) return src.px[c][k]; return null; };
    const I = [100], R = [];
    for (let k = 1; k <= upTo; k++) { let a = 0, b = 0; for (const [i, c] of ok) { if (i >= k) continue; const bp = src.px[c][i], p0 = last(c, k - 1, i), p1 = last(c, k, i); a += (p1 - p0) / bp; b += p0 / bp; } const r = b > 0 ? a / b : 0; R.push(r); I.push(I.at(-1) * (1 + r)); }
    const m = R.reduce((x, y) => x + y, 0) / R.length, sd = Math.sqrt(R.reduce((x, y) => x + (y - m) ** 2, 0) / R.length);
    return {id, n: ok.length, nx: L.length - ok.length + (upTo === days.length - 1 ? src.out?.[id] ?? 0 : 0), end: I.at(-1), sh: sd > 0 ? m / sd : 0, I};
  });
  const now = re(G.days, G.src, 2), byId = Object.fromEntries(G.rows.map(r => [r.id, r]));
  for (const w of now) { const r = byId[w.id]; assert.equal(r.n, w.n); assert.equal(r.nx, w.nx); assert.ok(Math.abs(r.end - w.end) < 1e-4); assert.ok(Math.abs(r.sh - w.sh) < 1e-5); assert.deepEqual(r.I, w.I.map(x => Math.round(x * 1e4) / 1e4)); }
  assert.deepEqual([byId.g01.n, byId.g01.nx, byId.g02.n, byId.g02.nx], [2, 1, 1, 1]);
  const prv = re(G.days, G.src, 1).sort((a, b) => b.sh - a.sh || b.end - a.end || (a.id < b.id ? -1 : 1)).map(x => x.id);
  assert.deepEqual(G.rows.map(r => [r.id, r.prev]).sort(), prv.map((id, i) => [id, i + 1]).sort()); assert.equal(G.prevTo, TD[1]);
});
