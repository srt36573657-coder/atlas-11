// r36 일꾼 실험실 — 「돈이 오래 불어나는 쪽(켈리 · 로그 기대값)」
//   README 셈(mean · med · win · days · perDay · p5 · cvar5)에 더해 로그 기대값을 함께 센다
//   glog = E[log(1+r)] (한 번 사고팔 때 돈이 거듭 불어나는 빠르기) · gday = Σlog(1+r) ÷ Σdays (하루당)
//   fK · gK = 켈리 몫(f 를 걸면 E[log(1+f·r)] 가 가장 큼)과 그때 빠르기 — 셈일 뿐(권하는 말 아님)
// 쓰는 법: node work/r36-lab.mjs '<json 꼴>' '<단 이름>' [n=50000] [split=train] [seed=20261208]
//          node work/r36-lab.mjs rules/r36.mjs '<이름>' ...   (파일 법을 그대로 잴 때)
// 자료는 엔진의 load() 로만 받는다(train 묶음을 엔진과 똑같이 다시 만듦) · 파는 법은 앞날 값을 못 본다
import {load, one} from '../engine.mjs';
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath, pathToFileURL} from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));

// ── 여러 꼴을 담는 파는 법 하나(값 P 로 꼴을 고름) ─────────────────────────────
//  s        손절: 산 값의 (1 − s) 아래면 다 판다 · sK: s = sK × sig · sA,sB: s = sA − sB × sig · sMin/sMax 로 가둠
//  sJ       손절을 보는 때: 'all'(8번 모두 · 기본) | 'close'(장 끝만) | 'c9'(9시 · 장 끝)
//  tDD      트레일링: 산 뒤 가장 높았던 값에서 tDD 만큼 내리면 판다(tAct: 그만큼 오른 뒤부터) · tK: tDD = tK × sig
//  beAct    본전 지키기: beAct 만큼 오른 적 있으면 산 값의 (1 + beLock) 아래에서 판다
//  tp       [[오름, 몫], …] 오르면 몫만큼 나눠 판다
//  pd       [[날, 몫], …] 그날 9시에 몫만큼 나눠 판다(때 나눠 팔기)
//  Ld,Lx    Ld 날 9시에 산 값의 (1 + Lx) 아래면 판다(지는 것만 날로 자름)
//  T        들고 있는 날 끝(그날 Tj 때 · 기본 9시) · Tn: T = 꾀가 정한 날 + Tn · smart: 9시 값이 어제보다 높으면 9시, 아니면 장 끝
//  sigCut   산 날 흔들림 sig 가 sigCut 보다 크면 T = Thi(ThiN 이면 꾀가 정한 날)
//  rvCut    산 뒤 하루 흔들림(장 끝끼리)이 rvCut 보다 크면 그날 장 끝에 판다(rvFrom 날부터)
//  kel      켈리 몫: f = min(1, kel ÷ sig²) 만 들고 (1 − f) 는 kelD 날(기본 1) kelJ 때(기본 9시)에 판다
//  L        한 번 전체 손절: (이미 판 돈 + 남은 몫 × 지금 값) ÷ 산 값 − 1 이 −L 아래면 다 판다
// DIAG: 실험실이 한 번 굴린 뒤 흔들림 칸으로 나눠 보려고 sig 를 적어 둠(파는 법은 이것을 읽지 않음)
export const DIAG = {sig: 0};
export function mk(P = {}) {
  const meta = {id: 'r36lab', name: 'lab', idea: '', params: P};
  const sJ = P.sJ ?? 'all';
  const stopOk = j => sJ === 'all' || (sJ === 'close' && j === 7) || (sJ === 'c9' && (j === 0 || j === 7));
  function init(c) {
    const st = c.st, sg = c.sig;
    let s = P.s ?? null;
    if (P.sK != null) s = P.sK * sg;
    if (P.sA != null) s = P.sA - (P.sB ?? 0) * sg;
    if (s != null) { if (P.sMin != null) s = Math.max(P.sMin, s); if (P.sMax != null) s = Math.min(P.sMax, s); }
    st.s = s;
    let T = P.T ?? 40;
    if (P.Tn != null) T = c.n + P.Tn;
    if (P.sigCut != null && sg > P.sigCut) T = P.ThiN ? c.n : (P.Thi ?? c.n);
    st.T = T; st.tp = 0; st.pd = 0;
    // sv: 켈리 몫에 쓰는 흔들림 — 'sig'(60날 · 기본) | 'r20'(지난 20날) | 'mix'(둘 제곱 평균의 제곱근) | 'max'
    let sk = sg;
    if (P.sv === 'down') { // 내리는 쪽 흔들림(60날 · 0 아래 몫의 제곱 평균 × 2 의 제곱근 · 고르면 σ 와 같음)
      const a = c.past; let q = 0, k = 0;
      for (let i = 1; i < a.length; i++) { const x = Math.log(a[i] / a[i - 1]); if (Number.isFinite(x)) { if (x < 0) q += x * x; k++; } }
      sk = k > 10 ? Math.max(0.005, Math.sqrt(2 * q / k)) : sg;
    } else if (P.sv && P.sv !== 'sig') {
      const a = c.past; let m = 0, q = 0, k = 0;
      for (let i = a.length - 20; i < a.length; i++) { const x = Math.log(a[i] / a[i - 1]); if (Number.isFinite(x)) { m += x; q += x * x; k++; } }
      const s20 = k > 5 ? Math.max(0.005, Math.sqrt(Math.max(0, q / k - (m / k) ** 2))) : sg;
      sk = P.sv === 'r20' ? s20 : P.sv === 'max' ? Math.max(sg, s20) : Math.sqrt((sg * sg + s20 * s20) / 2);
    }
    st.kf = P.kel != null ? Math.min(1, P.kel / (sk * sk)) : 1; st.kd = false; st.got = 0;
    // hotZ: 산 날 앞 20날 오름 ÷ (sig × √20) 이 hotZ 를 넘으면(치솟음) 켈리 몫 × hotF(기본 0.5)
    if (P.hotZ != null && P.kel != null) { const a = c.past, z = Math.log(a[a.length - 1] / a[a.length - 21]) / (sg * Math.sqrt(20)); if (z > P.hotZ) st.kf *= (P.hotF ?? 0.5); }
    DIAG.sig = sg;
  }
  function see(c, o) {
    const s = decide(c, o);
    if (s && s.frac > 0 && s.frac < c.held - 1e-9) c.st.got += s.frac * o.v / c.buy;
    return s;
  }
  function decide(c, o) {
    const st = c.st, b = c.buy, v = o.v, j = o.j, d = o.d;
    if (st.s != null && stopOk(j) && v <= b * (1 - st.s)) return {why: 'c'};
    if (P.L != null && stopOk(j) && st.got + c.held * v / b - 1 <= -P.L) return {why: 'c'};
    // kelSmart: true = 9시 값이 어제보다 높으면 9시, 아니면 장 끝 · 2 = 그날 값이 어제 장 끝 이상인 첫 때, 없으면 장 끝
    const kelNow = P.kelSmart === 2 ? (v >= o.prev || j === 7) : P.kelSmart ? ((j === 0 && v >= o.prev) || j === 7) : j === (P.kelJ ?? 0);
    if (!st.kd && st.kf < 1 && d >= (P.kelD ?? 1) && kelNow) { st.kd = true; return st.kf <= 1e-6 ? {why: 'k'} : {why: 'k', frac: 1 - st.kf}; }
    // trim: 켈리 몫 지키기 — 남은 몫의 값 ÷ 한 번 전체 돈 이 kf × (1 + trim) 를 넘으면 kf 까지 덜어 냄
    if (P.trim != null && st.kd && st.kf < 1) {
      const pv = c.held * v / b, W = st.got + pv;
      if (pv / W > st.kf * (1 + P.trim)) { const x = c.held - st.kf * W * b / v; if (x > 1e-6) return {why: 'r', frac: x}; }
    }
    if (P.beAct != null && c.peak >= b * (1 + P.beAct) && v <= b * (1 + (P.beLock ?? 0))) return {why: 'b'};
    if (P.tDD != null || P.tK != null) {
      const dd = P.tK != null ? P.tK * c.sig : P.tDD;
      if (c.peak >= b * (1 + (P.tAct ?? 0)) && v <= c.peak * (1 - dd)) return {why: 't'};
    }
    if (P.tp && st.tp < P.tp.length && v >= b * (1 + P.tp[st.tp][0])) { const f = P.tp[st.tp][1]; st.tp++; return {why: 'p', frac: f}; }
    if (P.pd && st.pd < P.pd.length && d >= P.pd[st.pd][0] && j === 0) { const f = P.pd[st.pd][1]; st.pd++; return {why: 'q', frac: f}; }
    if (P.Ld != null && d >= P.Ld && j === 0 && v < b * (1 + (P.Lx ?? 0))) return {why: 'L'};
    if (P.rvCut != null && j === 7 && d >= (P.rvFrom ?? 5)) {
      const a = c.closes; let m = 0, q = 0, k = 0;
      for (let i = 1; i < a.length; i++) { const x = Math.log(a[i] / a[i - 1]); m += x; q += x * x; k++; }
      const x = Math.log(v / a[a.length - 1]); m += x; q += x * x; k++;
      if (k >= 3 && Math.sqrt(Math.max(0, q / k - (m / k) ** 2)) > P.rvCut) return {why: 'v'};
    }
    if (d >= st.T) {
      if (P.smart) { if ((j === 0 && v >= o.prev) || j === 7) return {why: 'd'}; }
      else if (j === (P.Tj ?? 0)) return {why: 'd'};
    }
    return null;
  }
  return {meta, init, see};
}

