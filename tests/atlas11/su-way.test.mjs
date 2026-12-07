// 꾀가 회사를 찾는 셈 · 지금 방식 저장(주문 1207-1347 · 사장님 2026-12-07(서울) 13:40 「어떻게 수학적으로 찾는지 각 꾀마다 나열을 해봐 꾀 칸에 말이야 … 지금현재 찾고 있는 방식도 꾀 탭에 지금방식에 저장 시켜줘 왜? 새롭게 만드는 방법이 지금 방법보다 못할수 있기때문이야」 · 13:47 「응」)
//   지금 방식 = scripts/atlas11/next/su21_s36_now.py(12월 7일 s36-v3 그대로 · 고치지 않음) · 화면 site/su/su-way-now.js WAY_NOW(굳힌 값) · 꾀 탭 waySec · 영어판
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {WAY_NOW, wayEq} from '../../site/su/su-way-now.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const src = f => fs.readFileSync(path.join(root, f), 'utf8');
const NEXT = path.join(root, 'scripts/atlas11/next');

test('지금 방식 = su21_s36_now.py 그대로(식 · 꾀마다 식 · 소거 열 가지 · 꾀 뜻 일곱 쪽 · 흉내 내 보기 200번씩 10번)', () => {
  const defs = JSON.parse(execFileSync('python3', [path.join(NEXT, 'su21_s36_now.py'), '--defs'], {cwd: NEXT, encoding: 'utf8'}));
  assert.equal(WAY_NOW.rule, defs.rule); assert.equal(WAY_NOW.rule, 's36-v3'); assert.equal(WAY_NOW.mixRule, defs.mixRule);
  assert.deepEqual(JSON.parse(JSON.stringify(WAY_NOW.eq)), defs.eq); assert.deepEqual(JSON.parse(JSON.stringify(WAY_NOW.mix)), defs.mix);
  const py = JSON.parse(execFileSync('python3', ['-I', '-c', "import sys, json; sys.path.insert(0, '.'); import su21_s36_now as m; print(json.dumps({'k': m.K, 'cut': [c[1] for c in m.CUT], 'angles': [a[1] for a in m.ANGLES], 'mc': {'runs': m.MC_RUNS, 'paths': m.MC_PATHS, 'p': m.MC_P, 'sure': m.MC_SURE, 'hist': m.MC_HIST}}, ensure_ascii=False))"], {cwd: NEXT, encoding: 'utf8'}));
  assert.deepEqual({k: WAY_NOW.k, cut: [...WAY_NOW.cut], angles: [...WAY_NOW.angles], mc: {...WAY_NOW.mc}}, py);
  assert.equal(WAY_NOW.mc.runs * WAY_NOW.mc.paths, 2000, '흉내 내 보기 2천 번');
});

test('굳힘 — 지금 방식은 고치지 않음(12월 7일 저장 · 바꾸면 이 시험이 걸림)', () => {
  assert.equal(WAY_NOW.saved, '2026-12-07');
  assert.equal(crypto.createHash('sha256').update(JSON.stringify(WAY_NOW)).digest('hex'), '3a2db6f3c30fdc135be130c2111469afc9fc8ab093adc097a6ecac8d8513d0f9');
  assert.ok(Object.isFrozen(WAY_NOW) && Object.isFrozen(WAY_NOW.mix) && Object.isFrozen(WAY_NOW.mix.g01) && Object.isFrozen(WAY_NOW.eq.r20));
  assert.ok(src('scripts/atlas11/next/su21_s36_now.py').includes("RULE_ID = 's36-v3'") && src('scripts/atlas11/next/su21_s36_now.py').startsWith('"""지금 방식 저장(주문 1207-1347'));
});

test('점수 식 글 — 더하면 + · 빼면 − · 이름 = 식 이름 · 서른여섯 모두', () => {
  assert.equal(wayEq(WAY_NOW, 'g01'), '점수 = 한 달 오름 − 한 달 흔들림 − 들뜸');
  assert.equal(wayEq(WAY_NOW, 'g05'), '점수 = 시장 내린 날 + 기억');
  assert.equal(wayEq(WAY_NOW, 'g09'), '점수 = − 시장 닮음 − 들뜸');
  assert.equal(wayEq(WAY_NOW, 'g99'), null);
  for (let i = 1; i <= 36; i++) { const k = 'g' + String(i).padStart(2, '0'), t = wayEq(WAY_NOW, k); assert.ok(t && /^점수 = /.test(t) && !/[%A-Za-z]/.test(t), k + ' ' + t); }
});

test('꾀 탭 — 「여러 꾀가 고른 회사 보기」 바로 아래 칸 · 걸음 넷 · 꾀마다 식 서랍 · 글 17 · 영어판 한국어 0', async () => {
  const k = src('site/su/su-sonja-kkoe.js'), css = src('site/su/su-sonja.css');
  assert.ok(k.includes("import {WAY_NOW, wayEq} from '/su/su-way-now.js';") && k.includes("    h('section', {class: 'sj-sec sj-pkin'}, goLink('#/o', '여러 꾀가 고른 회사 보기')), // 주문 1120-0950\n    waySec(g),"));
  const seg = k.slice(k.indexOf('export const WAY_T'), k.indexOf('export async function vKkoeAll'));
  assert.ok(!/style\s*[:=]/.test(seg), '인라인 꾸밈 0');
  for (const c of ['.sj-kwh span', 'ol.sj-kwst li', '.sj-kwsn', '.sj-kwn', '.sj-kwf']) assert.match(css, new RegExp(c.replace(/[.]/g, '\\.') + '[^{]*\\{[^}]*font-size: 1\\.0625rem'), c);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'su-way-en-'));
  for (const f of ['su-en.js', 'su-en-dict.js']) fs.writeFileSync(path.join(dir, f), src('site/su/' + f).replace(/from '\/su\//g, "from './"));
  const {enText} = await import(pathToFileURL(path.join(dir, 'su-en.js')).href);
  const T = ['꾀가 회사를 찾는 셈', '365곳 가운데 꾀마다 이렇게 찾아요. 이 셈을 「지금 방식」으로 저장했어요.', '지금 방식', '12월 7일에 저장했어요', '찾는 법', '셈', '소거 열 가지로 믿을 만한 값만 남겨요.', '꾀 뜻을 일곱 쪽에서 맞대 봐요.',
    '흉내 내 보기를 2천 번 해서 우연이 아닌지 봐요.', '꾀 점수가 높은 곳부터 일곱 곳까지 골라요.', '점수 식의 이름은 365곳 안 차례예요. 더하면 클수록, 빼면 작을수록 점수가 높아요.', '새 방식이 더 못하면 이 방식으로 되돌릴 수 있어요.', '꾀마다 점수 식 서른여섯 보기'];
  for (let i = 1; i <= 36; i++) T.push(wayEq(WAY_NOW, 'g' + String(i).padStart(2, '0')));
  for (const t of T) { const e = enText(t); assert.ok(e !== t && !/[가-힣]/.test(e), t + ' → ' + e); }
  assert.equal(enText('점수 = 한 달 오름 − 한 달 흔들림 − 들뜸'), 'Score = 1-month rise − 1-month swings − jumps');
});
