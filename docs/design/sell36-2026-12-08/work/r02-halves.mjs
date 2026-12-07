// r02 반 나눠 보기 — train 을 앞 반(산 날 앞쪽) · 뒤 반으로 갈라 같은 꼴을 따로 잰다(굳기 검사 · 규칙은 앞날을 안 봄 · 갈래 나누기만 산 날 차례로)
//   node work/r02-halves.mjs <목록.json> [n=30000]
import fs from 'node:fs'; import {load, one} from '../engine.mjs'; import {makeRule} from './r02-lab.mjs';
const D = load();
const tr = D.ep.train.map(e => [...e, 0]); const ts = tr.map(e => e[1]).sort((a, b) => a - b); const mid = ts[Math.floor(ts.length / 2)];
const A = tr.filter(e => e[1] < mid), B = tr.filter(e => e[1] >= mid);
const list = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')); const n = +(process.argv[3] ?? 30000);
const st = rs => { const a = Float64Array.from(rs).sort(); const k5 = Math.floor(a.length * 0.05); let cv = 0, s = 0; for (let i = 0; i < k5; i++) cv += a[i]; for (const x of a) s += x; return [s / a.length, cv / k5]; };
const f = x => (x * 100).toFixed(2).padStart(6);
for (const p of list) {
  const rule = makeRule(p); const out = [];
  for (const [nm, pool] of [['A', A], ['B', B]]) { const rs = []; for (let i = 0; i < n; i++) rs.push(one(rule, 20261208, i, pool).r); const [m, cv] = st(rs); out.push(`${nm} mean ${f(m)} cvar5 ${f(cv)}`); }
  console.log((p.label ?? '').padEnd(40), out.join(' | '));
}
