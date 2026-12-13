// 멈춤 탭 — 365곳 회사를 업종별로 모두(주문 1202-1015 · 사장님 2026-12-02(서울) 10:15 「멈춤탭을 365개 종목을 다 나열하고 업종별로 해」)
//   #/q/all · 아래 탭 「멈춤」 · 멈춤 갈래 「왜 사?」가 여기로 · 회사를 누르면 그 회사 「왜 사?」(#/q/<번호>) · 회사 없이 물어보기(#/q)는 그대로
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {stopGroups, stopMean, STOP_T, STOP365_URL, STOP365_HASH, STOP365_P7, STOP7_T, stopMean7, stopGroups7, p7Fits, STOP5_T, BANDS, bandOf, hmKo, critDate, critFunnel, regText, monthOf, monthText, dayOf, dayText, sparkPts, stopRows7, stopPass, indList, shownText} from '../../site/su/su-stop365-core.js';
import {NAME as NM36} from '../../site/su/su-sonja-36.js';
import {EX} from '../../site/su/su-en-dict.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const src = f => fs.readFileSync(path.join(root, 'site/su', f), 'utf8');
const co = (code, name) => ({code, name});

test('업종별 묶음 — 업종 이름 가나다 · 업종 안은 판 차례 · 한 회사 한 번 · 업종 없는 회사는 그 밖 분야(맨 끝) · 영어 글자 「IT」는 정보 기술 · 이름이 없으면 번호', () => {
  const board = {asOf: '2026-12-01', groups: [
    {label: '항공', industry: '항공', codes: ['003490', '020560']},
    {label: 'IT서비스', industry: 'IT서비스', codes: ['018260', '003490']}, // 003490 은 앞 칸에 이미 있음 → 한 번만
    {label: '반도체', industry: '반도체', codes: ['005930', '000660', '999999']}, // 999999 는 판 회사에 없음 → 뺌
    {label: '가공식품', industry: '가공식품', codes: []}], // 빈 업종 → 뺌
  companies: [co('005930', '삼성전자'), co('000660', 'SK하이닉스'), co('003490', '대한항공'), co('020560', '아시아나항공'), co('018260', '삼성에스디에스'), co('111111', ''), co('bad', '이상한 번호')]};
  const G = stopGroups(board);
  assert.equal(G.asOf, '2026-12-01'); assert.equal(G.total, 6);
  assert.deepEqual(G.groups.map(g => [g.label, g.rows.map(r => r.code)]), [['반도체', ['005930', '000660']], ['정보 기술 서비스', ['018260']], ['항공', ['003490', '020560']], ['그 밖 분야', ['111111']]]);
  assert.deepEqual(G.groups.at(-1).rows, [{code: '111111', name: '111111'}], '이름이 없으면 번호');
  assert.deepEqual(stopGroups(null), {asOf: null, total: 0, groups: []}); assert.deepEqual(stopGroups({groups: 'x', companies: 3}), {asOf: null, total: 0, groups: []});
  const same = stopGroups({groups: [{label: '화학', codes: ['000001']}, {label: '화학', codes: ['000002']}], companies: [co('000001', '가'), co('000002', '나')]});
  assert.deepEqual(same.groups.map(g => [g.label, g.rows.length]), [['화학', 2]], '이름이 같은 업종은 한 칸');
});

test('지금 판(있으면) — 회사 수 = 판 회사 수 · 업종 수 = 판 업종 이름 수 · 모든 회사 한 번씩', () => {
  const f = path.join(root, 'public/data/atlas11/view/board.json');
  if (!fs.existsSync(f)) return; // 얕은 작업 사본(자료 없음)은 건너뜀 — 깃허브 전체 검사에서 셈
  const b = JSON.parse(fs.readFileSync(f, 'utf8')), G = stopGroups(b);
  assert.equal(G.total, b.companies.length); assert.equal(new Set(G.groups.flatMap(g => g.rows.map(r => r.code))).size, b.companies.length);
  assert.equal(G.groups.filter(g => g.label !== STOP_T.other).length, new Set(b.groups.filter(g => g.codes?.length).map(g => g.label)).size);
  assert.ok(G.groups.every((g, i) => i === 0 || g.label === STOP_T.other || G.groups[i - 1].label.localeCompare(g.label, 'ko') < 0), '가나다');
  assert.ok(G.groups.every(g => !/[A-Za-z]/.test(g.label)), '업종 이름에 영어 글자 0');
});

