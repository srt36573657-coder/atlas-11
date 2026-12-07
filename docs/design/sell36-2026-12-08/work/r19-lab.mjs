// r19 실험대 — 「날이 갈수록 좁아지는 트레일링」 꼴을 값(p)으로 지어 train 5만 번씩 잰다
//   쓰는 법: node work/r19-lab.mjs '<variants json>' [ref 차례=0] [n=50000] [split=train] [seed=20261208]
//   variants = [{name, p}] · p 는 아래 mk() 의 값 · 같은 씨앗 → 같은 길(짝 지은 차이 ± 표준오차도 셈)
import {load, run} from '../engine.mjs';
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const COST = 0.0025;

// ── 파는 법 짓기 ─────────────────────────────────────────────
// 폭 w(d, g): d = 며칠째(또는 높은 값 뒤 며칠) · g = 번 몫(peak/buy-1)
export function width(p, c, d, g) {
  const s = p.unit === 'sig' ? c.sig : 1;            // 'sig' 이면 폭을 하루 흔들림(σ)의 몇 배로
  const w0 = p.w0 * s, wf = p.wf * s;
  const t = Math.max(0, d - (p.d0 ?? 1));             // 좁히기 시작 날 d0(기본 1일째부터)
  let w;
  switch (p.shape ?? 'lin') {
    case 'lin': w = w0 - p.k * s * t; break;                        // 날마다 k 씩
    case 'exp': w = wf + (w0 - wf) * Math.exp(-p.k * t); break;     // 날마다 e^-k 배로 바닥에 다가감
    case 'hyp': w = w0 / (1 + p.k * t); break;                      // 1/(1+kt)
    case 'sqrt': w = w0 / Math.sqrt(1 + p.k * t); break;            // 1/√(1+kt)
    case 'step': w = t < p.k ? w0 : (t < 2 * p.k ? (w0 + wf) / 2 : wf); break; // 계단 셋
    case 'flat': w = w0; break;                                     // 안 좁힘(견줌)
    default: throw new Error('shape ' + p.shape);
  }
  if (p.g) w = (p.gmode === 'mul') ? w / (1 + p.g * g / (p.gunit === 'sig' ? c.sig : 1)) : w - p.g * g; // 번 몫이 클수록 좁힘
  return Math.max(wf, w);
}

