// r26 — 남은 기대값 표 만들기 도구(받아 적은 train 길만 씀 · data.json 안 읽음)
//   표 = 칸(며칠째 · 번 몫 · 고점에서 내려온 몫 · [때] · [흔들림])마다 「지금 안 팔고 더 들고 가면 끝에 더 얻는 몫」의 평균
//   만드는 법 = 정책 되풀이(policy iteration · Longstaff–Schwartz 식): 지금 법으로 「다음에 팔 때 값」을 거꾸로 셈 → 칸 평균 → 0(또는 문턱) 아래 칸은 판다 → 다시
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
export const T = 320, COST = 0.0025;

// 여러 묶음을 이어 붙임: loadSet([[seed, n], [seed, n]]) 도 됨
export function loadSet(seed, n, split = 'train') {
  if (Array.isArray(seed)) { const L0 = seed.map(([s, m]) => loadSet(s, m, split)), N = L0.reduce((a, x) => a + x.N, 0);
    const cat = (k, C, w) => { const o = new C(N * w); let off = 0; for (const x of L0) { o.set(x[k], off); off += x.N * w; } return o; };
    return {seed: seed.map(x => x[0]).join('+'), N, V: cat('V', Float32Array, T), SG: cat('SG', Float32Array, 1), NN: cat('NN', Uint8Array, 1), MK: cat('MK', Float32Array, 40)}; }
  const base = path.join(HERE, `r26-paths-${split}-${seed}-${n}`);
  const rd = (ext, C) => { const b = fs.readFileSync(base + ext); return new C(b.buffer, b.byteOffset, b.byteLength / C.BYTES_PER_ELEMENT); };
  return {seed, N: n, V: rd('.v.bin', Float32Array), SG: rd('.sig.bin', Float32Array), NN: rd('.n.bin', Uint8Array), MK: rd('.mkt.bin', Float32Array)};
}

// ── 칸 번호(규칙 파일에도 이 함수 글을 그대로 넣는다 · 같은 셈 보장) ──
export function cellOf(P, d, j, g, dd, sig) {
  let di = 0; while (di < P.dE.length - 1 && d > P.dE[di]) di++;
  const gx = P.gs ? g / sig : g; let gi = 0; while (gi < P.gE.length && gx >= P.gE[gi]) gi++;
  const kx = P.ks ? dd / sig : dd; let ki = 0; while (ki < P.kE.length && kx < P.kE[ki]) ki++;
  const ji = P.jm === 0 ? 0 : P.jm === 1 ? (j === 0 ? 0 : 1) : P.jm === 2 ? (j === 0 ? 0 : (j === 7 ? 2 : 1)) : j;
  let si = 0; if (P.sE) while (si < P.sE.length && sig >= P.sE[si]) si++;
  const G = P.gE.length + 1, K = P.kE.length + 1, J = [1, 2, 3, 8][P.jm], S = P.sE ? P.sE.length + 1 : 1;
  return (((di * G + gi) * K + ki) * J + ji) * S + si;
}
export function nCells(P) { return P.dE.length * (P.gE.length + 1) * (P.kE.length + 1) * [1, 2, 3, 8][P.jm] * (P.sE ? P.sE.length + 1 : 1); }
// 손절선(산 값에서 내려온 몫이 이만큼이면 판다) — 흔들림에 맞출 수도 있음
export function stopOf(P, sig) { return P.sb ? Math.min(P.smax ?? 1, Math.max(P.smin ?? 0, P.stop + P.sb * (sig - 0.03))) : P.stop; }

// 길마다 · 때마다 칸 번호와 「손절에 걸림」 표시를 미리 셈(법이 바뀌어도 그대로)
export function prep(S, P) {
  const {N, V, SG} = S, cell = new Int32Array(N * T), stopF = new Uint8Array(N * T);
  for (let p = 0; p < N; p++) {
    const b = p * T, sig = SG[p], sl = stopOf(P, sig); let pk = 1;
    for (let t = 0; t < T; t++) {
      const v = V[b + t], m = v > pk ? v : pk, g = v - 1, dd = v / m - 1, d = 1 + (t >> 3), j = t & 7;
      cell[b + t] = cellOf(P, d, j, g, dd, sig);
      stopF[b + t] = (P.sigCut && sig >= P.sigCut) || g <= -sl ? 1 : 0;
      pk = m;
    }
  }
  return {cell, stopF};
}
const U = (P, r) => (P.kap ? r - P.kap * Math.max(0, P.z - r) : r);

