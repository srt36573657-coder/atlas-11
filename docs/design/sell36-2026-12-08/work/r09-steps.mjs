// r09 나눠 팔기 — 36단 기록(train 5만 번 · seed 20261208) · 한 단에 하나만 바꿈 · 앞 단에서 남긴 것 위에 쌓음
// 남김 잣대(1 ~ 33단): 맞춘 값 = mean + 0.16 × (cvar5 + 10.5) 가 0.5bp(0.005프로) 넘게 오르면 남김
//   0.16 = 띠(손절)를 깊게 · 얕게 할 때 mean 과 cvar5 가 함께 움직이는 비율(잰 값) — 꼬리 여유 1프로 = mean 0.16프로
// 마지막 단(34 ~ 36): README 잣대 그대로 — train cvar5 ≥ −10.5 (여유 두어 −10.45 안쪽 · 30만 번 train 검증에서 5만 번 값과 같음) 지키며 mean 가장 크게
// 쓰는 법: node work/r09-steps.mjs
import {load, run} from '../engine.mjs';
import {mk} from './r09-mk.mjs';
load();
const LAM = 0.16, CV = -0.105, pc = x => (x * 100).toFixed(2);
const score = x => x.mean + LAM * (x.cvar5 - CV);
const ev = p => run({rule: mk(p), n: 50000, seed: 20261208, split: 'train'}).train;
const G0 = {pw: 1, step: 0.05};
const P = x => +(x * 100).toFixed(2) + '%';
const T0 = c => c.tiers?.[0];                       // 지금 먼저 팔기 칸(없으면 그 단은 그대로 둠)
const tp = (c, patch) => T0(c) ? {...c, tiers: [{...T0(c), ...patch}]} : c;
const gl = (c, patch) => c.glide ? {...c, glide: {...c.glide, ...patch}} : c;
const S = [
  // ── 가 · 맡은 꼴 안에서 파기: 오르면 일부 먼저 · 남은 것은 떨어짐이나 정한 날(0단 = 지금 법 + 5% 오르면 반 먼저)
  ['먼저 팔 몫 반 → 3분의 1', c => tp(c, {f: 0.33})],
  [c => `먼저 팔 때 +${P(T0(c).g)} → +8%`, c => tp(c, {g: 0.08})],
  ['남은 것 정한 날 없앰(40장날까지)', c => ({...c, remDate: null})],
  ['남은 것 떨어짐 5% → 10%', c => ({...c, remTrail: 0.10})],
  ['손절 12% → 8%', c => ({...c, stop: 0.08})],
  ['먼저 팔기 전 정한 날(n) 없앰', c => ({...c, preDate: null})],
  ['먼저 팔기 전 오른 뒤 5% 떨어짐 없앰', c => ({...c, preTrail: null})],
  ['남은 것 떨어짐 없앰(손절만)', c => ({...c, remTrail: null})],
  [c => `먼저 팔 때 +${P(T0(c).g)} → +15%`, c => tp(c, {g: 0.15})],
  [c => `먼저 팔 때를 흔들림 배수로(산 값 + ${+(T0(c).g / 0.03).toFixed(2)}sig · 가운데 회사면 +${P(T0(c).g)})`, c => tp(c, {g: 0, k: T0(c).g / 0.03})],
  ['먼저 팔기를 장 끝 값으로만', c => T0(c) ? {...c, tpJ: 'close'} : c],
  ['오를 때 먼저 팔기 없앰', c => ({...c, tiers: []})],
  [c => `손절 ${P(c.stop)} → 7.8%`, c => ({...c, stop: 0.078})],
  // ── 나 · 나눠 파는 때를 내릴 때로: 계단 → 미끄럼
  ['손절을 계단 둘로(6.5%에 반 · 10%에 나머지)', c => ({...c, stop: 9, ladder: [{l: 0.065, f: 0.5}, {l: 0.10, f: 0.5}]})],
  ['계단을 흔들림에 맞춤(sig 1%p 클 때 0.5%p 얕게)', c => c.ladder ? {...c, ladder: c.ladder.map(s => ({...s, lb: -0.5}))} : c],
  ['계단 → 미끄럼(6%에서 팔기 시작 · 11%에서 다 팖 · 흔들림 맞춤 그대로)', c => ({...c, stop: 9, ladder: null, glide: {...G0, l1: 0.06, l2: 0.11, b1: -0.5, b2: -0.5}})],
  ['미끄럼 띠 5% → 12%', c => gl(c, {l1: 0.05, l2: 0.12})],
  ['미끄럼 띠 4.5% → 13.5%', c => gl(c, {l1: 0.045, l2: 0.135})],
  ['미끄럼 굽이 1 → 0.7(띠 앞쪽에서 덜 팖)', c => gl(c, {pw: 0.7})],
  ['한 걸음 5% → 2%(더 잘게)', c => gl(c, {step: 0.02})],
  ['흔들림 기울기 −0.5 → −1', c => gl(c, {b1: -1, b2: -1})],
  ['흔들림 3% 아래 쪽 기울기 0(큰 쪽만 얕게)', c => c.glide ? gl(c, {b1: 0, b2: 0, b1h: c.glide.b1, b2h: c.glide.b2}) : c],
  ['조각은 10시 1분부터(9시엔 나눠 팔지 않음)', c => gl(c, {jMin: 1})],
  ['조각은 장 끝에만', c => gl(c, {jMin: 7})],
  ['+10% 넘은 뒤 높은 값에서 12~30% 떨어지면 나눠 팔기', c => gl(c, {pa: 0.10, t1: 0.12, t2: 0.30, tk: 0.3})],
  ['흔들림 큰 회사 첫날 9시에 먼저 덜기(sig 4% 넘는 몫)', c => ({...c, early: {s0: 0.04, fmax: 1}})],
  ['미끄럼 위에 오를 때 먼저 팔기(+30%에 5분의 1)', c => ({...c, tiers: [{g: 0.30, f: 0.2}]})],
  ['미끄럼 위에 오를 때 먼저 팔기(+50%에 10분의 3)', c => ({...c, tiers: [{g: 0.50, f: 0.3}]})],
  ['날짜 따라 띠 깊게(하루 0.1%p)', c => gl(c, {td: 0.001})],
  ['어제 시장 −2% 아래면 띠 3%p 깊게', c => gl(c, {mw: {m: -0.02, w: 0.03}})],
  ['+15% 넘은 뒤 산 값까지 내려오면 다 팖', c => ({...c, ratchet: {g: 0.15, l: 0}})],
  ['산 뒤 장 끝 흔들림으로 sig 고쳐 쓰기', c => ({...c, sigUpd: 1})],
  ['39날부터 어제 장 끝보다 0.3sig 오르면 다 팖', c => ({...c, spike: {from: 39, k: 0.3, f: 1}})],
  // ── 다 · 마지막 맞춤(README 잣대 그대로)
  [c => `띠 끝 ${P(c.glide.l2)} → 14%(더 깊게)`, c => gl(c, {l2: 0.14}), 'final'],
  [c => `띠 시작 ${P(c.glide.l1)} → 5%(더 늦게 팔기 시작)`, c => gl(c, {l1: 0.05}), 'final'],
  [c => `띠 ${P(c.glide.l1)}~${P(c.glide.l2)} → 4.25%~13.75%(가운데 그대로 · 넓게)`, c => gl(c, {l1: 0.0425, l2: 0.1375}), 'final'],
];
const b2 = ev({});
console.log(`견줌 · 지금 법 b2 · mean ${pc(b2.mean)} · cvar5 ${pc(b2.cvar5)} · win ${pc(b2.win)} · days ${b2.days.toFixed(2)} · 맞춘 값 ${pc(score(b2))}`);
let cur = {tiers: [{g: 0.05, f: 0.5}]}, cx = ev(cur);
console.log(`0 · 출발 = 지금 법 + 5% 오르면 반 먼저 팔기(남은 것은 오른 뒤 5% 떨어지면 · 정한 날) · mean ${pc(cx.mean)} · cvar5 ${pc(cx.cvar5)} · win ${pc(cx.win)} · days ${cx.days.toFixed(2)} · 출발 · 맞춘 값 ${pc(score(cx))}`);
let i = 0; const rows = [];
for (const [t0, f, kind] of S) {
  i++; const t = typeof t0 === 'function' ? t0(cur) : t0; const cand = f(cur), x = ev(cand);
  let keep, why;
  if (kind === 'final') { keep = x.cvar5 >= -0.1045 && (cx.cvar5 < -0.1045 || x.mean > cx.mean); why = `잣대 ${x.cvar5 >= -0.105 ? '지킴' : '못 지킴'}(여유선 −10.45 ${x.cvar5 >= -0.1045 ? '안' : '밖'})`; }
  else { keep = score(x) > score(cx) + 0.00005; why = `맞춘 값 ${pc(score(cx))} → ${pc(score(x))}`; }
  const line = `${i} · ${t} · mean ${pc(x.mean)} · cvar5 ${pc(x.cvar5)} · win ${pc(x.win)} · days ${x.days.toFixed(2)} · ${keep ? '남김' : '버림'} · ${why}`;
  console.log(line); rows.push({i, t, x: {mean: x.mean, cvar5: x.cvar5, win: x.win, days: x.days, med: x.med, p5: x.p5, why: x.why}, keep, why});
  if (keep) { cur = cand; cx = x; }
}
console.log('마지막 꼴', JSON.stringify(cur));
