// r18 — 산 뒤 며칠째에 하루 오름 · 큰 내림(장 끝 기준)이 어떻게 나뉘나(40장날 들고 있기로 · 파는 법 기록 칸만 씀)
import {load, run} from '../engine.mjs';
load();
const N = 41, cnt = new Float64Array(N), sum = new Float64Array(N), big = new Float64Array(N), bigS = new Float64Array(N), up1 = new Float64Array(N), up1n = new Float64Array(N);
let sig = 0, lastR = 0, d1 = 0;
const rule = {
  init(c) { sig = c.sig; },
  see(c, o) {
    if (o.j === 7) {
      const r = o.v / o.prev - 1; cnt[o.d]++; sum[o.d] += r; if (r < -2.5 * sig) { big[o.d]++; bigS[o.d] += r; }
      // 어제 장 끝이 산 값보다 위/아래일 때 오늘 오름
      const prevRel = o.prev / c.buy - 1; if (prevRel > 0) { up1[o.d] += r; up1n[o.d]++; }
    }
    return null;
  },
};
run({rule, n: 50000, seed: 20261208, split: 'train'});
for (let d = 1; d < N; d++) console.log(String(d).padStart(2), 'mean day r', (sum[d] / cnt[d] * 100).toFixed(3), 'P(<-2.5σ)', (big[d] / cnt[d] * 100).toFixed(2), 'avg big', big[d] ? (bigS[d] / big[d] * 100).toFixed(2) : '-', 'mean r if above buy', up1n[d] ? (up1[d] / up1n[d] * 100).toFixed(3) : '-', 'below', cnt[d] - up1n[d] ? ((sum[d] - up1[d]) / (cnt[d] - up1n[d]) * 100).toFixed(3) : '-');