export function mk(p, name = 'v') {
  const chk = p.when ?? 'all';  // all = 9시·한 시간마다·장 끝 · hourly = 9시 빼고 · close = 장 끝 값 보고 장 끝 · close6 = 15:01 보고 장 끝
  const okJ = j => chk === 'all' ? true : chk === 'hourly' ? j >= 1 : chk === 'close' ? j === 7 : chk === 'close6' ? j === 6 : chk === 'open_close' ? (j === 0 || j === 7) : true;
  const meta = {id: 'r19lab', name, idea: '', params: p};
  function init(c) { c.st.pk = c.buy; c.st.pkd = 0; c.st.ipk = c.buy; c.st.ipkd = 0; c.st.due = null; c.st.sar = null; c.st.af = null; c.st.lastClose = c.buy; c.st.part = 0; }
  function see(c, o) {
    const st = c.st, d = o.d, j = o.j;
    if (c.peak > st.ipk) { st.ipk = c.peak; st.ipkd = (j === 0 ? d - 1 : d); }   // 장 중 높은 값이 마지막으로 바뀐 날
    // 어제 장 끝까지의 장 끝 높은 값(closes) — 날이 바뀔 때 갱신
    if (j === 0 && d > 1) { const cl = c.closes[c.closes.length - 1]; if (cl > st.pk) { st.pk = cl; st.pkd = d - 1; } st.lastClose = cl; if (p.form === 'sar') sarStep(c, cl); }
    if (j === 0 && d === 1 && p.form === 'sar') { st.sar = c.buy * (1 - p.L); st.af = p.af0; st.ep = c.buy; }
    if (st.due && j === 7) { const w = st.due; st.due = null; return {why: w}; }   // close6: 15:01 에 정하고 장 끝에 팖
    if (st.dueOpen && j === 0) { const w = st.dueOpen; st.dueOpen = null; return {why: w}; } // 다음 날 9시 팔기
    // 들고 있는 날 끝(T)
    const T = p.T ?? 40;
    if (p.lastGap != null && d >= T && j === 0 && o.v >= o.prev * Math.exp(p.lastGap * c.sig)) return {why: 'T0'};  // 마지막 날 9시에 올라서 열면 그때 팖
    if (p.Tat === 'open' ? (d >= T && j === 0) : (d >= T && j === 7)) return {why: 'T'};
    // 정한 날
    if (p.date === 'n' && d >= c.n && j === 0) return {why: 'd'};
    if (p.date === 'nloss' && d >= c.n && j === 0 && !st.dchk) { st.dchk = 1; if (o.v < c.buy * (1 + (p.dmin ?? 0))) return {why: 'd'}; }
    if (p.date === 'nx' && d >= c.n + (p.dx ?? 0) && j === 0) return {why: 'd'};
    const v = o.v;
    // 손절선(산 값 아래 L) — when 때에 봄(기본 모든 때)
    let L = p.L;
    if (L != null && okJ(j)) {
      if (p.Lunit === 'sig') L = Math.min(p.Lmax ?? 0.5, Math.max(p.Lmin ?? 0, p.L * c.sig));
      if (p.Lb != null) L = Math.min(p.Lmax ?? 0.2, Math.max(p.Lmin ?? 0.02, p.L - p.Lb * (c.sig - (p.Ls0 ?? 0.03))));  // 흔들림 클수록 L 좁게(Lb>0)
      if (p.Lk) L = Math.max(p.Lf ?? 0, L - p.Lk * Math.max(0, d - (p.Ld0 ?? 1)));   // 날이 갈수록 손절선도 좁힘
      if (p.Lc && j === 7) L = L - p.Lc * (p.LcUnit === 'sig' ? c.sig : 1);          // 장 끝에는 손절선을 조금 좁혀 밤사이 뚝 떨어짐을 피함
      if (p.Lo && j === 0) L = L + p.Lo * c.sig;                                      // 9시(잡음 큰 첫 값)에는 손절선을 넓히거나(+) 좁힘(−)
      if (v <= c.buy * (1 - L)) return fire(c, o, 'c', chk);
    }
    const tj = p.whenTrail ?? chk;   // 트레일링을 보는 때(따로 정할 수 있음)
    const okT = tj === 'all' ? true : tj === 'hourly' ? j >= 1 : tj === 'close' ? j === 7 : tj === 'close6' ? j === 6 : true;
    if (!okT) return null;
    // 본전 지키기: 번 몫이 be 넘은 뒤에는 산 값(+beLock) 아래로 오면 팖
    if (p.be != null) { const P0 = (p.peak === 'close') ? st.pk : c.peak; const G0 = P0 / c.buy - 1;
      if (G0 >= p.be && v <= c.buy * (1 + (p.beLock ?? COST) + (p.rat ?? 0) * (G0 - p.be))) return fire(c, o, 'b', tj); }   // rat: 문턱 넘은 번 몫의 rat 만큼 지키는 선을 올림(번 몫이 클수록 좁아짐)
    if (p.form === 'sar') { if (st.sar != null && v <= st.sar) return fire(c, o, 't', tj); return null; }
    if (p.noTrail) return null;
    // 트레일링: 높은 값 P 에서 w 만큼 내리면 팖
    const P = (p.peak === 'close') ? st.pk : c.peak;
    const g = P / c.buy - 1;
    if (g < (p.act ?? -1)) return null;               // 번 몫이 act 넘어야 트레일링 켬
    const dd = (p.clock === 'sincepk') ? (1 + d - (p.peak === 'close' ? st.pkd : st.ipkd)) : d;
    const w = width(p, c, dd, Math.max(0, g));
    if (v <= P * (1 - w)) return fire(c, o, 't', tj);
    return null;
  }
  function fire(c, o, why, cad) {
    if (p.nextOpen && o.j !== 0) { c.st.dueOpen = why; return null; }
    if (cad === 'close6') { c.st.due = why; return null; }   // 15:01 에 정하고 장 끝에 팖
    if (p.partial && why === 't' && !c.st.part) { c.st.part = 1; return {why: why + 'h', frac: p.partial}; }
    return {why};
  }
  function sarStep(c, cl) {   // 패러볼릭 SAR(장 끝마다): 새 높은 값마다 가속 af 를 올려 선이 빨리 따라붙음
    const st = c.st; if (st.sar == null) return;
    if (cl > st.ep) { st.ep = cl; st.af = Math.min(p.afMax, st.af + p.afStep); }
    st.sar = st.sar + st.af * (st.ep - st.sar);
  }
  return {meta, init, see};
}

