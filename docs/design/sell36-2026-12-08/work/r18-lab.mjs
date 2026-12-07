// r18 장 끝에만 보기 — 실험실(36단 재기용 · train 5만 번 · seed 20261208)
//   쓰는 법: node work/r18-lab.mjs '<JSON 배열: [{label, ...값}]>' [n=50000] [split=train] [seed=20261208]
//   손절 · 트레일링은 판단 때(judgeJ · 기본 7 = 장 끝)에만 본다 · 판 때는 exec(now = 그때 · close = 그날 장 끝 · open = 다음 날 9시)
import {load, run} from '../engine.mjs';

export const DEF = {
  judgeJ: 7,        // 손절 · 트레일링 판단 때(7 = 장 끝 · 6 = 15:01 · -1 = 때마다(견줌용 · b2 와 같은 꼴))
  exec: 'now',      // now = 판단한 그때 · close = 그날 장 끝 · open = 다음 날 9시
  stop: 0.12,       // 산 값에서 이만큼 내리면(장 끝 값) 판다 · null = 안 씀
  trail: 0.05,      // 가장 높았던 장 끝 값에서 이만큼 내리면 판다 · null = 안 씀
  act: 0,           // 트레일링이 켜지는 오름(가장 높았던 장 끝 ≥ 산 값 × (1 + act) · 0 이면 산 값보다 높을 때)
  peakSrc: 'close', // close = 장 끝 값만으로 센 가장 높은 값 · intra = 엔진 c.peak(장 중 포함)
  plan: 'open_n',   // 정한 날: open_n = n 날 9시 · close_n1 = n-1 날 장 끝 · close_n = n 날 장 끝 · none = 안 봄
  planK: 0,         // 정한 날을 k 날 미룸(n + k)
  planCond: null,   // 정한 날에 장 끝(또는 9시) 값이 산 값 × (1 + planCond) 이상이면 안 팔고 더 들고 감 · null = 늘 팖
  planFrac: 1,      // 정한 날에 파는 몫(1 = 모두)
  maxDay: null,     // 가장 늦게 들고 있는 날(그날 9시 · 또는 maxAt=close 면 그날 장 끝) · null = 40장날
  maxAt: 'open',
  be: null,         // {g, l}: 가장 높았던 장 끝이 산 값 × (1+g) 를 넘으면 손절 선을 산 값 × (1+l) 로 올림
  volK: null,       // 손절 폭 = clamp(volK × σ, volMin, volMax) · null = stop 그대로
  volMin: 0.04, volMax: 0.20,
  trailVolK: null,  // 트레일링 폭 = clamp(trailVolK × σ, tvMin, tvMax)
  tvMin: 0.03, tvMax: 0.25,
  trail2: null,     // {after: 날, w: 폭} 이 날 뒤로는 트레일링 폭을 w 로
  stop2: null,      // {after: 날, w: 폭} 이 날 뒤로는 손절 폭을 w 로
  lose2: null,      // {d: 날, x: 값} 이 날 장 끝에 산 값 × (1 + x) 아래면 판다(제자리 · 늪 빠져나오기)
  tp: null,         // {g, f}: 장 끝이 산 값 × (1+g) 이상이면 f 몫을 판다(한 번)
  sigPlan: null,    // {s, d}: 흔들림 σ ≥ s 인 회사는 정한 날 대신 d 날 장 끝에 정한 날 판단(planCond 그대로)
  stopLin: null,    // {a, b, min, max}: 손절 폭 = clamp(a − b × σ, min, max) — 많이 흔들리는 회사일수록 손절 선이 산 값에 가까움(꼬리 몫 고르게)
  crash: null,      // {k, maxR}: 오늘 장 끝이 어제보다 k × σ 넘게 내리면(그리고 산 값 × (1+maxR) 아래면) 판다
  confirm: null,    // {x}: 장 끝이 손절 선 아래로 두 날 이어지면(또는 선보다 x 더 아래면) 판다
  stopHalf: null,   // {f, w2}: 손절 선에서 f 몫 · 산 값 × (1 − w2) 에서 나머지
  parts: null,      // [{f, w}, ...]: 몫을 나눠 몫마다 손절 폭 w(오른 뒤 바닥 be 는 첫 몫만 · beAll 이면 모두)
  beAll: false,
  legs: null,       // [{f, w, g, l, t, pl}]: 몫마다 따로 선(손절 · 오른 뒤 바닥 · 트레일링 · 정한 날) — 쓸 때는 trail: null · plan: 'none'
  legSig: null,     // {a, b, min, max}: 첫 몫 크기 = clamp(a + b × σ) · 나머지 몫은 같은 비로 줄임
};

