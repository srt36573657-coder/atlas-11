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
  assert.ok(k.includes("import {WAY_NOW, wayEq} from '/su/su-way-now.js';") && k.includes("    h('section', {class: 'sj-sec sj-pkin'}, goLink('#/o', '여러 꾀가 고른 회사 보기')), // 주문 1120-0950\n    waySec(g, G36, D),"));
  const seg = k.slice(k.indexOf('export const WAY_T'), k.indexOf('export async function vKkoeAll'));
  assert.ok(!/style\s*[:=]/.test(seg), '인라인 꾸밈 0');
  for (const c of ['.sj-kwh span', 'ol.sj-kwst li', '.sj-kwsn', '.sj-kwn', '.sj-kwf']) assert.match(css, new RegExp(c.replace(/[.]/g, '\\.') + '[^{]*\\{[^}]*font-size: 1\\.0625rem'), c);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'su-way-en-'));
  for (const f of ['su-en.js', 'su-en-dict.js']) fs.writeFileSync(path.join(dir, f), src('site/su/' + f).replace(/from '\/su\//g, "from './"));
  const {enText} = await import(pathToFileURL(path.join(dir, 'su-en.js')).href);
  const T = ['꾀가 회사를 찾는 셈', '365곳 가운데 꾀마다 이렇게 찾아요. 이제 새 방식으로 사요. 지금 방식도 저장해 두고 견줘요.', '지금 방식', '새 방식', '지금 이 셈으로 사요', '지난 기록으로 200만 번 시험해서 꾀마다 셈을 골랐어요.',
    '2024년 5월 24일부터 2026년 9월 23일까지의 기록이에요.', '31가지 가운데 19가지는 셈을 바꿨어요. 12가지는 지금 셈이 더 나아 그대로예요.', '사고판 양으로 고르는 다섯 꾀는 지난 기록에 사고판 양이 없어 그대로예요.',
    '오늘 두 방식이 함께 고른 회사는 80곳이에요. 새 방식만 고른 곳은 40곳, 지금 방식만 고른 곳은 30곳이에요.', '셈을 바꿨어요', '그대로예요', '새 방식 — 점수 = 한 달 오름 ×89 − 한 달 흔들림 ×1 − 들뜸 ×10', '지금 방식 — 점수 = 시장 내린 날 + 기억', '12월 7일에 저장했어요', '찾는 법', '셈', '소거 열 가지로 믿을 만한 값만 남겨요.', '꾀 뜻을 일곱 쪽에서 맞대 봐요.',
    '흉내 내 보기를 2천 번 해서 우연이 아닌지 봐요.', '꾀 점수가 높은 곳부터 일곱 곳까지 골라요.', '점수 식의 이름은 365곳 안 차례예요. 더하면 클수록, 빼면 작을수록 점수가 높아요.', '새 방식이 더 못하면 이 방식으로 되돌릴 수 있어요.', '꾀마다 점수 식 서른여섯 보기'];
  for (let i = 1; i <= 36; i++) T.push(wayEq(WAY_NOW, 'g' + String(i).padStart(2, '0')));
  for (const t of T) { const e = enText(t); assert.ok(e !== t && !/[가-힣]/.test(e), t + ' → ' + e); }
  assert.equal(enText('점수 = 한 달 오름 − 한 달 흔들림 − 들뜸'), 'Score = 1-month rise − 1-month swings − jumps');
});

test('새 방식(주문 1207-1347) — 배운 셈 파일 200만 번 · 지금 식을 앞에 그대로 · 안 바뀐 꾀는 같은 무게 · 화면 식 글 · 오늘 두 방식 견줌', async () => {
  const L = JSON.parse(src('scripts/atlas11/next/su21_s36_learn.json'));
  assert.ok(L.schema === 'su21-s36-learn-1' && L.total === 2000000 && L.boot * L.cands === 2000000 && L.now === 's36-v3');
  assert.deepEqual(L.vol.sort(), ['g08', 'g13', 'g19', 'g29', 'g32']);
  for (const [k, r] of Object.entries(L.kinds)) {
    const base = WAY_NOW.mix[k].map(([e, d]) => e + d);
    assert.deepEqual(r.terms.slice(0, base.length).map(([e, d]) => e + d), base, k + ' 지금 식을 앞에 그대로');
    if (r.from === 'learned') assert.ok(r.new.test > r.now.test && r.new.train > r.now.train && r.new.win >= 0.9 && r.terms.length <= base.length + 1, k + ' 배운 셈은 맞대 보는 날에도 나음');
    else assert.ok(r.terms.every(([, , w]) => Math.abs(w - 1 / r.terms.length) < 1e-3), k + ' 그대로 = 같은 무게');
  }
  const py = execFileSync('python3', ['-I', path.join(NEXT, 'su21_learn.py'), '--selftest'], {cwd: NEXT, encoding: 'utf8'}); assert.match(py, /selftest ok/);
  const k = src('site/su/su-sonja-kkoe.js'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'su-way-new-'));
  const body = k.slice(k.indexOf('export const wayEqW'), k.indexOf('function waySec('));
  fs.writeFileSync(path.join(dir, 'w.mjs'), 'import {EQ36} from ' + JSON.stringify(pathToFileURL(path.join(root, 'site/su/su-sonja-36.js')).href) + ';\n' + body);
  const {wayEqW, wayCmp} = await import(pathToFileURL(path.join(dir, 'w.mjs')).href);
  assert.equal(wayEqW([['r20', 1, 0.8896], ['v20', -1, 0.0091], ['jump', -1, 0.1013]]), '점수 = 한 달 오름 ×89 − 한 달 흔들림 ×1 − 들뜸 ×10');
  assert.equal(wayEqW([['xw', 1, 0.5], ['mem', 1, 0.5]]), '점수 = 시장 내린 날 + 기억', '같은 무게면 무게 없이');
  assert.deepEqual(wayCmp({lists: {g01: [{code: 'A'}, {code: 'B'}], g02: [{code: 'C'}]}, wayNow: {rule: 's36-v3', lists: {g01: ['A'], g02: ['D', 'E']}}}), {both: 1, onlyNew: 2, onlyNow: 2});
  assert.equal(wayCmp({lists: {}}), null); assert.equal(wayCmp({lists: {}, wayNow: {rule: 's36-v4', lists: {}}}), null);
  const py21 = src('scripts/atlas11/next/su21.py');
  assert.ok(py21.includes('import su21_s36_now as S36N') && py21.includes("'wayNow': {'rule': S36N.RULE_ID, 'lists': {k: list(L) for k, L in S36W['lists'].items()}} if S36W else None"), '지금 방식도 날마다 따로 고름');
});

