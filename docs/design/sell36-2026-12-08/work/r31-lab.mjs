// r31 실험대 — 「산 다음 날 모양 보기」 꼴을 값(JSON)으로 바꿔 가며 엔진으로 train 5만 번(seed 20261208) 한 번 잰다
//   쓰는 법: node work/r31-lab.mjs <단> '<값 JSON>' '<바꾼 것>'   → 한 줄 찍고 work/r31-log.jsonl 에 덧붙임
import {load, run} from '../engine.mjs';
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const DEF = {
  L: 0.12, Lsig: null, stopJ: 'all',            // 바닥선(산 값 아래 몫) · Lsig {a,b,lo,hi} 면 L = a − b·σ · 언제 볼지
  ramp: null,                                    // {lo, hi}: 한 줄 대신 비탈 — 산 값 아래 lo·L 에서 팔기 시작해 hi·L 에서 다 판다(내린 만큼 고르게)
  planned: 'none',                               // 정한 날 9시 팔기: none | all (갈래 행동이 따로 켬)
  sigDay: 1, form: 'r', wx: null, sy: null,      // 신호 날(장 끝) · 꼴 r(몫) | z(σ 단위) | m(몫과 σ 섞기: r ≤ −(wx + wk·σ)) · 약함 · 강함 문턱
  wk: 0, sk: 0,
  wAct: ['sell'], wFrac: 0.5, wL: 0.05,          // 약한 갈래 행동
  sAct: ['none'], sTrail: 0.05, sFrac: 0.5, sBE: 0, sL: null, // 강한 갈래 행동
  nAct: ['hold'], nL: null,                      // 가운데 갈래 행동
  trailJ: 'all', vq: null, hs: null,             // 따라 파는 줄 볼 때 · 첫날 흔들림 고침 {zLo,fLo,zHi,fHi} · 흔들림 큰 회사 {cut, act: first | close}
  wSig: 0, sSig: 0,                              // 약한 · 강한 갈래를 σ 가 이만큼 넘는 회사에만
  tiers: null,                                   // [{sig, wx, sy}] σ 가 sig 넘는 회사는 이 문턱(몫 r)으로 — 큰 σ 부터 · 강함은 sAct
  sigFirst: false,                               // 신호 날 장 끝에 신호를 비탈보다 먼저 볼지(단 22 부터 true — 겹치면 신호가 밀리던 것을 고침)
  Ltier: null,                                   // [{sig, L}] σ 가 sig 넘는 회사는 비탈 가운데를 L 로(큰 σ 부터)
  d2: null                                       // {day, sig, wx} 둘째로 보는 날 장 끝: σ ≥ sig 이고 산 값 대비 ≤ −wx 면 남은 것 팔기
};
export function make(P = {}) {
  const p = {...DEF, ...P};
  const chk = (w, j) => w === 'all' || (w === 'close' && j === 7) || (w === 'hourly' && j >= 1) || (w === 'open+close' && (j === 0 || j === 7));
  const setL = (c, L) => { c.st.Lc = L; c.st.stop = L == null ? 0 : c.buy * (1 - L); };
  function act(c, o, list, kind) {
    const st = c.st; let out = null;
    for (const a of list) {
      if (a === 'sell') out = out ?? {why: kind};
      else if (a === 'sellOpen') st.due = kind;
      else if (a === 'frac') out = out ?? {why: kind, frac: kind === 'w' ? p.wFrac : p.sFrac};
      else if (a === 'tight') { const L = kind === 'w' ? p.wL : p.nL; if (st.Lc == null || L < st.Lc) setL(c, L); }
      else if (a === 'setL') setL(c, kind === 's' ? p.sL : kind === 'n' ? p.nL : p.wL);
      else if (a === 'planned') st.planned = true;
      else if (a === 'trail') st.trail = p.sTrail;
      else if (a === 'be') st.stop = Math.max(st.stop, c.buy * (1 + p.sBE));
    }
    return out;
  }
  function signal(c, o) {
    const st = c.st;
    const lr = Math.log(o.v / c.buy), z = lr / (c.sig * Math.sqrt(p.sigDay)), r = o.v / c.buy - 1;
    st.x = x0(p, r, z);
    let isW = p.wx != null && c.sig >= p.wSig && (p.form === 'z' ? z <= -p.wx : p.form === 'm' ? r <= -(p.wx + p.wk * c.sig) : r <= -p.wx);
    let isS = p.sy != null && c.sig >= p.sSig && (p.form === 'z' ? z >= p.sy : p.form === 'm' ? r >= p.sy + p.sk * c.sig : r >= p.sy);
    let tier = null; if (p.tiers) for (const t of p.tiers) if (c.sig >= t.sig) { isW = t.wx != null && r <= -t.wx; isS = t.sy != null && r >= t.sy; tier = t; break; }
    if (p.vq) { const az = Math.abs(z); const f = az >= p.vq.zHi ? p.vq.fHi : az < p.vq.zLo ? p.vq.fLo : 1; if (st.L0 != null) setL(c, st.L0 * f); }
    if (isW) { st.br = 'w'; return act(c, o, tier?.wAct ?? p.wAct, 'w'); }
    if (isS) { st.br = 's'; return act(c, o, tier?.sAct ?? p.sAct, 's'); }
    st.br = 'n'; return act(c, o, tier?.nAct ?? p.nAct, 'n');
  }
  const x0 = (p, r, z) => (p.form === 'z' ? z : r);
  return {meta: {id: 'r31lab', params: p},
    init(c) { let L0 = p.Lsig ? clamp(p.Lsig.a - p.Lsig.b * c.sig, p.Lsig.lo, p.Lsig.hi) : p.L; if (p.Ltier) for (const t of p.Ltier) if (c.sig >= t.sig) { L0 = t.L; break; } c.st.L0 = L0; setL(c, L0); c.st.br = null; c.st.trail = null; c.st.due = null; c.st.planned = p.planned === 'all'; },
    see(c, o) {
      const st = c.st;
      if (p.hs && c.sig >= p.hs.cut && (p.hs.act === 'first' || (p.hs.act === 'close' && o.j === 7 && o.d === p.sigDay))) return {why: 'h'};
      if (o.j === 0 && st.due) { const w = st.due; st.due = null; return {why: w}; }
      if (st.planned && o.d >= c.n && o.j === 0) return {why: 'd'};
      const atSig = o.j === 7 && o.d === p.sigDay && st.br == null;
      if (atSig && p.sigFirst) { const r = signal(c, o); if (r) return r; }
      if (p.d2 && o.j === 7 && o.d === p.d2.day && c.sig >= p.d2.sig && o.v / c.buy - 1 <= -p.d2.wx) return {why: 'w2'};
      if (chk(p.stopJ, o.j)) {
        if (p.ramp && st.Lc != null) {
          const lo = p.ramp.lo * st.Lc, hi = p.ramp.hi * st.Lc, dd = 1 - o.v / c.buy;
          const keep = clamp((hi - dd) / (hi - lo), 0, 1);
          if (keep <= 1e-9) return {why: 'c'};
          if (c.held - keep > 1e-6) return {why: 'c', frac: c.held - keep};
        } else if (o.v <= st.stop) return {why: 'c'};
      }
      if (st.trail != null && chk(p.trailJ, o.j) && c.peak > c.buy && o.v <= c.peak * (1 - st.trail)) return {why: 't'};
      if (atSig && !p.sigFirst) return signal(c, o);
      return null;
    }};
}
const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const [step, js = '{}', note = ''] = process.argv.slice(2);
  const P = JSON.parse(js); const rule = make(P);
  load(); const t0 = Date.now(); const m = run({rule, n: 50000, seed: 20261208, split: 'train'}); const x = m.train;
  const p = v => (v * 100).toFixed(2);
  console.log(`단 ${step} | mean ${p(x.mean)} cvar5 ${p(x.cvar5)} win ${p(x.win)} days ${x.days} | med ${p(x.med)} p5 ${p(x.p5)} perDay ${p(x.perDay)} | ${JSON.stringify(x.why)} | ${Date.now() - t0}ms`);
  if (step !== 'chk') fs.appendFileSync(path.join(HERE, 'r31-log.jsonl'), JSON.stringify({step, note, P, train: x}) + '\n');
}
