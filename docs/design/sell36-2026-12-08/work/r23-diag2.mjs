// r23 8단 — 재는 자 2: 큰 오름이 난 그때마다 「다음 날 9시 팔기」 − 「계속 들기(손절 8% 한 시간마다 · 40장날)」 차이(산술 · 산 값 대비)
// 엔진 run() 한 번(아무것도 안 팖 · train 5만 번 · seed 20261208) · 파는 법이 보는 값만 적는다
import {load, run} from '../engine.mjs';
load();
const N = 50000, H = 40, J = 8, COST = 0.0025, L = 0.08;
const P = new Float32Array(N * H * J), B = new Float64Array(N), SG = new Float32Array(N), MK = new Float32Array(N * (H + 1));
let i = -1;
const rule = { meta: {id: 'r23-diag2'}, init(c) { i++; B[i] = c.buy; SG[i] = c.sig; },
  see(c, o) { P[(i * H + o.d - 1) * J + o.j] = o.v; if (o.d === H && o.j === 7) for (let d = 0; d < c.mkt.length; d++) MK[i * (H + 1) + d] = c.mkt[d]; return null; } };
const t0 = Date.now();
const m = run({rule, n: N, seed: 20261208, split: 'train'});
const s = m.train, p = x => (x * 100).toFixed(2);
console.log('STEP8 hold40(재는 자) mean', p(s.mean), 'cvar5', p(s.cvar5), 'win', p(s.win), 'days', s.days, 'ms', Date.now() - t0);
const at = (k, d, j) => P[(k * H + d - 1) * J + j];
const cl = (k, d) => d === 0 ? B[k] : at(k, d, 7);
// 지금 법(손절만)으로 (d0, j0) 부터 계속 들면 판 값
function cont(k, d0, j0) { const lv = B[k] * (1 - L); for (let d = d0; d <= H; d++) for (let j = (d === d0 ? j0 : 0); j < J; j++) { const v = at(k, d, j); if (v <= lv) return v; } return at(k, H, 7); }
// 손절에 처음 닿은 때(날*8+j) — 그 앞까지만 살아 있음
const stopT = new Int32Array(N);
for (let k = 0; k < N; k++) { const lv = B[k] * (1 - L); let tt = 1e9; outer: for (let d = 1; d <= H; d++) for (let j = 0; j < J; j++) if (at(k, d, j) <= lv) { tt = d * 8 + j; break outer; } stopT[k] = tt; }
// 사건: d 날 장 끝이 어제보다 5% 넘게 오름 · 그때 살아 있음 · d <= 39
const E = []; // [k, d, r, sigMult, cum, xs, dlt, dltDelay2, dltDelay4, nextR]
for (let k = 0; k < N; k++) for (let d = 1; d <= H - 1; d++) {
  if (stopT[k] <= d * 8 + 7) break;
  const r = cl(k, d) / cl(k, d - 1) - 1; if (r < 0.05) continue;
  const vc = cont(k, d + 1, 0), vs = at(k, d + 1, 0);
  const dl = (vc - vs) / B[k];
  const dly = q => { const dd = d + 1 + q; if (dd > H) return dl; if (stopT[k] < dd * 8) return 0; return (vc - at(k, dd, 0)) / B[k]; };
  E.push([k, d, r, Math.log(1 + r) / SG[k], cl(k, d) / B[k] - 1, Math.log(1 + r) - MK[k * (H + 1) + d], dl, dly(2), dly(4), cl(k, d + 1) / cl(k, d) - 1]);
}
console.log('사건 수', E.length, '(5% 넘게 오른 날 · 살아 있을 때)');
function grp(name, f, bins) {
  const out = [];
  for (const [lo, hi] of bins) { let n = 0, a = 0, a2 = 0, a4 = 0, pos = 0; for (const e of E) { const x = f(e); if (x >= lo && x < hi) { n++; a += e[6]; a2 += e[7]; a4 += e[8]; if (e[6] > 0) pos++; } }
    out.push(`[${lo},${hi}) n${n} Δ${p(a / n)} (2날뒤${p(a2 / n)} 4날뒤${p(a4 / n)}) 계속이나음${(pos / n * 100).toFixed(0)}%`); }
  console.log(name + ':\n  ' + out.join('\n  '));
}
// Δ = 계속 들기 − 다음 날 9시 팔기(+ 면 파는 게 손해)
grp('오른 크기', e => e[2], [[0.05, 0.07], [0.07, 0.10], [0.10, 0.15], [0.15, 0.20], [0.20, 0.25], [0.25, 1]]);
grp('시그마 배', e => e[3], [[0, 2], [2, 3], [3, 4], [4, 5], [5, 7], [7, 99]]);
grp('번 몫(그날 장 끝)', e => e[4], [[-1, 0], [0, 0.1], [0.1, 0.2], [0.2, 0.3], [0.3, 0.5], [0.5, 9]]);
grp('며칠째', e => e[1], [[1, 4], [4, 10], [10, 20], [20, 30], [30, 40]]);
grp('시장보다 더(로그)', e => e[5], [[-1, 0.04], [0.04, 0.07], [0.07, 0.10], [0.10, 0.15], [0.15, 9]]);
grp('다음 날 흐름(장끝/장끝-1)', e => e[9], [[-1, -0.05], [-0.05, -0.02], [-0.02, 0], [0, 0.03], [0.03, 9]]);
grp('크기>=10% 의 번 몫', e => e[2] >= 0.10 ? e[4] : -9, [[-1, 0.1], [0.1, 0.3], [0.3, 0.5], [0.5, 9]]);
grp('번 몫>=30% 의 크기', e => e[4] >= 0.30 ? e[2] : -9, [[0.05, 0.10], [0.10, 0.20], [0.20, 1]]);
grp('며칠째>=30 의 크기', e => e[1] >= 30 ? e[2] : -9, [[0.05, 0.10], [0.10, 1]]);
// 「크게 오른 다음 날, 그 오름을 못 지키면(장 끝이 y 넘게 내리면) 그 장 끝에 판다」 — 그 사건에서 계속 들기 − 그 장 끝 팔기
for (const y of [0.03, 0.05, 0.08]) { let n = 0, a = 0; for (const e of E) { const [k, d] = e; if (d + 1 > H || e[9] > -y) continue; if (stopT[k] <= (d + 1) * 8 + 7) continue; const vc = cont(k, d + 2 <= H ? d + 2 : H, d + 2 <= H ? 0 : 7); n++; a += (vc - at(k, d + 1, 7)) / B[k]; } console.log(`못 지킴 y${y}: n${n} Δ(계속−그 장끝 팔기) ${p(a / n)}`); }
// 처음 맞는 큰 오름에서만 판다고 할 때 고른 몫에 주는 셈(5만 번 나눔) — 몇 갈래만
function first(name, cond) { let tot = 0, cnt = 0; const seen = new Set(); for (const e of E) { if (seen.has(e[0])) continue; if (!cond(e)) continue; seen.add(e[0]); tot += e[6]; cnt++; } console.log(`처음 사건에서 팔기 ${name}: 판 몫 ${(cnt / N * 100).toFixed(1)}% 고른 몫 바뀜 ${p(-tot / N)}`); }
first('7%', e => e[2] >= 0.07); first('15%', e => e[2] >= 0.15); first('25%', e => e[2] >= 0.25);
first('10%&번몫30%', e => e[2] >= 0.10 && e[4] >= 0.30); first('10%&번몫50%', e => e[2] >= 0.10 && e[4] >= 0.50);
first('7%&30날뒤', e => e[2] >= 0.07 && e[1] >= 30); first('시그마5', e => e[3] >= 5);
