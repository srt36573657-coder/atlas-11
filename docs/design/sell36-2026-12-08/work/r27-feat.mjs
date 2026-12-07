// r27 산 날에 아는 것(20날 · 5날 · 1날 오름 · 60날 높은 값과의 거리)이 뒤를 가르는지 보기(공식 단 아님)
import * as dp from './r27-dp.mjs'; import fs from 'node:fs';
const set = dp.loadSet('work/r27-fit.bin'); const {G, F, N} = set, T = 320;
const ord = new Int32Array(new Uint8Array(fs.readFileSync('work/r27-fit.ord')).buffer);
const names = {2: '20날 오름', 3: '5날 오름', 4: '1날 오름', 5: '60날 높은 값 거리'};
for (const f of [2, 3, 4, 5]) {
  const v = Float64Array.from({length: N}, (_, i) => F[i * 8 + f]); const e = dp.quantiles(v, 4);
  const acc = [0, 1, 2, 3].map(() => ({n: 0, h: 0, st: 0, tail: 0, blk: [0, 0, 0, 0], bn: [0, 0, 0, 0]}));
  for (let i = 0; i < N; i++) { const b = dp.bucket(v[i], e), a = acc[b]; a.n++; a.h += Math.exp(G[i * T + 319]) - 1 - 0.0025; let k = 0; for (; k < 319; k++) if (G[i * T + k] <= -0.08) break; const r = Math.exp(G[i * T + k]) - 1 - 0.0025; a.st += r; if (r < -0.10) a.tail++; const bb = Math.min(3, Math.floor(ord[i] / 116.5)); a.blk[bb] += r; a.bn[bb]++; }
  console.log(names[f], '경계', e.map(x => (x * 100).toFixed(1)).join(' / '));
  acc.forEach((a, b) => console.log('  칸', b, 'n', a.n, '들기', (a.h / a.n * 100).toFixed(2), '손절8', (a.st / a.n * 100).toFixed(2), '꼬리', (a.tail / a.n * 100).toFixed(2), '| 때 덩이별 손절8', a.blk.map((x, q) => (x / a.bn[q] * 100).toFixed(2)).join(' ')));
}
