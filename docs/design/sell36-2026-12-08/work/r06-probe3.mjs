// r06 들여다보기 3 — 바닥선만 둔 법으로 굴리며, 날마다 장 끝 때의 모습(높은 값에서 내려온 깊이 · 산 뒤 오름 · 며칠째)과
//   그 뒤 실제로 판 값까지의 오름(앞으로 오름)을 모아, 어떤 모습에서 팔면 고른 몫이 오르는지 본다(train 만)
import {load, one} from '../engine.mjs';
import {make} from './r06-lab.mjs';
const [js = '{"k":100,"floor":0.077}', n = '50000'] = process.argv.slice(2);
const D = load(); const pool = D.ep.train.map(e => [...e, 0]);
const base = make(JSON.parse(js)); let recs = [];
const rule = {meta: base.meta, init(c) { recs = []; base.init(c); }, see(c, o) { const s = base.see(c, o); if (!s && o.j === 7) { const pk = Math.max(c.st.pkC, o.v); recs.push([o.d, o.v, pk, c.buy, c.sig, c.n]); } return s; }};
const N = +n; const agg = new Map();
const add = (key, fwd) => { let a = agg.get(key); if (!a) agg.set(key, a = [0, 0, 0]); a[0]++; a[1] += fwd; a[2] += fwd < 0 ? 1 : 0; };
for (let i = 0; i < N; i++) {
  const x = one(rule, 20261208, i, pool, D.H); const exitV = recs.length ? recs[0][3] * (1 + x.r + D.cost) : 0;
  for (const [d, v, pk, buy, sig, nn] of recs) {
    if (d >= 40) continue;
    const dd = Math.log(pk / v) / sig, g = Math.log(v / buy) / sig, fwd = exitV / v - 1;
    const ddB = dd < 1 ? '0-1' : dd < 2 ? '1-2' : dd < 3 ? '2-3' : dd < 4 ? '3-4' : dd < 6 ? '4-6' : '6+';
    const gB = g < -1 ? 'g<-1' : g < 0 ? 'g-1..0' : g < 2 ? 'g0..2' : g < 4 ? 'g2..4' : g < 8 ? 'g4..8' : 'g8+';
    const dB = d < nn ? 'pre-n' : d < 15 ? 'n-14' : d < 25 ? '15-24' : '25-39';
    add(`${ddB}|${gB}`, fwd); add(`dd ${ddB}`, fwd); add(`g ${gB}`, fwd); add(`d ${dB}|dd ${ddB}`, fwd);
  }
}
const f = v => (v * 100).toFixed(2);
for (const [k, a] of [...agg.entries()].sort()) console.log(k.padEnd(22), 'n', String(a[0]).padStart(7), 'fwd', f(a[1] / a[0]).padStart(7), 'neg', f(a[2] / a[0]));
