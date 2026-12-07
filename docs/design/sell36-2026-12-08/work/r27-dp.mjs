// r27 가장 좋은 멈춤 — 뒤에서부터 셈(동적 계획 · Longstaff–Schwartz 꼴) 거들개
//   맞추기 길(train · 다른 씨앗)을 읽어 칸마다 「지금 팔기 vs 더 들고 가기」를 견주어 팔 칸 표를 만든다.
//   벌점 u(r) = r − κ·max(0, η − r) — 가장 나쁜 5프로(cvar5)를 지키게 하는 라그랑주 꼴(Rockafellar–Uryasev)
import fs from 'node:fs';
export const COST = 0.0025, T = 320;

export function loadSet(f) {
  const raw = fs.readFileSync(f); const b = new Uint8Array(raw.length); b.set(raw); // 4바이트 줄맞춤
  const dv = new DataView(b.buffer); const N = dv.getUint32(0, true), TT = dv.getUint32(4, true);
  let off = 16; const G = new Float32Array(b.buffer, off, N * TT); off += N * TT * 4;
  const MK = new Float32Array(b.buffer, off, N * 40); off += N * 40 * 4; const F = new Float32Array(b.buffer, off, N * 8); off += N * 8 * 4;
  const F2 = b.length >= off + N * 32 ? new Float32Array(b.buffer, off, N * 8) : null;
  return {N, G, MK, F, F2};
}
export function quantiles(arr, S) { const a = Float64Array.from(arr).sort(); return Array.from({length: S - 1}, (_, q) => a[Math.floor((q + 1) / S * a.length)]); }
export const bucket = (x, edges) => { let s = 0; while (s < edges.length && x >= edges[s]) s++; return s; };

// 덧칸 값 — 그 때 꾀가 아는 것만(rule 파일 see 와 똑같이 셈)
//   dd: 산 뒤 가장 높았던 값에서 내려온 몫 · gap: 어제 장 끝 대비 지금 · opn: 오늘 9시 대비 지금 · run: 어제 장 끝이 장 끝 높은 값에서 내려온 몫
export function makeCI(set, cfg) {
  const {N, G, F} = set, S = cfg.sigE.length + 1, X = cfg.xf ? cfg.xE.length + 1 : 1, B = cfg.B, NC = S * X * B;
  if (NC > 65535) throw new Error('칸이 너무 많음');
  const CI = new Uint16Array(N * T), gmin = cfg.gmin, gw = cfg.gw, xf = cfg.xf, xE = cfg.xE ?? [];
  for (let i = 0; i < N; i++) {
    const base = i * T, sg = F[i * 8], s = bucket(sg, cfg.sigE), isg = cfg.zs ? 1 / sg : 1;
    let pk = 0, cpk = 0;
    for (let k = 0; k < T; k++) {
      const g = G[base + k], d0 = Math.floor(k / 8), j = k % 8; let x = 0;
      if (xf === 'dd') x = pk - g;
      else if (xf === 'gap') x = g - (d0 >= 1 ? G[base + d0 * 8 - 1] : 0);
      else if (xf === 'opn') x = g - G[base + d0 * 8];
      else if (xf === 'run') x = d0 >= 1 ? cpk - G[base + d0 * 8 - 1] : 0;
      let b = Math.floor((g * isg - gmin) / gw); b = b < 0 ? 0 : b >= B ? B - 1 : b;
      CI[base + k] = (s * X + (X > 1 ? bucket(x, xE) : 0)) * B + b;
      if (g > pk) pk = g;
      if (j === 7 && g > cpk) cpk = g;
    }
  }
  return {CI, S, X, B, NC};
}

const mkU = cfg => { const K = cfg.kappa ?? 0, E = cfg.eta ?? -1, P2 = cfg.k2 ?? 0; return r => { const s = E - r; return s > 0 ? r - K * s - P2 * s * s : r; }; };
export const allIdx = n => Int32Array.from({length: n}, (_, i) => i);