test('글 — 쉬운 말(영어 글자 · 「%」 · 앞날 말 0 · 한 문장 35자 · 숫자 셋까지) · 고정 글은 영어판 짝 · 업종 수 글은 영어판 틀', () => {
  const fixed = [STOP_T.title, STOP_T.h1, STOP_T.say, STOP_T.bigLabel, STOP_T.jump, STOP_T.jump0, STOP_T.lastK, STOP_T.lastGo, STOP_T.free, STOP_T.freeGo, STOP_T.order, STOP_T.none];
  for (const t of [...fixed, stopMean(73)]) {
    assert.doesNotMatch(t, /[A-Za-z%]|전망|예측|추천|매수|매도|사세요|사라/, t);
    for (const s of t.split(/(?<=[.?])\s+/)) { assert.ok(s.replace(/\s/g, '').length <= 35, '한 문장 35자 — ' + s); assert.ok((s.match(/\d+/g) ?? []).length <= 3, s); }
  }
  for (const t of fixed.filter(t => t !== STOP_T.kick)) assert.equal(typeof EX[t], 'string', '영어판 짝 — ' + t);
  assert.ok(src('su-en.js').includes('^분야 (\\d+)개로 나눴어요\\. 분야는 가나다 차례예요\\.$'), '분야 수 글 영어판 틀');
  assert.equal(STOP365_URL, '/su/data/view/board.json'); assert.equal(STOP365_P7, '/su/data/view/p7.json'); assert.equal(STOP365_HASH, '#/q/all'); // 손자병법 판(주문 1212-1409)
});

test('길 — 아래 탭 「멈춤」 · 멈춤 갈래 「왜 사?」 · 옛 틀 탭 = #/q/all(마지막에 본 회사로 바로 가지 않음 — 그 회사는 쪽 맨 위 한 줄) · #/q/all 은 vStop365 · #/q · #/q/<번호>는 그대로', () => {
  const top = src('su-sonja-top.js'), su = src('su.js'), why = src('su-why.js'), wrap = src('su-wrap.js');
  assert.ok(top.includes("['멈춤', '#/q/all']") && top.includes("['왜 사?', '#/q/all']"));
  assert.ok(!top.includes("i === 3 && lc ? '#/q/' + lc") && !top.includes("i === 0 && lc ? '#/q/' + lc"), '탭은 늘 365곳 쪽');
  assert.ok(wrap.includes("['멈춤', '/su/#/q/all', "));
  assert.ok(su.includes("a == null ? await Y.vQuiz(lastCo?.code ?? null, X) : a === 'all' ? await Y.vStop365(X, lastCo) : CODE.test(a) ? await Y.vQuiz(a, X)"));
  assert.ok(why.includes('export async function vStop365(X, lc = null)') && why.includes("page: 'stop365', tab: 3") && why.includes("href: '#/q/' + r.code, 'data-code': r.code") && why.includes("h('a', {class: 'su-ask su-sfree', href: '#/q'}"));
  assert.ok(!/innerHTML|style=/.test(src('su-stop365-core.js')), '보안 규칙');
});

