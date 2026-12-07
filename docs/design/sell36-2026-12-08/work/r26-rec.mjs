// r26 — 길 받아 적기(표를 만들 재료) · 엔진 run 만 부른다(data.json 직접 안 읽음)
//   쓰는 법: node work/r26-rec.mjs <n> <seed> <split=train>
//   팔지 않는 「받아 적는 꾀」로 n 번 굴려, 길마다 40장날 × 8때 값(산 값으로 나눈 값)과 σ · 정한 날을 적어 둔다.
//   같은 씨앗이면 엔진은 어느 파는 법에게나 같은 길을 주므로, 이 길 위에서 파는 법을 바로 셈해 볼 수 있다.
import {run} from '../engine.mjs';
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const [nS = '100000', seedS = '1048576', split = 'train'] = process.argv.slice(2);
const N = +nS, SEED = +seedS, T = 320;
const V = new Float32Array(N * T), SG = new Float32Array(N), NN = new Uint8Array(N), MK = new Float32Array(N * 40);
let p = -1;
const rec = {
  meta: {id: 'r26rec', name: '받아 적기', idea: '팔지 않고 값만 적는다', params: {}},
  init(c) { p++; SG[p] = c.sig; NN[p] = c.n; },
  see(c, o) {
    V[p * T + (o.d - 1) * 8 + o.j] = o.v / c.buy;
    if (o.j === 0) MK[p * 40 + o.d - 1] = c.mkt[c.mkt.length - 1]; // 어제 시장 하루 오름(아는 값)
    return null;
  },
};
const t0 = Date.now();
const m = run({rule: rec, n: N, seed: SEED, split});
if (p !== N - 1) throw new Error('path count ' + p);
const base = path.join(HERE, `r26-paths-${split}-${SEED}-${N}`);
fs.writeFileSync(base + '.v.bin', Buffer.from(V.buffer));
fs.writeFileSync(base + '.sig.bin', Buffer.from(SG.buffer));
fs.writeFileSync(base + '.n.bin', Buffer.from(NN.buffer));
fs.writeFileSync(base + '.mkt.bin', Buffer.from(MK.buffer));
console.log('saved', base, 'ms', Date.now() - t0, 'hold-to-end', JSON.stringify({mean: m[split].mean, cvar5: m[split].cvar5}));
