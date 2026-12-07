// r16 기록 뽑기 — work/r16-runs.jsonl 에서 씨앗 20261208 · train 5만 번 결과를 이름(tag)으로 찾아 한 줄씩 찍는다
// 쓰는 법: node work/r16-pick.mjs "이름1" "이름2" ...  (이름 없으면 모두)
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const rows = fs.readFileSync(path.join(HERE, 'r16-runs.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l))
  .filter(r => r.split === 'train' && r.n === 50000 && (r.seed == null || r.seed === 20261208));
const by = new Map(); for (const r of rows) by.set(r.tag, r); // 같은 이름이면 마지막 것
const want = process.argv.slice(2);
const p2 = x => (x * 100 >= 0 ? '+' : '') + (x * 100).toFixed(2);
for (const t of (want.length ? want : [...by.keys()])) {
  const r = by.get(t); if (!r) { console.log(t, '없음'); continue; }
  const s = r.stat;
  console.log(`${t} | mean ${p2(s.mean)} | cvar5 ${(s.cvar5 * 100).toFixed(2)} | win ${(s.win * 100).toFixed(2)} | days ${s.days.toFixed(2)} | med ${p2(s.med)} | p5 ${(s.p5 * 100).toFixed(2)} | why ${JSON.stringify(s.why)}`);
}
