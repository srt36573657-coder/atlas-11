// r06 샹들리에 출구 — 실험대(36단 잴 때만 씀 · 엔진은 고치지 않음)
//   쓰는 법: node work/r06-lab.mjs '<단 이름>' '<설정 JSON>' [n=50000] [split=train]
//   결과 한 줄을 work/r06-runs.jsonl 에 덧붙임
import {load, run} from '../engine.mjs';
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));

export const BASE = {
  k: 3,            // 가장 높았던 값에서 k × σ 내려오면 팖
  form: 'lin',     // lin: 높은 값 × (1 − kσ) · log: 높은 값 × e^(−kσ)
  peak: 'all',     // all: 엔진 c.peak(장 중 값 포함) · close: 장 끝 값만
  chk: 'hour',     // hour: 모든 때 · close: 장 끝에 보고 장 끝 값에 팖 · next: 장 끝에 보고 다음 날 9시 · c9: 9시와 장 끝
  act: 0,          // 켜는 때: 높은 값이 산 값 × (1 + act × σ) 넘은 뒤에만 따라감(0 = 처음부터)
  actDay: 0,       // 켜는 때: 이 날부터 따라감(0 = 처음부터)
  floor: 0,        // 바닥선: 산 값 × (1 − floor) 아래면 팖(0 = 없음)
  floorS: 0,       // 바닥선(σ 꼴): 산 값 × (1 − floorS × σ) 아래면 팖(0 = 없음)
  floorChk: 'same',// 바닥선 보는 때: same(따라가기와 같음) · hour · close · next
  hiS: 0, hiF: 0.04, // 흔들림 큰 회사(σ ≥ hiS)는 바닥선을 산 값 × (1 − hiF)로(0 = 끔)
  fA: 0, fB: 0, fLo: 0.03, fHi: 0.12,
  fSig: 'fixed',   // 바닥선 σ: fixed(산 날 앞 60날) · blend(산 뒤 장 끝 값으로 고쳐 감)
  fT: 0,           // 바닥선이 날마다 바뀌는 몫(+ 넓어짐 · − 좁아짐)
  fq: 0, f1d: 0, f2d: 0, // 두 걸음 바닥선(fq 0 = 끔): 바닥선 위 f1d 에서 fq 몫, 바닥선 아래 f2d 에서 나머지
  fdS: 0,          // 두 걸음 사이를 σ 에 맞춤: 얕은 걸음 바닥선 − fdS×σ · 깊은 걸음 바닥선 + fdS×σ (0 = f1d · f2d 그대로)
  f1chk: 'hour',   // 두 걸음 바닥선의 얕은 걸음을 보는 때: hour · close(장 끝 값으로만)
  fsteps: null,    // 여러 걸음 바닥선 [[깊이, 몫], ...] (null = 끔)
  mFl: 0, mFk: 0.8, // 시장 거르개(바닥선): 어제까지 5날 시장 오름 합이 −mFl 아래면 바닥선 깊이 × mFk
  fE: 0, fEd: 0,   // 처음 fE 날 동안 바닥선에 fEd 더함(+ 넓게 · − 좁게) // 바닥선(곧은 꼴): 산 값 × (1 − (fA − fB × σ)) · fLo ~ fHi 사이로 자름(fA 0 = 끔)
  cap: 0,          // 따라가는 너비 위 끝(프로 · 0 = 없음)
  minD: 0,         // 따라가는 너비 아래 끝(프로 · 0 = 없음)
  nMode: 'none',   // 정한 날: none · sell(정한 날 9시 팖) · loss(정한 날부터 9시에 산 값 아래면 팖) · tight(정한 날부터 k2) · lossOnce(정한 날 9시 한 번만)
  k2: 2,
  nAdd: 0,         // 정한 날 + nAdd 일에 적용
  D: 40,           // 이 날 장 끝에 다 팖(40 = 엔진 끝날)
  sig: 'fixed',    // fixed: 산 날 앞 60날 σ · blend: 산 뒤 장 끝 값으로 σ 고쳐 감
  sigW: 60,        // blend 때 앞 σ 무게(날 수)
  ratch: 0,        // 오른 만큼 너비를 좁힘: k_eff = k − ratch × (높은 값/산 값 − 1)/σ (아래 끝 kMin)
  kMin: 1,
  gap: 0,          // 9시에 줄 아래로 열리면 10시까지 한 번 기다림(1 = 켬)
  mktF: 0,         // 시장 거르개: 어제까지 5날 시장 오름 합이 −mktF 아래면 k × mktK
  mktK: 1,
  half: 0,         // 처음 닿으면 half 몫만 팔고 나머지는 k × halfK 로 넓혀 따라감(0 = 다 팖)
  halfK: 1.5,
  ceil: null,      // 줄 위 끝: 줄이 산 값 × (1 + ceil × σ) 보다 높아지지 않음(null = 없음)
  be: 0,           // 본전 잠금: 높은 값이 산 값 × (1 + be × σ) 넘으면 바닥을 산 값 × (1 + beL)로 올림
  beL: 0.0025,
};

