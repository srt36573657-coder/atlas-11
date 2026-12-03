// 날마다 카드 기승전결 · 돈 흐름 그림(주문 1203-1415 · 사장님 2026-12-03(서울) 14:15 「산돈 판돈이 지금까지 총액인지 오늘인지 헷갈리고 그리고 현재 보유중인 보유값이 얼마인지 …
//   기승전결려 제대로 표현하고 더 스마트힌 표현방법으로 할수있도록 공부해서 움직이는 도식화로 만ㄷㄹ어 에이전트 50개 만ㄷㄹ어서 학습시키고」 · 14:23 「응」)
//   기 그날 끝에 들고 있는 것(곳 · 번 · 그 값) → 승 처음부터 그날까지 모두(산 돈 모두 · 판 돈 모두) → 전 그날 하루만(그날 산 돈 · 그날 판 돈) → 결 그래서(산 돈 모두보다 · 그림 · 셈 한 줄 · 앞 장날보다)
//   화면 숫자는 진짜 사이트에서 검사 check_su 67 이 정산 자료로 따로 셈(들고 있는 것의 값 = 종가 표 · 셈 그대로 · 그림 넓이 · 움직임 · 영어판)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const src = f => fs.readFileSync(path.join(root, f), 'utf8');
const fnOf = (s, head) => { const i = s.indexOf(head); assert.ok(i >= 0, head); const j = s.indexOf('\n}\n', i); return s.slice(i, j + 2); };

test('날마다 카드 — 네 덩이 차례(기 · 승 · 전 · 결) · 범위 낱말 이름표 · 「그날 값」 낱말 0 · 셈 한 줄 · 큰 글은 결 하나', () => {
  const kk = src('site/su/su-sonja-kkoe.js'), sec = fnOf(kk, 'function glDaySec(');
  for (const w of ["hold: '그날 끝에 들고 있는 것'", "cum: '처음부터 그날까지 모두'", "day: '그날 하루만'", "so: '그래서'", "tag: ['기', '승', '전', '결']",
    "calc: '들고 있는 것의 값과 판 돈 모두를 더한 뒤, 산 돈 모두를 뺐어요.'", "fC: '산 돈 모두'", "fS: '판 돈 모두'", "fH: '들고 있는 것의 값'"]) assert.ok(kk.includes(w), w);
  const at = k => sec.indexOf("gldBlock(" + k);
  assert.ok(at("0, 'hold'") > 0 && at("0, 'hold'") < at("1, 'cum'") && at("1, 'cum'") < at("2, 'day'") && at("2, 'day'") < at("3, 'so'"), '차례 기 → 승 → 전 → 결');
  assert.ok(sec.includes("text: '그 값 ' + won(x.hv)") && sec.includes("text: GLD_T.fC + ' ' + won(x.c)") && sec.includes("text: GLD_T.fS + ' ' + won(x.sW)"), '기 그 값 · 승 산 돈 모두 · 판 돈 모두');
  assert.ok(sec.includes("'그날 산 돈 ' + won(x.buyW) + ' · ' + NF.format(x.nBuy) + '번'") && sec.includes("'그날 판 돈 ' + won(x.sellW) + ' · ' + NF.format(x.nSell) + '번'") && sec.includes('glDayFlow(x, back)'), '전 그날 하루만 · 회사마다 펴기 그대로(주문 1201-1021 · 1201-1316)');
  assert.ok(sec.includes('gldSo(x.g)') && sec.includes('glFig(x)') && sec.includes('GLD_T.calc') && sec.includes("glVs('앞 장날', x.dg)") && sec.includes('glFigPlay(ol)'), '결 — 산 돈 모두보다 · 그림 · 셈 한 줄 · 앞 장날보다 · 맨 위 카드 움직임');
  assert.ok(!sec.replace(/\/\/[^\n]*/g, '').includes('그날 값'), '화면 글에 「그날 값」 낱말 0(옛 「산 돈 ○ · 그날 값 ○」 · 옛 풀이 — 풀이 글은 빼고 봄)');
  const days = fnOf(kk, 'export function glDays(');
  assert.ok(days.includes('sW = TR.sold.filter(t => t.d1 <= d).reduce((a, t) => a + t.p1 * TR.q, 0)') && days.includes('hv: v - sW'), '판 돈 모두 = 그날까지 판 것 · 들고 있는 것의 값 = 그날 값 모두 − 판 돈 모두');
  const css = src('site/su/su-sonja.css'), fs1 = sel => parseFloat((new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ' \\{[^}]*font-size: ([\\d.]+)rem').exec(css) ?? [])[1] ?? 'NaN');
  const big = fs1('#su .sj-gldk > .sj-gldg'), hv = fs1('#su .sj-gldv'), lab = fs1('#su .sj-gldkh');
  assert.ok(big > hv && hv > 1.0625 && lab >= 1.0625, '큰 글 차례 결 > 그 값 > 17 · 이름표 17 넘게 ' + [big, hv, lab]);
  assert.ok(/#su \.sj-gldk > \.sj-gldg\[data-st="up"\] \{ color: #D32F2F; \}/.test(css) && /#su \.sj-gldk > \.sj-gldg\[data-st="dn"\] \{ color: #1565C0; \}/.test(css), '늘면 빨강 · 줄면 파랑(빨강은 늘어난 돈에만)');
});

