// 파는 법 서른여섯(주문 1208-0247) — 자료 만들기: 회사 365곳 날마다 마지막 값(2023-04-28 ~ 2026-12-07) · 오르던 회사 산 날(20일 오름 위 30프로) · 정한 날 나눔 · 장 중 꼴 맞춤 값
import fs from 'node:fs'; import path from 'node:path';
const R = '/home/claude/atlas-11', OUT = process.argv[2];
const J = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const D0 = J(R + '/dist/atlas/data/days.json').dates, U = fs.readdirSync(R + '/dist/atlas/data/co').filter(f => /^[0-9A-Z]{6}\.json$/.test(f)).map(f => f.slice(0, 6)).sort();
const byCode = {};
for (const c of U) {
  const m = {}; const co = J(`${R}/dist/atlas/data/co/${c}.json`);
  co.close.forEach((v, i) => { const d = D0[co.k0 + i]; if (d && v > 0) m[d] = v; });
  try { for (const x of J(`${R}/public/data/atlas11/view/stocks/${c}.json`).closes60 ?? []) if (x.close > 0) m[x.date] = x.close; } catch {} // 판에 없는 회사는 긴 값만
  byCode[c] = m;
}
const dates = [...new Set(Object.values(byCode).flatMap(m => Object.keys(m)))].filter(d => d >= '2023-04-28').sort();
const T = dates.length, close = U.map(c => dates.map(d => byCode[c][d] ?? null));
// 날마다 시장 = 365곳 하루 오름(로그)의 고른 값(값이 뛴 날 · 빈 날 빼고)
const lr = (a, b) => (a > 0 && b > 0 ? Math.log(b / a) : null), ok = x => x != null && Math.abs(x) < 0.3;
const mkt = dates.map((d, t) => { if (!t) return 0; let s = 0, n = 0; for (const cl of close) { const x = lr(cl[t - 1], cl[t]); if (ok(x)) { s += x; n++; } } return n ? s / n : 0; });
// 산 날 = 20일 오름이 그날 위 30프로 · 앞 60날 · 뒤 40날 값이 모두 있고 하루 30프로 넘게 뛴 날 없음
const H = 40, SPLIT = '2025-07-01', ep = {train: [], test: []};
for (let t = 60; t + H < T; t++) {
  const m20 = close.map((cl, i) => { if (!(cl[t] > 0 && cl[t - 20] > 0)) return null; for (let k = t - 59; k <= t + H; k++) { const x = lr(cl[k - 1], cl[k]); if (!ok(x)) return null; } return Math.log(cl[t] / cl[t - 20]); });
  const vs = m20.filter(x => x != null).sort((a, b) => b - a); if (vs.length < 50) continue;
  const cut = vs[Math.floor(vs.length * 0.3)];
  m20.forEach((x, i) => { if (x != null && x >= cut) (dates[t] < SPLIT ? ep.train : ep.test).push([i, t]); });
}
// 정한 날 나눔 = 진짜 장부 꾀 산 셈(2,449번)의 정한 날
const ST = J(process.argv[3]), SD = {g01: 4, g02: 6, g03: 6, g04: 4, g05: 3, g06: 6, g07: 4, g08: 4, g09: 7, g10: 7, g11: 5, g12: 6, g13: 4, g14: 6, g15: 5, g16: 9, g17: 4, g18: 5, g19: 4, g20: 4, g21: 3, g22: 7, g23: 8, g24: 8, g25: 5, g26: 4, g27: 7, g28: 4, g29: 4, g30: 3, g31: 4, g32: 4, g33: 4, g34: 6, g35: 5, g36: 6};
const nc = {}; for (const b of ST.buys) { const n = SD[ST.kinds[b[1]]]; if (n && b[0] >= '2026-11-13') nc[n] = (nc[n] ?? 0) + 1; }
const nDist = Object.entries(nc).map(([n, w]) => [+n, w]).sort((a, b) => a[0] - b[0]);
// 장 중 꼴(지금 시장 받기 11월 18일 ~ 12월 7일 · 9시 값 · 한 시간 값으로 맞춤) — 9시 = 앞날 값 × e^(a × 그날 오름 + gs × σ × 아무 수) · 10시 ~ 3시 = 9시와 장 끝을 잇는 흔들리는 다리(sb × σ)
const calib = {a: 0.113, gs: 0.364, sb: 1.0, note: '9시 2,536개 · 한 시간 15,216개로 맞춤 · 앞 기울기(0.146σ)는 짧은 때 값이라 0으로 둠'};
const data = {schema: 'sell36-data-1', made: new Date().toISOString(), codes: U, dates, close, mkt: mkt.map(x => Math.round(x * 1e6) / 1e6), H, split: SPLIT, ep, nDist, calib, cost: 0.0025,
  note: '회사 365곳(판 board) · 2023-04-28 ~ 2026-12-07 · 산 날 = 20일 오름 위 30프로(꾀가 고르는 오르던 회사 닮음) · 산 값 = 그날 마지막 값 · 사고파는 값 0.25프로'};
fs.writeFileSync(OUT, JSON.stringify(data));
console.log(JSON.stringify({codes: U.length, days: T, from: dates[0], to: dates[T - 1], train: ep.train.length, test: ep.test.length, nDist, sizeMB: Math.round(fs.statSync(OUT).size / 1e5) / 10}));
