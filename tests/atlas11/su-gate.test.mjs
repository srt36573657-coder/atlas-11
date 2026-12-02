// 첫 화면 비번 칸(주문 1203-0611 · 사장님 2026-12-03(서울) 06:11 「첫화면에 비번을 설정해 … 그래서 비번 입력하는 칸을 만들어 놓아라」 · 06:14 「응」)
//   su-gate.js — 지문(SHA-256)만 적음 · 비번은 어디에도 적지 않음 · 한 번 넣은 휴대폰은 다시 묻지 않음 · 자동 검사 브라우저는 ?sjgate=1 일 때만
//   화면 검사 check_su 66(잠김 · 틀린 비번 · 맞는 비번 · 다시 열기 · 다른 쪽 · 영어판)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const src = f => fs.readFileSync(path.join(root, f), 'utf8');
const GS = src('site/su/su-gate.js');
const SALT = (/SALT = '([^']+)'/.exec(GS) ?? [])[1], HASH = (/HASH = '([0-9a-f]{64})'/.exec(GS) ?? [])[1];
const node = s => createHash('sha256').update(s, 'utf8').digest('hex');
const findPin = () => { for (let len = 4; len <= 6; len++) for (let n = 0; n < 10 ** len; n++) { const t = String(n).padStart(len, '0'); if (node(SALT + t) === HASH) return t; } return null; };

test('화면의 SHA-256 셈 = node crypto(빈 글 · 한글 · 블록 경계 55 · 56 · 64 · 긴 글)', () => {
  const body = /function sha256\(s\) \{[\s\S]*?\n {2}\}/.exec(GS)?.[0];
  assert.ok(body, 'sha256 함수');
  const sha256 = new Function(body + '\nreturn sha256;')();
  for (const s of ['', 'a', 'abc', '손자병법', '비번', 'x'.repeat(55), 'x'.repeat(56), 'y'.repeat(64), 'z'.repeat(119), '한'.repeat(40), SALT + '0000', SALT + '123456']) assert.equal(sha256(s), node(s), JSON.stringify(s.slice(0, 20)) + ' 길이 ' + s.length);
});

test('지문에 맞는 비번은 하나 · 그 수는 화면 파일 · 검사 · 시험 어디에도 적혀 있지 않음', () => {
  assert.ok(SALT && HASH, 'SALT · HASH');
  const pin = findPin();
  assert.ok(pin, '지문에 맞는 비번이 있음');
  const bare = new RegExp('(^|[^0-9a-f])' + pin + '([^0-9]|$)');
  for (const f of ['site/su/su-gate.js', 'site/su/index.html', 'site/su/su-sonja.css', 'scripts/atlas11/next/check_su.mjs', 'tests/atlas11/su-gate.test.mjs']) {
    const t = src(f).split(HASH).join('');
    assert.ok(!bare.test(t), f + ' — 비번 숫자 0');
  }
  assert.ok(GS.includes("MARK = HASH.slice(0, 12)") && GS.includes("KEY = 'su-gate'"), '이 휴대폰 기억 = 지문 앞 열두 자(비번이 바뀌면 다시 물음)');
});

test('쪽에 붙는 길 — 머리 속 su-boot.js 다음 · 잠기면 #su 가림 · 열림 쪽보다 아래 · 자동 검사 브라우저는 ?sjgate=1 일 때만', () => {
  const html = src('site/su/index.html'), css = src('site/su/su-sonja.css');
  const iBoot = html.indexOf('<script src="/su/su-boot.js"></script>'), iGate = html.indexOf('<script src="/su/su-gate.js"></script>'), iApp = html.indexOf('<script type="module" src="/su/su.js"'), iBody = html.indexOf('<body>');
  assert.ok(iBoot > 0 && iGate > iBoot && iApp > iGate && iGate < iBody, '머리 속 차례: su-boot.js → su-gate.js → su.js');
  assert.ok(css.includes('html.sj-lock #su { visibility: hidden; }') && css.includes('html:not(.sj-lock) #sj-gate { display: none; }'), '잠김 꾸밈');
  const z = +(/#sj-gate \{[^}]*z-index: (\d+)/.exec(css) ?? [])[1], zo = +(/html\.sj-opening::before \{[^}]*z-index: (\d+)/.exec(css) ?? [])[1];
  assert.ok(z > 0 && zo > z, '비번 칸은 열림 쪽(1.5초 그림) 아래 — 열림 쪽이 걷히면 비번 칸');
  assert.ok(GS.includes('if (!force && navigator.webdriver) return;') && GS.includes('/[?&]sjgate=1(&|$)/'), '자동 검사 브라우저 길');
  assert.ok(!/[가-힣]/.test((/EN \? \{([^}]*)\}/.exec(GS) ?? [])[1] ?? '가'), '영어 글에 한국어 0');
  assert.ok(!/innerHTML|eval\(|https?:\/\//.test(GS.replace(/\/\*[\s\S]*?\*\//g, '')), '글 속 스크립트 · 사이트 밖 주소 0');
});
