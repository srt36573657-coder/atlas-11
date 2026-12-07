// r15 길 담아 두기 — 엔진이 지은 길(팔지 않는 살펴보기로 모든 때 값을 받아 적음)을 파일로 남겨, 여러 꼴을 빠르게 견줄 때 다시 씀
// 엔진 · 씨앗 · 차례가 같으므로 어떤 파는 법이든 같은 길을 본다(파는 법은 아무 수에 손대지 않음 · 팔면 그 뒤만 잘림)
// 쓰는 법: node work/r15-cache.mjs [n=50000] [split=train] [seed=20261208] → work/r15-cache-<split>-<n>.bin / .json
import {load, run} from '../engine.mjs';
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const N = +(process.argv[2] ?? 50000), SPLIT = process.argv[3] ?? 'train', SEED = +(process.argv[4] ?? 20261208), H = 40;
const buy = new Float64Array(N), nn = new Float64Array(N), sig = new Float64Array(N), past = new Float64Array(N * 60), V = new Float64Array(N * H * 8), MK = new Float64Array(N * H);
let i = -1;
const rule = {
  meta: {id: 'cache'},
  init(c) { i++; buy[i] = c.buy; nn[i] = c.n; sig[i] = c.sig; for (let k = 0; k < 60; k++) past[i * 60 + k] = c.past[k]; },
  see(c, o) {
    V[(i * H + (o.d - 1)) * 8 + o.j] = o.v;
    if (o.d === H && o.j === 7) for (let k = 0; k < H; k++) MK[i * H + k] = c.mkt[k];
    return null;
  },
};
load(); const t0 = Date.now(); const m = run({rule, n: N, seed: SEED, split: SPLIT});
if (i !== N - 1) throw new Error('count ' + i);
const base = path.join(HERE, SEED === 20261208 ? `r15-cache-${SPLIT}-${N}` : `r15-cache-${SPLIT}-${N}-s${SEED}`);
const parts = {buy, nn, sig, past, V, MK}; const head = {N, H, split: SPLIT, seed: SEED, parts: {}, check: {mean: m[SPLIT].mean, cvar5: m[SPLIT].cvar5}};
let off = 0; const bufs = [];
for (const [k, a] of Object.entries(parts)) { head.parts[k] = [off, a.length]; bufs.push(Buffer.from(a.buffer)); off += a.byteLength; }
fs.writeFileSync(base + '.bin', Buffer.concat(bufs)); fs.writeFileSync(base + '.json', JSON.stringify(head));
console.log('saved', base, (off / 1e6).toFixed(1) + 'MB', Date.now() - t0 + 'ms', head.check);
