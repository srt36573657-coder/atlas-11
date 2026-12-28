/**
 * ATLAS 11 · 배포 묶음 — dist/ (index.html 최상위) 와 ZIP · 지금 묶음 판(예측 없음)
 *   node scripts/atlas11/package.mjs [--out ../out] [--no-full]
 *   (1) ATLAS11_Drop_<boardId>.zip : dist/ 내용 그대로 (Netlify Drop 용)
 *   (2) ATLAS11_Full_<boardId>.zip : 전체 소스·원자료·기록 (node_modules · dist · out 제외)
 * 2026-10-04 15:37 사장님 「이제 예측을 하지 않는다 … 표현하지 마라」: 사이트에는 화면(site/)과 판 묶음(public/data/atlas11/view)만 싣는다.
 *   지난 예측 기록(발행본 · 장부 사본 · 일일 보고 · CSV · 검사 캡처)은 저장소에 보관만 하고 사이트에 싣지 않는다.
 * 비밀키는 어떤 ZIP 에도 넣지 않는다 (grep 검사).
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import fsSync from 'node:fs';
import os from 'node:os'; // 주문 1113-2033 — 거래량 받은 파일을 임시 폴더에(su21_vol.mjs)
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {readSiteLog} from '../../lib/atlas11/changelog.mjs';
import {storyFrom} from './story/build.mjs';
import {lensFrom, siteLens} from './lens/build.mjs'; // 판 읽기(2026-10-08 20:19 마카오 시각 「ATLAS 개편 실행 지시서」 — 다섯 탭이 함께 읽는 lens.json)
import {lensJson} from '../../lib/atlas11/lens.mjs';
import {HEADER_TOP} from './site_headers.mjs'; // 보안 머리말 맨 윗부분(새 ATLAS 네 눈 점검 CIA 눈이 같은 값을 봄 · 2026-10-12)
import {rollAtlas} from './t365/roll.mjs'; // 새 ATLAS 기준일 = 마지막 종가 날의 20거래일 전 · 날마다(2026-10-11 09:37)
const run = promisify(execFile);
const root = process.cwd();
const arg = name => { const i = process.argv.indexOf(name); return i < 0 ? null : process.argv[i + 1]; };
const out = path.resolve(arg('--out') ?? path.join(root, '..', 'out'));
const sha = async file => createHash('sha256').update(await fs.readFile(file)).digest('hex');
const copyDir = async (from, to, skip = []) => { await fs.mkdir(to, {recursive: true}); for (const e of await fs.readdir(from, {withFileTypes: true})) { if (skip.includes(e.name)) continue; const a = path.join(from, e.name), b = path.join(to, e.name); if (e.isDirectory()) await copyDir(a, b); else await fs.copyFile(a, b); } };

/** 화면 말(2026-10-06 22:00 사장님 「한도메인에서 탭을 누르면 영어 중국어가 나오게 해야 돼」) — 한 주소(/ · /us/)에서 위 막대 말 단추로 고름(app/i18n.js) · 옛 따로 주소(/en · /zh)는 같은 화면으로 넘김 */
export const LANGS = Object.freeze(['en', 'zh']);
/** 바깥 판 — 미국(2026-10-05 18:02 사장님 「이제는 미국 주식도 같은 개념으로 365개를 만들어라」) · 중국 · 일본 · 베트남(2026-10-07 05:25 「자 중국 일본 베트남 주식도 넣어라 미국 장 처럼 말이다」)
   판 묶음(public/data/atlas11/<id>/view · 예측 없음 · 판 이름 · place.id 가 맞음)이 있는 것만 /<id>/ 에 같은 화면 코드와 함께 싣는다 · 차례 = 위 막대 시장 단추 차례 */
export {ABROAD} from '../../lib/atlas11/places.mjs'; // 2026-10-08 18:33(마카오 시각) 「한국 미국장만 두고 남머지 장은 삭제해」 — 미국 하나(옛 미국 · 중국 · 일본 · 베트남)
import {ABROAD, RETIRED} from '../../lib/atlas11/places.mjs';
import {slimDir} from './next/slim_js.mjs'; // 큐피트 쪽 js 설명 빼기(주문 1114-1306)
import {buildSuView} from '../../lib/atlas11/su-universe.mjs'; // 손자병법 365곳 = 꾀 일곱 새 365곳(주문 1212-1409)

