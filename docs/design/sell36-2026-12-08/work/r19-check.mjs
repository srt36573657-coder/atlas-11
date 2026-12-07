// r19 단 35 · 36 — train 20만 번(같은 씨앗) 한 번에: ① 앞 5만 번(36단에서 본 길과 같음) ② 뒤 15만 번(다듬을 때 안 본 길) ③ 20만 번 모두
//   쓰는 법: node work/r19-check.mjs '<variants json>' [n=200000]
import {shadow, stats} from './r19-shadow.mjs';
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const [vj, n = '200000', tag = 'check'] = process.argv.slice(2);
const vs = JSON.parse(vj.startsWith('@') ? fs.readFileSync(vj.slice(1), 'utf8') : vj);
const t0 = Date.now(); const out = shadow(vs, {n: +n, split: 'train'});
const P = x => (x * 100).toFixed(2);
const sub = (R, a, b, D) => stats(R.subarray(a, b), D ? D.subarray(a, b) : new Float64Array(b - a).fill(1), new Map());
const N = +n, cut = 50000;
const ref = out[0].R;
for (const {v, R, D} of out) {
  const A = sub(R, 0, cut, D), B = sub(R, cut, N, D), C = sub(R, 0, N, D);
  let s = 0, q = 0; for (let k = cut; k < N; k++) { const e = R[k] - ref[k]; s += e; q += e * e; } const m = N - cut, mu = s / m, se = Math.sqrt(Math.max(0, q / m - mu * mu) / m);
  const line = `${v.name.padEnd(34)} 앞5만 ${P(A.mean)}/${P(A.cvar5)} · 뒤15만 ${P(B.mean)}/${P(B.cvar5)} win ${P(B.win)} med ${P(B.med)} days ${B.days} p5 ${P(B.p5)} · 20만 ${P(C.mean)}/${P(C.cvar5)} · 뒤15만 차이 ${P(mu)}±${P(se)}`;
  console.log(line);
  fs.appendFileSync(path.join(HERE, 'r19-log.jsonl'), JSON.stringify({tag, name: v.name, p: v.p, first50k: {mean: A.mean, cvar5: A.cvar5}, next150k: {mean: B.mean, cvar5: B.cvar5, win: B.win, med: B.med}, all200k: {mean: C.mean, cvar5: C.cvar5}, dNext: mu, seNext: se}) + '\n');
}
console.log('ms', Date.now() - t0);