// 지금 표(tab · NaN = 모름 → 들고 감)로 정한 법: 길마다 처음 파는 때 tau
function sellAt(P, tab, cell, stopF, b, from) {
  for (let t = from; t < T - 1; t++) { if (stopF[b + t]) return t; const x = tab ? tab[cell[b + t]] : NaN; if (x < P.th) return t; }
  return T - 1;
}
// 표 하나 만들기(지금 법 tab0 을 따라갈 때의 남은 기대값)
//   거꾸로 셈: 때 t 에 안 팔면 → 다음에 법이 파는 때의 값을 얻음 → (그 값 − 지금 값)을 t 의 칸에 더함
//   P.all 이 아니면 「아직 들고 있는 길」(처음 파는 때까지)만 셈
export function fitOnce(S, P, pre, tab0) {
  const {N, V} = S, {cell, stopF} = pre, C = nCells(P);
  const sum = new Float64Array(C), cnt = new Float64Array(C), pc = new Float64Array(C), last = new Int32Array(C).fill(-1);
  const sell = new Uint8Array(T), nU = new Float64Array(T);
  for (let p = 0; p < N; p++) {
    const b = p * T; let tau = T - 1;
    for (let t = 0; t < T - 1; t++) { const x = tab0 ? tab0[cell[b + t]] : NaN; const s = stopF[b + t] || x < P.th ? 1 : 0; sell[t] = s; if (s && tau === T - 1) tau = t; }
    let uN = U(P, V[b + T - 1] - 1 - COST);
    for (let t = T - 2; t >= 0; t--) { nU[t] = uN; if (sell[t]) uN = U(P, V[b + t] - 1 - COST); } // nU[t] = t 에 안 팔면 얻는 값(다음 파는 때)
    const lim = P.all ? T - 2 : Math.min(tau, T - 2);
    for (let t = 0; t <= lim; t++) {
      if (stopF[b + t]) continue;
      const k = cell[b + t];
      if (P.fv) { if (last[k] === p) continue; } // 칸에 처음 들어온 때만(오래 머문 길이 표를 끌지 않게)
      sum[k] += nU[t] - U(P, V[b + t] - 1 - COST); cnt[k]++; if (last[k] !== p) { last[k] = p; pc[k]++; }
    }
  }
  const tab = new Float64Array(C);
  for (let k = 0; k < C; k++) tab[k] = pc[k] >= (P.minP ?? 200) ? sum[k] / cnt[k] : NaN;
  return {tab, cnt, pc};
}
// 거꾸로 귀납(Longstaff–Schwartz): 마지막 날 칸부터 첫날 칸으로 — 날 칸마다 그 뒤 법은 이미 정해져 있으니 「안 팔면 얻는 값」이 정확함
//   날 칸 안에서는: 처음엔 손절만 보고 표를 셈 → 그 표로 날 칸 안 파는 때를 정해 다시 셈(inner 번)
export function fitLSM(S, P, pre) {
  const {N, V} = S, {cell, stopF} = pre, C = nCells(P), tab = new Float64Array(C).fill(NaN), pcAll = new Float64Array(C);
  const F = new Float64Array(N); for (let p = 0; p < N; p++) F[p] = U(P, V[p * T + T - 1] - 1 - COST);
  const per = C / P.dE.length, inner = P.inner ?? 1;
  for (let di = P.dE.length - 1; di >= 0; di--) {
    const d0 = di === 0 ? 1 : P.dE[di - 1] + 1, d1 = P.dE[di], t0 = (d0 - 1) * 8, t1 = Math.min(T - 2, d1 * 8 - 1);
    for (let rep = 0; rep < inner; rep++) {
      const sum = new Float64Array(C), cnt = new Float64Array(C), pc = new Float64Array(C), last = new Int32Array(C).fill(-1);
      for (let p = 0; p < N; p++) {
        const b = p * T; let h = F[p]; // h = 때 t 에 안 팔면 얻는 값(마지막 날 장 끝은 팔 수밖에 없어 t1 에서 뺌)
        for (let t = t1; t >= t0; t--) {
          const u0 = U(P, V[b + t] - 1 - COST);
          if (!stopF[b + t]) { const k = cell[b + t]; sum[k] += h - u0; cnt[k]++; if (last[k] !== p) { last[k] = p; pc[k]++; } }
          if (stopF[b + t] || (rep > 0 && tab[cell[b + t]] < P.th)) h = u0;
        }
      }
      for (let k = di * per; k < (di + 1) * per; k++) { tab[k] = pc[k] >= (P.minP ?? 200) ? sum[k] / cnt[k] : NaN; pcAll[k] = pc[k]; }
    }
    for (let p = 0; p < N; p++) { // 이 날 칸의 법을 정해 F 를 거꾸로 옮김
      const b = p * T; let h = F[p];
      for (let t = t1; t >= t0; t--) if (stopF[b + t] || tab[cell[b + t]] < P.th) h = U(P, V[b + t] - 1 - COST);
      F[p] = h;
    }
  }
  return {tab, pc: pcAll};
}
// 때 하나하나 거꾸로 귀납(칸에 날 · 때가 모두 들어 있을 때: dE 날마다 · jm 3) — 시험용 바른 셈
export function fitLSMx(S, P, pre) {
  const {N, V} = S, {cell, stopF} = pre, C = nCells(P), tab = new Float64Array(C).fill(NaN), sum = new Float64Array(C), cnt = new Float64Array(C);
  const F = new Float64Array(N); for (let p = 0; p < N; p++) F[p] = U(P, V[p * T + T - 1] - 1 - COST);
  for (let t = T - 2; t >= 0; t--) {
    for (let p = 0; p < N; p++) { const b = p * T; if (stopF[b + t]) continue; const k = cell[b + t]; sum[k] += F[p] - U(P, V[b + t] - 1 - COST); cnt[k]++; }
    for (let p = 0; p < N; p++) { const b = p * T, k = cell[b + t]; if (cnt[k] >= (P.minP ?? 200)) tab[k] = sum[k] / cnt[k]; if (stopF[b + t] || tab[k] < P.th) F[p] = U(P, V[b + t] - 1 - COST); }
  }
  let s = 0; for (let p = 0; p < N; p++) s += F[p];
  return {tab, pc: cnt, inSample: s / N};
}
// 정책 되풀이 — iters 번
export function fit(S, P, pre, iters = 3, log = null) {
  let tab = null; const out = [];
  for (let it = 0; it < iters; it++) { const f = fitOnce(S, P, pre, tab); tab = f.tab; out.push(f); log?.(it, f); }
  return out;
}
// 빠른 셈(받아 적은 길 위에서 · 엔진과 같은 잣대)
export function evalTab(S, P, pre, tab) {
  const {N, V} = S, {cell, stopF} = pre, R = new Float64Array(N); let sd = 0; const why = {s: 0, e: 0, H: 0};
  for (let p = 0; p < N; p++) {
    const b = p * T, tau = sellAt(P, tab, cell, stopF, b, 0);
    R[p] = V[b + tau] - 1 - COST; sd += 1 + (tau >> 3);
    if (tau === T - 1) { const x = tab ? tab[cell[b + tau]] : NaN; if (stopF[b + tau]) why.s++; else if (x < P.th) why.e++; else why.H++; }
    else if (stopF[b + tau]) why.s++; else why.e++;
  }
  return stats(R, sd, why);
}
export function stats(R, sd, why) {
  const n = R.length, so = Float64Array.from(R).sort(); let s = 0, w = 0; for (let i = 0; i < n; i++) { s += R[i]; if (R[i] > 0) w++; }
  const k5 = Math.max(1, Math.floor(n * 0.05)); let cv = 0; for (let i = 0; i < k5; i++) cv += so[i];
  const pct = q => so[Math.min(n - 1, Math.max(0, Math.floor(q * (n - 1))))];
  return {n, mean: s / n, med: pct(0.5), win: w / n, days: sd / n, cvar5: cv / k5, p5: pct(0.05), why};
}
export const fmt = m => `mean ${(m.mean * 100).toFixed(2)} cvar5 ${(m.cvar5 * 100).toFixed(2)} win ${(m.win * 100).toFixed(1)} days ${m.days.toFixed(2)} med ${(m.med * 100).toFixed(2)} p5 ${(m.p5 * 100).toFixed(2)} ${JSON.stringify(m.why)}`;

