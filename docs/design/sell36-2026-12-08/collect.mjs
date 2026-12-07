// 파는 법 서른여섯 모으기 · 따로 다시 굴려 맞대기 · 소거법(주문 1208-0247)
//   1) 꼴: rules/rNN.mjs 에 import · require · fs · process · data.json · eval · Function 없음 · results/rNN.json 있음
//   2) 다시 굴림: 같은 씨앗 100만 번을 이 셈이 따로 다시 돌려 results/rNN.json 과 숫자가 모두 같은지
//   3) 소거법(결과 보기 전에 정한 차례 — 결과를 보고 바꾸지 않음)
//      ① 잣대: train cvar5 ≥ −0.105  ② test 손실: test cvar5 ≥ 지금 법 test cvar5 − 0.01  ③ test 벌이: test mean > 지금 법 test mean
//      ④ 두 때 모두 벌기: train mean > 0 · test mean > 0  → 남은 것 = test mean 큰 차례(같으면 perDay) · 지운 것 = 늦게 지운 차례 → test mean
//   쓰는 법: node collect.mjs [--no-rerun]
import fs from 'node:fs'; import path from 'node:path'; import {pathToFileURL, fileURLToPath} from 'node:url';
import {load, run} from './engine.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), RE = !process.argv.includes('--no-rerun');
const J = f => JSON.parse(fs.readFileSync(f, 'utf8'));
load();
const base = Object.fromEntries(['b0-date', 'b1-old', 'b2-live', 'b3-hold'].map(b => [b, J(path.join(HERE, 'base', b + '.json'))]));
const live = base['b2-live'];
const BAD = /\bimport\b|\brequire\s*\(|\bfs\b|process\.|data\.json|\beval\s*\(|new Function|globalThis|readFileSync/;
const rows = [];
for (let k = 1; k <= 36; k++) {
  const id = 'r' + String(k).padStart(2, '0'), rf = path.join(HERE, 'rules', id + '.mjs'), jf = path.join(HERE, 'results', id + '.json'), mf = path.join(HERE, 'results', id + '.md');
  const row = {id, ok: false, why: [], stage: 0};
  if (!fs.existsSync(rf) || !fs.existsSync(jf)) { row.why.push('파일 없음'); rows.push(row); continue; }
  const src = fs.readFileSync(rf, 'utf8').replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
  if (BAD.test(src)) row.why.push('쓰면 안 되는 것');
  let rep = null, rule = null; try { rep = J(jf); rule = await import(pathToFileURL(rf).href + '?v=' + Date.now()); } catch (e) { row.why.push('열리지 않음 ' + String(e?.message ?? e).slice(0, 80)); rows.push(row); continue; }
  row.meta = rule.meta ?? rep.rule ?? null; row.rep = rep; row.md = fs.existsSync(mf);
  const vf = path.join(HERE, 'verify', id + '.json');
  if (RE) { const t0 = Date.now(); let m = null; try { m = fs.existsSync(vf) ? J(vf) : run({rule, n: 1e6, seed: 20261208, split: 'all'}); } catch (e) { row.why.push('굴리다 멈춤 ' + String(e?.message ?? e).slice(0, 80)); rows.push(row); continue; } row.ms = Date.now() - t0; row.vfile = fs.existsSync(vf);
    row.same = ['all', 'train', 'test'].every(s => JSON.stringify(m[s]) === JSON.stringify(rep[s])); row.re = m; if (!row.same) row.why.push('다시 굴린 값 다름'); }
  else { row.same = null; row.re = rep; }
  if (rep.n !== 1e6 || rep.seed !== 20261208 || rep.split !== 'all') row.why.push('100만 번 · 씨앗 · all 아님');
  const f2 = path.join(HERE, 'out2', id + '.json'); row.d2 = fs.existsSync(f2) ? J(f2) : null; if (row.d2 && (row.d2.n !== 1e6 || row.d2.seed !== 20261208)) row.why.push('다른 묶음 100만 번 아님');
  row.ok = !row.why.length; rows.push(row);
}
// 소거법
const L = live.test, L2 = J(path.join(HERE, 'out2', 'b2-live.json')).all, stages = [
  ['잣대 — train 가장 나쁜 5프로 평균 −10.5프로보다 낫게', r => r.re.train.cvar5 >= -0.105],
  ['test 손실 — 지금 법보다 1프로 넘게 더 잃지 않게', r => r.re.test.cvar5 >= L.cvar5 - 0.01],
  ['test 벌이 — 지금 법보다 더 벌게', r => r.re.test.mean > L.mean],
  ['두 때 모두 벌기 — train · test 둘 다 플러스', r => r.re.train.mean > 0 && r.re.test.mean > 0],
  ['다른 회사 묶음(2,557곳) — 지금 법보다 더 벌고 1프로 넘게 더 잃지 않게', r => !!r.d2 && r.d2.all.mean > L2.mean && r.d2.all.cvar5 >= L2.cvar5 - 0.01]];
for (const r of rows) { if (!r.ok) { r.stage = 0; continue; } r.stage = stages.length + 1; for (let s = 0; s < stages.length; s++) if (!stages[s][1](r)) { r.stage = s + 1; r.out = stages[s][0]; break; } }
const tm = r => r.re?.test?.mean ?? -9, pd = r => r.re?.test?.perDay ?? -9;
rows.sort((a, b) => b.stage - a.stage || tm(b) - tm(a) || pd(b) - pd(a));
rows.forEach((r, i) => { r.rank = i + 1; });
const out = {schema: 'sell36-result-1', made: new Date().toISOString(), seed: 20261208, n: 1e6, stages: stages.map(s => s[0]), base: Object.fromEntries(Object.entries(base).map(([k, v]) => [k, {meta: v.rule, all: v.all, train: v.train, test: v.test}])),
  base2: Object.fromEntries(['b0-date', 'b1-old', 'b2-live', 'b3-hold'].filter(b => fs.existsSync(path.join(HERE, 'out2', b + '.json'))).map(b => [b, J(path.join(HERE, 'out2', b + '.json')).all])),
  rows: rows.map(r => ({rank: r.rank, id: r.id, stage: r.stage, out: r.out ?? null, ok: r.ok, why: r.why, same: r.same, meta: r.meta, all: r.re?.all ?? null, train: r.re?.train ?? null, test: r.re?.test ?? null, d2: r.d2?.all ?? null}))};
fs.writeFileSync(path.join(HERE, 'sell36.json'), JSON.stringify(out, null, 1));
const p = x => (x == null ? '-' : (x * 100).toFixed(2));
for (const r of out.rows) console.log(String(r.rank).padStart(2), r.id, '단계', r.stage, (r.meta?.name ?? '').padEnd(18), 'test', p(r.test?.mean), 'cvar', p(r.test?.cvar5), 'train', p(r.train?.mean), p(r.train?.cvar5), 'win', p(r.test?.win), 'days', r.test?.days ?? '-', 'd2', p(r.d2?.mean), p(r.d2?.cvar5), r.same === false ? '다름!' : '', r.why.join(','));
console.log('지금 법 test', p(L.mean), p(L.cvar5));
