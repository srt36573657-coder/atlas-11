// r27 보고 쓰기 — work/r27-log.jsonl(단마다 공식 train 5만 번) · work/r27-steps.json(바꾼 것 · 까닭) · results/r27.json(100만 번) → results/r27.md
import fs from 'node:fs';
const p = x => (x * 100).toFixed(2), sg = x => (x >= 0 ? '+' : '−') + Math.abs(x * 100).toFixed(2);
const log = new Map(); for (const l of fs.readFileSync('work/r27-log.jsonl', 'utf8').trim().split('\n')) { const r = JSON.parse(l); log.set(+r.s, r); }
const steps = JSON.parse(fs.readFileSync('work/r27-steps.json', 'utf8'));
const R = JSON.parse(fs.readFileSync('results/r27.json', 'utf8'));
const T = JSON.parse(fs.readFileSync('work/r27-text.json', 'utf8'));
const out = [];
out.push(`# r27 ${R.rule.name}`, '');
out.push(`맡은 갈래: 가장 좋은 멈춤(뒤에서부터 셈) — train 길로 상태(며칠째 × 번 몫 칸 × 흔들림 칸)를 나누고 40일째부터 거꾸로 「지금 팔기 vs 더 들고 가기」 기대값을 견줘 칸마다 팔지 정함 · 잣대(cvar5 ≥ −0.105)는 벌점으로.`, '');
out.push(`가설: ${T.hyp}`, '');
out.push('수학적 까닭:'); for (const l of T.why) out.push(`- ${l}`); out.push('');
out.push(`36단 기록: (train 5만 번 · seed 20261208 · 숫자는 프로 · 단 · 바꾼 것 · train mean · cvar5 · win · days · 남김/버림 · 까닭 · 「때 덩이」 = 산 날 차례로 넷으로 나눠 셋으로 맞추고 남은 하나에서 잰 값)`);
for (let s = 1; s <= 36; s++) { const r = log.get(s), d = steps[s]; if (!r || !d) { out.push(`${s} · (없음)`); continue; }
  out.push(`${s} · ${d[0]} · ${sg(r.mean)} · −${Math.abs(r.cvar5 * 100).toFixed(2)} · ${p(r.win)} · ${r.days.toFixed(2)} · ${d[1]} · ${d[2]}`); }
out.push('');
out.push('마지막 법:'); T.law.forEach((l, i) => out.push(`${i + 1}. ${l}`)); out.push('');
out.push('100만 번: (seed 20261208 · 프로)');
out.push('| 나눔 | mean | med | win | days | cvar5 | p5 |', '|---|---|---|---|---|---|---|');
for (const k of ['all', 'train', 'test']) { const x = R[k]; out.push(`| ${k} | ${sg(x.mean)} | ${sg(x.med)} | ${p(x.win)} | ${x.days.toFixed(2)} | ${sg(x.cvar5)} | ${sg(x.p5)} |`); }
out.push('');
out.push(`잣대: train cvar5 ${sg(R.train.cvar5)}프로 ${R.train.cvar5 >= -0.105 ? '≥' : '<'} −10.50프로 → ${R.train.cvar5 >= -0.105 ? '지킴' : '못 지킴'}. ${T.gate}`, '');
out.push('덧붙임:'); for (const l of T.note) out.push(`- ${l}`); out.push('');
fs.writeFileSync('results/r27.md', out.join('\n'));
console.log('적음 results/r27.md', out.length, '줄');
