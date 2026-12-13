// 로마 신 72 쪽 검사(#/roman · site/next/p-roman.js · p-roman.css · 자료 site/next/roman72.js)
//   사장님 2026-10-30(+03) 22:23 「그냥재미삼아 적절한곳에 배치해봐 둘리에」(docs/design/roman72-site-2026-10-31/order-0423.txt)
//   앞 일 2026-10-31 02:49(+08) 「이제는 로마신화에 72명 먼저 선정해」 — 고른 목록 docs/design/roman72-2026-10-31/roman72.json(다른 일꾼 맞대기 check.md)
//   쓰는 법: node scripts/atlas11/next/check_roman.mjs --base http://127.0.0.1:8826 [--pw /opt/node-tools/] [--out 결과.json] [--all]
//     다른 쪽 검사와 같은 꼴(--all · --limit · --shard 를 받음 — 이 검사는 늘 일흔두 자리를 모두 돎)
//   ① 자료(브라우저 없이) — 자리 일흔둘 · 무리 여덟(10 · 11 · 11 · 11 · 6 · 7 · 5 · 11) · 신 일흔둘이 한 번씩(겹침 0 · 빠짐 0)
//      · 신 이름 · 라틴 이름 · 한 줄 소개 · 무리 = 고른 목록 그대로(ONE_FIX 에 까닭을 적은 번호만 한 줄 소개를 뺌) · 빈 칸 0 · 영어 칸 한글 0
//      · 쓰지 않을 말 0(words.js screenHits) · 망치는 길 낱말 0(RUIN · 한국어 · 영어) · 옛 이름 0 · 이름을 글에 박지 않음({N}) · 낱말표가 바꾸는 말 0
//      · 고리 꼴(#/… 또는 고리 없음) · 모양 규칙(p-roman.css 글씨 var(--fs-n) · 여백 var(--sp-n))
//   ② 쪽 세 폭(320 · 360 · 390) + 320 「아주 크게」 — 제목 · 무리 여덟 · 단추 여덟 · 카드 일흔둘(자료 차례 · 자리 · 신 · 라틴 · 한 줄 · 왜 여기 · 무리 · 고리)
//      · 가로 넘침 0 · 누르는 것 48 넘게 · 글 19px 넘게 · 신 이름 24px 넘게 · 모든 글 대비 7 넘게 · 누르는 것 테 대비 3 넘게 · 밝은 종이 바탕 · 쓰지 않을 말 0
//      · 무리 단추를 누르면 그 무리가 화면 위에 옴 · 초점 테 대비 3 넘게
//   ③ 고리 — 카드가 가는 길마다 열어 봄(쪽이 그려짐 · 주소가 바뀌지 않음 · 화면 오류 0 · 종이 판 꺼짐) · 카드를 누르면 그 자리로 감
//   ④ 영어(?lang=en) — 제목 · html lang · 창 제목 영어 · 카드 영어 글 = 자료 · 남은 한글 0 · 같은 재기
//   ⑤ 길 — 둘이 단추 안 「로마 신 72」(서른아홉 스승 다음 줄) → 쪽 · 아래 단추 「둘이」가 지금 쪽 · 종이 판 켜짐 · 다른 쪽이면 꺼짐 · 영어 둘이 단추 안 이름 · 모르는 꼬리 주소도 같은 쪽
//   ⑥ 방 지킴이 이름표(사장님 2026-10-31 05:51(+03) 「응」 — 물음 「방마다 그 신 이름표도 달아 볼까요?」 · site/next/roman-tag.js · roman72.js ROOMS)
//      — 방마다 하나 · 그 방 지킴이 신 이름 · #/roman/<번호> · 쪽 맨 아래 카톡 줄 위 · 48px · 17px · 화면 안 · 이름표 없는 쪽(로마 신 72 · 시황 · 칩) 0
//      · 이름표 누름 → 로마 신 72 쪽 그 신 카드가 화면 안 · 테 · 영어 이름표 · 아주 크게 320 · 자료 짝(지킴이 신의 자리 고리가 그 방)
//   ⑦ 신 캐릭터 그림 · 불빛 지킴이(사장님 2026-10-31 07:32(+03) 「어 달면서 신들에 / 이미지도 캐릭터화해서 해」 · order-1332.txt · 그림 기계 scripts/atlas11/next/roman_art.mjs)
//      — ① 그림 일흔둘 = 기계가 그린 것 그대로 · 글자 · 글 속 style · 스크립트 · 바깥 고리 0 · 한 장 12KB 안 · 서로 다름 · 무리 테 빛 · 불빛 지킴이 표(LIGHTS) = SEATS 「talk」 차례
//      · ② 카드마다 얼굴(그 신 그림 · 이름 비움) · 서버가 일흔둘을 그림 꼴로 줌 · 내려 보면 일흔둘 모두 그려짐 · ⑥ 이름표 얼굴 = 그 방 신 그림(그려짐)
//      · 첫 화면 말하는 불빛 열하나 — 누를 때마다 말풍선 맨 위 「(얼굴) 지킴이 · 신 이름 ›」 = 그 불빛 자리 신 · 48px · 17px · 화면 안 · 누름 → 로마 신 72 그 신 카드 · 영어 · 아주 크게 320
//   ⑧ 얼굴 듣기(사장님 2026-10-31 10:58(+04) 「응」 — 물음 「신 얼굴을 누르면 그 신 이야기를 소리로 들려 드릴까요?」 · order-1558.txt · site/next/roman-say.js)
//      — 가짜 소리(speechSynthesis 바꿔 끼움)로 읽은 글을 맞댐: 이야기 = 「이름. 누구. 왜 여기」(카드 글 그대로 · 따로 셈) · ko-KR / en-US · 빠르기 0.9 · 높이 1 · 크기 0.96
//      · 로마 신 카드 얼굴 — 눌림 · 카드 테 · 다시 누르면 멈춤 · 다른 얼굴로 바꿈 · 끝나면 풂 · 주소 그대로 · 방 이름표 얼굴 — 글상자 = 듣는 말 · 쪽을 옮기면 멈춤
//      · 불빛 지킴이 얼굴 — 글상자 = 듣는 말 · 영어 · 소리 없는 휴대폰 = 글상자만(화면 오류 0) · 아주 크게 320 글상자 넘침 0
//   ⑨ 차례로 듣기(사장님 2026-10-31 12:23(+04) 「응」 — 물음 「말하는 불빛 열한 신 이야기를 차례로 이어서 들려 드릴까요?」 · order-1723.txt · roman-say.js sayAll · p-roman.js)
//      — 가짜 소리 줄(넣은 차례대로 하나씩 읽음)로 맞댐: 말하는 불빛 칸 맨 위(한 줄 아래 · 카드 위) 단추 하나 · 48px · 17px · 누름 → 열하나가 카드 차례대로 소리 줄에
//      · 읽는 말 = 「n번 불빛, 자리. 이름. 누구. 왜 여기」(카드 글 그대로 · 따로 셈) · 읽는 카드 테 · 얼굴 눌림 · 글상자 「지금 …」 · 다음 카드로 옮겨 감(화면 안)
//      · 다시 누름 = 멈춤 · 다른 얼굴 = 차례 멈추고 그 신만 · 지금 읽는 얼굴 = 모두 멈춤 · 끝까지 = 처음 모습 · 쪽 옮김 = 멈춤 · 영어 · 소리 없는 휴대폰 = 단추 없음 · 아주 크게 320 넘침 0
//   ⑩ 여덟 곳 차례로 듣기(사장님 2026-10-31 14:20(+04) 「응」 — 물음 「다른 일곱 곳 신 이야기에도 「차례로 듣기」 단추를 달아 드릴까요?」 · order-1920.txt)
//      — 곳마다 맨 위(한 줄 아래 · 카드 위)에 단추 하나 · 글 = 그곳 신 수(「열 신 · 열한 신 · 여섯 신 …」 따로 셈) · 56px · 곳마다 누름 → 그곳 카드 차례대로 소리 줄
//      · 다른 곳을 누르면 앞 곳은 처음 모습 · 여덟 곳 합쳐 일흔둘 모두 한 번씩 · 영어 글 · 아주 크게 320 여덟 단추 화면 안
//   ⑪ 첫 화면 말하는 불빛 차례로 듣기(사장님 2026-10-31 16:23(+04) 「응」 — 물음 「첫 화면 말하는 불빛도 차례로 이어서 들려 드릴까요?」 · order-2123.txt · home-talk.js)
//      — 뜻 줄 아래 · 불빛 판 위 단추 하나 「열한 불빛 차례로 듣기」 · 48px · 17px · 누름 → 열하나가 불빛 판 차례대로 소리 줄에 · 말 = 「소리로 듣기」가 그 불빛에서 읽는 말 그대로(따로 받아 맞댐)
//      · 읽는 불빛을 고름(말풍선이 따라 바뀜) · 불빛 · 다음 불빛 = 멈춤 · 칸 접음 = 멈춤 · 끝까지 = 마지막 불빛 · 영어 · 소리 없는 휴대폰 = 단추 없음 · 아주 크게 320 넘침 0
//   ⑫ 일흔두 신 모두 듣기(사장님 2026-10-31 19:41(+04) 「응」 — 물음 「로마 신 72 쪽에 일흔두 신을 한 번에 다 듣는 단추를 달아 드릴까요?」 · docs/design/roman72-site-2026-11-01/order-0041.txt)
//      — 쪽 맨 위(머리 글 아래 · 여덟 곳 단추 위)에 단추 하나 · 56px · 누름 → 일흔둘이 쪽 카드 차례 그대로 소리 줄에(곳 단추와 같은 말 · 따로 셈) · 첫 카드 테 · 글상자
//      · 곳 단추를 누르면 모두 듣기는 처음 모습 · 끝까지 = 처음 모습 · 영어 · 아주 크게 320 화면 안
//   ⑬ 멈춘 신부터 이어 듣기(사장님 2026-10-31 20:54(+04) 「응」 — 물음 「듣다가 멈춘 신부터 이어서 들을 수 있게 해 드릴까요?」 · docs/design/roman72-site-2026-11-01/order-0154.txt)
//      — 가짜 소리 줄을 손으로 넘김(__next): 멈추면 읽던 신 번호를 이 휴대폰에(atlas:roman-at) · 단추 「멈춘 신부터 이어 듣기」 + 「처음부터」 · 글상자 「멈춘 곳: …」
//      · 다시 열어도 그대로 · 이어 듣기 = 그 신부터 소리 줄 · 곳 단추 · 쪽 옮김으로 멈춰도 기억 · 「처음부터」 = 첫 신부터 · 끝까지 들으면 지움 · 영어 글
//   ⑭ 첫 화면 말하는 불빛 멈춘 불빛부터 이어 듣기(사장님 2026-11-01 23:19(+04) 「응」 — 물음 「말하는 불빛 열하나 듣기도 멈춘 불빛부터 이어 듣게 해 드릴까요?」 · docs/design/talk-resume-2026-11-02/order-0419.txt)
//      — 가짜 소리 줄을 손으로 넘김(__next): 멈추면 그 업종 · 읽던 불빛을 이 휴대폰에(atlas:talk-at) · 단추 「멈춘 불빛부터 이어 듣기」 + 「처음부터」(48px · 17px) · 「멈춘 곳: n번 …」
//      · 다시 열어 펼쳐도 그대로 · 이어 듣기 = 그 불빛부터 끝까지(처음 들을 때와 같은 말) · 칸 접음 · 쪽 옮김으로 멈춰도 기억 · 「처음부터」 = 기억 지우고 열하나 · 끝까지 들으면 지움
//      · 다른 업종 칸 = 처음 모습(기억은 하나 · 그 칸에서 멈추면 옮겨 감 · 앞 칸을 끝까지 들어도 다른 칸 기억은 그대로) · 망가진 기억 넷 = 처음 모습 · 영어 글 · 320 아주 크게 화면 안 · 소리 없는 휴대폰 = 단추 없음
//   실패가 하나라도 있으면 끝 코드 1(결과 파일은 --out 을 줄 때만)
import fs from 'node:fs/promises';
import {guard, guardEnd} from './net.mjs'; // 서버 막힘 지킴 · 자료 다시 받기(주문 1213-2359)
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {screenHits, RUIN, RUIN_OK} from '../../../site/next/words.js';
import {OLD_NAME_RE, NEW_NAME} from './rename.mjs';
import {cssRules} from './page_rules.mjs';
import {BRAND, josa} from '../../../site/next/brand.js';
import {GROUPS, GODS, ZONES, SEATS, ONE_FIX, ROOMS, roomOf, LIGHTS, artOf} from '../../../site/next/roman72.js';
import {svgOf, ART, GROUP_BG} from './roman_art.mjs';