test('꾀 일곱 묶음(주문 1212-1409 · 「멈춤 탭 목록을 새 365곳으로 바꾸고, 꾀 일곱으로 묶어요.」) — 꾀 차례 = p7 차례 · 꾀 안 = p7 차례 · 판과 꼭 맞을 때만 · 글은 쉬운 말과 영어판 짝', () => {
  const kinds = ['g33', 'g23', 'g25', 'g31', 'g10', 'g05', 'g11'];
  const k = {g33: ['000001'], g23: ['000002', '000003'], g25: ['000004'], g31: ['000005'], g10: ['000006'], g05: ['000007'], g11: ['000008']};
  const board = {asOf: '2026-12-11', groups: [], companies: Object.values(k).flat().map((c, i) => co(c, '회사' + i))};
  const p7 = {schema: 'su-u7-1', day: '2026-12-11', kinds, k};
  assert.ok(p7Fits(board, p7, NM36));
  const G = stopGroups7(board, p7, NM36);
  assert.deepEqual(G.groups.map(g => [g.label, g.rows.map(r => r.code)]), kinds.map(x => [NM36[x], k[x]]));
  assert.equal(G.total, 8); assert.equal(G.day, '2026-12-11'); assert.equal(G.asOf, '2026-12-11');
  assert.ok(!p7Fits(board, {...p7, k: {...k, g33: ['000001', '000002']}}, NM36), '한 회사 두 번 → 안 맞음');
  assert.ok(!p7Fits(board, {...p7, k: {...k, g33: []}}, NM36), '판 회사가 빠짐 → 안 맞음');
  assert.ok(!p7Fits(board, {...p7, k: {...k, g33: ['000001', '999999']}}, NM36), '판에 없는 회사 → 안 맞음');
  assert.ok(!p7Fits(board, {...p7, kinds: kinds.slice(1)}, NM36) && !p7Fits(board, null, NM36) && !p7Fits(board, {...p7, schema: 'x'}, NM36));
  for (const s of [STOP7_T.jump, STOP7_T.jump0, STOP7_T.order, stopMean7(7, '2026-12-11')]) {
    assert.doesNotMatch(s, /[A-Za-z%]|전망|예측|추천|매수|매도|사세요|사라/, s);
    for (const x of s.split(/(?<=[.?])\s+/)) { assert.ok(x.replace(/\s/g, '').length <= 35, '한 문장 35자 — ' + x); assert.ok((x.match(/\d+/g) ?? []).length <= 3, x); }
  }
  assert.equal(stopMean7(7, '2026-12-11'), '꾀 일곱으로 나눴어요. 12월 11일 오후 2시에 고른 곳이에요.'); assert.equal(stopMean7(6, '2026-12-14'), '꾀 6개로 나눴어요. 12월 14일 오후 2시에 고른 곳이에요.');
  for (const s of [STOP7_T.jump, STOP7_T.jump0, STOP7_T.order]) assert.equal(typeof EX[s], 'string', '영어판 짝 — ' + s);
  assert.ok(src('su-en.js').includes('^꾀 (일곱으로|\\\\d+개로) 나눴어요\\\\. ${MD} 오후 2(?:시|:00)에 고른 곳이에요\\\\.$'), '꾀 수 글 영어판 틀');
});

