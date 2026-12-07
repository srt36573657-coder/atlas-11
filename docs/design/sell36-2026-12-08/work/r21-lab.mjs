// r21 「시장 따라 손절 바꾸기」 실험대 — 한 단 = train 5만 번 한 번(seed 20261208)
// 쓰는 법: node work/r21-lab.mjs <단> probe            (40장날 들고 있으며 시장 신호와 앞날 오름 관계 재기)
//          node work/r21-lab.mjs <단> '<params json>' '<메모>'
// 파는 법은 c · o 만 본다(앞날 값 안 봄). 기록은 판 뒤 셈(까닭별 · 시장 상태별)만 모은다.
import {load, run} from '../engine.mjs';
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const COST = 0.0025, N = 50000, SEED = 20261208;
const H = load().H;
const [stepArg, pArg = '{}', note = ''] = process.argv.slice(2);
const pc = x => (x * 100).toFixed(2);

// ---------- 시장 신호(어제까지 시장 하루 오름 c.mkt[1..d-1]) ----------
function signal(c, P) {
  const m = c.mkt, last = c.d - 1;
  if (last < (P.minD ?? 1)) return null;
  const k = P.k ?? 3;
  switch (P.sg ?? 'sum') {
    case 'sum': { let s = 0; for (let i = Math.max(1, last - k + 1); i <= last; i++) s += m[i]; return s; }
    case 'cum': { let s = 0; for (let i = 1; i <= last; i++) s += m[i]; return s; }
    case 'last': return m[last];
    case 'ewma': { const a = P.a ?? 0.4; let e = 0; for (let i = 1; i <= last; i++) e = (1 - a) * e + a * m[i]; return e; }
    case 'dn': { let n = 0; for (let i = Math.max(1, last - k + 1); i <= last; i++) if (m[i] < 0) n++; return -n; } // 내린 날 수(음수)
    case 'min': { let s = Infinity; for (let i = Math.max(1, last - k + 1); i <= last; i++) s = Math.min(s, m[i]); return s; }
    case 'peakdd': { let s = 0, hi = 0; for (let i = 1; i <= last; i++) { s += m[i]; if (s > hi) hi = s; } return s - hi; } // 산 뒤 시장 꼭대기에서 내린 폭
    default: throw new Error('sg ' + P.sg);
  }
}
function regimeOf(c, P) {
  if (P.cxs) for (const q of P.cxs) { const v = signal(c, q); if (v != null && v <= q.th) return 'x'; } // 또 다른 무너짐 신호(하나라도 맞으면)
  if (P.thD == null && P.thU == null && P.thC == null) return 'n';
  const s = signal(c, P); if (s == null) return P.r0 ?? 'n';
  if (P.thC != null && s <= P.thC) return 'x'; // 크게 무너진 뒤(되오르기 쉬움)
  if (P.thD != null && s <= P.thD) return 'd';
  if (P.thU != null && s >= P.thU) return 'u';
  return 'n';
}
const cjOK = (cj, j) => cj === 'all' ? true : cj === 'close' ? j === 7 : cj === 'oc' ? (j === 0 || j === 7) : cj === 'hr' ? j >= 1 : true;

