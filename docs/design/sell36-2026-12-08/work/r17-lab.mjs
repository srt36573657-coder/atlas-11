// r17 실험대 — 「아침에 크게 떨어져 열리면 팔기」 갈래를 여러 꼴로 바꿔 train 5만 번씩 잰다(엔진은 읽기만)
// 쓰는 법: node work/r17-lab.mjs '<JSON 배열: 설정 여럿>' [n=50000] [split=train]
import {load, run} from '../engine.mjs';

export const DEF = {
  // 아침 갭
  g: 0.03,        // 9시 값이 견줄 값보다 g 넘게 낮으면 — g·gk 둘 다 0 이면 갭 법 끔
  gk: 0,          // 0 이 아니면 갭 문턱을 흔들림 σ 의 몇 배로(g 대신): 9시 값 ≤ 견줄 값 × e^(−gk·σ)
  gRef: 'prev',   // 견줄 값: prev(어제 장 끝) · buy(산 값)
  gIf: 'any',     // any · loss(9시 값 < 산 값) · win(9시 값 ≥ 산 값)
  gFrom: 1, gTo: 40,
  wait: 0,        // 0 = 9시 바로 · 1..7 = 그 때(j)까지 기다렸다
  waitIf: 'always', // always · still(그때도 문턱 아래) · below9(9시 값 아래)
  gFrac: 1,       // 갭에서 파는 몫(1 = 모두)
  // 갭 「경고」: 9시에 −gwk·σ 넘게 떨어져 열린 날은 그날 한 시간마다 9시 값 × e^(−gwd·σ) 아래로 더 내리면 팖
  gwk: 0, gwd: 0, gwJmax: 7, // gwJmax = 그날 몇 시(j)까지 보나(7 = 장 끝까지)
  // 손절선
  stop: 0,        // 산 값보다 stop 넘게 내리면(0 = 끔)
  stopK: 0,       // 0 이 아니면 1 − e^(−stopK·σ)
  stopB: 0,       // 0 이 아니면 stop − stopB·σ (σ 클수록 좁게)
  stopMin: 0, stopMax: 1,
  stopAt: 'all',  // all(한 시간마다) · close(장 끝만) · open(9시만) · openClose · hours(10:01 ~ 장 끝)
  stopFrac: 1,    // 손절선에서 파는 몫(1 미만이면 한 번만 그만큼)
  stopNz: 0,      // 0 이 아니면 그 때 값의 지은 흔들림(9시 0.364σ · 장 중 다리 σ√(τ(1−τ)) · 장 끝 0)만큼 손절선을 e^(−stopNz·흔들림) 낮춤
  stop2: 0,       // 큰 내림 막는 둘째 선(한 시간마다 · 산 값보다 stop2 넘게 내리면 모두)
  stop2Add: 0,    // 0 이 아니면 둘째 선 = 첫 손절선보다 stop2Add 더 아래(σ 따라 같이 움직임)
  lock: 0, lockTo: 0, // 산 값보다 lock 넘게 오른 적 있으면 손절선을 산 값 × (1 + lockTo) 로 올림
  // 오른 뒤 내림(견줌용)
  trail: 0, trailArm: 0, trailAt: 'all',
  // 정한 날
  day: 'n',       // n · none(40장날까지) · add(n + dayAdd) · mul(n × dayMul) · fixed(dayFix)
  dayAdd: 0, dayMul: 1, dayFix: 40,
  dayIf: 'always', // always · loss(그때 값 < 산 값 × (1 + dayK))
  dayK: 0,
  dayJ: 0,        // 정한 날 몇 시에(0 = 9시 · 7 = 장 끝)
};

