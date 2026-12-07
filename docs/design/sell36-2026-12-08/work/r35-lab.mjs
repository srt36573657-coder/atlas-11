// r35 실험 틀 — 「여러 신호 모아 정하기(투표)」 · 설정(JSON)으로 투표 법을 지어 train 5만 번(seed 20261208)을 한 번 돌린다
//   쓰는 법: node work/r35-lab.mjs <단> '<바꾼 것>' '<설정 JSON>' [seed=20261208] [n=50000] [split=train]
//   기록: work/r35-log.jsonl 에 한 줄씩 덧붙임 · 화면에 train mean · cvar5 · win · days … 와 표 조합(why) 을 찍음
//   투표 법이 보는 것은 c · o 뿐(앞날 값 없음) — 이 틀이 엔진 속 값을 법에 넘기지 않는다
import {load, run} from '../engine.mjs';
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));

export function makeRule(cfg) {
  const S = cfg.sig || {}, K = cfg.K ?? 2, EV = cfg.eval || 'all', ST = cfg.stop || null;
  const LET = {loss: 'L', trail: 'T', ma: 'M', rs: 'R', down: 'D', low: 'W', date: 'N', gap: 'G', mom: 'O', day: 'Y', hi: 'H', vol: 'V', mk: 'K', zl: 'Z', lock: 'P', pre: 'B', age: 'A'};
  const names = Object.keys(S);
  return {
    meta: {id: 'r35', name: cfg.name || 'lab', params: cfg},
    init(c) { const st = c.st; st.h = c.past.slice(); st.day = 0; st.cpk = c.buy; st.vote = 0; st.sold = 0; st.cash = 0; },
    see(c, o) {
      const st = c.st, v = o.v, h = st.h;
      if (st.day !== o.d) { // 새 날 — 어제 장 끝까지로 셈을 새로 함
        if (o.d > 1) { const y = c.closes[c.closes.length - 1]; h.push(y); if (y > st.cpk) st.cpk = y; }
        st.day = o.d; const n = h.length;
        if (S.ma) { let s = 0; for (let i = n - (S.ma.L - 1); i < n; i++) s += h[i]; st.maS = s; }
        if (S.low) { let m = Infinity; for (let i = n - S.low.N; i < n; i++) if (h[i] < m) m = h[i]; st.lowN = m; }
        if (S.down) { let k = 0; for (let i = n - 1; i > 0 && h[i] < h[i - 1]; i--) k++; st.streak = k; }
        if (S.rs) { const mk = c.mkt, dd = o.d - 1, kk = S.rs.k > 0 ? Math.min(S.rs.k, dd) : dd;
          if (kk >= (S.rs.min ?? 1)) { let ms = 0; for (let i = mk.length - kk; i < mk.length; i++) ms += mk[i]; st.rs = Math.log(h[n - 1] / h[n - 1 - kk]) - ms; } else st.rs = 0; }
        if (S.gap) st.gapDn = false;
      }
      if (S.gap && o.j === 0) st.gapDn = v <= o.prev * (1 - S.gap.x);
      // ① 두 표 · 거부권(깊은 손실) — 때마다 봄
      if (cfg.sigCut && c.sig >= cfg.sigCut) return {why: 'x'};
      if (ST) { const x = Math.max(ST.min ?? 0.02, (ST.x ?? 0.09) + (ST.b ?? 0) * (c.sig - (ST.ref ?? 0.03)) - (o.j === 7 ? (ST.cl ?? 0) * c.sig : 0));
        if (v <= c.buy * (1 - x)) return {why: 's'}; }
      // ② 한 표씩 — 보는 때
      if (EV === 'close' && o.j !== 7) return null;
      if (EV === 'open-close' && o.j !== 7 && o.j !== 0) return null;
      if (cfg.minDay && o.d < cfg.minDay) return null;
      let sum = 0, tag = '';
      const n = h.length;
      for (const k of names) {
        const P = S[k]; let on = false;
        switch (k) {
          case 'loss': on = v <= c.buy * (1 - (P.x + (P.b ?? 0) * (c.sig - 0.03))); break;
          case 'trail': { const pk = P.ref === 'close' ? Math.max(st.cpk, P.inclV ? v : 0) : c.peak; const x = P.x + (P.b ?? 0) * (c.sig - 0.03);
            on = pk >= c.buy * (1 + (P.act ?? 0)) && v <= pk * (1 - x); break; }
          case 'ma': on = v < (st.maS + v) / S.ma.L * (1 - (P.m ?? 0)); break;
          case 'rs': on = (P.k > 0 ? Math.min(P.k, o.d - 1) : o.d - 1) >= (P.min ?? 1) && st.rs < -(P.x ?? 0); break;
          case 'down': on = (v < h[n - 1] ? st.streak + 1 : 0) >= P.m; break;
          case 'low': on = v < st.lowN * (1 - (P.m ?? 0)); break;
          case 'date': on = o.d >= c.n + (P.off ?? 0); break;
          case 'age': on = o.d >= P.d; break;                          // 산 뒤 d 날째부터 켜짐(참아 표로 씀)
          case 'gap': on = st.gapDn; break;
          case 'mom': on = Math.log(v / h[n - P.k]) < -(P.x ?? 0); break;
          case 'day': on = v <= o.prev * (1 - P.x); break;            // 오늘 어제 장 끝보다 x 넘게 내림
          case 'hi': on = v <= o.dayHi * (1 - P.x); break;            // 오늘 가장 높은 값에서 x 넘게 내림
          case 'vol': on = c.sig >= P.x; break;                        // 산 날 앞 60날 하루 흔들림이 x 넘음
          case 'mk': { const mk = c.mkt, kk = Math.min(P.k, mk.length - 1); let s = 0; for (let i = mk.length - kk; i < mk.length; i++) s += mk[i]; on = kk >= 1 && s < -P.x; break; } // 시장이 어제까지 k날 x 넘게 내림
          case 'zl': on = 1 - v / c.buy >= P.z * c.sig; break;         // 손실이 하루 흔들림의 z 배 넘음
          case 'lock': on = st.cpk >= c.buy * (1 + P.a) && v <= c.buy * (1 + P.b); break; // 장 끝 값이 a 넘게 올랐다가 산 값 + b 까지 되돌아옴
          case 'pre': { const pa = c.past, r = Math.log(pa[pa.length - 1] / pa[pa.length - 1 - P.k]); on = P.lo != null ? r <= P.lo : r >= P.x; break; } // 산 날까지 k날 오름이 x 넘음(산 날에 이미 앎)
          case 'lv': { let q = 0; const dd = 1 - v / c.buy, sh = (o.j === 0 ? (P.open ?? 0) : 0) - (o.j === 7 ? (P.cl ?? 0) : 0); // 9시엔 칸을 open 만큼 넓히고 장 끝엔 cl 만큼 좁힘
            for (const x of P.xs) if (dd >= x + sh + (P.b ?? 0) * (c.sig - 0.03)) q++; // 손실 칸 여러 개 — 넘은 칸마다 한 표
            if (q) { sum += q * (P.w ?? 1); tag += 'L' + q; } continue; }
        }
        if (on) { sum += P.w ?? 1; tag += LET[k]; }
      }
      if (cfg.frac === 'prop') { // 표 수만큼 나눠 팔기 — 남길 몫 = 1 − 표 ÷ K(늘리지 않음)
        const keep = Math.max(0, 1 - sum / K - 1e-9); if (c.held - keep > 1e-6) return {why: tag || 'p', frac: keep <= 1e-6 ? 1 : c.held - keep};
        return null;
      }
      if (sum + 1e-9 >= K) return {why: tag};
      return null;
    },
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [step, desc, js, seed = '20261208', n = '50000', split = 'train'] = process.argv.slice(2);
  const cfg = JSON.parse(js); const rule = makeRule(cfg);
  load(); const t0 = Date.now(); const m = run({rule, n: +n, seed: +seed, split}); const ms = Date.now() - t0;
  const x = m[split === 'all' ? 'all' : split]; const p = v => (v * 100).toFixed(2);
  const why = Object.entries(x.why).slice(0, 12).map(([k, c]) => `${k}:${(c / x.n * 100).toFixed(1)}`).join(' ');
  console.log(`단${step} | ${desc} | mean ${p(x.mean)} | cvar5 ${p(x.cvar5)} | win ${p(x.win)} | days ${x.days} | perDay ${p(x.perDay)} | med ${p(x.med)} | p5 ${p(x.p5)} | ${ms}ms`);
  console.log('  why', why);
  fs.appendFileSync(path.join(HERE, 'r35-log.jsonl'), JSON.stringify({step, desc, seed: +seed, n: +n, split, cfg, mean: x.mean, cvar5: x.cvar5, win: x.win, days: x.days, perDay: x.perDay, med: x.med, p5: x.p5, why: x.why, ms}) + '\n');
}
