// r28 한 단 재기 — node work/r28-lab.mjs '<값 json>' '<단 이름>' [n=50000] [split=train] [seed=20261208]
//   엔진 run() 한 번(공식 셈) + 같은 길에서 파는 까닭별 · σ 칸별 나눠 보기(감싼 파는 법이 판 값을 따로 셈)
import {load, run} from '../engine.mjs';
import {make} from './r28-make.mjs';
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const [js = '{}', label = '-', n = '50000', split = 'train', seed = '20261208'] = process.argv.slice(2);
const P = JSON.parse(js), inner = make(P), H = load().H, COST = 0.0025;
const recs = []; let cur = null;
const rule = {
  meta: inner.meta,
  init(c) { inner.init(c); const pa = c.past; cur = {sig: c.sig, r20: pa[59] / pa[39] - 1, got: 0, buy: c.buy, why: null}; recs.push(cur); },
  see(c, o) {
    const h0 = c.held, s = inner.see(c, o); let left = h0;
    if (s) { const f = Math.min(h0, s.frac > 0 ? s.frac : 1); cur.got += f * o.v; cur.why = s.why ?? cur.why; left = h0 - f; }
    if (o.d === H && o.j === 7 && left > 1e-9) { cur.got += left * o.v; cur.why = cur.why ?? 'H'; }
    return s;
  },
};
const t0 = Date.now(), m = run({rule, n: +n, seed: +seed, split}), ms = Date.now() - t0, x = m[split === 'test' ? 'test' : split === 'train' ? 'train' : 'all'];
const rs = recs.map(r => r.got / r.buy - 1 - COST);
const chk = rs.reduce((a, b) => a + b, 0) / rs.length;
const p2 = v => (v * 100).toFixed(2);
// 까닭별 · σ 칸별
const by = (key) => { const g = new Map(); recs.forEach((r, i) => { const k = key(r); const a = g.get(k) ?? []; a.push(rs[i]); g.set(k, a); }); return g; };
const cv = a => { const s = Float64Array.from(a).sort(), k = Math.max(1, Math.floor(s.length * 0.05)); let t = 0; for (let i = 0; i < k; i++) t += s[i]; return t / k; };
const mean = a => a.reduce((u, v) => u + v, 0) / a.length;
const so = Float64Array.from(rs).sort(), cut = so[Math.max(0, Math.floor(rs.length * 0.05) - 1)];
const fmt = g => [...g.entries()].sort((a, b) => b[1].length - a[1].length).map(([k, a]) => `${k}:${(a.length / rs.length * 100).toFixed(1)}%/${p2(mean(a))}`).join(' ');
const sb = r => r.sig < 0.02 ? 's1<2' : r.sig < 0.03 ? 's2<3' : r.sig < 0.045 ? 's3<4.5' : 's4';
const sg = by(sb), tail = new Map(); recs.forEach((r, i) => { if (rs[i] <= cut) tail.set(sb(r), (tail.get(sb(r)) ?? 0) + 1); });
const sgs = [...sg.entries()].sort().map(([k, a]) => `${k}:${(a.length / rs.length * 100).toFixed(0)}% m${p2(mean(a))} cv${p2(cv(a))} tail${((tail.get(k) ?? 0) / Math.max(1, Math.floor(rs.length * 0.05)) * 100).toFixed(0)}%`).join(' | ');
const rb = r => r.r20 < 0.15 ? 'u1<15' : r.r20 < 0.25 ? 'u2<25' : r.r20 < 0.40 ? 'u3<40' : 'u4';
const ug = by(rb), tl2 = new Map(); recs.forEach((r, i) => { if (rs[i] <= cut) tl2.set(rb(r), (tl2.get(rb(r)) ?? 0) + 1); });
const ugs = [...ug.entries()].sort().map(([k, a]) => `${k}:${(a.length / rs.length * 100).toFixed(0)}% m${p2(mean(a))} cv${p2(cv(a))} tail${((tl2.get(k) ?? 0) / Math.max(1, Math.floor(rs.length * 0.05)) * 100).toFixed(0)}%`).join(' | ');
const line = `${label} | mean ${p2(x.mean)} cvar5 ${p2(x.cvar5)} win ${p2(x.win)} days ${x.days} perDay ${p2(x.perDay)} med ${p2(x.med)} p5 ${p2(x.p5)} | ${fmt(by(r => r.why))}`;
console.log(line); console.log('   σ칸', sgs); console.log('   20날오름칸', ugs); console.log('   check', p2(chk), 'ms', ms, JSON.stringify(P));
fs.appendFileSync(path.join(HERE, 'r28-log.jsonl'), JSON.stringify({label, P, n: +n, split, seed: +seed, mean: x.mean, cvar5: x.cvar5, win: x.win, days: x.days, perDay: x.perDay, med: x.med, p5: x.p5, why: x.why, sig: sgs, at: new Date().toISOString()}) + '\n');
