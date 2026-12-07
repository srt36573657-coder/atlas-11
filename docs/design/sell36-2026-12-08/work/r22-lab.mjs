// r22 실험 틀 — 「시장보다 약하면 팔기」 · 한 단 = train 5만 번 한 번(seed 20261208)
// 쓰는 법: node work/r22-lab.mjs <단> '<params json>' "<바꾼 것>" [n=50000] [split=train]
// 엔진은 고치지 않고 run() 만 부른다 · 파는 법은 c · o 만 본다(앞날 값 · data.json 안 봄)
// 같은 실행 안에서 길마다 늘고 준 몫을 따로 셈 → 판 까닭별 평균 · 가장 나쁜 5프로의 까닭 섞임
import {run} from '../engine.mjs';
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const COST = 0.0025;

// ── 파는 법 만들기(값 P) ──────────────────────────────────────────────
// x      : 시장보다 처진 몫 문턱(0.05 = 5프로) · rel < −thr 이면 판다
// relAt  : 'close' 장 끝(o.v · 시장은 어제까지) | 'open' 9시(어제 장 끝 · 어제까지 시장 = 다 아는 셈) | 'hourly' 때마다(o.v · 시장 어제까지)
// beta   : 시장 몫에 곱함(기본 1)
// N      : 'n' 꾀가 정한 날 | 숫자 = 그날 | 0 = 없음(40장날 장 끝) · timeAt 'open' | 'close'
// stop   : 산 값에서 이만큼 내리면 팖(0.10) · stopAt 'hourly' | 'close'
// relMin : 이 날부터 시장 견줌을 씀(기본 1)
export function make(P) {
  const x = P.x ?? 0.05, beta = P.beta ?? 1, relAt = P.relAt ?? 'close', N = P.N ?? 'n', timeAt = P.timeAt ?? 'open';
  const stop = P.stop ?? 0, stopAt = P.stopAt ?? 'hourly', relMin = P.relMin ?? 1;
  const sigK = P.sigK ?? 0, sig0 = P.sig0 ?? 0.03, tPow = P.tPow ?? 0, t0 = P.t0 ?? 10;
  const trail = P.trail ?? 0, confirm = P.confirm ?? 1, frac1 = P.frac1 ?? 1, x2 = P.x2 ?? 0;
  const andA = P.andA ?? 0; // AND: 시장 견줌으로 팔 때 산 값에서도 이만큼 내려 있어야 함(시장 탓 내림은 봐줌)
  // 정한 날 시장 견줌: nRel = 문턱 · nRelMode 'once' 그날 9시 한 번 | 'after' 그날부터 날마다 9시 · nBeta 시장 몫 배 · nDay 'n' | 숫자
  const nRel = P.nRel ?? null, nRelMode = P.nRelMode ?? 'once', nBeta = P.nBeta ?? beta, nDay = P.nDay ?? 'n';
  // 흔들림 맞춤: 굳은 선 = stop − stopK·(σ − 0.03) · 무른 선 = andA + andK·(σ − 0.03) (3 ~ 20% 안)
  const stopK = P.stopK ?? 0, andK = P.andK ?? 0, clip = v => Math.min(0.2, Math.max(0.03, v));
  const thr = (c, d) => x * (sigK ? (c.sig / sig0) ** sigK : 1) * (tPow ? (Math.max(d, 1) / t0) ** tPow : 1);
  return {
    meta: {id: 'r22', name: '시장보다 약하면 팔기', idea: '산 뒤 시장보다 많이 처지면 판다', params: P},
    init(c) { c.st.ms = 0; c.st.mx = 0; c.st.k = 0; c.st.part = 0;
      c.st.sl = stop ? (stopK ? clip(stop - stopK * (c.sig - 0.03)) : stop) : 0; c.st.aa = andA ? (andK ? clip(andA + andK * (c.sig - 0.03)) : andA) : 0; },
    see(c, o) {
      const s = c.st, d = o.d, j = o.j;
      if (j === 0) { s.ms += c.mkt[d - 1]; // 어제까지 시장 오름 합(c.mkt[0] = 0)
        if (trail && d >= 2) { const ry = Math.log(c.closes[d - 1] / c.buy) - beta * s.ms; if (ry > s.mx) s.mx = ry; } }
      // 0) 정한 날 아침 시장 견줌(어제 장 끝 · 어제까지 시장 = 다 아는 셈)
      if (nRel != null && j === 0) { const nd = nDay === 'n' ? c.n : nDay;
        if (nRelMode === 'once' ? d === nd : d >= nd) { const ry = Math.log(c.closes[d - 1] / c.buy) - nBeta * s.ms; if (ry < -nRel) return {why: 'nrel'}; } }
      // 1) 정한 날
      if (N) { const nd = N === 'n' ? c.n : N; if (d >= nd && (timeAt === 'open' ? j === 0 : j === 7)) return {why: 'n'}; }
      // 2) 손절선
      if (stop && (stopAt === 'hourly' || j === 7)) {
        if (P.stop2) { // 굳은 선 사다리: 앞 칸 stop 에서 stopFrac · 뒤 칸 stop2 에서 나머지(한 번에 둘 다 뚫으면 다)
          if (o.v <= c.buy * (1 - P.stop2)) return {why: 'stop'};
          if (!s.sp1 && o.v <= c.buy * (1 - s.sl)) { s.sp1 = 1; return {why: 'stop1', frac: P.stopFrac ?? 0.5}; }
        } else { const sl = P.stopF && s.ms < -(andA - x) ? P.stopF : s.sl; // 시장이 빠진 동안 넓힌 굳은 선
          if (o.v <= c.buy * (1 - sl)) return {why: 'stop'}; }
      }
      // 1-1) 시장 견줌 끝올림 보내기: 산 뒤 「회사 − 시장」이 rtG 넘게 앞섰다가 가장 앞섰던 때보다 rtX 넘게 처지면 9시에 팖
      if (P.rtX && j === 0 && d >= 2) { const ry = Math.log(c.closes[d - 1] / c.buy) - s.ms; s.rmx = Math.max(s.rmx ?? 0, ry);
        if (s.rmx >= (P.rtG ?? 0) && ry < s.rmx - P.rtX) return {why: 'rtrail'}; }
      // 2-0) 둘째 무른 선(봐주기 없음): 어제 장 끝이 산 값에서 soft2 넘게 내렸으면 9시에 팖
      if (P.soft2 && j === 0 && d >= 2 && c.closes[d - 1] <= c.buy * (1 - P.soft2)) return {why: 'soft2'};
      // 2-1) 9시에 팔기로 정한 것을 그날 execJ 때에 팖
      if (s.due && j >= s.due) return {why: 'rel'};
      // 3) 시장보다 약하면
      if (d >= relMin && !s.due) {
        let rel = null;
        if (relAt === 'open') { if (j === 0) { let mm = s.ms;
            if (P.mWin) { mm = 0; for (let k = Math.max(1, d - P.mWin); k <= d - 1; k++) mm += c.mkt[k]; } // 최근 mWin 날 시장 오름 합
            if (P.mDD) { s.mp = Math.max(s.mp ?? 0, s.ms); mm = s.ms - s.mp; } // 산 뒤 시장이 가장 높았던 때에서 빠진 몫(≤ 0)
            const bb = P.betaSig ? Math.min(2, Math.max(0.5, (c.sig / 0.03) ** P.betaSig)) : beta; // 회사마다 시장 무게
            rel = Math.log(c.closes[d - 1] / c.buy) - bb * mm; } }
        else if (relAt === 'close') { if (j === 7) rel = Math.log(o.v / c.buy) - beta * s.ms; }
        else rel = Math.log(o.v / c.buy) - beta * s.ms;
        if (rel != null) {
          const base = trail ? Math.max(0, s.mx) : 0, t = thr(c, d);
          const absV = relAt === 'open' ? (P.absOpen === 'min' ? Math.min(c.closes[d - 1], o.v) : P.absOpen === 'v' ? o.v : c.closes[d - 1]) : o.v; // 9시 판단은 어제 장 끝 값(기본)
          const aaD = P.andT ? clip(s.aa * (Math.max(d - 1, 1) / (P.andT0 ?? 5)) ** P.andT) : s.aa; // 날에 따라 바뀌는 무른 선
          if (P.fExp && andA) { // 봐주기 기한: 무른 선 아래인데 시장 탓으로 봐준 날이 fExp 날을 넘으면 팖
            if (absV <= c.buy * (1 - aaD) && !(rel - base < -t)) { s.fd = (s.fd ?? 0) + 1; if (s.fd > P.fExp) return {why: 'fexp'}; } else s.fd = 0; }
          if ((P.andRev ? rel - base >= -t : rel - base < -t) && (!andA || absV <= c.buy * (1 - aaD))) { s.k++;
            if (s.k >= confirm) {
              if (frac1 < 1 && !s.part) { s.part = 1; return {why: 'rel1', frac: frac1}; }
              if (!(frac1 < 1) || !x2 || rel - base < -x2 * t / x) { if (P.execJ && relAt === 'open') { s.due = P.execJ; return null; } return {why: 'rel'}; }
            }
          } else if (relAt !== 'hourly' || j === 7) s.k = 0;
        }
      }
      return null;
    },
  };
}

