// r23 뒤 확인(고르는 데 안 씀 · 100만 번 뒤에 함): test 5만 번에서 마지막 법 vs 무너짐 팔기를 끈 것(손절 · 40장날 같음)
import {load, run} from '../engine.mjs';
import * as R from '../rules/r23.mjs';
load();
const P = R.meta.params;
const off = {meta: {id: 'r23-off'}, init() {}, see(c, o) { const L = Math.min(P.cutMax, Math.max(P.cutMin, P.cut - P.cutSig * (c.sig - P.sigMid))); return o.v <= c.buy * (1 - L) ? {why: 'c'} : null; }};
const p = x => (x * 100).toFixed(2);
for (const [nm, rule] of [['마지막 법', R], ['무너짐 팔기 끔', off]]) {
  const m = run({rule, n: 50000, seed: 20261208, split: 'test'}).test;
  console.log(nm.padEnd(10), 'test mean', p(m.mean), 'cvar5', p(m.cvar5), 'win', p(m.win), 'days', m.days, JSON.stringify(m.why));
}
