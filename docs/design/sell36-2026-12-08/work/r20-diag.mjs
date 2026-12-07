// r20 미리 보기(train 만 · 엔진으로만) — 안 파는 법으로 40날 장 끝 값을 모아,
// 「d날 장 끝에 산 값보다 몇 프로인가」 칸마다 그 뒤 40날까지 고른 오름(앞날 흐름)을 잰다.
// 앞날 흐름이 내린 칸에서 더 나쁘면(이어짐) → 날이 갈수록 좁히는 손절선이 맞고, 더 좋으면(되돌림) → 넓게 두는 쪽이 맞다.
import {load, run} from '../engine.mjs';
load();
const got = [];
const cap = {meta: {id: 'diag'}, init(c) { got.push(c); }, see() { return null; }};
run({rule: cap, n: 50000, seed: 20261208, split: 'train'});
const days = [1, 2, 3, 5, 8, 12, 16, 20, 25, 30];
const edges = [-1, -0.15, -0.10, -0.07, -0.04, -0.02, 0, 0.02, 0.04, 0.07, 0.10, 0.15, 9];
console.log('칸 = d날 장 끝 산 값 대비 · 값 = (그 뒤 40날까지 오름 고른 값 %, 칸 몫 %)');
console.log('d   ' + edges.slice(0, -1).map((e, i) => `${(e * 100).toFixed(0)}~${(edges[i + 1] * 100).toFixed(0)}`.padStart(12)).join(''));
for (const d of days) {
  const S = edges.slice(0, -1).map(() => [0, 0]);
  for (const c of got) {
    const x = c.closes[d] / c.buy - 1, f = c.closes[40] / c.closes[d] - 1;
    for (let b = 0; b < edges.length - 1; b++) if (x >= edges[b] && x < edges[b + 1]) { S[b][0] += f; S[b][1]++; break; }
  }
  console.log(String(d).padEnd(4) + S.map(([s, n]) => (n ? `${(s / n * 100).toFixed(2)}(${(n / got.length * 100).toFixed(1)})` : '-').padStart(12)).join(''));
}
// 하루당 앞날 흐름(남은 날로 나눔)
console.log('\n하루당 앞날 흐름(% / 남은 날) — 칸별');
for (const d of days) {
  const S = edges.slice(0, -1).map(() => [0, 0]);
  for (const c of got) {
    const x = c.closes[d] / c.buy - 1, f = Math.log(c.closes[40] / c.closes[d]) / (40 - d);
    for (let b = 0; b < edges.length - 1; b++) if (x >= edges[b] && x < edges[b + 1]) { S[b][0] += f; S[b][1]++; break; }
  }
  console.log(String(d).padEnd(4) + S.map(([s, n]) => (n > 200 ? (s / n * 100).toFixed(3) : '-').padStart(12)).join(''));
}
// σ 나눔
const sg = got.map(c => c.sig).sort((a, b) => a - b);
console.log('\nσ(하루 흔들림) 나눔: p10', sg[5000].toFixed(4), 'p50', sg[25000].toFixed(4), 'p90', sg[45000].toFixed(4));
// 처음 며칠 안에 −x% 에 닿은(장 끝 기준) 몫
for (const x of [0.06, 0.08, 0.10]) {
  const r = [2, 5, 10, 20, 40].map(D => { let k = 0; for (const c of got) { for (let d = 1; d <= D; d++) if (c.closes[d] <= c.buy * (1 - x)) { k++; break; } } return (k / got.length * 100).toFixed(1); });
  console.log(`장 끝이 −${x * 100}% 아래로 간 적 있는 몫(2·5·10·20·40날 안):`, r.join(' / '));
}
