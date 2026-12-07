// r31 살핌 7 — 비탈 가운데를 σ 두 칸으로(조용한 쪽 L_lo · 출렁이는 쪽 L_hi · 가름 s) — 같은 잣대에서 몫이 느나
import {buildCache, simulate} from './r31-cache.mjs';
import {make} from './r31-lab.mjs';
const K = buildCache(20261208, 50000, 'train');
const base = {ramp: {lo: 0.3, hi: 1.7}, wx: 0.045, wSig: 0.03, sy: null, wAct: ['sell'], sAct: ['sell'], nAct: ['hold'], hs: {cut: 0.06, act: 'close'}, tiers: [{sig: 0.05, wx: 0.015, sy: 0.05}], sigFirst: true};
const p = v => (v * 100).toFixed(2);
const run1 = (Llo, Lhi, s) => { const st = simulate(make({...base, L: Llo, Ltier: [{sig: s, L: Lhi}]}), K).st; console.log(`s ${s} Llo ${Llo} Lhi ${Lhi} | mean ${p(st.mean)} cvar ${p(st.cvar5)} days ${st.days}`); return st; };
for (const s of [0.04]) for (const [Llo, Lhi] of [[0.088, 0.088], [0.095, 0.075], [0.10, 0.07], [0.10, 0.075], [0.105, 0.065], [0.11, 0.06]]) run1(Llo, Lhi, s);
for (const s of [0.035, 0.045]) for (const [Llo, Lhi] of [[0.10, 0.07]]) run1(Llo, Lhi, s);
