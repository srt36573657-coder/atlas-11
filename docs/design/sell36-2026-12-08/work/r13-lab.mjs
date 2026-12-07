// r13 실험실 — 「정한 날에 오르고 있으면 더 들고 가기」 꼴을 값으로 바꿔 가며 잰다(엔진은 그대로 · 앞날 값 안 봄)
// 쓰는 법: node work/r13-lab.mjs '<설정 JSON 배열>' [n=50000] [split=train] [seed=20261208] [태그]
//   설정 하나 = {name, ...값} · 결과는 화면 한 줄 + work/r13-log.jsonl 한 줄
import {load, run} from '../engine.mjs';
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));

export const BASE = {
  // 손절선(산 값 아래) — s: 몫(0.09 = 9프로) · sAt: 'h' 때마다 / 'c' 장 끝에만(장 끝에 팖) / 'cn' 장 끝에 보고 다음 날 9시 · sk: 흔들림(σ) 배수로 정하면 s = clamp(sk·σ, sMin, sMax)
  s: null, sAt: 'h', sk: null, sMin: 0.04, sMax: 0.2,
  // 두 겹 손절 — s2: 장 끝 값만 보는 얕은 손절(장 끝에 팖 · null = 없음) · s2Pre: true 면 정한 날 앞에도 / false 면 넘긴 뒤에만
  s2: null, s2Pre: true,
  // 나눠 손절 — ss: [[내린 몫, 팔 몫], ...](내린 몫 작은 차례 · 마지막은 남은 것 모두) · 있으면 s 대신 씀 · ssAt: 'h' | 'c'
  ss: null, ssAt: 'h',
  // 정한 날 나눠 팔기 — pn: 넘길 때 이 몫만큼은 정한 날에 팖(0 = 안 팖)
  pn: 0,
  // 정한 날 가름 — decAt: 'open' 정한 날 9시 / 'close' 정한 날 앞날 장 끝 / 'open+' 정한 날 9시 판단 뒤 장 끝까지 기다림 없음
  decAt: 'open', decSell: 'now',
  // 「오른다」의 뜻 — up: 'buy' 산 값보다 · 'prev' 어제 장 끝보다 · 'k' k날 앞 장 끝보다 · 'peak' 가장 높았던 값 근처 · 'mkt' 시장보다 · 'yday' 어제 하루가 올랐나 · 배열이면 upOp 로 묶음
  up: 'buy', m: 0, k: 3, upOp: 'and', mPrev: 0, mPeak: 0.05, mMkt: 0,
  // 넘긴 뒤 — w: 트레일링 폭 · wk: σ 배수(있으면 w = clamp(wk·σ, wMin, wMax)) · wAt: 'h' 때마다 / 'c' 장 끝 값만 보고 장 끝에 / 'cn' 장 끝에 보고 다음 날 9시
  w: 0.08, wk: null, wMin: 0.03, wMax: 0.3, wAt: 'h', pk: 'all',
  // 넘긴 뒤 바닥 — f: 산 값 × (1 + f) 아래면 팖(null = 없음) · fAt: 'h' | 'c'
  f: null, fAt: 'h',
  // 넘긴 뒤 다시 보기 — rc: null | 'same'(정한 날 뜻과 같은 잣대로 날마다 9시에 다시 봄) | 'buy' | 'prev' | 'k'
  rc: null, rcEvery: 1,
  // 끝 날(이 날 9시에 팖) — Dmax · Dext: 정한 날 + Dext 날
  Dmax: 41, Dext: null,
  // 오를수록 좁히기 — g1: 오름이 이만큼 넘으면 폭을 w2 로
  g1: null, w2: null,
  // 정한 날 앞 트레일링(b2 처럼) — pre: 폭(null = 없음) · preArm: 산 값 × (1 + preArm) 넘은 뒤에만
  pre: null, preArm: 0,
  // 정한 날 앞 본전 지키기 — be: 산 값 × (1 + be) 를 넘은 적 있으면 산 값 × (1 + beF) 아래에서 팖
  be: null, beF: 0,
};