test('멈춤 탭 다섯(주문 1213-0828 · 「어떤 기준에 올렸는지 기록 · 등록한 날짜 · 각 종목마다 꺾은선 한 달 · 필터 5개 가격대 업종 상승 하락 상승할 듯」) — 셈', () => {
  // 고른 기준 · 등록한 날
  const how = {day: '2026-12-11', hm: '14:00', all: 2557, priced: 2444, in: 750, n: 365};
  assert.equal(hmKo('14:00'), '오후 2시'); assert.equal(hmKo('09:05'), '오전 9시 5분'); assert.equal(hmKo('12:00'), '오후 12시'); assert.equal(hmKo('x'), null);
  assert.equal(critDate(how), '12월 11일 오후 2시 값으로 골라 등록했어요.');
  assert.equal(critFunnel(how), '2,557곳 → 1만 원 넘는 곳 750곳 → 꾀 일곱에 가까운 365곳');
  assert.equal(critDate({...how, hm: null}), null); assert.equal(critFunnel({...how, in: null}), null);
  assert.equal(regText('2026-12-14'), '12월 14일 등록'); assert.equal(regText(null), null);
  // 가격대 넷 — [아래, 위)
  assert.deepEqual(BANDS.map(b => b.label), ['3만 원 아래', '3만~10만 원', '10만~30만 원', '30만 원 넘게']);
  assert.deepEqual([12000, 29999, 30000, 99999, 100000, 299999, 300000, 1e7, 0, NaN].map(bandOf), ['b1', 'b1', 'b2', 'b2', 'b3', 'b3', 'b4', 'b4', null, null]);
  // 한 달 꺾은선 — 처음과 끝 견줌
  assert.deepEqual(monthOf([100, 90, 120]), {c: [100, 90, 120], d: 20, mv: 'up'}); assert.equal(monthOf([100, 110, 95]).mv, 'dn'); assert.equal(monthOf([100, 120, 100]).mv, 'eq');
  assert.equal(monthOf([100]), null); assert.equal(monthOf([100, null]), null); assert.equal(monthOf(null), null);
  assert.equal(monthText(11700), '한 달 +11,700원'); assert.equal(monthText(-9800), '한 달 −9,800원'); assert.equal(monthText(0), '한 달 그대로');
  const sp = sparkPts([10, 20, 15], 120, 40, 4);
  assert.equal(sp.pts, '4,36 60,4 116,20'); assert.deepEqual(sp.end, [116, 20]); assert.equal(sparkPts([5, 5, 5]).pts.split(' ').length, 3);
  // 줄 자료 · 골라 보기
  const board = {companies: [{code: '000001', close: 25000, c: [20000, 25000], sector: '정밀화학'}, {code: '000002', close: 150000, c: [160000, 150000], group: {label: 'IT서비스'}}, {code: '000003', close: 50000, c: [50000, 50000], sector: '정밀화학'}, {code: 'bad'}]};
  const p7 = {reg: {'000001': '2026-12-11', '000002': '2026-12-14'}, eleven: ['000002']};
  const R = stopRows7(board, p7);
  assert.deepEqual([...R.keys()], ['000001', '000002', '000003']);
  assert.deepEqual(R.get('000002'), {close: 150000, band: 'b3', month: {c: [160000, 150000], d: -10000, mv: 'dn'}, day: {d: -10000, mv: 'dn'}, ind: '정보 기술 서비스', reg: '2026-12-14', p7: true}); // day = 어제보다(주문 1213-1807)
  assert.equal(R.get('000003').reg, null);
  const pass = f => [...R.entries()].filter(([, r]) => stopPass(r, f)).map(([c]) => c);
  assert.deepEqual(pass({}), ['000001', '000002', '000003']); assert.deepEqual(pass({band: 'b1'}), ['000001']); assert.deepEqual(pass({ind: '정밀화학'}), ['000001', '000003']);
  assert.deepEqual(pass({mv: 'up'}), ['000001']); assert.deepEqual(pass({mv: 'dn'}), ['000002']); assert.deepEqual(pass({mv: 'p7'}), ['000002']); assert.deepEqual(pass({band: 'b2', mv: 'up'}), []);
  assert.deepEqual(indList(R), ['정밀화학', '정보 기술 서비스']); assert.equal(shownText(365), '365곳이 보여요.');
});