// 어느 파는 법 파일이든 받아 적은 길 위에서 엔진처럼 굴림(맞는지 견주기용)
export function evalRule(S, rule, nMax = S.N) {
  const {V, SG, NN, MK} = S, n = Math.min(nMax, S.N), R = new Float64Array(n); let sd = 0; const why = {};
  for (let p = 0; p < n; p++) {
    const b = p * T, c = {buy: 1, n: NN[p], sig: SG[p], past: null, closes: [1], mkt: [0], peak: 1, low: 1, held: 1, d: 0, st: {}};
    rule.init?.(c); let got = 0, days = 0, w = null; const o = {d: 0, j: 0, hm: '', v: 0, dayHi: 0, dayLo: 0, prev: 0};
    for (let d = 1; d <= 40; d++) {
      c.d = d; o.d = d; o.prev = d === 1 ? 1 : V[b + (d - 2) * 8 + 7];
      for (let j = 0; j < 8; j++) {
        const v = V[b + (d - 1) * 8 + j]; o.j = j; o.v = v; o.dayHi = j ? Math.max(o.dayHi, v) : v; o.dayLo = j ? Math.min(o.dayLo, v) : v;
        if (c.held > 1e-9) { const s = rule.see(c, o); if (s) { const f = Math.min(c.held, s.frac > 0 ? s.frac : 1); got += f * v; days += f * d; c.held -= f; w = s.why ?? w; } }
        if (v > c.peak) c.peak = v; if (v < c.low) c.low = v;
      }
      c.closes.push(V[b + (d - 1) * 8 + 7]); c.mkt.push(d < 40 ? MK[p * 40 + d] : 0);
      if (c.held <= 1e-9) break;
      if (d === 40) { got += c.held * V[b + 319]; days += c.held * 40; c.held = 0; w = w ?? 'H'; }
    }
    R[p] = got - 1 - COST; sd += days; why[w ?? 'H'] = (why[w ?? 'H'] ?? 0) + 1;
  }
  return stats(R, sd, why);
}