export function make(P0 = {}) {
  const P = {...BASE, ...P0};
  const sOf = c => (P.sk != null ? Math.min(P.sMax, Math.max(P.sMin, (P.s0 ?? 0) + P.sk * c.sig)) : P.s);
  const wOf = c => (P.wk != null ? Math.min(P.wMax, Math.max(P.wMin, P.wk * c.sig)) : P.w);
  const one = (u, c, o, v) => {
    const cl = c.closes, L = cl.length; // cl[L-1] = 어제 장 끝(9시) · 장 끝 때는 o.v 가 오늘 장 끝
    switch (u) {
      case 'buy': return v > c.buy * (1 + P.m);
      case 'prev': return v > o.prev * (1 + P.mPrev);
      case 'k': { const b = cl[Math.max(0, L - P.k)]; return v > b * (1 + P.mPrev); }
      case 'peak': return v >= Math.max(c.peak, v) * (1 - P.mPeak);
      case 'yday': return L >= 2 ? cl[L - 1] > cl[L - 2] : true;
      case 'mkt': { let s = 0; for (let i = 1; i < c.mkt.length; i++) s += c.mkt[i]; return Math.log(v / c.buy) - s > P.mMkt; }
      case 'z': return Math.log(v / c.buy) / (c.sig * Math.sqrt(Math.max(1, o.d))) > P.z0;
      case 'sig': return c.sig < P.sigMax;
      case 'trend': return Math.log(c.buy / c.past[0]) > P.tr0;
      case 'fresh': return Math.log(c.buy / c.past[0]) < P.tr1;
      case 'mk': { let s = 0; for (let i = 1; i < c.mkt.length; i++) s += c.mkt[i]; return s >= P.mk0; }
      default: throw new Error('up ' + u);
    }
  };
  const rising = (c, o, v, U = P.up) => {
    if (!Array.isArray(U)) return one(U, c, o, v);
    return P.upOp === 'or' ? U.some(u => one(u, c, o, v)) : U.every(u => one(u, c, o, v));
  };
  return {
    meta: {id: 'r13lab', name: P.name ?? 'lab', params: P0},
    init(c) { c.st.mode = 'pre'; c.st.due = null; c.st.pkx = 0; c.st.pcx = 0; c.st.d0 = 0; c.st.beArm = false; },
    see(c, o) {
      const st = c.st, v = o.v;
      if (st.due && o.j === 0) return {why: st.due};
      // 0. 나눠 손절(있으면 손절선 대신)
      // 무리별 손절 — 넘긴 뒤 정한 날 9시에 산 값 × (1 + mG) 위였던 무리(W)는 ssW, 아래였던 무리(L)는 ssL(층 수는 ss 와 같게)
      const SS = st.mode === 'ext' ? (st.grp === 'W' ? (P.ssW ?? P.ss) : (P.ssL ?? P.ss)) : P.ss;
      if (SS && (P.ssAt === 'h' || o.j === 7)) {
        let k = st.ssK ?? 0, f = 0;
        while (k < SS.length && v <= c.buy * (1 - SS[k][0])) { f += k === SS.length - 1 ? 9 : SS[k][1]; k++; }
        if (f > 0) { st.ssK = k; return {why: k >= SS.length ? 'c' : 'c1', frac: f >= 9 ? 1 : Math.min(c.held, f)}; }
      }
      // 1. 손절선(언제나)
      const s = P.ss ? null : sOf(c);
      if (s != null) {
        const lim = c.buy * (1 - s);
        if (P.sAt === 'h' && v <= lim) return {why: 'c'};
        if (P.sAt === 'c' && o.j === 7 && v <= lim) return {why: 'c'};
        if (P.sAt === 'cn' && o.j === 7 && v <= lim) { st.due = 'c'; return null; }
      }
      if (P.s2 != null && o.j === 7 && v <= c.buy * (1 - P.s2) && (P.s2Pre || st.mode === 'ext')) return {why: 'c2'};
      if (st.mode === 'pre') {
        const dec = P.decAt === 'close' ? (o.d >= c.n - 1 && o.j === 7) : (o.d >= c.n && o.j === 0);
        if (dec) {
          if (rising(c, o, v)) { st.mode = 'ext'; st.grp = v >= c.buy * (1 + (P.mG ?? 0)) ? 'W' : 'L'; st.pkx = v; st.pcx = P.decAt === 'close' ? v : c.closes[c.closes.length - 1]; st.d0 = o.d; return P.pn > 0 ? {why: 'dn', frac: Math.min(c.held, P.pn)} : null; }
          if (P.decAt === 'close' && P.decSell === 'next') { st.due = 'd'; return null; }
          return {why: 'd'};
        }
        if (P.pre != null && c.peak > c.buy * (1 + P.preArm) && v <= c.peak * (1 - P.pre)) return {why: 'p'};
        if (P.be != null) { if (c.peak >= c.buy * (1 + P.be)) st.beArm = true; if (st.beArm && v <= c.buy * (1 + P.beF)) return {why: 'b'}; }
        return null;
      }
      // 2. 넘긴 뒤
      const dEnd = P.Dext != null ? st.d0 + P.Dext : P.Dmax;
      if (o.j === 0 && o.d >= dEnd) return {why: 'e'};
      let w = wOf(c);
      const pkAll = P.pk === 'all';
      const pkH = pkAll ? Math.max(c.peak, st.pkx) : st.pkx;
      if (P.g1 != null && pkH >= c.buy * (1 + P.g1)) w = P.w2;
      if (P.f != null) {
        const fl = c.buy * (1 + P.f);
        if (P.fAt === 'h' && v <= fl) return {why: 'f'};
        if (P.fAt === 'c' && o.j === 7 && v <= fl) return {why: 'f'};
      }
      if (P.wAt === 'h') {
        if (v <= pkH * (1 - w)) return {why: 't'};
      } else if (o.j === 7) {
        // 장 끝 값만 보는 트레일링 — 가장 높은 장 끝 값(산 뒤 또는 넘긴 뒤)
        let pc = st.pcx;
        if (pkAll) for (let i = 0; i < c.closes.length; i++) if (c.closes[i] > pc) pc = c.closes[i];
        const pc2 = P.g1 != null ? pc : pc;
        if (P.g1 != null && pc2 >= c.buy * (1 + P.g1)) w = P.w2;
        if (v <= pc * (1 - w)) { if (P.wAt === 'cn') { st.due = 't'; return null; } return {why: 't'}; }
        if (v > st.pcx) st.pcx = v;
      }
      if (P.rc != null && o.j === (P.decAt === 'close' ? 7 : 0) && o.d > st.d0 && (o.d - st.d0) % P.rcEvery === 0) {
        const U = P.rc === 'same' ? P.up : P.rc;
        if (!rising(c, o, v, U)) { if (P.decAt === 'close' && P.decSell === 'next') { st.due = 'r'; return null; } return {why: 'r'}; }
      }
      if (v > st.pkx) st.pkx = v;
      return null;
    },
  };
}

