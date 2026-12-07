// r27 때 덩이별로 무엇이 다른지 들여다보기(공식 단 아님)
import * as dp from './r27-dp.mjs'; import fs from 'node:fs';
const set = dp.loadSet('work/r27-fit.bin'); const ord = new Int32Array(new Uint8Array(fs.readFileSync('work/r27-fit.ord')).buffer);
const sigs = Array.from({length: set.N}, (_, i) => set.F[i * 8]);
const cfg = {form: 'blk', sigE: dp.quantiles(sigs, 3).map(x => +x.toFixed(5)), cap: -0.01, bl: 40, M: 1, ...JSON.parse(process.argv[2] ?? '{}')};
let mx = 0; for (let i = 0; i < set.N; i++) if (ord[i] > mx) mx = ord[i]; const L = mx + 1, Fd = 4;
const fixed = {pols: [{L: Float64Array.from([-0.08, -0.08, -0.08]), S: 3, bs: [1, 41], cfg: {...cfg}}], ws: [1]};
const hold = {pols: [{L: Float64Array.from([-1e9, -1e9, -1e9]), S: 3, bs: [1, 41], cfg: {...cfg}}], ws: [1]};
for (let f = 0; f < Fd; f++) {
  const lo = Math.floor(f * L / Fd), hi = Math.floor((f + 1) * L / Fd) - 1, tr = [], te = [];
  for (let i = 0; i < set.N; i++) { const o = ord[i]; if (o >= lo && o <= hi) te.push(i); else if (o < lo - 40 || o > hi + 40) tr.push(i); }
  const TR = Int32Array.from(tr), TE = Int32Array.from(te);
  const pm = dp.fitMulti(set, cfg, TR); const s = x => dp.line(dp.stats(...Object.values(dp.simM(set, x, TE))));
  console.log(`덩이 ${f} 날 ${lo}-${hi} 길 ${te.length} | 문턱 ${pm.pols.map(p => Array.from(p.L).map(v => (v * 100).toFixed(1)).join('/')).join(' ; ')}`);
  console.log('   맞춘 표:', s(pm), '\n   고정 −8:', s(fixed), '\n   들기   :', s(hold));
}