// ---------- 여러 꼴을 값으로 고르는 파는 법 ----------
export function makeRule(P, rec) {
  const pick = (key, rg) => P[key + rg] ?? P[key];
  return {
    meta: {id: 'r21', params: P},
    init(c) { const s = c.st; s.h = 1; s.got = 0; s.dd = 0; s.rd = -1; s.rg = 'n'; s.lat = false; s.ref = 1; },
    see(c, o) {
      const s = c.st;
      if (s.rd !== o.d) { // 하루에 한 번 시장 상태를 다시 본다(시장 오름은 하루 한 번만 바뀜)
        s.rd = o.d; let rg = regimeOf(c, P);
        if (P.latch && rg === 'd') s.lat = true; if (s.lat) rg = 'd';
        if (rg === 'x') s.xUntil = o.d + (P.xh ?? 0); else if (s.xUntil != null && o.d <= s.xUntil) rg = 'x'; // 무너짐 상태를 며칠 더 이어 감
        if (rg === 'x') s.lastX = o.d;
        s.rg = rg;
        if (P.rel) { let m = 0; for (let i = 1; i < c.mkt.length; i++) m += c.mkt[i]; s.ref = Math.exp((P.beta ?? 1) * m); }
      }
      const rg = s.rg, L = pick('L', rg), T = pick('T', rg), A = pick('A', rg) ?? 0, X = pick('X', rg) ?? [1, 0];
      const xd = X[0] * c.n + X[1], cj = pick('cj', rg) ?? 'all', E = pick('E', rg), G = pick('G', rg);
      let out = null;
      if (o.j === (P.xj ?? 0) && o.d >= xd) out = {why: 'd'};
      else if (G != null && o.j === (P.gj ?? 0) && o.d >= (P.gd ?? 1) && o.prev >= c.buy * (1 + G)) out = {why: 'g', frac: P.gf}; // 시장 상태 따라 오른 것 팔기(어제 장 끝 기준)
      else if (pick('K', rg) != null && o.j === (P.kj ?? 0) && o.d >= (P.kn ?? 0) * c.n + (P.kb ?? 1) - (P.kn ? 1 : 0) && !(P.kxh && s.lastX != null && o.d - s.lastX <= P.kxh) && o.prev <= c.buy * (1 + pick('K', rg))) out = {why: 'k'}; // 시장 상태 따라 진 것 팔기(시작 날 = kn × 정한 날 + kb − 1 · 어제 장 끝 기준)
      else if (L != null && cjOK(cj, o.j) && o.v <= c.buy * (P.rel ? s.ref : 1) * (1 - L)) out = {why: rg !== 'x' && s.lastX != null && o.d - s.lastX <= 1 ? 'c1' : 'c'}; // c1 = 무너짐 끝난 바로 다음 날 손절
      else if (E != null && o.v <= c.buy * (1 - E)) out = {why: 'e'};
      else if (T && cjOK(cj, o.j) && (A > 0 ? c.peak >= c.buy * (1 + A) : c.peak > c.buy) && o.v <= c.peak * (1 - T)) out = {why: 't'};
      // 기록(판 뒤 셈만 · 결정에는 안 씀)
      if (out) { const f = Math.min(s.h, out.frac > 0 ? out.frac : 1); s.got += f * o.v; s.dd += f * o.d; s.h -= f; if (s.h <= 1e-9) rec(s.got / c.buy - 1 - COST, s.dd, out.why, rg); }
      else if (o.d === H && o.j === 7) { s.got += s.h * o.v; s.dd += s.h * H; rec(s.got / c.buy - 1 - COST, s.dd, 'H', rg); }
      return out;
    },
  };
}

function diag(rs, ds, ws, gs) {
  const n = rs.length, idx = Array.from({length: n}, (_, i) => i).sort((a, b) => rs[a] - rs[b]), k5 = Math.max(1, Math.floor(n * 0.05));
  const by = (keyArr) => { const m = new Map(); for (let i = 0; i < n; i++) { const k = keyArr[i]; const x = m.get(k) ?? {n: 0, s: 0, d: 0, t: 0}; x.n++; x.s += rs[i]; x.d += ds[i]; m.set(k, x); }
    for (let q = 0; q < k5; q++) { const i = idx[q]; m.get(keyArr[i]).t++; }
    return Object.fromEntries([...m.entries()].sort((a, b) => b[1].n - a[1].n).map(([k, x]) => [k, {share: +(x.n / n * 100).toFixed(1), mean: +pc(x.s / x.n), days: +(x.d / x.n).toFixed(2), tail5: +(x.t / k5 * 100).toFixed(1)}])); };
  let s = 0, cv = 0; for (let i = 0; i < n; i++) s += rs[i]; for (let q = 0; q < k5; q++) cv += rs[idx[q]];
  return {n, mean: +pc(s / n), cvar5: +pc(cv / k5), why: by(ws), reg: by(gs)};
}