// 뒤에서부터 셈 — idx 길로 표를 맞춘다
export function fit(set, cfg, C, idx) {
  const {G} = set, {CI, NC, B} = C, U = mkU(cfg), n = idx.length;
  const pol = new Uint8Array(T * NC);
  const pay = new Float64Array(n), imm = new Float64Array(n);
  for (let q = 0; q < n; q++) pay[q] = U(Math.exp(G[idx[q] * T + T - 1]) - 1 - COST);
  const sC = new Float64Array(NC), sI = new Float64Array(NC), cn = new Float64Array(NC);
  const minN = cfg.minN ?? 100, mg = cfg.margin ?? 0, slots = cfg.slots ?? null, tw = cfg.tw ?? 0;
  // tw > 0 : 같은 때(j)의 뒤 tw 날 이득(지금 팔기 − 더 들기)을 함께 보태 고르게(시간 고르기)
  const hist = tw > 0 ? Array.from({length: 8}, () => []) : null;
  for (let k = T - 2; k >= 0; k--) {
    if (slots && !slots.includes(k % 8)) continue;
    sC.fill(0); sI.fill(0); cn.fill(0);
    for (let q = 0; q < n; q++) { const i = idx[q], g = G[i * T + k], c = CI[i * T + k], u = U(Math.exp(g) - 1 - COST); imm[q] = u; cn[c]++; sC[c] += pay[q]; sI[c] += u; }
    let A = sI, Pp = sC, Cn = cn;
    if (hist) { // 지난(더 뒤) 날 같은 때 통계를 무게 반으로 보탬
      const h = hist[k % 8]; A = Float64Array.from(sI); Pp = Float64Array.from(sC); Cn = Float64Array.from(cn);
      for (let r = 0; r < h.length; r++) { const wgt = cfg.twW ?? 0.5; for (let c = 0; c < NC; c++) { A[c] += wgt * h[r][0][c]; Pp[c] += wgt * h[r][1][c]; Cn[c] += wgt * h[r][2][c]; } }
      h.unshift([Float64Array.from(sI), Float64Array.from(sC), Float64Array.from(cn)]); if (h.length > tw) h.pop();
    }
    const base = k * NC;
    for (let c0 = 0; c0 < NC; c0 += B) for (let b = 0; b < B; b++) {
      let a = A[c0 + b], p = Pp[c0 + b], m = Cn[c0 + b];
      if (cn[c0 + b] < 1) continue;
      for (let w = 1; m < minN && w < B; w++) { // 적으면 옆 칸을 보탠다
        if (b - w >= 0) { a += A[c0 + b - w]; p += Pp[c0 + b - w]; m += Cn[c0 + b - w]; }
        if (b + w < B) { a += A[c0 + b + w]; p += Pp[c0 + b + w]; m += Cn[c0 + b + w]; }
      }
      if ((a - p) / m > mg) pol[base + c0 + b] = 1;
    }
    for (let q = 0; q < n; q++) if (pol[base + CI[idx[q] * T + k]]) pay[q] = imm[q];
  }
  return pol;
}

// 표대로 팔아 보기(엔진과 같은 셈 — 다 팔기만) → 늘고 준 몫들
export function simulate(set, C, pol, idx) {
  const {G} = set, {CI, NC} = C, n = idx.length, rs = new Float64Array(n), ds = new Float64Array(n);
  for (let q = 0; q < n; q++) {
    const i = idx[q]; let k = 0; for (; k < T - 1; k++) if (pol[k * NC + CI[i * T + k]]) break;
    rs[q] = Math.exp(G[i * T + k]) - 1 - COST; ds[q] = Math.floor(k / 8) + 1;
  }
  return {rs, ds};
}
export function stats(rs, ds) {
  const n = rs.length; let s = 0, sd = 0, win = 0; for (let q = 0; q < n; q++) { s += rs[q]; sd += ds[q]; if (rs[q] > 0) win++; }
  const so = Float64Array.from(rs).sort(), k5 = Math.max(1, Math.floor(n * 0.05)); let cv = 0; for (let i = 0; i < k5; i++) cv += so[i];
  return {n, mean: s / n, cvar5: cv / k5, win: win / n, days: sd / n, med: so[Math.floor(0.5 * (n - 1))], p5: so[Math.floor(0.05 * (n - 1))]};
}
export const evaluate = (set, C, pol, idx) => { const {rs, ds} = simulate(set, C, pol, idx); return stats(rs, ds); };

// 때 덩이 교차 검증 — 산 날 차례로 F 덩이로 자르고, 맞출 때는 그 덩이와 앞뒤 purge 날을 뺀다 → 남긴 덩이 길에서 잰 몫을 모아 셈
export function cv(set, cfg, C, ord, F = 4, purge = 40) {
  let mx = 0; for (let i = 0; i < set.N; i++) if (ord[i] > mx) mx = ord[i];
  const L = mx + 1, R = [], Dd = [];
  for (let f = 0; f < F; f++) {
    const lo = Math.floor(f * L / F), hi = Math.floor((f + 1) * L / F) - 1, tr = [], te = [];
    for (let i = 0; i < set.N; i++) { const o = ord[i]; if (o >= lo && o <= hi) te.push(i); else if (o < lo - purge || o > hi + purge) tr.push(i); }
    const pol = fit(set, cfg, C, Int32Array.from(tr)); const {rs, ds} = simulate(set, C, pol, Int32Array.from(te)); R.push(...rs); Dd.push(...ds);
  }
  return stats(Float64Array.from(R), Float64Array.from(Dd));
}
export const P = x => (x * 100).toFixed(2);
export const line = m => `mean ${P(m.mean)} cvar5 ${P(m.cvar5)} win ${P(m.win)} days ${m.days.toFixed(2)}`;

