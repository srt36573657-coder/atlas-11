import fs from 'fs';
import {sellOne} from '/home/claude/atlas-11/scripts/atlas11/next/su21_settle.mjs';
const D = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
let same = 0, diff = [];
for (const [c, j, buy, n, how, sj, sell, held] of D.lots) {
  const r = sellOne(D.px[c], D.W, j, buy, n, {op: D.op[c], from: D.W[0], at0: true});
  const ok = r && r[0] === how && r[1] === D.W[sj] && Math.abs(r[2] - sell) < 1e-6 && r[3] === held;
  if (ok) same++; else if (diff.length < 5) diff.push({c, j, how, sj: D.W[sj], sell, held, js: r});
}
console.log('lots', D.lots.length, 'same', same, 'diff', D.lots.length - same, JSON.stringify(diff).slice(0, 600));