const argv = process.argv.slice(2);
const arg = (k, d) => { const i = argv.indexOf(k); return i >= 0 && argv[i + 1] != null && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const require = createRequire(String(arg('--pw', process.env.PW_DIR || '/opt/node-tools/')).replace(/\/?$/, '/'));
const base = String(arg('--base', 'http://127.0.0.1:8826')).replace(/\/$/, ''), OUT = arg('--out', null);
const R = {schema: 'duri-check-roman-1', at: new Date().toISOString(), base, counts: {pass: 0, fail: 0}, fails: [], m: {}};
const check = (ok, name, why = '') => { if (ok) R.counts.pass++; else { R.counts.fail++; R.fails.push([name, String(why).slice(0, 300)]); console.log('실패', name, why ? '— ' + String(why).slice(0, 300) : ''); } };
const URL_OF = (hash, q = '') => `${base}/next/?v=${Date.now()}${q}${hash}`;
const HAN = /[가-힣ㄱ-ㅎㅏ-ㅣ]/;
const GLOSS = /갈래|몸값|한 회사 한 표|큰 회사는 크게|거래일|다섯 문|쉬는 돈|챕터/; // 낱말표(site/next/glossary.js)가 화면에서 바꾸는 말
const ZCOUNT = {home: 10, talk: 11, why: 11, dock: 11, top: 6, theme: 7, co: 5, more: 11};
const fillKo = s => String(s).split('{N}').join(NEW_NAME), fillEn = s => String(s).split('{N}').join(BRAND.en);
const SAFE = josa(NEW_NAME, '는') + ' 지난 기록만 보여 줘요. 사고팔기를 권하지 않아요.'; // 둘이 안전 문장(둘이 단추 안과 같은 글)
const WHY = {ko: '왜 여기?', en: 'Why here?'};

/* ── ① 자료 ── */
const LIST = JSON.parse(await fs.readFile(path.join(ROOT, 'docs/design/roman72-2026-10-31/roman72.json'), 'utf8'));
{
  check(SEATS.length === 72, '① 자리 일흔둘', SEATS.length);
  check(ZONES.length === 8 && ZONES.every(z => z.id in ZCOUNT), '① 무리 여덟', ZONES.map(z => z.id).join(','));
  const cnt = ZONES.map(z => SEATS.filter(s => s[0] === z.id).length), want = ZONES.map(z => ZCOUNT[z.id]);
  check(cnt.join() === want.join() && SEATS.every(s => s[0] in ZCOUNT), '① 무리마다 자리 수 10 · 11 · 11 · 11 · 6 · 7 · 5 · 11', cnt.join());
  check(SEATS.every((s, i) => i === 0 || ZONES.findIndex(z => z.id === s[0]) >= ZONES.findIndex(z => z.id === SEATS[i - 1][0])), '① 자리 차례 = 무리 차례');
  const gs = SEATS.map(s => s[4]);
  check(new Set(gs).size === 72 && gs.every(n => Number.isInteger(n) && n >= 1 && n <= 72), '① 신 일흔둘이 한 자리씩(겹침 0 · 빠짐 0)', [...Array(72)].map((_, i) => i + 1).filter(n => !gs.includes(n)).join(','));
  const people = LIST.groups.flatMap((g, k) => g.people.map(p => ({...p, g: k + 1})));
  check(people.length === 72 && LIST.groups.length === 6, '① 고른 목록 여섯 무리 · 일흔두 명', people.length);
  const bad = [];
  for (const p of people) {
    const x = GODS[p.n]; if (!x) { bad.push(`${p.n} 없음`); continue; }
    if (x[0] !== p.name || x[1] !== p.latin) bad.push(`${p.n} 이름 ${x[0]}/${x[1]} ≠ ${p.name}/${p.latin}`);
    if (x[3] !== p.one && !ONE_FIX[p.n]) bad.push(`${p.n} 한 줄 「${x[3]}」 ≠ 「${p.one}」`);
    if (x[5] !== p.g) bad.push(`${p.n} 무리 ${x[5]} ≠ ${p.g}`);
  }
  check(!bad.length && Object.keys(GODS).length === 72, '① 신 이름 · 라틴 · 한 줄 · 무리 = 고른 목록', bad.slice(0, 5).join(' | '));
  check(Object.keys(ONE_FIX).every(n => GODS[n] && String(ONE_FIX[n]).length > 10) && Object.keys(ONE_FIX).length <= 3, '① 한 줄을 바꾼 번호는 까닭과 함께 셋 이하', JSON.stringify(ONE_FIX));
  check(GROUPS.length === 6 && GROUPS.every((g, k) => g[0] === LIST.groups[k].name && g[1] && !HAN.test(g[1])), '① 무리 이름 = 고른 목록', GROUPS.map(g => g[0]).join(','));
  const ko = [], en = [], empty = [];
  for (const s of SEATS) { for (const k of [1, 2, 5, 6]) if (!String(s[k] ?? '').trim()) empty.push(`${s[4]} 칸 ${k}`); ko.push(s[1], s[5]); en.push(s[2], s[6]); }
  for (const [n, g] of Object.entries(GODS)) { for (const k of [0, 1, 2, 3, 4]) if (!String(g[k] ?? '').trim()) empty.push(`신 ${n} 칸 ${k}`); ko.push(g[0], g[3]); en.push(g[2], g[4]); }
  for (const z of ZONES) { ko.push(z.name[0], z.note[0]); en.push(z.name[1], z.note[1]); }
  for (const g of GROUPS) { ko.push(g[0]); en.push(g[1]); }
  check(!empty.length, '① 빈 칸 0', empty.slice(0, 5).join(' | '));
  const K = ko.map(fillKo).join('\n'), E = en.map(fillEn).join('\n');
  check(!en.some(s => HAN.test(s)), '① 영어 칸 한글 0', en.find(s => HAN.test(s)));
  check(!screenHits(K).length, '① 쓰지 않을 말 0', screenHits(K).join(' '));
  let k2 = K; for (const ok of RUIN_OK) k2 = k2.split(ok).join(''); const k3 = k2.replace(/\s+/g, '');
  const ruin = [];
  for (const r of RUIN) {
    for (const w of r.ko) if (k2.includes(w) || k3.includes(w.replace(/\s+/g, ''))) ruin.push(r.key + ' 「' + w + '」');
    for (const w of r.en) if (new RegExp('\\b' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i').test(E)) ruin.push(r.key + ' 「' + w + '」');
  }
  check(!ruin.length, '① 망치는 길 낱말 0(한국어 · 영어)', ruin.join(' | '));
  check(!OLD_NAME_RE.test(K + '\n' + E), '① 옛 이름 0', (K + E).match(OLD_NAME_RE)?.[0]);
  const nameKo = new RegExp(BRAND.ko + '(?!서)'), nameEn = new RegExp('\\b' + BRAND.en + '\\b'); // 「둘이서」(둘이 함께 — 보통 말)는 이름이 아님
  const own = [...SEATS.flatMap(x => [x[1], x[2], x[5], x[6]]), ...ZONES.flatMap(z => [...z.name, ...z.note])]; // 자리 · 무리 글(고른 목록의 한 줄 소개 「얼굴이 앞뒤 둘이에요」는 보통 말이라 셈 밖)
  check(!own.some(s => nameKo.test(s) || nameEn.test(s)), '① 이름을 글에 박지 않음({N} 으로 · 규칙 76)', own.filter(s => nameKo.test(s) || nameEn.test(s)).slice(0, 3).join(' | '));
  check(!GLOSS.test(K), '① 낱말표가 바꾸는 말 0', K.match(GLOSS)?.[0]);
  check(SEATS.every(s => s[3] === null || /^#\/[a-z0-9/]*$/.test(s[3])), '① 고리 꼴(#/… 또는 고리 없음)', SEATS.filter(s => !(s[3] === null || /^#\/[a-z0-9/]*$/.test(s[3]))).map(s => s[3]).join(','));
  { // 닫은 쪽 넷(사장님 2026-11-14 13:06 주문 1114-1306 ② — 오늘 시장 · 급등 · 달력 · 오늘의 이야기): 자리는 그대로(일흔둘) · 고리 없음 · 방 이름표 없음 · 닫은 주소로 가는 고리 0
    const SHUT_SEAT = ['오늘 시장', '급등', '달력', '오늘의 이야기'], shut = SEATS.filter(s => s[0] === 'more' && SHUT_SEAT.includes(s[1]));
    check(shut.length === 4 && shut.every(s => s[3] === null), '① 닫은 쪽 넷 자리 = 고리 없음(「제 쪽이 따로 없어요」 · 주문 1114-1306)', shut.map(s => s[1] + ' ' + s[3]).join(' · '));
    check(!SEATS.some(s => /^#\/(talk|surge|cal|today)(\/|$)/.test(s[3] ?? '')), '① 닫은 주소(#/talk · #/surge · #/cal · #/today)로 가는 고리 0', SEATS.filter(s => /^#\/(talk|surge|cal|today)(\/|$)/.test(s[3] ?? '')).map(s => s[3]).join(','));
    check(!['talk', 'surge', 'cal', 'today'].some(k => Object.hasOwn(ROOMS, k)), '① 방 이름표 표에 닫은 쪽 0', Object.keys(ROOMS).filter(k => ['talk', 'surge', 'cal', 'today'].includes(k)).join(','));
    check(SEATS.filter(s => s[3] === null && !shut.includes(s)).length <= 6, '① 고리 없는 자리 여섯 이하(제 주소가 없는 단추 · 쪽만 — 닫은 쪽 넷 밖)', SEATS.filter(s => s[3] === null && !shut.includes(s)).length);
  }
  check(SEATS.every(s => /요\.$/.test(s[5]) && /[.?”]$/.test(s[6])), '① 왜 여기 = 끝난 문장(…요. · 영어 마침표)', SEATS.filter(s => !(/요\.$/.test(s[5]) && /[.?”]$/.test(s[6]))).map(s => s[4]).join(','));
  const css = cssRules('site/next/p-roman.css'); check(!css.length, '① 모양 규칙(글씨 · 여백 잣대)', css.slice(0, 4).join(' | '));
  { // 방 지킴이 표(ROOMS) — 신마다 한 방 · 그 신의 자리 고리가 그 방 · 주소 → 신 셈(roomOf)
    const vals = Object.values(ROOMS), bad = [];
    for (const [key, n] of Object.entries(ROOMS)) {
      const seat = SEATS.find(x => x[4] === n); if (!seat) { bad.push(`${key} 신 ${n} 자리 없음`); continue; }
      const want = key === 's' ? null : key === 'w/*' ? /^#\/w\/[0-9A-Z]{6}$/ : key.startsWith('w/*/') ? new RegExp('^#\\/w\\/[0-9A-Z]{6}\\/' + key.slice(4) + '$') : new RegExp('^#\\/' + key.replace(/\//g, '\\/') + '$');
      if (want === null ? seat[3] !== null : !want.test(seat[3] ?? '')) bad.push(`${key} → ${n} 자리 고리 ${seat[3]}`);
    }
    check(!bad.length && new Set(vals).size === vals.length && vals.every(n => GODS[n]), '① 방 지킴이 표 = 자리 고리 · 신마다 한 방', bad.slice(0, 4).join(' | '));
    const cases = [['', '', 21], ['why', '', 43], ['why', '005930', 43], ['why', 'later', 36], ['t', '', 69], ['t', 'sprout/real', 34], ['t', 'i/x', null], ['w', '005930', 39], ['w', '005930/range', 18], ['f', 'ind', 17], ['f', 'rise', null], ['shorts', '', null], ['roman', '', null], ['s', 'x', 28], ['sage', 'socrates', 6]];
    const miss = cases.filter(([k, a, n]) => roomOf(k, a) !== n);
    check(!miss.length, '① 주소 → 방 지킴이 셈(roomOf)', JSON.stringify(miss));
    const tcss = cssRules('site/next/roman-tag.css'); check(!tcss.length, '① 이름표 모양 규칙(글씨 · 여백 잣대)', tcss.slice(0, 4).join(' | '));
    R.m.rooms = vals.length;
  }
  { // ⑦ 신 캐릭터 그림(site/next/roman-art · roman_art.mjs) · 불빛 지킴이 표(LIGHTS)
    const files = [], bad = [];
    for (let n = 1; n <= 72; n++) {
      let f = null; try { f = await fs.readFile(path.join(ROOT, 'site/next/roman-art', n + '.svg'), 'utf8'); } catch { bad.push(`${n} 파일 없음`); continue; }
      files.push(f);
      if (f !== svgOf(n)) bad.push(`${n} 기계가 그린 것과 다름(node scripts/atlas11/next/roman_art.mjs)`);
      if (/<script|<style|style=|<text|<image|<foreignObject|\son[a-z]+=|href=/i.test(f) || /http/i.test(f.replace('xmlns="http://www.w3.org/2000/svg"', ''))) bad.push(`${n} 글자 · style · 스크립트 · 바깥 고리`);
      if (Buffer.byteLength(f) > 12000) bad.push(`${n} ${Buffer.byteLength(f)}바이트(12KB 넘음)`);
      if (!f.includes(`stroke="${GROUP_BG[GODS[n][5]][1]}"`) || !f.startsWith('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"')) bad.push(`${n} 무리 테 빛 · 그림 틀`);
      if (artOf(n) !== `/next/roman-art/${n}.svg`) bad.push(`${n} 주소 ${artOf(n)}`);
    }
    check(!bad.length && files.length === 72 && Object.keys(ART).length === 72, '⑦ 그림 일흔둘 = 기계 그림 · 글자 · style · 스크립트 · 바깥 고리 0 · 12KB 안 · 무리 테', bad.slice(0, 5).join(' | '));
    check(new Set(files).size === 72, '⑦ 그림 일흔둘이 서로 다름', 72 - new Set(files).size);
    const talk = SEATS.filter(x => x[0] === 'talk'), lb = [];
    if (Object.keys(LIGHTS).length !== 11) lb.push('불빛 ' + Object.keys(LIGHTS).length);
    talk.forEach((x, i) => { if (LIGHTS[i + 1] !== x[4] || !x[1].startsWith(`${i + 1}번 불빛`) || !GODS[x[4]]) lb.push(`${i + 1} → ${LIGHTS[i + 1]} · 자리 ${x[1]} · 신 ${x[4]}`); });
    check(!lb.length, '⑦ 불빛 지킴이 표 = SEATS 「talk」 차례(n번 불빛 → 그 자리 신)', lb.slice(0, 4).join(' | '));
    R.m.art = {n: files.length, bytes: files.reduce((a, f) => a + Buffer.byteLength(f), 0)};
  }
  R.m.seats = SEATS.length; R.m.zones = cnt; R.m.links = new Set(SEATS.map(s => s[3]).filter(Boolean)).size;
}

/* ── 브라우저 ── */
const {chromium} = require('playwright');
const browser = await chromium.launch(process.env.PW_EXE ? {executablePath: process.env.PW_EXE} : {});
const BG = guard(browser, base); // 서버 막힘 지킴(주문 1213-2359 · net.mjs guard) — 막힌 쪽 열기는 쉬고 다시 엶 · 막힌 파일 때문에 난 오류 줄은 맡았다가 끝에 다시 받아 봄
const ctxOf = async (w, {font = 0, en = false} = {}) => {
  const ctx = await browser.newContext({viewport: {width: w, height: 800}, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: en ? 'en-US' : 'ko-KR', timezoneId: 'Asia/Seoul', reducedMotion: 'reduce'});
  await ctx.addInitScript(([f]) => { try { localStorage.setItem('atlas:essence-seen', 'true'); localStorage.setItem('atlas:white-seen', 'true'); if (f) localStorage.setItem('atlas:font', String(f)); } catch { /* 기억 못 함 */ } }, [font]);
  return ctx;
};
const errsOf = p => { const e = []; p.on('pageerror', x => { if (!BG.holdErr(x)) e.push(String(x.message).slice(0, 160)); }); return e; }; // 막힌 모듈 때문에 난 오류는 맡아 둠(BG.holdErr · 주문 1213-2359)
const ready = p => p.waitForFunction(() => !document.querySelector('#view .boot') && !!document.querySelector('#view .rm, #view .empty'), null, {timeout: 20000}).then(() => true, () => false);
const go = async (p, hash) => { await p.evaluate(h => { location.hash = h; }, hash); return ready(p); };
/** 화면 재기(화면 안에서 돎 — 바깥 이름을 쓰지 않음) — 넘침 · 작은 글 · 작은 누름 · 칸 밖 · 글씨체 · 대비 · 남은 한글(check_sage 와 같은 셈 · 라틴 이름 lang="la" 은 쓰지 않을 말 셈 밖) */
function measureInPage() {
  const v = document.querySelector('#view'), W = document.documentElement.clientWidth, out = {sw: document.documentElement.scrollWidth, cw: W, small: [], tiny: [], text: [], han: [], over: []};
  const vis = e => { const r = e.getBoundingClientRect(); if (!r.width || !r.height) return false; for (let x = e; x && x !== document.body; x = x.parentElement) { const s = getComputedStyle(x); if (s.display === 'none' || s.visibility === 'hidden') return false; } return true; };
  for (const e of v.querySelectorAll('.rm a[href], .rm button')) { if (!vis(e)) continue; const r = e.getBoundingClientRect(); if (r.width < 47.5 || r.height < 47.5) out.small.push(`${e.className} ${Math.round(r.width)}×${Math.round(r.height)} 「${e.textContent.trim().slice(0, 14)}」`); if (r.right > W + 0.5 || r.left < -0.5) out.over.push(`${e.className} ${Math.round(r.left)}~${Math.round(r.right)}`); }
  const z = parseFloat(getComputedStyle(v).zoom) || 1;
  const rgb = x => { const m = /rgba?\(([^)]+)\)/.exec(x || ''); if (!m) return null; const q = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return {r: q[0], g: q[1], b: q[2], a: q.length > 3 ? q[3] : 1}; };
  const lin = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const lum = c => 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const mix = (top, under) => ({r: top.r * top.a + under.r * (1 - top.a), g: top.g * top.a + under.g * (1 - top.a), b: top.b * top.a + under.b * (1 - top.a), a: 1});
  const bgOf = el => { const st = []; for (let e = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c && c.a > 0) { st.push(c); if (c.a >= 1) break; } } let c = {r: 255, g: 255, b: 255, a: 1}; for (const x of st.reverse()) c = mix(x, c); return c; };
  out.ser = []; out.lt19 = []; out.low7 = []; out.ui3 = []; out.big = [];
  out.paper = getComputedStyle(v).backgroundColor; out.pg = document.documentElement.classList.contains('pg-roman');
  for (const e of v.querySelectorAll('.rm a[href], .rm button')) { if (!vis(e)) continue; const cs = getComputedStyle(e), own = rgb(cs.backgroundColor), around = bgOf(e.parentElement), bd = parseFloat(cs.borderTopWidth) > 0 ? rgb(cs.borderTopColor) : null;
    const edge = Math.max(own && own.a > 0 ? ratio(mix(own, around), around) : 0, bd && bd.a > 0 ? ratio(mix(bd, around), around) : 0);
    if (((own && own.a > 0 && ratio(mix(own, around), around) > 1.05) || (bd && bd.a > 0)) && edge < 3) out.ui3.push(`${e.className} ${edge.toFixed(2)} 「${e.textContent.trim().slice(0, 14)}」`); }
  for (const e of v.querySelectorAll('.rm-gn')) { const f = parseFloat(getComputedStyle(e).fontSize) * z; if (f < 23.9) out.big.push(`${e.textContent.trim().slice(0, 12)} ${f}px`); }
  const w = document.createTreeWalker(v, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const el = n.parentElement, t = n.nodeValue.trim(); if (!t || !el || !el.closest('.rm') || !vis(el)) continue;
    const fs = parseFloat(getComputedStyle(el).fontSize) * z; if (fs < 16.9) out.tiny.push(`${t.slice(0, 16)} ${fs}px`);
    { const cs = getComputedStyle(el), fam = cs.fontFamily, fg = rgb(cs.color), bg = bgOf(el), first = fam.split(',')[0].trim().replace(/["']/g, '');
      if (/gowun|batang|바탕/i.test(fam) || /^serif$/i.test(first)) out.ser.push(`${t.slice(0, 12)} ${first}`);
      if (fs < 18.9) out.lt19.push(`${t.slice(0, 16)} ${fs}px`);
      if (fg) { const c = ratio(mix(fg, bg), bg); if (c < 7) out.low7.push(`${el.className || el.tagName} ${c.toFixed(2)} 「${t.slice(0, 14)}」`); } }
    if (!el.closest('#view [lang="la"]')) out.text.push(t);
    if (/[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(t) && !el.closest('[lang="ko"]')) out.han.push(t.slice(0, 40));
    const cs = getComputedStyle(el); if (el.scrollWidth > el.clientWidth + 1 && cs.overflowX === 'visible' && cs.display !== 'inline') out.over.push(`${el.className || el.tagName} 「${t.slice(0, 16)}」 ${el.scrollWidth}>${el.clientWidth}`);
  }
  return out;
}
const MEASURE = p => p.evaluate(measureInPage).catch(e => ({err: String(e.message)}));
const judge = (tag, m, {en = false} = {}) => {
  if (m.err) return check(false, `${tag} 재기`, m.err);
  check(m.sw <= m.cw, `${tag} 가로 넘침 0`, `${m.sw}>${m.cw}`);
  check(!m.small.length, `${tag} 누르는 것 48 넘게`, m.small.slice(0, 3).join(' | '));
  check(!m.tiny.length, `${tag} 글 17px 넘게`, m.tiny.slice(0, 3).join(' | '));
  check(!m.over.length, `${tag} 칸 밖 · 칸 안 넘친 글 0`, m.over.slice(0, 3).join(' | '));
  check(!m.ser.length, `${tag} 바탕체 0 · 글씨체 하나`, m.ser.slice(0, 3).join(' | '));
  check(!m.lt19.length, `${tag} 글 19px 넘게`, m.lt19.slice(0, 3).join(' | '));
  check(!m.big.length, `${tag} 신 이름 24px 넘게`, m.big.slice(0, 3).join(' | '));
  check(!m.low7.length, `${tag} 글 대비 7 넘게`, m.low7.slice(0, 3).join(' | '));
  check(!m.ui3.length, `${tag} 누르는 것 테 대비 3 넘게`, m.ui3.slice(0, 3).join(' | '));
  check(m.pg && /^rgb\(253, 249, 245\)$/.test(m.paper), `${tag} 밝은 종이 바탕`, `${m.pg} ${m.paper}`);
  if (!en) { const hit = screenHits(m.text.join('\n')); check(!hit.length, `${tag} 쓰지 않을 말 0`, hit.join(' ')); check(m.text.length > 300, `${tag} 잰 글 수`, m.text.length); }
  else check(!m.han.length, `${tag} 남은 한글 0`, m.han.slice(0, 3).join(' | '));
};
/** 카드 일흔둘 읽기(화면 안) */
const readCards = p => p.evaluate(() => [...document.querySelectorAll('#view .rm-card')].map(c => ({
  tag: c.tagName.toLowerCase(), href: c.querySelector('a.rm-goa')?.getAttribute('href') ?? null, goT: c.querySelector('a.rm-goa')?.textContent.replace(/\s+/g, '') ?? null, no: c.querySelector('.rm-no')?.textContent.trim() ?? null, links: c.querySelectorAll('a').length, n: +c.dataset.n, zone: c.closest('section.rm-zone')?.id ?? null,
  spot: c.querySelector('.rm-spot')?.textContent.trim(), name: c.querySelector('.rm-gn')?.textContent.trim(), la: c.querySelector('.rm-la')?.textContent.trim() ?? null,
  laLang: c.querySelector('.rm-la')?.getAttribute('lang') ?? null, one: c.querySelector('.rm-one')?.textContent.trim(), wl: c.querySelector('.rm-wl')?.textContent.trim(),
  why: c.querySelector('.rm-wt')?.textContent.trim(), grp: c.querySelector('.rm-grp')?.textContent.trim(),
  av: c.querySelector('.rm-god > button.rm-av > img')?.getAttribute('src') ?? null, avAlt: c.querySelector('.rm-god > button.rm-av > img')?.getAttribute('alt') ?? null,
  avL: c.querySelector('.rm-god > button.rm-av')?.getAttribute('aria-label') ?? null, avP: c.querySelector('.rm-god > button.rm-av')?.getAttribute('aria-pressed') ?? null, nest: !!c.querySelector('a button, button a')})));
const cardsOk = (cards, en) => {
  const bad = [];
  if (cards.length !== 72) bad.push('카드 ' + cards.length);
  SEATS.forEach((s, i) => {
    const c = cards[i], g = GODS[s[4]]; if (!c) return;
    const want = en
      ? {spot: fillEn(s[2]), name: g[2], la: g[1] !== g[2] ? g[1] : null, one: g[4], why: fillEn(s[6]), grp: GROUPS[g[5] - 1][1], wl: WHY.en}
      : {spot: fillKo(s[1]), name: g[0], la: g[1], one: g[3], why: fillKo(s[5]), grp: GROUPS[g[5] - 1][0], wl: WHY.ko};
    for (const [k, v] of Object.entries(want)) if (c[k] !== v) bad.push(`${i + 1} ${k} 「${c[k]}」 ≠ 「${v}」`);
    if (c.n !== s[4]) bad.push(`${i + 1} 신 번호 ${c.n} ≠ ${s[4]}`);
    if (c.zone !== 'rm-z-' + s[0]) bad.push(`${i + 1} 무리 ${c.zone}`);
    if (c.tag !== 'div' || c.nest || (s[3] ? (c.href !== s[3] || c.links !== 1 || c.goT !== (en ? 'Gothere›' : '가보기›')) : (c.href !== null || c.links !== 0 || c.no !== (en ? 'No page of its own' : '제 쪽이 따로 없어요')))) bad.push(`${i + 1} 고리 ${c.tag} ${c.href} 「${c.goT}」 「${c.no}」 ≠ ${s[3]}`); // 카드 = 칸 · 고리는 「가 보기 ›」 하나(order-1558 — 얼굴 단추와 나눔)
    if (c.la !== null && c.laLang !== 'la') bad.push(`${i + 1} 라틴 이름 말(lang)`);
    if (c.av !== artOf(s[4]) || c.avAlt !== '') bad.push(`${i + 1} 얼굴 ${c.av} · 이름 「${c.avAlt}」`); // 신 캐릭터 그림(order-1332) — 이름이 바로 옆이라 그림 이름은 비움
    if (c.avL !== (en ? `Hear ${g[2]}’s story` : `${g[0]} 이야기 듣기`) || c.avP !== 'false') bad.push(`${i + 1} 얼굴 단추 읽는 이름 「${c.avL}」 · 눌림 ${c.avP}`); // 얼굴 = 듣기 단추(order-1558)
  });
  return bad;
};

try {
  // ② 쪽 세 폭 + 아주 크게
  for (const [w, font] of [[320, 0], [360, 0], [390, 0], [320, 2]]) {
    const tag = `② ${w}${font ? ' 아주 크게' : ''}`, ctx = await ctxOf(w, {font}), p = await ctx.newPage(), errs = errsOf(p);
    await p.goto(URL_OF('#/roman'), {waitUntil: 'load', timeout: 60000});
    if (!await ready(p)) { check(false, `${tag} 쪽`, '안 그려짐'); await ctx.close(); continue; }
    const s = await p.evaluate(() => ({h1: document.querySelector('#view h1')?.textContent.trim(), zones: [...document.querySelectorAll('#view section.rm-zone')].map(e => e.id),
      jumps: [...document.querySelectorAll('#view .rm-jump')].map(b => [b.dataset.z, b.querySelector('b')?.textContent.trim(), b.querySelector('.rm-jc')?.textContent.trim()]),
      safe: document.querySelector('#view .rm .safe')?.textContent.trim(), title: document.title, kk: document.querySelectorAll('#view .rm-zone .kk-box').length}));
    check(s.h1 === '로마 신 72', `${tag} 제목`, s.h1);
    check(s.zones.join() === ZONES.map(z => 'rm-z-' + z.id).join(), `${tag} 무리 여덟(차례)`, s.zones.join());
    check(s.jumps.length === 8 && s.jumps.every((j, k) => j[0] === ZONES[k].id && j[1] === fillKo(ZONES[k].name[0]) && j[2] === `${ZCOUNT[ZONES[k].id]}자리`), `${tag} 무리 단추 여덟(이름 · 자리 수)`, JSON.stringify(s.jumps[0]));
    const bad = cardsOk(await readCards(p), false);
    check(!bad.length, `${tag} 카드 일흔둘 = 자료(차례 · 자리 · 신 · 라틴 · 한 줄 · 왜 여기 · 무리 · 고리)`, bad.slice(0, 4).join(' | '));
    check(s.safe === SAFE, `${tag} 안전 문장`, s.safe);
    check(s.title === '로마 신 72 · ' + NEW_NAME, `${tag} 창 제목`, s.title);
    check(s.kk === 8, `${tag} 무리마다 카톡 단추 하나`, s.kk);
    judge(tag, await MEASURE(p));
    if (w === 390 && !font) { // ⑦ 얼굴 일흔둘 — 서버가 그림 꼴로 줌 · 내려 보면 모두 그려짐(화면 가까이 올 때 받음 · 사진 찍기 전에)
      // 한 번에 여섯 장씩 · 장마다 세 번까지(진짜 사이트 큰 검사 3/11 — 일흔두 장을 한꺼번에 부르니 한 장이 30초 넘게 안 옴 · 2026-10-31 15:17)
      const getArt = async k => { let last = ''; for (let t = 0; t < 3; t++) { try { const r = await p.request.get(base + artOf(k), {timeout: 30000}); if (r.ok() && /image\/svg\+xml/.test(r.headers()['content-type'] ?? '')) return null; last = `${k} ${r.status()} ${r.headers()['content-type']}`; } catch (e) { last = `${k} ${String(e.message).split('\n')[0]}`; } await new Promise(r => setTimeout(r, 1500)); } return last; };
      const srv = []; for (let i = 0; i < 72; i += 6) srv.push(...await Promise.all(Array.from({length: Math.min(6, 72 - i)}, (_, j) => getArt(i + j + 1))));
      check(!srv.filter(Boolean).length, '⑦ 서버가 그림 일흔둘을 그림 꼴(image/svg+xml)로 줌', srv.filter(Boolean).slice(0, 3).join(' | '));
      const im = await p.evaluate(async () => { for (let y = 0, H = document.documentElement.scrollHeight; y < H; y += 500) { scrollTo(0, y); await new Promise(r => setTimeout(r, 80)); }
        const a = [...document.querySelectorAll('#view .rm-av img')]; for (let i = 0; i < 100 && a.some(x => !(x.complete && x.naturalWidth > 0)); i++) await new Promise(r => setTimeout(r, 100));
        scrollTo(0, 0); return {n: a.length, ok: a.filter(x => x.complete && x.naturalWidth > 0).length, w: [...new Set(a.map(x => Math.round(x.getBoundingClientRect().width)))]}; });
      check(im.n === 72 && im.ok === 72 && im.w.join() === '64', '⑦ 내려 보면 얼굴 일흔둘이 모두 그려짐(64px)', JSON.stringify(im));
    }
    if (w === 390 && !font && OUT) { // 결과 폴더에 사진 셋(깃허브 결과와 함께 main 에 남음 — 끝 보고 그림) — 머리 · 말하는 불빛 무리 · 다른 쪽 무리
      const shot = async (name, sel) => { if (sel) await p.evaluate(q => { const e = document.querySelector(q); if (e) window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - 70); }, sel); await p.waitForTimeout(250); await p.screenshot({path: path.join(path.dirname(OUT), name), type: 'jpeg', quality: 70}).catch(() => {}); };
      await shot('roman-top.jpg', null); await shot('roman-talk.jpg', '#rm-z-talk'); await shot('roman-more.jpg', '#rm-z-more .rm-grid'); await p.evaluate(() => window.scrollTo(0, 0));
    }
    if (w === 390 && !font) {
      for (let i = 0; i < 40; i++) { await p.keyboard.press('Tab'); if (await p.evaluate(() => !!document.activeElement?.closest('#view .rm'))) break; }
      const fr = await p.evaluate(() => {
        const e = document.activeElement; if (!e?.closest('#view .rm')) return {ok: false, why: '글판 안에 초점이 안 감 ' + (e?.tagName ?? '')};
        const rgb = x => { const m = /rgba?\(([^)]+)\)/.exec(x || ''); if (!m) return null; const q = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return {r: q[0], g: q[1], b: q[2], a: q.length > 3 ? q[3] : 1}; };
        const lin = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }, lum = c => 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
        let bg = null; for (let x = e.parentElement; x; x = x.parentElement) { const c = rgb(getComputedStyle(x).backgroundColor); if (c && c.a >= 1) { bg = c; break; } }
        const cs = getComputedStyle(e), oc = rgb(cs.outlineColor), on = cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0;
        if (!on || !oc || !bg) return {ok: false, why: `테 없음 ${cs.outlineStyle} ${cs.outlineWidth}`};
        const a = lum(oc), b = lum(bg), r = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        return {ok: r >= 3, why: `${e.className} 테 ${cs.outlineColor} · ${r.toFixed(2)}`};
      });
      check(fr.ok, `${tag} 초점 테 대비 3 넘게`, fr.why);
      for (const zid of ['talk', 'co', 'more']) {
        await p.locator(`#view .rm-jump[data-z="${zid}"]`).click(); await p.waitForTimeout(700);
        const top = await p.evaluate(id => document.getElementById('rm-z-' + id)?.getBoundingClientRect().top, zid);
        check(top != null && top >= 0 && top < 200, `${tag} 무리 단추 → ${zid} 가 화면 위`, top);
      }
    }
    check(!errs.length, `${tag} 화면 오류 0`, errs.join(' | ')); await ctx.close();
  }

  // ③ 고리 — 카드가 가는 길마다 열어 봄 · 카드 누름
  {
    const ctx = await ctxOf(390), p = await ctx.newPage(), errs = errsOf(p);
    await p.goto(URL_OF('#/roman'), {waitUntil: 'load', timeout: 60000}); await ready(p);
    const hrefs = [...new Set(SEATS.map(s => s[3]).filter(Boolean))];
    for (const hr of hrefs) {
      await p.evaluate(h => { location.hash = h; }, hr);
      const ok = await p.waitForFunction(() => !document.querySelector('#view .boot') && document.querySelector('#view')?.children.length > 0 && !document.querySelector('#view .rm'), null, {timeout: 20000}).then(() => true, () => false);
      await p.waitForTimeout(150);
      const s = await p.evaluate(() => ({hash: location.hash, h1: document.querySelector('#view h1')?.textContent.trim() ?? '', title: document.title, pg: document.documentElement.classList.contains('pg-roman'), n: document.querySelectorAll('#view *').length}));
      check(ok && s.hash === hr, `③ ${hr} 열림 · 주소 그대로`, `${ok} ${s.hash}`);
      check(s.n > 5 && !/없는 (주소|회사|채널)/.test(s.h1 + s.title), `③ ${hr} 쪽이 그려짐`, `${s.h1} · ${s.title} · ${s.n}`);
      check(!s.pg, `③ ${hr} 종이 판 꺼짐`, s.pg);
      await p.evaluate(() => { location.hash = '#/roman'; }); await ready(p);
    }
    check(!errs.length, '③ 고리 화면 오류 0', errs.join(' | '));
    // 카드 누름 — 서른아홉 스승 카드 → #/sage
    await p.evaluate(() => { location.hash = '#/roman'; }); await ready(p);
    const card = p.locator('#view .rm-card a.rm-goa[href="#/sage"]'); await card.scrollIntoViewIfNeeded(); await card.click(); // 「가 보기 ›」(order-1558 — 카드 전체 고리 대신)
    check(await p.waitForFunction(() => location.hash === '#/sage' && document.querySelectorAll('#view .sg-tile').length > 0, null, {timeout: 10000}).then(() => true, () => false), '③ 서른아홉 스승 카드 「가 보기」 누름 → 그 쪽');
    R.m.linkPages = hrefs.length; await ctx.close();
  }

  // ④ 영어
  {
    const ctx = await ctxOf(390, {en: true}), p = await ctx.newPage(), errs = errsOf(p);
    await p.goto(URL_OF('#/roman', '&lang=en'), {waitUntil: 'load', timeout: 60000});
    if (await ready(p)) {
      await p.waitForTimeout(300);
      const s = await p.evaluate(() => ({h1: document.querySelector('#view h1')?.textContent.trim(), lang: document.documentElement.lang, title: document.title,
        jumps: [...document.querySelectorAll('#view .rm-jump b')].map(e => e.textContent.trim()), why: document.querySelector('#view .rm-wl')?.textContent.trim()}));
      check(s.h1 === '72 Roman Gods' && s.lang === 'en', '④ 제목 · html lang', `${s.h1} · ${s.lang}`);
      check(!HAN.test(s.title) && s.title.startsWith('72 Roman Gods'), '④ 창 제목 영어', s.title);
      check(s.jumps.join('|') === ZONES.map(z => fillEn(z.name[1])).join('|'), '④ 무리 이름 영어', s.jumps.join('|'));
      const bad = cardsOk(await readCards(p), true);
      check(!bad.length, '④ 카드 일흔둘 영어 글 = 자료', bad.slice(0, 4).join(' | '));
      judge('④ 영어', await MEASURE(p), {en: true});
    } else check(false, '④ 영어 쪽', '안 그려짐');
    check(!errs.length, '④ 화면 오류 0', errs.join(' | ')); await ctx.close();
  }

  // ⑤ 길 — 둘이 단추 안 · 아래 단추 · 종이 판 · 영어 이름 · 꼬리 주소
  {
    const ctx = await ctxOf(390), p = await ctx.newPage(), errs = errsOf(p);
    await p.goto(URL_OF('#/dori'), {waitUntil: 'load', timeout: 60000});
    await p.waitForFunction(() => !!document.querySelector('#view .dm a[href="#/roman"]'), null, {timeout: 15000}).catch(() => {});
    const dm = await p.evaluate(() => { const a = [...document.querySelectorAll('#view .dm a')]; const i = a.findIndex(x => x.getAttribute('href') === '#/roman'); return {i, text: a[i]?.textContent.trim(), prev: a[i - 1]?.getAttribute('href'), h: a[i]?.getBoundingClientRect().height}; });
    check(dm.i >= 0 && dm.text?.startsWith('로마 신 72'), '⑤ 손자병법 단추 안 「로마 신 72」', JSON.stringify(dm));
    check(dm.prev === '#/sage', '⑤ 서른아홉 스승 다음 줄', dm.prev);
    check(dm.h >= 47.5, '⑤ 줄 높이 48 넘게', dm.h);
    if (dm.i >= 0) { await p.locator('#view .dm a[href="#/roman"]').click(); check(await p.waitForFunction(() => document.querySelectorAll('#view .rm-card').length === 72, null, {timeout: 10000}).then(() => true, () => false), '⑤ 손자병법 단추 안 → 로마 신 72'); }
    if (OUT) { await go(p, '#/dori'); await p.waitForTimeout(200); await p.screenshot({path: path.join(path.dirname(OUT), 'roman-dori.jpg'), type: 'jpeg', quality: 70}).catch(() => {}); await go(p, '#/roman'); }
    const tab = await p.evaluate(() => document.querySelector('.tabs a[data-tab="dori"]')?.getAttribute('aria-current'));
    check(tab === 'page', '⑤ 아래 단추 「손자병법」가 지금 쪽', tab);
    const paper = () => p.evaluate(() => ({pg: document.documentElement.classList.contains('pg-roman'), sage: document.documentElement.classList.contains('pg-sage'), bg: getComputedStyle(document.querySelector('#view')).backgroundColor}));
    const on = await paper(); check(on.pg && !on.sage && on.bg === 'rgb(253, 249, 245)', '⑤ 로마 신 72에서 종이 판 켜짐', JSON.stringify(on));
    await go(p, '#/dori'); await p.waitForFunction(() => !!document.querySelector('#view .dm'), null, {timeout: 8000}).catch(() => {});
    const off = await paper(); check(!off.pg && off.bg !== 'rgb(253, 249, 245)', '⑤ 다른 쪽(#/dori)으로 가면 종이 판 꺼짐', JSON.stringify(off));
    await go(p, '#/roman/nobody'); await p.waitForTimeout(100);
    check(await p.evaluate(() => document.querySelectorAll('#view .rm-card').length) === 72, '⑤ 모르는 꼬리 주소(#/roman/nobody)도 같은 쪽');
    check(!errs.length, '⑤ 화면 오류 0', errs.join(' | ')); await ctx.close();
    const c2 = await ctxOf(390, {en: true}), q = await c2.newPage(), e2 = errsOf(q);
    await q.goto(URL_OF('#/dori', '&lang=en'), {waitUntil: 'load', timeout: 60000});
    await q.waitForFunction(() => !!document.querySelector('#view .dm a[href="#/roman"]'), null, {timeout: 15000}).catch(() => {}); await q.waitForTimeout(300);
    const en = await q.evaluate(() => document.querySelector('#view .dm a[href="#/roman"]')?.textContent.trim());
    check(en?.startsWith('72 Roman Gods') && !HAN.test(en), '⑤ 영어 손자병법 단추 안 「72 Roman Gods」', en);
    check(!e2.length, '⑤ 영어 화면 오류 0', e2.join(' | ')); await c2.close();
  }

  // ⑥ 방 지킴이 이름표 — 방마다(390) · 없는 쪽 · 누름 → 그 신 카드 · 영어 · 아주 크게 320
  {
    const routeOf = key => (key === '' ? '#/' : key === 's' ? '#/s/ZZZZZZ/2026-13-40/0/s' : key === 'w/*' ? '#/w/005930' : key.startsWith('w/*/') ? '#/w/005930/' + key.slice(4) : '#/' + key);
    const readTag = q => q.evaluate(() => {
      const e = document.querySelector('#view > .rmt'); if (!e) return null;
      const pill = e.querySelector('.rmt-p'), k = e.querySelector('a.rmt-k'), f = e.querySelector('button.rms-face'), fr = f?.getBoundingClientRect(), kr = k?.getBoundingClientRect();
      const r = (pill ?? e).getBoundingClientRect(), kk = document.querySelector('#view > .kk-pgrow'), z = parseFloat(getComputedStyle(document.querySelector('#view')).zoom) || 1;
      return {n: document.querySelectorAll('#view .rmt').length, href: k?.getAttribute('href') ?? null, label: e.querySelector('.rmt-l')?.textContent.trim(), name: e.querySelector('.rmt-n')?.textContent.trim(),
        im: f?.querySelector('img')?.getAttribute('src') ?? null, imAlt: f?.querySelector('img')?.getAttribute('alt') ?? null, faceL: f?.getAttribute('aria-label') ?? null, faceH: fr ? Math.round(Math.min(fr.width, fr.height)) : 0, linkH: kr ? Math.round(kr.height) : 0, linkW: kr ? Math.round(kr.width) : 0,
        cap: e.querySelector('.rms-cap')?.hidden ?? null, nest: !!e.querySelector('a button, button a'),
        h: Math.round(r.height), left: Math.round(r.left), right: Math.round(r.right), vw: document.documentElement.clientWidth, sw: document.documentElement.scrollWidth,
        fs: Math.min(...[...e.querySelectorAll('span, b')].map(x => parseFloat(getComputedStyle(x).fontSize) * z)), kkAfter: kk ? !!(e.compareDocumentPosition(kk) & Node.DOCUMENT_POSITION_FOLLOWING) : null};
    });
    const waitTag = (q, n) => q.waitForFunction(n => document.querySelector('#view > .rmt')?.dataset.n === String(n), n, {timeout: 15000}).then(() => true, () => false);
    const tagOk = (tag, s, n, en = false) => {
      check(!!s, `${tag} 이름표 있음`, 'null');
      if (!s) return;
      check(s.n === 1, `${tag} 이름표 하나`, s.n);
      check(s.href === '#/roman/' + n && s.label === (en ? 'Room guardian' : '이 방 지킴이') && s.name === (en ? GODS[n][2] : GODS[n][0]), `${tag} 이름 · 고리 = 자료`, `${s.label} · ${s.name} · ${s.href}`);
      check(s.h >= 47.5 && s.fs >= 16.9 && s.left >= 0 && s.right <= s.vw + 0.5 && s.sw <= s.vw, `${tag} 48px · 17px · 화면 안`, JSON.stringify(s));
      check(s.kkAfter !== false, `${tag} 카톡 쪽 줄 위`, s.kkAfter);
      check(s.im === artOf(n) && s.imAlt === '', `${tag} 얼굴 = 그 방 신 그림(이름 비움 · order-1332)`, `${s.im} 「${s.imAlt}」`);
      check(s.faceL === (en ? `Hear ${GODS[n][2]}’s story` : `${GODS[n][0]} 이야기 듣기`) && s.faceH >= 47.5 && s.linkH >= 47.5 && s.linkW >= 47.5 && s.cap === true && !s.nest, `${tag} 얼굴 = 듣기 단추 · 이름 고리 48px · 글상자 숨김 · 단추와 고리 나눔(order-1558)`, `${s.faceL} ${s.faceH} ${s.linkH}×${s.linkW} 글상자 ${s.cap} 겹침 ${s.nest}`);
    };
    const tagImg = q => q.evaluate(async () => { const e = document.querySelector('#view > .rmt'); e?.scrollIntoView({block: 'center'}); const im = e?.querySelector('button.rms-face img'); for (let i = 0; i < 40 && im && !(im.complete && im.naturalWidth > 0); i++) await new Promise(r => setTimeout(r, 100)); return !!im && im.complete && im.naturalWidth > 0; });
    const ctx = await ctxOf(390), p = await ctx.newPage(), errs = errsOf(p);
    await p.goto(URL_OF('#/dori'), {waitUntil: 'load', timeout: 60000}); await p.waitForTimeout(300);
    for (const [key, n] of Object.entries(ROOMS)) {
      const hr = routeOf(key), tag = `⑥ ${hr}`;
      await p.evaluate(h => { location.hash = h; }, hr);
      const ok = await waitTag(p, n); await p.waitForTimeout(ok ? 1700 : 0); // 늦게 붙는 줄(다음 한 줄 · 카톡 줄 · 쿠폰 칸)이 다 붙은 뒤 자리를 봄
      tagOk(tag, await readTag(p), n);
    }
    for (const hr of ['#/roman', '#/shorts', '#/f/rise']) {
      await p.evaluate(h => { location.hash = h; }, hr); await p.waitForTimeout(2500);
      check(await p.evaluate(() => document.querySelectorAll('#view .rmt').length) === 0, `⑥ ${hr} 이름표 없음(지킴이 없는 쪽)`);
    }
    // 누름 — 서른아홉 스승 이름표 → #/roman/6 · 그 카드가 화면 안 · 테
    await p.evaluate(() => { location.hash = '#/sage'; }); await waitTag(p, ROOMS.sage);
    await p.locator('#view > .rmt a.rmt-k').scrollIntoViewIfNeeded(); await p.locator('#view > .rmt a.rmt-k').click(); // 이름 고리(얼굴은 듣기 단추 — order-1558)
    const ok = await p.waitForFunction(n => { const c = document.querySelector(`#view .rm-card[data-n="${n}"]`); if (!c || !c.classList.contains('rm-on')) return false; const r = c.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }, ROOMS.sage, {timeout: 8000}).then(() => true, () => false);
    check(ok && await p.evaluate(() => location.hash) === '#/roman/' + ROOMS.sage, '⑥ 이름표 누름 → 로마 신 72 그 신 카드(화면 안 · 테)', await p.evaluate(() => location.hash));
    check(!errs.length, '⑥ 화면 오류 0', errs.join(' | ')); await ctx.close();
    // 바로 연 #/roman/<번호> — 첫 화면 문 지킴이(포르투누스) 카드
    const c3 = await ctxOf(390), q3 = await c3.newPage(), e3 = errsOf(q3);
    await q3.goto(URL_OF('#/roman/' + ROOMS['']), {waitUntil: 'load', timeout: 60000}); await ready(q3);
    const ok3 = await q3.waitForFunction(n => { const c = document.querySelector(`#view .rm-card[data-n="${n}"]`); if (!c || !c.classList.contains('rm-on')) return false; const r = c.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }, ROOMS[''], {timeout: 8000}).then(() => true, () => false);
    check(ok3, '⑥ 바로 연 #/roman/<번호> — 그 신 카드가 화면 안 · 테');
    check(!e3.length, '⑥ 바로 연 쪽 화면 오류 0', e3.join(' | ')); await c3.close();
    // 영어 · 아주 크게 320 — 세 쪽
    for (const [w, font, en] of [[390, 0, true], [320, 2, false]]) {
      const c4 = await ctxOf(w, {font, en}), q4 = await c4.newPage(), e4 = errsOf(q4);
      await q4.goto(URL_OF('#/dori', en ? '&lang=en' : ''), {waitUntil: 'load', timeout: 60000}); await q4.waitForTimeout(300);
      for (const key of ['sage', 'w/*/past', 't/picks']) {
        const hr = routeOf(key), n = ROOMS[key];
        await q4.evaluate(h => { location.hash = h; }, hr); const okk = await waitTag(q4, n); await q4.waitForTimeout(okk ? 1200 : 0);
        tagOk(`⑥ ${en ? '영어' : `${w} 아주 크게`} ${hr}`, await readTag(q4), n, en);
        check(await tagImg(q4), `⑥ ${en ? '영어' : `${w} 아주 크게`} ${hr} 얼굴 그림이 그려짐`);
      }
      check(!e4.length, `⑥ ${en ? '영어' : '아주 크게'} 화면 오류 0`, e4.join(' | ')); await c4.close();
    }
  }
  // ⑦ 첫 화면 말하는 불빛 지킴이(order-1332) — 불빛 열하나 · 누름 → 그 신 카드 · 영어 · 아주 크게 320
  {
    const readGod = q => q.evaluate(() => {
      const x = document.querySelector('#view section.nh-hero details.y11-box[open] > .y11-x'), w = x?.querySelector('.y11-bub .y11-gw'), g = w?.querySelector('.y11-god'), k = g?.querySelector('a.y11-gk'), f = g?.querySelector('button.rms-face'); if (!g || !k) return null;
      const r = k.getBoundingClientRect(), fr = f?.getBoundingClientRect(), im = f?.querySelector('img'), z = parseFloat(getComputedStyle(document.querySelector('#view')).zoom) || 1;
      return {href: k.getAttribute('href'), n: w.dataset.n, faceL: f?.getAttribute('aria-label') ?? null, faceH: fr ? Math.round(Math.min(fr.width, fr.height)) : 0, cap: w.querySelector('.rms-cap')?.hidden ?? null, nest: !!w.querySelector('a button, button a'), label: g.querySelector('.y11-gl')?.textContent.trim(), name: g.querySelector('.y11-gn')?.textContent.trim(), src: im?.getAttribute('src') ?? null, alt: im?.getAttribute('alt') ?? null,
        h: Math.round(r.height), w: Math.round(r.width), left: Math.round(r.left), right: Math.round(r.right), vw: document.documentElement.clientWidth, sw: document.documentElement.scrollWidth,
        fs: Math.min(...[...g.querySelectorAll('span, b')].map(e => parseFloat(getComputedStyle(e).fontSize) * z)), first: x.querySelector('.y11-bb')?.firstElementChild === w, pressed: x.querySelector('.y11-lamp[aria-pressed="true"]')?.dataset.k ?? null};
    });
    const godImg = q => q.evaluate(async () => { const im = document.querySelector('#view details.y11-box[open] .y11-god button.rms-face img'); im?.scrollIntoView({block: 'center'}); for (let i = 0; i < 40 && im && !(im.complete && im.naturalWidth > 0); i++) await new Promise(r => setTimeout(r, 100)); return !!im && im.complete && im.naturalWidth > 0; });
    const openTalk = async q => { const s = q.locator('#view section.nh-hero details.y11-box > summary').first(); if (!await s.count()) return false; await s.scrollIntoViewIfNeeded(); await s.click();
      return q.locator('#view section.nh-hero details.y11-box[open] > .y11-x .y11-bd').first().waitFor({state: 'attached', timeout: 15000}).then(() => true, () => false); };
    const press = async (q, k) => { const b = q.locator(`#view section.nh-hero details.y11-box[open] > .y11-x .y11-lamp[data-k="${k}"]`).first(); await b.scrollIntoViewIfNeeded(); await b.click(); await q.waitForTimeout(120); };
    const godOk = (tag, g, k, en = false) => {
      const n = LIGHTS[k];
      check(!!g, `${tag} 지킴이 있음`, 'null'); if (!g) return;
      check(g.pressed === String(k) && g.href === '#/roman/' + n && g.n === String(n) && g.label === (en ? 'Guardian' : '지킴이') && g.name === (en ? GODS[n][2] : GODS[n][0]), `${tag} 지킴이 = 그 불빛 자리 신`, `${g.pressed} · ${g.label} · ${g.name} · ${g.href}`);
      check(g.src === artOf(n) && g.alt === '' && g.first, `${tag} 얼굴 = 그 신 그림 · 말풍선 맨 위`, `${g.src} 「${g.alt}」 ${g.first}`);
      check(g.h >= 47.5 && g.w >= 47.5 && g.fs >= 16.9 && g.left >= 0 && g.right <= g.vw + 0.5 && g.sw <= g.vw, `${tag} 48px · 17px · 화면 안`, JSON.stringify(g));
      if (en) check(!HAN.test(`${g.label}${g.name}`), `${tag} 영어 한글 0`, `${g.label} ${g.name}`);
      check(g.faceL === (en ? `Hear ${GODS[n][2]}’s story` : `${GODS[n][0]} 이야기 듣기`) && g.faceH >= 47.5 && g.cap === true && !g.nest, `${tag} 얼굴 = 듣기 단추 · 글상자 숨김 · 단추와 고리 나눔(order-1558)`, `${g.faceL} ${g.faceH} 글상자 ${g.cap} 겹침 ${g.nest}`);
    };
    const ctx = await ctxOf(390), p = await ctx.newPage(), errs = errsOf(p);
    await p.goto(URL_OF('#/'), {waitUntil: 'load', timeout: 60000}); await p.waitForTimeout(800);
    if (!await openTalk(p)) check(false, '⑦ 첫 화면 말하는 불빛 판', '안 열림');
    else {
      for (let k = 1; k <= 11; k++) { await press(p, k); godOk(`⑦ 불빛 ${k}`, await readGod(p), k); }
      check(await godImg(p), '⑦ 불빛 지킴이 얼굴 그림이 그려짐');
      if (OUT) { await p.waitForTimeout(250); await p.screenshot({path: path.join(path.dirname(OUT), 'roman-light.jpg'), type: 'jpeg', quality: 70}).catch(() => {}); }
      const n = LIGHTS[11]; await p.locator('#view details.y11-box[open] .y11-god a.y11-gk').first().click(); // 마지막에 고른 11번 불빛 지킴이 이름 고리(얼굴은 듣기 단추 — order-1558)
      const ok = await p.waitForFunction(n => { const c = document.querySelector(`#view .rm-card[data-n="${n}"]`); if (!c || !c.classList.contains('rm-on')) return false; const r = c.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }, n, {timeout: 8000}).then(() => true, () => false);
      check(ok && await p.evaluate(() => location.hash) === '#/roman/' + n, '⑦ 지킴이 누름 → 로마 신 72 그 신 카드(화면 안 · 테)', await p.evaluate(() => location.hash));
    }
    check(!errs.length, '⑦ 화면 오류 0', errs.join(' | ')); await ctx.close();
    for (const [w, font, en] of [[390, 0, true], [320, 2, false]]) {
      const c5 = await ctxOf(w, {font, en}), q5 = await c5.newPage(), e5 = errsOf(q5), tag = `⑦ ${en ? '영어' : `${w} 아주 크게`}`;
      await q5.goto(URL_OF('#/', en ? '&lang=en' : ''), {waitUntil: 'load', timeout: 60000}); await q5.waitForTimeout(800);
      if (!await openTalk(q5)) { check(false, `${tag} 말하는 불빛 판`, '안 열림'); await c5.close(); continue; }
      for (const k of [1, 8, 10]) { await press(q5, k); godOk(`${tag} 불빛 ${k}`, await readGod(q5), k, en); }
      check(!e5.length, `${tag} 화면 오류 0`, e5.join(' | ')); await c5.close();
    }
  }
  // ⑧ 얼굴 듣기(order-1558) — 가짜 소리로 읽은 글 · 글상자 · 멈춤 · 영어 · 소리 없는 휴대폰
  {
    const storyKo = n => { const g = GODS[n], s = SEATS.find(x => x[4] === n); return `${g[0]}. ${g[3]} ${fillKo(s[5])}`; }; // 카드 글 그대로(따로 셈 — roman-say.js storyOf 와 맞댐)
    const storyEn = n => { const g = GODS[n], s = SEATS.find(x => x[4] === n); return `${g[2]}. ${g[4]} ${fillEn(s[6])}`; };
    const FAKE = () => { // 가짜 소리 — 읽은 글 · 말 · 빠르기 · 높이 · 크기를 적음 · 2.5초 뒤 끝 · cancel 수
      const said = []; window.__said = said; window.__cancel = 0;
      class U { constructor(t) { this.text = t; this.lang = ''; this.rate = 1; this.pitch = 1; this.volume = 1; this.onend = null; this.onerror = null; } }
      const ss = {c: null, speaking: false, pending: false, paused: false, getVoices() { return []; },
        speak(u) { said.push({text: u.text, lang: u.lang, rate: u.rate, pitch: u.pitch, volume: u.volume}); ss.c = u; setTimeout(() => { if (ss.c === u) { ss.c = null; u.onend?.({}); } }, 2500); },
        cancel() { window.__cancel++; const u = ss.c; ss.c = null; if (u) u.onend?.({}); }};
      Object.defineProperty(window, 'speechSynthesis', {value: ss, configurable: true});
      Object.defineProperty(window, 'SpeechSynthesisUtterance', {value: U, configurable: true, writable: true});
    };
    const NOSAY = () => { Object.defineProperty(window, 'speechSynthesis', {value: undefined, configurable: true}); Object.defineProperty(window, 'SpeechSynthesisUtterance', {value: undefined, configurable: true, writable: true}); };
    const sayCtx = async (w, {font = 0, en = false, fake = true} = {}) => { const c = await ctxOf(w, {font, en}); await c.addInitScript(fake ? FAKE : NOSAY); return c; };
    const last = q => q.evaluate(() => ({s: window.__said?.at(-1) ?? null, n: window.__said?.length ?? 0, cancel: window.__cancel ?? 0, hash: location.hash}));
    const voiceOk = (x, text, lang) => !!x && x.text === text && x.lang === lang && Math.abs(x.rate - 0.9) < 1e-9 && x.pitch === 1 && Math.abs(x.volume - 0.96) < 1e-9;
    const tap = async (q, sel) => { const b = q.locator(sel).first(); await b.scrollIntoViewIfNeeded(); await b.click(); await q.waitForTimeout(150); };
    // 로마 신 카드 얼굴(한국어 390)
    const c1 = await sayCtx(390), p = await c1.newPage(), e1 = errsOf(p);
    await p.goto(URL_OF('#/roman'), {waitUntil: 'load', timeout: 60000});
    if (!await ready(p)) check(false, '⑧ 로마 신 쪽', '안 그려짐');
    else {
      const face = n => `#view .rm-card[data-n="${n}"] button.rm-av`, st = n => p.evaluate(n => { const c = document.querySelector(`#view .rm-card[data-n="${n}"]`); return {p: c?.querySelector('button.rm-av')?.getAttribute('aria-pressed'), say: c?.classList.contains('rm-say')}; }, n);
      await tap(p, face(1)); let L1 = await last(p), S1 = await st(1);
      check(voiceOk(L1.s, storyKo(1), 'ko-KR') && S1.p === 'true' && S1.say && L1.hash === '#/roman', '⑧ 카드 얼굴 누름 → 그 신 이야기(카드 글 그대로 · ko-KR · 0.9 · 1 · 0.96) · 눌림 · 카드 테 · 주소 그대로', JSON.stringify({L1, S1}).slice(0, 300));
      await tap(p, face(1)); const L2 = await last(p), S2 = await st(1);
      check(L2.cancel > L1.cancel && L2.n === L1.n && S2.p === 'false' && !S2.say, '⑧ 같은 얼굴 다시 누름 → 멈춤 · 풂', JSON.stringify({L2, S2}));
      await tap(p, face(6)); await tap(p, face(13)); const L3 = await last(p), A = await st(6), B = await st(13);
      check(voiceOk(L3.s, storyKo(13), 'ko-KR') && A.p === 'false' && !A.say && B.p === 'true' && B.say, '⑧ 다른 얼굴로 바꿈 → 앞 얼굴 풂 · 새 얼굴 이야기', JSON.stringify({L3: L3.s?.text?.slice(0, 30), A, B}));
      await p.waitForTimeout(2800); const B2 = await st(13);
      check(B2.p === 'false' && !B2.say, '⑧ 이야기가 끝나면 눌림 풂', JSON.stringify(B2));
      const all = await p.evaluate(() => [...document.querySelectorAll('#view .rm-card')].filter(c => !c.querySelector('button.rm-av[aria-pressed]')).length);
      check(all === 0, '⑧ 카드 일흔둘 모두 얼굴 듣기 단추', all);
    }
    check(!e1.length, '⑧ 로마 신 쪽 화면 오류 0', e1.join(' | ')); await c1.close();
    // 방 이름표 얼굴(서른아홉 스승 · 한국어 390) — 글상자 · 쪽 옮기면 멈춤
    const c2 = await sayCtx(390), q = await c2.newPage(), e2 = errsOf(q);
    await q.goto(URL_OF('#/sage'), {waitUntil: 'load', timeout: 60000});
    if (!await q.waitForFunction(n => document.querySelector('#view > .rmt')?.dataset.n === String(n), ROOMS.sage, {timeout: 15000}).then(() => true, () => false)) check(false, '⑧ 서른아홉 스승 이름표', '안 붙음');
    else {
      await tap(q, '#view > .rmt button.rms-face'); const T1 = await last(q);
      const cap = await q.evaluate(() => { const c = document.querySelector('#view > .rmt .rms-cap'), f = document.querySelector('#view > .rmt button.rms-face'); return {t: c?.textContent ?? null, hid: c?.hidden ?? null, vis: !!c && c.getBoundingClientRect().height > 0, p: f?.getAttribute('aria-pressed'), fs: c ? parseFloat(getComputedStyle(c).fontSize) : 0}; });
      check(voiceOk(T1.s, storyKo(ROOMS.sage), 'ko-KR') && cap.t === storyKo(ROOMS.sage) && !cap.hid && cap.vis && cap.p === 'true' && cap.fs >= 16.9 && T1.hash === '#/sage', '⑧ 이름표 얼굴 → 그 방 신 이야기 · 글상자 = 듣는 말 · 주소 그대로', JSON.stringify({T1: T1.s?.text?.slice(0, 40), cap}));
      const c0 = (await last(q)).cancel; await q.evaluate(() => { location.hash = '#/dori'; }); await q.waitForTimeout(400);
      check((await last(q)).cancel > c0, '⑧ 쪽을 옮기면 소리 멈춤', `${c0}`);
    }
    check(!e2.length, '⑧ 이름표 화면 오류 0', e2.join(' | ')); await c2.close();
    // 불빛 지킴이 얼굴(첫 화면 · 8번 날씨)
    const c3 = await sayCtx(390), r3 = await c3.newPage(), e3 = errsOf(r3);
    await r3.goto(URL_OF('#/'), {waitUntil: 'load', timeout: 60000}); await r3.waitForTimeout(800);
    const s3 = r3.locator('#view section.nh-hero details.y11-box > summary').first();
    if (!await s3.count()) check(false, '⑧ 첫 화면 말하는 불빛', '칸 없음');
    else {
      await s3.scrollIntoViewIfNeeded(); await s3.click(); await r3.locator('#view section.nh-hero details.y11-box[open] > .y11-x .y11-bd').first().waitFor({state: 'attached', timeout: 15000}).catch(() => {});
      await tap(r3, '#view section.nh-hero details.y11-box[open] > .y11-x .y11-lamp[data-k="8"]'); await tap(r3, '#view details.y11-box[open] .y11-gw button.rms-face'); const G1 = await last(r3);
      const gc = await r3.evaluate(() => { const c = document.querySelector('#view details.y11-box[open] .y11-gw .rms-cap'); return {t: c?.textContent ?? null, hid: c?.hidden ?? null, vis: !!c && c.getBoundingClientRect().height > 0}; });
      check(voiceOk(G1.s, storyKo(LIGHTS[8]), 'ko-KR') && gc.t === storyKo(LIGHTS[8]) && !gc.hid && gc.vis && G1.hash === '#/', '⑧ 불빛 지킴이 얼굴 → 그 신 이야기 · 글상자 = 듣는 말 · 주소 그대로', JSON.stringify({G1: G1.s?.text?.slice(0, 40), gc: {...gc, t: gc.t?.slice(0, 40)}, hash: G1.hash}));
    }
    check(!e3.length, '⑧ 첫 화면 화면 오류 0', e3.join(' | ')); await c3.close();
    // 영어 — 로마 신 카드 얼굴(넵투누스)
    const c4 = await sayCtx(390, {en: true}), r4 = await c4.newPage(), e4 = errsOf(r4);
    await r4.goto(URL_OF('#/roman', '&lang=en'), {waitUntil: 'load', timeout: 60000});
    if (await ready(r4)) { await tap(r4, '#view .rm-card[data-n="9"] button.rm-av'); const E1 = await last(r4); check(voiceOk(E1.s, storyEn(9), 'en-US') && !HAN.test(E1.s?.text ?? ''), '⑧ 영어 — 영어 이야기 · en-US', JSON.stringify(E1.s).slice(0, 200)); }
    else check(false, '⑧ 영어 로마 신 쪽', '안 그려짐');
    check(!e4.length, '⑧ 영어 화면 오류 0', e4.join(' | ')); await c4.close();
    // 소리 없는 휴대폰 · 아주 크게 320 — 글상자만 · 넘침 0
    for (const [w, font, fake, tagT] of [[390, 0, false, '소리 없는 휴대폰'], [320, 2, true, '320 아주 크게']]) {
      const c5 = await sayCtx(w, {font, fake}), r5 = await c5.newPage(), e5 = errsOf(r5);
      await r5.goto(URL_OF('#/sage'), {waitUntil: 'load', timeout: 60000});
      if (!await r5.waitForFunction(() => !!document.querySelector('#view > .rmt'), null, {timeout: 15000}).then(() => true, () => false)) { check(false, `⑧ ${tagT} 이름표`, '안 붙음'); await c5.close(); continue; }
      await tap(r5, '#view > .rmt button.rms-face');
      const m = await r5.evaluate(() => { const c = document.querySelector('#view > .rmt .rms-cap'), f = document.querySelector('#view > .rmt button.rms-face'), r = c?.getBoundingClientRect(); return {t: c?.textContent ?? null, vis: !!r && r.height > 0, l: r ? Math.round(r.left) : -1, rt: r ? Math.round(r.right) : 9999, vw: document.documentElement.clientWidth, sw: document.documentElement.scrollWidth, p: f?.getAttribute('aria-pressed')}; });
      check(m.t === storyKo(ROOMS.sage) && m.vis && m.l >= 0 && m.rt <= m.vw + 0.5 && m.sw <= m.vw && (fake || m.p === 'false'), `⑧ ${tagT} — 글상자 = 이야기 · 화면 안 · 넘침 0${fake ? '' : ' · 눌림 없음'}`, JSON.stringify({...m, t: m.t?.slice(0, 30)}));
      check(!e5.length, `⑧ ${tagT} 화면 오류 0`, e5.join(' | ')); await c5.close();
    }
  }
  // ⑨ 차례로 듣기(order-1723) — 말하는 불빛 칸 「열한 신 차례로 듣기」 · 가짜 소리 줄로 맞댐
  {
    const storyKo = n => { const g = GODS[n], s = SEATS.find(x => x[4] === n); return `${g[0]}. ${g[3]} ${fillKo(s[5])}`; }; // 카드 글 그대로(따로 셈)
    const storyEn = n => { const g = GODS[n], s = SEATS.find(x => x[4] === n); return `${g[2]}. ${g[4]} ${fillEn(s[6])}`; };
    const TALK = SEATS.filter(s => s[0] === 'talk');
    const CIRC = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳', sayK = t => [...t].map(ch => CIRC.includes(ch) ? `${CIRC.indexOf(ch) + 1}번 ` : ch).join('').replace(/번  /g, '번 '), sayE = t => [...t].map(ch => CIRC.includes(ch) ? `Number ${CIRC.indexOf(ch) + 1}, ` : ch).join('').replace(/,  /g, ', '); // 동그라미 숫자는 소리로 「1번」 · 「Number 1,」(order-1920 · 따로 셈)
    const lineKo = s => `${sayK(fillKo(s[1]).split(' · ').join(', '))}. ${storyKo(s[4])}`, lineEn = s => `${sayE(fillEn(s[2]).split(' · ').join(', '))}. ${storyEn(s[4])}`;
    const capKo = s => `지금 ${fillKo(s[1])} · ${GODS[s[4]][0]}`, capEn = s => `Now: ${fillEn(s[2])} · ${GODS[s[4]][2]}`;
    const FAKEQ = () => { // 가짜 소리 줄 — 넣은 차례대로 하나씩 읽음(시작 · 끝 소식) · 한 이야기 window.__dur 밀리초 · 멈추면 줄 비움(읽던 것은 「끊김」)
      const said = []; window.__said = said; window.__q = []; window.__cancel = 0; window.__dur = 900;
      class U { constructor(t) { this.text = t; this.lang = ''; this.rate = 1; this.pitch = 1; this.volume = 1; this.onstart = null; this.onend = null; this.onerror = null; } }
      const q = []; let cur = null;
      const next = () => { cur = q.shift() ?? null; if (!cur) return; const u = cur; said.push({text: u.text, lang: u.lang}); u.onstart?.({}); u.__t = setTimeout(() => { if (cur === u) { cur = null; u.onend?.({}); next(); } }, window.__dur); };
      const ss = {get speaking() { return !!cur; }, get pending() { return q.length > 0; }, paused: false, getVoices() { return []; },
        speak(u) { window.__q.push({text: u.text, lang: u.lang, rate: u.rate, pitch: u.pitch, volume: u.volume}); q.push(u); if (!cur) next(); },
        cancel() { window.__cancel++; q.length = 0; const u = cur; cur = null; if (u) { clearTimeout(u.__t); u.onerror?.({error: 'interrupted'}); } }};
      window.__next = () => { const u = cur; if (!u) return; clearTimeout(u.__t); cur = null; u.onend?.({}); next(); }; // 지금 말을 바로 끝내고 다음으로(⑬ 차례를 손으로 넘김)
      Object.defineProperty(window, 'speechSynthesis', {value: ss, configurable: true});
      Object.defineProperty(window, 'SpeechSynthesisUtterance', {value: U, configurable: true, writable: true});
    };
    const NOSAY = () => { Object.defineProperty(window, 'speechSynthesis', {value: undefined, configurable: true}); Object.defineProperty(window, 'SpeechSynthesisUtterance', {value: undefined, configurable: true, writable: true}); };
    const qCtx = async (w, {font = 0, en = false, fake = true} = {}) => { const c = await ctxOf(w, {font, en}); await c.addInitScript(fake ? FAKEQ : NOSAY); return c; };
    const voiceOk = (x, text, lang) => !!x && x.text === text && x.lang === lang && Math.abs(x.rate - 0.9) < 1e-9 && x.pitch === 1 && Math.abs(x.volume - 0.96) < 1e-9;
    const tap = async (q, sel) => { const b = q.locator(sel).first(); await b.scrollIntoViewIfNeeded(); await b.click(); await q.waitForTimeout(150); };
    const ST = q => q.evaluate(() => { const b = document.querySelector('#view #rm-z-talk .rm-allb'), c = document.querySelector('#view #rm-z-talk .rm-allc');
      return {said: window.__said?.length ?? 0, lastSaid: window.__said?.at(-1)?.text ?? null, q: window.__q?.length ?? 0, cancel: window.__cancel ?? 0,
        ring: [...document.querySelectorAll('#view .rm-card.rm-say')].map(x => +x.dataset.n), pressed: [...document.querySelectorAll('#view .rm-card button.rm-av[aria-pressed="true"]')].map(x => +x.dataset.n),
        label: b?.textContent ?? null, on: b?.classList.contains('rm-allon') ?? null, cap: c?.textContent ?? null, capHid: c?.hidden ?? null, hash: location.hash}; });
    const BTN = '#view #rm-z-talk .rm-allb', DUR = 900, faceOf = n => `#view .rm-card[data-n="${n}"] button.rm-av`;
    const c1 = await qCtx(390), p = await c1.newPage(), e1 = errsOf(p);
    await p.goto(URL_OF('#/roman'), {waitUntil: 'load', timeout: 60000});
    if (!await ready(p)) check(false, '⑨ 로마 신 쪽', '안 그려짐');
    else {
      const bar = await p.evaluate(() => { const z = document.querySelector('#view #rm-z-talk'), b = z?.querySelector('.rm-allb'), r = b?.getBoundingClientRect();
        return {all: document.querySelectorAll('#view .rm-allb').length, kids: z ? [...z.children].map(x => x.className || x.tagName).join('|') : '', h: r ? Math.round(r.height) : 0, fs: b ? parseFloat(getComputedStyle(b).fontSize) : 0, t: b?.textContent ?? null, capHid: z?.querySelector('.rm-allc')?.hidden ?? null}; });
      check(bar.all === 9 && bar.kids.startsWith('rm-zh|rm-zp|rm-all|rm-grid') && bar.h >= 55 && bar.fs >= 16.9 && bar.t === '열한 신 차례로 듣기' && bar.capHid === true, '⑨ 말하는 불빛 칸 맨 위(한 줄 아래 · 카드 위)에 「열한 신 차례로 듣기」 · 56px · 17px · 글상자 숨김(단추는 여덟 곳에 하나씩 — ⑩ · 쪽 맨 위 하나 — ⑫)', JSON.stringify(bar));
      const want = TALK.map(lineKo);
      await tap(p, BTN); const S1 = await ST(p), Q = await p.evaluate(() => window.__q.map(x => ({...x})));
      const qBad = Q.length === 11 ? Q.findIndex((x, i) => !voiceOk(x, want[i], 'ko-KR')) : -2;
      check(qBad === -1 && S1.ring.join() === String(TALK[0][4]) && S1.pressed.join() === String(TALK[0][4]) && S1.label === '멈추기' && S1.on && S1.cap === capKo(TALK[0]) && S1.capHid === false && S1.hash === '#/roman',
        '⑨ 누름 → 열한 신 이야기가 카드 차례대로 소리 줄에(「n번 불빛, 자리. 이름. 누구. 왜 여기」 · ko-KR · 0.9 · 1 · 0.96) · 첫 카드 테 · 얼굴 눌림 · 단추 「멈추기」 · 글상자 「지금 …」 · 주소 그대로', JSON.stringify({S1, n: Q.length, qBad, q0: Q[0]?.text?.slice(0, 40)}));
      await p.waitForTimeout(DUR + 250);
      const S2 = await ST(p), inView = await p.evaluate(n => { const r = document.querySelector(`#view .rm-card[data-n="${n}"]`)?.getBoundingClientRect(); return !!r && r.top >= 0 && r.top < innerHeight - 40 && r.bottom > 40; }, TALK[1][4]);
      check(S2.ring.join() === String(TALK[1][4]) && S2.pressed.join() === String(TALK[1][4]) && S2.cap === capKo(TALK[1]) && S2.said === S1.said + 1 && inView, '⑨ 앞 이야기가 끝나면 다음 카드로 — 테 · 얼굴 눌림 · 글상자가 옮겨 감 · 그 카드가 화면 안', JSON.stringify({S2, inView}));
      await tap(p, BTN); const S3 = await ST(p); await p.waitForTimeout(DUR * 2); const S3b = await ST(p);
      check(S3.cancel > S2.cancel && !S3.ring.length && !S3.pressed.length && S3.label === '열한 신 차례로 듣기' && !S3.on && S3.capHid === true && S3b.said === S3.said, '⑨ 단추를 다시 누르면 멈춤 — 소리 끔 · 테 · 눌림 풂 · 단추 처음 모습 · 글상자 숨김 · 뒤 이야기 안 읽음', JSON.stringify({S3, after: S3b.said}));
      const five = TALK[4][4];
      await tap(p, BTN); await tap(p, faceOf(five)); const S4 = await ST(p);
      check(S4.lastSaid === storyKo(five) && S4.ring.join() === String(five) && S4.pressed.join() === String(five) && S4.label === '열한 신 차례로 듣기' && !S4.on && S4.capHid === true, '⑨ 차례로 듣는 중 다른 얼굴을 누르면 — 차례 멈춤 · 그 신 이야기만', JSON.stringify(S4));
      await tap(p, BTN); const S5a = await ST(p); await tap(p, faceOf(TALK[0][4])); const S5 = await ST(p);
      check(S5a.on && S5a.ring.join() === String(TALK[0][4]) && S5.q === S5a.q && S5.said === S5a.said && !S5.ring.length && !S5.pressed.length && !S5.on && S5.capHid === true, '⑨ 지금 읽는 얼굴을 누르면 모두 멈춤(새로 읽지 않음)', JSON.stringify({S5a, S5}));
      await p.evaluate(() => { window.__dur = 120; }); await tap(p, BTN); const q0 = (await ST(p)).q;
      await p.waitForTimeout(120 * 11 + 1500); const S6 = await ST(p), tail = await p.evaluate(() => window.__said.slice(-11).map(x => x.text));
      check(tail.join('\n') === want.join('\n') && !S6.ring.length && !S6.pressed.length && !S6.on && S6.label === '열한 신 차례로 듣기' && S6.capHid === true && S6.q === q0, '⑨ 끝까지 듣기 — 열하나를 차례대로 다 읽음 · 끝나면 처음 모습', JSON.stringify({S6, t0: tail[0]?.slice(0, 20), n: tail.length}));
      await p.evaluate(d => { window.__dur = d; }, DUR); await tap(p, BTN); const c0 = (await ST(p)).cancel;
      await p.evaluate(() => { location.hash = '#/dori'; }); await p.waitForTimeout(400);
      check((await ST(p)).cancel > c0, '⑨ 차례로 듣는 중 쪽을 옮기면 멈춤', String(c0));
    }
    check(!e1.length, '⑨ 화면 오류 0', e1.join(' | ')); await c1.close();
    // 영어
    const c2 = await qCtx(390, {en: true}), r2 = await c2.newPage(), e2 = errsOf(r2);
    await r2.goto(URL_OF('#/roman', '&lang=en'), {waitUntil: 'load', timeout: 60000});
    if (await ready(r2)) {
      const t0 = await r2.evaluate(() => document.querySelector('#view #rm-z-talk .rm-allb')?.textContent ?? null);
      await tap(r2, BTN); const Q2 = await r2.evaluate(() => window.__q.map(x => ({...x}))), S = await ST(r2), wantEn = TALK.map(lineEn);
      const bad = Q2.length === 11 ? Q2.findIndex((x, i) => !voiceOk(x, wantEn[i], 'en-US') || HAN.test(x.text)) : -2;
      check(t0 === 'Hear all eleven in order' && bad === -1 && S.label === 'Stop' && S.cap === capEn(TALK[0]) && !HAN.test(S.cap ?? ''), '⑨ 영어 — 「Hear all eleven in order」 · 영어 이야기 열하나 · en-US · 「Stop」 · 글상자 영어', JSON.stringify({t0, bad, n: Q2.length, q0: Q2[0]?.text?.slice(0, 50), S}));
    } else check(false, '⑨ 영어 로마 신 쪽', '안 그려짐');
    check(!e2.length, '⑨ 영어 화면 오류 0', e2.join(' | ')); await c2.close();
    // 소리 없는 휴대폰 — 단추 없음 · 카드 그대로
    const c3 = await qCtx(390, {fake: false}), r3 = await c3.newPage(), e3 = errsOf(r3);
    await r3.goto(URL_OF('#/roman'), {waitUntil: 'load', timeout: 60000});
    if (await ready(r3)) { const m = await r3.evaluate(() => ({b: document.querySelectorAll('#view .rm-allb').length, cards: document.querySelectorAll('#view #rm-z-talk .rm-card').length})); check(m.b === 0 && m.cards === 11, '⑨ 소리 없는 휴대폰 — 단추 없음 · 말하는 불빛 카드 열하나 그대로', JSON.stringify(m)); }
    else check(false, '⑨ 소리 없는 휴대폰 로마 신 쪽', '안 그려짐');
    check(!e3.length, '⑨ 소리 없는 휴대폰 화면 오류 0', e3.join(' | ')); await c3.close();
    // 아주 크게 320 — 단추 · 글상자 화면 안 · 넘침 0
    const c4 = await qCtx(320, {font: 2}), r4 = await c4.newPage(), e4 = errsOf(r4);
    await r4.goto(URL_OF('#/roman'), {waitUntil: 'load', timeout: 60000});
    if (await ready(r4)) {
      await tap(r4, BTN);
      const m = await r4.evaluate(() => { const b = document.querySelector('#view #rm-z-talk .rm-allb')?.getBoundingClientRect(), c = document.querySelector('#view #rm-z-talk .rm-allc')?.getBoundingClientRect(), t = document.querySelector('#view #rm-z-talk .rm-allt');
        return {bl: b ? Math.round(b.left) : -1, br: b ? Math.round(b.right) : 9999, bh: b ? Math.round(b.height) : 0, cl: c ? Math.round(c.left) : -1, cr: c ? Math.round(c.right) : 9999, ch: c ? Math.round(c.height) : 0, tw: t ? t.scrollWidth - t.clientWidth : 99, vw: document.documentElement.clientWidth, sw: document.documentElement.scrollWidth}; });
      check(m.bl >= 0 && m.br <= m.vw + 0.5 && m.bh >= 48 && m.cl >= 0 && m.cr <= m.vw + 0.5 && m.ch > 0 && m.tw <= 1 && m.sw <= m.vw, '⑨ 아주 크게 320 — 단추 · 글상자 화면 안 · 글 잘림 0 · 넘침 0', JSON.stringify(m));
    } else check(false, '⑨ 아주 크게 320 로마 신 쪽', '안 그려짐');
    check(!e4.length, '⑨ 아주 크게 320 화면 오류 0', e4.join(' | ')); await c4.close();
    // ⑩ 여덟 곳 차례로 듣기(order-1920) — 곳마다 단추 하나 · 그곳 신 수 글 · 그곳 카드 차례 · 한 번에 한 곳
    const KO_N = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열한', '열두', '열세', '열네', '열다섯', '열여섯', '열일곱', '열여덟', '열아홉', '스무'];
    const EN_N = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
    const zoneSeats = id => SEATS.filter(s => s[0] === id), labKo = id => `${KO_N[zoneSeats(id).length]} 신 차례로 듣기`, labEn = id => `Hear all ${EN_N[zoneSeats(id).length]} in order`;
    const STZ = (q, id) => q.evaluate(id => { const z = document.querySelector(`#view #rm-z-${id}`), b = z?.querySelector('.rm-allb'), c = z?.querySelector('.rm-allc');
      return {q: window.__q?.length ?? 0, label: b?.textContent ?? null, on: b?.classList.contains('rm-allon') ?? null, cap: c?.textContent ?? null, capHid: c?.hidden ?? null, ring: [...document.querySelectorAll('#view .rm-card.rm-say')].map(x => +x.dataset.n)}; }, id);
    const BARS = q => q.evaluate(() => [...document.querySelectorAll('#view section.rm-zone')].map(z => { const b = z.querySelector('.rm-allb'), r = b?.getBoundingClientRect();
      return {id: z.id.replace('rm-z-', ''), n: z.querySelectorAll('.rm-allb').length, kids: [...z.children].slice(0, 4).map(x => x.className || x.tagName).join('|'), t: b?.textContent ?? null, h: r ? Math.round(r.height) : 0, l: r ? Math.round(r.left) : -1, rt: r ? Math.round(r.right) : 9999, cards: z.querySelectorAll('.rm-card').length}; }));
    const c5 = await qCtx(390), r5 = await c5.newPage(), e5 = errsOf(r5);
    await r5.goto(URL_OF('#/roman'), {waitUntil: 'load', timeout: 60000});
    if (await ready(r5)) {
      const bars = await BARS(r5), badBars = bars.filter(b => b.n !== 1 || b.kids !== 'rm-zh|rm-zp|rm-all|rm-grid' || b.t !== labKo(b.id) || b.h < 55 || b.cards !== zoneSeats(b.id).length);
      check(bars.length === 8 && ZONES.every((z, i) => bars[i]?.id === z.id) && !badBars.length, '⑩ 여덟 곳 모두 맨 위(한 줄 아래 · 카드 위)에 단추 하나 · 글 = 그곳 신 수(「열 신 · 열한 신 · 여섯 신 …」) · 56px · 카드 수 맞음', JSON.stringify(badBars.length ? badBars : bars.map(b => b.t)));
      const joined = await r5.evaluate(() => document.querySelector('#view')?.cloneNode(true).textContent ?? ''), hits = screenHits(joined);
      check(!hits.length, '⑩ 쪽 글을 이어 붙여도 쓰지 않을 말 0(「…듣기」 + 첫 카드 「회사 한 장」 = 「기회」 막음 · next_check 와 같은 셈)', JSON.stringify(hits));
      await r5.evaluate(() => { window.__dur = 5000; }); // 첫 이야기에 머무는 동안 봄
      const got = [], bad = []; let prev = null;
      for (const z of ZONES) {
        const seats = zoneSeats(z.id), want = seats.map(lineKo), q0 = (await STZ(r5, z.id)).q;
        await tap(r5, `#view #rm-z-${z.id} .rm-allb`);
        const S = await STZ(r5, z.id), Q = await r5.evaluate(n => window.__q.slice(n).map(x => ({...x})), q0), P = prev ? await STZ(r5, prev) : null;
        const qb = Q.length === want.length ? Q.findIndex((x, i) => !voiceOk(x, want[i], 'ko-KR')) : -2;
        const prevOk = !P || (!P.on && P.label === labKo(prev) && P.capHid === true);
        if (!(qb === -1 && S.on && S.label === '멈추기' && S.ring.join() === String(seats[0][4]) && S.cap === `지금 ${fillKo(seats[0][1])} · ${GODS[seats[0][4]][0]}` && S.capHid === false && prevOk)) bad.push({z: z.id, qb, n: Q.length, S, P});
        got.push(...Q.map(x => x.text)); prev = z.id;
      }
      await tap(r5, `#view #rm-z-${prev} .rm-allb`); const SE = await STZ(r5, prev);
      const want72 = ZONES.flatMap(z => zoneSeats(z.id).map(lineKo));
      check(!bad.length && got.length === 72 && got.join('\n') === want72.join('\n') && new Set(got).size === 72 && !SE.on && !SE.ring.length && SE.label === labKo(prev),
        '⑩ 곳마다 누름 → 그곳 카드 차례대로 소리 줄(카드 글 그대로 · ko-KR · 0.9 · 1 · 0.96) · 첫 카드 테 · 글상자 · 다른 곳을 누르면 앞 곳은 처음 모습 · 여덟 곳 합쳐 일흔둘 한 번씩 · 마지막 다시 누름 = 멈춤', JSON.stringify({bad: bad.slice(0, 2), n: got.length, SE}).slice(0, 400));
    } else check(false, '⑩ 로마 신 쪽', '안 그려짐');
    check(!e5.length, '⑩ 화면 오류 0', e5.join(' | ')); await c5.close();
    const c6 = await qCtx(390, {en: true}), r6 = await c6.newPage(), e6 = errsOf(r6);
    await r6.goto(URL_OF('#/roman', '&lang=en'), {waitUntil: 'load', timeout: 60000});
    if (await ready(r6)) {
      const bars = await BARS(r6), badL = bars.filter(b => b.t !== labEn(b.id) || HAN.test(b.t ?? ''));
      await tap(r6, '#view #rm-z-more .rm-allb'); const Q = await r6.evaluate(() => window.__q.map(x => ({...x}))), want = zoneSeats('more').map(lineEn);
      const qb = Q.length === want.length ? Q.findIndex((x, i) => !voiceOk(x, want[i], 'en-US') || HAN.test(x.text)) : -2;
      check(bars.length === 8 && !badL.length && qb === -1, '⑩ 영어 — 여덟 곳 단추 글 「Hear all … in order」 · 다른 쪽 곳 누름 → 영어 이야기 · en-US', JSON.stringify({badL, qb, n: Q.length, q0: Q[0]?.text?.slice(0, 40)}));
    } else check(false, '⑩ 영어 로마 신 쪽', '안 그려짐');
    check(!e6.length, '⑩ 영어 화면 오류 0', e6.join(' | ')); await c6.close();
    const c7 = await qCtx(320, {font: 2}), r7 = await c7.newPage(), e7 = errsOf(r7);
    await r7.goto(URL_OF('#/roman'), {waitUntil: 'load', timeout: 60000});
    if (await ready(r7)) {
      const bars = await BARS(r7), vw = await r7.evaluate(() => ({vw: document.documentElement.clientWidth, sw: document.documentElement.scrollWidth}));
      const out = bars.filter(b => b.l < 0 || b.rt > vw.vw + 0.5 || b.h < 48);
      check(bars.length === 8 && !out.length && vw.sw <= vw.vw, '⑩ 아주 크게 320 — 여덟 단추 화면 안 · 48px · 넘침 0', JSON.stringify({out, vw}));
    } else check(false, '⑩ 아주 크게 320 로마 신 쪽', '안 그려짐');
    check(!e7.length, '⑩ 아주 크게 320 화면 오류 0', e7.join(' | ')); await c7.close();
    // ⑪ 첫 화면 말하는 불빛 차례로 듣기(order-2123) — 단추 · 「소리로 듣기」와 같은 말 · 불빛 판 차례 · 말풍선 따라 바뀜 · 손으로 고르면 · 칸 접으면 멈춤
    const X = '#view section.nh-hero details.y11-box[open] > .y11-x';
    const openT = async q => { const sm = q.locator('#view section.nh-hero details.y11-box > summary').first(); if (!await sm.count()) return false; await sm.scrollIntoViewIfNeeded(); await sm.click();
      return q.locator(X + ' .y11-bd').first().waitFor({state: 'attached', timeout: 15000}).then(() => true, () => false); };
    const HS = q => q.evaluate(X => { const x = document.querySelector(X), b = x?.querySelector('.y11-all'), r = b?.getBoundingClientRect();
      return {kids: x ? [...x.children].map(e => String(e.className).split(' ')[0]).join('|') : '', label: b?.textContent ?? null, on: b?.classList.contains('y11-allon') ?? null, h: r ? Math.round(r.height) : 0, l: r ? Math.round(r.left) : -1, rt: r ? Math.round(r.right) : 9999,
        fs: b ? parseFloat(getComputedStyle(b).fontSize) : 0, pressed: x?.querySelector('.y11-lamp[aria-pressed="true"]')?.dataset.k ?? null, head: x?.querySelector('.y11-bk')?.textContent ?? null, order: x ? [...x.querySelectorAll('.y11-lamp')].map(l => l.dataset.k) : [],
        q: window.__q?.length ?? 0, said: window.__said?.length ?? 0, cancel: window.__cancel ?? 0, vw: document.documentElement.clientWidth, sw: document.documentElement.scrollWidth}; }, X);
    const c8 = await qCtx(390), r8 = await c8.newPage(), e8 = errsOf(r8);
    await r8.goto(URL_OF('#/'), {waitUntil: 'load', timeout: 60000}); await r8.waitForTimeout(800);
    if (!await openT(r8)) check(false, '⑪ 첫 화면 말하는 불빛 판', '안 열림');
    else {
      const H0 = await HS(r8), order = H0.order;
      check(H0.kids.startsWith('y11-hint|y11-allw|y11-key|y11-bd|y11-bub') && H0.label === '열한 불빛 차례로 듣기' && H0.h >= 48 && H0.fs >= 16.9 && order.length === 11 && order.join() === '1,2,3,4,5,6,7,8,9,10,11',
        '⑪ 뜻 줄 아래 · 불빛 판 위에 「열한 불빛 차례로 듣기」 · 48px · 17px · 불빛 판 차례 1 → 11', JSON.stringify(H0));
      const ref = {}; await tap(r8, X + ' .y11-snd'); // 맞댈 말 — 「소리로 듣기」를 켜고 불빛마다 눌러 읽는 말을 받음
      for (const k of order) { await tap(r8, `${X} .y11-lamp[data-k="${k}"]`); ref[k] = await r8.evaluate(() => window.__q.at(-1)?.text ?? null); }
      await tap(r8, X + ' .y11-snd');
      const HDUR = 2000; await r8.evaluate(d => { window.__dur = d; }, HDUR); // 첫 화면은 말풍선 그림이 무거워 누름이 늦게 끝남 — 한 말을 길게 잡아 차례를 봄
      const q0 = (await HS(r8)).q; await tap(r8, X + ' .y11-all');
      const H1 = await HS(r8), Q = await r8.evaluate(n => window.__q.slice(n).map(x => ({...x})), q0);
      const qb = Q.length === 11 ? Q.findIndex((x, i) => !voiceOk(x, ref[order[i]], 'ko-KR') || !x.text?.startsWith(`${order[i]}번 `)) : -2;
      check(qb === -1 && H1.label === '멈추기' && H1.on && H1.pressed === order[0] && H1.head?.startsWith(`${order[0]}번`), '⑪ 누름 → 열하나가 불빛 판 차례대로 소리 줄에(「소리로 듣기」와 같은 말 · ko-KR · 0.9 · 1 · 0.96) · 첫 불빛을 고름 · 말풍선 · 단추 「멈추기」', JSON.stringify({qb, n: Q.length, H1: {...H1, order: undefined}, q0: Q[0]?.text?.slice(0, 30)}));
      await r8.waitForTimeout(HDUR + 300); const H2 = await HS(r8);
      check(H2.pressed === order[1] && H2.head?.startsWith(`${order[1]}번`) && H2.said === H1.said + 1, '⑪ 앞 불빛 말이 끝나면 다음 불빛을 고름 · 말풍선이 따라 바뀜', JSON.stringify({p: H2.pressed, head: H2.head, said: [H1.said, H2.said]}));
      await tap(r8, `${X} .y11-lamp[data-k="${order[5]}"]`); const H3 = await HS(r8); await r8.waitForTimeout(DUR * 2); const H3b = await HS(r8);
      check(H3.cancel > H2.cancel && !H3.on && H3.label === '멈춘 불빛부터 이어 듣기' && H3.pressed === order[5] && H3b.said === H3.said, '⑪ 차례로 듣는 중 불빛을 누르면 — 멈춤 · 그 불빛 · 뒤 불빛 안 읽음 · 단추는 「멈춘 불빛부터 이어 듣기」(order-0419)', JSON.stringify({H3: {on: H3.on, p: H3.pressed, label: H3.label, c: [H2.cancel, H3.cancel]}, said: [H3.said, H3b.said]}));
      await tap(r8, X + ' .y11-allr'); await tap(r8, X + ' .y11-nx'); const H4 = await HS(r8); // 「처음부터」(order-0419) — 첫 불빛부터 듣다가 「다음 불빛」
      check(!H4.on && H4.label === '멈춘 불빛부터 이어 듣기' && H4.pressed === order[1], '⑪ 차례로 듣는 중 「다음 불빛」 — 멈춤 · 다음 불빛', JSON.stringify({on: H4.on, p: H4.pressed, label: H4.label}));
      await tap(r8, X + ' .y11-all'); const c0 = (await HS(r8)).cancel; await r8.locator('#view section.nh-hero details.y11-box[open] > summary').first().click(); await r8.waitForTimeout(300);
      const H5c = await r8.evaluate(() => window.__cancel);
      check(H5c > c0, '⑪ 차례로 듣는 중 칸을 접으면 멈춤', `${c0} → ${H5c}`);
      if (await openT(r8)) {
        await r8.evaluate(() => { window.__dur = 120; }); await tap(r8, X + ' .y11-all'); await r8.waitForTimeout(120 * 11 + 1500);
        const H6 = await HS(r8), tail = await r8.evaluate(() => window.__said.slice(-11).map(x => x.text));
        check(tail.join('\n') === order.map(k => ref[k]).join('\n') && !H6.on && H6.label === '열한 불빛 차례로 듣기' && H6.pressed === order[10], '⑪ 끝까지 듣기 — 열하나를 차례대로 다 읽음 · 끝나면 단추 처음 모습 · 마지막 불빛에 머묾', JSON.stringify({p: H6.pressed, on: H6.on, n: tail.length}));
        await r8.evaluate(d => { window.__dur = d; }, DUR);
      } else check(false, '⑪ 칸 다시 열기', '안 열림');
      const joined = await r8.evaluate(() => document.querySelector('#view')?.cloneNode(true).textContent ?? ''), hits = screenHits(joined);
      check(!hits.length, '⑪ 첫 화면 글을 이어 붙여도 쓰지 않을 말 0', JSON.stringify(hits));
    }
    check(!e8.length, '⑪ 화면 오류 0', e8.join(' | ')); await c8.close();
    const c9 = await qCtx(390, {en: true}), r9 = await c9.newPage(), e9 = errsOf(r9);
    await r9.goto(URL_OF('#/', '&lang=en'), {waitUntil: 'load', timeout: 60000}); await r9.waitForTimeout(800);
    if (await openT(r9)) {
      const t0 = (await HS(r9)).label, q0 = (await HS(r9)).q; await tap(r9, X + ' .y11-all');
      const Q = await r9.evaluate(n => window.__q.slice(n).map(x => ({...x})), q0), H = await HS(r9);
      const bad = Q.length === 11 ? Q.findIndex(x => x.lang !== 'en-US' || HAN.test(x.text) || Math.abs(x.rate - 0.9) > 1e-9) : -2;
      check(t0 === 'Hear all eleven lights in order' && bad === -1 && Q[0]?.text?.startsWith('1. ') && H.label === 'Stop', '⑪ 영어 — 「Hear all eleven lights in order」 · 영어 말 열하나 · en-US · 「Stop」', JSON.stringify({t0, bad, n: Q.length, q0: Q[0]?.text?.slice(0, 40), label: H.label}));
    } else check(false, '⑪ 영어 말하는 불빛 판', '안 열림');
    check(!e9.length, '⑪ 영어 화면 오류 0', e9.join(' | ')); await c9.close();
    for (const [w, font, fake, tagT] of [[390, 0, false, '소리 없는 휴대폰'], [320, 2, true, '320 아주 크게']]) {
      const cA = await qCtx(w, {font, fake}), rA = await cA.newPage(), eA = errsOf(rA);
      await rA.goto(URL_OF('#/'), {waitUntil: 'load', timeout: 60000}); await rA.waitForTimeout(800);
      if (!await openT(rA)) { check(false, `⑪ ${tagT} 말하는 불빛 판`, '안 열림'); await cA.close(); continue; }
      const H = await HS(rA), n = await rA.evaluate(X => document.querySelectorAll(X + ' .y11-all').length, X);
      check(fake ? n === 1 && H.l >= 0 && H.rt <= H.vw + 0.5 && H.h >= 48 && H.sw <= H.vw : n === 0, `⑪ ${tagT} — ${fake ? '단추 화면 안 · 48px · 넘침 0' : '단추 없음'}`, JSON.stringify({n, l: H.l, rt: H.rt, vw: H.vw, sw: H.sw, h: H.h}));
      check(!eA.length, `⑪ ${tagT} 화면 오류 0`, eA.join(' | ')); await cA.close();
    }
    // ⑫ 일흔두 신 모두 듣기(order-0041) — 쪽 맨 위 단추 하나 · 쪽 카드 차례 그대로 일흔둘 · 곳 단추와 같은 말 · 한 번에 하나
    const TOP = '#view .rm-hero .rm-allb', TOPC = '#view .rm-hero .rm-allc';
    const want72k = ZONES.flatMap(z => zoneSeats(z.id).map(lineKo)), want72e = ZONES.flatMap(z => zoneSeats(z.id).map(lineEn)), first = zoneSeats(ZONES[0].id)[0];
    const TS = q => q.evaluate(([B, C]) => { const e = document.querySelector(B), cc = document.querySelector(C), r = e?.getBoundingClientRect();
      return {n: document.querySelectorAll('#view .rm-hero .rm-allb').length, all: document.querySelectorAll('#view .rm-allb').length, kids: [...(document.querySelector('#view .rm-hero')?.children ?? [])].map(x => String(x.className).split(' ')[0]).join('|'),
        label: e?.textContent ?? null, on: e?.classList.contains('rm-allon') ?? null, h: r ? Math.round(r.height) : 0, l: r ? Math.round(r.left) : -1, rt: r ? Math.round(r.right) : 9999, cap: cc?.textContent ?? null, capHid: cc?.hidden ?? null,
        q: window.__q?.length ?? 0, said: window.__said?.length ?? 0, ring: [...document.querySelectorAll('#view .rm-card.rm-say')].map(x => +x.dataset.n), vw: document.documentElement.clientWidth, sw: document.documentElement.scrollWidth}; }, [TOP, TOPC]);
    const cB = await qCtx(390), rB = await cB.newPage(), eB = errsOf(rB);
    await rB.goto(URL_OF('#/roman'), {waitUntil: 'load', timeout: 60000});
    if (await ready(rB)) {
      const T0 = await TS(rB);
      check(T0.n === 1 && T0.all === 9 && T0.kids.startsWith('h|rm-lead|rm-note|rm-all') && T0.label === '일흔두 신 모두 듣기' && T0.h >= 55 && T0.capHid === true, '⑫ 쪽 맨 위(머리 글 아래 · 여덟 곳 단추 위)에 「일흔두 신 모두 듣기」 하나 · 56px · 글상자 숨김', JSON.stringify(T0));
      await rB.evaluate(() => { window.__dur = 5000; }); await tap(rB, TOP);
      const T1 = await TS(rB), Q = await rB.evaluate(n => window.__q.slice(n).map(x => ({...x})), T0.q);
      const qb = Q.length === 72 ? Q.findIndex((x, i) => !voiceOk(x, want72k[i], 'ko-KR')) : -2;
      check(qb === -1 && new Set(Q.map(x => x.text)).size === 72 && T1.on && T1.label === '멈추기' && T1.ring.join() === String(first[4]) && T1.cap === `지금 ${fillKo(first[1])} · ${GODS[first[4]][0]}` && T1.capHid === false,
        '⑫ 누름 → 일흔둘이 쪽 카드 차례 그대로 소리 줄에(곳 단추와 같은 말 · ko-KR · 0.9 · 1 · 0.96) · 첫 카드 테 · 글상자 · 「멈추기」', JSON.stringify({qb, n: Q.length, T1: {on: T1.on, label: T1.label, ring: T1.ring, cap: T1.cap}}));
      await tap(rB, '#view #rm-z-co .rm-allb'); const T2 = await TS(rB), Z = await STZ(rB, 'co');
      check(!T2.on && T2.label === '멈춘 신부터 이어 듣기' && Z.on && Z.ring.join() === String(zoneSeats('co')[0][4]), '⑫ 모두 듣는 중 곳 단추를 누르면 — 모두 듣기는 멈춤(이어 듣기 모양 · ⑬) · 그 곳을 읽음', JSON.stringify({T2: {on: T2.on, label: T2.label}, Z: {on: Z.on, ring: Z.ring}}));
      await tap(rB, '#view #rm-z-co .rm-allb');
      await rB.evaluate(() => { window.__dur = 40; }); await tap(rB, '#view .rm-hero .rm-allr'); await rB.waitForTimeout(40 * 72 + 3000); // 「처음부터」 — 끝까지
      const T3 = await TS(rB), tail = await rB.evaluate(() => window.__said.slice(-72).map(x => x.text));
      check(tail.join('\n') === want72k.join('\n') && !T3.on && T3.label === '일흔두 신 모두 듣기' && T3.capHid === true && !T3.ring.length, '⑫ 끝까지 — 일흔둘을 쪽 차례대로 다 읽음 · 끝나면 처음 모습', JSON.stringify({n: tail.length, T3: {on: T3.on, ring: T3.ring}}));
      const joined = await rB.evaluate(() => document.querySelector('#view')?.cloneNode(true).textContent ?? ''), hits = screenHits(joined);
      check(!hits.length, '⑫ 쪽 글을 이어 붙여도 쓰지 않을 말 0', JSON.stringify(hits));
    } else check(false, '⑫ 로마 신 쪽', '안 그려짐');
    check(!eB.length, '⑫ 화면 오류 0', eB.join(' | ')); await cB.close();
    const cC = await qCtx(390, {en: true}), rC = await cC.newPage(), eC = errsOf(rC);
    await rC.goto(URL_OF('#/roman', '&lang=en'), {waitUntil: 'load', timeout: 60000});
    if (await ready(rC)) {
      const T0 = await TS(rC); await tap(rC, TOP); const Q = await rC.evaluate(n => window.__q.slice(n).map(x => ({...x})), T0.q);
      const qb = Q.length === 72 ? Q.findIndex((x, i) => !voiceOk(x, want72e[i], 'en-US') || HAN.test(x.text)) : -2;
      check(T0.label === 'Hear all seventy-two in order' && qb === -1, '⑫ 영어 — 「Hear all seventy-two in order」 · 영어 이야기 일흔둘 · en-US', JSON.stringify({label: T0.label, qb, n: Q.length}));
    } else check(false, '⑫ 영어 로마 신 쪽', '안 그려짐');
    check(!eC.length, '⑫ 영어 화면 오류 0', eC.join(' | ')); await cC.close();
    const cD = await qCtx(320, {font: 2}), rD = await cD.newPage(), eD = errsOf(rD);
    await rD.goto(URL_OF('#/roman'), {waitUntil: 'load', timeout: 60000});
    if (await ready(rD)) { const T = await TS(rD); check(T.n === 1 && T.l >= 0 && T.rt <= T.vw + 0.5 && T.h >= 48 && T.sw <= T.vw, '⑫ 아주 크게 320 — 맨 위 단추 화면 안 · 48px · 넘침 0', JSON.stringify({l: T.l, rt: T.rt, vw: T.vw, sw: T.sw, h: T.h})); }
    else check(false, '⑫ 아주 크게 320 로마 신 쪽', '안 그려짐');
    check(!eD.length, '⑫ 아주 크게 320 화면 오류 0', eD.join(' | ')); await cD.close();
    // ⑬ 멈춘 신부터 이어 듣기(order-0154) — 멈추면 읽던 신을 이 휴대폰에 · 이어 듣기 · 처음부터 · 끝까지 들으면 지움
    const RE = '#view .rm-hero .rm-allr', whoKo = s => `${fillKo(s[1])} · ${GODS[s[4]][0]}`, whoEn = s => `${fillEn(s[2])} · ${GODS[s[4]][2]}`;
    const ALL72 = ZONES.flatMap(z => zoneSeats(z.id));
    const RS = q => q.evaluate(([B, C, R]) => { const e = document.querySelector(B), cc = document.querySelector(C), r = document.querySelector(R);
      let at = null; try { at = JSON.parse(localStorage.getItem('atlas:roman-at') ?? 'null')?.n ?? null; } catch { at = 'x'; }
      return {label: e?.textContent ?? null, on: e?.classList.contains('rm-allon') ?? null, re: r ? {hid: r.hidden, t: r.textContent, h: Math.round(r.getBoundingClientRect().height)} : null, cap: cc?.textContent ?? null, capHid: cc?.hidden ?? null, at,
        q: window.__q?.length ?? 0, ring: [...document.querySelectorAll('#view .rm-card.rm-say')].map(x => +x.dataset.n)}; }, [TOP, TOPC, RE]);
    const cE = await qCtx(390), rE = await cE.newPage(), eE = errsOf(rE);
    await rE.goto(URL_OF('#/roman'), {waitUntil: 'load', timeout: 60000});
    if (await ready(rE)) {
      await rE.waitForTimeout(200); const R0 = await RS(rE);
      check(R0.label === '일흔두 신 모두 듣기' && R0.re?.hid === true && R0.capHid === true && R0.at === null, '⑬ 처음 — 「일흔두 신 모두 듣기」 · 「처음부터」 숨김 · 기억 없음', JSON.stringify(R0));
      await rE.evaluate(() => { window.__dur = 600000; }); await tap(rE, TOP);
      for (let j = 0; j < 3; j++) await rE.evaluate(() => window.__next());
      await rE.waitForTimeout(150); const R1 = await RS(rE);
      await tap(rE, TOP); const R2 = await RS(rE);
      check(R1.on && R1.ring.join() === String(ALL72[3][4]) && !R2.on && R2.at === ALL72[3][4] && R2.label === '멈춘 신부터 이어 듣기' && R2.re?.hid === false && R2.re?.t === '처음부터' && R2.re?.h >= 47.5 && R2.cap === `멈춘 곳: ${whoKo(ALL72[3])}` && R2.capHid === false,
        '⑬ 넷째 신을 읽다 멈춤 — 그 신 번호를 이 휴대폰에 · 「멈춘 신부터 이어 듣기」 + 「처음부터」(48px) · 글상자 「멈춘 곳: …」', JSON.stringify({R1: {on: R1.on, ring: R1.ring}, R2}));
      await rE.reload({waitUntil: 'load'}); await ready(rE); await rE.waitForTimeout(300); const R3 = await RS(rE);
      check(R3.label === '멈춘 신부터 이어 듣기' && R3.re?.hid === false && R3.cap === `멈춘 곳: ${whoKo(ALL72[3])}` && R3.at === ALL72[3][4], '⑬ 쪽을 다시 열어도 — 이어 듣기 모양 그대로', JSON.stringify(R3));
      await rE.evaluate(() => { window.__dur = 600000; }); const q3 = R3.q; await tap(rE, TOP);
      const R4 = await RS(rE), Q = await rE.evaluate(n => window.__q.slice(n).map(x => x.text), q3);
      check(R4.on && Q.length === 69 && Q.join('\n') === want72k.slice(3).join('\n') && R4.ring.join() === String(ALL72[3][4]) && R4.re?.hid === true, '⑬ 이어 듣기 — 멈춘 신부터 끝까지 소리 줄에(예순아홉) · 그 카드 테 · 「처음부터」 숨김', JSON.stringify({n: Q.length, ring: R4.ring, q0: Q[0]?.slice(0, 20)}));
      await tap(rE, '#view #rm-z-theme .rm-allb'); const R5 = await RS(rE); await tap(rE, '#view #rm-z-theme .rm-allb');
      check(!R5.on && R5.at === ALL72[3][4] && R5.label === '멈춘 신부터 이어 듣기', '⑬ 곳 단추로 멈춰도 읽던 신을 기억', JSON.stringify(R5));
      await tap(rE, TOP); for (let j = 0; j < 2; j++) await rE.evaluate(() => window.__next());
      await rE.evaluate(() => { location.hash = '#/dori'; }); await rE.waitForTimeout(500);
      const atAway = await rE.evaluate(() => { try { return JSON.parse(localStorage.getItem('atlas:roman-at') ?? 'null')?.n ?? null; } catch { return 'x'; } });
      await rE.evaluate(() => { location.hash = '#/roman'; }); await ready(rE); await rE.waitForTimeout(300); const R6 = await RS(rE);
      check(atAway === ALL72[5][4] && R6.label === '멈춘 신부터 이어 듣기' && R6.cap === `멈춘 곳: ${whoKo(ALL72[5])}`, '⑬ 쪽을 옮겨 멈춰도 읽던 신을 기억 · 돌아오면 그 신', JSON.stringify({atAway, R6}));
      await rE.evaluate(() => { window.__dur = 600000; }); const q6 = R6.q; await tap(rE, RE);
      const R7 = await RS(rE), Q7 = await rE.evaluate(n => window.__q.slice(n).map(x => x.text), q6);
      check(R7.on && Q7.length === 72 && Q7.join('\n') === want72k.join('\n') && R7.at === null && R7.ring.join() === String(ALL72[0][4]), '⑬ 「처음부터」 — 첫 신부터 일흔둘 · 기억 지움', JSON.stringify({n: Q7.length, at: R7.at, ring: R7.ring}));
      await rE.evaluate(() => { window.__dur = 30; for (let j = 0; j < 1; j++) window.__next(); }); await rE.waitForTimeout(30 * 72 + 3000); const R8 = await RS(rE);
      check(!R8.on && R8.at === null && R8.label === '일흔두 신 모두 듣기' && R8.re?.hid === true && R8.capHid === true, '⑬ 끝까지 들으면 — 기억 지움 · 처음 모습', JSON.stringify(R8));
    } else check(false, '⑬ 로마 신 쪽', '안 그려짐');
    check(!eE.length, '⑬ 화면 오류 0', eE.join(' | ')); await cE.close();
    const cF = await qCtx(390, {en: true}), rF = await cF.newPage(), eF = errsOf(rF);
    await rF.goto(URL_OF('#/roman', '&lang=en'), {waitUntil: 'load', timeout: 60000});
    if (await ready(rF)) {
      await rF.evaluate(() => { window.__dur = 600000; }); await tap(rF, TOP); await rF.evaluate(() => window.__next()); await rF.waitForTimeout(100); await tap(rF, TOP); const F1 = await RS(rF);
      check(F1.label === 'Resume where I stopped' && F1.re?.t === 'From the start' && F1.cap === `Stopped at: ${whoEn(ALL72[1])}` && !HAN.test(`${F1.label}${F1.re?.t}${F1.cap}`), '⑬ 영어 — 「Resume where I stopped」 · 「From the start」 · 「Stopped at: …」', JSON.stringify(F1));
    } else check(false, '⑬ 영어 로마 신 쪽', '안 그려짐');
    check(!eF.length, '⑬ 영어 화면 오류 0', eF.join(' | ')); await cF.close();
    // ⑭ 첫 화면 말하는 불빛 멈춘 불빛부터 이어 듣기(order-0419) — 멈추면 그 업종 · 읽던 불빛을 이 휴대폰에(atlas:talk-at) · 이어 듣기 · 처음부터 · 끝까지 들으면 지움 · 다른 업종 칸 · 망가진 기억 · 영어 · 아주 크게 · 소리 없는 휴대폰
    const TX = '#view section.nh-hero details.y11-box', TAT = 'atlas:talk-at';
    const memo = q => q.evaluate(K => { try { return JSON.parse(localStorage.getItem(K) ?? 'null'); } catch { return 'x'; } }, TAT);
    const TS2 = (q, j = 0) => q.evaluate(([D, j, K]) => { const d = document.querySelectorAll(D)[j], x = d?.querySelector(':scope > .y11-x'), b = x?.querySelector('.y11-all'), re = x?.querySelector('.y11-allr'), c = x?.querySelector('.y11-allc');
      const rb = b?.getBoundingClientRect(), rr = re?.getBoundingClientRect(), rc = c?.getBoundingClientRect(); let at = null; try { at = JSON.parse(localStorage.getItem(K) ?? 'null'); } catch { at = 'x'; }
      return {open: !!d?.open, sec: d?.querySelector(':scope > summary .nh-fn')?.textContent ?? null, w: x ? x.querySelectorAll('.y11-allw').length : -1, label: b?.textContent ?? null, on: b?.classList.contains('y11-allon') ?? null,
        bh: rb ? Math.round(rb.height * 10) / 10 : 0, bl: rb ? Math.round(rb.left) : -1, brt: rb ? Math.round(rb.right) : 9999, fs: b ? parseFloat(getComputedStyle(b).fontSize) : 0,
        re: re ? {hid: re.hidden, t: re.textContent, h: Math.round(rr.height * 10) / 10, l: Math.round(rr.left), rt: Math.round(rr.right), fs: parseFloat(getComputedStyle(re).fontSize)} : null,
        cap: c?.textContent ?? null, capHid: c?.hidden ?? null, capR: rc && rc.width ? {l: Math.round(rc.left), rt: Math.round(rc.right), fs: parseFloat(getComputedStyle(c).fontSize)} : null, at,
        pressed: x?.querySelector('.y11-lamp[aria-pressed="true"]')?.dataset.k ?? null, head: x?.querySelector('.y11-bk')?.textContent ?? null, q: window.__q?.length ?? 0,
        vw: document.documentElement.clientWidth, sw: document.documentElement.scrollWidth}; }, [TX, j, TAT]);
    const openN = async (q, j = 0) => { const sm = q.locator(TX + ' > summary').nth(j); if (!await sm.waitFor({state: 'attached', timeout: 15000}).then(() => true, () => false)) return false;
      if (!await q.locator(TX).nth(j).evaluate(e => e.open)) { await sm.scrollIntoViewIfNeeded(); await sm.click(); }
      return q.locator(TX).nth(j).locator('.y11-bd').first().waitFor({state: 'attached', timeout: 15000}).then(() => true, () => false); };
    const press = async (q, j, cls) => { const b = q.locator(TX).nth(j).locator(cls).first(); await b.scrollIntoViewIfNeeded(); await b.click(); await q.waitForTimeout(150); };
    const cG = await qCtx(390), rG = await cG.newPage(), eG = errsOf(rG);
    await rG.goto(URL_OF('#/'), {waitUntil: 'load', timeout: 60000}); await rG.waitForTimeout(800);
    if (await openN(rG)) {
      const ord = (await HS(rG)).order, G0 = await TS2(rG);
      check(G0.w === 1 && G0.label === '열한 불빛 차례로 듣기' && G0.re?.hid === true && G0.re?.t === '처음부터' && G0.capHid === true && G0.at === null && !!G0.sec && ord.length === 11, '⑭ 처음 — 「열한 불빛 차례로 듣기」 · 「처음부터」 · 「멈춘 곳」 숨김 · 기억 없음', JSON.stringify(G0));
      await rG.evaluate(() => { window.__dur = 600000; }); await press(rG, 0, '.y11-all');
      const Q11 = await rG.evaluate(n => window.__q.slice(n).map(x => x.text), G0.q);
      for (let j = 0; j < 3; j++) await rG.evaluate(() => window.__next());
      await rG.waitForTimeout(200); const G1 = await TS2(rG);
      await press(rG, 0, '.y11-all'); const G2 = await TS2(rG);
      check(Q11.length === 11 && G1.on && G1.pressed === ord[3] && G1.head?.startsWith(`${ord[3]}번 `) && !G2.on && G2.at?.n === G0.sec && G2.at?.k === +ord[3] && G2.label === '멈춘 불빛부터 이어 듣기' && G2.re?.hid === false && G2.re?.t === '처음부터' && G2.re?.h >= 47.5 && G2.re?.fs >= 16.9 && G2.cap === `멈춘 곳: ${G1.head}` && G2.capHid === false && G2.capR?.fs >= 16.9,
        '⑭ 넷째 불빛을 읽다 멈춤 — 그 업종 · 불빛을 이 휴대폰에 · 「멈춘 불빛부터 이어 듣기」 + 「처음부터」(48px · 17px) · 「멈춘 곳: 4번 …」', JSON.stringify({n: Q11.length, G1: {on: G1.on, p: G1.pressed, head: G1.head}, G2}));
      await rG.reload({waitUntil: 'load'}); await rG.waitForTimeout(800); const okR = await openN(rG), G3 = await TS2(rG);
      check(okR && G3.label === '멈춘 불빛부터 이어 듣기' && G3.re?.hid === false && G3.cap === G2.cap && G3.capHid === false && G3.at?.k === +ord[3], '⑭ 첫 화면을 다시 열어 그 칸을 펼쳐도 — 이어 듣기 모양 그대로', JSON.stringify(G3));
      await rG.evaluate(() => { window.__dur = 600000; }); await press(rG, 0, '.y11-all');
      const G4 = await TS2(rG), Q4 = await rG.evaluate(n => window.__q.slice(n).map(x => x.text), G3.q);
      check(G4.on && G4.label === '멈추기' && Q4.length === 8 && Q4.join('\n') === Q11.slice(3).join('\n') && G4.pressed === ord[3] && G4.head === G1.head && G4.re?.hid === true && G4.capHid === true,
        '⑭ 이어 듣기 — 멈춘 불빛부터 끝까지 소리 줄에(여덟 · 처음 들을 때와 같은 말) · 그 불빛을 고름 · 「처음부터」 · 「멈춘 곳」 숨김', JSON.stringify({n: Q4.length, q0: Q4[0]?.slice(0, 24), p: G4.pressed, label: G4.label}));
      for (let j = 0; j < 2; j++) await rG.evaluate(() => window.__next());
      await rG.waitForTimeout(150); const G5a = await TS2(rG);
      await rG.locator(TX + ' > summary').first().click(); await rG.waitForTimeout(300); const atC = await memo(rG);
      await openN(rG); const G5 = await TS2(rG);
      check(G5a.pressed === ord[5] && atC?.k === +ord[5] && G5.label === '멈춘 불빛부터 이어 듣기' && G5.cap === `멈춘 곳: ${G5a.head}`, '⑭ 칸을 접어 멈춰도 읽던 불빛을 기억 · 다시 펼치면 그 불빛', JSON.stringify({p: G5a.pressed, atC, cap: G5.cap}));
      await press(rG, 0, '.y11-all'); await rG.evaluate(() => window.__next()); await rG.waitForTimeout(150); const G6a = await TS2(rG);
      await rG.evaluate(() => { location.hash = '#/dori'; }); await rG.waitForTimeout(600); const atAway = await memo(rG);
      await rG.evaluate(() => { location.hash = '#/'; }); await rG.waitForTimeout(800); await openN(rG); const G6 = await TS2(rG);
      check(G6a.pressed === ord[6] && atAway?.k === +ord[6] && atAway?.n === G0.sec && G6.label === '멈춘 불빛부터 이어 듣기' && G6.cap === `멈춘 곳: ${G6a.head}`, '⑭ 쪽을 옮겨 멈춰도 읽던 불빛을 기억 · 돌아와 펼치면 그 불빛', JSON.stringify({p: G6a.pressed, atAway, cap: G6.cap}));
      await rG.evaluate(() => { window.__dur = 600000; }); await press(rG, 0, '.y11-allr');
      const G7 = await TS2(rG), Q7 = await rG.evaluate(n => window.__q.slice(n).map(x => x.text), G6.q);
      check(G7.on && Q7.length === 11 && Q7.join('\n') === Q11.join('\n') && G7.at === null && G7.pressed === ord[0], '⑭ 「처음부터」 — 기억을 지우고 첫 불빛부터 열하나', JSON.stringify({n: Q7.length, at: G7.at, p: G7.pressed}));
      await rG.evaluate(() => { window.__dur = 30; window.__next(); }); await rG.waitForTimeout(30 * 11 + 2500); const G8 = await TS2(rG);
      check(!G8.on && G8.at === null && G8.label === '열한 불빛 차례로 듣기' && G8.re?.hid === true && G8.capHid === true && G8.pressed === ord[10], '⑭ 끝까지 들으면 — 기억 지움 · 처음 모습', JSON.stringify(G8));
      if (await rG.locator(TX).count() >= 2 && await openN(rG, 1)) { // 다른 업종 칸 — 기억은 하나(마지막에 멈춘 곳)
        await rG.evaluate(() => { window.__dur = 600000; }); await press(rG, 0, '.y11-all'); await rG.evaluate(() => window.__next()); await press(rG, 0, '.y11-all');
        const A0 = await TS2(rG, 0), B0 = await TS2(rG, 1);
        await press(rG, 1, '.y11-all'); await rG.evaluate(() => window.__next()); await press(rG, 1, '.y11-all');
        const A1 = await TS2(rG, 0), B1 = await TS2(rG, 1);
        check(A0.label === '멈춘 불빛부터 이어 듣기' && B0.label === '열한 불빛 차례로 듣기' && B0.re?.hid === true && B0.capHid === true && B1.label === '멈춘 불빛부터 이어 듣기' && B1.at?.n === B1.sec && B1.sec !== A1.sec && B1.at?.k === +ord[1] && B1.cap?.startsWith(`멈춘 곳: ${ord[1]}번 `) && A1.label === '열한 불빛 차례로 듣기' && A1.re?.hid === true && A1.capHid === true,
          '⑭ 다른 업종 칸 — 앞 칸 기억이 있어도 처음 모습 · 거기서 멈추면 기억이 그 칸으로(앞 칸은 처음 모습 · 기억은 하나)', JSON.stringify({A0: A0.label, B0: B0.label, A1: {label: A1.label, sec: A1.sec}, B1: {label: B1.label, at: B1.at, sec: B1.sec, cap: B1.cap}}));
        await rG.evaluate(() => { window.__dur = 30; }); await press(rG, 0, '.y11-all'); await rG.waitForTimeout(30 * 11 + 2500);
        const A2 = await TS2(rG, 0), B2 = await TS2(rG, 1);
        check(!A2.on && A2.label === '열한 불빛 차례로 듣기' && B2.at?.n === B1.sec && B2.at?.k === +ord[1] && B2.label === '멈춘 불빛부터 이어 듣기', '⑭ 앞 칸을 끝까지 들어도 다른 칸 기억은 그대로', JSON.stringify({A2: A2.label, B2: {label: B2.label, at: B2.at}}));
      }
      for (const [bad, why] of [['{bad', '망가진 글'], [JSON.stringify({n: G0.sec, k: 99}), '없는 불빛'], [JSON.stringify({n: '없는 업종', k: 3}), '없는 업종'], [JSON.stringify({n: G0.sec}), '불빛 번호 없음']]) {
        await rG.evaluate(([K, v]) => localStorage.setItem(K, v), [TAT, bad]); await rG.reload({waitUntil: 'load'}); await rG.waitForTimeout(800);
        const ok = await openN(rG), Z = await TS2(rG);
        check(ok && Z.label === '열한 불빛 차례로 듣기' && Z.re?.hid === true && Z.capHid === true, `⑭ 기억이 ${why}이면 — 처음 모습(화면 오류 없이)`, JSON.stringify({label: Z.label, re: Z.re?.hid, cap: Z.capHid}));
      }
    } else check(false, '⑭ 첫 화면 말하는 불빛 판', '안 열림');
    check(!eG.length, '⑭ 화면 오류 0', eG.join(' | ')); await cG.close();
    const cH = await qCtx(390, {en: true}), rH = await cH.newPage(), eH = errsOf(rH);
    await rH.goto(URL_OF('#/', '&lang=en'), {waitUntil: 'load', timeout: 60000}); await rH.waitForTimeout(800);
    if (await openN(rH)) {
      const H0e = await TS2(rH); await rH.evaluate(() => { window.__dur = 600000; }); await press(rH, 0, '.y11-all'); await rH.evaluate(() => window.__next()); await rH.waitForTimeout(150);
      const H1e = await TS2(rH); await press(rH, 0, '.y11-all'); const H2e = await TS2(rH);
      check(H0e.label === 'Hear all eleven lights in order' && H2e.label === 'Resume where I stopped' && H2e.re?.hid === false && H2e.re?.t === 'From the start' && H2e.cap === `Stopped at: ${H1e.head}` && !HAN.test(`${H2e.label}${H2e.re?.t}${H2e.cap}`),
        '⑭ 영어 — 「Resume where I stopped」 · 「From the start」 · 「Stopped at: 2 · …」', JSON.stringify({H0: H0e.label, head: H1e.head, H2e}));
    } else check(false, '⑭ 영어 말하는 불빛 판', '안 열림');
    check(!eH.length, '⑭ 영어 화면 오류 0', eH.join(' | ')); await cH.close();
    for (const [w, font, fake, tagT] of [[320, 2, true, '320 아주 크게'], [390, 0, false, '소리 없는 휴대폰']]) {
      const cI = await qCtx(w, {font, fake}), rI = await cI.newPage(), eI = errsOf(rI);
      await rI.goto(URL_OF('#/'), {waitUntil: 'load', timeout: 60000}); await rI.waitForTimeout(800);
      const sec = await rI.locator(TX + ' > summary .nh-fn').first().textContent({timeout: 15000}).catch(() => null);
      await rI.evaluate(([K, v]) => localStorage.setItem(K, v), [TAT, JSON.stringify({n: sec, k: 5})]); await rI.reload({waitUntil: 'load'}); await rI.waitForTimeout(800);
      if (!sec || !await openN(rI)) { check(false, `⑭ ${tagT} 말하는 불빛 판`, '안 열림'); await cI.close(); continue; }
      const I = await TS2(rI);
      if (fake) check(I.label === '멈춘 불빛부터 이어 듣기' && I.re?.hid === false && I.bl >= 0 && I.brt <= I.vw + 0.5 && I.bh >= 48 && I.re.l >= 0 && I.re.rt <= I.vw + 0.5 && I.re.h >= 47.5 && I.capR && I.capR.l >= 0 && I.capR.rt <= I.vw + 0.5 && I.sw <= I.vw,
        `⑭ ${tagT} — 이어 듣기 · 처음부터 · 멈춘 곳 모두 화면 안 · 48px · 넘침 0`, JSON.stringify({bl: I.bl, brt: I.brt, bh: I.bh, re: I.re, capR: I.capR, vw: I.vw, sw: I.sw}));
      else check(I.w === 0 && I.label === null && I.re === null && I.cap === null, `⑭ ${tagT} — 기억이 있어도 단추 · 멈춘 곳 없음`, JSON.stringify({w: I.w, label: I.label}));
      check(!eI.length, `⑭ ${tagT} 화면 오류 0`, eI.join(' | ')); await cI.close();
    }
  }
} catch (e) { check(false, '검사 멈춤', e.stack || e.message); }
await browser.close();
R.m.block = await guardEnd(BG, (k, x) => check(false, k, x)); // 서버 막힘 지킴 끝 — 맡은 것을 다시 받아 봄 · 못 받으면 실패(주문 1213-2359)
R.brand = BRAND.ko;
if (OUT) await fs.writeFile(OUT, JSON.stringify(R, null, 1));
console.log(`로마 신 72 검사 — 통과 ${R.counts.pass} · 실패 ${R.counts.fail}`);
process.exit(R.counts.fail ? 1 : 0);
