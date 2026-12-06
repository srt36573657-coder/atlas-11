// 기록 창 샘플용 사실(주문 1206-2055) — 이 기계 정산 자료(12월 4일까지)로 셈 · 파는 줄 일곱은 「11월 13일부터 그 줄로 팔았다면」 다시 셈(옛 셈 날은 그날 종가 · 12월 4일부터 다음 장날 9시)
import fs from 'node:fs';
import {KINDS, SELL_DAYS, tradeDays} from '/home/claude/atlas-11/scripts/atlas11/next/su21_settle.mjs';
const S = process.argv[2], D = JSON.parse(fs.readFileSync(S + '/cut6/settle.json', 'utf8')), B = JSON.parse(fs.readFileSync(S + '/cut6/book.json', 'utf8'));
const q = D.qty, buys = D.buys, s = D.sell.s, co = D.co, S36 = /^g(0[1-9]|[12]\d|3[0-6])$/;
const tdays = D.sell.px.d, at = new Map(tdays.map((d, i) => [d, i]));
const px = (c, t) => { const j = at.get(t), a = D.sell.px.c[c]; return j == null || !a ? null : a[j]; };
const lastPx = (c, d0, buy) => { let v = buy; for (const t of tdays) if (t >= d0 && px(c, t)) v = px(c, t); return v; };
// 진짜 장부(88원 줄) — 꾀 장부 산 셈 모두
let nB = 0, cB = 0, nS = 0, cS = 0, vS = 0, nH = 0, cH = 0, vH = 0; const sold = [], held = [];
buys.forEach((b, i) => { if (!S36.test(KINDS[b[1]] ?? '')) return; const x = s[i]; if (!x) return; nB++; cB += b[3] * q;
  if (x[0] !== 'h') { nS++; cS += b[3] * q; vS += x[2] * q; sold.push({d: b[0], sd: x[1], code: b[2], name: co[b[2]]?.[0], k: KINDS[b[1]], buy: b[3], sell: x[2], how: x[0], g: (x[2] - b[3]) * q}); }
  else { nH++; cH += b[3] * q; const v = lastPx(b[2], b[0], b[3]); vH += v * q; held.push({d: b[0], code: b[2], name: co[b[2]]?.[0], buy: b[3], now: v, g: (v - b[3]) * q}); } });
const last = tdays[tdays.length - 1];
const dayBuys = buys.filter((b, i) => S36.test(KINDS[b[1]] ?? '') && b[0] === last).length, daySold = sold.filter(x => x.sd === last).length;
// 파는 줄 일곱 — 11월 13일부터 그 줄로 팔았다면(옛 셈: 그날 종가가 줄 밑이면 그날 종가에 팖 · 정한 날 종가 · 12월 4일부터 다음 장날 9시 시초가)
const FROM = '2026-12-04', op = (c, t) => D.sell.op?.[c]?.[t] ?? null;
const zOf = (b, L) => { const [d, ki, code, buy, hm] = b, n = SELL_DAYS[KINDS[ki]], i0 = at.get(d); if (!(n >= 1) || i0 == null) return null; let due = null, lD = d, lV = buy;
  if (hm === '14:59') { const v0 = px(code, d); if (v0) { lV = v0; if (d >= FROM && v0 * 100 <= buy * L) due = 'c'; } }
  for (let k = 1; i0 + k < tdays.length; k++) { const t = tdays[i0 + k];
    if (t >= FROM) { if (!due && k >= n) due = 'd'; if (due && op(code, t)) return ['s', t, op(code, t)]; const v = px(code, t); if (!v) continue; lD = t; lV = v; if (!due && v * 100 <= buy * L) due = 'c'; continue; }
    const v = px(code, t); if (!v) continue; lD = t; lV = v; if (v * 100 <= buy * L) return ['s', t, v]; if (k >= n) return ['s', t, v]; }
  return ['h', lD, lV, due]; };
const lines = [96.5, 94.5, 92.5, 90.5, 88.5, 88, 86.5].map(L => { let c = 0, v = 0, ns = 0, nh = 0, cut = 0;
  buys.forEach(b => { if (!S36.test(KINDS[b[1]] ?? '')) return; const z = zOf(b, L); if (!z) return; c += b[3] * q; v += z[2] * q; if (z[0] === 's') ns++; else { nh++; if (z[3] === 'c') cut++; } });
  return {L, c: Math.round(c), v: Math.round(v), g: Math.round(v - c), ns, nh, next: cut}; });
const top = (a, f, n) => [...a].sort(f).slice(0, n);
const out = {asOf: last, days: tdays.filter(t => t >= '2026-11-13').length, first: tdays.find(t => t >= '2026-11-13'), buy: {n: nB, c: Math.round(cB), day: dayBuys}, sold: {n: nS, c: Math.round(cS), v: Math.round(vS), g: Math.round(vS - cS), day: daySold},
  held: {n: nH, c: Math.round(cH), v: Math.round(vH), g: Math.round(vH - cH)}, total: {g: Math.round(vS + vH - cB), c: Math.round(cB)},
  bestSold: top(sold, (a, b) => b.g - a.g, 3), worstSold: top(sold, (a, b) => a.g - b.g, 3), lastSold: sold.filter(x => x.sd === last).sort((a, b) => b.g - a.g).slice(0, 4),
  lastBuys: buys.filter(b => S36.test(KINDS[b[1]] ?? '') && b[0] === last).slice(0, 4).map(b => ({name: co[b[2]]?.[0], buy: b[3]})), lines, cut6: D.cut6 ? D.cut6.rows.map(r => [r.line, r.next.c]).concat([[88, D.cut6.ref.next.c]]) : null};
fs.writeFileSync(S + '/rec2/facts.json', JSON.stringify(out, null, 1));
console.log(JSON.stringify({asOf: out.asOf, days: out.days, buy: out.buy, sold: out.sold, held: out.held, total: out.total}));
console.log(out.lines.map(l => l.L + ': ' + l.g + ' sold ' + l.ns + ' held ' + l.nh).join(' | '));
console.log(JSON.stringify(out.lastSold.map(x => [x.name, x.buy, x.sell, x.g])), JSON.stringify(out.lastBuys));
