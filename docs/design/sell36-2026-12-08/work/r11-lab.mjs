// r11 실험 틀 — 「정한 날 늘이고 줄이기」 여러 꼴을 한 번에 견준다(train 5만 번 · seed 20261208)
// 쓰는 법: node work/r11-lab.mjs '<설정 JSON 배열>' [n=50000] [split=train] [seed=20261208] [tag]
//   파는 법(see)은 c · o 만 본다(앞날 값 · 파일 · 엔진 속 값 안 봄). 이 틀은 run.mjs 처럼 엔진을 부르기만 한다.
import {load, run} from '../engine.mjs';
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));

// 꼴 만들기 — 모든 칸은 기본이 「끔」. 한 단에 한 칸만 바꾼다.
//  f · k   : 정한 날 T = 올림(f × n) + k (1 ~ 40)
//  jT      : 정한 날 몇 시에 파나(0 = 9시 · 1~6 = 10:01~15:01 · 7 = 장 끝)
//  L       : 손절선(산 값보다 L 만큼 내리면 팜) · Lchk: 'all' 때마다 | 'close' 장 끝만 | 'next' 장 끝에 보고 다음 날 9시
//  Ls      : 손절선을 흔들림에 맞춤 L = Ls × sig (Lmin ~ Lmax 로 묶음)
//  L2 · L2d: 늘인 뒤(정한 날 지난 뒤) 손절선을 L2 로 바꿈
//  ext     : {x, f2, k2} 정한 날에 x 이상 올라 있으면 T2 = 올림(f2 × n) + k2 까지 늘이고, 아니면 팜
//  lad     : {x, step, max} 사다리 — 정한 날마다 x 이상이면 step × n 만큼 또 늘임(최대 max 번)
//  early   : {e, y, j} 줄이기 — 올림(e × n) 날 j 시에 y 이상 잃고 있으면 일찍 팜
//  be      : {g, b} 한 번 g 이상 오르면 손절선을 산 값의 (1 + b) 로 올림
//  tr      : {g, w} 한 번 g 이상 오르면 가장 높았던 값에서 w 내리면 팜
//  mf      : {need} 늘일 때 산 뒤 시장 오름 합이 need 이상이어야 늘임
//  part    : {a, f2, k2} 정한 날에 a 몫만 팔고 남은 것은 T2 까지(손절선은 그대로)
export function mk(p = {}) {
  const P = {f: 1, k: 0, jT: 0, L: null, Lchk: 'all', Ls: null, Lmin: 0, Lmax: 1, L2: null, ext: null, lad: null, early: null, be: null, tr: null, mf: null, part: null, round: 'ceil', ...p};
  const R = P.round === 'floor' ? Math.floor : P.round === 'round' ? Math.round : Math.ceil;
  const T = (n, f, k) => Math.max(1, Math.min(40, R(f * n) + k));
  return {
    meta: {id: 'r11lab', name: 'lab', params: P},
    init(c) {
      const st = c.st; st.T = T(c.n, P.f, P.k); st.ph = 0; st.due = null; st.stopUp = null;
      st.L = P.L; if (P.Ls != null) st.L = Math.min(P.Lmax, Math.max(P.Lmin, P.Ls * c.sig));
      let sg = c.sig;                                               // 흔들림 고르기(산 날까지 값만)
      if (P.sigm) { const p = c.past, w = P.sigw ?? 20; let m = 0, q = 0, k = 0;
        for (let i = p.length - w; i < p.length; i++) { const x = Math.log(p[i] / p[i - 1]); if (Number.isFinite(x)) { m += x; q += x * x; k++; } }
        const s20 = k > 5 ? Math.sqrt(Math.max(0, q / k - (m / k) ** 2)) : c.sig;
        sg = P.sigm === 'p20' ? s20 : P.sigm === 'blend' ? Math.sqrt((c.sig ** 2 + s20 ** 2) / 2) : P.sigm === 'max' ? Math.max(c.sig, s20) : c.sig; }
      st.sg = sg;
      if (P.Li) st.L = Math.min(P.Lmax, Math.max(P.Lmin, P.Li.A - P.Li.B * sg)); // 흔들릴수록 좁게(L = A − B × sig)
      if (P.Li && P.Lin_n) st.L = Math.min(P.Lmax, Math.max(P.Lmin, P.Li.A + P.Lin_n * (c.n - 5) - P.Li.B * sg)); // 정한 날 n 에 따라 선 옮김
      st.T1 = st.T; st.part = 0; st.s1 = 0;
      if (P.Tsig && c.sig > P.Tsig.s0) st.T = T(c.n, P.Tsig.f, P.Tsig.k);      // 흔들림 큰 회사는 날을 줄임
      if (P.Tmom) { const p = c.past, r20 = p[p.length - 1] / p[p.length - 21] - 1; if (r20 > P.Tmom.x) st.T = T(c.n, P.Tmom.f, 0); } // 산 날까지 20날 크게 오른 회사는 줄임
      if (P.Tsig2) st.T = Math.max(1, Math.min(40, Math.ceil(P.Tsig2.K / (c.sig * c.sig)))); // 날 = K ÷ 흔들림²
      if (P.Lt) { st.Ltd = Math.max(1, Math.ceil(P.Lt.f * c.n) + (P.Lt.k ?? 0)); st.Lt2 = Math.min(P.Lmax, Math.max(P.Lmin, P.Lt.A - P.Lt.B * c.sig)); }
    },
    see(c, o) {
      const st = c.st, g = o.v / c.buy - 1;
      // 1) 장 끝에 보고 다음 날 9시에 파는 손절(b1 꼴)
      if (o.j === 0 && st.due) return {why: st.due};
      // 2) 정한 날(늘인 날 포함)
      if (o.d >= st.T && o.j === P.jT) {
        if (P.part && st.part === 0) { st.part = 1; st.T = T(c.n, P.part.f2, P.part.k2); st.ph = 1; return {why: 'p', frac: P.part.a}; }
        let go = false;
        if (P.ext && st.ph === 0 && g >= P.ext.x) go = true;
        if (P.lad && st.ph < P.lad.max && g >= P.lad.x) go = true;
        if (go && P.mf) { let s = 0; for (let i = 1; i < c.mkt.length; i++) s += c.mkt[i]; if (s < P.mf.need) go = false; }
        if (go) {
          if (P.ext) st.T = T(c.n, P.ext.f2, P.ext.k2);
          else st.T = Math.min(40, st.T + Math.max(1, Math.ceil(P.lad.step * c.n)));
          st.ph++; return null;
        }
        return {why: st.ph ? 'D' : 'd'};
      }
      // 3) 줄이기 — 정해 둔 날에 잃고 있으면 일찍
      if (P.early && st.ph === 0 && o.d === T(c.n, P.early.e, 0) && o.j === (P.early.j ?? 0) && g <= -P.early.y) return {why: 'e'};
      // 3-2) 지고 있는데 오늘 하루에 x 넘게 무너지면
      if (P.crash && g < (P.crash.g ?? 0) && o.v <= o.prev * (1 - P.crash.x)) return {why: 'x'};
      // 4) 손절선
      let L = st.L; if (P.L2 != null && st.ph > 0) L = P.L2;
      if (P.Lt && o.d > st.Ltd) L = st.Lt2;                       // 날이 지나면 손절선 바꿈
      if (L != null && P.Lm && o.j < 7) L += P.Lm * (P.LmSig ? c.sig : 1); // 장 중에는 덤을 두고 장 끝에는 제 선
      if (L != null && P.Lin && o.j < 7) L = Math.min(P.Lmax, Math.max(P.Lmin, P.Lin.A - P.Lin.B * c.sig)); // 장 중 선 따로
      if (L != null && P.Lm0 != null && o.j === 0) L = (st.L) + P.Lm0 * c.sig; // 9시만 따로
      if (L != null && P.Lskip0 && o.j === 0) L = null;            // 9시 값으로는 손절 안 함
      if (L != null && P.mk) { let s = 0; const m = c.mkt; for (let i = Math.max(1, m.length - P.mk.w); i < m.length; i++) s += m[i]; if (s < P.mk.th) L *= P.mk.mul; } // 시장이 며칠 내리면 좁힘
      if (P.mcr && o.j === 0 && c.mkt.length > 1 && c.mkt[c.mkt.length - 1] < P.mcr.th) return {why: 'm'}; // 어제 시장이 크게 내리면 9시에 팖
      if (L != null && P.Ls2 && !st.s1 && o.v <= c.buy * (1 - L * P.Ls2.m1)) { st.s1 = 1; return {why: 'c1', frac: P.Ls2.a}; } // 두 칸 손절(앞 칸)
      if (L != null && P.Ls2) L = L * P.Ls2.m2;
      if (L != null) {
        const hit = o.v <= c.buy * (1 - L);
        if (P.Lchk === 'all' && P.Lc2 && o.j === 7) {               // 장 끝 선은 이틀 잇달아 아래일 때만
          if (!hit) st.bel = 0; else if ((st.bel = (st.bel ?? 0) + 1) >= P.Lc2) return {why: 'c'};
        } else if (P.Lchk === 'all' && hit) return {why: 'c'};
        if (P.Lchk === 'close' && o.j === 7 && hit) return {why: 'c'};
        if (P.Lchk === 'oc' && (o.j === 7 || o.j === 0) && hit) return {why: 'c'};
        if (P.Lchk === 'next' && o.j === 7 && hit) st.due = 'c';
      }
      // 5) 오른 뒤 손절선 올리기
      if (P.be && c.peak >= c.buy * (1 + P.be.g) && o.v <= c.buy * (1 + P.be.b)) return {why: 'b'};
      // 6) 오른 뒤 높은 값에서 내리면
      if (P.tr && c.peak >= c.buy * (1 + P.tr.g) && o.v <= c.peak * (1 - P.tr.w)) return {why: 't'};
      return null;
    },
  };
}

