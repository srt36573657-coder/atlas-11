// r07 본전 지키기 — 실험실(한 node 안에서 여러 꼴을 차례로 잼) · 엔진은 읽기만 함
// 쓰는 법: node work/r07-lab.mjs '<[[이름, 값], ...] JSON>' [n=50000] [split=train]
import {load, run} from '../engine.mjs';

// 때 고르기: all = 한 시간마다(9시 · 10:01 ~ 15:01 · 장 끝) · close = 장 끝만 · noOpen = 9시 빼고
const at = (k, j) => k === 'all' || (k === 'close' && j === 7) || (k === 'noOpen' && j > 0) || (k === 'open' && j === 0) || (k === 'openClose' && (j === 0 || j === 7));

// 파는 법 공장 — p 값으로 꼴을 만든다
export function make(p) {
  const q = {
    L0: 0.12,          // 처음 손절선(산 값에서 몇 프로 아래) — 켠 뒤에도 늘 살아 있는 바닥
    La: null, Lb: 0,   // 흔들림 맞춤 손절: L = La − Lb × sig (있으면 L0 대신)
    Lk: null,          // L = Lk × sig (있으면)
    minL: 0, maxL: 1,  // 손절 폭 울타리
    chk: 'all',        // 바닥 손절 보는 때
    X: 0.05,           // 본전 켜는 오름(산 값에서 몇 프로 위)
    Xk: null,          // X = Xk × sig (있으면)
    trig: 'any',       // 켜는 값: any = 아무 때 값 · close = 장 끝 값
    beFrom: 0,         // 며칠째부터 켤 수 있나
    beTo: 99,          // 며칠째까지만 켤 수 있나
    dateSig: null,     // [아래, 위] — 정한 날 규칙을 이 흔들림 회사에만
    beSig: null,       // [아래, 위] — 산 날 흔들림(sig)이 이 사이인 회사만 본전 지키기를 켬
    B: 0.0025,         // 본전 선(산 값 × (1 + B)) — 0.0025 = 사고파는 값 포함 본전
    beChk: 'all',      // 본전 선 보는 때
    beFrac: 1,         // 본전 선에서 팔 몫
    T: null, Tk: null, X2: null, tChk: null, // 켠 뒤 트레일링(가장 높은 값에서 T 아래) · X2 오른 뒤부터
    ladder: null,      // 계단 [[오름, 잠글 선], ...]
    date: 'none', dOff: 0, dateThr: 0, // 정한 날: always · none · ifNotArmed · ifBelow
    M: 41,             // 며칠째 9시에 끝(41 = 안 씀 · 엔진이 40장날 장 끝에 팖)
    LT: null, LTday: 99, // 늦은 날 바닥 조이기
    ...p};
  return {
    meta: {id: 'lab', params: q},
    init(c) {
      const st = c.st; st.arm = false; st.armD = 0;
      let L = q.La != null ? q.La - q.Lb * c.sig : q.Lk != null ? q.Lk * c.sig : q.L0;
      st.L = Math.min(q.maxL, Math.max(q.minL, L));
      st.X = q.Xk != null ? q.Xk * c.sig : q.X;
      st.T = q.Tk != null ? q.Tk * c.sig : q.T;
    },
    see(c, o) {
      const st = c.st, buy = c.buy, v = o.v, pk = Math.max(c.peak, v);
      // 1) 본전 켜기
      if (!st.arm && o.d >= q.beFrom && o.d <= q.beTo && (q.beSig == null || (c.sig >= q.beSig[0] && c.sig < q.beSig[1]))) {
        const hit = q.trig === 'close' ? (o.j === 7 && v >= buy * (1 + st.X)) : (pk >= buy * (1 + st.X));
        if (hit) { st.arm = true; st.armD = o.d; }
      }
      // 2) 정한 날 · 끝 날
      if (o.j === 0) {
        const dd = c.n + q.dOff;
        if (o.d >= dd && (q.dateSig == null || (c.sig >= q.dateSig[0] && c.sig < q.dateSig[1]))) {
          if (q.date === 'always') return {why: 'd'};
          if (q.date === 'ifNotArmed' && !st.arm) return {why: 'd'};
          if (q.date === 'ifBelow' && v < buy * (1 + q.dateThr)) return {why: 'd'};
        }
        if (o.d >= q.M) return {why: 'm'};
      }
      // 3) 바닥 손절(늘 살아 있음)
      let L = st.L; if (q.LT != null && o.d >= q.LTday) L = Math.min(L, q.LT);
      if (at(q.chk, o.j) && v <= buy * (1 - L)) return {why: 'c'};
      // 4) 켠 뒤: 본전 선 · 계단 · 트레일링
      if (st.arm && at(q.beChk, o.j) && v <= buy * (1 + q.B)) return {why: 'b', frac: q.beFrac};
      if (q.ladder && at(q.beChk, o.j)) {
        for (let i = q.ladder.length - 1; i >= 0; i--) { const [g, lk] = q.ladder[i];
          if (c.peak >= buy * (1 + g)) { if (v <= buy * (1 + lk)) return {why: 'l'}; break; } }
      }
      if (st.arm && st.T != null && at(q.tChk ?? q.beChk, o.j) && (q.X2 == null || c.peak >= buy * (1 + q.X2)) && v <= c.peak * (1 - st.T)) return {why: 't'};
      return null;
    }
  };
}

const pc = x => (x * 100).toFixed(2);
export function show(tag, m) {
  const s = m.split === 'all' ? m.all : (m[m.split] ?? m.all);
  const line = [tag.padEnd(36), 'mean', (s.mean*100).toFixed(3).padStart(6), 'cvar5', (s.cvar5*100).toFixed(3).padStart(7), 'win', pc(s.win), 'days', String(s.days).padStart(6), 'perDay', pc(s.perDay), 'med', pc(s.med), 'p5', pc(s.p5), JSON.stringify(s.why)].join(' ');
  console.log(line); return s;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [cf, n = '50000', split = 'train'] = process.argv.slice(2);
  const list = JSON.parse(cf);
  load();
  for (const [tag, p] of list) { const m = run({rule: make(p), n: +n, seed: 20261208, split}); show(tag, m); }
}