export function make(P = {}) {
  const p = {...BASE, ...P};
  const meta = {id: 'r06x', name: '샹들리에 실험', idea: 'lab', params: p};
  function init(c) { const s = c.st; s.pkC = c.buy; s.due = null; s.half = false; s.sg = c.sig; s.q = 0; s.m = 0; s.lastLen = 1; s.wait = false; }
  function sigNow(c) {
    const s = c.st; if (p.sig !== 'blend') return c.sig;
    const L = c.closes.length;
    if (L !== s.lastLen) { for (let i = s.lastLen; i < L; i++) { const x = Math.log(c.closes[i] / c.closes[i - 1]); if (Number.isFinite(x)) { s.q += x * x; s.m++; } } s.lastLen = L; s.sg = Math.sqrt((p.sigW * c.sig * c.sig + s.q) / (p.sigW + s.m)); }
    return s.sg;
  }
  function see(c, o) {
    const s = c.st, sg = sigNow(c);
    if (o.j === 0) { const y = c.closes[c.closes.length - 1]; if (y > s.pkC) s.pkC = y; }
    // 다음 날 9시에 팔기로 한 것
    if (s.due && o.j === 0) { const w = s.due; s.due = null; return {why: w}; }
    const pk = p.peak === 'close' ? s.pkC : c.peak;
    // 정한 날
    const nd = c.n + p.nAdd;
    if (p.nMode === 'sell' && o.d >= nd && o.j === 0) return {why: 'n'};
    if (p.nMode === 'loss' && o.d >= nd && o.j === 0 && o.v < c.buy) return {why: 'n'};
    if (p.nMode === 'lossOnce' && o.d === nd && o.j === 0 && o.v < c.buy) return {why: 'n'};
    if (p.D < 40 && o.d >= p.D && o.j === 7) return {why: 'D'};
    // 따라가는 너비
    let k = p.k;
    if (p.nMode === 'tight' && o.d >= nd) k = p.k2;
    if (p.ratch > 0) k = Math.max(p.kMin, k - p.ratch * (pk / c.buy - 1) / sg);
    if (p.mktF > 0) { const m = c.mkt; let z = 0; for (let i = Math.max(0, m.length - 5); i < m.length; i++) z += m[i]; if (z < -p.mktF) k *= p.mktK; }
    if (s.half) k *= p.halfK;
    let dist = k * sg; if (p.cap > 0) dist = Math.min(dist, p.cap); if (p.minD > 0) dist = Math.max(dist, p.minD);
    let line = p.form === 'log' ? pk * Math.exp(-dist) : pk * (1 - dist);
    if (p.ceil != null) line = Math.min(line, c.buy * (1 + p.ceil * c.sig));
    const on = (p.act <= 0 || pk >= c.buy * (1 + p.act * sg)) && o.d >= p.actDay;
    // 바닥선
    let fl = 0; if (p.floor > 0) fl = c.buy * (1 - p.floor); if (p.floorS > 0) fl = Math.max(fl, c.buy * (1 - p.floorS * sg));
    if (p.fA > 0) { const fs = p.fSig === 'blend' ? sg : c.sig; fl = c.buy * (1 - Math.min(p.fHi, Math.max(p.fLo, p.fA - p.fB * fs + p.fT * (o.d - 1) + (o.d <= p.fE ? p.fEd : 0)))); }
    if (p.hiS > 0 && c.sig >= p.hiS) fl = c.buy * (1 - p.hiF);
    if (p.mFl > 0 && fl > 0) { const m = c.mkt; let z = 0; for (let i = Math.max(0, m.length - 5); i < m.length; i++) z += m[i]; if (z < -p.mFl) fl = c.buy * (1 - (1 - fl / c.buy) * p.mFk); }
    if (p.be > 0 && pk >= c.buy * (1 + p.be * sg)) fl = Math.max(fl, c.buy * (1 + p.beL));
    const okT = when(p.chk, o), okF = p.floorChk === 'same' ? okT : when(p.floorChk, o);
    const modeF = p.floorChk === 'same' ? p.chk : p.floorChk;
    const hitT = on && o.v <= line, hitF = fl > 0 && o.v <= fl;
    if (p.fsteps && fl > 0) { // 여러 걸음 바닥선: [바닥선에서 더 내려간 몫(산 값 대비), 팔 몫] — 얕은 것부터 · 마지막은 나머지 모두
      s.fs ??= 0; let q = 0, all = false;
      while (s.fs < p.fsteps.length && o.v <= fl - p.fsteps[s.fs][0] * c.buy) { if (s.fs === p.fsteps.length - 1) all = true; else q += p.fsteps[s.fs][1]; s.fs++; }
      if (all) return {why: 'f'}; if (q > 0) return {why: 'f' + s.fs, frac: q};
    } else if (p.fq > 0 && fl > 0) { // 두 걸음 바닥선: 바닥선 − f1d 에서 fq 몫 · 바닥선 + f2d 아래에서 나머지(산 값 대비 몫)
      const d1 = p.fdS > 0 ? -p.fdS * c.sig : p.f1d, d2 = p.fdS > 0 ? p.fdS * c.sig : p.f2d;
      const l1 = fl - d1 * c.buy, l2 = fl - d2 * c.buy;
      if (!s.f1 && o.v <= l2) { s.f1 = true; return {why: 'f'}; }
      if (!s.f1 && o.v <= l1 && (p.f1chk !== 'close' || o.j === 7)) { s.f1 = true; return {why: 'f1', frac: p.fq}; }
      if (s.f1 && o.v <= l2) return {why: 'f'};
    } else if (hitF && okF) { if (modeF === 'next') { if (o.j === 7) s.due = 'f'; return null; } return {why: 'f'}; }
    if (hitT && okT) {
      if (p.gap && o.j === 0 && !s.wait) { s.wait = true; return null; }
      if (p.chk === 'next') { if (o.j === 7) s.due = 't'; return null; }
      if (p.half > 0 && !s.half) { s.half = true; return {why: 'h', frac: p.half}; }
      return {why: 't'};
    }
    if (o.j === 1) s.wait = false;
    return null;
  }
  return {meta, init, see};
}
function when(m, o) {
  if (m === 'hour') return true;
  if (m === 'close' || m === 'next') return o.j === 7;
  if (m === 'c9') return o.j === 7 || o.j === 0;
  if (m === 'open') return o.j === 0;
  return true;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [name = 'x', js = '{}', n = '50000', split = 'train'] = process.argv.slice(2);
  const P = JSON.parse(js); load(); const t0 = Date.now();
  const m = run({rule: make(P), n: +n, seed: 20261208, split});
  const x = m[split] ?? m.all; const f = v => (v * 100).toFixed(3);
  const line = `${name} | mean ${f(x.mean)} | cvar5 ${f(x.cvar5)} | win ${f(x.win)} | days ${x.days} | perDay ${f(x.perDay)} | med ${f(x.med)} | p5 ${f(x.p5)} | why ${JSON.stringify(x.why)} | ${Date.now() - t0}ms`;
  console.log(line);
  fs.appendFileSync(path.join(HERE, 'r06-runs.jsonl'), JSON.stringify({name, P, n: +n, split, mean: x.mean, cvar5: x.cvar5, win: x.win, days: x.days, perDay: x.perDay, med: x.med, p5: x.p5, why: x.why}) + '\n');
}