// ---------- 살피기: 40장날 들고 있으며 시장 신호 ↔ 앞날 오름 ----------
function probeRule() {
  const TH = {S1: [-0.02, -0.01, -0.005, 0, 0.005, 0.01, 0.02], S3: [-0.04, -0.02, -0.01, 0, 0.01, 0.02, 0.04], S5: [-0.05, -0.025, -0.01, 0, 0.01, 0.025, 0.05], SC: [-0.08, -0.04, -0.02, 0, 0.02, 0.04, 0.08]};
  const MIN = {S1: 2, S3: 4, S5: 6, SC: 2};
  const bin = (x, th) => { let i = 0; while (i < th.length && x >= th[i]) i++; return i; };
  const cell = () => ({n: 0, f1: 0, f5: 0, n5: 0, lo10: 0, hit7: 0, fm: 0, nm: 0, f10: 0, n10: 0});
  const A = {sig: [], beta: {n: 0, x: 0, y: 0, xy: 0, xx: 0, yy: 0}, ac: {n: 0, a: 0, b: 0, ab: 0, aa: 0, bb: 0}, ac3: {n: 0, a: 0, b: 0, ab: 0, aa: 0, bb: 0},
    drift: new Float64Array(H + 1), dn: new Float64Array(H + 1), hold: {}, hit: {}, sample: {S1: [], S3: [], S5: [], SC: [], M: []}, pathN: 0};
  for (const k of Object.keys(TH)) A[k] = Array.from({length: TH[k].length + 1}, cell);
  A.ddS3 = Array.from({length: 5 * 2}, cell); const DDT = [-0.06, -0.03, 0, 0.05];
  A.ex = Array.from({length: 8}, cell); const EXT = [-0.10, -0.05, -0.02, 0, 0.02, 0.05, 0.10];
  A.dayS3 = {}; // 며칠째 묶음 × S3 부호
  const HD = [3, 5, 7, 10, 15, 20, 30, 40]; for (const d of HD) A.hold[d] = [];
  const LS = [0.05, 0.07, 0.09, 0.12]; for (const L of LS) A.hit[L] = {n: 0, day: 0};
  const rule = {
    meta: {id: 'probe'},
    init(c) { c.st.lo = new Float64Array(H + 1); c.st.op = new Float64Array(H + 1); },
    see(c, o) {
      if (o.j === 0) c.st.op[o.d] = o.v;
      if (o.j !== 7) return null;
      c.st.lo[o.d] = o.dayLo;
      if (o.d < H) return null;
      // 길 끝: 지난 값만으로 셈을 모은다(파는 결정은 없음 · 끝까지 들고 있음)
      A.pathN++;
      const C = c.closes.slice(); C.push(o.v); const M = c.mkt, Lo = c.st.lo, b = c.buy;
      if (A.pathN % 5 === 0) A.sig.push(c.sig);
      for (const d of HD) A.hold[d].push(C[d] / b - 1 - COST);
      for (const L of LS) { for (let d = 1; d <= H; d++) if (Lo[d] <= b * (1 - L)) { A.hit[L].n++; A.hit[L].day += d; break; } }
      for (let d = 1; d <= H; d++) { A.drift[d] += Math.log(C[d] / C[d - 1]); A.dn[d]++; }
      for (let d = 1; d <= H - 1; d++) { const x = M[d], y = Math.log(C[d] / C[d - 1]), B = A.beta; B.n++; B.x += x; B.y += y; B.xy += x * y; B.xx += x * x; B.yy += y * y; }
      for (let d = 1; d <= H - 2; d++) { const a = M[d], bb = M[d + 1], Q = A.ac; Q.n++; Q.a += a; Q.b += bb; Q.ab += a * bb; Q.aa += a * a; Q.bb += bb * bb; }
      for (let d = 3; d <= H - 2; d++) { const a = M[d] + M[d - 1] + M[d - 2], bb = M[d + 1], Q = A.ac3; Q.n++; Q.a += a; Q.b += bb; Q.ab += a * bb; Q.aa += a * a; Q.bb += bb * bb; }
      let sc = 0;
      for (let d = 2; d <= H; d++) {
        const last = d - 1; sc += M[last];
        let s3 = 0, s5 = 0; for (let i = Math.max(1, last - 2); i <= last; i++) s3 += M[i]; for (let i = Math.max(1, last - 4); i <= last; i++) s5 += M[i];
        const S = {S1: M[last], S3: s3, S5: s5, SC: sc};
        const f1 = Math.log(C[d] / C[d - 1]);
        const has5 = d + 4 <= H, f5 = has5 ? Math.log(C[d + 4] / C[d - 1]) : NaN;
        let m5 = Infinity; if (has5) { for (let k = d; k <= d + 4; k++) m5 = Math.min(m5, Lo[k]); m5 = Math.log(m5 / C[d - 1]); }
        const has10 = d + 9 <= H, f10 = has10 ? Math.log(C[d + 9] / C[d - 1]) : NaN;
        const fm = d <= H - 1 ? M[d] : NaN;
        const put = (x) => { x.n++; x.f1 += f1; if (has5) { x.n5++; x.f5 += f5; if (f5 < -0.10) x.lo10++; if (m5 < Math.log(0.93)) x.hit7++; } if (has10) { x.n10++; x.f10 += f10; } if (Number.isFinite(fm)) { x.nm++; x.fm += fm; } };
        for (const k of Object.keys(TH)) if (d >= MIN[k]) put(A[k][bin(S[k], TH[k])]);
        if (d >= 4) { const dd = Math.log(C[d - 1] / b); put(A.ddS3[bin(dd, DDT) * 2 + (s3 < 0 ? 0 : 1)]); }
        if (d >= 3) put(A.ex[bin(Math.log(C[d - 1] / b) - sc, EXT)]);
        if (d >= 4) { const g = d <= 5 ? '2-5' : d <= 10 ? '6-10' : d <= 20 ? '11-20' : '21-40', key = g + (s3 < -0.01 ? ' S3<-1' : s3 > 0.01 ? ' S3>+1' : ' S3~0'); const x = A.dayS3[key] ?? (A.dayS3[key] = cell()); put(x); }
        if (A.pathN % 5 === 0) { for (const k of Object.keys(TH)) if (d >= MIN[k]) A.sample[k].push(S[k]); if (d <= H - 1) A.sample.M.push(M[d]); }
      }
      return null;
    },
  };
  return {rule, A, TH, DDT, EXT, HD, LS};
}

