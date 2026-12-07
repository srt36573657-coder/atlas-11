// r34 살펴보기(한 번만 · train 5만 번) — 팔지 않는 눈으로 b2 신호(정한 날 · 12프로 · 오른 뒤 5프로)가 처음 나온 때를 찾고
//   그 뒤 그날 장 끝 · 다음 날까지 값이 어떻게 갔는지 모음. 그리고 모든 날의 「9시 틈(어제 장 끝 → 9시)」과 「그 뒤 장 끝까지」 사이 관계.
//   규칙과 같은 것만 봄(o · c) — 엔진 속 값 · data.json 안 씀.
import {load, run} from '../engine.mjs';
const L = Math.log;
const gb = [-1e9, -2, -1.5, -1, -0.5, -0.25, 0, 0.25, 0.5, 1, 1.5, 2, 1e9];
const GB = gb.slice(1).map(() => ({n: 0, oc: 0, oc2: 0, j: Array(8).fill(0)}));
const binOf = z => { for (let i = 0; i < gb.length - 1; i++) if (z < gb[i + 1]) return i; return gb.length - 2; };
const OLS = Array.from({length: 7}, () => ({xx: [[0, 0, 0], [0, 0, 0], [0, 0, 0]], xy: [0, 0, 0], n: 0}));
const EV = [];
const P = {
  meta: {id: 'probe'},
  init(c) { c.st = {v: Array(8).fill(0), ev: null, done: false}; },
  see(c, o) {
    const s = c.st, sg = c.sig;
    if (o.j === 0) { s.open = o.v; s.g = L(o.v / o.prev); }
    s.v[o.j] = o.v;
    // b2 첫 신호 찾기(팔지 않음)
    if (!s.ev) {
      let ty = null;
      if (o.d >= c.n && o.j === 0) ty = 'd'; else if (o.v <= c.buy * 0.88) ty = 'c'; else if (c.peak > c.buy && o.v <= c.peak * 0.95) ty = 't';
      if (ty) s.ev = {ty, d: o.d, j: o.j, v: o.v, sig: sg, g: s.g, gz: s.g / sg, y: L(o.v / s.open), path: [], min: 0, max: 0, cl: [], n: c.n, buy: c.buy, peak: c.peak, prev: o.prev, dd: L(o.v / c.buy)};
    } else if (!s.done) {
      const e = s.ev;
      if (o.d === e.d) { e.path.push([o.j, L(o.v / e.v)]); e.min = Math.min(e.min, L(o.v / e.v)); e.max = Math.max(e.max, L(o.v / e.v)); }
      if (o.d === e.d + 1 && o.j === 0) e.nopen = L(o.v / e.v);
    }
    if (o.j === 7) {
      // 모든 날: 9시 틈 → 장 끝, 그리고 한 시간마다 → 장 끝
      const cl = o.v, z = s.g / sg, b = GB[binOf(z)];
      b.n++; const oc = cl / s.open - 1; b.oc += oc; b.oc2 += oc * oc; for (let j = 0; j < 8; j++) b.j[j] += s.v[j] / s.open - 1;
      for (let j = 0; j < 7; j++) { const X = [1, s.g / sg, L(s.v[j] / s.open) / sg], yv = L(cl / s.v[j]) / sg, R = OLS[j]; R.n++; for (let a = 0; a < 3; a++) { R.xy[a] += X[a] * yv; for (let q = 0; q < 3; q++) R.xx[a][q] += X[a] * X[q]; } }
      if (s.ev && !s.done) { const e = s.ev; e.cl.push(L(cl / e.v)); if (e.cl.length >= 6 || o.d === 40) { s.done = true; EV.push(e); } }
    }
    return null;
  },
};
load(); const t0 = Date.now(); run({rule: P, n: 50000, seed: 20261208, split: 'train'}); console.log('ms', Date.now() - t0, 'events', EV.length);
const f = x => (x * 100).toFixed(2);
console.log('\n[모든 날] 9시 틈(σ 단위) 칸 → 9시에서 장 끝까지 고른 몫(프로) · 9시 대비 한 시간마다 값(프로)');
GB.forEach((b, i) => { if (b.n) console.log(`${String(gb[i]).padStart(6)}~${String(gb[i + 1]).padEnd(6)} n ${String(b.n).padStart(7)} oc ${f(b.oc / b.n).padStart(6)} sd ${f(Math.sqrt(b.oc2 / b.n - (b.oc / b.n) ** 2)).padStart(6)} | ` + b.j.map(x => f(x / b.n).padStart(6)).join(' ')); });
const solve = (A, y) => { const M = A.map((r, i) => [...r, y[i]]); const n = 3; for (let i = 0; i < n; i++) { let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k; [M[i], M[p]] = [M[p], M[i]]; for (let k = 0; k < n; k++) if (k !== i) { const r = M[k][i] / M[i][i]; for (let q = i; q <= n; q++) M[k][q] -= r * M[i][q]; } } return M.map((r, i) => r[n] / r[i]); };
console.log('\n[모든 날] 남은 몫(때 → 장 끝, σ 단위) ≈ a + b·9시틈 + c·9시뒤움직임');
OLS.forEach((R, j) => { const b = solve(R.xx, R.xy); console.log('j', j, 'a', b[0].toFixed(4), 'b(틈)', b[1].toFixed(4), 'c(9시 뒤)', b[2].toFixed(4)); });
// 신호별
const grp = new Map();
for (const e of EV) { const k = e.ty + '@' + (e.j === 0 ? '9' : e.j === 7 ? 'C' : 'M'); if (!grp.has(k)) grp.set(k, []); grp.get(k).push(e); }
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * (s.length - 1)))]; };
console.log('\n[b2 첫 신호] 판 때 값 대비 → 그날 장 끝 · 다음 날 9시 · 장 끝 1~5날 뒤(고른 몫 프로, 단순 비율) · 그날 남은 때 가장 낮은 · 높은');
for (const [k, a] of [...grp.entries()].sort((x, y) => y[1].length - x[1].length)) {
  const mean = fn => { let s = 0, n = 0; for (const e of a) { const v = fn(e); if (v != null && Number.isFinite(v)) { s += v; n++; } } return n ? s / n : NaN; };
  const ex = x => x == null ? null : Math.exp(x) - 1;
  const c0 = a.map(e => ex(e.cl[0])).filter(v => v != null);
  console.log(k.padEnd(5), 'n', String(a.length).padStart(6), 'close0', f(mean(e => ex(e.cl[0]))), 'nopen', f(mean(e => ex(e.nopen))), 'cl1', f(mean(e => ex(e.cl[1]))), 'cl2', f(mean(e => ex(e.cl[2]))), 'cl5', f(mean(e => ex(e.cl[5]))), 'min', f(mean(e => ex(e.min))), 'max', f(mean(e => ex(e.max))),
    'close0 p5', f(q(c0, 0.05)), 'p50', f(q(c0, 0.5)), 'p95', f(q(c0, 0.95)), 'gz', mean(e => e.gz).toFixed(2), 'y/σ', mean(e => e.y / e.sig).toFixed(2), 'sig', f(mean(e => e.sig)));
  // 그날 한 시간마다 값(판 때 대비)
  const H = Array(8).fill(0), Hn = Array(8).fill(0); for (const e of a) for (const [j, x] of e.path) { H[j] += Math.exp(x) - 1; Hn[j]++; }
  console.log('      그날 때마다(판 때 대비)', H.map((x, j) => Hn[j] ? `${j}:${f(x / Hn[j])}(${Hn[j]})` : '').filter(Boolean).join(' '));
}
// 정한 날 9시: 틈 칸별로 9시 → 장 끝
const dA = grp.get('d@9') ?? []; const DB = gb.slice(1).map(() => ({n: 0, oc: 0, j: Array(8).fill(0), jn: Array(8).fill(0), cl1: 0}));
for (const e of dA) { const b = DB[binOf(e.gz)]; b.n++; b.oc += Math.exp(e.cl[0]) - 1; b.cl1 += e.cl[1] != null ? Math.exp(e.cl[1]) - 1 : 0; for (const [j, x] of e.path) { b.j[j] += Math.exp(x) - 1; b.jn[j]++; } }
console.log('\n[정한 날 9시] 틈(σ) 칸별 → 9시 대비 장 끝 · 다음 날 장 끝 · 때마다');
DB.forEach((b, i) => { if (b.n) console.log(`${String(gb[i]).padStart(6)}~${String(gb[i + 1]).padEnd(6)} n ${String(b.n).padStart(6)} close0 ${f(b.oc / b.n).padStart(6)} cl1 ${f(b.cl1 / b.n).padStart(6)} | ` + b.j.map((x, j) => b.jn[j] ? f(x / b.jn[j]).padStart(6) : '     -').join(' ')); });
// 오른 뒤 5프로(장 중): 9시 뒤 움직임(σ) 칸별
const tA = grp.get('t@M') ?? []; const yb = [-1e9, -3, -2, -1.5, -1, -0.5, 0, 1e9]; const TB = yb.slice(1).map(() => ({n: 0, c0: 0, c1: 0}));
for (const e of tA) { const z = e.y / e.sig; let i = 0; while (i < yb.length - 2 && z >= yb[i + 1]) i++; const b = TB[i]; b.n++; b.c0 += Math.exp(e.cl[0]) - 1; b.c1 += e.cl[1] != null ? Math.exp(e.cl[1]) - 1 : 0; }
console.log('\n[오른 뒤 5프로 · 장 중] 9시 뒤 움직임(σ) 칸별 → 판 때 대비 장 끝 · 다음 날 장 끝');
TB.forEach((b, i) => { if (b.n) console.log(`${String(yb[i]).padStart(6)}~${String(yb[i + 1]).padEnd(6)} n ${String(b.n).padStart(6)} close0 ${f(b.c0 / b.n).padStart(6)} cl1 ${f(b.c1 / b.n).padStart(6)}`); });
const t9 = grp.get('t@9') ?? []; const TB9 = gb.slice(1).map(() => ({n: 0, c0: 0, c1: 0}));
for (const e of t9) { const b = TB9[binOf(e.gz)]; b.n++; b.c0 += Math.exp(e.cl[0]) - 1; b.c1 += e.cl[1] != null ? Math.exp(e.cl[1]) - 1 : 0; }
console.log('\n[오른 뒤 5프로 · 9시] 틈(σ) 칸별 → 판 때 대비 장 끝 · 다음 날 장 끝');
TB9.forEach((b, i) => { if (b.n) console.log(`${String(gb[i]).padStart(6)}~${String(gb[i + 1]).padEnd(6)} n ${String(b.n).padStart(6)} close0 ${f(b.c0 / b.n).padStart(6)} cl1 ${f(b.c1 / b.n).padStart(6)}`); });
