// 어제와 달라진 것(주문 1206-2055) — 12월 4일까지 번 돈과 12월 3일까지 번 돈의 차이 · 12월 4일에 판 것에서 번 돈
import fs from 'node:fs';
import {KINDS} from '/home/claude/atlas-11/scripts/atlas11/next/su21_settle.mjs';
const S = process.argv[2], D = JSON.parse(fs.readFileSync(S + '/cut6/settle.json', 'utf8'));
const q = D.qty, buys = D.buys, s = D.sell.s, S36 = /^g(0[1-9]|[12]\d|3[0-6])$/;
const tdays = D.sell.px.d, at = new Map(tdays.map((d, i) => [d, i]));
const px = (c, t) => { const j = at.get(t), a = D.sell.px.c[c]; return j == null || !a ? null : a[j]; };
const lastPx = (c, d0, buy, t1) => { let v = buy; for (const t of tdays) if (t >= d0 && t <= t1 && px(c, t)) v = px(c, t); return v; };
const totalAt = t1 => { let g = 0, n = 0; buys.forEach((b, i) => { if (!S36.test(KINDS[b[1]] ?? '')) return; const x = s[i]; if (!x || b[0] > t1) return; n++;
  if (x[0] !== 'h' && x[1] <= t1) g += (x[2] - b[3]) * q; else g += (lastPx(b[2], b[0], b[3], t1) - b[3]) * q; }); return {g: Math.round(g), n}; };
const last = tdays[tdays.length - 1], prev = tdays[tdays.length - 2];
const a = totalAt(last), p = totalAt(prev);
let dg = 0, dn = 0; buys.forEach((b, i) => { if (!S36.test(KINDS[b[1]] ?? '')) return; const x = s[i]; if (x && x[0] !== 'h' && x[1] === last) { dg += (x[2] - b[3]) * q; dn++; } });
const out = {last, prev, totalLast: a, totalPrev: p, dayDelta: a.g - p.g, daySold: {n: dn, g: Math.round(dg)}};
fs.writeFileSync(S + '/rec2/facts2.json', JSON.stringify(out, null, 1)); console.log(JSON.stringify(out));