// 규칙 파일 글 만들기(표를 숫자로 굳힘 · 퍼센트 소수 둘째 자리)
export function ruleSource(P, tab, meta, note = '') {
  const C = tab.length, nums = []; for (let k = 0; k < C; k++) nums.push(Number.isFinite(tab[k]) ? Math.round(tab[k] * 1e4) / 100 : null);
  const Pq = {...P, th: P.th * 100}; // 표와 같은 단위(프로)
  const rows = []; const per = (P.gE.length + 1) * (P.kE.length + 1) * [1, 2, 3, 8][P.jm] * (P.sE ? P.sE.length + 1 : 1);
  for (let i = 0; i < C; i += per) rows.push('  ' + nums.slice(i, i + per).map(x => (x === null ? 'null' : String(x))).join(',') + ',');
  return `// r26 — 남은 기대값 표(주문 1208-0247 · 파는 법 서른여섯)${note ? '\n' + note.split('\n').map(s => '//   ' + s).join('\n') : ''}
//   표 T 의 칸 = 며칠째 칸 × 번 몫 칸 × 고점에서 내려온 몫 칸${P.jm ? ' × 때 칸' : ''}${P.sE ? ' × 흔들림 칸' : ''} · 값 = 「지금 안 팔고 더 들고 가면 끝에 더 얻는 몫」의 평균(프로 · train 길로만 셈)
//   null = 길이 모자라 모르는 칸(들고 감)
export const meta = ${JSON.stringify(meta)};
const P = ${JSON.stringify(Pq)};
const T = [
${rows.join('\n')}
];
${cellOf.toString()}
${stopOf.toString()}
export function init(c) {}
export function see(c, o) {
  const v = o.v / c.buy, pk = Math.max(c.peak / c.buy, v), g = v - 1, dd = v / pk - 1;
  if ((P.sigCut && c.sig >= P.sigCut) || g <= -stopOf(P, c.sig)) return {why: 's'};
  if (o.d === 40 && o.j === 7) return null;
  const x = T[cellOf(P, o.d, o.j, g, dd, c.sig)];
  if (x !== null && x < P.th) return {why: 'e'};
  return null;
}
`;
}

