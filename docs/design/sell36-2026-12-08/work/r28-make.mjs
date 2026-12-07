// r28 「손익비 맞추기」 실험용 틀 — 값(P)을 받아 파는 법 {meta, init, see} 를 만든다
//   손절 폭 L(고정 또는 σ 배수) · 이익 실현 R × L · 그 뒤 따라 내려오는 선(트레일링) · 본전 올림 · 정한 날
//   파는 법은 c · o 와 Math 만 쓴다(앞날 값 · 파일 · 엔진 속 값 안 씀)
export const DEF = {
  L: 0.06,        // 손절 폭(산 값 대비)
  Lmode: 'fix',   // 'fix' L 그대로 | 'sig' L = kL × σ (Lmin ~ Lmax 로 묶음)
  kL: 2.5, Lmin: 0, Lmax: 1,
  A: 0.10, B: -0.6,  // Lmode 'lin': L = A + B × σ (B 가 음수면 흔들림 큰 회사일수록 좁게 = 실제로 잃는 폭 맞추기)
  dyn: 0, wdyn: 0.5, // dyn = K > 0 이면 날마다 σ_t = √(wdyn·σ² + (1−wdyn)·최근 K날 흔들림²) 로 L 을 다시 맞춤(Lmode 'lin')
  As: 0, Apow: 1,    // 시간 비탈: d 째 날의 A_d = A + As × ((d − 1) / 39)^Apow (As 음수 = 날이 갈수록 손절 폭이 좁아짐)
  split: 0, sfrac: 0.5, // split = δ > 0 이면 손절을 두 줄로: sfrac 몫은 L×(1−δ) 에서, 나머지는 L×(1+δ) 에서
  skip9: false,         // true 면 아침 9시 값에는 손절을 보지 않음(10시 1분부터)
  trailSig: 0,          // σ 가 이 값 이상인 회사만 R×L(이익 실현 · 따라 내려오는 선)을 씀(0 = 모두)
  core: 0,              // 두 줄일 때 처음 몫 가운데 이만큼은 손절하지 않고 40장날까지 둠(0 = 없음)
  s1At: 'hour',         // 두 줄일 때 얕은 줄을 볼 때: 'hour' | 'close'(장 끝만 · 깊은 줄은 늘 stopAt 대로)
  nl: 0,                // nl ≥ 2 이면 두 줄 대신 nl 줄(L×(1−δ) ~ L×(1+δ) 고른 간격 · 줄마다 1/nl) — 이때 split 은 δ 로만 씀
  R: 2,           // 이익 실현 자리 = 산 값 × (1 + R × L) · 0 이면 없음
  after: 'sell',  // R×L 에 닿으면: 'sell' 다 팖 | 'trail' 따라 내려오는 선으로 바꿈 | 'part' part 만큼 팔고 나머지는 따라감
  part: 0.5,
  T: 1,           // 따라 내려오는 폭: Tmode 'L' 이면 T × L · 'abs' 면 T · 'sig' 면 T × σ
  Tmode: 'L',
  trailAt: 'hour',// 따라 내려오는 선을 볼 때: 'hour' 한 시간마다 | 'close' 장 끝만(가장 높은 값도 장 끝 값으로)
  be: 0,          // be × L 만큼 오르면 손절선을 산 값 × (1 + beLock × L) 로 올림(0 = 안 함)
  beLock: 0,
  stopAt: 'hour', // 손절을 볼 때: 'hour' 한 시간마다 | 'close' 장 끝만
  L2: 0,          // 장 중 큰 손절 폭(stopAt 'close' 일 때 한 시간마다 덧붙여 봄) · 0 = 없음
  tpAt: 'hour',   // 이익 실현을 볼 때: 'hour' | 'close'
  day: 'n',       // 'n' 꾀가 정한 날 × kd | 'D' 정한 장날 수 D | 'none' 40장날
  kd: 1, D: 40,
  dayIf: 'all',   // 정한 날에: 'all' 무조건 팖 | 'loss' 산 값 아래일 때만 | 'below' R×L 못 닿았을 때만
  hold: 'none',   // R×L 닿은 뒤 정한 날을 무시할지: 'none' 무시 안 함 | 'free' 무시
};
export function make(P = {}) {
  const p = Object.assign({}, DEF, P);
  const meta = {id: 'r28', name: '손익비 맞추기', idea: '잃을 폭을 정하고 그 몇 배에서 판다', params: p};
  function init(c) {
    const s = c.st;
    const L = p.Lmode === 'sig' ? Math.min(p.Lmax, Math.max(p.Lmin, p.kL * c.sig))
      : p.Lmode === 'lin' ? Math.min(p.Lmax, Math.max(p.Lmin, p.A + p.B * c.sig)) : p.L;
    s.L = L;
    s.stop = c.buy * (1 - L * (1 - p.split));
    s.stop2 = c.buy * (1 - L * (1 + p.split)); s.s1 = false; s.s2 = false; s.k = 0;
    s.cat = p.L2 > 0 ? c.buy * (1 - p.L2) : 0;
    s.tp = p.R > 0 && c.sig >= p.trailSig ? c.buy * (1 + p.R * L) : Infinity;
    s.T = p.Tmode === 'L' ? p.T * L : p.Tmode === 'sig' ? p.T * c.sig : p.T;
    s.hit = false; s.hi = 0; s.raised = false;
    s.lim = p.day === 'n' ? Math.max(1, Math.round(p.kd * c.n)) : p.day === 'D' ? p.D : 999;
  }
  // 최근 K 장날 하루 흔들림(로그 오름 제곱 평균의 제곱근) — 산 날 앞 값(past) + 산 뒤 장 끝 값(closes)
  function rv(c, K) {
    const a = c.past, b = c.closes, n = a.length + b.length - 1; let q = 0, m = 0;
    for (let i = n - 1; i >= 1 && m < K; i--, m++) {
      const x1 = i < a.length ? a[i] : b[i - a.length + 1], x0 = i - 1 < a.length ? a[i - 1] : b[i - a.length];
      const r = Math.log(x1 / x0); if (Number.isFinite(r)) q += r * r;
    }
    return m ? Math.sqrt(q / m) : c.sig;
  }
  function see(c, o) {
    const s = c.st, v = o.v;
    if (p.Lmode === 'lin' && o.j === 0 && (p.dyn > 0 || p.As !== 0)) {
      let sg = c.sig;
      if (p.dyn > 0) { const r = rv(c, p.dyn); sg = Math.sqrt(p.wdyn * c.sig * c.sig + (1 - p.wdyn) * r * r); }
      const Ad = p.A + p.As * Math.pow((o.d - 1) / 39, p.Apow);
      const L = Math.min(p.Lmax, Math.max(p.Lmin, Ad + p.B * sg));
      if (!s.raised) { s.stop = c.buy * (1 - L * (1 - p.split)); s.stop2 = c.buy * (1 - L * (1 + p.split)); }
      s.L = L;
    }
    // 1) 정한 날 아침 9시
    if (o.j === 0 && o.d >= s.lim && !(p.hold === 'free' && s.hit)) {
      if (p.dayIf === 'all' || (p.dayIf === 'loss' && v < c.buy) || (p.dayIf === 'below' && !s.hit)) return {why: 'd'};
    }
    // 2) 손절 — 두 줄(split > 0): 깊은 줄에 닿으면 남은 것 모두 · 얕은 줄에 처음 닿으면 sfrac 몫 / 한 줄: 처음 선 또는 올린 선
    const chk = o.j === 7 || (p.stopAt === 'hour' && !(p.skip9 && o.j === 0));
    if (p.split > 0 && p.nl < 2 && !s.raised) {
      if (chk) {
        if (!s.s2 && v <= s.stop2) { s.s2 = true; if (p.core > 0) { const f = c.held - p.core; return f > 1e-9 ? {why: 'c2', frac: f} : null; } return {why: 'c2'}; }
        if (s.s2) return null;
        if (!s.s1 && v <= s.stop && (p.s1At !== 'close' || o.j === 7)) { s.s1 = true; return {why: 'c1', frac: p.sfrac}; }
      }
    } else if (p.nl >= 2 && !s.raised) {
      // 여러 줄(nl): L×(1−split) ~ L×(1+split) 사이 고른 간격 nl 줄 · 줄마다 처음 몫의 1/nl
      if (chk) {
        let m = 0; const lo = 1 - p.split, st = p.nl > 1 ? 2 * p.split / (p.nl - 1) : 0;
        for (let i = 0; i < p.nl; i++) if (v <= c.buy * (1 - s.L * (lo + st * i))) m = i + 1;
        if (m > s.k) { const k0 = s.k; s.k = m; return m >= p.nl ? {why: 'c' + m} : {why: 'c' + m, frac: (m - k0) / p.nl}; }
      }
    } else if (chk && v <= s.stop) return {why: s.raised ? 'b' : 'c'};
    if (s.cat > 0 && v <= s.cat) return {why: 'x'};
    // 3) R×L 에 닿은 뒤 따라 내려오는 선
    if (s.hit) {
      if (p.trailAt === 'hour') { if (v > s.hi) s.hi = v; if (v <= s.hi * (1 - s.T)) return {why: 't'}; }
      else if (o.j === 7) { if (v > s.hi) s.hi = v; if (v <= s.hi * (1 - s.T)) return {why: 't'}; }
    }
    // 4) R×L(이익 실현)
    if (!s.hit && (p.tpAt === 'hour' || o.j === 7) && v >= s.tp) {
      if (p.after === 'sell') return {why: 'p'};
      s.hit = true; s.hi = v;
      if (p.after === 'part') return {why: 'p', frac: p.part};
    }
    // 5) 본전 올림
    if (p.be > 0 && !s.raised && v >= c.buy * (1 + p.be * s.L)) { s.stop = Math.max(s.stop, c.buy * (1 + p.beLock * s.L)); s.raised = true; }
    return null;
  }
  return {meta, init, see};
}
