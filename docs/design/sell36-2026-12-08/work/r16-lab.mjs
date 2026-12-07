// r16 실험 틀 — 「장 중 되돌림」 갈래의 여러 꼴을 한 번에 굴려 본다(엔진은 그대로 · train 5만 번 · seed 20261208)
// 쓰는 법: node work/r16-lab.mjs <steps.json> [n=50000] [split=train]
//   steps.json = [{tag: '단 이름', p: {...꼴 값}}, ...] · 결과는 한 줄씩 찍고 work/r16-runs.jsonl 에 덧붙인다
import {load, run} from '../engine.mjs';
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));

// 꼴 만들기 — p 값으로 파는 법 하나를 짓는다(앞날 값은 안 봄 · c · o 만 씀)
export function make(p) {
  const P = {
    x: 0.03,        // 그날 가장 높은 값에서 x 만큼 내려오면 판다(null = 끔)
    xs: null,       // 있으면 x = xs × 하루 흔들림(sig)
    xMin: 0, xMax: 1, // xs 를 쓸 때 x 의 아래 · 위 끝
    hiRef: 'day',   // 'day' = 오늘 가장 높은 값 · 'dayPrev' = 오늘 높은 값과 어제 장 끝 가운데 큰 것
    y: null,        // 오늘 높은 값이 어제 장 끝보다 y 넘게 올라야 켬(그날 오른 폭 조건)
    g: null,        // 오늘 높은 값이 산 값보다 g 넘게 올라야 켬(벌고 있을 때만)
    gLo: null,      // 지금 값이 산 값보다 gLo 아래면 켜지 않음
    lossOnly: null, // 있으면 지금 값이 산 값 × (1 + lossOnly) 아래일 때만 켬(지고 있을 때만)
    xWin: null,     // 있으면 이기고 있을 때(지금 값 ≥ 산 값 × (1 + lossOnly)) 쓰는 x(지고 있을 때는 x)
    jmin: 1, jmax: 7, // 장 중 몇 째 때부터 몇 째 때까지 볼지(0 = 9시 · 7 = 장 끝)
    dmin: 1,        // 며칠째부터 켤지
    dmax: 99,       // 며칠째까지 켤지
    L: null,        // 산 값보다 L 내리면 판다(손절선)
    Ls: null,       // 있으면 L = Ls × sig
    LMin: 0, LMax: 1,
    date: 'none',   // 'all' = 정한 날 9시 판다 · 'loser' = 정한 날부터 9시에 산 값 × (1 + m) 아래면 판다 · 'none'
    m: 0,
    dateJ: 0,       // 정한 날 볼 때(0 = 9시)
    dateAdd: 0,     // 정한 날에 더할 날(정한 날 + dateAdd)
    dateMax: 99,    // 이 날이 되면 무조건 판다(9시)
    frac: 1,        // 되돌림에 팔 몫
    once: false,    // true 면 하루에 한 번만 되돌림으로 판다(몫을 나눠 팔 때)
    peakT: null,    // 산 뒤 가장 높은 값에서 peakT 내리면 판다(여러 날 트레일링 · 견주려고)
    lock: null,     // {g, k}: 산 값보다 g 넘게 오른 적이 있으면 산 값 × (1 + k) 아래로 오면 판다(본전 지키기)
    ...p,
  };
  return {
    meta: {id: 'r16-lab', name: 'lab', idea: '', params: P},
    init(c) { c.st.lastD = 0; c.st.sold = 0; },
    see(c, o) {
      const nd = c.n + P.dateAdd;
      if (o.j === P.dateJ && o.d >= P.dateMax) return {why: 'D'};
      if (P.date !== 'none' && o.d >= nd && o.j === P.dateJ) {
        if (P.date === 'all') return {why: 'd'};
        if (P.date === 'loser' && o.v < c.buy * (1 + P.m)) return {why: 'd'};
      }
      const L = P.Ls != null ? Math.min(P.LMax, Math.max(P.LMin, P.Ls * c.sig)) : P.L;
      if (L != null && (P.Lj !== 'close' || o.j === 7) && o.v <= c.buy * (1 - L)) return {why: 'c'};
      if (P.L2 != null && o.v <= c.buy * (1 - P.L2)) return {why: 'C'}; // 장 중 깊은 손절(장 끝 손절과 함께 쓸 때)
      // 둘째 되돌림(지고 있을 때 장 중 무너짐 잡기): 지금 값 ≤ 산 값 × (1 + t2v) 이고 오늘 높은 값(t2ref)에서 t2x 내려오면
      if (P.t2x != null && o.j >= (P.t2jmin ?? 1) && o.v <= c.buy * (1 + (P.t2v ?? 0))) {
        const h2 = P.t2ref === 'dayPrev' ? Math.max(o.dayHi, o.prev) : o.dayHi;
        if (o.v <= h2 * (1 - P.t2x) && (P.t2z == null || o.v <= o.prev * (1 - P.t2z))) return {why: 'R'};
      }
      if (P.lock && c.peak >= c.buy * (1 + P.lock.g) && o.v <= c.buy * (1 + P.lock.k)) return {why: 'k'};
      if (P.peakT != null && c.peak > c.buy && o.v <= Math.max(c.peak, o.dayHi) * (1 - P.peakT)) return {why: 't'};
      let x = P.xs != null ? Math.min(P.xMax, Math.max(P.xMin, P.xs * c.sig)) : P.x;
      if (P.lossOnly != null && o.v >= c.buy * (1 + P.lossOnly)) x = P.xWin;
      if (x != null && o.d >= P.dmin && o.d <= P.dmax && o.j >= P.jmin && o.j <= P.jmax) {
        if (P.once && c.st.lastD === o.d) return null;
        const hi = P.hiRef === 'dayPrev' ? Math.max(o.dayHi, o.prev) : P.hiRef === 'prev' ? o.prev : o.dayHi;
        if (P.y != null && hi < o.prev * (1 + P.y)) return null;
        if (P.yMax != null && o.dayHi > o.prev * (1 + P.yMax)) return null; // 오늘 높은 값이 어제 장 끝보다 yMax 넘게 오른 날은 끔
        let z = P.zs != null ? Math.min(P.zMax ?? 1, Math.max(P.zMin ?? 0, P.zs * c.sig)) : P.z;
        if (P.zTiers) { const t = P.zTiers.find(t => o.prev >= c.buy * (1 + t.g)); if (t) z = t.z; }
        if (z != null && o.v > o.prev * (1 - z)) return null; // 그날 어제 장 끝보다 z 넘게 빠졌을 때만
        const gHi = P.gRef === 'prev' ? o.prev : P.gRef === 'dayHi' ? o.dayHi : P.gRef === 'peak' ? Math.max(c.peak, o.dayHi) : hi;
        if (P.g != null && gHi < c.buy * (1 + P.g)) return null;
        if (P.tiers) { const t = P.tiers.find(t => hi >= c.buy * (1 + t.g)); if (t) x = t.x; }
        if (P.gLo != null && o.v < c.buy * (1 + P.gLo)) return null;
        if (o.v <= hi * (1 - x)) { c.st.lastD = o.d; return {why: 'r', frac: P.frac}; }
      }
      return null;
    },
  };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const [f, n = '50000', split = 'train', seedArg = '20261208'] = process.argv.slice(2); const SEED = +seedArg;
  const steps = JSON.parse(fs.readFileSync(f, 'utf8'));
  load();
  const out = path.join(HERE, 'r16-runs.jsonl');
  const p2 = x => (x * 100).toFixed(2);
  for (const s of steps) {
    let rule;
    if (s.file) rule = await import(path.resolve(HERE, '..', s.file));
    else rule = make(s.p ?? {});
    const t0 = Date.now();
    const m = run({rule, n: +n, seed: SEED, split});
    const x = m[split];
    const ok = x.cvar5 >= -0.105 ? 'OK' : '--';
    console.log(`${(s.tag ?? '').padEnd(22)} mean ${p2(x.mean).padStart(6)} cvar5 ${p2(x.cvar5).padStart(7)} ${ok} win ${p2(x.win)} days ${String(x.days).padStart(6)} perDay ${p2(x.perDay).padStart(5)} med ${p2(x.med).padStart(6)} p5 ${p2(x.p5).padStart(7)} ${JSON.stringify(x.why)} ${Date.now() - t0}ms`);
    fs.appendFileSync(out, JSON.stringify({tag: s.tag, p: s.p ?? null, file: s.file ?? null, n: +n, split, seed: SEED, at: new Date().toISOString(), stat: x}) + '\n');
  }
}