// ── 비탈 손절(나눠 팔기) + 표 — 산 값에서 내려온 몫 drop 이 (rc − rw) 를 넘으면 조금씩 팔기 시작, (rc + rw) 면 다 팖 · rb = 흔들림에 따라 가운데를 옮김 ──
export function keepOf(P, sig, v) {
  const c = P.rc + (P.rb ?? 0) * (sig - 0.03), w = P.rw, drop = 1 - v;
  return w > 0 ? Math.min(1, Math.max(0, (c + w - drop) / (2 * w))) : (drop >= c ? 0 : 1);
}
export function prepR(S, P) {
  const {N, V, SG} = S, cell = nCells(P) < 65535 ? new Uint16Array(N * T) : new Int32Array(N * T), hk = new Float32Array(N * T);
  for (let p = 0; p < N; p++) {
    const b = p * T, sig = SG[p], cut = P.sigCut && sig >= P.sigCut; let pk = 1, h = 1;
    for (let t = 0; t < T; t++) {
      const v = V[b + t], m = v > pk ? v : pk, g = v - 1, dd = v / m - 1, d = 1 + (t >> 3), j = t & 7;
      cell[b + t] = cellOf(P, d, j, g, dd, sig);
      if (cut) h = 0; else { const k = keepOf(P, sig, v); if (k < h && !(P.r9 && j === 0 && k > 0)) h = k; } // r9: 9시엔 비탈로 안 팖(바닥선 넘은 때만)
      hk[b + t] = h; pk = m;
    }
  }
  return {cell, hk};
}
// 날 칸마다 거꾸로 귀납(나눠 판 몫까지 셈) — 값 = 남은 1몫을 지금 안 팔고 들고 가면 앞으로 받는 값 − 지금 값(남은 몫 무게)
export function fitLSMR(S, P, pre) {
  const {N, V} = S, {cell, hk} = pre, C = nCells(P), tab = new Float64Array(C).fill(NaN), pcAll = new Float64Array(C);
  const X = new Float64Array(N), Hn = new Float64Array(N);
  for (let p = 0; p < N; p++) { X[p] = V[p * T + T - 1]; Hn[p] = hk[p * T + T - 1]; }
  const per = C / P.dE.length, inner = P.inner ?? 1, minP = P.minP ?? 200;
  for (let di = P.dE.length - 1; di >= 0; di--) {
    const d0 = di === 0 ? 1 : P.dE[di - 1] + 1, d1 = P.dE[di], t0 = (d0 - 1) * 8, t1 = Math.min(T - 2, d1 * 8 - 1);
    const fe = P.fe && S.D, nD = fe ? S.nD : 0;
    const pass = (rep, decide) => {
      const sum = new Float64Array(C), ws = new Float64Array(C), pc = new Float64Array(C), last = new Int32Array(C).fill(-1);
      // 날 고정 효과(P.fe): 같은 산 날 길들의 평균 남은 값을 빼고 전체 평균을 더함 — 그 때 시장 흐름을 표가 외우지 않게
      let dS = null, dW = null, gS = 0, gW = 0;
      if (fe && !decide) { dS = new Float64Array(nD); dW = new Float64Array(nD);
        for (let p = 0; p < N; p++) { const b = p * T, dd = S.D[p]; let x = X[p], hn = Hn[p], vn = V[b + t1 + 1];
          for (let t = t1; t >= t0; t--) { const h = hk[b + t], v = V[b + t]; if (h <= 1e-9) { x = v; hn = 0; vn = v; continue; }
            const w = ((h - hn) * vn + hn * x) / h, k = cell[b + t]; dS[dd] += h * (w - v); dW[dd] += h; gS += h * (w - v); gW += h;
            const sl = rep > 0 && tab[k] < P.th; x = sl ? v : w; hn = h; vn = v; } } }
      for (let p = 0; p < N; p++) {
        const b = p * T; let x = X[p], hn = Hn[p], vn = V[b + t1 + 1];
        const adj = dS && dW[S.D[p]] > 0 ? gS / gW - dS[S.D[p]] / dW[S.D[p]] : 0;
        for (let t = t1; t >= t0; t--) {
          const h = hk[b + t], v = V[b + t];
          if (h <= 1e-9) { x = v; hn = 0; vn = v; continue; }
          const w = ((h - hn) * vn + hn * x) / h, k = cell[b + t];
          if (!decide) { sum[k] += h * (w - v + adj); ws[k] += h; if (last[k] !== p) { last[k] = p; pc[k]++; } }
          const sl = (decide || rep > 0) && tab[k] < P.th;
          x = sl ? v : w; hn = h; vn = v;
        }
        if (decide) { X[p] = x; Hn[p] = hn; }
      }
      if (!decide) { if (P.shr) shrinkBin(P, sum, ws, pc, di, per, tab); else for (let k = di * per; k < (di + 1) * per; k++) tab[k] = pc[k] >= minP ? sum[k] / ws[k] : NaN; for (let k = di * per; k < (di + 1) * per; k++) pcAll[k] = pc[k]; if (P.sellG != null) maskBin(P, di, per, tab); }
    };
    for (let rep = 0; rep < inner; rep++) pass(rep, false);
    pass(0, true);
  }
  return {tab, pc: pcAll};
}
// 파는 칸을 「번 몫이 sellG 아래인 칸」으로만 제한(이긴 길은 표로 안 팖 · 지는 길만 표가 판단) — 그 밖 칸은 null(들고 감)
function maskBin(P, di, per, tab) {
  const G = P.gE.length + 1, inner = per / G;
  for (let gi = 0; gi < G; gi++) { const up = gi < G - 1 ? P.gE[gi] : Infinity; if (up <= P.sellG) continue; for (let r = 0; r < inner; r++) tab[di * per + gi * inner + r] = NaN; }
}
// 칸 값 줄이기(길 수가 적은 칸은 이웃 칸 평균 쪽으로 당김 · 모르는 칸은 이웃 평균으로 채움)
//   P.shr = {n0, dims: 'k'(내려온 몫 칸 모두) | 's'(흔들림 칸 ±1) | 'g'(번 몫 칸 ±1) 를 이은 글자}
function shrinkBin(P, sum, ws, pc, di, per, tab) {
  const G = P.gE.length + 1, K = P.kE.length + 1, J = [1, 2, 3, 8][P.jm], S = P.sE ? P.sE.length + 1 : 1, n0 = P.shr.n0, dims = P.shr.dims, minP = P.minP ?? 200, base = di * per;
  for (let gi = 0; gi < G; gi++) for (let ki = 0; ki < K; ki++) for (let ji = 0; ji < J; ji++) for (let si = 0; si < S; si++) {
    const k = base + (((gi * K + ki) * J + ji) * S + si);
    let sP = 0, wP = 0, nP = 0;
    const gs = dims.includes('g') ? [Math.max(0, gi - 1), Math.min(G - 1, gi + 1)] : [gi, gi], ks = dims.includes('k') ? [0, K - 1] : [ki, ki], ss = dims.includes('s') ? [Math.max(0, si - 1), Math.min(S - 1, si + 1)] : [si, si];
    for (let g2 = gs[0]; g2 <= gs[1]; g2++) for (let k2 = ks[0]; k2 <= ks[1]; k2++) for (let s2 = ss[0]; s2 <= ss[1]; s2++) { const q = base + (((g2 * K + k2) * J + ji) * S + s2); sP += sum[q]; wP += ws[q]; nP += pc[q]; }
    const own = pc[k] > 0 ? sum[k] / ws[k] : 0, par = wP > 0 ? sP / wP : NaN;
    if (pc[k] >= minP) tab[k] = Number.isFinite(par) ? (pc[k] * own + n0 * par) / (pc[k] + n0) : own;
    else if (nP >= minP && Number.isFinite(par)) tab[k] = (pc[k] * own + n0 * par) / (pc[k] + n0);
    else tab[k] = NaN;
  }
}
export function evalTabR(S, P, pre, tab) {
  const {N, V} = S, {cell, hk} = pre, R = new Float64Array(N); let sd = 0; const why = {s: 0, e: 0, H: 0};
  for (let p = 0; p < N; p++) {
    const b = p * T; let h = 1, got = 0, days = 0, last = 'H';
    for (let t = 0; t < T; t++) {
      const v = V[b + t], k = hk[b + t], d = 1 + (t >> 3);
      if (k < h) { got += (h - k) * v; days += (h - k) * d; h = k; last = 's'; }
      if (h <= 1e-9) break;
      if (t < T - 1 && tab) { const x = tab[cell[b + t]]; if (x < P.th) { got += h * v; days += h * d; h = 0; last = 'e'; break; } }
    }
    if (h > 1e-9) { got += h * V[b + T - 1]; days += h * 40; }
    R[p] = got - 1 - COST; sd += days; why[last]++;
  }
  return stats(R, sd, why);
}
export function ruleSourceR(P, tab, meta, note = '') {
  const C = tab.length, nums = []; for (let k = 0; k < C; k++) nums.push(Number.isFinite(tab[k]) ? Math.round(tab[k] * 1e4) / 100 : null);
  const Pq = {...P, th: P.th * 100};
  const rows = []; const per = (P.gE.length + 1) * (P.kE.length + 1) * [1, 2, 3, 8][P.jm] * (P.sE ? P.sE.length + 1 : 1);
  for (let i = 0; i < C; i += per) rows.push('  ' + nums.slice(i, i + per).map(x => (x === null ? 'null' : String(x))).join(',') + ',');
  return `// r26 — 남은 기대값 표(주문 1208-0247 · 파는 법 서른여섯)${note ? '\n' + note.split('\n').map(s => '//   ' + s).join('\n') : ''}
//   표 T 의 칸 = 며칠째 칸 × 번 몫 칸 × 고점에서 내려온 몫 칸${P.jm ? ' × 때 칸' : ''}${P.sE ? ' × 흔들림 칸' : ''} · 값 = 「남은 몫을 지금 안 팔고 더 들고 가면 앞으로 더 얻는 몫」의 평균(프로 · train 길로만 셈)
//   null = 길이 모자라 모르는 칸(들고 감) · 표 값이 문턱(th) 아래인 칸에 닿으면 남은 것을 모두 판다
//   손절은 비탈: 산 값에서 (rc − rw) 넘게 내려가면 조금씩 팔고 (rc + rw) 면 다 판다(rw = 0 이면 한 줄)
export const meta = ${JSON.stringify(meta)};
const P = ${JSON.stringify(Pq)};
const T = [
${rows.join('\n')}
];
${cellOf.toString()}
${keepOf.toString()}
export function init(c) {}
export function see(c, o) {
  const v = o.v / c.buy, pk = Math.max(c.peak / c.buy, v), g = v - 1, dd = v / pk - 1;
  if (P.sigCut && c.sig >= P.sigCut) return {why: 's'};
  if (!(o.d === 40 && o.j === 7)) { const x = T[cellOf(P, o.d, o.j, g, dd, c.sig)]; if (x !== null && x < P.th) return {why: 'e'}; }
  const keep = keepOf(P, c.sig, v);
  if (P.r9 && o.j === 0 && keep > 0) return null;
  if (c.held - keep > 1e-6) return {why: 's', frac: keep <= 1e-6 ? 1 : c.held - keep};
  return null;
}
`;
}

