// r02 실험대 — 오른 뒤 따라가는 손절(트레일링) 꼴을 값(p)으로 만들어 train 5만 번(seed 20261208)으로 잰다
//   쓰는 법: node work/r02-lab.mjs '<JSON 배열: [{label, ...p}, ...]>' [n=50000] [split=train]
//   앞날 값은 보지 않는다 — 엔진이 주는 c · o 만 쓴다
import {load, run} from '../engine.mjs';

// p 값
//   drop   가장 높았던 값에서 몇 프로 내려오면 파나(0.10 = 10프로) · null = 안 씀
//   act    가장 높았던 값이 산 값보다 몇 프로 올라야 켜나(0 = 처음부터)
//   cut    산 값 아래 손절(0.08 = 8프로 내리면) · null = 안 씀
//   cutLin [a, b] → 손절 = a − b × σ (cutMin ~ cutMax 로 묶음) · σ 높은 회사는 손절을 좁게
//   date   정한 날(c.n) 9시에 팔기 · dateAdd = 정한 날 + 며칠 · dateCond = 그날 산 값 × (1+dateCond) 아래일 때만
//   dateOn 정한 날(+dateAdd)부터 따라가는 손절을 켬(앞에는 손절만)
//   maxDay 이 날 9시에 다 팔기(null = 40장날 끝까지)
//   peak   'intra' = 장 중 값 모두(c.peak) · 'close' = 장 끝 값만
//   when   따라가는 손절을 볼 때 'all' = 9시 · 한 시간마다 · 장 끝 · 'close' = 장 끝 · 'open' = 9시 · 'oc' = 9시와 장 끝
//   nextOpen  true = 장 끝에 걸리면 다음 날 9시에 팖
//   cutWhen 손절을 볼 때(없으면 'all')
//   volK   drop 대신 volK × σ · volMin ~ volMax 로 묶음
//   tiers  [[오름, 내림폭], ...] — 가장 높았던 값이 산 값 × (1+오름) 넘으면 그 내림폭(뒤 것이 이김)
//   floors [[오름, 바닥], ...] — 가장 높았던 값이 산 값 × (1+오름) 넘으면 바닥을 산 값 × (1+바닥)으로 올림
//   frac   따라가는 손절이 처음 걸리면 이 몫만 팔고 나머지는 drop2 로 계속
//   lateDrop · lateDay  lateDay 날부터는 내림 폭을 lateDrop 으로
//   dayDrop 오늘 가장 높았던 값에서 이만큼 내리면 판다(장 중 따라가기) · dayAfter 이 j 부터 봄
export function makeRule(p) {
  const P = {drop: null, act: 0, cut: null, cutLin: null, cutMin: 0, cutMax: 1, date: false, dateAdd: 0, dateCond: null, dateOn: false, maxDay: null,
    peak: 'intra', when: 'all', nextOpen: false, cutWhen: 'all', volK: null, volMin: 0, volMax: 1, tiers: null, floors: null,
    frac: null, drop2: null, lateDrop: null, lateDay: null, dayDrop: null, dayAfter: 0, cutEndR: null, cutEndDay: null, cutAfterN: null, ...p};
  const okWhen = (w, j) => w === 'all' || (w === 'close' && j === 7) || (w === 'open' && j === 0) || (w === 'oc' && (j === 0 || j === 7)) || (w === 'hour' && j > 0);
  return {
    meta: {id: 'r02-lab', name: 'lab', params: P},
    init(c) {
      const st = c.st;
      st.cpk = c.buy; st.part = false; st.due = null;
      st.drop = P.volK != null ? Math.min(P.volMax, Math.max(P.volMin, P.volK * c.sig)) : P.drop;
      st.cut = P.cutLin ? Math.min(P.cutMax, Math.max(P.cutMin, P.cutLin[0] - P.cutLin[1] * c.sig)) : P.cut;
      st.dayDrop = P.dayK != null ? Math.max(P.dayMin ?? 0, P.dayK * c.sig) : P.dayDrop;
      if (P.lad) { const L = P.lad, s0 = Math.max(L.min ?? 0.02, L.start - (L.b ?? 0) * c.sig), stp = L.step * (L.stepSig ? c.sig / 0.03 : 1); st.levels = Array.from({length: L.n}, (_, k) => [s0 + k * stp, 1 / L.n]); }
    },
    see(c, o) {
      const st = c.st;
      if (o.j === 0 && o.d > 1) st.cpk = Math.max(st.cpk, c.closes[c.closes.length - 1]);
      if (st.due && o.j === 0) return {why: st.due};
      if (P.maxDay != null && o.d >= P.maxDay && o.j === 0) return {why: 'm'};
      if (P.date && o.d >= c.n + P.dateAdd && o.j === 0 && !st.dateDone) {
        st.dateDone = true;
        if (P.dateCond == null || o.v < c.buy * (1 + P.dateCond)) return {why: 'd'};
      }
      let cut = st.cut;
      if (cut != null && P.cutEndR != null) cut = cut * (1 + (P.cutEndR - 1) * Math.min(1, (o.d - 1) / ((P.cutEndDay ?? 40) - 1)));
      if (cut != null && P.cutAfterN != null && o.d >= c.n + P.dateAdd) cut = P.cutAfterN;
      if (cut != null && okWhen(P.cutWhen, o.j) && o.v <= c.buy * (1 - cut)) return {why: 'c'};
      const LV = st.levels ?? P.cutLevels;
      if (LV) { st.lv ??= 0; let fr = 0; while (st.lv < LV.length && o.v <= c.buy * (1 - LV[st.lv][0])) { fr += LV[st.lv][1]; st.lv++; }
        if (fr > 0) return st.lv === LV.length ? {why: 'c'} : {why: 'c' + st.lv, frac: fr}; }
      const pk = P.peak === 'close' ? st.cpk : c.peak;
      if (P.floors) { let fl = null; for (const [g, f] of P.floors) if (pk >= c.buy * (1 + g)) fl = f; if (fl != null && o.v <= c.buy * (1 + fl)) return {why: 'f'}; }
      if (st.dayDrop != null && o.j >= P.dayAfter) { const hi = P.dayRef === 'prev' ? o.prev : P.dayRef === 'both' ? Math.max(o.dayHi, o.prev) : o.dayHi;
        if (o.v <= hi * (1 - st.dayDrop) && (P.dayNoPrev || o.v < o.prev * (1 - (P.dayPrev ?? 0)))) return {why: 'i'}; }
      if (!okWhen(P.when, o.j)) return null;
      if (P.dateOn && o.d < c.n + P.dateAdd) return null;
      if (P.mktOn != null) { let m = 0; for (let i = 1; i < c.mkt.length; i++) m += c.mkt[i]; if (m > P.mktOn) return null; }
      let drop = st.drop;
      if (P.tiers) { for (const [g, dd] of P.tiers) if (pk >= c.buy * (1 + g)) drop = dd; }
      if (P.lateDay != null && o.d >= P.lateDay) drop = P.lateDrop;
      if (st.part && P.drop2 != null) drop = P.drop2;
      const on = pk >= c.buy * (1 + P.act) - 1e-12;
      if (drop != null && on && o.v <= pk * (1 - drop)) {
        if (P.frac != null && !st.part) { st.part = true; return {why: 't1', frac: P.frac}; }
        if (P.nextOpen && o.j === 7) { st.due = 't'; return null; }
        return {why: 't'};
      }
      return null;
    },
  };
}

const f2 = x => (x * 100).toFixed(2);
export function evalOne(p, n = 50000, split = 'train', seed = 20261208) {
  const m = run({rule: makeRule(p), n, seed, split});
  const x = m[split === 'all' ? 'all' : split];
  return {label: p.label ?? JSON.stringify(p), mean: x.mean, cvar5: x.cvar5, win: x.win, days: x.days, med: x.med, p5: x.p5, perDay: x.perDay, why: x.why};
}
export function line(r) {
  const ok = r.cvar5 >= -0.105 ? 'OK' : '--';
  return `${r.label.padEnd(44)} mean ${f2(r.mean).padStart(6)} cvar5 ${f2(r.cvar5).padStart(7)} ${ok} win ${f2(r.win)} days ${String(r.days).padStart(6)} med ${f2(r.med)} p5 ${f2(r.p5)} ${JSON.stringify(r.why)}`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  load();
  const list = JSON.parse(process.argv[2]);
  const n = +(process.argv[3] ?? 50000), split = process.argv[4] ?? 'train';
  for (const p of list) console.log(line(evalOne(p, n, split)));
}