// ── 한 번마다 늘고 준 몫 적기(짝 지은 견줌용) — 엔진과 같은 셈을 따로 함 ──
function recorder(rule) {
  const R = []; let cur = null;
  const fin = () => { if (!cur) return; const last = cur.c.closes[cur.c.closes.length - 1]; const got = cur.got + Math.max(0, cur.held) * last; R.push(got / cur.c.buy - 1 - COST); cur = null; };
  return {R, fin, rule: {meta: rule.meta, init(c) { fin(); cur = {c, got: 0, held: 1}; rule.init(c); },
    see(c, o) { const s = rule.see(c, o); if (s) { const f = Math.min(cur.held, s.frac > 0 ? s.frac : 1); cur.got += f * o.v; cur.held -= f; } return s; }}};
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const [vj, refI = '0', n = '50000', split = 'train', seed = '20261208', tag = ''] = process.argv.slice(2);
  const vs = JSON.parse(vj); load();
  const out = []; let ref = null;
  const P = x => (x * 100).toFixed(2);
  for (let i = 0; i < vs.length; i++) {
    const v = vs[i]; const rec = recorder(mk(v.p, v.name));
    const m = run({rule: rec.rule, n: +n, seed: +seed, split}); rec.fin();
    const x = m[split] ?? m.all;
    let mine = 0; for (const r of rec.R) mine += r; mine /= rec.R.length;
    if (Math.abs(mine - x.mean) > 1e-5) console.log('!! 기록 셈 어긋남', mine, x.mean);
    if (i === +refI) ref = rec.R;
    out.push({v, x, R: rec.R});
  }
  for (const {v, x, R} of out) {
    let dm = '', ds = '';
    if (ref && R !== ref) { let s = 0, q = 0; for (let k = 0; k < R.length; k++) { const e = R[k] - ref[k]; s += e; q += e * e; } const mu = s / R.length, se = Math.sqrt(Math.max(0, q / R.length - mu * mu) / R.length); dm = P(mu); ds = P(se); }
    const line = `${v.name.padEnd(30)} mean ${P(x.mean).padStart(6)} med ${P(x.med).padStart(6)} win ${P(x.win)} days ${x.days.toFixed(2).padStart(5)} perDay ${P(x.perDay)} p5 ${P(x.p5)} cvar5 ${P(x.cvar5)} ${x.cvar5 >= -0.105 ? 'OK ' : 'XX '} d ${dm ? (dm + '±' + ds) : 'ref'} ${JSON.stringify(x.why)}`;
    console.log(line);
    fs.appendFileSync(path.join(HERE, 'r19-log.jsonl'), JSON.stringify({tag, name: v.name, p: v.p, n: +n, split, seed: +seed, mean: x.mean, med: x.med, win: x.win, days: x.days, perDay: x.perDay, p5: x.p5, cvar5: x.cvar5, why: x.why, dm, ds}) + '\n');
  }
}