export async function buildDist() {
  const manifest = JSON.parse(await fs.readFile(path.join(root, 'public/data/atlas11/view/manifest.json'), 'utf8'));
  if (manifest.prediction !== 'off' || !manifest.boardId) throw Error('NOT_A_BOARD_BUNDLE — public/data/atlas11/view 는 판 묶음이어야 합니다(node scripts/atlas11/build_view.mjs)');
  const dist = path.join(root, 'dist');
  await fs.rm(dist, {recursive: true, force: true}); await fs.mkdir(dist, {recursive: true});
  await copyDir(path.join(root, 'site'), dist);
  // 큐피트 쪽 js 설명 빼기(주문 1114-1306 · 사장님 2026-11-14 13:46 「속도를 3배 빠르게 해」 — 느린 휴대폰 첫 화면 2.5초) · 저장소 원본은 그대로 · 묶음 사본만
  //   글 · 셈은 그대로(설명 줄만 · 문법 검사가 실패한 파일은 원본 그대로 — scripts/atlas11/next/slim_js.mjs · 시험 tests/atlas11/slim.test.mjs 가 뼈대가 같은지 봄)
  //   · 꾸밈(css)도 같은 길(주문 1204-0557 — 느린 4G 첫 화면 검사 2.5초 줄 · su-sonja.css 설명 약 50KB · 따옴표 · url 안 · 뼈대가 다르면 원본 그대로)
  { const r = slimDir(path.join(dist, 'su')); console.log(`큐피트 js · css 설명 빼기 — 파일 ${r.files}개 · ${Math.round(r.saved / 1024)}KB 아낌${r.kept.length ? ' · 원본 그대로 ' + r.kept.join(' ') : ''}`); }
  // 수르 판 표(주문 1708 · 사장님 2026-11-08 17:08 「왜? 이 디자인이 남아 있어!」) — 묶을 때마다 새 표 · 휴대폰이 화면을 다시 볼 때 표가 바뀌었으면 스스로 새로 고침(site/su/su.js fresh) · 저장소 판은 「dev」
  await fs.writeFile(path.join(dist, 'su/version.json'), JSON.stringify({v: (process.env.GITHUB_SHA ?? 'local').slice(0, 12) + '-' + Date.now().toString(36)}) + '\n');
  // 업데이트 단추(주문 1214-1007) — 맡은 표시(reports/atlas11/su-update/last.json)를 화면 자료 su/data/update.json {asked, built} 으로 · 「다 받음」이 처음 실린 때를 built.json 에 적어 둠(올리기 작업이 reports/ 를 넣음)
  //   · 멈춰도 올리기는 그대로(화면은 「다 됐어요」를 못 보일 뿐) — scripts/atlas11/next/su_update.mjs
  try { const {suUpdateBuild} = await import('./next/su_update.mjs'); const u = await suUpdateBuild({rootDir: root, dist}); console.log(`업데이트 단추 자료 — 다 받음 ${u.asked ?? '없음'} · 실린 때 ${u.built ?? '없음'}`); }
  catch (e) { console.warn('업데이트 단추 자료 못 만듦 —', String(e?.message ?? e).slice(0, 200)); }
  // 새 ATLAS 날마다 굴리기(2026-10-11 09:37 사장님 「기준일을 항상 현재 날짜에서 지난 20일 거래로 … 항상 그렇게 하라」) — 이어 받은 종가로 dist/atlas/data 를 다시 셈
  //   깃허브 실행기에서만 종가를 받음 · 따로 세기 틀림 0 이고 새 거래일일 때만 바꿈 · 멈추면 저장된 자료 그대로(올리기는 멈추지 않음) — scripts/atlas11/t365/roll.mjs
  await rollAtlas({root, dist});
  // 고도리 첫 화면 요약 · 매매일지 한 달 가운데 값(사장님 2026-10-18 00:15 [9] 7 · [5] 9) — 굴린 dist 자료로 다시 셈 · 못 만들면 그 파일만 옛것 그대로(올리기는 멈추지 않음)
  await (await import('./next/build_data.mjs')).buildData({siteDir: dist, keepCal: /\/atlas11-site\.yml@/.test(process.env.GITHUB_WORKFLOW_REF ?? '')}); // 싹 달력 지킨 기록(2026-10-22 11:55) — 올리기 작업(atlas11-site.yml)에서만 reports/atlas11/theme-cal/kept.json 에 새 날을 더함(그 작업이 reports/ 를 저장 · 검사 · 손 묶음은 읽기만)
  await copyDir(path.join(root, 'public/data/atlas11/view'), path.join(dist, 'data/atlas11/view'));
  // 꾀 일곱 새 장부를 먼저(주문 1212-1409 — 장날 오후 2시 고르기가 봉하면 같은 올리기부터 손자병법 365곳이 그날 것으로 바뀌게 · 예전에는 정산 뒤에 셈)
  {
    const keepJob = /\/atlas11-(site|daily|evening)\.yml@/.test(process.env.GITHUB_WORKFLOW_REF ?? '');
    // 꾀 일곱 새 장부(주문 1211-0150 · 사장님 2026-12-11(서울) 01:41 · 01:50 「총 2570개 종목중에 이 7가지에 꾀에 가까운 365개에 종목을 우선적으로 발굴해 단 만원 이하에 종목은 제외 …
    //   몬테카를로 소거법 100만번 다영한 각도」 · 01:55 「응」 — docs/design/pick7-2026-12-11/order-0150.txt)
    //   ① 고르기(su_pick7.py) — 다섯 장날(12월 11일 ~ 17일)마다 오후 2시 값이 모이면(장날 14:01 회차부터) 그날 한 번만 셈해 장부 reports/atlas11/su21/pick7.json 에 봉함
    //      · 둘째 판(주문 1214-1655 · 12월 15일부터) 평일 장날마다 매주 — 회사마다 500만 번 흉내 · 서른여섯 가지 · 꾀마다 후보 40곳 → 3곳(이 상자 2분 남짓 · 아래 15분 안)
    //      · 올리기 작업(site · daily · evening)만 장부에 적음(--keep · 그 작업이 reports/ 를 저장소에 넣음) · 봉한 날은 다시 세지 않음 · 멈추면 장부 그대로(올리기는 멈추지 않음)
    //   ② 산 셈(su_pick7.mjs) — 묶을 때마다 장부 + 3시 바로 전 값 + 지금 값으로 꾸준 탭 자료 su/data/su-pick7.json(가짜 돈 · 팔지 않음)
    try { const {stdout} = await run('python3', [path.join(root, 'scripts/atlas11/next/su_pick7.py'), '--live', dist, '--repo', root, ...(keepJob ? ['--keep'] : [])], {maxBuffer: 1e7, timeout: 900000}); console.log(String(stdout).trim().split('\n').slice(-3).join(' · ').slice(0, 400)); }
    catch (e) { console.warn('꾀 일곱 고르기 못 함 — 장부 그대로: ' + String(e.stderr || e.stdout || e.message).trim().slice(-300)); }
    try { const {stdout} = await run('node', [path.join(root, 'scripts/atlas11/next/su_pick7.mjs'), '--repo', root, '--live', dist, '--out', path.join(dist, 'su/data/su-pick7.json')], {maxBuffer: 1e7}); console.log(String(stdout).trim().slice(0, 300)); }
    catch (e) { console.warn('꾀 일곱 새 장부 못 함 — 꾸준 탭 새 장부 칸은 「아직」: ' + String(e.stderr || e.stdout || e.message).trim().slice(-300)); }
    // 웃음 탭(주문 1216-0036 · 사장님 2026-12-16(서울) 00:36 「탭을 한나더 만들어 웃음 이라고 그래서 매일 그 웃음꾀 에서 3개졸목 찾아서 매일 1억 2펀씩 매수해 5일동안」 — docs/design/smile-2026-12-16/order-0036.txt)
    //   ① 고르기(su_smile.py) — 장날 닷새(12월 16 · 17 · 18 · 21 · 22일)마다 오후 2시 값이 모이면 꾀 일곱 새 장부와 같은 바탕으로 웃음 속 칼 앞 3곳을 봉함(reports/atlas11/su21/smile.json · 올리기 작업만 --keep)
    //   ② 산 셈(su_smile.mjs) — 하루 1억 2천만 원 · 3시 바로 전 값 · 팔지 않음 → 웃음 탭 자료 su/data/su-smile.json(+ 검사용 su-smile-in.json) · 멈추면 장부 그대로(올리기는 멈추지 않음)
    try { const {stdout} = await run('python3', [path.join(root, 'scripts/atlas11/next/su_smile.py'), '--live', dist, '--repo', root, ...(keepJob ? ['--keep'] : [])], {maxBuffer: 1e7, timeout: 300000}); console.log(String(stdout).trim().split('\n').slice(-2).join(' · ').slice(0, 400)); }
    catch (e) { console.warn('웃음 고르기 못 함 — 장부 그대로: ' + String(e.stderr || e.stdout || e.message).trim().slice(-300)); }
    try { const {stdout} = await run('node', [path.join(root, 'scripts/atlas11/next/su_smile.mjs'), '--repo', root, '--live', dist, '--out', path.join(dist, 'su/data/su-smile.json')], {maxBuffer: 1e7}); console.log(String(stdout).trim().slice(0, 300)); }
    catch (e) { console.warn('웃음 장부 못 함 — 웃음 탭은 「아직」: ' + String(e.stderr || e.stdout || e.message).trim().slice(-300)); }
    // 빗대어 탭(주문 1228-1554 · 사장님 2026-12-28(서울) 15:54 · 12-29 00:04 「맞아」 — docs/design/bit-2026-12-29/order-1554.txt) — 웃음과 같은 두 걸음 · 꾀 빗대어 꾸짖기(g26)
    //   장날 닷새(12월 29 · 30일 · 1월 4 · 5 · 6일) · 장부 reports/atlas11/su21/bit.json(올리기 작업만 --keep) → 화면 자료 su/data/su-bit.json(+ 검사용 su-bit-in.json)
    try { const {stdout} = await run('python3', [path.join(root, 'scripts/atlas11/next/su_smile.py'), '--which', 'bit', '--live', dist, '--repo', root, ...(keepJob ? ['--keep'] : [])], {maxBuffer: 1e7, timeout: 300000}); console.log(String(stdout).trim().split('\n').slice(-2).join(' · ').slice(0, 400)); }
    catch (e) { console.warn('빗대어 고르기 못 함 — 장부 그대로: ' + String(e.stderr || e.stdout || e.message).trim().slice(-300)); }
    try { const {stdout} = await run('node', [path.join(root, 'scripts/atlas11/next/su_smile.mjs'), '--which', 'bit', '--repo', root, '--live', dist, '--out', path.join(dist, 'su/data/su-bit.json')], {maxBuffer: 1e7}); console.log(String(stdout).trim().slice(0, 300)); }
    catch (e) { console.warn('빗대어 장부 못 함 — 빗대어 탭은 「아직」: ' + String(e.stderr || e.stdout || e.message).trim().slice(-300)); }
  }
  // 손자병법 365곳 = 꾀 일곱 새 365곳(주문 1212-1409 · 사장님 2026-12-12(서울) 14:09 「그걸 예전거 지우고 이번 새로운 365개로 올려」 · 14:20 「응」)
  //   config/atlas11/su-universe.json from 부터 꾀 일곱 장부에서 오늘까지 봉한 가장 늦은 장날의 365곳으로 손자병법 판(dist/su/data/view)을 만듦(buildBoard 그대로)
  //   켜지지 않았거나 멈추면 옛 판(dist/data/atlas11/view)을 그대로 옮김 · 아래 셈(거래량 · 수르 · 오름 날수 · 장부 · 정산)은 모두 이 판을 씀 · ATLAS 판과 /next/ 쪽은 그대로
  const suV = await buildSuView({rootDir: root, dist});
  const suBoard = suV.board;
  console.log(suV.active ? `손자병법 365곳 — 꾀 일곱 ${suV.day} 장날 365곳(판 ${suV.n}곳${suV.missing.length ? ' · 값 없는 곳 ' + suV.missing.length : ''} · 판 날 ${suV.closes?.day} 값 = 정규장 종가 ${(suV.closes?.atlas ?? 0) + (suV.closes?.now ?? 0)} · 일봉 ${suV.closes?.co ?? 0} · 늦은 곳 ${suV.closes?.late ?? 0})` : `손자병법 365곳 — 옛 판 그대로(${suV.why})`);
  // 수르 21곳(사장님 2026-11-04 15:39(+04) 「2,570여 개 중 365개를 먼저 찾아낸 뒤 그 안에서 각각 7개씩 찾아내는 구조다」 · 주문 0054 [3] 9 「21곳은 장이 끝나면 날마다 다시 세라」)
  //   매일 · 저녁 · 손 올리기가 모두 이 묶음을 거치므로 올릴 때마다 굴린 dist 자료(atlas/data · next/data)와 오늘 판(public/data/atlas11/view/board.json)으로 다시 셈
  //   셈이 멈추면 저장된 판(site/su/data/su21.json)이 그대로 실림 — 올리기는 멈추지 않음 · scripts/atlas11/next/su21.py
  // 주문 1113-2033 · 1113-2224(사장님 2026-11-13 22:24 「36가지 유형으로 … 손자병법을 적용해서 … 정산하고 연결」) — 서른여섯 꾀 가운데 거래량으로 재는 다섯(su21_s36.py)
  //   올리기 작업(site · daily · evening)만 우량주 365곳 네이버 일봉(거래량)을 받음(su21_vol.mjs) · 못 받으면 그 다섯은 빈 목록(올리기는 멈추지 않음) · 이 컴퓨터 · 미리 보기는 받지 않음
  let volF = null, volLong = null;
  if (/\/atlas11-(site|daily|evening)\.yml@/.test(process.env.GITHUB_WORKFLOW_REF ?? '')) {
    try {
      const f = path.join(os.tmpdir(), 'su21-vol-' + process.pid + '.json');
      const {stdout} = await run('node', [path.join(root, 'scripts/atlas11/next/su21_vol.mjs'), '--board', suBoard, '--out', f, '--count', '720', '--budget-s', '150'], {maxBuffer: 1e7, timeout: 240000});
      // 주문 1130-1128(사장님 2026-11-30(서울) 11:28 「이거 평균 일수 찾아내라」 — 오름 날수 「자료 없음」 거래량 꾀 다섯) — 720날을 받아 오름 날수(su21_fall.py)에 넘기고,
      //   서른여섯 꾀 셈(su21.py)에는 옛날과 같은 마지막 70날만 넘김(그날 꾀 · 장부가 바뀌지 않게)
      volLong = f; const V = JSON.parse(await fs.readFile(f, 'utf8')), f70 = f.replace(/\.json$/, '-70.json');
      await fs.writeFile(f70, JSON.stringify({...V, count: 70, rows: Object.fromEntries(Object.entries(V.rows ?? {}).map(([c, r]) => [c, Array.isArray(r) ? r.slice(-70) : r]))}));
      volF = f70; console.log('거래량 받기 — ' + String(stdout).trim().slice(0, 200));
    } catch (e) { console.warn('거래량 받기 못 함 — 서른여섯 꾀 가운데 거래량 다섯은 빈 목록: ' + String(e.stderr || e.stdout || e.message).slice(0, 200)); }
  }
  const nowF = path.join(root, 'reports/atlas11/su-now/latest.json'); // 지금 시장(su_now.mjs · .github/workflows/atlas11-su-now.yml) — 없으면 예전 그대로
  try {
    const {stdout} = await run('python3', [path.join(root, 'scripts/atlas11/next/su21.py'), '--live', dist, '--repo', root, '--out', path.join(dist, 'su/data/su21.json'), '--board', suBoard, '--mc365', '--top3', ...(volF ? ['--vol', volF] : []), ...(fsSync.existsSync(nowF) ? ['--now', nowF] : [])], {maxBuffer: 1e7}); // --mc365 = 몬테카를로를 365곳 모두에 · --top3 = 42칸 1억 번 셈 1등 · --now = 지금 시장(주문 1118-1239 · 한국 시각 10 · 14 · 18시에 받은 지수 · 사고판 돈 · 장중 값) · 2등 · 3등(주문 1422 · 지난 판 다시 세기는 빼고)
    // 뒷걸음 막기 — 이번 묶음 자료(mkt 날짜)가 저장된 판보다 옛것이면(종가를 못 받아 굴리지 못한 날) 저장된 판을 그대로 둠
    //   su21-strict.json = 엄격 셈 자세히(주문 0854) — 저장된 판에 없으면 건너뜀
    const day = f => JSON.parse(fsSync.readFileSync(f, 'utf8')).asOf?.mkt ?? '';
    const was = path.join(root, 'site/su/data/su21.json'), now = path.join(dist, 'su/data/su21.json');
    if (day(now) < day(was)) { for (const f of ['su21.json', 'su21-map.json', 'su21-next.json', 'su21-strict.json', 'su21-cu.json']) await fs.copyFile(path.join(root, 'site/su/data', f), path.join(dist, 'su/data', f)).catch(() => null); console.warn(`수르 21곳 — 이번 자료(${day(now)})가 저장된 판(${day(was)})보다 옛것이라 저장된 판을 그대로 씀`); }
    else console.log('수르 21곳 다시 셈 — ' + String(stdout).trim().slice(0, 300));
  }
  catch (e) { console.warn('수르 21곳 다시 세기 못 함 — 저장된 판 그대로: ' + String(e.stderr || e.message).slice(0, 300)); }
  // 내리는 시장 오름 날수(주문 1124-0354 · 1124-0432 「장부 옆」) — 굴린 dist 자료로 다시 셈(1분 남짓) · 멈추면 저장된 판(site/su/data/su21-fall.json)이 그대로 실림 — 올리기는 멈추지 않음
  try { const {stdout} = await run('python3', [path.join(root, 'scripts/atlas11/next/su21_fall.py'), '--live', dist, '--repo', root, '--out', path.join(dist, 'su/data/su21-fall.json'), '--board', suBoard, ...(volLong ? ['--vol', volLong] : [])], {maxBuffer: 1e7, timeout: 300000}); console.log('오름 날수 — ' + String(stdout).trim().slice(0, 300)); }
  catch (e) { await fs.copyFile(path.join(root, 'site/su/data/su21-fall.json'), path.join(dist, 'su/data/su21-fall.json')).catch(() => null); console.warn('오름 날수 다시 세기 못 함 — 저장된 판 그대로: ' + String(e.stderr || e.message).slice(0, 300)); }
  // 수르 42칸 며칠째 · 첫 발견 · 포모지수(주문 0123 · 사장님 2026-11-09 01:44 「몇일째 그 항목에 있는지 … 첫 발견」 · 02:01 「포모지수값을 첫페이지 42곳에 모두」 · 02:02 「몬트리올(몬테카를로) 방식 … 소거법 … 이유 7가지」)
  //   ① 지난 판 기록(reports/atlas11/su21/days.json)에 비어 있는 날이 있으면 같은 규칙으로 다시 셈(su21_replay · 맞댐 둘이 맞을 때만 씀)
  //   ② 그날 여섯 목록을 기록에 적음(올리기 작업 — site · daily · evening 만 · 그 작업이 reports/ 를 저장소에 넣음) · 칸마다 며칠째 · 첫 발견(su21_days)
  //   ③ 몬테카를로 → 소거 기준 일곱 → 포모지수(su21_fomo · 자세한 값은 su/data/su21-why.json) — 하나가 멈춰도 올리기는 그대로(그 칸만 빈 값)
  {
    const suData = path.join(dist, 'su/data'), daysFile = path.join(root, 'reports/atlas11/su21/days.json'), dd = path.join(dist, 'atlas/data');
    const keepJob = /\/atlas11-(site|daily|evening)\.yml@/.test(process.env.GITHUB_WORKFLOW_REF ?? '');
    for (const [name, args] of [
      ['지난 판 다시 세기', ['scripts/atlas11/next/su21_replay.mjs', '--live', dist, '--su', suData, '--days', daysFile, '--board', suBoard, '--if-needed']],
      ['며칠째 · 첫 발견', ['scripts/atlas11/next/su21_days.mjs', '--su', suData, '--cal', path.join(dd, 'days.json'), '--days', daysFile, ...(keepJob ? ['--keep'] : [])]],
      ['포모지수', ['scripts/atlas11/next/su21_fomo.mjs', '--su', suData, '--data', dd]]]) {
      try { const {stdout} = await run('node', [path.join(root, args[0]), ...args.slice(1)], {maxBuffer: 1e7}); console.log('수르 42칸 ' + name + ' — ' + String(stdout).trim().split('\n').slice(-2).join(' · ').slice(0, 300)); }
      catch (e) { console.warn('수르 42칸 ' + name + ' 못 함 — 그 칸만 빈 값: ' + String(e.stderr || e.stdout || e.message).trim().slice(-300)); }
    }
    // 1 · 2 · 3등 장부(주문 0938 · 사장님 2026-11-10 09:38 「1.2.3달력 … 찾아낸 그날부터 … 추적해 그리고 10주씩 무조건 매수해 그리고 나서 수익율률을 추적」)
    //   판마다 1등 · 2등 · 3등을 그 판 날 마지막 값으로 10주씩 산 셈(가짜 돈) · 판 날마다 값 — reports/atlas11/su21/book.json(올리기 작업만 씀) · su/data/su21-book.json(화면 — 사장님 휴대폰에서만)
    try { const {stdout} = await run('node', [path.join(root, 'scripts/atlas11/next/su21_book.mjs'), '--su', suData, '--board', suBoard, '--book', path.join(root, 'reports/atlas11/su21/book.json'), ...(keepJob ? ['--keep'] : [])], {maxBuffer: 1e7}); console.log('수르 ' + String(stdout).trim().slice(0, 300)); }
    catch (e) { console.warn('1 · 2 · 3등 장부 못 함 — 화면은 저장된 자료 그대로: ' + String(e.stderr || e.stdout || e.message).trim().slice(-300)); }
    // 조용한 힘 1 · 2 · 3등 장부(주문 1111-1334 · 사장님 2026-11-11 13:34 「… 이것을 ㅊ 적하는 별도에 달력을 만들어라」) — 넷째 창 차례 첫 셋 · 따로 된 장부 reports/atlas11/su21/qbook.json · 화면 su/data/su21-qbook.json
    try { const {stdout} = await run('node', [path.join(root, 'scripts/atlas11/next/su21_book.mjs'), '--rank', 'quiet', '--su', suData, '--board', suBoard, '--book', path.join(root, 'reports/atlas11/su21/qbook.json'), ...(keepJob ? ['--keep'] : [])], {maxBuffer: 1e7}); console.log('수르 ' + String(stdout).trim().slice(0, 300)); }
    catch (e) { console.warn('조용한 힘 장부 못 함 — 화면은 저장된 자료 그대로: ' + String(e.stderr || e.stdout || e.message).trim().slice(-300)); }
    // 정산 장부(주문 1112-1728 · 사장님 2026-11-12 17:28 「정산 페이지를 하나 만들어 … 일 이 삼 등 매일 사 그담에 불 장인 것도 사고 모든 여덟 개를 종류별로 업종별로 다 사는거별로 분류 별별로」)
    //   여덟 묶음(1 · 2 · 3등 · 지금 넷 · 될 듯 셋)을 고른 날 마지막 값으로 10주씩 산 셈(가짜 돈) — 목록 days.json · 달력 장부 · 조용한 힘 일곱(이 장부) · 값 = 달력 장부 · 저장된 판 · 오늘 판
    //   장부 reports/atlas11/su21/settle.json(올리기 작업만 씀) · 화면 su/data/su21-settle.json — 1 · 2 · 3등 장부 뒤(달력과 같은 값을 씀)
    //   --now = 한 시간마다 지금 값(주문 1202-1033 · 사장님 2026-12-02 10:33 「… 정산을 6시에만 한ㄴ데 매시간 하는걸로변경해」 — 장날 9:01 ~ 16:01 매시 지금 시장 값으로 화면 「지금」만 · 장부 · 사고팔기는 종가 그대로)
    // 오후 단추 셋(주문 1205-2005 · 사장님 2026-12-05(서울) 20:05 「내가 오후 3시에 매수 버튼을 클릭하개 만들어 …」) — 사장님이 누른 것을 사이트 /api/su-view(읽기만)에서 받아
    //   reports/atlas11/su21/view.json 에 더함(올리기 작업만 · 이 작업이 reports/ 를 저장소에 넣음) · 못 받으면 적어 둔 것 그대로 · 정산은 --view 로 읽음
    const viewF = path.join(root, 'reports/atlas11/su21/view.json');
    if (keepJob) { try { const {stdout} = await run('node', [path.join(root, 'scripts/atlas11/next/su_view_pull.mjs'), '--out', viewF], {maxBuffer: 1e6, timeout: 30000}); console.log('수르 ' + String(stdout).trim().slice(0, 200)); } catch (e) { console.warn('오후 단추 받기 못 함 — 적어 둔 것 그대로: ' + String(e.stderr || e.stdout || e.message).trim().slice(-200)); } }
    try { const {stdout} = await run('node', [path.join(root, 'scripts/atlas11/next/su21_settle.mjs'), '--su', suData, '--board', suBoard, '--days', daysFile, '--book', path.join(root, 'reports/atlas11/su21/settle.json'), '--boards', path.join(root, 'reports/atlas11/su21/boards'), '--cal', path.join(dd, 'days.json'), '--view', viewF, ...(fsSync.existsSync(nowF) ? ['--now', nowF] : []), ...(keepJob ? ['--keep'] : [])], {maxBuffer: 1e7}); console.log('수르 ' + String(stdout).trim().slice(0, 300) + ' … ' + String(stdout).trim().slice(-40)); } // --cal = 며칠째(주문 1114-0151)
    catch (e) { console.warn('정산 장부 못 함 — 정산 쪽은 「받지 못했어요」: ' + String(e.stderr || e.stdout || e.message).trim().slice(-300)); }
  }
  // 미국 판(2026-10-05 18:02 사장님 「이제는 미국 주식도 같은 개념으로 365개를 만들어라」) — 판 묶음이 있으면 같은 화면 코드를 /us/ 에
  //   한국 매일·저녁 실행도 이 함수로 싸서 올리므로(사이트 전체를 바꿈) 미국 판을 여기서 함께 싸야 지워지지 않는다
  //   places.json = 위 막대 「한국 · 미국 · 중국 · 일본 · 베트남」 단추가 읽는 판 목록(바깥 판이 없으면 한국 하나 → 단추 없음) — 늘 써서 화면이 없는 파일을 부르지 않게
  //   중국 · 일본 · 베트남(2026-10-07 05:25)도 미국과 같은 길: 판 묶음이 있으면 /cn/ · /jp/ · /vn/
  const places = [{id: 'kr', label: '한국', href: '/'}];
  for (const [id, label] of ABROAD) {
    const dir = path.join(root, `public/data/atlas11/${id}/view`);
    const ok = await fs.readFile(path.join(dir, 'manifest.json'), 'utf8').then(t => { const m = JSON.parse(t); return m.prediction === 'off' && !!m.boardId && m.place?.id === id; }).catch(() => false);
    if (!ok) continue;
    await copyDir(path.join(root, 'site'), path.join(dist, id)); await copyDir(dir, path.join(dist, `${id}/data/atlas11/view`));
    places.push({id, label, href: `/${id}/`});
  }
  // 판 읽기(lens.json · 「ATLAS 개편 실행 지시서」) — 판마다 저장소 자료로 다시 셈(lib/atlas11/lens.mjs) · 셈이 멈추면 「계산 못 함」 파일(판 이름은 그 판 그대로 — 화면이 판과 맞댐) · 올리기는 멈추지 않음
  for (const p of places) {
    const vdir = path.join(dist, p.href.replace(/^\//, ''), 'data/atlas11/view');
    let text; try { const l = await lensFrom(root, p.id); if (l.problems?.length) console.warn(`lens ${p.id} problems: ` + JSON.stringify(l.problems.slice(0, 5))); text = lensJson(siteLens(l)); }
    catch (e) { const m = JSON.parse(await fs.readFile(path.join(vdir, 'manifest.json'), 'utf8')); text = JSON.stringify({schema: 'atlas11-lens-1', none: true, boardId: m.boardId, place: p.id, problems: ['셈 멈춤: ' + e.message]}); console.warn(`lens ${p.id}: ` + e.message); }
    await fs.writeFile(path.join(vdir, 'lens.json'), text + '\n');
  }
  const usOk = places.some(p => p.id === 'us'), abroad = places.slice(1).map(p => p.id);
  await fs.writeFile(path.join(dist, 'places.json'), JSON.stringify({schema: 'atlas11-places-1', places}) + '\n');
  // 화면 말(영어 · 중국어 간체 — 2026-10-06 20:33 「친구가 중국 그리고 미국인이야 언어팩을 만들어 줘야해」 · 22:00 「한도메인에서 탭을 누르면」) — 화면 코드 · 자료 · 들어오는 쪽은 한 벌
  //   글자는 app/i18n.js 가 사전(app/i18n/<말>.json)으로 바꿈 · 한국 회사 영어 이름(public/data/atlas11/names-kr.json · 「한국 회사 영어 이름 받기」 작업)이 있으면 함께 싣는다
  try { await fs.copyFile(path.join(root, 'public/data/atlas11/names-kr.json'), path.join(dist, 'data/atlas11/names-kr.json')); } catch (e) { if (e.code !== 'ENOENT') throw e; }
  // 아래 탭 「기록」(2026-10-06 16:10 사장님 「업데이트한 날짜랑 자료 변경한 날짜를 … 별도의 탭에 … 기록 하는 탭」) — /changelog.json 한 파일(한국 · 미국 판이 함께 읽음)
  //   업데이트 · 자료 변경 기록(reports/atlas11/changelog · reports/atlas11/us/changelog)을 모음 · 올라간 때 = 올리기 기록에서 만든 때 뒤 첫 올림 · 아직이면 이 묶음을 만든 때
  //   검사에 걸린 줄은 빼고 알림만 — 기록 때문에 올리기가 멈추지 않게(빠진 줄은 problems 에 남아 화면 검사가 0 인지 본다)
  let log; try { log = await readSiteLog(root, {now: new Date().toISOString()}); } catch (e) { log = {schema: 'atlas11-changelog-1', generatedAt: new Date().toISOString(), from: null, count: {all: 0, update: 0, data: 0}, entries: [], problems: [{id: null, bad: ['읽지 못함: ' + e.message]}]}; }
  if (log.problems.length) console.warn('changelog problems (left out): ' + JSON.stringify(log.problems.slice(0, 5)));
  await fs.writeFile(path.join(dist, 'changelog.json'), JSON.stringify(log) + '\n');
  // 오늘의 돈 이야기(2026-10-07 16:34 「한국·미국·일본·중국·베트남을 자동 분석해 가장 근거가 뚜렷한 돈 이야기 하나를 골라라」) — /story.json 한 파일(다섯 판이 함께 읽음)
  //   쌀 때마다 저장소의 판 · 모은 기사로 다시 셈(lib/atlas11/story.mjs) · 셈이 멈추면 「없는 날」 파일 — 화면은 옛 표지로(올리기는 멈추지 않음)
  let story; try { story = await storyFrom(root); } catch (e) { story = {schema: 'atlas11-story-1', made: new Date().toISOString(), none: true, stockOnly: [], others: [], problems: ['셈 멈춤: ' + e.message]}; }
  if (story.problems?.length) console.warn('story problems: ' + JSON.stringify(story.problems));
  await fs.writeFile(path.join(dist, 'story.json'), JSON.stringify(story) + '\n');
  // 새 ATLAS 가 첫 화면(2026-10-11 07:43 사장님 「aaa7377.com 에 올려」 · 규칙 54) — aaa7377.com/ 은 새 ATLAS(/atlas/ · 아래 _redirects 200!) ·
  //   옛 한국 판은 /old/ 에 그대로(같은 화면 코드 · 같은 판 자료 · 위 lens.json 까지) — 영상 · 새 판 · 새 ATLAS 폴더는 맨 위 것을 씀(절대 주소)
  //   2026-10-15(싱가포르) 23:35 사장님 「예 알틀란스는 영구 삭제한다」 — 옛 한국 판(/old/)을 싣지 않음 · 옛 주소 /old/ 는 첫 화면으로(아래 _redirects) · 미국 판(/us/)도 2026-11-05 03:55(+03) 사장님 「응」으로 내림(lib/atlas11/places.mjs RETIRED — 옛 주소는 첫 화면으로)
  await fs.writeFile(path.join(dist, '_headers'), HEADER_TOP + "/index.html\n  Cache-Control: no-cache\n/data/*\n  Cache-Control: no-cache\n/app/*\n  Cache-Control: no-cache\n/places.json\n  Cache-Control: no-cache\n/story.json\n  Cache-Control: no-cache\n" + abroad.map(id => `/${id}/index.html\n  Cache-Control: no-cache\n/${id}/data/*\n  Cache-Control: no-cache\n/${id}/app/*\n  Cache-Control: no-cache\n`).join('') + "/data/atlas11/names-kr.json\n  Cache-Control: no-cache\n/atlas/*\n  Cache-Control: no-cache\n");
  // 지운 화면(게임 · 옛 자료 파일 주소)은 처음 화면으로 — 옛 즐겨찾기가 빈 쪽에 닿지 않게
  // 2026-10-17 04:04(싱가포르) 사장님 「첫화면 부터 마지막 페이지 까지 모두 바꿔」(규칙 74) — 첫 화면(/) = 새 아틀란스(/next/) · 지금 아틀란스는 /atlas/ 그대로(아직 옮기지 않은 쪽)
  await fs.writeFile(path.join(dist, '_redirects'), '/  /su/index.html  200!\n/index.html  /su/index.html  200!\n/old/*  /  302\n/old  /  302\n' /* 첫 화면 = 수르 두 길(사장님 2026-11-03 18:33(+04) 「응」 — 물음 「이 새 수르를 첫 화면으로 바꿀까요?」 · 주문 2049 · 지금 수르는 /next/ 그대로 · 옛 #/ 고리 · ?lang= 은 su-data.js forwardTo 가 /next/ 로 이어 줌) */ /* 첫 화면 = 새 ATLAS(규칙 54) · 옛 한국 판(/old/)은 2026-10-15 23:35 영구 삭제 — 옛 주소는 첫 화면으로 */ + '/game/*  /  302\n/game  /  302\n/downloads/*  /  302\n/docs/*  /  302\n' + '/new/*  /su/  302\n/new  /su/  302\n' /* 옛 시안 쪽 /new/(「ATLAS · 새 판」 · site/new 지움)의 옛 주소는 큐피트로(주문 1114-1306 ② · 점검 DISCARD 18 · FIX N3) */ + Object.keys(RETIRED).map(id => `/${id}/*  /  302\n/${id}  /  302\n`).join('') /* 내린 판(중국 · 일본 · 베트남 — 2026-10-08 18:33)의 옛 주소는 한국 판 첫 화면으로 */ + abroad.map(id => `/${id}  /${id}/  301\n`).join('') + LANGS.map(lg => (usOk ? `/${lg}/us/*  /us/?lang=${lg}  301\n/${lg}/us  /us/?lang=${lg}  301\n` : '') + `/${lg}/*  /?lang=${lg}  301\n/${lg}  /?lang=${lg}  301\n`).join('')) // 옛 따로 주소(/en · /zh · /en/us …) → 한 주소 그 말로(넓은 것은 뒤 — 앞 줄이 먼저 맞음); // /us(끝 빗금 없음)는 한국 자료를 읽게 되므로 /us/ 로
  await fs.writeFile(path.join(dist, 'netlify.toml'), '[build]\n  publish = "."\n');
  await addInvite(dist, root); // 선물형 초대장 — /i/<번호> 길 · 검색 제외 · 카카오 공유 설정(아래 addInvite)
  await fs.writeFile(path.join(dist, 'README.txt'), `ATLAS 11 정적 배포 묶음 · ${manifest.universeSet?.label ?? manifest.companies + '곳'} 판\n판 ${manifest.boardId} · 종가 기준일 ${manifest.asOf} · 만든 시각 ${manifest.generatedAt}\n\n이 폴더(index.html 이 맨 위)를 그대로 Netlify Drop 에 올리면 화면이 열립니다.\n매일 수집·예약 실행은 포함되지 않습니다.\n`);
  // 비밀키 검사
  const secretPattern = /(FRED_API_KEY|NAVER_CLIENT_SECRET|KRX_API_KEY|NETLIFY_AUTH_TOKEN|AKIA[0-9A-Z]{16}|sk-[A-Za-z0-9]{20,}|-----BEGIN (RSA |EC )?PRIVATE KEY-----)\s*[:=]\s*['"]?[A-Za-z0-9_\-]{8,}/;
  const files = []; const walk = async d => { for (const e of await fs.readdir(d, {withFileTypes: true})) { const f = path.join(d, e.name); if (e.isDirectory()) await walk(f); else files.push(f); } }; await walk(dist);
  let bytes = 0; const hashes = {};
  for (const f of files) { const st = await fs.stat(f); bytes += st.size; if (/\.(html|js|css|json|md|txt|toml|csv)$/.test(f) && st.size < 20e6) { const t = await fs.readFile(f, 'utf8'); if (secretPattern.test(t)) throw Error('SECRET_IN_DIST ' + f); } hashes[path.relative(dist, f)] = await sha(f); }
  await fs.writeFile(path.join(dist, 'dist-manifest.json'), JSON.stringify({schema: 'atlas11-dist-manifest-2', boardId: manifest.boardId, asOf: manifest.asOf, prediction: 'off', builtAt: new Date().toISOString(), files: files.length, bytes, hashes}, null, 1));
  return {dist, files: files.length + 1, bytes, boardId: manifest.boardId};
}

/** 선물형 초대장(사장님 2026-10-09 16:12 마카오 시각 첨부 「카카오톡으로 보내는 선물형 초대장」) — dist 에 세 가지를 더한다
 *   ① _redirects 맨 앞 「/i/*  /invite.html  200」(주소는 그대로 · 번호만 들어감) ② _headers 에 초대장 쪽 검색 제외 · 주소 안 넘김 · 새로 받기
 *   ③ /invite-config.json — config/atlas11/invite.json 의 카카오 열쇠 · SDK 판 · 무결성 값이 셋 다 있을 때만 싣고, 그때만 보안 규칙(script-src)에 카카오 SDK 주소 하나를 더함 */
export async function addInvite(dist, rootDir = root) {
  let cfg = null; try { cfg = JSON.parse(await fs.readFile(path.join(rootDir, 'config/atlas11/invite.json'), 'utf8')); } catch (e) { if (e.code !== 'ENOENT') throw e; }
  const k = cfg?.kakao, kakao = k?.key && k?.version && k?.integrity ? {key: String(k.key), version: String(k.version), integrity: String(k.integrity)} : null;
  await fs.writeFile(path.join(dist, 'invite-config.json'), JSON.stringify({schema: 'atlas11-invite-config-1', kakao}) + '\n');
  const rp = path.join(dist, '_redirects'); await fs.writeFile(rp, '/i/*  /invite.html  200\n' + await fs.readFile(rp, 'utf8'));
  const hp = path.join(dist, '_headers'); let head = await fs.readFile(hp, 'utf8');
  if (kakao) head = head.replace("script-src 'self';", "script-src 'self' https://t1.kakaocdn.net;");
  const quiet = '  X-Robots-Tag: noindex, nofollow, noarchive\n  Referrer-Policy: no-referrer\n  Cache-Control: no-cache\n';
  // 편지 여는 밤(2026-10-17 「그래 이제 만들어봐」) — 초대받은 분만 쓰는 시험판이라 초대장 쪽과 같이 검색 제외 · 주소 안 넘김 · 새로 받기
  // 새 아틀란스 시험판(2026-10-17 02:38 「정교하게 만들어라」 · 규칙 74) — 사장님이 보신 뒤 첫 화면을 바꿀 때까지 검색 제외 · 새로 받기
  await fs.writeFile(hp, head + '/i/*\n' + quiet + '/invite.html\n' + quiet + '/next/*\n' + quiet + '/letter.html\n' + quiet + '/letter.js\n  Cache-Control: no-cache\n/letter.css\n  Cache-Control: no-cache\n/invite-config.json\n  Cache-Control: no-cache\n');
  return {kakao: !!kakao};
}

export async function zipAll({full = true} = {}) {
  const d = await buildDist();
  await fs.mkdir(out, {recursive: true});
  const dropZip = path.join(out, `ATLAS11_Drop_${d.boardId}.zip`);
  await fs.rm(dropZip, {force: true});
  await run('zip', ['-q', '-r', '-X', dropZip, '.'], {cwd: d.dist, maxBuffer: 1e8});
  const result = {drop: {file: dropZip, bytes: (await fs.stat(dropZip)).size, sha256: await sha(dropZip), files: d.files}};
  if (full) {
    const fullZip = path.join(out, `ATLAS11_Full_${d.boardId}.zip`);
    await fs.rm(fullZip, {force: true});
    await run('zip', ['-q', '-r', '-X', fullZip, '.', '-x', 'node_modules/*', 'dist/*', 'out/*', '*.tmp', 'reports/atlas11/publish.lock', 'reports/atlas11/operations/run.lock'], {cwd: root, maxBuffer: 1e8});
    result.full = {file: fullZip, bytes: (await fs.stat(fullZip)).size, sha256: await sha(fullZip)};
  }
  // CRC 검사 (unzip -t)
  for (const z of [result.drop.file, result.full?.file].filter(Boolean)) { const {stdout} = await run('unzip', ['-tq', z], {maxBuffer: 1e8}); if (!/No errors detected/.test(stdout)) throw Error('ZIP_CRC ' + z); }
  return result;
}

if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) {
  console.log(JSON.stringify(await zipAll({full: !process.argv.includes('--no-full')})));
}