const fmt = x => (x == null ? '-' : (x * 100).toFixed(2));
export function measure(cfg, n = 50000, split = 'train', seed = 20261208) {
  const rule = make(cfg);
  const t0 = Date.now();
  const m = run({rule, n, seed, split});
  const x = m[split] ?? m.all;
  return {cfg, n, split, seed, ms: Date.now() - t0, mean: x.mean, med: x.med, win: x.win, days: x.days, perDay: x.perDay, p5: x.p5, cvar5: x.cvar5, sd: x.sd, why: x.why,
    all: m.all && {mean: m.all.mean, cvar5: m.all.cvar5}, test: m.test && {mean: m.test.mean, cvar5: m.test.cvar5}};
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [js, n = '50000', split = 'train', seed = '20261208', tag = ''] = process.argv.slice(2);
  const cfgs = JSON.parse(js);
  load();
  for (const cfg of cfgs) {
    const r = measure(cfg, +n, split, +seed);
    const ok = r.cvar5 >= -0.105 ? 'OK' : '--';
    console.log(`${(cfg.name ?? '').padEnd(34)} mean ${fmt(r.mean).padStart(6)} cvar5 ${fmt(r.cvar5).padStart(7)} ${ok} win ${fmt(r.win)} days ${String(r.days).padStart(6)} perDay ${fmt(r.perDay)} med ${fmt(r.med)} p5 ${fmt(r.p5)} ${JSON.stringify(r.why)}`);
    fs.appendFileSync(path.join(HERE, 'r13-log.jsonl'), JSON.stringify({tag, at: new Date().toISOString(), ...r}) + '\n');
  }
}
