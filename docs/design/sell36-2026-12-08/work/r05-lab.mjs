// r05 실험 틀 — 흔들림 맞춤 손절(k × σ · k × σ × √날수 · X − c × σ …)을 여러 꼴로 만들어 train 5만 번씩 견준다
// 쓰는 법: node work/r05-lab.mjs '<json 목록 [{label, ...p}]>' [n=50000] [split=train]   (한 node 안에서 차례로 돈다)
import {load, run} from '../engine.mjs';
import fs from 'node:fs';

const TAU = [0, 61 / 390, 121 / 390, 181 / 390, 241 / 390, 301 / 390, 361 / 390, 1];

// 파는 법 만들기 — p 의 값으로 꼴을 바꾼다(앞날 값은 보지 않음 · c 와 o 만 씀)
export function makeRule(p) {
  const P = {k: 0, tm: 'flat', d0: 0, a: 0.5, cap: 0, flo: 0, add: 0, slope: 0, sref: 0, pw: 0,
    ib: 0, ib0: null, lv: null, chk: 'all', M: 99, Mj: 0, H: 40,
    useN: 0, nPlus: 0, nCond: '', nTh: 0, smin: 0, smax: 9, blend: 0, bw: 10,
    tk: 0, tOn: 0, beK: 0, beL: 0, dd: 0, ...p};
  // lad = {n 층, s 벌린 폭(±s · %), ss 벌린 폭(±ss × σ)} → 같은 몫으로 나눈 층
  if (P.lad && !P.lv) { const {n, s = 0, ss = 0} = P.lad; P.lv = Array.from({length: n}, (_, i) => { const u = n === 1 ? 0 : -1 + 2 * i / (n - 1); return [u * s, (i + 1) / n, u * ss]; }); }
  const on = P.k !== 0 || P.add > 0 || P.flo > 0 || P.sref > 0;
  // 산 날 앞 값(c.past)으로 흔들림을 다시 잼 — sw 날 창 · sdn = 내릴 때만 · sew = 지수 가중(반감 날수)
  const sig0 = c => {
    if (c.st.s0 != null) return c.st.s0;
    let s = c.sig;
    if (P.sw || P.sdn || P.sew) {
      const a = c.past, n = a.length, xs = []; for (let i = 1; i < n; i++) { const x = Math.log(a[i] / a[i - 1]); if (Number.isFinite(x)) xs.push(x); }
      const use = P.sw ? xs.slice(-P.sw) : xs;
      if (P.sew) { const lam = Math.pow(0.5, 1 / P.sew); let w = 1, sw = 0, q = 0; for (let i = use.length - 1; i >= 0; i--) { q += w * use[i] * use[i]; sw += w; w *= lam; } s = Math.sqrt(q / sw); }
      else if (P.sdn) { let q = 0; for (const x of use) if (x < 0) q += x * x; s = Math.sqrt(2 * q / use.length); }
      else { const m = use.reduce((u, x) => u + x, 0) / use.length; s = Math.sqrt(use.reduce((u, x) => u + (x - m) ** 2, 0) / use.length); }
      s = Math.max(0.005, s); if (P.smix != null) s = Math.sqrt(P.smix * s * s + (1 - P.smix) * c.sig * c.sig);
    }
    c.st.s0 = s; return s;
  };
  const sigOf = c => {
    let s = Math.min(P.smax, Math.max(P.smin, sig0(c)));
    if (P.blend > 0 && c.closes.length >= 3) { // 산 뒤 실제 흔들림(어제까지 장 끝 값만)을 섞음
      let q = 0, n = 0; for (let i = 1; i < c.closes.length; i++) { const x = Math.log(c.closes[i] / c.closes[i - 1]); q += x * x; n++; }
      const w = P.blend * n / (n + P.bw); s = Math.sqrt((1 - w) * s * s + w * q / n);
    }
    return s;
  };
  const depthAt = (sig, d, j) => {
    const t = P.tm === 'sqrtt' ? (d - 1 + TAU[j]) : d;
    let f = 1;
    if (P.tm === 'sqrt' || P.tm === 'sqrtt') f = Math.sqrt(t + P.d0);
    else if (P.tm === 'pow') f = Math.pow(t + P.d0, P.a);
    else if (P.tm === 'rem') f = Math.sqrt(Math.max(0, P.H - d + P.d0) / (P.H + P.d0)); // 남은 날에 맞춤
    let dep = P.sref > 0 ? P.add * Math.pow(P.sref / sig, P.pw) : P.add + P.k * sig * f;
    dep += P.slope * (d - 1);
    if (j < 7) dep += (j === 0 && P.ib0 != null ? P.ib0 : P.ib) * sig; // 장 중 값은 잡음이 섞여 있으니 σ 만큼 더 깊게
    if (P.cap > 0) dep = Math.min(dep, P.cap);
    if (P.flo > 0) dep = Math.max(dep, P.flo);
    return dep;
  };
  return {
    meta: {id: 'lab', name: 'lab', idea: '', params: P},
    init(c) { c.st.due = null; c.st.be = false; c.st.v0 = 0; c.st.s0 = null; c.st.cash = 0; },
    see(c, o) {
      const d = o.d, j = o.j;
      if (c.st.due && j === 0) return {why: c.st.due};
      // 흔들림 맞춤 크기 — 첫날 아침, 흔들림이 vt 보다 크면 1 − vt/σ 몫을 판다(남은 몫이 vt/σ)
      if (P.vt > 0 && d === 1 && j === 0) { const f = Math.min(P.vmax ?? 1, Math.max(0, 1 - Math.pow(P.vt / c.sig, P.vp ?? 1))); c.st.v0 = f; if (f > 1e-9) return {why: 'v', frac: f}; }
      if (P.useN && d >= c.n + P.nPlus && j === 0) {
        if (!P.nCond) return {why: 'd'};
        if (P.nCond === 'below' && o.v < c.buy * Math.exp(P.nTh)) return {why: 'd'};
        if (P.nCond === 'above' && o.v > c.buy * Math.exp(P.nTh)) return {why: 'd'};
      }
      if (d >= P.M && j >= P.Mj) return {why: 'M'};
      const sig = sigOf(c);
      // 재산 바닥 지키기(한쪽으로만 · CPPI) — 들고 있을 몫 = m × (재산 − 바닥) ÷ 값 · m = lam ÷ σ · 다시 사지는 않음
      if (P.cp) {
        const {F, lam, ms = 0.005, sd = 0, p = 1, sr = 0.0287, phi = 0, mt = 0, ft = 0, noOpen = 0, closeOnly = 0, mMax = 1e9, mMin = 0, nLose = null, nF = null} = P.cp, Pv = o.v / c.buy, h = c.held;
        if (nLose != null && (P.cp.nAfter ? d >= c.n : d === c.n) && j === 0 && Pv < 1 + nLose) return {why: 'd'}; // 정한 날(하루만 · nAfter 면 그 뒤 날마다) 아침 산 값(+nLose) 아래면 다 판다
        if ((noOpen && j === 0) || (closeOnly && j !== 7)) return null;
        const W = (c.st.cash ?? 0) + h * Pv;
        c.st.wpk = Math.max(c.st.wpk ?? 1, W);
        let Fl = F - sd * sig + ft * (d - 1); // 바닥을 σ 만큼 · 날마다 옮김(선택)
        if (nF != null && d >= c.n) Fl = Math.max(Fl, nF); // 정한 날부터 바닥을 nF 로 올림
        if (phi > 0) Fl = Math.max(Fl, phi * c.st.wpk); // 재산이 가장 높았던 값의 phi 를 바닥으로(번 몫 지키기)
        const m = Math.min(mMax, Math.max(mMin, lam / sr * Math.pow(sr / sig, p))) * (1 + mt * (d - 1)), E = Math.max(0, m * (W - Fl));
        let hs = Math.min(h, E / Pv);
        if (P.cp.kap != null && j !== 7 && hs > 1e-9) hs = h - P.cp.kap * (h - hs); // 장 중에는 모자란 몫의 kap 만 판다
        if (h - hs > ms || (hs <= 1e-9 && h > 1e-9)) { const f = hs <= ms ? h : h - hs; c.st.cash = (c.st.cash ?? 0) + f * Pv; return {why: 'p', frac: f}; }
        return null;
      }
      if (on) {
        const check = P.chk === 'all' || (P.chk === 'noOpen' && j > 0) || ((P.chk === 'close' || P.chk === 'closeNext') && j === 7);
        if (check) {
          const dep = depthAt(sig, d, j);
          if (P.lv) { // 나눠 팔기 — lv = [[더 깊게, 모은 몫], …]
            const sold = 1 - c.held, v0 = c.st.v0; let want = 0;
            for (let li = 0; li < P.lv.length; li++) { const [ex, cum, es = 0] = P.lv[li];
              if (li < (P.lvc ?? 0) && j !== 7) continue; // 얕은 층 lvc 개는 장 끝 값으로만 본다
              let ld = dep + ex + es * sig; if (P.lflo != null) ld = Math.max(ld, P.lflo); if (P.lcap != null) ld = Math.min(ld, P.lcap);
              if (o.v <= c.buy * Math.exp(-ld)) want = Math.max(want, v0 + (1 - v0) * cum); }
            if (c.st.be && o.v <= c.buy * Math.exp(P.beL * sig)) want = 1;
            if (want - sold > 1e-9) return {why: 's', frac: want - sold};
          } else {
            let stop = c.buy * Math.exp(-dep);
            if (c.st.be) stop = Math.max(stop, c.buy * Math.exp(P.beL * sig));
            if (o.v <= stop) { if (P.chk === 'closeNext') { c.st.due = 's'; return null; } return {why: 's'}; }
          }
        }
      }
      if (P.dd > 0 && o.v <= o.prev * Math.exp(-P.dd * sig)) return {why: 'x'}; // 하루에 dd × σ 넘게 빠지면
      if (P.tk > 0 && c.peak >= c.buy * Math.exp(P.tOn * sig) && o.v <= c.peak * Math.exp(-P.tk * sig)) return {why: 't'};
      if (P.beK > 0 && !c.st.be && Math.max(c.peak, o.v) >= c.buy * Math.exp(P.beK * sig)) c.st.be = true;
      return null;
    },
  };
}

const pc = x => x == null ? '   -  ' : (x * 100).toFixed(2).padStart(6);
export function evalOne(p, n = 50000, split = 'train', seed = 20261208) {
  const m = run({rule: makeRule(p), n, seed, split}); return m[split];
}
if (process.argv[1] && process.argv[1].endsWith('r05-lab.mjs')) {
  load();
  const arg = process.argv[2] ?? '[]';
  const cfgs = JSON.parse(arg.trim().startsWith('[') ? arg : fs.readFileSync(arg, 'utf8'));
  const n = +(process.argv[3] ?? 50000), split = process.argv[4] ?? 'train';
  console.log('label'.padEnd(34), '  mean  cvar5    win   days    med     p5  ok  why');
  for (const cfg of cfgs) {
    const t0 = Date.now(); const x = evalOne(cfg, n, split);
    console.log(String(cfg.label ?? JSON.stringify(cfg)).padEnd(34), pc(x.mean), pc(x.cvar5), pc(x.win), String(x.days).padStart(6), pc(x.med), pc(x.p5), ' ' + (x.cvar5 >= -0.105 ? 'O' : 'x'), JSON.stringify(x.why), (Date.now() - t0) + 'ms');
  }
}
