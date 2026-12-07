// r11 — 파는 법이 볼 수 있는 값(c.sig · c.n)의 나눔만 잰다(앞날 값 안 봄)
import {load, run} from '../engine.mjs';
load();
const S = [], N = [];
const rule = {init(c) { S.push(c.sig); N.push(c.n); }, see() { return {why: 'x'}; }};
run({rule, n: 50000, seed: 20261208, split: 'train'});
S.sort((a, b) => a - b); const q = p => S[Math.floor(p * (S.length - 1))];
console.log('sig q05', q(.05).toFixed(4), 'q25', q(.25).toFixed(4), 'q50', q(.5).toFixed(4), 'q75', q(.75).toFixed(4), 'q95', q(.95).toFixed(4));
const cnt = {}; for (const n of N) cnt[n] = (cnt[n] ?? 0) + 1; console.log('n', JSON.stringify(cnt));
