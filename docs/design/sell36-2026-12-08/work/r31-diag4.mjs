// r31 살핌 4 — σ 바닥선 위에서 첫날 갈래가 얼마나 보태나(같은 길 · 엔진과 같은 셈 · train 5만 번)
import {buildCache, simulate} from './r31-cache.mjs';
import {make} from './r31-lab.mjs';
const K = buildCache(20261208, 50000, 'train');
const p = v => (v * 100).toFixed(2);
const show = (tag, P) => { const s = simulate(make(P), K).st; console.log(tag.padEnd(34), 'mean', p(s.mean), 'cvar5', p(s.cvar5), 'days', s.days, JSON.stringify(s.why)); return s; };
const base = {wx: 0.045, sy: null, wAct: ['sell'], nAct: ['hold']};
show('fixed 0.079 + weak4.5', {...base, L: 0.079});
for (const [a, b] of [[0.10, 0.6], [0.10, 0.8], [0.105, 0.8], [0.11, 1.0], [0.11, 1.2], [0.12, 1.4]]) show(`sig a${a} b${b} + weak4.5`, {...base, Lsig: {a, b, lo: 0.03, hi: 0.15}});
for (const [a, b] of [[0.10, 0.8], [0.105, 0.8], [0.11, 1.0]]) show(`sig a${a} b${b} (no weak)`, {wx: null, nAct: ['hold'], Lsig: {a, b, lo: 0.03, hi: 0.15}});