// ── 셈(엔진 stats 와 같은 셈 + 로그) ─────────────────────────────────────────
export function stats(rs, ds, ws) {
  const n = rs.length; let s = 0, win = 0, sd = 0, lg = 0, bad = 0, mn = Infinity;
  for (let i = 0; i < n; i++) { const r = rs[i]; s += r; if (r > 0) win++; sd += ds[i]; if (r < mn) mn = r; const x = 1 + r; if (x > 0) lg += Math.log(x); else { lg += Math.log(1e-9); bad++; } }
  const so = Float64Array.from(rs).sort(), k5 = Math.max(1, Math.floor(n * 0.05)); let cv = 0; for (let i = 0; i < k5; i++) cv += so[i];
  const pct = q => so[Math.min(n - 1, Math.max(0, Math.floor(q * (n - 1))))];
  // 켈리: g(f) = E[log(1 + f r)] 가 가장 큰 f (0 ~ 4 · 1 + f r > 0 인 곳만) — 황금 나눔
  const g = f => { let t = 0; for (let i = 0; i < n; i++) t += Math.log(1 + f * rs[i]); return t / n; };
  let lo = 0, hi = Math.min(4, mn < 0 ? 0.999 / -mn : 4); const ph = (Math.sqrt(5) - 1) / 2;
  let x1 = hi - ph * (hi - lo), x2 = lo + ph * (hi - lo), g1 = g(x1), g2 = g(x2);
  for (let it = 0; it < 40; it++) { if (g1 < g2) { lo = x1; x1 = x2; g1 = g2; x2 = lo + ph * (hi - lo); g2 = g(x2); } else { hi = x2; x2 = x1; g2 = g1; x1 = hi - ph * (hi - lo); g1 = g(x1); } }
  const fK = (lo + hi) / 2, r6 = x => Math.round(x * 1e6) / 1e6;
  return {n, mean: r6(s / n), med: r6(pct(0.5)), win: r6(win / n), days: Math.round(sd / n * 1000) / 1000, perDay: r6(s / sd),
    p5: r6(pct(0.05)), cvar5: r6(cv / k5), glog: r6(lg / n), gday: r6(lg / sd), fK: Math.round(fK * 1000) / 1000, gK: r6(g(fK)), bad,
    why: Object.fromEntries([...ws.entries()].sort((a, b) => b[1] - a[1]))};
}

