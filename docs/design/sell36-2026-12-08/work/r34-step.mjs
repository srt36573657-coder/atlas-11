// r34 한 단 재기 — 매개값(JSON)으로 「신호마다 그날 안 언제 팔지」 꼴을 만들고 train 5만 번(씨앗 20261208)을 한 번 돌림
//   쓰는 법: node work/r34-step.mjs '<JSON 매개값>' <단 번호> '<바꾼 것>'
//   신호 셋(b2): 정한 날(d · c.n 날 9시) · 손절(c · 산 값 × (1 − cut)) · 오른 뒤 따라 팔기(t · 가장 높았던 값 × (1 − drop))
//   신호마다 mode: 'now'(바로) | 'wait'(그날 안 미룸) | 'prev'(정한 날만 · 앞날 장 끝)
//   wait 꼴 매개값: nowGap [lo, hi](9시 신호일 때 틈 σ가 이 안이면 바로) · crash(9시 틈 σ가 이 아래면 바로) · nowY(장 중 9시 뒤 움직임 σ가 −nowY 아래면 바로)
//     · noWaitBelow(값이 산 값 × (1 − x) 아래면 바로) · tgt {ref, k}(기다리다 ref × e^(kσ) 넘으면 팜) · prot {ref, k}(ref × e^(−kσ) 아래면 바로 팜)
//     · dl(마감 때 j · 7 = 장 끝) · confirm(마감 때 신호가 사라졌으면 안 팔고 거둠) · frac(신호 때 먼저 파는 몫)
import {load, run} from '../engine.mjs';
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const [pj = '{}', step = '0', label = ''] = process.argv.slice(2);
const merge = (a, b) => { const o = {...a}; for (const k of Object.keys(b ?? {})) o[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object' ? merge(a[k], b[k]) : b[k]; return o; };
const BASE = {cut: 0.12, drop: 0.05, d: {mode: 'now', dl: 7}, c: {mode: 'now', dl: 7}, t: {mode: 'now', dl: 7}};
const P = merge(BASE, JSON.parse(pj));
const L = Math.log, E = Math.exp;
export function makeRule(P) {
  const refPx = (w, ref, o) => ref === 'open' ? w.open : ref === 'prev' ? w.prev : ref === 'line' ? w.line : ref === 'buy' ? w.buy : w.trig;
  const nowAtTrigger = (k, Q, c, o, s) => {
    if (Q.mode !== 'wait') return true;
    if (Q.noWaitBelow != null && o.v <= c.buy * (1 - Q.noWaitBelow)) return true;
    if (Q.nwbF != null && o.v <= c.buy * (1 - Math.max(Q.nwbMin ?? 0.01, Q.nwbF - (Q.nwbK ?? 1) * c.sig))) return true;   // 흔들림 맞춘 안 기다리는 선
    if (o.j === 0) {
      if (Q.crash != null && s.gz <= Q.crash) return true;
      if (Q.nowGap && s.gz >= Q.nowGap[0] && s.gz <= Q.nowGap[1]) return true;
    } else if (o.j < 7) {
      if (Q.nowY != null && s.y <= -Q.nowY) return true;
      if (Q.dlRel != null) return false;   // 장 중 신호 = 신호 뒤 dlRel 시간 뒤에 팖
    }
    if (o.j === 7 && Q.carryClose) return false;   // 장 끝 신호를 다음 날로 넘김
    if (o.j >= (Q.dl ?? 7)) return true;   // 마감 뒤 신호 = 바로
    return false;
  };
  return {
    meta: {id: 'r34-step', params: P},
    init(c) { c.st.w = null; c.st.open = c.buy; c.st.gz = 0; c.st.y = 0; },
    see(c, o) {
      const s = c.st, sg = c.sig;
      if (o.j === 0) { s.open = o.v; s.gz = L(o.v / o.prev) / sg; }
      s.y = L(o.v / s.open) / sg;
      if (s.w && o.d > s.w.d) s.w = null;   // 기다림 끝날이 지나면 끝(마감이 장 끝이라 보통 안 생김)
      const line = c.peak * (1 - P.drop);
      // 정한 날 · 'prev' = 정한 날 앞날 장 끝에 팖
      if (P.d.mode === 'prev') { if ((o.d >= c.n - 1 && o.j === 7) || (o.d >= c.n && o.j === 0)) return {why: 'd'}; }
      // 정한 날 앞날 장 끝에 이미 산 값 × (1 − prevBelow) 아래면 그때 팖(9시 틈 흔들림을 피함)
      if (P.d.prevBelow != null && o.d === c.n - 1 && o.j === 7 && o.v <= c.buy * (1 - P.d.prevBelow)) return {why: 'dE'};
      if (P.d.prevAbove != null && o.d === c.n - 1 && o.j === 7 && o.v >= c.buy * (1 + P.d.prevAbove)) return {why: 'dF'};
      const sig = {d: P.d.mode !== 'prev' && o.d >= c.n && o.j === 0, c: o.v <= c.buy * (1 - P.cut), t: c.peak > c.buy && o.v <= line};
      for (const k of ['d', 'c', 't']) {
        if (!sig[k]) continue;
        const Q = P[k];
        if (s.w && s.w.k === k) continue;            // 이미 이 신호로 기다리는 중
        if (s.w && !(k === 'c' || k === 'd')) continue; // 다른 신호로 기다리는 중이면 따라 팔기는 그 기다림에 맡김
        // 반만 기다리는 칸: 안 기다리는 선(noWaitBelow) 아래 ~ halfTo 위 → 반은 바로, 반은 기다림
        const half = Q.halfTo != null && Q.mode === 'wait' && o.j < 7 && o.v <= c.buy * (1 - Q.noWaitBelow) && o.v > c.buy * (1 - Q.halfTo) && !(o.j === 0 && Q.crash != null && s.gz <= Q.crash) && !(o.j > 0 && Q.nowY != null && s.y <= -Q.nowY);
        if (!half && nowAtTrigger(k, Q, c, o, s)) return {why: k};
        s.w = {k, trig: o.v, open: s.open, prev: o.prev, line, buy: c.buy, d: o.j === 7 && Q.carryClose ? o.d + 1 : o.d, j: o.j};
        if (half) return {why: k + 'h', frac: Q.halfFrac ?? 0.5};
        if (Q.frac) return {why: k + '0', frac: Q.frac};
        return null;
      }
      if (s.w) {
        const w = s.w, Q = P[w.k];
        if (o.d === w.d && o.j >= (Q.dlRel != null && w.j > 0 ? Math.min(7, w.j + Q.dlRel) : (Q.dl ?? 7))) {
          if (Q.confirm && (w.k === 't' ? (c.peak <= c.buy || o.v > line * E(-(Q.confirmB ?? 0) * sg)) : !sig[w.k])) { s.w = null; return null; }   // 신호가 사라졌으면 거둠
          s.w = null; return {why: w.k + 'C'};
        }
        if (Q.tgt && o.v >= refPx(w, Q.tgt.ref, o) * E((Q.tgt.k ?? 0) * sg)) { s.w = null; return {why: w.k + 'T'}; }
        if (Q.prot && o.v <= refPx(w, Q.prot.ref, o) * E(-(Q.prot.k ?? 0) * sg)) { s.w = null; return {why: w.k + 'P'}; }
        if (Q.protBuy != null && o.v <= c.buy * (1 - Q.protBuy)) { s.w = null; return {why: w.k + 'B'}; }
      }
      return null;
    },
  };
}
// 감싸서 판 기록 모으기(까닭별 몫)
const rule = makeRule(P); let cur = null; const T = [];
const W = {meta: rule.meta, init(c) { if (cur) T.push(cur); cur = {buy: c.buy, s: [], last: 0}; rule.init(c); },
  see(c, o) { cur.last = o.v; const r = rule.see(c, o); if (r) { const fr = Math.min(c.held, r.frac > 0 ? r.frac : 1); cur.s.push([fr, o.v, r.why ?? '?', o.d, o.j]); } return r; }};
load(); const t0 = Date.now(); const SEED = +(process.env.SEED ?? 20261208); const m = run({rule: W, n: 50000, seed: SEED, split: "train"}); if (cur) T.push(cur);
const x = m.train, p = v => (v * 100).toFixed(3);
const G = new Map(), RS = [];
for (const t of T) { let got = 0, sold = 0; for (const [fr, v] of t.s) { got += fr * v; sold += fr; } got += Math.max(0, 1 - sold) * t.last; const r = got / t.buy - 1 - 0.0025;
  const k = t.s.length ? t.s[t.s.length - 1][2] + '@' + (t.s[t.s.length - 1][4] === 0 ? '9' : t.s[t.s.length - 1][4] === 7 ? 'C' : 'M') : 'H';
  const g = G.get(k) ?? {n: 0, r: 0}; g.n++; g.r += r; G.set(k, g); RS.push([r, k]); }
const br = [...G.entries()].sort((a, b) => b[1].n - a[1].n).map(([k, g]) => `${k}:${(100 * g.n / T.length).toFixed(1)}%/${p(g.r / g.n)}`).join(' ');
// 가장 나쁜 5프로 안에 누가 있나(까닭별 몇 번 · 고른 몫)
RS.sort((a, b) => a[0] - b[0]); const k5 = Math.max(1, Math.floor(RS.length * 0.05)), TG = new Map();
for (let i = 0; i < k5; i++) { const [r, k] = RS[i]; const g = TG.get(k) ?? {n: 0, r: 0}; g.n++; g.r += r; TG.set(k, g); }
const tl = [...TG.entries()].sort((a, b) => b[1].n - a[1].n).map(([k, g]) => `${k}:${g.n}/${p(g.r / g.n)}`).join(' ');
console.log(`단 ${step} · ${label}\n  train mean ${p(x.mean)} cvar5 ${p(x.cvar5)} win ${p(x.win)} days ${x.days} med ${p(x.med)} p5 ${p(x.p5)} perDay ${p(x.perDay)} ms ${Date.now() - t0}\n  ${br}\n  나쁜5%(${k5}번): ${tl}`);
fs.appendFileSync(path.join(HERE, SEED === 20261208 ? 'r34-log.jsonl' : 'r34-seedcheck.jsonl'), JSON.stringify({seed: SEED, step: +step, label, P, mean: x.mean, cvar5: x.cvar5, win: x.win, days: x.days, med: x.med, p5: x.p5, perDay: x.perDay, br}) + '\n');
