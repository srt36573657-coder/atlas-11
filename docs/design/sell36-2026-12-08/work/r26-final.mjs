// r26 — 마지막 꼴(31단)을 rules/r26.mjs 로 굳힘 · 표 숫자는 31단 표 그대로(train 길로만 셈) · 굳힌 뒤 31단 파일과 같은 결과인지 견줌
import * as L from './r26-lib.mjs';
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath, pathToFileURL} from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '..');
const {P, tab: t0} = JSON.parse(fs.readFileSync(path.join(HERE, 'r26-s31.tab.json'), 'utf8')), tab = Float64Array.from(t0, x => (x == null ? NaN : x));
const meta = {
  id: 'r26', name: '남은 기대값 표',
  idea: '칸마다 「더 들고 있으면 얼마나 더 벌까」를 적어 두고, 그 값이 손해인 칸에 닿으면 판다',
  params: {...P, method: '날마다 거꾸로 귀납(Longstaff–Schwartz) · 칸 값 = train 길 40만 개 평균', fitSeeds: [1048576, 3145728, 4194304, 5242880], step: 31},
};
const note = [
  '36단 가운데 31단 꼴(잣대 −10.5 를 지킨 것 가운데 train 5만 번 평균이 가장 큼: 2.27프로 · 꼬리 −10.43)',
  '표 T 칸 = 며칠째 40 × 번 몫 11(−8 · −6 · −4 · −2 · 0 · 3 · 6 · 10 · 15 · 25프로 경계) × 고점에서 내려온 몫 5(−2 · −5 · −9 · −14프로)',
  '        × 때 3(9시 · 10시~3시 · 장 끝) × 흔들림 10(2 · 2.5 · … · 6프로) = 66,000칸 · 칸 값 단위 = 프로',
  '칸 값은 train 길(씨앗 1048576 · 3145728 · 4194304 · 5242880 각 10만)로만 셈 — 마지막 날부터 거꾸로, 그 뒤 법을 따라갈 때 남은 1몫이 더 받는 값의 평균',
  '길이 200 보다 적은 칸은 같은 날 · 번 몫 · 때 · 흔들림의 이웃(내려온 몫) 평균 쪽으로 당겨 채움(n0 = 300) · 그래도 모르면 null(들고 감)',
  '손절 비탈: 가운데 = 9.1프로 − 0.5 × (흔들림 − 3프로) · 그보다 4프로 위에서 조금씩 팔기 시작해 4프로 아래면 다 팖 · 흔들림 6프로 넘는 회사는 산 다음 날 9시에 다 팖',
  '표 값이 −0.2프로 아래인 칸에 닿으면 남은 것을 모두 판다 · 어디에도 안 걸리면 40장날 장 끝(엔진이 팖)',
].join('\n');
const out = path.join(ROOT, 'rules', 'r26.mjs');
fs.writeFileSync(out, L.ruleSourceR(P, tab, meta, note));
const S = L.loadSet(2097152, 60000);
const a = L.evalRule(S, await import(pathToFileURL(out).href)), b = L.evalRule(S, await import(pathToFileURL(path.join(HERE, 'r26-s31.mjs')).href));
console.log('rules/r26.mjs', L.fmt(a)); console.log('work/r26-s31 ', L.fmt(b)); console.log('same mean', a.mean === b.mean, 'size', (fs.statSync(out).size / 1024).toFixed(1) + 'KB');
