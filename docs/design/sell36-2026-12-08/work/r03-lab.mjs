// r03 실험실 — 「정한 날 없이 손절 + 따라가는 손절」 꼴을 값만 바꿔 차례로 잰다(한 node 안에서 하나씩 · train 만)
// 쓰는 법: node work/r03-lab.mjs '<JSON 배열: [{tag, ...값}]>' [n=50000]
//   값: s 손절 폭(산 값에서) · sW 손절 보는 때(h 한 시간마다 · x 9시 빼고 · c 장 끝만 · n 장 끝에 보고 다음 날 9시)
//       s2 장 중 깊은 손절 폭(sW 가 c · n 일 때 큰 내림 막기) · sv 손절 폭 = sv × σ(svmin ~ svmax)
//       a 따라가기 켜는 오름(산 값에서) · w 따라가는 폭(가장 높은 값에서) · wv 폭 = wv × σ · pk 가장 높은 값(i 장 중 포함 · c 장 끝만)
//       tW 따라가기 보는 때(h · x · c · n) · be · bel 오른 뒤 손절선 올리기(be 만큼 오르면 선 = 산 값 × (1 + bel))
//       wk 오를수록 폭 줄이기(오른 몫 1 마다 wk 만큼 · wmin 까지) · tf 따라가기에 닿으면 파는 몫 · w2 남은 몫의 다음 폭
import {load, run} from '../engine.mjs';
const WHEN = {h: 0, x: 1, c: 2, n: 3};
const ok = (m, j) => m === 0 || (m === 1 && j >= 1) || ((m === 2 || m === 3) && j === 7);
export function mk(p0 = {}) {
  const p = {s: 0.09, sW: 'h', s2: 0, sv: 0, sk: 0, svmin: 0.03, svmax: 0.2, a: 1e9, w: 0.15, wv: 0, wmin: 0.02, pk: 'i', tW: 'h', be: 0, bel: 0, wk: 0, tf: 1, w2: 0, ...p0};
  // lu = [첫 칸 폭, 마지막 칸 폭, 칸 수, (몫 기울기 g: 0 = 고르게 · + 면 깊은 칸에 더)] → 고른 사다리
  if (p.lu) { const [a, b, k, g = 0] = p.lu, wts = Array.from({length: k}, (_, i) => Math.pow(i + 1, g)), sw0 = wts.reduce((s, x) => s + x, 0);
    p.lad = Array.from({length: k}, (_, i) => [a + (b - a) * i / Math.max(1, k - 1), i === k - 1 ? 1 : wts[i] / sw0]); }
  const sw = WHEN[p.sW], tw = WHEN[p.tW];
  return {
    meta: {id: 'r03', name: 'lab', idea: '', params: p},
    init(c) {
      const st = c.st;
      st.L = c.buy * (1 - (p.sv ? Math.min(p.svmax, Math.max(p.svmin, p.sv * c.sig)) : p.sk ? Math.min(p.svmax, Math.max(p.svmin, p.s - p.sk * c.sig)) : p.s));
      st.L2 = p.s2 ? c.buy * (1 - p.s2) : 0;
      st.wE = p.wv ? Math.max(p.wmin, p.wv * c.sig) : p.w;
      st.pkc = c.buy; st.due = null; st.part = false; st.pk2 = 0;
      st.ib = (p.ib ?? 0) + (p.ibk ?? 0) * c.sig; // 장 중(9시 ~ 3시)에는 선보다 이만큼 더 내려야 판다 · 장 끝은 선 그대로
      // 나눠 파는 손절(사다리): lad = [[폭, 처음 몫 가운데 파는 몫], ...] · 마지막 칸은 남은 것 모두
      // lg: 사다리 폭을 (ls0 ÷ σ)^lg 배(0.5 ~ 2 배) — 차분한 회사는 넓게 · 출렁이는 회사는 좁게(lg > 0)
      if (p.lad) { const fz = p.lg ? Math.min(2, Math.max(0.5, Math.pow((p.ls0 ?? 0.029) / c.sig, p.lg))) : 1;
        st.lad = p.lad.map(([s, f]) => [c.buy * (1 - s * fz), f, 0, s * fz]); st.L = st.lad[st.lad.length - 1][0]; st.tvd = 0; }
    },
    see(c, o) {
      const st = c.st, j = o.j, v = o.v, buy = c.buy;
      // tv0 · tv1: 사다리 폭에 곱하는 수 — 1날 tv0 에서 40날 tv1 로 고르게 바뀜(날마다 9시에 선을 다시 그음)
      if (st.lad && (p.tv0 ?? 1) !== (p.tv1 ?? 1) && st.tvd !== o.d) { st.tvd = o.d; const mt = (p.tv0 ?? 1) + ((p.tv1 ?? 1) - (p.tv0 ?? 1)) * (o.d - 1) / 39;
        for (const r of st.lad) r[0] = buy * (1 - r[3] * mt); st.L = st.lad[st.lad.length - 1][0]; }
      if (j === 0) {
        st.open = v;
        const cl = c.closes[c.closes.length - 1]; if (cl > st.pkc) st.pkc = cl;
        if (st.due) { const y = st.due; st.due = null; return {why: y}; }
      }
      let pk = p.pk === 'c' ? st.pkc : c.peak;
      let L = st.L;
      if (p.be && pk >= buy * (1 + p.be)) { const b = buy * (1 + p.bel); if (b > L) L = b; }
      // fd · fm: 장 중(10시 ~ 3시)에 9시부터 fd 넘게 내린 날, 값이 가장 깊은 선 위 fm 안이면 미리 모두 판다
      if (p.fd && j >= 1 && j <= 6 && v <= st.open * (1 - p.fd) && v <= st.L * (1 + p.fm)) return {why: 'f'};
      if (st.lad) {
        // lcut: 폭이 lcut 보다 얕은 칸은 장 끝(j 7)에만 본다 · 깊은 칸은 한 시간마다 · 칸마다 따로 보고 가장 깊은 칸에 닿으면 남은 것 모두
        // th: 따라가는 사다리 — 칸 선 전체를 (가장 높은 값 ÷ 산 값)^th 배로 올림(th 1 = 가장 높은 값을 그대로 따라감 · 0 = 산 값에 고정)
        if (ok(sw, j)) { const mm = (j === 7 ? 1 : 1 - st.ib) * (p.th ? Math.pow(pk / buy, p.th) : 1), K = st.lad.length; let f = 0, all = false;
          for (let i = 0; i < K; i++) { const r = st.lad[i]; if (r[2]) continue;
            if (v <= r[0] * mm && (j === 7 || !p.lcut || r[0] <= buy * (1 - p.lcut))) { r[2] = 1; if (i === K - 1) all = true; else f += r[1]; } }
          if (all) return {why: 'c'};
          if (f > 0) return {why: 'c1', frac: f}; }
        if (p.be && v <= L && L > st.L) return {why: 'b'};
      } else if (ok(sw, j) && v <= L * (j === 7 ? 1 : 1 - st.ib)) { if (sw === 3) st.due = 'c'; else return {why: 'c'}; }
      if (st.L2 && v <= st.L2) return {why: 'c2'};
      if (st.part) { // 반을 판 뒤 남은 몫 — 판 뒤 가장 높은 값에서 w2 만큼
        if (v > st.pk2) st.pk2 = v;
        if (ok(tw, j) && v <= st.pk2 * (1 - p.w2)) { if (tw === 3) st.due = st.due || 't2'; else return {why: 't2'}; }
        return null;
      }
      if (pk >= buy * (1 + p.a)) {
        let w = st.wE; if (p.wk) { w -= p.wk * (pk / buy - 1 - p.a); if (w < p.wmin) w = p.wmin; }
        if (ok(tw, j) && v <= pk * (1 - w)) {
          if (p.tf < 1 && p.w2) { st.part = true; st.pk2 = v; return {why: 't', frac: p.tf}; }
          if (tw === 3) st.due = st.due || 't'; else return {why: 't'};
        }
      }
      return null;
    },
  };
}
const isMain = import.meta.url === `file://${process.argv[1]}`;
if (isMain) {
  const vs = JSON.parse(process.argv[2]), n = +(process.argv[3] ?? 50000), seed = +(process.argv[4] ?? 20261208); // 다른 씨앗은 train 꼬리 굳기 다시 재기에만 씀
  load();
  const f = x => (x * 100).toFixed(2).padStart(6);
  for (const v of vs) {
    const {tag, ...p} = v; const t0 = Date.now();
    const m = run({rule: mk(p), n, seed, split: 'train'}).train;
    const why = Object.entries(m.why).map(([k, x]) => `${k}${(x / m.n * 100).toFixed(1)}`).join(' ');
    console.log(`${(tag ?? JSON.stringify(p)).padEnd(34)} mean${f(m.mean)} cvar5${f(m.cvar5)} win${f(m.win)} days${m.days.toFixed(2).padStart(6)} med${f(m.med)} p5${f(m.p5)} perDay${f(m.perDay)} | ${why} | ${Date.now() - t0}ms`);
  }
}