function qs(a, ps) { const s = Float64Array.from(a).sort(); return ps.map(p => s[Math.min(s.length - 1, Math.floor(p * (s.length - 1)))]); }
function cvar(a) { const s = Float64Array.from(a).sort(), k = Math.max(1, Math.floor(s.length * 0.05)); let v = 0; for (let i = 0; i < k; i++) v += s[i]; return v / k; }

const t0 = Date.now();
if (pArg === 'probe') {
  const {rule, A, TH, DDT, EXT, HD, LS} = probeRule();
  const m = run({rule, n: N, seed: SEED, split: 'train'});
  const x = m.train, out = [];
  out.push(`단 ${stepArg} probe(40장날 들고 있기) train mean ${pc(x.mean)} cvar5 ${pc(x.cvar5)} win ${pc(x.win)} days ${x.days} p5 ${pc(x.p5)} med ${pc(x.med)}  paths ${A.pathN}  ms ${Date.now() - t0}`);
  const B = A.beta, bxy = (B.xy / B.n - (B.x / B.n) * (B.y / B.n)) / (B.xx / B.n - (B.x / B.n) ** 2);
  const corr = Q => (Q.ab / Q.n - Q.a / Q.n * Q.b / Q.n) / Math.sqrt((Q.aa / Q.n - (Q.a / Q.n) ** 2) * (Q.bb / Q.n - (Q.b / Q.n) ** 2));
  out.push(`베타(회사 하루 오름 ~ 시장 하루 오름) ${bxy.toFixed(3)}  시장 하루 sd ${pc(Math.sqrt(B.xx / B.n - (B.x / B.n) ** 2))}  회사 하루 sd ${pc(Math.sqrt(B.yy / B.n - (B.y / B.n) ** 2))}  시장 이어짐(어제→오늘) ${corr(A.ac).toFixed(3)}  (3일합→다음날) ${corr(A.ac3).toFixed(3)}`);
  out.push(`sig 사분위 ${qs(A.sig, [0.1, 0.25, 0.5, 0.75, 0.9]).map(pc).join(' ')}`);
  for (const k of ['M', 'S1', 'S3', 'S5', 'SC']) out.push(`${k} 나눔 p5/p10/p25/p50/p75/p90/p95 ${qs(A.sample[k], [0.05, 0.1, 0.25, 0.5, 0.75, 0.9, 0.95]).map(pc).join(' ')}`);
  out.push('들고 있은 날별(장 끝에 팔면) mean / cvar5 / win: ' + HD.map(d => `${d}일 ${pc(A.hold[d].reduce((s, v) => s + v, 0) / A.hold[d].length)}/${pc(cvar(A.hold[d]))}/${pc(A.hold[d].filter(v => v > 0).length / A.hold[d].length)}`).join('  '));
  out.push('손절 닿는 몫(40장날 안 · 장 중 낮은 값) / 닿은 날 평균: ' + LS.map(L => `${L * 100}% ${pc(A.hit[L].n / A.pathN)}/${(A.hit[L].day / Math.max(1, A.hit[L].n)).toFixed(1)}일`).join('  '));
  const dr = []; for (let d = 1; d <= H; d++) dr.push((A.drift[d] / A.dn[d] * 100).toFixed(2)); out.push('날마다 고른 로그 오름(%) 1~40: ' + dr.join(' '));
  const show = (name, cells, labels) => { out.push(`-- ${name}: 묶음 | n | 오늘 f1 | 5일 f5 | 5일 −10% 아래 | 5일 안 −7% 닿음 | 10일 f10 | 다음날 시장`); cells.forEach((x, i) => { if (!x.n) return; out.push(`${labels[i].padEnd(16)} ${String(x.n).padStart(7)} ${pc(x.f1 / x.n).padStart(6)} ${pc(x.f5 / Math.max(1, x.n5)).padStart(6)} ${pc(x.lo10 / Math.max(1, x.n5)).padStart(6)} ${pc(x.hit7 / Math.max(1, x.n5)).padStart(6)} ${pc(x.f10 / Math.max(1, x.n10)).padStart(6)} ${pc(x.fm / Math.max(1, x.nm)).padStart(6)}`); }); };
  const lab = th => Array.from({length: th.length + 1}, (_, i) => i === 0 ? `< ${pc(th[0])}` : i === th.length ? `>= ${pc(th[i - 1])}` : `${pc(th[i - 1])}~${pc(th[i])}`);
  for (const k of Object.keys(TH)) show(k, A[k], lab(TH[k]));
  const ddl = lab(DDT).flatMap(l => [l + ' S3<0', l + ' S3>=0']); show('산 뒤 회사 오름 × 시장 3일합 부호', A.ddS3, ddl);
  show('산 뒤 회사 오름 − 시장 오름(넘은 몫)', A.ex, lab(EXT));
  const keys = Object.keys(A.dayS3).sort(); show('며칠째 × 시장 3일합', keys.map(k => A.dayS3[k]), keys);
  const txt = out.join('\n'); console.log(txt);
  fs.writeFileSync(path.join(HERE, `r21-probe-${stepArg}.txt`), txt + '\n');
  fs.appendFileSync(path.join(HERE, 'r21-log.jsonl'), JSON.stringify({step: +stepArg, note: note || 'probe', params: 'probe', train: x, ms: Date.now() - t0}) + '\n');
} else {
  const P = JSON.parse(pArg);
  const rs = [], ds = [], ws = [], gs = [];
  const rule = makeRule(P, (r, d, w, g) => { rs.push(r); ds.push(d); ws.push(w); gs.push(g); });
  const m = run({rule, n: N, seed: SEED, split: 'train'});
  const x = m.train, dg = diag(rs, ds, ws, gs);
  const ok = x.cvar5 >= -0.105 ? '잣대OK' : '잣대X';
  console.log(`단 ${stepArg} | mean ${pc(x.mean)} cvar5 ${pc(x.cvar5)} win ${pc(x.win)} days ${x.days} med ${pc(x.med)} p5 ${pc(x.p5)} perDay ${pc(x.perDay)} ${ok} | ${note} | ms ${Date.now() - t0}`);
  console.log(' 까닭별', JSON.stringify(dg.why));
  console.log(' 시장상태별(판 때)', JSON.stringify(dg.reg));
  if (Math.abs(dg.mean - x.mean * 100) > 0.011 || dg.n !== x.n) console.log(' !! 기록 셈이 엔진 셈과 다름', dg.mean, x.mean * 100, dg.n, x.n);
  fs.appendFileSync(path.join(HERE, 'r21-log.jsonl'), JSON.stringify({step: +stepArg, note, params: P, train: {mean: x.mean, med: x.med, win: x.win, days: x.days, perDay: x.perDay, p5: x.p5, cvar5: x.cvar5, why: x.why}, diag: dg, ms: Date.now() - t0}) + '\n');
}