const TAU = [0, 61 / 390, 121 / 390, 181 / 390, 241 / 390, 301 / 390, 361 / 390, 1];
const NZ = TAU.map((t, j) => (j === 0 ? 0.364 : j === 7 ? 0 : Math.sqrt(t * (1 - t))));
export function make(p) {
  const P = Object.assign({}, DEF, p);
  const gapF = c => (P.gk ? Math.exp(-P.gk * c.sig) : 1 - P.g);
  const stopLv = c => {
    let s = P.stopK ? 1 - Math.exp(-P.stopK * c.sig) : P.stopB ? P.stop - P.stopB * c.sig : P.stop;
    return Math.min(P.stopMax, Math.max(P.stopMin, s));
  };
  const dueDay = c => P.day === 'none' ? Infinity : P.day === 'add' ? c.n + P.dayAdd : P.day === 'mul' ? Math.round(c.n * P.dayMul) : P.day === 'fixed' ? P.dayFix : c.n;
  const atOk = (w, j) => w === 'all' || (w === 'close' && j === 7) || (w === 'open' && j === 0) || (w === 'openClose' && (j === 0 || j === 7)) || (w === 'hours' && j > 0) || (w === 'noClose' && j < 7);
  return {
    meta: {id: 'lab', params: P},
    init(c) { c.st.gapAt = 0; c.st.gap9 = 0; c.st.gapThr = 0; c.st.warnAt = 0; c.st.warnLv = 0; c.st.stopDone = false; },
    see(c, o) {
      // 1) 정한 날
      if (o.d >= dueDay(c) && o.j === P.dayJ) {
        if (P.dayIf === 'always' || (P.dayIf === 'loss' && o.v < c.buy * (1 + P.dayK))) return {why: 'd'};
      }
      // 2) 둘째 선(큰 내림)
      if (P.stop2 && o.v <= c.buy * (1 - P.stop2)) return {why: 'c2'};
      if (P.stop2Add && o.v <= c.buy * (1 - stopLv(c) - P.stop2Add)) return {why: 'c2'};
      // 3) 손절선
      if ((P.stop || P.stopK) && !c.st.stopDone) {
        let lv = c.buy * (1 - stopLv(c));
        if (P.lock && c.peak >= c.buy * (1 + P.lock)) lv = Math.max(lv, c.buy * (1 + P.lockTo));
        if (P.stopNz) lv *= Math.exp(-P.stopNz * c.sig * NZ[o.j]);
        if (atOk(P.stopAt, o.j) && o.v <= lv) {
          if (P.stopFrac < 1) { c.st.stopDone = true; return {why: 'c', frac: P.stopFrac}; }
          return {why: 'c'};
        }
      }
      // 4) 오른 뒤 내림
      if (P.trail && c.peak > c.buy * (1 + P.trailArm) && atOk(P.trailAt, o.j) && o.v <= c.peak * (1 - P.trail)) return {why: 't'};
      // 5) 아침 갭
      if ((P.g || P.gk) && o.j === 0 && o.d >= P.gFrom && o.d <= P.gTo) {
        const ref = P.gRef === 'buy' ? c.buy : o.prev, thr = ref * gapF(c);
        const okIf = P.gIf === 'any' || (P.gIf === 'loss' && o.v < c.buy) || (P.gIf === 'win' && o.v >= c.buy);
        if (okIf && o.v <= thr) {
          if (!P.wait) return P.gFrac < 1 ? {why: 'g', frac: P.gFrac} : {why: 'g'};
          c.st.gapAt = o.d; c.st.gap9 = o.v; c.st.gapThr = thr;
        }
      }
      if (P.wait && c.st.gapAt === o.d && o.j === P.wait) {
        c.st.gapAt = 0; const w = P.waitIf;
        if (w === 'always' || (w === 'still' && o.v <= c.st.gapThr) || (w === 'below9' && o.v <= c.st.gap9)) return {why: 'gw'};
      }
      // 6) 갭 경고 날: 9시 값 아래로 더 내리면
      if (P.gwk) {
        if (o.j === 0 && o.v <= o.prev * Math.exp(-P.gwk * c.sig)) { c.st.warnAt = o.d; c.st.warnLv = o.v * Math.exp(-P.gwd * c.sig); }
        else if (o.j > 0 && o.j <= P.gwJmax && c.st.warnAt === o.d && o.v <= c.st.warnLv) return {why: 'gx'};
      }
      return null;
    },
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const cfgs = JSON.parse(process.argv[2] ?? '[{}]'), n = +(process.argv[3] ?? 50000), split = process.argv[4] ?? 'train';
  load();
  const p = x => (x * 100).toFixed(3);
  for (const cfg of cfgs) {
    const m = run({rule: make(cfg), n, seed: 20261208, split});
    const x = m[split];
    console.log([JSON.stringify(cfg), 'mean', p(x.mean), 'cvar5', p(x.cvar5), 'win', p(x.win), 'days', x.days.toFixed(2), 'med', p(x.med), 'p5', p(x.p5), 'perDay', p(x.perDay), JSON.stringify(x.why)].join(' '));
  }
}
