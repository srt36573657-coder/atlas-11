// r29 일꾼 연습칸 — 계단 손절(사다리) 꼴 만들기 · 굳힌 법은 rules/r29.mjs 에 따로 쓴다(이 파일은 연습용)
//   법 = 몫(portion) 여럿의 섞음. 몫마다 따로 파는 때가 있고, 몫들은 서로 모른다 → 늘고 준 몫은 몫들의 무게 합(곧은 셈)
//   몫 꼴 p: {w 무게, s 손절 깊이(기준값 아래 몫), k 기준값 따라가기(0 = 산 값 · 1 = 가장 높았던 값),
//            ramp [a, b] 비탈(a 에서 팔기 시작 · b 에서 다 팖), date 1 = 정한 날 9시(dd 날 더함), Hd 그날 장 끝,
//            tp 이만큼 오르면 팖, lu · la 이만큼 오른 뒤 이 값 아래면 팖, ta · td 이만큼 오른 뒤 높은 값에서 td 내리면 팖}
//   모두에 걸리는 것 G: {sig {pow, ref, lo, hi} · sh 흔들림만큼 옮김, time {lin, rem, afterN}, check [j…], sigCut, H}
export const COST = 0.0025;
export function prep(G, c) {
  let fz = 1;
  if (G.sig && G.sig.pow) fz = Math.min(G.sig.hi ?? 2, Math.max(G.sig.lo ?? 0.5, Math.pow(c.sig / (G.sig.ref ?? 0.029), G.sig.pow)));
  const sh = G.sh ? G.sh * (c.sig - (G.shRef ?? 0.029)) : 0;
  return {fz, sh};
}
// 이 몫의 깊이 s 를 흔들림 · 날에 맞춰 바꿈
export function eff(G, pr, s, c, d) {
  let x = s * pr.fz - pr.sh;
  if (G.time) {
    const T = G.time;
    if (T.lin) x *= 1 + T.lin * (d - 1) / 39;
    if (T.rem) x *= Math.pow((41 - d) / 40, T.rem);
    if (T.afterN && d > c.n) x *= T.afterN;
    if (T.early && d <= (T.earlyD ?? 5)) x *= T.early;
  }
  return Math.max(0.002, x);
}
// 몫 하나의 남길 몫(0 ~ 1)을 이 때에 맞춰 줄임 — h = 지금 남은 몫(이 몫 안에서) → 새 남은 몫
export function step(p, G, pr, c, o, h) {
  const d = o.d, j = o.j, v = o.v;
  if (p.date && d >= c.n + (p.dd ?? 0) && j === 0) return 0;
  if (p.Hd && d >= p.Hd && j === 7) return 0;
  if (p.tp != null && v >= c.buy * (1 + p.tp)) return 0;
  const pk = Math.max(c.peak, c.buy);
  if (p.lu != null && pk >= c.buy * (1 + p.lu) && v <= c.buy * (1 + p.la)) return 0;
  if (p.ta != null && pk >= c.buy * (1 + p.ta) && v <= pk * (1 - p.td)) return 0;
  if (G.check && !G.check.includes(j)) return h;
  const anc = p.k ? c.buy + p.k * (pk - c.buy) : c.buy;
  if (p.s != null && v <= anc * (1 - eff(G, pr, p.s, c, d))) return 0;
  if (p.ramp) {
    const a = eff(G, pr, p.ramp[0], c, d), b = eff(G, pr, p.ramp[1], c, d), dd = 1 - v / anc;
    const keep = b > a ? Math.max(0, Math.min(1, (b - dd) / (b - a))) : (dd >= b ? 0 : 1);
    if (keep < h) return keep;
  }
  return h;
}
/** 연습용 법 만들기 — P = {G, parts:[p…]} */
export function make(P) {
  const G = P.G ?? {}, parts = P.parts;
  const tot = parts.reduce((s, p) => s + p.w, 0);
  return {
    meta: {id: 'r29x', name: 'lab', idea: '', params: P},
    init(c) { c.st.pr = prep(G, c); c.st.h = parts.map(() => 1); },
    see(c, o) {
      const st = c.st;
      if (G.sigCut && c.sig >= G.sigCut) return {why: 's'};
      if (G.H && G.H < 40 && o.d >= G.H && o.j === 7) return {why: 'H'};
      let f = 0;
      for (let i = 0; i < parts.length; i++) {
        const h = st.h[i]; if (h <= 0) continue;
        const nh = step(parts[i], G, st.pr, c, o, h);
        if (nh < h) { f += (h - nh) * parts[i].w / tot; st.h[i] = nh; }
      }
      if (f <= 1e-12) return null;
      if (f >= c.held - 1e-9) return {why: 'c'};
      return {why: 'c1', frac: f};
    },
  };
}