// ── 한 단 돌리기 ──────────────────────────────────────────────────────
const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const [step, json, desc = '', nArg = '50000', split = 'train'] = process.argv.slice(2);
  const P = JSON.parse(json), rule = make(P);
  // 길마다 셈(같은 실행 안 · 엔진은 그대로)
  const recs = []; let cur = null;
  const w = {meta: rule.meta,
    init(c) { cur = {buy: c.buy, got: 0, held: 1, last: 'H', lastV: 0}; recs.push(cur); rule.init(c); },
    see(c, o) { cur.lastV = o.v; const s = rule.see(c, o);
      if (s) { const f = Math.min(c.held, s.frac > 0 ? s.frac : 1); cur.got += f * o.v; cur.held -= f; cur.last = s.why ?? cur.last; }
      return s; }};
  const t0 = Date.now(), m = run({rule: w, n: +nArg, seed: 20261208, split}), x = m[split];
  const rs = recs.map(r => ({r: (r.got + (r.held > 1e-9 ? r.held * r.lastV : 0)) / r.buy - 1 - COST, why: r.held > 1e-9 ? 'H' : r.last}));
  const by = {}; for (const q of rs) { (by[q.why] ??= [0, 0]); by[q.why][0]++; by[q.why][1] += q.r; }
  const so = rs.slice().sort((a, b) => a.r - b.r), k5 = Math.floor(so.length * 0.05), worst = {};
  for (let i = 0; i < k5; i++) worst[so[i].why] = (worst[so[i].why] ?? 0) + 1;
  const myMean = rs.reduce((a, q) => a + q.r, 0) / rs.length;
  const p = v => (v * 100).toFixed(2);
  const row = {step: +step, desc, P, n: x.n, mean: x.mean, cvar5: x.cvar5, win: x.win, days: x.days, med: x.med, p5: x.p5, perDay: x.perDay,
    why: x.why, byWhy: Object.fromEntries(Object.entries(by).map(([k, [c, s]]) => [k, [c, +(s / c * 100).toFixed(2)]])), worst5: worst, check: +(myMean - x.mean).toFixed(8), ms: Date.now() - t0};
  if (split === 'train' && +nArg === 50000) fs.appendFileSync(path.join(HERE, 'r22-log.jsonl'), JSON.stringify(row) + '\n');
  console.log(`단 ${step} · ${desc}\n  mean ${p(x.mean)} · cvar5 ${p(x.cvar5)} · win ${p(x.win)} · days ${x.days} · med ${p(x.med)} · p5 ${p(x.p5)} · perDay ${p(x.perDay)}`);
  console.log('  판 까닭(수 · 고른 몫%):', JSON.stringify(row.byWhy), '\n  가장 나쁜 5프로 까닭:', JSON.stringify(worst), '· 셈 맞춤', row.check, '·', row.ms, 'ms');
}