// 표를 꾀 파일로 굳힌다(16진 줄 · 칸마다 1 = 판다) — 꾀 파일은 Math 만 쓴다
export function writeRule(file, cfg, pol, C, meta) {
  const {NC, B, X} = C, rows = [];
  const hexRow = base => { let h = ''; for (let b = 0; b < B; b += 4) { let v = 0; for (let q = 0; q < 4; q++) if (b + q < B && pol[base + b + q]) v |= 1 << q; h += v.toString(16); } return h; };
  for (let k = 0; k < T; k++) for (let c0 = 0; c0 < NC; c0 += B) rows.push(hexRow(k * NC + c0));
  const dict = [], ix = new Map(), seq = [];
  for (const r of rows) { if (!ix.has(r)) { ix.set(r, dict.length); dict.push(r); } seq.push(ix.get(r)); }
  const W = Math.ceil(B / 4);
  const src = `// r27 가장 좋은 멈춤(뒤에서부터 셈) — train 길로 칸마다 「지금 팔기 vs 더 들고 가기」를 견준 표(work/r27-*.mjs 로 만듦)
//   칸 = 며칠째·때(320) × 흔들림 칸 × 덧칸 × 번 몫 칸 · 표 1 = 판다 · 40장날 장 끝은 엔진이 판다
export const meta = ${JSON.stringify(meta)};
const SIGE = ${JSON.stringify(cfg.sigE)}, XE = ${JSON.stringify(cfg.xE ?? [])}, XF = ${JSON.stringify(cfg.xf ?? null)}, GMIN = ${cfg.gmin}, GW = ${cfg.gw}, B = ${B}, ZS = ${cfg.zs ? 1 : 0}, W = ${W}, NC = ${NC}, X = ${X};
const DICT = ${JSON.stringify(dict)};
const SEQ = ${JSON.stringify(seq.join(','))};
const TAB = new Uint8Array(${T} * NC);
{ const s = SEQ.split(','); for (let r = 0; r < s.length; r++) { const h = DICT[+s[r]]; for (let q = 0; q < W; q++) { const v = parseInt(h[q], 16); for (let t = 0; t < 4; t++) if (q * 4 + t < B && (v >> t) & 1) TAB[r * B + q * 4 + t] = 1; } } }
const bk = (x, e) => { let s = 0; while (s < e.length && x >= e[s]) s++; return s; };
export function init(c) { c.st.s = bk(c.sig, SIGE); c.st.cpk = 0; }
export function see(c, o) {
  const k = (o.d - 1) * 8 + o.j, g = Math.log(o.v / c.buy), st = c.st;
  if (o.j === 0 && o.d >= 2) { const y = Math.log(o.prev / c.buy); if (y > st.cpk) st.cpk = y; }
  let x = 0;
  if (XF === 'dd') x = Math.log(c.peak / c.buy) - g;
  else if (XF === 'gap') x = g - Math.log(o.prev / c.buy);
  else if (XF === 'opn') x = o.j === 0 ? 0 : g - Math.log(st.op / c.buy);
  else if (XF === 'run') x = o.d >= 2 ? st.cpk - Math.log(o.prev / c.buy) : 0;
  if (o.j === 0) st.op = o.v;
  const z = ZS ? g / c.sig : g; let b = Math.floor((z - GMIN) / GW); b = b < 0 ? 0 : b >= B ? B - 1 : b;
  const cell = (st.s * X + (X > 1 ? bk(x, XE) : 0)) * B + b;
  return TAB[k * NC + cell] ? {why: g < 0 ? 'L' : 'W'} : null;
}
`;
  fs.writeFileSync(file, src);
  return {dict: dict.length, bytes: src.length};
}

