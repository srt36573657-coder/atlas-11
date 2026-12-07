// r12 실험대 — 「정한 날 몇 시에 팔까」 갈래의 여러 꼴을 같은 길(train 5만 번 · seed 20261208)로 잰다
// 쓰는 법: node work/r12-lab.mjs '<JSON 배열 [{id, P}]>' [n=50000] [split=train]
// 파는 법 꼴(mk)은 Math 와 c · o 만 쓴다(앞날 값 · 파일 · 엔진 속 값 안 봄)
import {load, run} from '../engine.mjs';

export function mk(P = {}) {
  const p = Object.assign({
    // 손절선: 산 값 × (1 − L) 이하면 판다(L = 0 이면 끔) · sFrom ~ sTo 때에만 봄(0 = 9시 · 7 = 장 끝)
    L: 0, sFrom: 0, sTo: 7, L0: 0,          // L0 > 0 이면 9시에는 다른 선(산 값 × (1 − L0))
    Lk: 0, LkMax: 1, LkMin: 0,              // Lk > 0 이면 손절선 = clamp(Lk × σ, LkMin, LkMax) (L 대신)
    // 정한 날: 9시 틈 g = ln(9시 값 / 어제 장 끝) · x = g/σ (unit 'sig') 또는 g (unit 'raw')
    unit: 'sig', th: Infinity, tUp: 0, tDn: 0,   // x ≥ th → tUp 때에 팖 · 아니면 tDn 때에 팖 (th = Infinity → 늘 tDn)
    crash: Infinity, tCrash: 0,             // x ≤ −crash → tCrash 때에 팖
    boom: Infinity, tBoom: 7,               // x ≥ boom → tBoom 때에 팖
    // 기다리는 동안(정한 날 10:01 ~ 15:01): ref 값 대비 아래로 wDn·σ 빠지면 · 위로 wUp·σ 오르면 팖
    wDn: Infinity, wUp: Infinity, wRef: 'open', wFrom: 1,
    // 나눠 팔기: 정한 날 9시에 fr0 몫, 나머지는 tDn 때
    fr0: 0,
    // 산 값 대비 이익 · 손해에 따라 다른 때(pState 켜면): 9시 값 ≥ 산 값 × (1 + pTh) → tGain, 아니면 위 규칙
    pState: false, pTh: 0, tGain: 0,
    // 미루기: 정한 날 틈이 아래면 다음 날로(defer 날까지) — 마지막 날은 tLast 때
    defer: 0, tLast: 7,
    // 새 손절(때마다 다른 선): 9시 Ls9 · 10:01~15:01 LsI · 장 끝 LsC (0 = 끔) · 남은 때 비례 kT: 선 = −Ls + kT·σ·√(남은 날)
    Ls9: 0, LsI: 0, LsC: 0, kT: 0,
    LsCs: 0, LsCmin: 0.02, LsCmax: 0.5,
    AyDn: 0, tr: 0,   // AyDn: 정한 날에만 다른 무너짐 문턱 · tr: 오른 뒤 가장 높은 값에서 tr 만큼 내리면 팖(b2 꼴)
    LsC6: false, LsCdn: -Infinity,   // LsC6: 15:01 에도 장 끝 선을 봄 · LsCdn: 그날 오름/σ ≤ −LsCdn 인 날에만 장 끝 손절(0 = 내린 날만)   // 장 끝 손절선을 σ 에 따라: LsC − LsCs·(σ − 0.03) (흔들림 큰 회사는 더 가깝게)
    // 무너지는 날 손절: 10:01~15:01 에 오늘 9시 대비 −Ay·σ 아래 그리고 산 값 대비 −LA 아래면 팖
    AyLateFrom: 99, AyLate: Infinity, AyC: Infinity,   // AyLateFrom 부터는 AyLate 문턱 · AyC: 장 끝에 하루 오름/σ ≤ −AyC 이면 팖
    Ay: Infinity, LA: 0, AyN: false, AyTo: 6, AyRef: 'open',   // AyN: y 를 √(9시부터 지난 때)로 나눔 · AyTo: 몇 시까지 봄 · AyRef: 오늘 9시(open) 또는 어제 장 끝(prev)
    // 기다리는 동안 「조금 오른 것은 되돌아간다」: wB1 ≤ y < wB2 이고 j ≥ wBf 이면 팖
    wB1: Infinity, wB2: Infinity, wBf: 1, wBref: 'open', wBN: false,
    // 9시에 팔 칸(0 ≤ x < boom)도 10:01 까지 보고: y1 ≥ u1H 또는 y1 < u1L 이면 장 끝까지, 아니면 10:01 에 팖
    u1: false, u1H: Infinity, u1L: -Infinity,
  }, P);
  const TAU = [0, 61 / 390, 121 / 390, 181 / 390, 241 / 390, 301 / 390, 361 / 390, 1];
  return {
    meta: {id: 'lab', name: 'lab', idea: '', params: p},
    init(c) { c.st.t = -1; c.st.op = 0; c.st.ext = 0; c.st.fr = false; c.st.o0 = c.buy; c.st.u = false; },
    see(c, o) {
      if (o.j === 0) c.st.o0 = o.v;
      // 1) 손절선
      let cut = 0;
      if (p.Lk > 0) cut = Math.min(p.LkMax, Math.max(p.LkMin, p.Lk * c.sig));
      else if (p.L > 0) cut = p.L;
      if (cut > 0 && o.j >= p.sFrom && o.j <= p.sTo) {
        const lv = o.j === 0 && p.L0 > 0 ? p.L0 : cut;
        if (o.v <= c.buy * (1 - lv)) return {why: 'c'};
      }
      {
        let ls = o.j === 0 ? p.Ls9 : o.j === 7 ? p.LsC : o.j === 6 && p.LsC6 ? p.LsC : p.LsI;
        if (o.j === 7 && Math.log(o.v / o.prev) / c.sig > -p.LsCdn) ls = 0;
        if (o.j === 7 && ls > 0 && p.LsCs !== 0) ls = Math.min(p.LsCmax, Math.max(p.LsCmin, ls - p.LsCs * (c.sig - 0.03)));
        if (ls > 0) {
          const trem = Math.max(0, (c.n - o.d) + (1 - TAU[o.j]));
          const thr = -ls + p.kT * c.sig * Math.sqrt(trem);
          if (o.v / c.buy - 1 <= thr) return {why: 'c' + (o.j === 0 ? '9' : o.j === 7 ? 'C' : 'I')};
        }
        if (o.j >= 1 && o.j <= p.AyTo) {
          const t = TAU[o.j], vx = (0.113 + 0.887 * t) ** 2 + 0.1325 * (1 - t) ** 2 + t * (1 - t);
          const nz = p.AyN === 'exact' ? Math.sqrt(vx) : p.AyN ? Math.sqrt(p.AyRef === 'prev' ? 0.145 + t : t) : 1;
          const yy = Math.log(o.v / (p.AyRef === 'prev' ? o.prev : c.st.o0)) / c.sig / nz;
          const thr = o.d >= c.n && p.AyDn > 0 ? p.AyDn : o.j >= p.AyLateFrom ? p.AyLate : p.Ay;
          if (yy <= -thr && o.v / c.buy - 1 <= -p.LA) return {why: 'cx'};
        }
        if (o.j === 7 && Math.log(o.v / o.prev) / c.sig <= -p.AyC) return {why: 'cxC'};
        if (p.tr > 0 && c.peak > c.buy && o.v <= c.peak * (1 - p.tr)) return {why: 't'};
      }
      const due = c.n + c.st.ext;
      if (o.d < due) return null;
      // 2) 정한 날 9시 — 때를 정함
      if (o.j === 0) {
        const g = Math.log(o.v / o.prev), x = p.unit === 'sig' ? g / c.sig : g;
        c.st.op = o.v;
        if (p.pState && o.v >= c.buy * (1 + p.pTh)) { c.st.t = p.tGain; }
        else if (x <= -p.crash) c.st.t = p.tCrash;
        else if (x >= p.boom) c.st.t = p.tBoom;
        else if (x >= p.th) { c.st.t = p.tUp; if (p.u1 && p.tUp === 0) { c.st.t = 7; c.st.u = true; return null; } }
        else {
          if (p.defer > c.st.ext && o.d < 40) { c.st.ext++; c.st.t = -1; return null; }
          c.st.t = c.st.ext > 0 && p.defer > 0 ? p.tLast : p.tDn;
        }
        if (c.st.t === 0) return {why: 'd0'};
        if (p.fr0 > 0 && !c.st.fr) { c.st.fr = true; return {why: 'd0h', frac: p.fr0}; }
        return null;
      }
      if (c.st.t < 0) return null;
      // 3) 기다리는 동안
      if (c.st.u && o.j === 1) {
        c.st.u = false; const y1 = Math.log(o.v / c.st.op) / c.sig;
        if (!(y1 >= p.u1H || y1 < p.u1L)) return {why: 'u1'};
      }
      if (o.j < 7 && o.j >= p.wFrom) {
        const ref = p.wRef === 'prev' ? o.prev : p.wRef === 'buy' ? c.buy : c.st.op;
        const y = Math.log(o.v / ref) / c.sig;
        if (y <= -p.wDn) return {why: 'wD'};
        if (y >= p.wUp) return {why: 'wU'};
        const t = TAU[o.j], yo = Math.log(o.v / (p.wBref === 'prev' ? o.prev : p.wBref === 'buy' ? c.buy : c.st.op)) / c.sig / (p.wBN ? Math.sqrt(p.wBref === 'prev' ? 0.145 + t : t) : 1);
        if (o.j >= p.wBf && yo >= p.wB1 && yo < p.wB2) return {why: 'wB'};
      }
      if (o.j >= c.st.t) return {why: 'd' + c.st.t};
      return null;
    },
  };
}

