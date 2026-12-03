// 큐피트 쪽 js 설명 빼기(scripts/atlas11/next/slim_js.mjs · 주문 1114-1306 「속도를 3배 빠르게 해」) — 글 · 셈은 한 글자도 안 바뀜
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import os from 'node:os';
import {slimJs, slimCss, sameCss, slimDir} from '../../scripts/atlas11/next/slim_js.mjs';
import {root} from './helpers.mjs';

test('설명만 뺌 — 따옴표 · 여러 줄 글 · ${ } · 정규식 안의 // · /* */ 는 그대로', () => {
  const src = [
    '// 머리 설명', 'const u = "https://a.b/c"; // 끝 설명', "const v = 'x // y /* z */';", '/* 덩이', '   설명 */', 'const t = `줄1 // 글', '', '// 글 안 줄', '${a /* 식 안 */ + 1}`;',
    'const r = /https?:\\/\\//g; // 정규식 뒤', 'const q = a / b / c; // 나눗셈', 'const k = /[/]/.test(s);', '/*! 남김 */', 'f(); /* 한 줄 덩이 */ g();', ''].join('\n');
  const {code, cut} = slimJs(src);
  assert.ok(code.includes('const u = "https://a.b/c";') && !code.includes('끝 설명') && !code.includes('머리 설명') && !code.includes('덩이'));
  assert.ok(code.includes("const v = 'x // y /* z */';"), '따옴표 안');
  assert.ok(code.includes('`줄1 // 글\n\n// 글 안 줄\n${a /* 식 안 */ + 1}`'), '여러 줄 글 · 빈 줄 · ${ } 안은 그대로');
  assert.ok(code.includes('const r = /https?:\\/\\//g; // 정규식 뒤'), '정규식이 든 줄은 설명도 남김(헷갈리지 않게)');
  assert.ok(code.includes('const q = a / b / c;') && !code.includes('나눗셈'), '나눗셈 줄 설명은 뺌');
  assert.ok(code.includes('const k = /[/]/.test(s);') && code.includes('/*! 남김 */') && code.includes('f();  g();'));
  assert.ok(cut >= 5);
});

test('site/su 의 js 모두 — 뺀 뒤 뼈대(문법 나무)가 원본과 같음 · 줄어듦', t => {
  let acorn = null; for (const base of [root + '/', '/opt/node-tools/']) { try { acorn = createRequire(base)('acorn'); break; } catch {} }
  if (!acorn) return t.skip('acorn 없음');
  const strip = n => (Array.isArray(n) ? n.map(strip) : n && typeof n === 'object' ? Object.fromEntries(Object.entries(n).filter(([k]) => !['start', 'end', 'loc', 'range', 'raw'].includes(k)).map(([k, v]) => [k, strip(v)])) : n);
  const dir = path.join(root, 'site/su'); let n = 0, saved = 0;
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.js'))) {
    const src = fs.readFileSync(path.join(dir, f), 'utf8'), {code} = slimJs(src);
    const P = s => strip(acorn.parse(s, {ecmaVersion: 'latest', sourceType: 'module'}));
    assert.deepEqual(P(code), P(src), f + ' — 뼈대가 바뀜');
    n++; saved += src.length - code.length;
  }
  assert.ok(n >= 12 && saved > 0, `파일 ${n} · 줄어든 글자 ${saved}`); // 화면에 안 쓰는 옛 파일 열둘을 지움(주문 1116-1846 「어 지워」) — 남은 js 열다섯
});

// 꾸밈(css)도 설명만 뺌(주문 1204-0557 — 느린 4G 첫 화면 검사 2.5초 줄 · su-sonja.css 320KB 가운데 설명 약 50KB) — 규칙은 한 글자도 안 바뀜
test('꾸밈 설명만 뺌 — 따옴표 글 · url( ) 안 /* 는 그대로(그런 파일은 원본 그대로 두게 risky) · 두 낱말 사이는 빈칸 · /*! 남김 · 설명만 있던 줄은 뺌', () => {
  const r = slimCss('a{margin:0/**/auto}/* x */\n\nb{color:blue} /* 끝 */\n/*! keep */\nc{color:red}\n');
  assert.equal(r.code, 'a{margin:0 auto}\nb{color:blue}\n/*! keep */\nc{color:red}\n'); assert.equal(r.cut, 3); assert.equal(r.risky, false);
  const q = slimCss('b{content:"/* 글 */";background:url(a/*b.png)}/* x */');
  assert.ok(q.code.includes('content:"/* 글 */"') && q.code.includes('url(a/*b.png)') && q.risky, '따옴표 · url 안');
  assert.ok(sameCss('a { color : red } /* x */', 'a{color:red}') && !sameCss('a{color:red}', 'a{color:blue}') && !sameCss('a{b:c}', 'a{b:c;}'));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'slim-css-'));
  fs.writeFileSync(path.join(dir, 'ok.css'), '/* 머리 */\na{color:red}\n'); fs.writeFileSync(path.join(dir, 'risky.css'), 'a{content:"/*"} /* x */\n');
  const d = slimDir(dir); assert.equal(fs.readFileSync(path.join(dir, 'ok.css'), 'utf8'), 'a{color:red}\n'); assert.equal(fs.readFileSync(path.join(dir, 'risky.css'), 'utf8'), 'a{content:"/*"} /* x */\n');
  assert.ok(d.kept.includes('risky.css') && d.files === 1);
  fs.rmSync(dir, {recursive: true, force: true});
});

test('site/su 의 꾸밈 모두 — 뺀 뒤 규칙(css-tree 로 다시 쓴 글)이 원본과 같음 · 따옴표 · url 안 /* 없음 · 줄어듦', t => {
  let csstree = null; for (const base of [root + '/', '/opt/node-tools/']) { try { csstree = createRequire(base)('css-tree'); break; } catch {} }
  const dir = path.join(root, 'site/su'); let n = 0, saved = 0;
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.css'))) {
    const src = fs.readFileSync(path.join(dir, f), 'utf8'), {code, risky} = slimCss(src);
    assert.ok(!risky && sameCss(src, code), f + ' — 따옴표 · url 안 /* 또는 뼈대가 다름');
    if (csstree) assert.equal(csstree.generate(csstree.parse(code)), csstree.generate(csstree.parse(src)), f + ' — 규칙이 바뀜');
    n++; saved += Buffer.byteLength(src) - Buffer.byteLength(code);
  }
  assert.ok(n >= 1 && saved > 40000, `파일 ${n} · 줄어든 바이트 ${saved}`);
  if (!csstree) t.diagnostic('css-tree 없음 — 뼈대 맞대기만');
});
