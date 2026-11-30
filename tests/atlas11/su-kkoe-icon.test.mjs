// 꾀 작은 먹그림 서른여섯 시험(주문 1130-1243 · prep36/C03 — 첫 화면 「오늘의 꾀」 그림 카드 · 꾀 탭 목록)
//   site/su/su-kkoe-icon.js — 꾀마다 손으로 새로 그린 96 × 96 먹그림(kkoeIcon) · 그림 뜻 한 줄(ICON_SAY)
//   지킴: 서른여섯 다 있음 · 그림마다 1,400바이트 안 · 모두 45KB 안 · 빨강 · 주황 · 분홍 0 · 정한 색만 · 그림 속 글자 0 · 글 속 꾸밈 0
//         바깥 주소 0 · 선 굵기 2 ~ 4.6 · 그림 뜻 30자 안(영어 · 한자 · 「%」 0) · 부를 때마다 같음 · 모르는 꾀는 덮인 책
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {register} from 'node:module';
import {fileURLToPath, pathToFileURL} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SRC = fs.readFileSync(path.join(ROOT, 'site/su/su-kkoe-icon.js'), 'utf8');
// 브라우저 주소 /su/… 를 site/su/ 로(노드 모듈 고리 — scripts/atlas11/next/essence_check.mjs 와 같은 길)
const SU = pathToFileURL(path.join(ROOT, 'site/su/')).href;
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, n) { return s.startsWith('/su/') ? n(${JSON.stringify(SU)} + s.slice(4), c) : n(s, c); }`));

// 작은 가짜 DOM — s() 가 쓰는 것만(createElementNS · setAttribute · append) · 글은 브라우저 outerHTML 과 같은 꼴(HTML 문서 속 SVG)
const esc = v => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/ /g, '&nbsp;');
const escT = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/ /g, '&nbsp;');
class FakeEl {
  constructor(ns, tag) { this.ns = ns; this.tagName = tag; this.attrs = new Map(); this.kids = []; }
  setAttribute(k, v) { this.attrs.set(k, String(v)); }
  getAttribute(k) { return this.attrs.has(k) ? this.attrs.get(k) : null; }
  append(...c) { this.kids.push(...c); }
  set textContent(v) { this.kids = [String(v)]; }
  get children() { return this.kids.filter(c => typeof c !== 'string'); }
  get html() { return `<${this.tagName}${[...this.attrs].map(([k, v]) => ` ${k}="${esc(v)}"`).join('')}>${this.kids.map(c => (typeof c === 'string' ? escT(c) : c.html)).join('')}</${this.tagName}>`; }
}
globalThis.document = {createElementNS: (ns, t) => new FakeEl(ns, t), createElement: t => new FakeEl(null, t)};
const {kkoeIcon, ICON_SAY} = await import('../../site/su/su-kkoe-icon.js');
const {K36, NAME} = await import('../../site/su/su-sonja-36.js');

const SVGNS = 'http://www.w3.org/2000/svg';
const bytes = t => Buffer.byteLength(t, 'utf8');
const all = e => [e, ...e.children.flatMap(all)];
const BOOK = '덮인 책 그림';

test('서른여섯 꾀 다 있음 · 뿌리 SVG(크기 · 이름표 · 읽어 주기) · 꾀마다 다른 그림', () => {
  assert.deepEqual(Object.keys(ICON_SAY), [...K36], '그림 뜻 = g01 ~ g36 차례 그대로');
  assert.ok(Object.isFrozen(ICON_SAY));
  const bodies = new Set();
  for (const k of K36) {
    const e = kkoeIcon(k);
    assert.equal(e.ns, SVGNS, k);
    assert.equal(e.tagName, 'svg', k);
    const want = {viewBox: '0 0 96 96', width: '96', height: '96', class: 'sj-kicon', 'data-k': k, role: 'img', focusable: 'false', 'aria-label': ICON_SAY[k]};
    for (const [a, v] of Object.entries(want)) assert.equal(e.getAttribute(a), v, `${k} ${a}`);
    assert.notEqual(e.getAttribute('aria-label'), BOOK, k + ' — 덮인 책이 아님');
    assert.ok(e.children.length >= 2 && e.children[0].tagName === 'circle' && e.children[0].getAttribute('r') === '46', k + ' — 한지 원(반지름 46)이 맨 아래');
    bodies.add(e.children.slice(1).map(c => c.html).join(''));
  }
  assert.equal(bodies.size, 36, '꾀마다 다른 그림(무리 그림으로 뭉뚱그리지 않음 — C03 문제 ②)');
  const o = kkoeIcon('g10', {size: 72, cls: 'sj-kpic'});
  assert.equal(o.getAttribute('width'), '72');
  assert.equal(o.getAttribute('height'), '72');
  assert.equal(o.getAttribute('class'), 'sj-kpic');
  assert.equal(o.getAttribute('viewBox'), '0 0 96 96', '크기를 바꿔도 그림 판은 그대로');
});

test('무게 — 그림마다 1,400바이트 안 · 서른여섯 45KB 안 · 파일 50KB 안(D05 — 글 속 작은 그림)', () => {
  let total = 0;
  const heavy = [];
  for (const k of K36) {
    const b = bytes(kkoeIcon(k).html);
    total += b;
    if (b > 1400) heavy.push(`${k} ${b}`);
  }
  assert.deepEqual(heavy, [], '1,400바이트 넘는 그림');
  assert.ok(total <= 45000, `서른여섯 합 ${total}바이트`);
  assert.ok(bytes(kkoeIcon('g99').html) <= 1400, '덮인 책도 1,400바이트 안');
  assert.ok(bytes(SRC) <= 50 * 1024, `파일 ${bytes(SRC)}바이트`);
});

test('빨강 · 주황 · 분홍 0 — 정한 색만(먹 · 밤색 · 한지) · 첫 화면 빨강 0(주문 1129-1955)', () => {
  const OK = new Set(['#2F4A55', '#1D1D1F', '#B48A55', '#EEF5F2', '#EEF3F2', '#E3ECF8', 'none']);
  const reddish = t => [...t.matchAll(/#([0-9a-f]{6})\b/gi)].map(m => m[1]).filter(h => { const [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); return r > 170 && g < 120 && b < 120; });
  const NAMED = /\b(red|orange|pink|crimson|salmon|coral|tomato|magenta|fuchsia|maroon|scarlet|hotpink|deeppink)\b/i;
  for (const k of [...K36, 'g99']) {
    const e = kkoeIcon(k), t = e.html;
    for (const x of all(e)) for (const a of ['fill', 'stroke']) { const v = x.getAttribute(a); if (v != null) assert.ok(OK.has(v.toUpperCase()) || v === 'none', `${k} ${x.tagName} ${a}=${v}`); }
    assert.deepEqual(reddish(t), [], k + ' — 빨간 빛 색 0');
    assert.ok(!NAMED.test(t) && !/\b(rgb|rgba|hsl|hsla)\(/i.test(t) && !/#[0-9a-f]{3}\b(?![0-9a-f])/i.test(t), k + ' — 이름 색 · rgb · 세 자리 색 0');
  }
  const code = SRC.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
  assert.deepEqual(reddish(code), [], '파일 안 빨간 빛 색 0');
  assert.ok(!NAMED.test(code), '파일 안 이름 색 0');
});

test('그림 속 글자 0 · 글 속 꾸밈 0 · 바깥 주소 0 · 정한 요소만 · 이모지 0', () => {
  const TAGS = new Set(['svg', 'circle', 'g', 'path', 'ellipse']);
  for (const k of [...K36, 'g99']) {
    const e = kkoeIcon(k), t = e.html;
    for (const x of all(e)) {
      assert.ok(TAGS.has(x.tagName), `${k} — 요소 ${x.tagName}`);
      for (const a of x.attrs.keys()) assert.ok(a !== 'style' && !/^on/i.test(a) && !/href/i.test(a) && a !== 'id' && a !== 'transform', `${k} — 속성 ${a}`);
      assert.ok(x.kids.every(c => typeof c !== 'string'), k + ' — 그림 속 글 0');
    }
    assert.ok(!/<(text|tspan|style|script|image|use|foreignObject|a)\b/i.test(t) && !/\bstyle=|href|xlink|url\(|https?:/i.test(t), k + ' — 글 · 꾸밈 · 바깥 주소 0');
    assert.ok(!/\p{Extended_Pictographic}/u.test(t), k + ' — 이모지 0');
  }
  assert.ok(!/\.innerHTML\b|\.outerHTML\b|insertAdjacentHTML|['"]style['"]|\.style\.|setAttribute\(\s*['"]style/.test(SRC), '보안 규칙 — innerHTML · 글 속 style 0(su-nostyle · su.test 와 같은 잣대)');
  assert.ok(!/https?:\/\/(?!www\.w3\.org)|url\(|fetch\(|import\(/.test(SRC), '받는 파일 · 바깥 주소 0');
  assert.ok(SRC.includes("import {s} from '/su/su-fig.js';"), '그리기는 su-fig.js 의 s() 로');
});

test('선 — 굵기 2 ~ 4.6 · 둥근 끝 · 테는 옅은 먹 1.5(본보기 그대로)', () => {
  for (const k of K36) {
    const e = kkoeIcon(k), [paper, g] = e.children;
    assert.deepEqual([paper.getAttribute('fill'), paper.getAttribute('stroke'), paper.getAttribute('stroke-width'), paper.getAttribute('stroke-opacity')], ['#EEF5F2', '#2F4A55', '1.5', '.35'], k + ' — 한지 원 · 옅은 먹 테');
    assert.equal(g.tagName, 'g');
    assert.deepEqual(['stroke-linecap', 'stroke-linejoin', 'stroke-width'].map(a => g.getAttribute(a)), ['round', 'round', '3'], k + ' — 둥근 끝 · 바탕 굵기 3');
    const strokes = all(g).slice(1);
    assert.ok(strokes.length >= 3, k + ' — 획 셋 넘게');
    for (const x of strokes) {
      const w = x.getAttribute('stroke-width');
      if (w != null) assert.ok(+w >= 2 && +w <= 4.6, `${k} 굵기 ${w}`);
      for (const a of ['stroke-opacity', 'fill-opacity']) { const v = x.getAttribute(a); if (v != null) assert.ok(+v > 0 && +v <= 1, `${k} ${a} ${v}`); }
    }
    assert.ok(strokes.some(x => x.getAttribute('stroke') === '#B48A55' || x.getAttribute('fill') === '#B48A55'), k + ' — 밤색 한 점(꾀의 반전)');
  }
});

test('그림 뜻 한 줄 — 30자 안 · 「그림」으로 끝남 · 영어 · 한자 · 「%」 0 · 쉬운 말 · 꾀마다 다름', async () => {
  const {screenHits, ruinHits} = await import('../../site/next/words.js');
  const HARD = /종가|업종|종목|수익률|정산|격언|평균|시가총액|거래량|변동성|반등|급등|급락|순매수|순매도|투자|확신|위태/; // su-easy.test.mjs 잣대
  const says = Object.values(ICON_SAY);
  assert.equal(new Set(says).size, 36, '꾀마다 다른 뜻');
  for (const [k, t] of Object.entries(ICON_SAY)) {
    assert.ok(t.length <= 30, `${k} ${t.length}자 — ${t}`);
    assert.ok(t.endsWith(' 그림') && !t.endsWith('그림.'), `${k} 끝 — ${t}`);
    assert.ok(!/[A-Za-z]/.test(t) && !/[㐀-䶿一-鿿豈-﫿]/.test(t) && !t.includes('%') && !/\d/.test(t), `${k} 영어 · 한자 · % · 숫자 0 — ${t}`);
    assert.ok(/^[가-힣 ]+$/.test(t), `${k} 한글과 띄어쓰기만 — ${t}`);
    assert.ok(!HARD.test(t), `${k} 어려운 낱말 — ${t}`);
    assert.deepEqual([...screenHits(t), ...ruinHits(t).map(x => x.word)], [], `${k} 쓰지 않을 말 — ${t}`);
    assert.ok(NAME[k], k + ' — 꾀 이름이 있는 꾀');
  }
});

test('부를 때마다 같은 그림 · 모르는 꾀는 덮인 책(멈추지 않음)', () => {
  for (const k of K36) assert.equal(kkoeIcon(k).html, kkoeIcon(k).html, k);
  for (const k of ['g37', 'g00', '', 'G01', '__proto__', 'constructor', 'toString', 7, null, undefined]) {
    const e = kkoeIcon(k);
    assert.equal(e.getAttribute('aria-label'), BOOK, String(k));
    assert.equal(e.getAttribute('role'), 'img');
    assert.equal(e.html, kkoeIcon(k).html, '덮인 책도 늘 같음');
    assert.ok(e.children[1].children.length >= 3, '덮인 책 획');
  }
  assert.equal(kkoeIcon(undefined).getAttribute('data-k'), null, '꾀가 없으면 data-k 0');
  assert.equal(kkoeIcon('g37').getAttribute('data-k'), 'g37');
});
