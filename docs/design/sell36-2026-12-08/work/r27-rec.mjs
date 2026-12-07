// r27 길 적기 — 엔진 run 으로 train 길을 그대로 적어 둔다(팔지 않는 적기 꾀 · 앞날 값을 꾀에 주지 않음 · 맞추기(fit)용)
//   node work/r27-rec.mjs <n> <seed> <out.bin>   (split 은 늘 train)
import {load, run} from '../engine.mjs';
import fs from 'node:fs';
const [nS = '100000', seedS = '1048576', out = 'work/r27-fit.bin'] = process.argv.slice(2);
const N = +nS, SEED = +seedS, T = 320;
load();
const G = new Float32Array(N * T);      // log(값 / 산 값) — 때마다(40날 × 8때)
const MK = new Float32Array(N * 40);    // 어제 시장 하루 오름(d=1 은 0)
const F = new Float32Array(N * 8);      // 산 셈: sig, n, 20날 오름, 5날 오름, 1날 오름, 60날 높은 값 대비, 열쇠1, 열쇠2
const F2 = new Float32Array(N * 8);     // 산 셈 더: 60날 오름, 10날 흔들림÷sig, 20날 가장 큰 하루 움직임÷sig, 20날 오른 날 몫, 20날 높은 값 대비, 10날 오름, 0, 0
let idx = -1;
// 꾀 파일에서도 똑같이 셈(c.past · c.sig 만 씀)
export function pastFeat(p, sig) {
  const L = p.length - 1, r = []; for (let q = L - 19; q <= L; q++) r.push(Math.log(p[q] / p[q - 1]));
  let s1 = 0, s2 = 0; for (let q = 10; q < 20; q++) { s1 += r[q]; s2 += r[q] * r[q]; } const v10 = Math.sqrt(Math.max(0, s2 / 10 - (s1 / 10) ** 2));
  let mx = 0, up = 0; for (const x of r) { if (Math.abs(x) > mx) mx = Math.abs(x); if (x > 0) up++; }
  let h20 = 0; for (let q = L - 19; q <= L; q++) if (p[q] > h20) h20 = p[q];
  return [Math.log(p[L] / p[0]), v10 / sig, mx / sig, up / 20, Math.log(h20 / p[L]), Math.log(p[L] / p[L - 10]), 0, 0];
}
const rule = {
  meta: {id: 'rec'},
  init(c) {
    idx++; const p = c.past, L = p.length - 1, b = idx * 8;
    F[b] = c.sig; F[b + 1] = c.n; F[b + 2] = Math.log(p[L] / p[L - 20]); F[b + 3] = Math.log(p[L] / p[L - 5]); F[b + 4] = Math.log(p[L] / p[L - 1]);
    let hi = 0; for (const v of p) if (v > hi) hi = v; F[b + 5] = Math.log(hi / p[L]);
    F[b + 6] = p[0] + p[17] * 3 + p[41] * 7; F[b + 7] = p[L] + p[29] * 5;
    const f2 = pastFeat(p, c.sig); for (let q = 0; q < 8; q++) F2[b + q] = f2[q];
  },
  see(c, o) {
    G[idx * T + (o.d - 1) * 8 + o.j] = Math.log(o.v / c.buy);
    if (o.j === 0) MK[idx * 40 + o.d - 1] = o.d >= 2 ? c.mkt[o.d - 1] : 0;
    return null;
  },
};
const t0 = Date.now();
const m = run({rule, n: N, seed: SEED, split: 'train'});
if (idx !== N - 1) throw new Error('수 안 맞음 ' + idx);
// 같은 산 날(회사·날) 몇 가지인지
const keys = new Set(); for (let i = 0; i < N; i++) keys.add(F[i * 8 + 6].toFixed(4) + ':' + F[i * 8 + 7].toFixed(4));
const head = Buffer.alloc(16); head.writeUInt32LE(N, 0); head.writeUInt32LE(T, 4); head.writeUInt32LE(SEED, 8);
const fd = fs.openSync(out, 'w');
fs.writeSync(fd, head); fs.writeSync(fd, Buffer.from(G.buffer)); fs.writeSync(fd, Buffer.from(MK.buffer)); fs.writeSync(fd, Buffer.from(F.buffer)); fs.writeSync(fd, Buffer.from(F2.buffer)); fs.closeSync(fd);
console.log('적음', N, '씨앗', SEED, '다른 산 날', keys.size, 'ms', Date.now() - t0, '들기 mean', (m.train.mean * 100).toFixed(2), 'cvar5', (m.train.cvar5 * 100).toFixed(2));
