// r15 공식 36단 — 엔진(run)으로 train 5만 번 · seed 20261208 · 한 단마다 하나를 바꿈
// 쓰는 법: node work/r15-steps.mjs → work/r15-steps.jsonl (한 줄 = 한 단)
import {load} from '../engine.mjs';
import {measure} from './r15-lab.mjs';
import fs from 'node:fs';
const A6 = {m: 6, side: 'above'};
const SIG1 = [0.11, -1, 0.03, 0.15], SIG2 = [0.105, -0.8, 0.03, 0.15];
export const STEPS = [
  ['장 끝 3일 잇달아 내리면 그날 장 끝에 팖(가설 그대로 · 손절 · 정한 날 없음)', {m: 3}],
  ['잇달아 3일 → 2일', {m: 2}],
  ['잇달아 3일 → 4일', {m: 4}],
  ['날 수 대신 잇달아 내린 폭 합 6프로', {x: 0.06}],
  ['잇달아 3일을 산 값 아래일 때만', {m: 3, side: 'below'}],
  ['잇달아 3일 + 정한 날 9시에 팖', {m: 3, nd: 'open'}],
  ['잇달아 3일 + 손절 12프로(지금 법의 선)', {m: 3, L: 0.12}],
  ['손절 12 → 8프로', {m: 3, L: 0.08}],
  ['손절 8 · 잇달아 3 → 4일', {m: 4, L: 0.08}],
  ['손절 8 · 잇달아 4 → 5일', {m: 5, L: 0.08}],
  ['잇달아 내림 끄고 손절 8만', {L: 0.08}],
  ['잇달아 끄고 손절 7.8', {L: 0.078}],
  ['손절 7.8 + 산 값 위에서 잇달아 6일', {L: 0.078, ...A6}],
  ['산 값 위 잇달아 6 → 5일', {L: 0.078, m: 5, side: 'above'}],
  ['산 값 위 잇달아 6 → 7일', {L: 0.078, m: 7, side: 'above'}],
  ['산 값 위 6일 + 폭 조건(4일 이상 · 내리기 앞보다 6프로)', {L: 0.078, ...A6, x: 0.06, xm: 'start', xs: 4}],
  ['잇달아 대신 최근 6날 가운데 5날 내림', {L: 0.078, wk: 5, ww: 6, side: 'above'}],
  ['잇달아 내림을 시장 뺀 값으로(하루 늦게)', {L: 0.078, ...A6, mx: 'excess'}],
  ['6일 되면 반만 팖', {L: 0.078, ...A6, sfrac: 0.5}],
  ['잇달아 2일 넘게 내리는 중엔 손절 6프로로 좁힘', {L: 0.078, ...A6, Lst: [2, 0.06]}],
  ['잇달아 2일 넘게 내리는 중엔 손절 10프로로 넓힘', {L: 0.078, ...A6, Lst: [2, 0.10]}],
  ['손절이 날마다 좁아짐(9프로에서 하루 0.3프로 · 바닥 6)', {L: 0.09, dL: 0.003, Lmin: 0.06, ...A6}],
  ['정한 날 9시에 산 값 아래면 팖', {L: 0.078, ...A6, nd: 'loss'}],
  ['9시에만 손절선을 10프로로 깊게', {L: 0.078, ...A6, L0: 0.10}],
  ['손절 두 층(장 중 8.5 · 장 끝 7프로)', {L: 0.085, Lc: 0.07, ...A6}],
  ['손절선을 흔들림에 맞춤(11프로 − 1.0 × σ)', {Lsig: SIG1, ...A6}],
  ['흔들림 따라 넓히는 손절선(2.5 × σ)', {Lsig: [0, 2.5, 0.03, 0.2], ...A6}],
  ['흔들림 아주 큰 회사(σ 6프로 이상)는 정한 날 9시에 팖', {Lsig: SIG1, ...A6, nd: 'open', ndSig: 0.06}],
  ['그 문턱 σ 6 → 5.5프로', {Lsig: SIG1, ...A6, nd: 'open', ndSig: 0.055}],
  ['그 문턱 σ 5.5 → 5프로', {Lsig: SIG1, ...A6, nd: 'open', ndSig: 0.05}],
  ['손절선 모양 11 − 1.0σ → 10.5 − 0.8σ', {Lsig: SIG2, ...A6, nd: 'open', ndSig: 0.055}],
  ['손절선 10.5 → 10.7프로(꼬리 여유 쓰기)', {Lsig: [0.107, -0.8, 0.03, 0.15], ...A6, nd: 'open', ndSig: 0.055}],
  ['흔들림 큰 회사의 정한 날 + 2날', {Lsig: SIG2, ...A6, nd: 'open', ndSig: 0.055, nk: 2}],
  ['둘째 층(σ 4.5 ~ 5.5는 정한 날에 손해면 팖)', {Lsig: SIG2, ...A6, nd: 'open', ndSig: 0.055, nd2: [0.045, 'loss']}],
  ['잇달아 6일 팔 때를 장 끝 → 다음 날 9시', {Lsig: SIG2, ...A6, nd: 'open', ndSig: 0.055, when: 'open'}],
  ['마지막 점검: 잇달아 내림을 끄면?', {Lsig: SIG2, nd: 'open', ndSig: 0.055}],
];
if (import.meta.url === `file://${process.argv[1]}`) {
  load(); const out = 'work/r15-steps.jsonl'; fs.writeFileSync(out, '');
  STEPS.forEach(([what, p], k) => {
    const t0 = Date.now(); const r = measure(p, 50000, 'train', 20261208);
    fs.appendFileSync(out, JSON.stringify({step: k + 1, what, p, ...r}) + '\n');
    console.log(String(k + 1).padStart(2), what.padEnd(40), (r.mean * 100).toFixed(2), (r.cvar5 * 100).toFixed(2), (r.win * 100).toFixed(2), r.days, JSON.stringify(r.why), Date.now() - t0 + 'ms');
  });
}
