// 손자병법 주식 격언 열 가지 시험(주문 1120-2116 · 사장님 2026-11-20(마카오) 21:16 「… 첫 페이지에 멋지게 나열해봐」 · 23:14 「이게 아니야 돌이를 만들때 주식을 하는 명언이 있던 걸로 기억해 … 글을 그 수채화 위에 글을 찾아서 올려」)
//   site/su/su-mind-core.js — 사장님 2026-10-16 「아틀란스 주식 격언 열 가지」 = 돌이 첫 화면 편지 site/next/app.js HELLO_MSG(제목 「손자병법 주식 격언 열 가지」 + 열 줄) 글자 그대로
//   첫 쪽(su-sonja.js mindSec) = 꾀 칸 다음 · 자세히 앞 · 산수 수채화(su-bg.svg)를 깐 족자 · 격언은 남의 글 표시(data-proper)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

import {MIND10, MIND_LINES, MIND_TITLE, MIND_RULE, MIND_SRC, MIND_SUN_SRC, pianSay} from '../../site/su/su-mind-core.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const HELLO = JSON.parse(/const HELLO_MSG = (\[[^\]]*\]);/.exec(read('site/next/app.js'))[1].replace(/'/g, '"'));

test('사장님 원래 글(MIND_SRC) = 돌이 첫 화면 편지(app.js HELLO_MSG) 글자 그대로 · 화면 글 = 초등학생 말(주문 1129-1340)', () => {
  assert.equal(MIND_RULE, 'gyeok10-v1');
  assert.equal(HELLO.length, 11);
  assert.equal(MIND_SRC.title, HELLO[0]);
  assert.deepEqual([...MIND_SRC.lines], HELLO.slice(1));
  assert.equal(MIND_TITLE, '손자병법 주식 속담 열 가지', '화면 제목 — 격언 → 주식 속담(쉬운 말 사전)');
  assert.equal(MIND_LINES.length, 10);
  MIND_LINES.forEach((t, i) => { assert.ok(t.startsWith((i + 1) + '. '), t); for (const x of t.replace(/^\d+\. /, '').split(/(?<=\.)\s/)) assert.ok(x.replace(/\s/g, '').length <= 30, '한 문장 30자 안 — ' + x); });
  const atlas = read('site/atlas/atlas.js'), old = JSON.parse(/const HELLO_MSG = (\[[^\]]*\]);/.exec(atlas)[1].replace(/'/g, '"'));
  assert.equal(old[0], '아틀란스 주식 격언 열 가지', '사장님 2026-10-16 첫 글 제목');
  assert.deepEqual(old.slice(1), HELLO.slice(1), '열 줄은 첫 글과 같음');
});

test('줄마다 번호 · 격언 · 풀이로 나눠도 글자가 그대로', () => {
  assert.equal(MIND10.length, 10);
  assert.deepEqual(MIND10.map(m => m.n), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  MIND10.forEach((m, i) => { assert.ok(m.say && m.more); assert.equal(m.n + '. ' + m.say + ' ' + m.more, MIND_LINES[i]); });
  assert.ok(Object.isFrozen(MIND10) && MIND10.every(m => Object.isFrozen(m)) && Object.isFrozen(MIND_LINES));
});

test('첫 쪽 — 첫 화면 맨 위(표지보다 위 · 23:21 「맨 위에 두어라」) · 수채화 족자 · 격언은 남의 글 표시 · 쪽 글에 쓰지 않을 말 0', async () => {
  const sj = read('site/su/su-sonja.js');
  assert.ok(sj.includes("import {MIND10, MIND_TITLE, MIND_RULE} from '/su/su-mind-core.js';"));
  assert.ok(/mind\.before\(jHead\(dd\), kk, jStop\(.*?\), mktLine\(T\)\);\s*mind\.after\(h\('p', \{class: 'sj-jend'/.test(sj) && sj.includes('for (const e of [...main.children]) if (e !== mind) e.remove();') && sj.includes("if (!main.querySelector(':scope > section.sj-mind')) main.prepend(mindSec());"), '첫 쪽 차례(주문 1130-1243 사장님 13:23 「어 맞아」) — 오늘 → 그림 카드(오늘의 꾀) → 사기 전에 멈춤 → 지금 시장 → 격언 → 「오늘은 여기까지」(옛 1129-1955 — 오늘 → 사기 전에 멈춤 → 지금 시장 → 격언 → 오늘의 꾀) · 먼저 칠한 판이 없으면 격언을 붙임');
  const html = read('site/su/index.html'), at = html.indexOf('<main class="sj-page sj-pre" data-page="sonja" data-wait="">'), jh = html.indexOf('<section class="sj-sec sj-jh"'), ms = html.indexOf('<section class="sj-sec sj-mind"'), cv = html.indexOf('sj-cover');
  assert.ok(at >= 0 && jh > at && ms > jh && cv < 0 && !html.includes('class="sj-art"') && !html.includes('su-sonja-hero'), 'index.html 먼저 칠함 — main 안 「오늘」 머리 → 격언 족자 · 표지(붓 글씨 그림 · 그 그림 미리 받기) 0(주문 1129-1955)');
  const shell = /export function sonjaShell\(root = null\) \{[\s\S]*?\n\}/.exec(read('site/su/su-sonja-top.js'))?.[0] ?? '';
  assert.ok(shell.includes("main.querySelector(':scope > section.sj-jh')") && !shell.includes('img.sj-art'), '먼저 칠한 판은 「오늘」 머리(section.sj-jh)로 알아봄 — 표지 그림으로 알아보지 않음(주문 1129-1955)');
  const pre = html.slice(ms, html.indexOf('</section>', ms));
  const said = [...pre.matchAll(/<b class="sj-gkm">([^<]+)<\/b><span class="sj-gkx">([^<]+)<\/span>/g)].map(m => m[1] + ' ' + m[2]);
  assert.deepEqual(said, MIND10.map(m => m.say + ' ' + m.more), '먼저 칠한 글 = 화면 글(su-mind-core.js MIND_LINES) 그대로');
  assert.ok(pre.includes('<span class="sj-brush">' + MIND_TITLE + '</span>') && pre.includes('data-proper=""') && pre.includes('data-rule="' + MIND_RULE + '"'));
  const fn = /function mindSec\(\) \{[\s\S]*?\n\}/.exec(sj)?.[0] ?? '';
  assert.ok(fn.includes("h('p', {class: 'sj-gkt', 'data-proper': ''}"), '격언은 남의 글 표시(data-proper)');
  assert.ok(!/href:/.test(fn), '고리 0');
  const {screenHits, ruinHits} = await import('../../site/next/words.js');
  const texts = [...fn.matchAll(/'([^'\n]*[가-힣][^'\n]*)'/g)].map(m => m[1]);
  assert.deepEqual(texts.flatMap(s => [...screenHits(s), ...ruinHits(s).map(x => x.word)]), [], '쪽 글(격언 밖)에 쓰지 않을 말 0');
  assert.ok(!/\.innerHTML\b|['"]style['"]/.test(fn), '보안 규칙');
  const css = read('site/su/su-sonja.css');
  assert.ok(/#su \.sj-mind \.sj-gkh::before \{[^}]*url\(\/su\/su-bg\.svg\)/.test(css) && /#su \.sj-mind \.sj-gk \{[^}]*isolation: isolate/.test(css), '산수 수채화(su-bg.svg)를 깐 족자(덧칠 칸 — 가장 큰 칠함이 그림을 기다리지 않음)');
  assert.ok(/#su \.sj-mind \.sj-gkm \{[^}]*font-size: 1\.3125rem/.test(css) && /#su \.sj-mind \.sj-gkx \{[^}]*font-size: 1\.0625rem/.test(css), '격언 21 · 풀이 17');
  assert.ok(!/sj-jg|sj-js\b/.test(css), '앞 판 대나무 조각 꾸밈 지움');
});

test('격언마다 맞는 손자병법 말씀(00:19 「그래 그렇게도 하고」) — 열 개 · 편 이름 · 한자 0 · 쓰지 않을 말 0 · 먼저 칠한 글과 같음', async () => {
  const {MIND_SUN} = await import('../../site/su/su-mind-core.js');
  assert.equal(MIND_SUN.length, 10);
  const {screenHits, ruinHits} = await import('../../site/next/words.js');
  for (const [pian, quote] of MIND_SUN) {
    assert.match(pian, /^\S+편$/);
    assert.ok(quote.length >= 6 && /[.다]$/.test(quote) && !/[一-鿿]/.test(quote + pian), quote);
    assert.deepEqual([...screenHits(quote), ...ruinHits(quote).map(x => x.word)], [], quote);
  }
  assert.deepEqual(MIND10.map(m => [m.pian, m.quote]), MIND_SUN.map(x => [...x]));
  const sun = read('scripts/atlas11/next/su21_sun.py');
  for (const q of ['움직이지 않을 때는 산처럼 버틴다.', '이김은 알아볼 수 있어도, 억지로 만들 수는 없다.', '잘 싸우는 사람은 지지 않을 자리에 먼저 선다.']) assert.ok(sun.includes(q), '첫 쪽 땅 · 꾀 차례 말씀과 같은 풀이 — ' + q);
  const html = read('site/su/index.html');
  const pre = [...html.matchAll(/<blockquote class="sj-gkq"><p>「([^」]+)」<\/p><cite>([^<]+)<\/cite><\/blockquote>/g)].map(m => [m[2], m[1]]);
  assert.deepEqual(pre, MIND_SUN.map(([p, q]) => [pianSay(p), q]), '먼저 칠한 글(index.html)의 말씀 = su-mind-core.js · 밑 줄 「손자병법 N편 말을 쉽게 풀었어요」(주문 1129-1340)');
  assert.deepEqual(MIND_SUN.map(x => pianSay(x[0])), ['손자병법 3편 말을 쉽게 풀었어요', '손자병법 4편 말을 쉽게 풀었어요', '손자병법 8편 말을 쉽게 풀었어요', '손자병법 7편 말을 쉽게 풀었어요', '손자병법 3편 말을 쉽게 풀었어요', '손자병법 9편 말을 쉽게 풀었어요', '손자병법 9편 말을 쉽게 풀었어요', '손자병법 7편 말을 쉽게 풀었어요', '손자병법 5편 말을 쉽게 풀었어요', '손자병법 4편 말을 쉽게 풀었어요'], '편 이름 → 숫자');
  assert.deepEqual(MIND_SUN_SRC.map(x => x[0]), MIND_SUN.map(x => x[0]), '원래 풀이(MIND_SUN_SRC)와 같은 편');
  assert.ok(!html.includes('su-bamboo') && !read('site/su/su-sonja.js').includes('bambooArt'), '대나무 숲 지움(00:19 「이 사진에 대나무 지워주고」)');
});
