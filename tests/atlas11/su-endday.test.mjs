// 기록 탭 세 쪽 끝 칸 한 틀(주문 1202-2259 · 사장님 2026-12-02(서울) 22:59 「어 맞춰라」 — 물음 「다음으로, 한눈에 맨 아래 날짜 줄을 기록장과 같게 맞출까요?」의 답)
//   한눈에 · 기록장 · 돈 셈 끝 칸 = recEnd(D, T, S) 한 틀 — 조사 날짜 = 정산 장부 끝 날 · 「지금」 줄 = 장날 낮 그때 시각 · 장 뒤 NOW_OLD 한 말
//   화면 검사 check_su 64(세 쪽 같음 · 자료에서 따로 만든 글 · 영어판)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const src = f => fs.readFileSync(path.join(root, f), 'utf8');

test('세 쪽 끝 칸 = recEnd 한 틀 · 「지금」 줄 한 말 · 옛 말씨(「가장 최근 … 셈해요」) 0', () => {
  const kk = src('site/su/su-sonja-kkoe.js');
  assert.ok(kk.includes("export const NOW_OLD = '「지금」은 그 회사의 가장 새 마지막 값이에요. 산 뒤에 값이 아직 없으면 하루밖에 안 지난 것으로 적어요.';"), '한 말');
  assert.ok(kk.includes('const recEnd = (D, T, S) => endSec(D?.asOf ? day(D.asOf) : day(T?.asOf?.board), gotOf(S), nowNote(D, NOW_OLD));'), '한 틀 — 정산 장부 끝 날 · 그때 시각 줄');
  assert.equal(kk.split('recEnd(D, T, S)]').length - 1, 6, '여섯 쪽(두 장부 — 주문 1205-2005 · 파는 줄 — 주문 1206-1715 · 물음 넷 — 주문 1206-2154)');
  for (const [fn, page] of [['vGlance', 'glance'], ['vSettle36', 'settle'], ['vTwo', 'two'], ['vCut6', 'cut6'], ['vQ4', 'rec4']]) {
    const body = new RegExp('export async function ' + fn + '\\(X\\) \\{[\\s\\S]*?\\n\\}').exec(kk)?.[0] ?? '';
    assert.ok(body.includes('recEnd(D, T, S)]') && body.includes("page: '" + page + "'"), fn);
  }
  assert.ok(!kk.includes('가장 최근 마지막 값') && !kk.includes("endSec(D.asOf ? day(D.asOf)") && !kk.includes('endSec(ST.asOf ? day(ST.asOf)'), '옛 끝 칸 · 옛 말씨 0');
});

test('「지금」 줄 — 장날 낮 그때 시각 · 장 뒤 한 말 · 영어 짝', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'su-end-en-')), f = path.join(dir, 'su-en.mjs');
  fs.writeFileSync(f, src('site/su/su-en.js').replace("from '/su/su-en-dict.js'", 'from ' + JSON.stringify(pathToFileURL(path.join(root, 'site/su/su-en-dict.js')).href)));
  const {enText} = await import(pathToFileURL(f).href);
  const off = '「지금」은 그 회사의 가장 새 마지막 값이에요. 산 뒤에 값이 아직 없으면 하루밖에 안 지난 것으로 적어요.', live = '「지금」은 12월 2일 값이에요. 오후 1시 1분에 받았어요. 장이 열린 날은 한 시간마다 새로 셈해요.';
  for (const k of [off, live]) { const e = enText(k); assert.ok(e && !/[가-힣]/.test(e) && /^["“]Now["”]/.test(e), k + ' → ' + e); }
  const dict = src('site/su/su-en-dict.js');
  assert.ok(!dict.includes('가장 최근 마지막 값'), '옛 말씨 영어 짝 0(쓰지 않는 줄 지움)');
});
