// r31 살핌 3 — 둘째 날 꼴 · 첫날 움직임이 앞 흔들림을 알려 주나 · 약한 첫날 팔기를 넣으면 같은 잣대에서 몫이 느나(train 5만 번)
import {buildCache, simulate, line} from './r31-cache.mjs';
const K = buildCache(20261208, 50000, 'train');
const {n, CL, SIG} = K, H = 40;
const cl = (i, d) => CL[i * 41 + d] / CL[i * 41];
// 1) 둘째 날 장 끝 기준(산 값 대비 r2) → 2일 끝부터 그 뒤 몫
const E2 = [-1, -0.10, -0.07, -0.05, -0.03, -0.01, 0.01, 0.03, 0.05, 0.08, 0.12, 9];
console.log('== r2 갈래 · 몫 · 2일 끝→10/20/40일 끝');
for (let b = 0; b < E2.length - 1; b++) { let c = 0, s10 = 0, s20 = 0, s40 = 0; for (let i = 0; i < n; i++) { const x = cl(i, 2) - 1; if (!(x >= E2[b] && x < E2[b + 1])) continue; c++; const c2 = cl(i, 2); s10 += cl(i, 10) / c2 - 1; s20 += cl(i, 20) / c2 - 1; s40 += cl(i, 40) / c2 - 1; }
  console.log(`[${(E2[b] * 100).toFixed(0)},${(E2[b + 1] * 100).toFixed(0)}) ${(c / n * 100).toFixed(1)}% | 10d ${(s10 / c * 100).toFixed(2)} 20d ${(s20 / c * 100).toFixed(2)} 40d ${(s40 / c * 100).toFixed(2)}`); }
// 2) 첫날 z → 2~11일 하루 흔들림 ÷ σ , 2~11일 하루 −3σ 밑으로 빠진 날이 있었던 몫
const ZE = [-99, -2, -1, -0.5, 0, 0.5, 1, 2, 99];
console.log('\n== z1 갈래 · 2~11일 흔들림÷σ · −3σ 날 있음');
for (let b = 0; b < ZE.length - 1; b++) { let c = 0, sv = 0, cr = 0; for (let i = 0; i < n; i++) { const z = Math.log(cl(i, 1)) / SIG[i]; if (!(z >= ZE[b] && z < ZE[b + 1])) continue; c++; let q = 0, m = 0, crash = 0; for (let d = 2; d <= 11; d++) { const x = Math.log(cl(i, d) / cl(i, d - 1)); q += x * x; m += x; if (x < -3 * SIG[i]) crash = 1; } sv += Math.sqrt(Math.max(0, q / 10 - (m / 10) ** 2)) / SIG[i]; cr += crash; }
  console.log(`z[${ZE[b]},${ZE[b + 1]}) ${(c / n * 100).toFixed(1)}% | vol ratio ${(sv / c).toFixed(3)} | crash ${(cr / c * 100).toFixed(1)}%`); }
// 3) 바닥선 L + 첫날 장 끝 약하면 그 자리에서 팔기(x) — 같은 잣대(cvar −10.45)로 맞춘 고른 몫
const mk = (L, x, mode) => ({init(c) {}, see(c, o) {
  if (o.v <= c.buy * (1 - L)) return {why: 'c'};
  if (o.d === 1 && o.j === 7) { const r = o.v / c.buy - 1; const bad = mode === 'z' ? Math.log(o.v / c.buy) <= -x * c.sig : r <= -x; if (bad) return {why: 'w'}; }
  return null; }});
const Ls = [0.074, 0.078, 0.082, 0.086, 0.09, 0.095];
function frontier(x, mode) { const pts = Ls.map(L => { const s = simulate(mk(L, x, mode), K).st; return [L, s.mean, s.cvar5, s.days]; });
  let best = null; for (let k = 0; k < pts.length - 1; k++) { const [L0, m0, c0] = pts[k], [L1, m1, c1] = pts[k + 1]; if (c0 >= -0.1045 && c1 < -0.1045) { const t = (c0 + 0.1045) / (c0 - c1); best = [L0 + t * (L1 - L0), m0 + t * (m1 - m0)]; } }
  return {pts: pts.map(p => `${p[0]}:${(p[1] * 100).toFixed(2)}/${(p[2] * 100).toFixed(2)}`).join(' '), best}; }
console.log('\n== 바닥선 + 약한 첫날 팔기 (x · L:mean/cvar … · 잣대 −10.45 에 맞춘 L · mean)');
for (const [x, mode] of [[9, 'r'], [0.06, 'r'], [0.05, 'r'], [0.045, 'r'], [0.04, 'r'], [0.035, 'r'], [0.03, 'r'], [2.0, 'z'], [1.5, 'z'], [1.25, 'z'], [1.0, 'z']]) { const f = frontier(x, mode); console.log(mode, x, '|', f.pts, '| best', f.best ? `L ${f.best[0].toFixed(4)} mean ${(f.best[1] * 100).toFixed(3)}` : '-'); }
