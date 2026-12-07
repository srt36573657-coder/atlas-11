// r20 실험실 — 「날에 따라 바뀌는 손절선」 꼴 만들기(값 p → 파는 법)
// 손절선 = 산 값 × (1 − W(d)) · W(d) = 그날 폭(날에 따라 바뀜)
//   shape: const(늘 같음) · step(계단: k날까지 w0, 뒤 w1) · lin(직선: 1날 w0 → k날 w1) · sqrt(√꼴) · sq(제곱꼴) · zs(σ·√d) · ray(끝없는 직선)
//          step3: d<=k → w0 · d<=k2 → w1 · 뒤 → w2
//   unit: pct(몫) · sig(산 날 하루 흔들림 σ 의 몇 배)
//   chk: hour(때마다) · close(장 끝에만 · 장 끝 값에 팖) · next(장 끝에 보고 다음 날 9시)
//   js: hour 일 때 볼 때(j 목록 · 없으면 0~7 모두)
//   kap: 장 중(10:01~15:01) 폭을 다리 흔들림만큼 넓힘 W + kap·σ·√(τ(1−τ)) · kap0: 9시 폭 W + kap0·σ
//   crash: 장 중 큰 내림 막는 줄(폭 W(d)+crash 를 때마다 봄 · chk 가 hour 가 아닐 때)
//   lad: [{w 더할 폭, f 몫}] 손절을 나눠서(폭 W+w 에 닿으면 f 몫) — 없으면 한 번에 모두
//   trail: {act, T, chk, cl, upto, from} 오른 뒤 가장 높은 값에서 T 내리면(가장 높은 값 ≥ 산 값 × (1+act) · cl=1 이면 장 끝 값으로만 높은 값 · upto/from 날 사이만)
//   tp: {x, upto, f} upto 날까지 산 값 × (1+x) 넘으면 판다(f 몫)
//   date: null · 'sell'(정한 날 9시 팖) · 'gate'(정한 날 장 끝에 산 값 × (1+g) 아래면 팖) · 'be'(정한 날+dl 부터 손절선을 산 값 × (1+g) 로 올림)
//   tmax: 이 날 장 끝에 다 팖(없으면 40)
const TAU = [0, 61 / 390, 121 / 390, 181 / 390, 241 / 390, 301 / 390, 361 / 390, 1];
export function widthAt(p, c, d) {
  const k = p.k ?? 1, w0 = p.w0, w1 = p.w1 ?? p.w0;
  let w;
  switch (p.shape ?? 'const') {
    case 'const': w = w0; break;
    case 'step': w = d <= k ? w0 : w1; break;
    case 'step3': w = d <= k ? w0 : d <= p.k2 ? w1 : p.w2; break;
    case 'lin': w = d >= k ? w1 : w0 + (w1 - w0) * (d - 1) / Math.max(1, k - 1); break;
    case 'sqrt': w = d >= k ? w1 : w0 + (w1 - w0) * Math.sqrt((d - 1) / Math.max(1, k - 1)); break;
    case 'sq': w = d >= k ? w1 : w0 + (w1 - w0) * ((d - 1) / Math.max(1, k - 1)) ** 2; break;
    case 'zs': w = w0 * Math.sqrt(d); if (p.w1 != null) w = Math.min(w, p.w1); break;
    case 'ray': w = w0 - (p.slope ?? 0) * (d - 1); if (p.wmin != null) w = Math.max(w, p.wmin); break;
    case 'pw': { let i = 0; while (i < p.edges.length && d > p.edges[i]) i++; w = p.ws[i]; break; } // 날 덩이마다 폭(edges = 덩이 끝 날)
    default: throw new Error('shape ' + p.shape);
  }
  if ((p.unit ?? 'pct') === 'sig') w = w * c.sig;
  if (p.sadj != null) w = w - (p.sadjE != null && d <= p.sadjK ? p.sadjE : p.sadj) * c.sig; // σ 큰 회사는 폭을 줄임(넘어 미끄러짐을 미리 뺌) · sadjE = sadjK 날까지 따로
  if (p.wcap != null) w = Math.min(w, p.wcap);
  if (p.wflo != null) w = Math.max(w, p.wflo);
  return w;
}
export function make(p) {
  const chk = p.chk ?? 'hour', tmax = p.tmax ?? 40, js = p.js ? new Set(p.js) : null;
  const lad = p.lad ?? null;
  return {
    meta: {id: 'r20-lab', name: 'lab', idea: '', params: p},
    init(c) { c.st.due = null; c.st.cpk = c.buy; c.st.li = 0; c.st.tpd = false; },
    see(c, o) {
      const d = o.d, j = o.j, st = c.st, isC = j === 7;
      if (j === 0 && st.due) return {why: st.due};
      if (p.date === 'sell' && d >= c.n && j === 0) return {why: 'd'};
      // 손절선
      let W = widthAt(p, c, d);
      if (p.date === 'be' && d >= c.n + (p.dl ?? 0)) W = Math.min(W, -(p.g ?? 0));
      let Wj = W;
      if (p.kap && j > 0 && j < 7) Wj = W + p.kap * c.sig * Math.sqrt(TAU[j] * (1 - TAU[j]));
      if (p.kap0 && j === 0) Wj = W + p.kap0 * c.sig;
      if (p.wc != null && j === 7) Wj = W + p.wc; // 장 끝만 폭을 따로(−면 장 끝에 더 좁게 · 밤사이 뛰어내림 막기)
      if (p.wo != null && j === 0) Wj = W + p.wo; // 9시만 폭을 따로
      const look = chk === 'hour' ? (!js || js.has(j)) : isC;
      if (look) {
        if (lad) {
          // 나눠 팔기: 칸 li 부터 차례로 · ladE = ladK 날까지 쓰는 다른 칸(같은 칸 수) · ladSig 면 칸 폭 w 는 σ 의 몇 배
          const L = p.ladE && d <= p.ladK ? p.ladE : lad, sc = p.ladSig ? c.sig : 1;
          let f = 0; const li0 = st.li;
          while (st.li < L.length && o.v <= c.buy * (1 - Wj - L[st.li].w * sc)) { f += L[st.li].f ?? 0; st.li++; }
          if (st.li === lad.length && li0 < lad.length) return {why: 's'};
          if (st.li > li0) return {why: 's' + st.li, frac: f};
        } else if (o.v <= c.buy * (1 - Wj)) {
          if (chk === 'next') st.due = 's'; else return {why: 's'};
        }
      }
      if (p.crash != null && chk !== 'hour' && o.v <= c.buy * (1 - W - p.crash)) return {why: 'x'};
      // 이른 큰 오름 팔기
      if (p.tp && !st.tpd && d <= p.tp.upto && o.v >= c.buy * (1 + p.tp.x)) { st.tpd = true; return {why: 'p', frac: p.tp.f ?? 1}; }
      // 정한 날 문
      if (p.date === 'gate' && d >= c.n && d <= c.n + (p.gw ?? 0) && isC && o.v < c.buy * (1 + (p.g ?? 0))) return {why: 'g'};
      // 오른 뒤 내림(트레일링)
      if (p.trail) {
        const t = p.trail, pk = t.cl ? st.cpk : c.peak;
        const inWin = d <= (t.upto ?? 40) && d >= (t.from ?? 1);
        // 켜지는 문턱: act(몫) + actd·(d−1)(날마다 오름) · actz 면 e^(actz·σ·√d)(흔들림·날수 꼴)
        const thr = t.actz != null ? Math.exp(t.actz * c.sig * Math.sqrt(d)) : 1 + (t.act ?? 0) + (t.actd ?? 0) * (d - 1);
        // armBy: 그 날까지 문턱을 넘으면 「켜짐」을 기억하고 upto 날까지 계속 따라감
        let on;
        if (t.armBy != null) {
          if (!st.armed && d <= t.armBy && pk >= c.buy * thr) { st.armed = true; st.armDay = d; }
          on = st.armed && d <= (t.upto ?? 40) && (t.hold == null || d <= st.armDay + t.hold); // hold: 켜진 날부터 며칠만
        }
        else on = inWin && pk >= c.buy * thr;
        if (on) {
          const T = t.unit === 'sig' ? t.T * c.sig : t.T;
          const tl = pk * (1 - T);
          const tc = t.chk ?? 'hour';
          if (!st.td && tc === 'hour' && o.v <= tl) { if (t.f) st.td = true; return {why: 't', frac: t.f}; }
          if (!st.td && tc === 'close' && isC && o.v <= tl) { if (t.f) st.td = true; return {why: 't', frac: t.f}; }
        }
        if (isC && o.v > st.cpk) st.cpk = o.v;
      }
      // 둘째 트레일링(따로 문턱 · 따로 날 · 따로 내림 폭) — trail2: {act, T, upto, from, big}  big 이면 첫 트레일링 내림 폭을 바꾸는 큰 오름 문턱
      for (const [key, why] of [['trail2', 'u'], ['trail3', 'v']]) {
        const t = p[key]; if (!t) continue; const pk = st.cpk;
        if (d <= (t.upto ?? 40) && d >= (t.from ?? 1) && pk >= c.buy * (1 + t.act) && o.v <= pk * (1 - t.T)) return {why};
      }
      for (const k of Object.keys(p)) if (/^trail\d/.test(k) && !['trail2', 'trail3'].includes(k)) throw new Error('모르는 칸 ' + k);
      if (tmax < 40 && d >= tmax && isC) return {why: 'm'};
      return null;
    },
  };
}
