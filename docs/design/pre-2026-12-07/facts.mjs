// 살 예비 후보 샘플 자료(주문 1207-0117) — 12월 4일 오후 1시 고른 꾀(noon) → 예비 후보 · 꾀 수 · 고른 꾀의 지난 기록(꾀 장부 11월 13일 ~ 12월 4일 · 100원이 몇 원)
import fs from 'node:fs';
const S = process.argv[2], D = JSON.parse(fs.readFileSync('/home/claude/atlas-11/dist/su/data/su21-settle.json', 'utf8'));
const KR = /^g(0[1-9]|[12]\d|3[0-6])$/, q = D.qty ?? 10, s = D.sell.s;
const per = new Map(); D.buys.forEach((b, i) => { const x = s[i], k = D.kinds[b[1]]; if (!Array.isArray(x) || !KR.test(k ?? '') || !(b[3] > 0) || !(x[2] > 0)) return; const m = per.get(k) ?? {c: 0, v: 0, n: 0}; m.c += b[3] * q; m.v += x[2] * q; m.n++; per.set(k, m); });
const w100 = k => { const m = per.get(k); return m && m.c > 0 ? 100 * m.v / m.c : null; };
const VOL = new Set(['g08', 'g13', 'g19', 'g29', 'g32']), day = Object.keys(D.noon).sort().at(-1), G = Object.fromEntries(Object.entries(D.noon[day].g).filter(([k]) => !VOL.has(k))), by = new Map();
for (const [k, codes] of Object.entries(G)) for (const c of codes) { const e = by.get(c) ?? {code: c, ks: []}; e.ks.push(k); by.set(c, e); }
const name = c => (Array.isArray(D.co?.[c]) && D.co[c][0]) || c, sec = c => (Array.isArray(D.co?.[c]) && D.co[c][1]) || '';
const rows = [...by.values()].map(e => { const ws = e.ks.map(w100).filter(v => v != null); return {...e, name: name(e.code), sec: sec(e.code), n: e.ks.length, w: ws.length ? ws.reduce((a, v) => a + v, 0) / ws.length : 100}; });
const half = Math.ceil(rows.length / 2);
const A = [...rows].sort((a, b) => b.n - a.n || b.w - a.w || a.name.localeCompare(b.name)).slice(0, half);
const B = [...rows].sort((a, b) => b.w - a.w || b.n - a.n || a.name.localeCompare(b.name)).slice(0, half);
const sc = r => r.n * (r.w - 100); // 합친 점수 = 꾀 수 × 지난 기록에서 100원마다 늘어난 원
const C = [...rows].sort((a, b) => sc(b) - sc(a) || b.n - a.n || a.name.localeCompare(b.name)).slice(0, half);
const kw = [...per.keys()].map(k => [k, Math.round(w100(k) * 10) / 10]).sort((a, b) => b[1] - a[1]);
const out = {day, hm: D.noon[day].hm, buyDay: '2026-12-08', all: rows.length, half, n3: rows.filter(r => r.n >= 3).length, A: A.map(r => ({...r, sc: sc(r)})), B: B.map(r => ({...r, sc: sc(r)})), C: C.map(r => ({...r, sc: sc(r)})), kw, overlapAB: A.filter(r => B.some(x => x.code === r.code)).length, overlapAC: A.filter(r => C.some(x => x.code === r.code)).length};
fs.writeFileSync(S + '/pre/facts.json', JSON.stringify(out, null, 1));
console.log(JSON.stringify({day: out.day, hm: out.hm, all: out.all, half, n3: out.n3, oAB: out.overlapAB, oAC: out.overlapAC, kTop: kw.slice(0, 3), kLow: kw.slice(-3)}));
for (const L of ['A', 'B', 'C']) console.log(L, out[L].slice(0, 6).map(r => r.name + ' ' + r.n + '꾀 ' + r.w.toFixed(1)).join(' | '));