export function make(P = {}) {
  const p = {...DEF, ...P};
  const stopW = c => (p.stopLin ? Math.min(p.stopLin.max ?? 1, Math.max(p.stopLin.min ?? -1, p.stopLin.a - p.stopLin.b * c.sig))
    : p.volK != null ? Math.min(p.volMax, Math.max(p.volMin, p.volK * c.sig)) : p.stop);
  const trailW = c => (p.trailVolK != null ? Math.min(p.tvMax, Math.max(p.tvMin, p.trailVolK * c.sig)) : p.trail);
  function init(c) {
    c.st.pk = c.buy; c.st.due = null; c.st.dueJ = 0; c.st.planned = false; c.st.tpDone = false;
    if (p.legs) {
      const fr = p.legs.map(q => q.f);
      if (p.legSig) { const f1 = Math.min(p.legSig.max, Math.max(p.legSig.min, p.legSig.a + p.legSig.b * c.sig)), rest = fr.slice(1).reduce((x, y) => x + y, 0); for (let i = 1; i < fr.length; i++) fr[i] = fr[i] / rest * (1 - f1); fr[0] = f1; }
      c.st.fr = fr;
    }
  }
  function see(c, o) {
    const s = c.st;
    // 1) 미뤄 둔 팔기(다음 날 9시 · 그날 장 끝)
    if (s.due && o.j === s.dueJ && (s.dueJ === 7 || o.d > s.dueD)) { const w = s.due; s.due = null; return s.dueF != null ? {why: w, frac: s.dueF} : {why: w}; }
    // 2) 가장 늦은 날
    if (p.maxDay != null && o.d >= p.maxDay && o.j === (p.maxAt === 'close' ? 7 : 0)) return {why: 'm'};
    // 3) 정한 날
    if (!s.planned && p.plan !== 'none') {
      const nd = c.n + p.planK;
      const hiSig = p.sigPlan && c.sig >= p.sigPlan.s;
      const hit = hiSig ? (o.d >= p.sigPlan.d && o.j === 7)
        : (p.plan === 'open_n' && o.d >= nd && o.j === 0) || (p.plan === 'close_n1' && o.d >= nd - 1 && o.j === 7) || (p.plan === 'close_n' && o.d >= nd && o.j === 7);
      if (hit) {
        s.planned = true;
        const keep = p.planCond != null && o.v >= c.buy * (1 + p.planCond);
        if (!keep) {
          if (p.planFrac >= 1) return {why: 'd'};
          return {why: 'd', frac: p.planFrac};
        }
      }
    }
    // 4) 장 끝 판단(손절 · 트레일링 · 늪 · 반 팔기)
    let out = null;
    if (p.judgeJ === -1 || o.j === p.judgeJ) {
      const v = o.v;
      const pk = p.peakSrc === 'close' ? Math.max(s.pk, v) : Math.max(c.peak, v);
      let sw = stopW(c); if (p.stop2 && o.d > (p.stop2.afterN != null ? c.n + p.stop2.afterN : p.stop2.after)) sw = p.stop2.w;
      let line = sw != null ? c.buy * (1 - sw) : -Infinity;
      if (p.be && pk >= c.buy * (1 + p.be.g)) line = Math.max(line, c.buy * (1 + p.be.l));
      let tw = trailW(c); if (p.trail2 && o.d > p.trail2.after) tw = p.trail2.w;
      let why = null, frac = null;
      const below = v <= line;
      if (p.confirm) { const was = s.below; s.below = below; if (below && !(was || v <= line * (1 - p.confirm.x))) { /* 하루 더 지켜봄 */ } else if (below) why = 'c'; }
      else if (p.stopHalf && below && !s.half) { s.half = true; why = 'c'; frac = p.stopHalf.f; }
      else if (p.stopHalf && s.half && v <= c.buy * (1 - p.stopHalf.w2)) why = 'c';
      else if (p.parts) {
        // 몫을 나눠 몫마다 손절 폭이 다름 · 오른 뒤 바닥(be)은 beAll 이면 모든 몫에
        s.sold = s.sold ?? p.parts.map(() => false); let f = 0, left = 0;
        p.parts.forEach((q, i) => {
          if (s.sold[i]) return;
          let ln = c.buy * (1 - q.w);
          if (p.be && (p.beAll || i === 0) && pk >= c.buy * (1 + p.be.g)) ln = Math.max(ln, c.buy * (1 + p.be.l));
          if (v <= ln) { s.sold[i] = true; f += q.f; } else left++;
        });
        if (f > 0) { why = 'c'; frac = left ? f : null; }
      }
      else if (p.legs) {
        // 몫마다 따로: 손절 w · 오른 뒤 바닥(g 넘으면 산 값 × (1+l)) · 트레일링 t · 정한 날(pl = {k, cond}: n−1+k 날 장 끝에 산 값 × (1+cond) 아래면)
        s.sold = s.sold ?? p.legs.map(() => false); let f = 0, left = 0, w2 = null;
        p.legs.forEach((q, i) => {
          if (s.sold[i]) return;
          let ln = q.w != null ? c.buy * (1 - q.w) : -Infinity, ww = 'c';
          if (q.g != null && pk >= c.buy * (1 + q.g)) ln = Math.max(ln, c.buy * (1 + q.l));
          if (q.t != null && pk > c.buy && pk * (1 - q.t) > ln) { ln = pk * (1 - q.t); ww = 't'; }
          let hit = v <= ln;
          if (!hit && q.pl && o.d === c.n - 1 + q.pl.k && v < c.buy * (1 + q.pl.cond)) { hit = true; ww = 'd'; }
          if (hit) { s.sold[i] = true; f += s.fr[i]; w2 = w2 ?? ww; } else left++;
        });
        if (f > 0) { why = w2; frac = left ? f : null; }
      }
      else if (!p.stopHalf && below) why = 'c';
      if (why) { /* 손절 */ }
      else if (tw != null && pk > c.buy * (1 + p.act) && v <= pk * (1 - tw)) why = 't';
      else if (p.lose2 && o.d === p.lose2.d && v < c.buy * (1 + p.lose2.x)) why = 'l';
      else if (p.crash && v / o.prev - 1 < -p.crash.k * c.sig && (p.crash.maxR == null || v < c.buy * (1 + p.crash.maxR))) why = 'x';
      if (why) {
        if (p.exec === 'now') out = frac != null ? {why, frac} : {why};
        else if (p.exec === 'close') { s.due = why; s.dueF = frac; s.dueJ = 7; s.dueD = o.d; }
        else { s.due = why; s.dueF = frac; s.dueJ = 0; s.dueD = o.d; }
      } else if (p.tp && !s.tpDone && v >= c.buy * (1 + p.tp.g)) { s.tpDone = true; out = {why: 'p', frac: p.tp.f}; }
    }
    if (o.j === 7) s.pk = Math.max(s.pk, o.v);
    return out;
  }
  return {meta: {id: 'r18', name: '장 끝에만 보기', idea: '장 끝 값으로만 손절 · 트레일링', params: p}, init, see};
}

const pc = x => (x == null ? '   -  ' : (x * 100).toFixed(2).padStart(6));
export function line(label, m) {
  const x = m[m.split] ?? m.all;
  return `${String(label).padEnd(28)} mean ${pc(x.mean)} cvar5 ${pc(x.cvar5)} win ${pc(x.win)} days ${x.days.toFixed(2).padStart(5)} med ${pc(x.med)} p5 ${pc(x.p5)} perDay ${pc(x.perDay)} ${x.cvar5 >= -0.105 ? 'OK ' : 'XX '} ${JSON.stringify(x.why)}`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [cfgs, n = '50000', split = 'train', seed = '20261208'] = process.argv.slice(2);
  load();
  const list = JSON.parse(cfgs);
  for (const cfg of list) {
    const {label = '', ...P} = cfg;
    const m = run({rule: make(P), n: +n, seed: +seed, split});
    console.log(line(label, m));
  }
}
