// r27 산 날에 아는 것 더(60날 오름 · 10날 흔들림 비 · 20날 큰 하루 · 오른 날 몫 · 20날 높은 값 거리 · 10날 오름)이 뒤를 가르는지(공식 단 아님)
import * as dp from './r27-dp.mjs'; import fs from 'node:fs';
const set = dp.loadSet('work/r27-fit3.bin'); const {G, F, F2, N} = set, T = 320;
const ord = new Int32Array(new Uint8Array(fs.readFileSync('work/r27-fit3.ord')).buffer);
const names = {8: '60날 오름', 9: '10날 흔들림÷σ', 10: '20날 큰 하루÷σ', 11: '20날 오른 날 몫', 12: '20날 높은 값 거리', 13: '10날 오름'};
for (const f of [8, 9, 10, 11, 12, 13]) {
  const v = Float64Array.from({length: N}, (_, i) => F2[i * 8 + f - 8]); const e = dp.quantiles(v, 4);
  const acc = [0, 1, 2, 3].map(() => ({n: 0, h: 0, st: 0, tail: 0, sg: 0, blk: [0, 0, 0, 0], bn: [0, 0, 0, 0]}));
  for (let i = 0; i < N; i++) { const b = dp.bucket(v[i], e), a = acc[b]; a.n++; a.sg += F[i * 8]; a.h += Math.exp(G[i * T + 319]) - 1 - 0.0025; let k = 0; for (; k < 319; k++) if (G[i * T + k] <= -0.08) break; const r = Math.exp(G[i * T + k]) - 1 - 0.0025; a.st += r; if (r < -0.10) a.tail++; const bb = Math.min(3, Math.floor(ord[i] / 116.5)); a.blk[bb] += r; a.bn[bb]++; }
  console.log(names[f], '경계', e.map(x => x.toFixed(3)).join(' / '));
  acc.forEach((a, b) => console.log('  칸', b, 'σ', (a.sg / a.n * 100).toFixed(2), '들기', (a.h / a.n * 100).toFixed(2), '손절8', (a.st / a.n * 100).toFixed(2), '꼬리', (a.tail / a.n * 100).toFixed(2), '| 때 덩이별 손절8', a.blk.map((x, q) => (x / a.bn[q] * 100).toFixed(2)).join(' ')));
}