const isMain = process.argv[1] && process.argv[1].endsWith('r12-lab.mjs');
// 맞춤 모드: node work/r12-lab.mjs tune '<JSON [{id, P, key, lo, hi, target=-0.1045, it=7}]>' — key 값을 반씩 좁혀 cvar5 가 target 을 막 지키는 곳의 mean
if (isMain && process.argv[2] === 'tune') {
  load();
  const p = x => (x * 100).toFixed(2), p3 = x => (x * 100).toFixed(3);
  for (const {id, P, key, lo: lo0, hi: hi0, target = -0.1045, it = 7} of JSON.parse(process.argv[3])) {
    let lo = lo0, hi = hi0, best = null;
    for (let k = 0; k < it; k++) {
      const mid = (lo + hi) / 2, x = run({rule: mk({...P, [key]: mid}), n: 50000, seed: 20261208, split: 'train'}).train;
      if (x.cvar5 >= target) { lo = mid; best = {v: mid, x}; } else hi = mid;
    }
    if (!best) { console.log(String(id).padEnd(14), 'no feasible in range'); continue; }
    const x = best.x;
    console.log(String(id).padEnd(14), key, best.v.toFixed(4), 'mean', p3(x.mean).padStart(7), 'cvar5', p(x.cvar5), 'win', p(x.win), 'days', x.days.toFixed(3), 'med', p(x.med), 'p5', p(x.p5), JSON.stringify(x.why));
  }
  process.exit(0);
}
// 꼬리 모드: node work/r12-lab.mjs tail '<JSON P>' — 가장 나쁜 5프로가 어떤 까닭(why)으로 팔렸는지 · 까닭별 고른 몫
if (isMain && process.argv[2] === 'tail') {
  load();
  const P = JSON.parse(process.argv[3]), inner = mk(P), out = [];
  const wrap = {meta: inner.meta, init(c) { inner.init(c); c.st._g = 0; },
    see(c, o) { const s = inner.see(c, o); if (s) { const f = Math.min(c.held, s.frac > 0 ? s.frac : 1); c.st._g += f * o.v;
      if (c.held - f <= 1e-9) out.push({r: c.st._g / c.buy - 1 - 0.0025, why: s.why, sig: c.sig, d: o.d, n: c.n, j: o.j}); } return s; }};
  const m = run({rule: wrap, n: 50000, seed: 20261208, split: 'train'}).train;
  out.sort((a, b) => a.r - b.r); const k5 = Math.floor(out.length * 0.05), T = out.slice(0, k5);
  const by = (A, key) => { const g = new Map(); for (const x of A) { const k = key(x); const e = g.get(k) ?? {n: 0, s: 0}; e.n++; e.s += x.r; g.set(k, e); } return [...g.entries()].sort((a, b) => b[1].n - a[1].n).map(([k, e]) => `${k}:${e.n}(${(e.s / e.n * 100).toFixed(2)})`).join(' '); };
  console.log('mean', (m.mean * 100).toFixed(3), 'cvar5', (m.cvar5 * 100).toFixed(2), 'n', out.length, 'tail', k5);
  console.log('꼬리 까닭:', by(T, x => x.why));
  console.log('꼬리 σ칸:', by(T, x => x.sig < 0.025 ? 'σ<2.5' : x.sig < 0.035 ? 'σ<3.5' : x.sig < 0.05 ? 'σ<5' : 'σ≥5'));
  console.log('꼬리 판 때:', by(T, x => 'j' + x.j));
  console.log('모두 까닭:', by(out, x => x.why));
  console.log('모두 σ칸:', by(out, x => x.sig < 0.025 ? 'σ<2.5' : x.sig < 0.035 ? 'σ<3.5' : x.sig < 0.05 ? 'σ<5' : 'σ≥5'));
  process.exit(0);
}
if (isMain) {
  const list = JSON.parse(process.argv[2] ?? '[]'), n = +(process.argv[3] ?? 50000), split = process.argv[4] ?? 'train';
  load();
  const p = x => (x * 100).toFixed(2), p3 = x => (x * 100).toFixed(3);
  const seed = +(process.argv[5] ?? 20261208);
  for (const {id, P} of list) {
    const m = run({rule: mk(P), n, seed, split});
    const x = m[split];
    console.log(String(id).padEnd(12), 'mean', p3(x.mean).padStart(7), 'cvar5', p(x.cvar5).padStart(7), 'win', p(x.win), 'days', x.days.toFixed(3), 'med', p(x.med), 'p5', p(x.p5), 'perDay', p3(x.perDay), JSON.stringify(x.why));
  }
}
