// r10 — 산 날 흔들림(sig) 나눔 보기(train 5만 번 · 같은 씨앗)
import {load, run} from '../engine.mjs';
load();
const S = [];
const rule = {meta: {}, init(c) { S.push(c.sig); }, see() { return {why: 'x'}; }};
run({rule, n: 50000, seed: 20261208, split: 'train'});
S.sort((a, b) => a - b);
const q = x => (S[Math.floor(x * (S.length - 1))] * 100).toFixed(2);
console.log('sig quantiles % p5', q(0.05), 'p10', q(0.1), 'p25', q(0.25), 'p50', q(0.5), 'p75', q(0.75), 'p90', q(0.9), 'p95', q(0.95), 'p99', q(0.99));
