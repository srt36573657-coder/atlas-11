// 한 이름 「산 돈」(주문 1202-1919 · 사장님 2026-12-02(서울) 19:19 「만번 교차검증해서 하도록 해」 — 물음 「다음으로, 「쓴 돈」과 「산 돈」을 한 이름으로 맞출까요?」의 답)
//   같은 돈(꾀 서른여섯이 그날 마지막 값으로 10주씩 산 돈)을 화면 어디서나 「산 돈」 한 이름으로 · 영어판은 「Cost」 한 이름
//   「쓴 돈」이 남는 곳은 「왜 사?」 숫자 공부 「장사로 번 돈」 풀이 하나(만들고 파는 데 쓴 돈 — 다른 뜻)와 그 영어 짝뿐
//   만 번 교차 검증은 검사 check_su 62(정산 자료 · 꾀 사고판 회사 서른여섯 쪽 · 한눈에 · 한국어 · 영어 — 맞댄 수 1만 넘게 · 다른 곳 0)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const src = f => fs.readFileSync(path.join(root, f), 'utf8');

test('「쓴 돈」은 다른 뜻 한 곳(장사로 번 돈 풀이)과 그 영어 짝뿐 — 기록 탭 · 꾀 사고판 회사 · 영어 규칙에 0', () => {
  const left = [];
  for (const f of fs.readdirSync(path.join(root, 'site/su')).filter(f => /\.(js|html|css)$/.test(f))) {
    src('site/su/' + f).split('\n').forEach((l, i) => { if (l.includes('쓴 돈')) left.push(f + ':' + (i + 1)); });
  }
  assert.deepEqual(left.map(x => x.replace(/:\d+$/, '')).sort(), ['su-en-dict.js', 'su-mind-data.js'], '남은 곳: ' + left.join(' · '));
  assert.ok(src('site/su/su-mind-data.js').includes("['장사로 번 돈', '판 돈에서 만들고 파는 데 쓴 돈을 뺀 거예요.']"), '장사로 번 돈 풀이는 그대로(다른 뜻)');
  assert.ok(src('site/su/su-en-dict.js').includes('"판 돈에서 만들고 파는 데 쓴 돈을 뺀 거예요.": "Sales minus the money spent making and selling."'), '그 영어 짝');
});

test('한눈에 · 꾀 사고판 회사 — 숫자 판 · 꺾은선 고른 날 · 날마다 보기 · 꾀 꺾은선 머리 글이 「산 돈」', () => {
  const kk = src('site/su/su-sonja-kkoe.js');
  for (const s of ["h('div', {class: 'sj-glsc', 'data-f': 'cost'}, h('dt', {text: '산 돈'}), h('dd', {text: won(A.cost)}),",
    "h('span', {class: 'sj-glpkk', text: GLD_T.fC + '보다'})", "row('cb', GLD_T.fC, c)", // 꺾은선 점 누르기 아래 칸도 「산 돈 모두」(주문 1203-1942 — 옛 「산 돈보다」 · 「산 돈 ○ · 그날 값 ○」)
    "h('p', {class: 'sj-gldt', 'data-f': 'cb', text: GLD_T.fC + ' ' + won(x.c)}),", "fC: '산 돈 모두'", "h('span', {text: gldSo(x.g)})", // 날마다 카드는 기승전결 「산 돈 모두」(주문 1203-1415 — 옛 「산 돈 ○ · 그날 값 ○」)
    '꾀 서른여섯이 사고판 것을 날마다 모두 합쳤어요. 산 돈보다 몇 프로 늘고 줄었는지 그렸어요.', "'날마다 이 꾀의 산 돈이 몇 프로 늘거나 줄었는지 이은 꺾은선이에요. 맨 위가 +'"]) assert.ok(kk.includes(s), s);
  const ck = src('scripts/atlas11/next/check_su.mjs');
  assert.ok(ck.includes("['cost', '산 돈', wonM(g.cost), '산 것 ' + F2(g.n) + '번']]") && ck.includes("'산 돈 모두보다 ' + movedM(v)") && !ck.includes("'쓴 돈 ' + wonM"), '검사도 「산 돈」');
  assert.ok(ck.includes('{ // 62 한 이름 「산 돈」 · 만 번 교차 검증') && ck.includes("check(N62 >= 10000 && bad62.length === 0, W + '마) 산 돈 교차 검증"), '검사 62 — 맞댄 수 1만 넘게 · 다른 곳 0');
});

test('영어판 — 「산 돈」 줄은 모두 「Cost」 한 이름 · 한국어 0 · 옛 「쓴 돈」 규칙 0', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'su-money-en-')), f = path.join(dir, 'su-en.mjs');
  fs.writeFileSync(f, src('site/su/su-en.js').replace("from '/su/su-en-dict.js'", 'from ' + JSON.stringify(pathToFileURL(path.join(root, 'site/su/su-en-dict.js')).href)));
  const {enText} = await import(pathToFileURL(f).href);
  const want = [['산 돈', 'Cost'], ['산 돈보다', 'Vs. cost'], ['산 돈과 같아요', 'Same as cost'],
    ['산 돈 19억 4,468만 9,540원 · 그날 값 20억 2,408만 3,630원', 'Cost ₩1,944,689,540 · value that day ₩2,024,083,630'],
    ['산 돈보다 7,939만 4,090원 늘었어요', '+₩79,394,090 vs. cost'], ['산 돈보다 1,000원 줄었어요', '−₩1,000 vs. cost'],
    ['두 셈은 9,131만 2,470원 달라요. 산 돈은 19억 4,468만 9,540원으로 같아요.', 'The two counts differ by ₩91,312,470. The cost is the same: ₩1,944,689,540.'],
    ['두 셈이 같아요. 산 돈은 19억 4,468만 9,540원이에요.', 'The two counts are the same. Cost: ₩1,944,689,540.'],
    ['날마다 산 돈', 'Cost each day'], ['날마다 산 돈 막대', 'Bar chart of cost each day']];
  for (const [ko, en] of want) assert.equal(enText(ko), en, ko);
  for (const ko of ['날마다 이 꾀의 산 돈이 몇 프로 늘거나 줄었는지 이은 꺾은선이에요. 맨 위가 +2.0프로예요. 점선이 0이에요. 맨 아래가 -2.0프로예요.',
    '꾀 서른여섯이 사고판 것을 날마다 모두 합쳤어요. 산 돈보다 몇 프로 늘고 줄었는지 그렸어요. 점선이 0이에요. 그림의 점을 누르면 그날 숫자가 나와요. 「앞 장날」 「뒤 장날」을 눌러도 돼요. 긴 동안 단추는 날이 더 쌓이면 눌려요.']) {
    const e = enText(ko); assert.ok(e && !/[가-힣]/.test(e) && !/money spent/i.test(e), ko + ' → ' + e);
  }
  assert.ok(!src('site/su/su-en.js').includes('쓴 돈') && !/money spent/i.test(src('site/su/su-en.js')), '영어 규칙에 옛 이름 · 「money spent」 0');
});
