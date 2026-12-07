// r07 — 산 날 흔들림(sig) 나눔만 세어 봄(파는 법 init 에서 c.sig 만 적음)
import {load, run} from '../engine.mjs';
const [n = '50000', split = 'train'] = process.argv.slice(2);
load(); const s = [];
run({rule: {init(c) { s.push(c.sig); }, see() { return {why: 'x'}; }}, n: +n, seed: 20261208, split});
s.sort((a, b) => a - b); const q = p => (s[Math.floor(p * (s.length - 1))] * 100).toFixed(2);
console.log(split, 'n', s.length, 'p1', q(0.01), 'p10', q(0.1), 'p50', q(0.5), 'p90', q(0.9), 'p99', q(0.99), 'max', q(1), '>8%', s.filter(x => x > 0.08).length, '>10%', s.filter(x => x > 0.10).length, '>14%', s.filter(x => x > 0.14).length);
