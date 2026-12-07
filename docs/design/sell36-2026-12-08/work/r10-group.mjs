// r10 — 흔들림(sig) 다섯 무리별 늘고 준 몫(train 5만 번 · 같은 씨앗) · 파는 법 안에서 스스로 적음(앞날 값 안 봄)
import {load, run} from '../engine.mjs';
import {make} from './r10-lab.mjs';
load();
const list = JSON.parse(process.argv[2]);
for (const p of list) {
  const base = make(p), rows = [];
  const rule = {meta: base.meta,
    init(c) { base.init(c); c.st._g = 0; c.st._h = 1; rows.push(c.st._row = {sig: c.sig, r: 0}); },
    see(c, o) {
      let s = base.see(c, o);
      if (!s && o.d === 40 && o.j === 7) s = {why: 'H'};
      if (s) { const f = Math.min(c.st._h, s.frac > 0 ? s.frac : 1); c.st._g += f * o.v; c.st._h -= f; if (c.st._h <= 1e-9) c.st._row.r = c.st._g / c.buy - 1 - 0.0025; }
      return s;
    }};
  run({rule, n: 50000, seed: 20261208, split: 'train'});
  rows.sort((a, b) => a.sig - b.sig);
  const k = rows.length / 5, out = [];
  for (let g = 0; g < 5; g++) { const a = rows.slice(Math.round(g * k), Math.round((g + 1) * k)); const rs = a.map(x => x.r).sort((x, y) => x - y); const m = rs.reduce((s, x) => s + x, 0) / rs.length; const n5 = Math.max(1, Math.floor(rs.length * 0.05)); const cv = rs.slice(0, n5).reduce((s, x) => s + x, 0) / n5;
    out.push(`q${g + 1}(sig ${(a[0].sig * 100).toFixed(1)}-${(a[a.length - 1].sig * 100).toFixed(1)}) mean ${(m * 100).toFixed(2)} cvar5 ${(cv * 100).toFixed(2)}`); }
  // 모두의 가장 나쁜 5프로가 어느 무리에서 왔나
  const all = rows.map((x, i) => ({...x, g: Math.min(4, Math.floor(i / k))})).sort((a, b) => a.r - b.r).slice(0, Math.floor(rows.length * 0.05));
  const cnt = [0, 0, 0, 0, 0]; for (const x of all) cnt[x.g]++;
  console.log(JSON.stringify(p)); console.log('  ' + out.join('\n  ')); console.log('  worst5% from quintiles: ' + cnt.map(x => (x / all.length * 100).toFixed(0) + '%').join(' '));
}