const pc = x => x == null ? '   -  ' : ((x * 100).toFixed(2)).padStart(6);
export function line(tag, m, s = 'train') {
  const x = m[s];
  return `${tag.padEnd(46)} mean ${pc(x.mean)} cvar5 ${pc(x.cvar5)} win ${pc(x.win)} days ${x.days.toFixed(2).padStart(5)} perDay ${pc(x.perDay)} med ${pc(x.med)} p5 ${pc(x.p5)} ${x.cvar5 >= -0.105 ? 'OK' : '--'} ${JSON.stringify(x.why)}`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [js, n = '50000', split = 'train', seed = '20261208', tag = ''] = process.argv.slice(2);
  const list = JSON.parse(js);
  load();
  const out = [];
  for (const it of list) {
    const {name, ...p} = it; const rule = mk(p);
    const m = run({rule, n: +n, seed: +seed, split});
    const s = split === 'all' ? 'all' : split;
    console.log(line(name ?? JSON.stringify(p), m, s));
    out.push({tag, name: name ?? null, p, n: +n, split, seed: +seed, r: m[s]});
  }
  if (process.env.R11_LOG) fs.appendFileSync(process.env.R11_LOG, out.map(x => JSON.stringify(x)).join('\n') + '\n'); // 기록은 원할 때만(이 폴더엔 안 남김)
}