// ── 때 나눔 합의 표: 만들 길을 산 날 차례로 앞 · 뒤 반으로 나눠 표를 따로 만들고, 두 표가 모두 0 아래일 때만 판다(칸 값 = 둘 가운데 큰 값) ──
export function subset(S, keep) {
  const idx = []; for (let p = 0; p < S.N; p++) if (keep(p)) idx.push(p);
  const n = idx.length, V = new Float32Array(n * T), SG = new Float32Array(n), NN = new Uint8Array(n), MK = new Float32Array(n * 40), D = S.D ? new Int32Array(n) : null;
  idx.forEach((p, i) => { V.set(S.V.subarray(p * T, p * T + T), i * T); SG[i] = S.SG[p]; NN[i] = S.NN[p]; MK.set(S.MK.subarray(p * 40, p * 40 + 40), i * 40); if (D) D[i] = S.D[p]; });
  return {N: n, V, SG, NN, MK, D, nD: S.nD};
}
export function fitCons(S, P, parts = 2) {
  const ds = Array.from(S.D).sort((a, b) => a - b), cuts = Array.from({length: parts - 1}, (_, i) => ds[Math.floor((i + 1) * ds.length / parts)]);
  const tabs = [];
  for (let i = 0; i < parts; i++) { const lo = i === 0 ? -Infinity : cuts[i - 1], hi = i === parts - 1 ? Infinity : cuts[i]; const s = subset(S, p => S.D[p] >= lo && S.D[p] < hi); tabs.push(fitLSMR(s, P, prepR(s, P)).tab); }
  const C = tabs[0].length, tab = new Float64Array(C);
  for (let k = 0; k < C; k++) { let m = -Infinity, ok = true; for (const t of tabs) { if (!Number.isFinite(t[k])) { ok = false; break; } if (t[k] > m) m = t[k]; } tab[k] = ok ? m : NaN; }
  return {tab, tabs};
}
