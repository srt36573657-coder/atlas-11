// r22 함께 재기 — 엔진 한 번(train 5만 번 · seed 20261208) 안에서 여러 꼴을 그림자로 굴림
// 까닭: 엔진의 아무 수는 파는 법과 상관없이 날마다 같은 수만큼 뽑힌다 → 안 파는 밑판의 길 위에서
//       꼴마다 따로 기억 칸 · 남은 몫을 두고 굴리면 따로 돌린 값과 똑같다(앞날 값은 여전히 못 봄)
// 쓰는 법: node work/r22-grid.mjs <단> '<[P, ...] json>' "<바꾼 것>"
import {run} from '../engine.mjs';
import {make} from './r22-lab.mjs';
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const COST = 0.0025;
const [step, json, desc = '', nArg = '50000', split = 'train'] = process.argv.slice(2);
const Ps = JSON.parse(json), K = Ps.length; // {"file": "rules/r22.mjs"} 이면 굳힌 파일을 그대로 그림자로 굴림(검증)
const rules = await Promise.all(Ps.map(async P => P.file ? await import(new URL('../' + P.file, import.meta.url).href) : make(P)));
const R = Ps.map(() => []), DY = Ps.map(() => []), W = Ps.map(() => new Map());
let sh = null, live = 0, lastV = 0, lastD = 0, buy = 0;
const fin = () => { if (!sh) return; for (let k = 0; k < K; k++) { const q = sh[k];
  if (q.c.held > 1e-9) { q.got += q.c.held * lastV; q.days += q.c.held * lastD; q.why = q.why ?? 'H'; q.c.held = 0; }
  R[k].push(q.got / buy - 1 - COST); DY[k].push(q.days); const y = q.why ?? 'H'; W[k].set(y, (W[k].get(y) ?? 0) + 1); } sh = null; };
const base = {meta: {id: 'r22-grid'},
  init(c) { fin(); buy = c.buy; live = K; sh = rules.map(r => { const sc = Object.create(c); sc.st = {}; sc.held = 1; r.init(sc); return {c: sc, got: 0, days: 0, why: null}; }); },
  see(c, o) { lastV = o.v; lastD = o.d;
    for (let k = 0; k < K; k++) { const q = sh[k]; if (q.c.held <= 1e-9) continue;
      const s = rules[k].see(q.c, o);
      if (s) { const f = Math.min(q.c.held, s.frac > 0 ? s.frac : 1); q.got += f * o.v; q.days += f * o.d; q.c.held -= f; q.why = s.why ?? q.why; if (q.c.held <= 1e-9) live--; } }
    return live <= 0 ? {why: 'done', frac: 1} : null; }};
const t0 = Date.now(); run({rule: base, n: +nArg, seed: 20261208, split}); fin();
// 엔진과 같은 셈(stats)
const pct = (a, q) => a[Math.min(a.length - 1, Math.max(0, Math.floor(q * (a.length - 1))))];
function stats(rs, ds) { const n = rs.length; let s = 0, win = 0, sd = 0; for (let i = 0; i < n; i++) { s += rs[i]; if (rs[i] > 0) win++; sd += ds[i]; }
  const so = Float64Array.from(rs).sort(), k5 = Math.max(1, Math.floor(n * 0.05)); let cv = 0; for (let i = 0; i < k5; i++) cv += so[i];
  const r6 = x => Math.round(x * 1e6) / 1e6;
  return {n, mean: r6(s / n), med: r6(pct(so, 0.5)), win: r6(win / n), days: Math.round(sd / n * 1000) / 1000, perDay: r6(s / sd), p5: r6(pct(so, 0.05)), cvar5: r6(cv / k5)}; }
const p = v => (v * 100).toFixed(2), ms = Date.now() - t0;
console.log(`단 ${step} · ${desc} · 그림자 ${K}개 · ${ms} ms`);
const rows = Ps.map((P, k) => ({P, ...stats(R[k], DY[k]), why: Object.fromEntries([...W[k].entries()].sort((a, b) => b[1] - a[1]))}));
rows.forEach((x, k) => console.log(`${String(k).padStart(2)} ${x.cvar5 >= -0.105 ? '○' : '×'} mean ${p(x.mean).padStart(6)} · cvar5 ${p(x.cvar5)} · win ${p(x.win)} · days ${x.days.toFixed(2)} · med ${p(x.med)} · p5 ${p(x.p5)} · ${JSON.stringify(x.why)} · ${JSON.stringify(x.P)}`));
if (split === 'train' && +nArg === 50000) fs.appendFileSync(path.join(HERE, 'r22-grid-log.jsonl'), JSON.stringify({step: +step, desc, ms, rows}) + '\n');
