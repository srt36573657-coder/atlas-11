// r10 실험실 — 「날수 하나로 팔기」 꼴을 값(p)으로 만들어 주는 틀 (rules/r10.mjs 를 굳히기 전 시험용)
//   p.N      모든 회사 같은 날수(며칠째 · 1 ~ 40)
//   p.jx     그날 파는 때(0 = 9시 · 1 ~ 6 = 10:01 ~ 15:01 · 7 = 장 끝)
//   p.L      손절선(산 값 대비 · 예 -0.08) · 없으면 null
//   p.chk    손절을 보는 때: 'hour'(때마다) · 'close'(장 끝에 보고 그 값에) · 'next'(장 끝에 보고 다음 날 9시) · 'open'(9시에만)
//   p.js     손절을 보는 때 목록(예 [1,2,3,4,5,6,7] = 9시만 빼고) · 있으면 chk 대신 씀
//   p.k      흔들림 맞춘 손절: 선 = -(A + k × sig) (k 가 음수면 흔들림 큰 회사일수록 좁게)
//            p.cap 있으면 -cap 보다 더 내려가지 않음 · p.flo 있으면 -flo 보다 덜 내려가지 않음
//   p.L2     때마다 보는 둘째(넓은) 손절선 — chk 가 'close' 등일 때 장 중 큰 내림을 막음
//   p.grow   손절선이 날에 따라 바뀜: 선 = L × (d / N)^grow (0 = 늘 같음)
//   p.split  [[날, 몫], ...] 정한 날들에 나눠 팖(마지막 날은 남은 것 모두)
//   p.lad    사다리 손절 [[선, 몫], ...] 위 선부터 차례로 그 몫을 팖(마지막은 남은 것 모두)
//   p.from   손절을 켜는 첫날 · p.till 손절을 끄는 날
//   p.be     {after: 날, lv: 값, need: 오른 몫} 이 날 뒤로 값이 need 만큼 오른 적이 있으면 손절선을 lv 로 올림
export function make(p) {
  const P = {N: 5, jx: 0, L: null, chk: 'hour', js: null, k: null, A: 0, cap: null, flo: null, L2: null, grow: 0, split: null, lad: null, from: 1, till: 99, be: null, ...p};
  const LOOK = new Set(P.js ?? (P.chk === 'hour' ? [0, 1, 2, 3, 4, 5, 6, 7] : P.chk === 'open' ? [0] : [7]));
  const lineOf = (c, d) => {
    let L = P.L;
    if (P.k != null) { L = -(P.A + P.k * c.sig); if (P.cap != null) L = Math.max(L, -P.cap); if (P.flo != null) L = Math.min(L, -P.flo); }
    if (L == null) return null;
    if (P.grow) L = L * Math.min(1, Math.pow(Math.max(d, 1) / P.N, P.grow));
    if (P.be && d > P.be.after && (P.be.need == null || c.peak >= c.buy * (1 + P.be.need))) L = Math.max(L, P.be.lv);
    return L;
  };
  return {
    meta: {id: 'r10lab', name: 'lab', params: P},
    init(c) { c.st.due = null; c.st.step = 0; },
    see(c, o) {
      const d = o.d, j = o.j;
      if (j === 0 && c.st.due) return {why: 'c'};
      if (P.split) {
        for (let i = 0; i < P.split.length; i++) {
          const [dd, f] = P.split[i];
          if (d === dd && j === P.jx) return i === P.split.length - 1 ? {why: 'd'} : {why: 'd', frac: f};
        }
      } else if (d >= P.N && j === P.jx) return {why: 'd'};
      const on = d >= P.from && d < P.till;
      if (!on) return null;
      const r = o.v / c.buy - 1;
      if (P.L2 != null && r <= P.L2) return {why: 'c2'};
      // 날수 손절: ts.d 날 장 끝에 아직 ts.lv 아래면 모두 팖
      if (P.ts && d === P.ts.d && j === 7 && r < P.ts.lv) return {why: 'ts'};
      if (P.ramp) {
        // 비탈 손절: 지금까지 본 가장 낮은 몫(lowR)이 a 아래로 내려가면 b 까지 곧게 줄여 팖 · rk 는 흔들림만큼 비탈을 위로(좁게) 옮김
        if (!LOOK.has(j)) return null;
        if (P.be && d > P.be.after && c.peak >= c.buy * (1 + P.be.need) && r <= P.be.lv) return {why: 'be'};
        const sh = (P.ramp.rk ?? 0) * c.sig + (P.ramp.tilt ?? 0) * (d - 1) / (P.N - 1), a = P.ramp.a + sh, b = P.ramp.b + sh;
        if (c.st.lowR == null || r < c.st.lowR) c.st.lowR = r;
        const tgt = Math.pow(Math.max(0, Math.min(1, (c.st.lowR - b) / (a - b))), P.ramp.g ?? 1);
        if (tgt <= 1e-9) return {why: 'c'};
        const f = c.held - tgt;
        return f > 1e-6 ? {why: 'c1', frac: f} : null;
      }
      if (P.lad) {
        if (!LOOK.has(j)) return null;
        let f = 0;
        while (c.st.step < P.lad.length && r <= P.lad[c.st.step][0]) { f += P.lad[c.st.step][1]; c.st.step++; }
        if (!f) return null;
        if (c.st.step === P.lad.length) return {why: 'c'};
        return {why: 'c' + c.st.step, frac: f};
      }
      const L = lineOf(c, d);
      if (L == null) return null;
      if (P.chk === 'next') { if (j === 7 && r <= L) c.st.due = 'c'; return null; }
      if (LOOK.has(j) && r <= L) return {why: 'c'};
      return null;
    },
  };
}
