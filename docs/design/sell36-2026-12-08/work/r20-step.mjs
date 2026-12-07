// r20 단 돌리개 — node work/r20-step.mjs '<JSON 배열 [{s 단, what 바꾼 것, p, iso?}]>'
// train 5만 번 · seed 20261208 · 결과를 work/r20-steps.jsonl(다 잰 뒤 r20-steps.mjs 로 옮김) 에 한 줄씩 덧붙임
// iso: {keys:[폭 이름…], target:-0.1045, mode:'add'|'mul'} 이면 폭을 같은 만큼 옮겨(더하기/곱하기) cvar5 를 target 에 맞춘 뒤 잰다(같은 위험에서 견줌)
import {load, run} from '../engine.mjs';
import {make} from './r20-make.mjs';
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const list = JSON.parse(process.argv[2]);
load();
const P = x => (x * 100).toFixed(3);
const ev = p => run({rule: make(p), n: 50000, seed: 20261208, split: 'train'}).train;
const setK = (p, keys, f) => { const q = structuredClone(p); for (const k of keys) { const parts = k.split('.'); let o = q; for (let i = 0; i < parts.length - 1; i++) o = o[parts[i]]; o[parts.at(-1)] = f(o[parts.at(-1)]); } return q; };
const r4 = x => Math.round(x * 1e4) / 1e4;
for (const {s, what, p: p0, iso} of list) {
  let p = p0, m;
  if (iso) {
    // 할선법: cvar5(x) 가 거의 곧은 줄이라 3~5 번이면 맞음 · 잣대(≥ −0.105)를 지키는 점 가운데 mean 가장 큰 것
    const keys = iso.keys, target = iso.target ?? -0.1045, mode = iso.mode ?? 'add';
    const at = x => setK(p0, keys, v => mode === 'add' ? r4(v + x) : r4(v * x));
    const f = x => { const q = at(x), mm = ev(q); return {x, q, mm}; };
    const seen = [];
    let A = f(mode === 'add' ? 0 : 1); seen.push(A);
    let B = f(A.x + (A.mm.cvar5 - target) * (mode === 'add' ? 1 : 1 / 0.08)); seen.push(B);
    for (let it = 0; it < 4; it++) {
      if (B.mm.cvar5 >= -0.105 && Math.abs(B.mm.cvar5 - target) < 0.0004) break;
      const sl = (B.mm.cvar5 - A.mm.cvar5) / (B.x - A.x || 1e-9);
      const xn = B.x + (target - B.mm.cvar5) / (sl < -1e-6 ? sl : (mode === 'add' ? -1 : -0.08));
      A = B; B = f(xn); seen.push(B);
    }
    const ok = seen.filter(z => z.mm.cvar5 >= -0.105).sort((a, b) => b.mm.mean - a.mm.mean);
    const best = ok[0] ?? seen.sort((a, b) => b.mm.cvar5 - a.mm.cvar5)[0];
    p = best.q; m = best.mm;
  } else m = ev(p);
  const rec = {s, what, p, mean: m.mean, cvar5: m.cvar5, win: m.win, days: m.days, med: m.med, p5: m.p5, perDay: m.perDay, why: m.why};
  fs.appendFileSync(path.join(HERE, 'r20-steps.jsonl'), JSON.stringify(rec) + '\n');
  console.log((m.cvar5 >= -0.105 ? 'OK ' : 'XX ') + String(s).padStart(2), String(what).padEnd(40), 'mean', P(m.mean).padStart(6), 'cvar5', P(m.cvar5).padStart(7), 'win', P(m.win), 'days', m.days.toFixed(2).padStart(5), 'p5', P(m.p5), JSON.stringify(m.why), JSON.stringify(p));
}