// ── 문턱 꼴: 칸마다 낱낱이 고르지 않고 「번 몫 ≤ 문턱 L(때, 흔들림 칸)이면 판다」만 허락(아래로 갈수록 팜 · 고르기 수를 줄여 덜 외움)
//   뒤에서부터: 때마다 흔들림 칸별로 길을 번 몫 차례로 놓고 Σ(지금 팔기 − 더 들기)가 가장 큰 자리를 문턱으로
export function fitThr(set, cfg, idx) {
  const {G, F} = set, U = mkU(cfg), n = idx.length, sigE = cfg.sigE, S = sigE.length + 1;
  const lo = cfg.tlo ?? -0.30, w = cfg.tgw ?? 0.0025, NB = Math.round(((cfg.thi ?? 0.30) - lo) / w) + 1;
  const L = new Float64Array(T * S).fill(-Infinity);
  const pay = new Float64Array(n), imm = new Float64Array(n), z = new Float64Array(n), sb = new Uint8Array(n), zf = new Float64Array(n);
  for (let q = 0; q < n; q++) { const i = idx[q]; sb[q] = bucket(F[i * 8], sigE); zf[q] = cfg.zs ? 1 / F[i * 8] : 1; pay[q] = U(Math.exp(G[i * T + T - 1]) - 1 - COST); }
  const acc = new Float64Array(S * NB), cnt = new Float64Array(S * NB), tot = new Float64Array(S);
  const slots = cfg.slots ?? null, mg = cfg.margin ?? 0, minSold = cfg.minSold ?? 0, cap = cfg.cap ?? Infinity;
  for (let k = T - 2; k >= 0; k--) {
    if (slots && !slots.includes(k % 8)) continue;
    acc.fill(0); cnt.fill(0); tot.fill(0);
    for (let q = 0; q < n; q++) {
      const i = idx[q], g = G[i * T + k], zz = g * zf[q]; const u = U(Math.exp(g) - 1 - COST); imm[q] = u; z[q] = zz;
      let m = Math.ceil((zz - lo) / w - 1e-9); m = m < 0 ? 0 : m >= NB ? NB - 1 : m; acc[sb[q] * NB + m] += u - pay[q]; cnt[sb[q] * NB + m]++; tot[sb[q]]++;
    }
    for (let s = 0; s < S; s++) {
      let cum = 0, cc = 0, best = 0, bm = -1;
      for (let m = 0; m < NB; m++) { cum += acc[s * NB + m]; cc += cnt[s * NB + m]; if (lo + w * m > cap) break; if (cc >= minSold && cum - mg * tot[s] > best) { best = cum - mg * tot[s]; bm = m; } }
      L[k * S + s] = bm < 0 ? -Infinity : lo + w * bm;
    }
    for (let q = 0; q < n; q++) if (z[q] <= L[k * S + sb[q]] + 1e-12) pay[q] = imm[q];
  }
  return {L, S};
}
export function simThr(set, cfg, th, idx) {
  const {G, F} = set, {L, S} = th, n = idx.length, rs = new Float64Array(n), ds = new Float64Array(n);
  for (let q = 0; q < n; q++) {
    const i = idx[q], s = bucket(F[i * 8], cfg.sigE), zf = cfg.zs ? 1 / F[i * 8] : 1; let k = 0;
    for (; k < T - 1; k++) if (G[i * T + k] * zf <= L[k * S + s] + 1e-12) break;
    rs[q] = Math.exp(G[i * T + k]) - 1 - COST; ds[q] = Math.floor(k / 8) + 1;
  }
  return {rs, ds};
}
export function cvThr(set, cfg, ord, F = 4, purge = 40, fitf = fitThr, simf = simThr) {
  let mx = 0; for (let i = 0; i < set.N; i++) if (ord[i] > mx) mx = ord[i];
  const Lr = mx + 1, R = [], Dd = [];
  for (let f = 0; f < F; f++) {
    const lo = Math.floor(f * Lr / F), hi = Math.floor((f + 1) * Lr / F) - 1, tr = [], te = [];
    for (let i = 0; i < set.N; i++) { const o = ord[i]; if (o >= lo && o <= hi) te.push(i); else if (o < lo - purge || o > hi + purge) tr.push(i); }
    const th = fitf(set, cfg, Int32Array.from(tr)); const {rs, ds} = simf(set, cfg, th, Int32Array.from(te)); R.push(...rs); Dd.push(...ds);
  }
  return stats(Float64Array.from(R), Float64Array.from(Dd));
}
// 문턱 표를 꾀 파일로(때 320 × 흔들림 칸 · 숫자는 번 몫 로그 · −9 = 안 팖)
export function writeRuleThr(file, cfg, th, meta) {
  const {L, S} = th, rows = [];
  for (let k = 0; k < T; k++) { const r = []; for (let s = 0; s < S; s++) { const v = L[k * S + s]; r.push(Number.isFinite(v) ? +v.toFixed(5) : -1e9); } rows.push(r); }
  const src = `// r27 가장 좋은 멈춤(뒤에서부터 셈) — train 길로 때마다 「지금 팔기 vs 더 들고 가기」를 견주어 고른 문턱 표(work/r27-*.mjs 로 만듦)
//   번 몫(로그${cfg.zs ? ' ÷ 흔들림' : ''})이 문턱 이하이면 판다 · 문턱 = LT[(며칠째−1)×8 + 때][흔들림 칸] · −9 = 그때는 안 팖 · 40장날 장 끝은 엔진이 판다
export const meta = ${JSON.stringify(meta)};
const SIGE = ${JSON.stringify(cfg.sigE)}, ZS = ${cfg.zs ? 1 : 0};
const LT = ${JSON.stringify(rows)};
const bk = (x, e) => { let s = 0; while (s < e.length && x >= e[s]) s++; return s; };
export function init(c) { c.st.s = bk(c.sig, SIGE); }
export function see(c, o) {
  const g = Math.log(o.v / c.buy), z = ZS ? g / c.sig : g;
  return z <= LT[(o.d - 1) * 8 + o.j][c.st.s] + 1e-12 ? {why: g < 0 ? 'L' : 'W'} : null;
}
`;
  fs.writeFileSync(file, src); return {bytes: src.length};
}

