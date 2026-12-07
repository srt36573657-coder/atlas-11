// r15 보고 글 만들기 — work/r15-steps.jsonl(36단 숫자) + results/r15.json(100만 번) → results/r15.md
// 숫자는 파일에서 그대로 옮기고, 남김/버림 · 까닭만 사람이 적는다(D 칸)
import fs from 'node:fs';
const steps = fs.readFileSync('work/r15-steps.jsonl', 'utf8').trim().split('\n').map(l => JSON.parse(l));
const R = JSON.parse(fs.readFileSync('results/r15.json', 'utf8'));
const D = JSON.parse(fs.readFileSync('work/r15-decide.json', 'utf8')); // [[남김|버림, 까닭] × 36]
if (steps.length !== 36 || D.length !== 36) throw new Error('36 아님 ' + steps.length + ' ' + D.length);
const p2 = x => (x * 100).toFixed(2);
const L = [];
L.push('# r15 잇달아 6일 · 맞춤 손절', '');
L.push('가설: 장 끝 값이 며칠 잇달아 내리면 오르던 힘이 꺾인 것이니, 그때 팔면 큰 손해를 피하면서 평균도 지킬 것이다.', '');
L.push('수학적 까닭:');
L.push('- 오르내림이 아무 수(마팅게일)라면 언제 팔아도 평균은 같고, 남는 것은 「하루 흐름 × 들고 있은 날」뿐이다(선택 정지 정리). 그러니 잇달아 내린 뒤 앞날 기대가 0 아래일 때만 그때 파는 것이 평균을 올린다.');
L.push('- 가장 나쁜 5프로(꼬리)는 손절선을 한 시간 사이에 뚫고 내린 값이 만든다. 잇달아 내림은 하루에 크게 떨어지는 날을 못 막으니, 꼬리는 손절선이 정하고 잇달아 내림은 평균만 건드린다.');
L.push('- train 길로 직접 재 보니(팔지 않는 살펴보기) 산 값 아래에서 잇달아 내린 뒤에는 오히려 되올랐고(잇달아 내린 폭 합 12프로 넘으면 산 값 대비 다음 날 +0.49프로 · 40날 끝까지 +3.3프로), 「손절 7.8 · 40장날」을 따를 때보다 지금 파는 것이 나은 곳은 산 값 위에서 6일 넘게 잇달아 내린 때(+0.80프로)뿐이었다. 꼬리의 76프로는 하루 흔들림 3.5프로 넘는 회사(전체의 33프로)에서 나왔다.', '');
L.push('36단 기록: (train 5만 번 · seed 20261208 · 엔진으로 잼 · 프로)');
L.push('단 · 바꾼 것 · train mean · cvar5 · win · days · 남김/버림 · 까닭');
steps.forEach((s, k) => L.push(`${s.step} · ${s.what} · ${p2(s.mean)} · ${p2(s.cvar5)} · ${p2(s.win)} · ${s.days.toFixed(2)} · ${D[k][0]} · ${D[k][1]}`));
L.push('');
L.push('마지막 법:');
L.push('1. 1만 원에 샀다면, 값이 차분한 회사는 9천1백 원쯤, 많이 출렁이는 회사는 9천3백 원쯤이 되면 바로 판다(출렁일수록 일찍 끊는다 · 손절 몫 = 10.5프로 − 0.8 × 하루 흔들림).');
L.push('2. 하루에도 아주 크게 출렁이는 회사(산 날 앞 60날 하루 흔들림 5.5프로 넘음)는 꾀가 정한 날 아침 9시에 판다.');
L.push('3. 산 값보다 위에 있는데 장 끝 값이 6일 내리 떨어지면 다음 날 아침 9시에 팔고, 아니면 40장날 끝까지 들고 있는다.', '');
L.push('100만 번: (node run.mjs rules/r15.mjs 1000000 all 20261208 · 프로)');
L.push('| 갈래 | 셈 | mean | med | win | days | cvar5 | p5 |', '|---|---|---|---|---|---|---|---|');
for (const k of ['all', 'train', 'test']) { const x = R[k]; L.push(`| ${k} | ${x.n} | ${p2(x.mean)} | ${p2(x.med)} | ${p2(x.win)} | ${x.days.toFixed(2)} | ${p2(x.cvar5)} | ${p2(x.p5)} |`); }
const why = R.all.why, tot = R.all.n; L.push('', `판 까닭(all): ` + Object.entries(why).map(([k, v]) => `${{c: '손절', H: '40장날', d: '정한 날(흔들림 큰 회사)', s: '산 값 위 6일 잇달아'}[k] ?? k} ${(v / tot * 100).toFixed(1)}프로`).join(' · '), '');
const ok = R.train.cvar5 >= -0.105;
const tWorse = R.test.cvar5 < R.train.cvar5;
L.push(`잣대: train cvar5 ${p2(R.train.cvar5)}프로 ${ok ? '≥' : '<'} −10.50프로 → ${ok ? '지킴' : '못 지킴'} (test cvar5 ${p2(R.test.cvar5)}프로는 train 보다 ${tWorse ? '나쁨' : '나음'} · test 는 100만 번 때 처음 봄 · 보고 고치지 않음)`, '');
L.push('덧붙임:');
L.push('- 이 갈래의 핵심인 「잇달아 내림」 몫은 작다(36단에서 끄면 −0.02프로 · 13단에서 처음 넣을 때 +0.03프로). 힘은 대부분 「흔들림에 맞춘 손절선」과 「아주 출렁이는 회사는 정한 날에」에서 나온다. 잇달아 내림으로 손해 난 회사를 파는 꼴은 36단 내내 평균을 깎았다(되오름을 버림).');
L.push(`- ${(R.all.why.c / R.all.n * 100).toFixed(0)}프로가 손절로 끝나고 이긴 몫은 ${p2(R.all.win)}프로 · 중간값은 ${p2(R.all.med)}프로다. 평균은 40장날까지 간 드문 큰 승자 몇이 끌어올린다. 회사 365곳은 지금 판에 남은 회사라(살아남은 회사 치우침) 오래 들고 있기와 되오름이 실제보다 좋게 나왔을 수 있고, 장 중 값은 엔진이 지은 다리라 손절선을 뚫는 크기가 실제와 다를 수 있다. 지난 값으로 굴려 본 셈일 뿐 앞날을 맞히는 말이 아니다.`);
fs.writeFileSync('results/r15.md', L.join('\n') + '\n');
console.log('wrote results/r15.md', L.length, 'lines');
