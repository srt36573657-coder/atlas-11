// r15 이어 들고 있을 값 살펴보기 — 바탕 법(손절 L · 40장날)을 따를 때, 장 끝 상태 X 에서 「지금 팔면」 바탕 법보다 얼마나 나은가
//   나음 = (오늘 장 끝 값 − 바탕 법이 결국 판 값) ÷ 산 값  · 플러스면 그 상태에서 파는 것이 평균을 올림
// 쓰는 법: node work/r15-cont.mjs [L=0.078]
import {loadCache} from './r15-fast.mjs';
const L = +(process.argv[2] ?? 0.078);
const K = loadCache(); const {N, H} = K.head;
const T = new Map(); // key → [합, 셈, 판 값이 바탕 법 꼬리(−9% 아래)였던 셈]
const add = (k, x, tail) => { let a = T.get(k); if (!a) T.set(k, a = [0, 0, 0]); a[0] += x; a[1]++; a[2] += tail; };
for (let i = 0; i < N; i++) {
  const buy = K.buy[i], stop = buy * (1 - L);
  // 바탕 법 판 때 · 값
  let ed = H, ej = 7, ev = K.V[(i * H + H - 1) * 8 + 7];
  outer: for (let d = 1; d <= H; d++) for (let j = 0; j < 8; j++) { const v = K.V[(i * H + d - 1) * 8 + j]; if (v <= stop) { ed = d; ej = j; ev = v; break outer; } }
  const rEnd = ev / buy - 1, tail = rEnd < -0.09 ? 1 : 0;
  let s = 0, sum = 0, se = 0, peakC = buy, prev = buy;
  for (let d = 1; d < ed || (d === ed && ej === 7 && false); d++) {
    if (d >= H) break;
    const cl = K.V[(i * H + d - 1) * 8 + 7], rs = Math.log(cl / prev), rm = K.MK[i * H + d];
    if (cl < prev) { s++; sum += (prev - cl) / buy; } else { s = 0; sum = 0; }
    if (rs - rm < 0) se++; else se = 0;
    if (cl > peakC) peakC = cl;
    const g = cl / buy - 1, dd = 1 - cl / peakC, x = (cl - ev) / buy;
    const side = g < 0 ? 'B' : 'A';
    const gb = g < -0.05 ? 'g<-5' : g < -0.02 ? 'g-5~-2' : g < 0 ? 'g-2~0' : g < 0.05 ? 'g0~5' : g < 0.15 ? 'g5~15' : 'g15+';
    const db = dd < 0.03 ? 'dd<3' : dd < 0.06 ? 'dd3~6' : dd < 0.10 ? 'dd6~10' : 'dd10+';
    const sb = Math.min(s, 6), seb = Math.min(se, 6);
    add('all', x, tail);
    add(`s=${sb} ${side}`, x, tail);
    add(`se=${seb} ${side}`, x, tail);
    add(`s=${sb} ${gb}`, x, tail);
    if (side === 'A') add(`s=${sb} ${db}`, x, tail);
    add(`day${d <= 5 ? '01-05' : d <= 10 ? '06-10' : d <= 20 ? '11-20' : '21-39'} s=${sb}`, x, tail);
    prev = cl;
  }
}
const keys = [...T.keys()].sort();
console.log(`바탕 법: 손절 ${L * 100}% · 40장날 — 칸: 지금 팔면 나음(프로) [셈] 꼬리몫`);
for (const k of keys) { const [a, n, t] = T.get(k); if (n < 300) continue; console.log(k.padEnd(22), (a / n * 100).toFixed(3).padStart(8), String(n).padStart(9), (t / n * 100).toFixed(1).padStart(6) + '%'); }