// ── 덩이 문턱 꼴: 며칠씩 묶은 덩이마다 흔들림 칸별로 문턱 하나(때마다 낱낱이 고르면 외우므로) · 뒤 덩이부터 앞으로
//   덩이 안에서 길마다 「문턱 L 이면 언제 처음 닿나」를 한 번 훑어 모든 L 의 값을 한꺼번에 셈(처음 닿기 · 차분 배열)
//   여러 몫(tranche): 몫 m 은 다른 몫들이 낸 몫(off)을 더한 「모두의 늘고 준 몫」에 벌점을 매겨 맞춘다(돌아가며 맞추기)
export const blockStarts = cfg => { if (cfg.bEdges) return [...cfg.bEdges, 41]; const bl = cfg.bl ?? 5, a = []; for (let d = 1; d <= 40; d += bl) a.push(d); a.push(41); return a; };
// 덩이 첫 때에 아는 것으로 칸(상태) 정하기: 흔들림 칸 × (어제 장 끝 번 몫 칸) × (산 뒤 시장 오름 칸) × (산 뒤 흔들림 ÷ 산 앞 흔들림 칸)
// 산 날에 아는 것(덧칸 a · b): f = 2 20날 오름 · 3 5날 오름 · 4 1날 오름 · 5 60날 높은 값과의 거리(로그)
export function stateSpec(cfg) { const sx = cfg.sx ?? {}, S = (cfg.sigE.length + 1) * ((sx.a?.e.length ?? 0) + 1) * ((sx.b?.e.length ?? 0) + 1) * ((sx.c?.e.length ?? 0) + 1), GB = (sx.g?.length ?? 0) + 1, MB = (sx.m?.length ?? 0) + 1, VB = (sx.v?.length ?? 0) + 1; return {S, GB, MB, VB, NS: S * GB * MB * VB}; }
export function stateAt(set, cfg, i, d0, sp) {
  const {G, F, MK} = set, sx = cfg.sx ?? {}, sg = F[i * 8]; let st = bucket(sg, cfg.sigE);
  const fv = f => f < 8 ? F[i * 8 + f] : set.F2[i * 8 + f - 8];
  if (sx.a) st = st * (sx.a.e.length + 1) + bucket(fv(sx.a.f), sx.a.e);
  if (sx.b) st = st * (sx.b.e.length + 1) + bucket(fv(sx.b.f), sx.b.e);
  if (sx.c) st = st * (sx.c.e.length + 1) + bucket(fv(sx.c.f), sx.c.e);
  if (sp.GB > 1) { const g0 = d0 >= 2 ? G[i * T + (d0 - 1) * 8 - 1] : 0; st = st * sp.GB + bucket(g0, sx.g); } else st = st * 1;
  if (sp.MB > 1) { let m = 0; for (let q = 1; q <= d0 - 1; q++) m += MK[i * 40 + q]; st = st * sp.MB + bucket(m, sx.m); }
  if (sp.VB > 1) { let rv = 1; if (d0 - 1 >= 3) { let s1 = 0, s2 = 0, nn = 0, pv = 0; for (let q = 1; q <= d0 - 1; q++) { const c = G[i * T + q * 8 - 1], x = c - pv; pv = c; s1 += x; s2 += x * x; nn++; } rv = Math.sqrt(Math.max(0, s2 / nn - (s1 / nn) ** 2)) / sg; } st = st * sp.VB + bucket(rv, sx.v); }
  return st;
}
export function fitBlk(set, cfg, idx, opt = {}) {
  const {G, F} = set, n = idx.length, sp = stateSpec(cfg), NS = sp.NS, bs = blockStarts(cfg), NBK = bs.length - 1;
  const lo = cfg.tlo ?? -0.30, w = cfg.tgw ?? 0.0025, cap = Math.min(cfg.cap ?? 0.30, 0.30), NB = Math.floor((cap - lo) / w + 1e-9) + 1;
  const K = cfg.kappa ?? 0, E = cfg.eta ?? -1, P2 = cfg.k2 ?? 0, wt = opt.w ?? 1, off = opt.off ?? null;
  const U = (r, q) => { const t = wt * r + (off ? off[q] : 0), s = E - t; return s > 0 ? t - K * s - P2 * s * s : t; };
  const zf = new Float64Array(n), pay = new Float64Array(n), sq = new Int32Array(n);
  for (let q = 0; q < n; q++) { const i = idx[q]; zf[q] = cfg.zs ? 1 / F[i * 8] : 1; pay[q] = U(Math.exp(G[i * T + T - 1]) - 1 - COST, q); }
  const L = new Float64Array(NBK * NS).fill(-Infinity), dO = cfg.dOpen ?? 0, slots = cfg.slots ?? null, mg = cfg.margin ?? 0, minS = cfg.minS ?? 0;
  const diff = new Float64Array(NS * (NB + 1)), base0 = new Float64Array(NS), cnt = new Float64Array(NS);
  const ceilB = x => Math.ceil(x - 1e-9);
  for (let bk = NBK - 1; bk >= 0; bk--) {
    const k0 = (bs[bk] - 1) * 8, k1 = Math.min((bs[bk + 1] - 1) * 8, T - 1);
    diff.fill(0); base0.fill(0); cnt.fill(0);
    for (let q = 0; q < n; q++) {
      const i = idx[q], s = stateAt(set, cfg, i, bs[bk], sp), o = s * (NB + 1); sq[q] = s; let mn = Infinity; base0[s] += pay[q]; cnt[s]++;
      for (let k = k0; k < k1; k++) {
        if (slots && !slots.includes(k % 8)) continue;
        const g = G[i * T + k], z = g * zf[q] + (k % 8 === 0 ? dO : 0);
        if (z < mn) { let a = ceilB((z - lo) / w); if (a < 0) a = 0; let b = mn === Infinity ? NB : ceilB((mn - lo) / w); if (b > NB) b = NB;
          if (a < b) { const u = U(Math.exp(g) - 1 - COST, q); diff[o + a] += u; diff[o + b] -= u; } mn = z; }
      }
      let b = mn === Infinity ? NB : ceilB((mn - lo) / w); if (b > NB) b = NB; if (b > 0) { diff[o] += pay[q]; diff[o + b] -= pay[q]; }
    }
    const tau = cfg.shrink ?? 0, nPar = cfg.sigE.length + 1, per = NS / nPar; // 어버이 = 흔들림 칸만
    let PC = null, PN = null, P0 = null;
    if (tau > 0 && per > 1) { // 줄여 맞추기: 덧칸이 있으면 같은 흔들림 칸(어버이) 전체의 곡선 쪽으로 당김
      PC = new Float64Array(nPar * NB); PN = new Float64Array(nPar); P0 = new Float64Array(nPar);
      for (let s = 0; s < NS; s++) { const pa = Math.floor(s / per), o = s * (NB + 1); let acc = 0; for (let m = 0; m < NB; m++) { acc += diff[o + m]; PC[pa * NB + m] += acc; } PN[pa] += cnt[s]; P0[pa] += base0[s]; }
    }
    for (let s = 0; s < NS; s++) { const pa = Math.floor(s / per), wq = PC && PN[pa] > 0 ? tau * cnt[s] / PN[pa] : 0;
      let acc = 0, best = cfg.force ? -Infinity : base0[s] + mg * cnt[s] + (wq ? wq * P0[pa] : 0), bm = -1; const o = s * (NB + 1);
      if (cnt[s] < minS && cfg.fill != null) { L[bk * NS + s] = cfg.fill; continue; }
      for (let m = 0; m < NB; m++) { acc += diff[o + m]; const v = acc + (wq ? wq * PC[pa * NB + m] : 0); if (v > best) { best = v; bm = m; } }
      L[bk * NS + s] = bm < 0 ? -Infinity : lo + w * bm; }
    for (let q = 0; q < n; q++) { const i = idx[q], Lq = L[bk * NS + sq[q]]; if (Lq === -Infinity) continue;
      for (let k = k0; k < k1; k++) { if (slots && !slots.includes(k % 8)) continue; const g = G[i * T + k], z = g * zf[q] + (k % 8 === 0 ? dO : 0); if (z <= Lq + 1e-12) { pay[q] = U(Math.exp(g) - 1 - COST, q); break; } } }
  }
  return {L, S: NS, bs};
}
// 한 몫 덩이 문턱으로 팔아 보기 → 몫의 늘고 준 몫과 판 날
export function simBlk1(set, cfg, th, idx, rs, ds) {
  const {G, F} = set, {L, S, bs} = th, n = idx.length, dO = cfg.dOpen ?? 0, slots = cfg.slots ?? null, sp = stateSpec(cfg);
  const bOf = new Int32Array(41); for (let b = 0; b < bs.length - 1; b++) for (let d = bs[b]; d < bs[b + 1]; d++) bOf[d] = b;
  for (let q = 0; q < n; q++) {
    const i = idx[q], zf = cfg.zs ? 1 / F[i * 8] : 1; let k = 0, cb = -1, s = 0;
    for (; k < T - 1; k++) { const d = Math.floor(k / 8) + 1, b = bOf[d]; if (b !== cb) { cb = b; s = stateAt(set, cfg, i, bs[b], sp); }
      if (slots && !slots.includes(k % 8)) continue; const z = G[i * T + k] * zf + (k % 8 === 0 ? dO : 0); if (z <= L[b * S + s] + 1e-12) break; }
    rs[q] = Math.exp(G[i * T + k]) - 1 - COST; ds[q] = Math.floor(k / 8) + 1;
  }
}
// 여러 몫: pols = [{L,S,bs,cfg}], ws = 무게 → 모두의 늘고 준 몫
export function simMulti(set, pols, ws, idx) {
  const n = idx.length, rs = new Float64Array(n), ds = new Float64Array(n), r1 = new Float64Array(n), d1 = new Float64Array(n);
  pols.forEach((p, m) => { simBlk1(set, p.cfg, p, idx, r1, d1); for (let q = 0; q < n; q++) { rs[q] += ws[m] * r1[q]; ds[q] += ws[m] * d1[q]; } });
  return {rs, ds};
}
// 돌아가며 맞추기: M 몫 · 처음엔 몫마다 따로(η 를 조금씩 달리해 갈라 놓음) → 다른 몫을 고정하고 한 몫씩 같은 벌점(모두의 몫)으로 다시 맞춤
export function fitMulti(set, cfg, idx) {
  const n = idx.length, M = cfg.M ?? 1, ws = cfg.ws ?? Array(M).fill(1 / M), sp = cfg.spread ?? 0.03, rounds = cfg.rounds ?? (M > 1 ? 2 : 0);
  const per = m => ({...cfg, ...(cfg.tr?.[m] ?? {})});
  const pols = Array.from({length: M}, (_, m) => { const c = {...per(m), eta: cfg.eta + (M > 1 ? (m - (M - 1) / 2) * sp : 0)}; return {...fitBlk(set, c, idx), cfg: per(m)}; });
  const R = pols.map(() => new Float64Array(n)), Dd = new Float64Array(n);
  pols.forEach((p, m) => simBlk1(set, p.cfg, p, idx, R[m], Dd));
  for (let r = 0; r < rounds; r++) for (let m = 0; m < M; m++) {
    const off = new Float64Array(n); for (let o = 0; o < M; o++) if (o !== m) for (let q = 0; q < n; q++) off[q] += ws[o] * R[o][q];
    pols[m] = {...fitBlk(set, per(m), idx, {w: ws[m], off}), cfg: per(m)}; simBlk1(set, per(m), pols[m], idx, R[m], Dd);
  }
  return {pols, ws};
}
export const simM = (set, pm, idx) => simMulti(set, pm.pols, pm.ws, idx);
export function cvGen(set, cfg, ord, fitf, simf, F = 4, purge = 40) {
  let mx = 0; for (let i = 0; i < set.N; i++) if (ord[i] > mx) mx = ord[i];
  const Lr = mx + 1, R = [], Dd = [];
  for (let f = 0; f < F; f++) {
    const lo = Math.floor(f * Lr / F), hi = Math.floor((f + 1) * Lr / F) - 1, tr = [], te = [];
    for (let i = 0; i < set.N; i++) { const o = ord[i]; if (o >= lo && o <= hi) te.push(i); else if (o < lo - purge || o > hi + purge) tr.push(i); }
    const pm = fitf(set, cfg, Int32Array.from(tr)); const {rs, ds} = simf(set, pm, Int32Array.from(te)); R.push(...rs); Dd.push(...ds);
  }
  return stats(Float64Array.from(R), Float64Array.from(Dd));
}
// 덩이 문턱(여러 몫) 꾀 파일 — 몫마다 무게 · 덩이 첫날 · 문턱 표[덩이][흔들림 칸] · 9시 덧값
export function writeRuleBlk(file, pm, meta) {
  const TR = pm.pols.map((p, m) => ({w: +pm.ws[m].toFixed(6), sigE: p.cfg.sigE, sx: p.cfg.sx ?? {}, zs: p.cfg.zs ? 1 : 0, dO: p.cfg.dOpen ?? 0, slots: p.cfg.slots ?? null,
    bs: p.bs, L: Array.from({length: p.bs.length - 1}, (_, b) => Array.from({length: p.S}, (_, s) => { const v = p.L[b * p.S + s]; return Number.isFinite(v) ? +v.toFixed(5) : -1e9; }))}));
  const src = `// r27 가장 좋은 멈춤(뒤에서부터 셈) — train 길로 덩이(며칠씩)마다 「지금 팔기 vs 더 들고 가기」를 견주어 고른 문턱 표(work/r27-*.mjs 로 만듦)
//   몫(TR)마다: 덩이 첫 때에 칸(흔들림 칸 × 어제 장 끝 번 몫 칸 × 산 뒤 시장 오름 칸 × 산 뒤 흔들림 칸)을 정하고,
//   번 몫(로그 · zs 면 ÷ 하루 흔들림 · 9시는 dO 를 더함)이 그 덩이 · 칸의 문턱 L 이하이면 그 몫(w)을 판다 · −1e9 = 안 팖 · 40장날 장 끝은 엔진이 판다
export const meta = ${JSON.stringify(meta)};
const TR = ${JSON.stringify(TR)};
const bk = (x, e) => { let s = 0; while (e && s < e.length && x >= e[s]) s++; return s; };
const BI = TR.map(t => { const a = new Int8Array(41); for (let b = 0; b < t.bs.length - 1; b++) for (let d = t.bs[b]; d < t.bs[b + 1]; d++) a[d] = b; return a; });
const pf = (p, f, sig) => { const L = p.length - 1; if (f === 2) return Math.log(p[L] / p[L - 20]); if (f === 3) return Math.log(p[L] / p[L - 5]); if (f === 4) return Math.log(p[L] / p[L - 1]);
  if (f === 5) { let hi = 0; for (const v of p) if (v > hi) hi = v; return Math.log(hi / p[L]); }
  const r = []; for (let q = L - 19; q <= L; q++) r.push(Math.log(p[q] / p[q - 1]));
  if (f === 8) return Math.log(p[L] / p[0]);
  if (f === 9) { let s1 = 0, s2 = 0; for (let q = 10; q < 20; q++) { s1 += r[q]; s2 += r[q] * r[q]; } return Math.sqrt(Math.max(0, s2 / 10 - (s1 / 10) ** 2)) / sig; }
  if (f === 10) { let mx = 0; for (const x of r) if (Math.abs(x) > mx) mx = Math.abs(x); return mx / sig; }
  if (f === 11) { let up = 0; for (const x of r) if (x > 0) up++; return up / 20; }
  if (f === 12) { let h = 0; for (let q = L - 19; q <= L; q++) if (p[q] > h) h = p[q]; return Math.log(h / p[L]); }
  if (f === 13) return Math.log(p[L] / p[L - 10]);
  return 0; };
function stateOf(c, t, d0) {
  const sx = t.sx; let st = bk(c.sig, t.sigE);
  if (sx.a) st = st * (sx.a.e.length + 1) + bk(pf(c.past, sx.a.f, c.sig), sx.a.e);
  if (sx.b) st = st * (sx.b.e.length + 1) + bk(pf(c.past, sx.b.f, c.sig), sx.b.e);
  if (sx.c) st = st * (sx.c.e.length + 1) + bk(pf(c.past, sx.c.f, c.sig), sx.c.e);
  if (sx.g) st = st * (sx.g.length + 1) + bk(d0 >= 2 ? Math.log(c.closes[d0 - 1] / c.buy) : 0, sx.g);
  if (sx.m) { let m = 0; for (let q = 1; q <= d0 - 1; q++) m += c.mkt[q]; st = st * (sx.m.length + 1) + bk(m, sx.m); }
  if (sx.v) { let rv = 1; if (d0 - 1 >= 3) { let s1 = 0, s2 = 0, nn = 0, pv = 0; for (let q = 1; q <= d0 - 1; q++) { const cc = Math.log(c.closes[q] / c.buy), x = cc - pv; pv = cc; s1 += x; s2 += x * x; nn++; } rv = Math.sqrt(Math.max(0, s2 / nn - (s1 / nn) ** 2)) / c.sig; } st = st * (sx.v.length + 1) + bk(rv, sx.v); }
  return st;
}
export function init(c) { c.st.on = TR.map(() => 1); c.st.b = TR.map(() => -1); c.st.s = TR.map(() => 0); }
export function see(c, o) {
  const g = Math.log(o.v / c.buy); let f = 0;
  for (let m = 0; m < TR.length; m++) {
    if (!c.st.on[m]) continue; const t = TR[m], b = BI[m][o.d];
    if (b !== c.st.b[m]) { c.st.b[m] = b; c.st.s[m] = stateOf(c, t, t.bs[b]); }
    if (t.slots && !t.slots.includes(o.j)) continue;
    const z = (t.zs ? g / c.sig : g) + (o.j === 0 ? t.dO : 0);
    if (z <= t.L[b][c.st.s[m]] + 1e-12) { c.st.on[m] = 0; f += t.w; }
  }
  return f > 0 ? {why: g < 0 ? 'L' : 'W', frac: f} : null;
}
`;
  fs.writeFileSync(file, src); return {bytes: src.length};
}
