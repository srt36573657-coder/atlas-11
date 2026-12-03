// 꺾은선 점 누르기 아래 칸도 날마다 카드와 같은 말(주문 1203-1942 · 사장님 2026-12-03(서울) 19:42 「응」 — 물음 「다음으로, 꺾은선 점을 누를 때 나오는 칸도 같은 말로 맞출까요?」의 답)
//   머리 「산 돈 모두보다」 · 옛 「산 돈 ○ · 그날 값 ○」 한 줄 → 들고 있는 것의 값 · 산 돈 모두 · 판 돈 모두 세 줄(날마다 카드와 같은 셈 glDays) · 「그날 값」 0
//   화면 숫자는 진짜 사이트에서 검사 check_su 68 이 정산 자료로 따로 셈(모든 날 · 화면 글로 셈 그대로 · 날마다 카드와 같은 값 · 영어판)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const src = f => fs.readFileSync(path.join(root, f), 'utf8');
const fnOf = (s, head) => { const i = s.indexOf(head); assert.ok(i >= 0, head); const j = s.indexOf('\n}\n', i); return s.slice(i, j + 2); };

test('꺾은선 점 누르기 아래 칸 — 머리 「산 돈 모두보다」 · 세 줄(들고 있는 것의 값 → 산 돈 모두 → 판 돈 모두) · 날마다 카드와 같은 셈 · 「그날 값」 0', () => {
  const kk = src('site/su/su-sonja-kkoe.js'), tr = fnOf(kk, 'function glTrend(');
  assert.ok(tr.includes("const byD = new Map(glDays(D).map(x => [x.d, x]));"), '날마다 카드와 같은 셈(glDays)');
  assert.ok(tr.includes("h('span', {class: 'sj-glpkk', text: GLD_T.fC + '보다'})"), '머리 「산 돈 모두보다」(GLD_T.fC = 산 돈 모두)');
  assert.ok(tr.includes("[row('hv', GLD_T.fH, yd.hv), row('cb', GLD_T.fC, c), row('cs', GLD_T.fS, yd.sW)]"), '세 줄 차례 — 카드의 기(들고 있는 것의 값) → 승(산 돈 모두 · 판 돈 모두)');
  assert.ok(!tr.replace(/\/\/[^\n]*/g, '').includes('그날 값'), '화면 글에 「그날 값」 0(풀이 글은 빼고 봄)');
  const css = src('site/su/su-sonja.css');
  assert.ok(css.includes('#su .sj-glpkt > .sj-glpkr { display: block;') && /#su \.sj-glpkt \{[^}]*font-size: 1\.0625rem/.test(css), '세 줄은 한 줄씩 · 글 17');
});

test('영어판 — 머리 · 세 줄 영어 · 한국어 0', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'su-pick-en-')), f = path.join(dir, 'su-en.mjs');
  fs.writeFileSync(f, src('site/su/su-en.js').replace("from '/su/su-en-dict.js'", 'from ' + JSON.stringify(pathToFileURL(path.join(root, 'site/su/su-en-dict.js')).href)));
  const {enText} = await import(pathToFileURL(f).href);
  for (const [ko, en] of [['산 돈 모두보다', 'Vs. total cost'], ['들고 있는 것의 값 5억 6,205만 8,670원', 'Holdings value ₩562,058,670'],
    ['산 돈 모두 19억 4,468만 9,540원', 'Total cost ₩1,944,689,540'], ['판 돈 모두 14억 6,202만 4,960원', 'Total sale proceeds ₩1,462,024,960']]) assert.equal(enText(ko), en, ko);
});

test('검사 68 — 모든 날 · 따로 셈(종가 표) · 화면 글로 셈 그대로 · 날마다 카드와 같은 값 · 영어판 · 320', () => {
  const ck = src('scripts/atlas11/next/check_su.mjs'), b = ck.slice(ck.indexOf('{ // 68 꺾은선 점 누르기 아래 칸도'));
  assert.ok(b.length > 1000 && b.indexOf('await browser.close();') > 0, '검사 68 있음 · 맨 끝');
  for (const w of ['close68 = (l, t) =>', 'n[0] + n[2] - n[1] === mN', "'날마다 카드와 다름'", "[[390, false], [320, false], [390, true]]", "seen.length === days68.length", "'Vs. total cost'", "/그날 값/.test(k.all)"]) assert.ok(b.includes(w), w);
  assert.ok(ck.includes("'산 돈 모두보다', Math.round(dd) > 0") && ck.includes("eq62(k.h, en ? 'Vs. total cost' : '산 돈 모두보다'"), '㊶ 차) · 62 다) 도 새 말');
});
