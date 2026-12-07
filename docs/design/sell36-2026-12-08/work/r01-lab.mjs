// r01 고정 손절선 — 실험대(이 일꾼 것만). 쓰는 법: node work/r01-lab.mjs '<json 배열>' [n=50000] [split=train] [seed=20261208]
//   한 칸 = {tag, cut, chk, dis, nUse, nJ, nK, nFrac, nTh, cut2, chk2, grace, graceN, endD, ladder, conf, line9, atClose, resetN, nSlope, chkDay, chkAfter}
//   cut   산 값보다 이만큼(몫) 내려가면 판다 · null = 손절 없음
//   chk   손절을 볼 때: 'h' 한 시간마다(9시 ~ 장 끝) · 'c' 장 끝만(장 끝 값에 팖) · 'cn' 장 끝에 보고 다음 날 9시 · 'oc' 9시와 장 끝 · 'h1' 10시부터 장 끝 · 배열 = 볼 때 번호
//   dis   큰 사고 선(한 시간마다 · 손절보다 넓게) · null = 없음
//   nUse  정한 날: 'all' 다 팖 · 'none' 안 씀 · 'lose' 산 값 × (1 + nTh) 아래일 때만 · 'win' 그 위일 때만
//   nJ    정한 날 팔 때(0 = 9시 · 7 = 장 끝) · nK 정한 날 뒤로 미루기(날) · nFrac 정한 날 팔 몫
//   cut2 / chk2  정한 날 뒤 손절선(산 값 기준) · grace 손절을 켜는 날 · graceN 정한 날 앞에는 손절 안 봄 · endD 이 날 장 끝에 모두 팖
//   ladder [[cut, frac], ...] 선마다 나눠 팔기(cut 대신 · 갈래 밖 견줌용)
//   conf  잇달아 몇 번 선 밑이어야 팔지(기본 1 = 닿으면 바로)
//   line9 9시에만 쓰는 선(없으면 cut) · atClose 선에 닿으면 그날 장 끝에 팖
//   resetN 정한 날 장 끝에 선의 바탕을 max(산 값, 그날 장 끝 값)으로 한 번 올림 · nSlope 선 = cut + nSlope × (정한 날 − 6)
//   chkDay / chkAfter  chkDay 날 뒤에는 chkAfter 때에만 봄
import {load, run} from '../engine.mjs';
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const SLOTS = {h: [0, 1, 2, 3, 4, 5, 6, 7], c: [7], oc: [0, 7], h1: [1, 2, 3, 4, 5, 6, 7], o: [0]};
const slotSet = k => new Set(Array.isArray(k) ? k : (SLOTS[k] ?? SLOTS.h));
export function mk(p) {
  const q = {cut: 0.12, chk: 'h', dis: null, nUse: 'all', nJ: 0, nK: 0, nFrac: 1, nTh: 0, cut2: null, chk2: null, grace: 1, graceN: false, endD: null, ladder: null,
    conf: 1, line9: null, atClose: false, resetN: false, nSlope: 0, chkDay: null, chkAfter: null, ...p};
  const S1 = slotSet(q.chk === 'cn' ? 'c' : q.chk), S2 = slotSet(q.chk2 ?? q.chk), SA = q.chkAfter ? slotSet(q.chkAfter) : null, nextOpen = q.chk === 'cn';
  return {
    meta: {id: 'r01-lab', name: q.tag ?? 'lab', params: q},
    init(c) { c.st.due = null; c.st.nDone = false; c.st.lad = 0; c.st.below = 0; c.st.pend = false; c.st.base = c.buy; },
    see(c, o) {
      const dn = c.n + q.nK;
      // 1) 다음 날 9시로 미뤄 둔 손절
      if (o.j === 0 && c.st.due) return {why: c.st.due};
      // 2) 정한 날
      if (!c.st.nDone && q.nUse !== 'none' && o.d >= dn && o.j === q.nJ) {
        c.st.nDone = true;
        const lose = o.v < c.buy * (1 + q.nTh);
        if (q.nUse === 'all' || (q.nUse === 'lose' && lose) || (q.nUse === 'win' && !lose)) return {why: 'd', frac: q.nFrac};
      }
      // 3) 끝 날
      if (q.endD && o.d >= q.endD && o.j === 7) return {why: 'e'};
      // 4) 큰 사고 선(한 시간마다)
      if (q.dis != null && o.v <= c.buy * (1 - q.dis)) return {why: 'x'};
      // 5) 손절선
      if (q.base1 && o.d === 1 && o.j === 0) c.st.base = o.v; // 선의 바탕 = 산 다음 날 9시 값
      if (o.d < q.grace || (q.graceN && o.d < c.n)) return null;
      const after = q.cut2 != null && o.d >= dn;
      let line = after ? q.cut2 : q.cut + q.nSlope * (c.n - 6);
      let S = after ? S2 : S1;
      if (SA && q.chkDay != null && o.d > q.chkDay) S = SA;
      if (q.line9 != null && o.j === 0 && !after) line = q.line9;
      if (q.ladder && !after) {
        if (!S.has(o.j)) return null;
        let f = 0, k = c.st.lad;
        while (k < q.ladder.length && o.v <= c.buy * (1 - q.ladder[k][0])) { f += q.ladder[k][1]; k++; }
        if (k > c.st.lad) { c.st.lad = k; return {why: 'c' + k, frac: k >= q.ladder.length ? 1 : f}; }
        return null;
      }
      let out = null;
      if (q.atClose && c.st.pend && o.j === 7) out = {why: 'c'};
      else if (line != null && S.has(o.j)) {
        if (o.v <= c.st.base * (1 - line)) {
          c.st.below += 1;
          if (c.st.below >= q.conf) {
            if (nextOpen && !after) c.st.due = 'c';
            else if (q.atClose && o.j < 7) c.st.pend = true;
            else out = {why: 'c'};
          }
        } else c.st.below = 0;
      }
      // 정한 날 장 끝에 바탕 한 번 올리기
      if (!out && q.resetN && o.d === dn && o.j === 7) c.st.base = Math.max(c.buy, o.v);
      return out;
    },
  };
}
const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const [js, n = '50000', split = 'train', seed = '20261208'] = process.argv.slice(2);
  const list = JSON.parse(js.startsWith('@') ? fs.readFileSync(js.slice(1), 'utf8') : js);
  load();
  const p = x => (x * 100).toFixed(2).padStart(6);
  for (const cfg of list) {
    const t0 = Date.now(); const m = run({rule: mk(cfg), n: +n, seed: +seed, split}); const x = m[split];
    const row = {tag: cfg.tag ?? JSON.stringify(cfg), n: x.n, mean: x.mean, med: x.med, win: x.win, days: x.days, perDay: x.perDay, p5: x.p5, cvar5: x.cvar5, why: x.why, cfg, split, seed: +seed, ms: Date.now() - t0};
    fs.appendFileSync(path.join(HERE, 'r01-log.jsonl'), JSON.stringify(row) + '\n');
    console.log(String(row.tag).padEnd(34), 'mean', p(x.mean), 'cvar5', p(x.cvar5), 'win', p(x.win), 'days', String(x.days).padStart(6), 'perDay', p(x.perDay), 'med', p(x.med), 'p5', p(x.p5), x.cvar5 >= -0.105 ? 'OK ' : 'XX ', JSON.stringify(x.why));
  }
}
