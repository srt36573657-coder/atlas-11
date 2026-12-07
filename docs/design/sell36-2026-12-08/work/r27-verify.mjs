// r27 맞춤 셈이 엔진과 같은지 확인(같은 씨앗 1048576 · 앞 1만 길)
import {loadSet, quantiles, fit, evaluate, line} from './r27-dp.mjs';
const set = loadSet('work/r27-fit.bin');
const sigs = Array.from({length: set.N}, (_, i) => set.F[i * 8]);
const cfg = {gmin: -0.30, gw: 0.01, B: 90, minN: 100, kappa: 3, eta: -0.08, sigE: quantiles(sigs, 3).map(x => +x.toFixed(5)), xf: process.argv[2] || null, xE: process.argv[2] ? [0.02, 0.05] : undefined};
const f = fit(set, cfg);
console.log('in-memory 1만', line(evaluate(set, cfg, f.pol, f.M, [0, 10000])));
const {writeRule} = await import('./r27-dp.mjs');
writeRule('work/r27-vcand.mjs', cfg, f.pol, f.M, {id: 'r27v', name: 'v', idea: 'v', params: {}});