test('멈춤 탭 다섯 — 글 쉬운 말 · 쓰지 않을 말 0 · 영어판 짝 · 화면 틀(인라인 꾸밈 0 · 빨강 = 오름 · 파랑 = 내림만)', () => {
  const fixed = [STOP5_T.crit, STOP5_T.again, STOP5_T.flt, STOP5_T.band, STOP5_T.all, ...BANDS.map(b => b.label), STOP5_T.p7, STOP5_T.reset, STOP5_T.none, STOP5_T.mvSay, STOP5_T.p7Say, STOP5_T.key, '한 달 그대로'];
  for (const t of [...fixed, STOP5_T.up, STOP5_T.dn, STOP5_T.ind]) {
    assert.doesNotMatch(t, /[A-Za-z%]|전망|예측|추천|매수|매도|사세요|사라|유망|신호|기회|확률/, t);
    for (const s of t.split(/(?<=[.?])\s+/)) { assert.ok(s.replace(/\s/g, '').length <= 35, '한 문장 35자 — ' + s); assert.ok((s.match(/\d+/g) ?? []).length <= 3, s); }
  }
  for (const t of fixed) assert.equal(typeof EX[t], 'string', '영어판 짝 — ' + t);
  const en = src('su-en.js');
  for (const k of ['값으로 골라 등록했어요', '꾀 일곱에 가까운 ([\\d,]+)곳', '곳이 보여요', '^한 달 ([+−])', ' 등록$']) assert.ok(en.includes(k), '영어판 틀 — ' + k);
  const why = src('su-why.js'), css = src('su-sonja.css');
  assert.doesNotMatch(why.slice(why.indexOf('export async function vStop365'), why.indexOf('/* ── 내 공책')), /style:/, '인라인 꾸밈 0');
  assert.match(css, /\.su-spk\[data-mv="up"\] polyline \{ stroke: #D32F2F; \}/); assert.match(css, /\.su-spk\[data-mv="dn"\] polyline \{ stroke: #1565C0; \}/);
  assert.match(css, /\.su-scomv\[data-mv="up"\] \{ color: #D32F2F; \}/); assert.match(css, /\.su-scomv\[data-mv="dn"\] \{ color: #1565C0; \}/);
});

test('견주는 때 둘(주문 1213-1807 · 「오른 곳과 내린 곳을 어제보다로도」) — 어제보다 셈 · 골라 보기 · 글', () => {
  assert.deepEqual(dayOf([100, 90, 95]), {d: 5, mv: 'up'}); assert.deepEqual(dayOf([100, 120, 110]), {d: -10, mv: 'dn'}); assert.equal(dayOf([100, 100]).mv, 'eq');
  assert.equal(dayOf([100]), null); assert.equal(dayOf([100, null, 5]), null); assert.equal(dayOf(null), null);
  assert.equal(dayText(1200), '어제보다 +1,200원'); assert.equal(dayText(-300), '어제보다 −300원'); assert.equal(dayText(0), '어제와 같아요');
  // 한 달은 내렸는데 어제보다 오른 회사 — 견주는 때마다 다른 칸에
  const board = {companies: [{code: '000001', close: 95, c: [100, 90, 95]}, {code: '000002', close: 110, c: [100, 120, 110]}, {code: '000003', close: 100, c: [100, 100]}]};
  const R = stopRows7(board, {});
  assert.deepEqual(R.get('000001').day, {d: 5, mv: 'up'}); assert.equal(R.get('000001').month.mv, 'dn');
  const pass = f => [...R.entries()].filter(([, r]) => stopPass(r, f)).map(([c]) => c);
  assert.deepEqual(pass({mv: 'up'}), ['000002']); assert.deepEqual(pass({mv: 'up', by: 'm'}), ['000002']); assert.deepEqual(pass({mv: 'up', by: 'd'}), ['000001']);
  assert.deepEqual(pass({mv: 'dn', by: 'd'}), ['000002']); assert.deepEqual(pass({mv: 'dn', by: 'm'}), ['000001']); assert.deepEqual(pass({by: 'd'}), ['000001', '000002', '000003']);
  for (const t of [STOP5_T.basis, STOP5_T.bm, STOP5_T.bd, STOP5_T.dSay, '어제와 같아요']) {
    assert.doesNotMatch(t, /[A-Za-z%]|전망|예측|추천|매수|매도|사세요|사라|유망|신호|기회|확률/, t);
    assert.ok(t.replace(/\s/g, '').length <= 35, t); assert.equal(typeof EX[t], 'string', '영어판 짝 — ' + t);
  }
  assert.ok(src('su-en.js').includes('^어제보다 ([+−])'), '영어판 틀 — 어제보다 ±원');
  const css = src('su-sonja.css');
  assert.match(css, /ul\.su-sindl7\[data-by="m"\] \.su-scodv \{ display: none; \}/); assert.match(css, /ul\.su-sindl7\[data-by="d"\] \.su-scomv \{ display: none; \}/);
  assert.match(css, /\.su-scodv\[data-mv="up"\] \{ color: #D32F2F; \}/); assert.match(css, /\.su-scodv\[data-mv="dn"\] \{ color: #1565C0; \}/);
});