const EDGE = [0.02, 0.025, 0.03, 0.035, 0.04, 0.05, 0.06, Infinity];
export function measure(rule, {n = 50000, split = 'train', seed = 20261208, diag = false} = {}) {
  const D = load();
  const pool = split === 'train' ? D.ep.train.map(e => [...e, 0]) : split === 'test' ? D.ep.test.map(e => [...e, 1])
    : [...D.ep.train.map(e => [...e, 0]), ...D.ep.test.map(e => [...e, 1])];
  const R = [[], []], Dd = [[], []], W = [new Map(), new Map()], Ra = new Float64Array(n), Da = new Float64Array(n), Wa = new Map();
  const B = EDGE.map(() => ({k: 0, s: 0, lg: 0, d: 0}));
  for (let i = 0; i < n; i++) { const x = one(rule, seed, i, pool, D.H); Ra[i] = x.r; Da[i] = x.days; R[x.sp].push(x.r); Dd[x.sp].push(x.days); W[x.sp].set(x.why, (W[x.sp].get(x.why) ?? 0) + 1); Wa.set(x.why, (Wa.get(x.why) ?? 0) + 1);
    if (diag) { const b = B[EDGE.findIndex(e => DIAG.sig < e)]; b.k++; b.s += x.r; b.lg += Math.log(Math.max(1e-9, 1 + x.r)); b.d += x.days; } }
  const bins = diag ? B.map((b, i) => ({lt: EDGE[i], share: Math.round(b.k / n * 1000) / 1000, mean: b.k ? Math.round(b.s / b.k * 1e5) / 1e5 : null, glog: b.k ? Math.round(b.lg / b.k * 1e5) / 1e5 : null, days: b.k ? Math.round(b.d / b.k * 10) / 10 : null})) : null;
  return {all: stats(Ra, Da, Wa), train: R[0].length ? stats(R[0], Dd[0], W[0]) : null, test: R[1].length ? stats(R[1], Dd[1], W[1]) : null, bins};
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [spec, label = '', n = '50000', split = 'train', seed = '20261208'] = process.argv.slice(2);
  const rule = spec.endsWith('.mjs') ? await import(pathToFileURL(path.resolve(spec)).href) : mk(JSON.parse(spec));
  const diag = !spec.endsWith('.mjs');
  const t0 = Date.now(); const m = measure(rule, {n: +n, split, seed: +seed, diag}); const ms = Date.now() - t0;
  const x = split === 'all' ? m.all : m[split];
  const p = v => (v * 100).toFixed(2);
  console.log(`${label} | mean ${p(x.mean)} | cvar5 ${(x.cvar5 * 100).toFixed(3)} | win ${p(x.win)} | days ${x.days} | glog ${p(x.glog)} | gday ${(x.gday * 100).toFixed(3)} | med ${p(x.med)} | p5 ${p(x.p5)} | fK ${x.fK} gK ${p(x.gK)} | ${JSON.stringify(x.why)} | ${ms}ms`);
  if (split === 'all') for (const k of ['train', 'test']) { const y = m[k]; if (y) console.log(`  ${k} mean ${p(y.mean)} cvar5 ${p(y.cvar5)} win ${p(y.win)} days ${y.days} glog ${p(y.glog)}`); }
  if (m.bins) console.log('  흔들림칸 ' + m.bins.map(b => `<${b.lt === Infinity ? '∞' : (b.lt * 100).toFixed(1)}: ${(b.share * 100).toFixed(1)}% m${b.mean == null ? '-' : p(b.mean)} g${b.glog == null ? '-' : p(b.glog)} d${b.days}`).join(' · '));
  fs.appendFileSync(path.join(HERE, 'r36-log.jsonl'), JSON.stringify({label, spec: spec.endsWith('.mjs') ? spec : JSON.parse(spec), n: +n, split, seed: +seed, ms, res: x, bins: m.bins}) + '\n');
}
