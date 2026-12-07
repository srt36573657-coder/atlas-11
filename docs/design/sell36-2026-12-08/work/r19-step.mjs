// r19 한 단 돌리기 — 단 파일(json)의 후보들을 그림자 장부 한 번에 함께 잰다(train 5만 번 · seed 20261208)
//   단 파일: {s, what, target?(-0.104), Ls?:[L 여러 값], cands:[{name, p}]}
//   Ls 가 있으면 후보마다 L 을 여러 값으로 굴려 「같은 위험(cvar5 = target)」에서의 mean 도 읽는다
//   쓰는 법: node work/r19-step.mjs work/r19-s07.json
import {shadow, show, calRead} from './r19-shadow.mjs';
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const f = process.argv[2]; const S = JSON.parse(fs.readFileSync(f, 'utf8'));
const vs = [], groups = [];
for (const c of S.cands) {
  if (S.Ls && !c.fixL) { const idx = []; for (const L of S.Ls) { idx.push(vs.length); vs.push({name: `${c.name} L${(L * 100).toFixed(1)}`, p: {...c.p, L}}); } groups.push({name: c.name, idx}); }
  else vs.push({name: c.name, p: c.p});
}
const t0 = Date.now();
const out = shadow(vs, {n: S.n ?? 50000, split: S.split ?? 'train'});
console.log(`== 단 ${S.s} · ${S.what}`);
show(out, S.ref ?? 0, 's' + S.s, S.n ?? 50000, S.split ?? 'train');
let cal = null;
if (groups.length) { console.log(`-- 같은 위험(cvar5 ${(100 * (S.target ?? -0.104)).toFixed(2)}%)에서 견줌`); cal = calRead(out, groups, S.target ?? -0.104); }
const feas = out.filter(o => o.x.cvar5 >= -0.105).sort((a, b) => b.x.mean - a.x.mean)[0];
if (feas) console.log(`-- 잣대(cvar5 ≥ −10.5) 안에서 mean 가장 큰 것: ${feas.v.name} mean ${(feas.x.mean * 100).toFixed(2)} cvar5 ${(feas.x.cvar5 * 100).toFixed(2)} win ${(feas.x.win * 100).toFixed(2)} days ${feas.x.days}`);
fs.appendFileSync(path.join(HERE, 'r19-steps.jsonl'), JSON.stringify({s: S.s, what: S.what, res: out.map(o => ({name: o.v.name, p: o.v.p, mean: o.x.mean, med: o.x.med, win: o.x.win, days: o.x.days, p5: o.x.p5, cvar5: o.x.cvar5, why: o.x.why})), cal: cal?.map(c => ({name: c.name, at: c.at})), best: feas ? {name: feas.v.name, p: feas.v.p, mean: feas.x.mean, cvar5: feas.x.cvar5, win: feas.x.win, days: feas.x.days} : null}) + '\n');
console.log('ms', Date.now() - t0);