test('결 그림 — 가로 폭포 세 줄 · 인라인 꾸밈 0 · aria-hidden · 단추 하나 · 움직임은 transform 만 · 움직임 줄이기면 정지 · 맨 위 카드만 한 번', () => {
  const kk = src('site/su/su-sonja-kkoe.js'), fig = fnOf(kk, 'function glFig('), play = fnOf(kk, 'function glFigPlay(');
  assert.ok(fig.includes("h('button', {class: 'sj-gldfig', type: 'button'") && fig.includes("'aria-label': GLD_T.fig") && fig.includes("'aria-hidden': 'true', focusable: 'false'"), '단추 · 이름 · 그림은 aria-hidden');
  assert.ok(fig.includes('Math.max(x.c, x.v, 1)') && fig.includes("row(1, [key('c', GLD_T.fC)]") && fig.includes('row(2, ') && fig.includes("row(3, [key('s', GLD_T.fS)") && fig.includes("key('h', GLD_T.fH)"), '눈금 0에서 max(산 돈 모두, 그날 값 모두) · 줄 셋');
  assert.ok(!/style:|\.style\b|innerHTML/.test(fig + play), '인라인 꾸밈 · innerHTML 0(보안 규칙 style-src self)');
  assert.ok(!/\d+원|won\(/.test(fig), '그림 속 숫자 0(숫자는 글에)');
  assert.ok(play.includes("matchMedia('(prefers-reduced-motion: reduce)').matches) return;") && play.includes('IntersectionObserver') && play.includes('io.disconnect()') && play.includes("':scope > li.sj-gldr .sj-gldfig'"), '맨 위 카드만 · 한 번 · 움직임 줄이기면 그대로');
  const css = src('site/su/su-sonja.css'), kf = (/@keyframes sj-gfgrow \{([^}]*\}[^}]*)\}/.exec(css) ?? [])[1] ?? '';
  assert.ok(/transform: scaleX\(0\)/.test(kf) && /transform: scaleX\(1\)/.test(kf) && !/width|left|top|opacity/.test(kf), '움직임은 transform 만 ' + kf);
  const mq = (/@media \(prefers-reduced-motion: no-preference\) \{\n((?:  .*\n)+)\}/.exec(css.slice(css.indexOf('@keyframes sj-gfgrow'))) ?? [])[1] ?? '';
  assert.ok(mq.includes('.sj-gf-go .sj-gfb { animation: sj-gfgrow .5s cubic-bezier(0.2, 0, 0, 1) both; }') && mq.includes('.sj-gf-wait .sj-gfb { transform: scaleX(0); }') && mq.includes('animation-delay: 1.4s'), '움직임은 움직임 줄이기가 아닐 때만 · 느리게 멈추는 곡선 · 1.8초 안');
  assert.ok(!/\.sj-gf[a-z-]*\[data-st=/.test(css), '늘어도 줄어도 같은 빠르기(빠르기는 data-st 를 보지 않음)');
});

