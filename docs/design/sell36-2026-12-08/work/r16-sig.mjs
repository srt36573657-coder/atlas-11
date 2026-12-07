// r16 문서 확인용 — train 산 날의 하루 흔들림(σ = c.sig) 나눔만 잰다(파는 법에는 안 씀)
import {load, run} from '../engine.mjs';
load(); const S = [];
const rule = {meta: {id: 'sig'}, init(c) { S.push(c.sig); }, see() { return {why: 'x'}; }};
run({rule, n: 20000, seed: 20261208, split: 'train'});
S.sort((a, b) => a - b); const q = p => (S[Math.floor(p * (S.length - 1))] * 100).toFixed(2);
console.log('sig % · p10', q(0.1), 'p25', q(0.25), 'med', q(0.5), 'p75', q(0.75), 'p90', q(0.9), '· 9% / med =', (0.09 / S[Math.floor(S.length / 2)]).toFixed(2));
