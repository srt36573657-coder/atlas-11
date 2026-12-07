// r19 바탕 공부 — 「높은 값에서 많이 내린 뒤에는 앞으로 덜 오르나?」(트레일링이 이득일 수 있는 까닭이 있는지)
//   40장날 들고 있는 길(train 5만 번)의 장 끝 값만으로, 날마다 (번 몫 · 높은 값에서 내린 몫 · 며칠째) 칸에 따라 앞 5날 · 끝날까지 오름을 고르게 본다
//   파는 법이 아니라 가설을 세우는 들여다보기다(파는 법은 이 셈을 쓰지 않음)
import {load, run} from '../engine.mjs';
load();
const eps = []; let cur = null;
const rule = {meta: {id: 'cond'}, init(c) { if (cur) eps.push({cl: cur.closes.slice(), sig: cur.sig}); cur = c; }, see() { return null; }};
run({rule, n: 50000, seed: 20261208, split: 'train'}); eps.push({cl: cur.closes.slice(), sig: cur.sig});
const P = x => (x * 100).toFixed(2);
function table(title, keyOf, labels, H = 5) {
  const S = labels.map(() => ({n: 0, f: 0, f40: 0, dd: 0}));
  for (const e of eps) { const cl = e.cl; if (cl.length < 41) continue; let pk = cl[0];
    for (let d = 1; d <= 35; d++) { pk = Math.max(pk, cl[d]); const k = keyOf(cl, d, pk, e.sig); if (k < 0) continue; const s = S[k]; s.n++; s.f += cl[Math.min(40, d + H)] / cl[d] - 1; s.f40 += (cl[40] / cl[d] - 1) / (40 - d); } }
  console.log('— ' + title + ` (앞 ${H}날 고른 오름 · 끝날까지 하루당)`);
  labels.forEach((l, i) => { const s = S[i]; if (s.n) console.log(`  ${l.padEnd(16)} n ${String(s.n).padStart(7)} 앞${H}날 ${P(s.f / s.n).padStart(6)} 끝까지/날 ${P(s.f40 / s.n).padStart(6)}`); });
}
const bucket = (x, edges) => { for (let i = 0; i < edges.length; i++) if (x < edges[i]) return i; return edges.length; };
table('높은 값에서 내린 몫', (cl, d, pk) => bucket(1 - cl[d] / pk, [1e-9, 0.03, 0.06, 0.10, 0.15, 0.25]), ['높은 값(0)', '0-3%', '3-6%', '6-10%', '10-15%', '15-25%', '25%+']);
table('번 몫(산 값 대비)', (cl, d) => bucket(cl[d] / cl[0] - 1, [-0.10, -0.05, 0, 0.05, 0.10, 0.20, 0.40]), ['-10% 아래', '-10~-5', '-5~0', '0~5', '5~10', '10~20', '20~40', '40%+']);
table('내린 몫 ÷ σ', (cl, d, pk, s) => bucket((1 - cl[d] / pk) / s, [1e-9, 1, 2, 3, 4, 6]), ['0', '0-1σ', '1-2σ', '2-3σ', '3-4σ', '4-6σ', '6σ+']);
table('오른 뒤(번 몫 10%+) 내린 몫', (cl, d, pk) => (pk / cl[0] - 1 < 0.10) ? -1 : bucket(1 - cl[d] / pk, [1e-9, 0.05, 0.10, 0.15, 0.25]), ['높은 값', '0-5%', '5-10%', '10-15%', '15-25%', '25%+']);
table('며칠째', (cl, d) => bucket(d, [3, 6, 11, 16, 21, 26, 31]), ['1-2', '3-5', '6-10', '11-15', '16-20', '21-25', '26-30', '31-35']);
table('어제 하루 오름', (cl, d) => bucket(cl[d] / cl[d - 1] - 1, [-0.10, -0.05, -0.02, 0, 0.02, 0.05, 0.10]), ['-10% 아래', '-10~-5', '-5~-2', '-2~0', '0~2', '2~5', '5~10', '10%+'], 1);