test('영어판 — 새 글 모두 영어 · 한국어 0', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'su-flow-en-')), f = path.join(dir, 'su-en.mjs');
  fs.writeFileSync(f, src('site/su/su-en.js').replace("from '/su/su-en-dict.js'", 'from ' + JSON.stringify(pathToFileURL(path.join(root, 'site/su/su-en-dict.js')).href)));
  const {enText} = await import(pathToFileURL(f).href);
  const want = [['회사 240곳 · 산 것 298번', '240 companies · 298 buys'], ['회사 1곳 · 산 것 1번', '1 company · 1 buy'], ['그 값 5억 6,205만 8,670원', 'Their value ₩562,058,670'],
    ['산 돈 모두 19억 4,468만 9,540원', 'Total cost ₩1,944,689,540'], ['판 돈 모두 14억 6,202만 4,960원', 'Total sale proceeds ₩1,462,024,960'],
    ['그날 산 돈 1,234만 5,000원 · 3번', 'Bought that day ₩12,345,000 · 3 buys'], ['그날 판 돈 0원 · 0번', 'Sold that day ₩0 · 0 sales'],
    ['산 돈 모두보다 7,939만 4,090원 늘었어요', '+₩79,394,090 vs. total cost'], ['산 돈 모두보다 120원 줄었어요', '−₩120 vs. total cost'], ['산 돈 모두와 같아요', 'Same as total cost'],
    ['그날 끝에 들고 있는 것', 'Held at the end of the day'], ['처음부터 그날까지 모두', 'All, from the start to that day'], ['그날 하루만', 'That day only'], ['그래서', 'So'],
    ['기', 'Start'], ['승', 'Build'], ['전', 'Turn'], ['결', 'End'], ['그날 사고판 회사 보기', 'See companies traded that day'],
    ['들고 있는 것의 값과 판 돈 모두를 더한 뒤, 산 돈 모두를 뺐어요.', 'Holdings value plus total sale proceeds, minus total cost.'],
    ['늘어난 돈', 'Gain'], ['줄어든 돈', 'Loss'], ['늘거나 준 돈', 'Change'], ['들고 있는 것의 값', 'Holdings value'], ['첫날이에요', 'First day'], ['앞 장날과 같아요', 'Same as the previous trading day']];
  for (const [ko, en] of want) assert.equal(enText(ko), en, ko);
  for (const ko of ['칸마다 기승전결 차례예요. 그림을 누르면 돈 흐름이 다시 움직여요.', '모두 가짜 돈이에요. 앞날을 맞히지 않아요.', '돈 흐름 그림이에요. 누르면 다시 움직여요.', '앞 장날보다 1,200만원 줄었어요']) {
    const e = enText(ko); assert.ok(e && !/[가-힣]/.test(e), ko + ' → ' + e);
  }
});

test('검사 67 — 들고 있는 것의 값을 종가 표로 따로 셈 · 화면 글로 셈 그대로 · 그림 넓이 · 움직임 · 움직임 줄이기 · 영어판', () => {
  const ck = src('scripts/atlas11/next/check_su.mjs'), b = ck.slice(ck.indexOf('{ // 67 날마다 카드 기승전결'));
  assert.ok(b.length > 1000 && b.indexOf('await browser.close();') > 0, '검사 67 있음 · 맨 끝');
  for (const w of ['close67 = (l, t) =>', 'hvN + csN - cbN === soN', 'okBars(f.rows, w)', "reducedMotion: 'reduce'", "st1.end <= 2000", "st3.timing === st1.timing", "!/[가-힣]/.test(g.text)", "/그날 값/.test("]) assert.ok(b.includes(w), w);
});
