// 파는 법 서른여섯 한 장(HTML) 만들기 — node gen.mjs > page.html · 자료 = sell36.json(collect.mjs) · rules/*.mjs · results/*.md · 숫자는 모두 자료에서
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
import {plainLaw} from './lastlaw.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), R = JSON.parse(fs.readFileSync(path.join(HERE, 'sell36.json'), 'utf8'));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const w = r => (100 * (1 + r)).toFixed(1).replace(/\.0$/, '');                      // 100원이 얼마
const st = r => (r > 0.0005 ? 'up' : r < -0.0005 ? 'dn' : 'eq');
const tenOf = x => Math.round(x * 10);                                                 // 열 번에 몇 번
const eyo = s => { const t = String(s).replace(/[」』"')\s]+$/, ''), c = t.charCodeAt(t.length - 1); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 === 0 ? '예요' : '이에요'; };
const ORD = ['첫째', '둘째', '셋째', '넷째', '다섯째'];
const warn = m => process.stderr.write('살펴볼 것: ' + m + '\n');
const S = R.stages.length, rows = R.rows, pass = rows.filter(r => r.stage === S + 1);
const B = R.base, B2 = R.base2 ?? {};
const gate = k => rows.filter(r => r.stage > k).length;                                // k 번째 문까지 지난 수
// 문 이름 · 뜻(쉬운 말) — collect.mjs 의 stages 차례와 같아야 함(앞머리로 맞대 봄)
const GT = [['잣대', '잣대', '앞 때에 백 번 중 가장 나쁜 다섯 번이 고르게 89.5원 아래로 가지 않게'], ['test 손실', '나중 때 덜 잃기', '나중 때에 가장 나쁜 다섯 번이 지금 법보다 1원 넘게 나쁘지 않게'],
  ['test 벌이', '나중 때 더 벌기', '나중 때에 지금 법보다 더 벌게'], ['두 때 모두 벌기', '두 때 모두 벌기', '앞 때와 나중 때 모두 100원보다 늘게'], ['다른 회사 묶음', '넓은 묶음 2,557곳', '회사 2,557곳에서 지금 법보다 더 벌고, 가장 나쁜 다섯 번이 1원 넘게 나쁘지 않게']];
if (R.stages.length !== GT.length || R.stages.some((t, i) => !t.startsWith(GT[i][0]))) throw new Error('문 이름이 collect.mjs 와 다름');
const gates = R.stages.map((t, i) => ({n: gate(i + 1), t: GT[i][1], d: GT[i][2]}));
const top = pass[0] ?? rows[0];
const src = id => { try { return fs.readFileSync(path.join(HERE, 'rules', id + '.mjs'), 'utf8').replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, ''); } catch { return ''; } };
const law = id => { try { return plainLaw(fs.readFileSync(path.join(HERE, 'results', id + '.md'), 'utf8')); } catch { return []; } };
// 앞 열(다섯 문 모두 지난 것 가운데 앞 열) — 닮은 점은 모두 셈으로
const t10 = pass.slice(0, 10), d10 = t10.map(r => r.test.days), dMin = Math.floor(Math.min(...d10)), dMax = Math.ceil(Math.max(...d10));
const nPart = t10.filter(r => /frac\s*:/.test(src(r.id))).length, nDate = rows.filter(r => r.ok && /\bc\.n\b/.test(src(r.id))).length, nOk = rows.filter(r => r.ok).length;
const liveDays = Math.round(B['b2-live'].test.days);
if (t10.length < 10) warn('다섯 문을 지난 법이 열 개보다 적음 ' + t10.length);
if (dMin < 10) warn('앞 열 가운데 들고 있는 날이 10날보다 짧은 법이 있음 ' + dMin);
// 넓게 세면(같은 「모든 때」끼리)
const cmp = [['1등 법', top.all?.mean, top.d2?.mean, top.meta?.name ?? top.id], ['지금 법', B['b2-live'].all.mean, B2['b2-live']?.mean], ['40장날 들고 있기', B['b3-hold'].all.mean, B2['b3-hold']?.mean]];
if (!(top.d2 && B2['b2-live'] && top.d2.mean > B2['b2-live'].mean)) warn('1등 법이 넓은 묶음에서 지금 법보다 낫지 않음 — 글을 고칠 것');
const best2 = pass.filter(r => r.d2).sort((a, b) => b.d2.mean - a.d2.mean)[0];
// 흔들림 폭(ci.mjs — 같은 길 짝 차이 · 산 달 덩이 2,000번 다시 뽑기) — 1등이 ci 기준이어야 씀
const CI = Object.fromEntries(['data', 'data2'].map(k => { try { return [k, JSON.parse(fs.readFileSync(path.join(HERE, 'ci', k + '.json'), 'utf8'))]; } catch { return [k, null]; } }));
const ciOk = CI.data?.ref === top.id && CI.data2?.ref === top.id;
if (!ciOk) warn('흔들림 폭 기준(' + (CI.data?.ref ?? '없음') + ')이 1등(' + top.id + ')과 다름 — ci.mjs 다시');
const ciLive = k => { const r = CI[k]?.rows.find(x => x.id === 'b2-live'); return r?.vsRef ? {d: -r.vsRef.all.d, lo: -r.vsRef.all.hi, hi: -r.vsRef.all.lo} : null; };   // 1등 − 지금 법(모든 때)
const c1 = ciOk ? ciLive('data') : null, c2 = ciOk ? ciLive('data2') : null;
const won = (x => (x * 100).toFixed(1).replace(/^-/, '−') + '원');
const tops = ciOk ? CI.data.rows.filter(x => x.vsRef && pass.slice(0, 10).some(p => p.id === x.id)) : [], same10 = tops.filter(x => x.vsRef.test.lo <= 0 && x.vsRef.test.hi >= 0).length;
// 두 차례: k1 = 정한 차례(문 → 나중 때) · k2 = 다른 회사 묶음 차례
const byD2 = [...rows].sort((a, b) => (b.d2 ? b.d2.mean : -9) - (a.d2 ? a.d2.mean : -9) || a.rank - b.rank), k2 = new Map(byD2.map((r, i) => [r.id, i]));
const stopAt = r => (r.stage === S + 1 ? '다섯 문 모두 지남' : r.stage === 0 ? '셈이 아직 없거나 맞지 않아 뺌' : `${ORD[r.stage - 1]} 문에서 멈춤`);
const num = (k, v, cls) => `<p><span>${k}</span><b class="${cls}">${v}</b></p>`;
const card = (r, ref = false) => {
  const t = r.test, a = r.all, d2 = r.d2, L = ref ? [] : law(r.id), i2 = k2.get(r.id) ?? 0;
  const nums = t ? [num('나중 때 100원이', w(t.mean) + '원', st(t.mean)), num('모든 때 100원이', w(a.mean) + '원', st(a.mean)), num('다른 회사 묶음 100원이', d2 ? w(d2.mean) + '원' : '없음', d2 ? st(d2.mean) : 'eq'),
    num('백 번 중 가장 나쁜 다섯 번', w(t.cvar5) + '원', 'dn'), num('열 번에 버는 번', tenOf(t.win) + '번', ''), num('고르게 들고 있는 날', Math.round(t.days) + '날', '')].join('') : '';
  return `<li class="row${r.stage === S + 1 ? ' won' : ''}${ref ? ' ref' : ''}"${ref ? '' : ` data-k1="${r.rank - 1}" data-k2="${i2}" data-r1="${r.rank}" data-r2="${i2 + 1}"`}>
  <div class="rk">${ref ? '견줌' : r.rank}</div>
  <div class="bd">
    <p class="nm">${esc(r.meta?.name ?? r.id)}</p>
    ${r.meta?.idea ? `<p class="idea">${esc(r.meta.idea)}</p>` : ''}
    ${L.length ? `<details class="lawd"${r.rank <= 10 ? ' open' : ''}><summary class="lawh">이렇게 팔아요</summary><ul class="law">${L.map(l => `<li>${esc(l)}</li>`).join('')}</ul></details>` : ''}
    ${nums ? `<div class="nums">${nums}</div>` : ''}
    ${ref ? '' : `<p class="tag">${stopAt(r)}</p>`}
  </div></li>`;
};
const refs = [['b2-live', '지금 법 — 12프로 손절, 오른 뒤 5프로, 정한 날'], ['b0-date', '정한 날에만 팔기'], ['b1-old', '옛 법 — 장 끝 12프로, 정한 날'], ['b3-hold', '40장날 들고 있기']]
  .map(([k, nm]) => ({id: k, meta: {name: nm, idea: B[k].meta?.idea ?? ''}, test: B[k].test, all: B[k].all, d2: B2[k] ?? null, stage: 0}));
const finding = pass.length ? `다섯 문을 모두 지난 법은 ${pass.length}가지예요. 가장 앞은 「${esc(top.meta?.name)}」${eyo(top.meta?.name ?? '')}.` : `다섯 문을 모두 지난 법은 없어요. 가장 멀리 간 것은 「${esc(top.meta?.name)}」${eyo(top.meta?.name ?? '')}.`;
const html = `<title>파는 법 서른여섯</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;600;700&display=swap">
<style>
/* VOICE work — 신문 그래픽 데스크처럼 차분하게 · 사장님 눈에 크게
   IDEA 달리기 서른여섯 명이 문 다섯을 지나는 경주(소거법)
   PICTURE 문 다섯을 지날수록 줄어드는 수 띠 + 차례대로 선 서른여섯 줄
   COLOUR 흰 바탕 · 먹색 글 · 빨강 = 늘어남 · 파랑 = 줄어듦 · 지난 문은 짙은 초록 하나 · 조심 칸은 옅은 호박색
   TYPE IBM Plex Sans KR 700 + 400 */
:root{--bg:#ffffff;--ink:#16130f;--sub:#3d3a35;--line:#dedad2;--up:#c62828;--dn:#1557b0;--ok:#1b6b3a;--chip:#f2efe8;--warn:#fff7e3;--warnline:#c9962a}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){--bg:#111312;--ink:#f1efea;--sub:#c9c5bd;--line:#34322e;--up:#ff7a70;--dn:#7fb2ff;--ok:#6fd39a;--chip:#1d1f1d;--warn:#262013;--warnline:#a07a22;color-scheme:dark}}
:root[data-theme="dark"]{--bg:#111312;--ink:#f1efea;--sub:#c9c5bd;--line:#34322e;--up:#ff7a70;--dn:#7fb2ff;--ok:#6fd39a;--chip:#1d1f1d;--warn:#262013;--warnline:#a07a22;color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);word-break:keep-all;overflow-wrap:anywhere;font:400 20px/1.6 'IBM Plex Sans KR',system-ui,-apple-system,'Apple SD Gothic Neo','Malgun Gothic',sans-serif;overflow-x:clip}
body.big{font-size:24px}
main{padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}
.band{padding-block:clamp(24px,4vw,56px);padding-inline:clamp(0px,3vw,32px);max-width:1240px;margin:0 auto}
.band+.band{border-top:1px solid var(--line)}
h1{font-size:clamp(34px,6vw,52px);line-height:1.08;letter-spacing:-.02em;margin:0 0 14px;font-weight:700;text-wrap:balance}
.find{font-size:clamp(24px,3.4vw,32px);line-height:1.35;font-weight:700;margin:0 0 8px;text-wrap:balance}
.find2{font-size:clamp(20px,2.4vw,24px);line-height:1.45;font-weight:600;margin:0 0 12px}
.lead{color:var(--sub);margin:0 0 16px;max-width:46em}
.btns{display:flex;flex-wrap:wrap;gap:10px;margin:4px 0 8px}
.btns button{font:inherit;font-size:19px;min-height:52px;padding:0 20px;border-radius:12px;border:2px solid var(--ink);background:var(--bg);color:var(--ink);cursor:pointer}
.btns button[aria-pressed="true"]{background:var(--ink);color:var(--bg)}
.gates{display:grid;grid-template-columns:repeat(${S + 1},minmax(0,1fr));gap:8px;margin:18px 0 6px}
.g{border-top:6px solid var(--ok);padding-top:8px}
.g b{display:block;font-size:clamp(30px,4.6vw,46px);line-height:1.05;font-weight:700}
.g span{display:block;font-size:17px;color:var(--sub);line-height:1.35}
.g.start{border-top-color:var(--ink)}
h2{font-size:clamp(26px,3.4vw,34px);line-height:1.2;margin:0 0 8px;font-weight:700;text-wrap:balance}
h2.gap{margin-top:32px}
ol.same{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))}
ol.same li{border-top:6px solid var(--ink);padding-top:10px}
ol.same b{display:block;font-size:clamp(22px,2.6vw,26px);line-height:1.3;margin-bottom:4px}
ol.same p{margin:0;color:var(--sub)}
.warnbox{background:var(--warn);border-left:8px solid var(--warnline);border-radius:12px;padding:16px 18px;margin-top:22px}
.warnbox h3{margin:0 0 6px;font-size:clamp(22px,2.6vw,26px);line-height:1.3}
.warnbox p{margin:0 0 10px}
.tw{overflow-x:auto}
table.cmp{border-collapse:collapse;width:100%;max-width:760px;font-size:.95em}
table.cmp caption{text-align:left;font-size:17px;color:var(--sub);padding:0 0 4px}
table.cmp small{display:block;font-size:17px;color:var(--sub);font-weight:400}
table.cmp td:not(:first-child),table.cmp th:not(:first-child){width:1%}
table.cmp th,table.cmp td{padding:8px 10px;border-bottom:1px solid var(--line);text-align:right;white-space:nowrap}
table.cmp th:first-child,table.cmp td:first-child{text-align:left;white-space:normal}
table.cmp thead th{font-size:17px;color:var(--sub);font-weight:600}
table.cmp td b{font-weight:700}
ol.list{list-style:none;margin:14px 0 0;padding:0;display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(min(100%,540px),1fr))}
.row{display:grid;grid-template-columns:auto minmax(0,1fr);gap:14px;border:1px solid var(--line);border-radius:14px;padding:14px 16px;align-content:start}
.row.won{border:3px solid var(--ok)}
.row.ref{background:var(--chip)}
.rk{font-size:30px;font-weight:700;line-height:1.1;min-width:1.6em;text-align:center}
.ref .rk{font-size:18px;padding-top:6px}
.nm{font-size:1.15em;font-weight:700;margin:0;line-height:1.3}
.idea{margin:2px 0 6px;color:var(--sub);font-size:.95em}
.lawd{margin:6px 0 8px}
.lawh{font-size:17px;font-weight:700;color:var(--ok);min-height:48px;display:flex;align-items:center;cursor:pointer;list-style-position:inside}
.lawd:not([open]) .lawh::after{content:'— 눌러서 보기';margin-left:.4em;font-weight:400;color:var(--sub)}
ul.law{margin:0 0 10px;padding-left:1.1em;font-size:.92em}
ul.law li{margin:3px 0}
.nums{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,13em),1fr));gap:2px 18px}
.nums p{display:flex;justify-content:space-between;gap:10px;margin:0;padding:5px 0;border-top:1px solid var(--line);font-size:.92em}
.nums b{white-space:nowrap;font-weight:700}
b.up{color:var(--up)}b.dn{color:var(--dn)}
.tag{display:inline-block;margin:10px 0 0;padding:4px 12px;border-radius:999px;background:var(--chip);font-size:17px;font-weight:600}
.won .tag{background:var(--ok);color:var(--bg)}
ul.how{margin:10px 0 0;padding-left:1.1em;max-width:46em}
ul.how li{margin:6px 0}
.safe{color:var(--sub);font-size:18px;margin-top:22px}
@media(max-width:600px){body{font-size:19px}.gates{grid-template-columns:repeat(3,minmax(0,1fr))}.row{padding:12px}.rk{font-size:24px}}
</style>
<main>
<section class="band">
  <h1>파는 법 서른여섯</h1>
  <p class="find" id="find">앞선 법들은 내리면 자르고, 오르면 오래 들고 갔어요.</p>
  <p class="find2" id="find2">${finding}</p>
  <p class="lead">일꾼 36명이 파는 법을 하나씩 맡아 36단계까지 파고들었어요. 법마다 지난 값으로 100만 번씩 굴려 보고, 나쁜 것부터 문 다섯으로 지웠어요.</p>
  <div class="btns"><button type="button" id="big" aria-pressed="false">글씨 크게</button><button type="button" id="say">읽어 주기</button></div>
  <div class="gates" aria-label="문 다섯">
    <div class="g start"><b>36</b><span>처음 법</span></div>
    ${gates.map((g, i) => `<div class="g"><b>${g.n}</b><span>${ORD[i]} 문 · ${esc(g.t)}</span></div>`).join('')}
  </div>
  <p class="lead">앞 때는 2025년 7월 앞에 산 날, 나중 때는 그 뒤예요. ${gates.map((g, i) => `${ORD[i]} 문은 ${esc(g.d)}.`).join(' ')}</p>
</section>
<section class="band">
  <h2>앞자리 법이 닮은 점</h2>
  <p class="lead">다섯 문을 모두 지난 법 가운데 앞 열 가지를 봤어요.</p>
  <ol class="same">
    <li><b>내리면 잘라요</b><p>열 가지 모두 내릴 때 파는 줄이 있어요. ${nPart}가지는 한 번에 다 팔지 않고, 내릴수록 조금씩 나눠 팔아요.</p></li>
    <li><b>오르면 오래 들고 가요</b><p>오를 때는 대개 정한 날에도 팔지 않아요. 고르게 ${dMin}날에서 ${dMax}날을 들고 있었어요. 지금 법은 ${liveDays}날이에요.</p></li>
    <li><b>많이 출렁이는 회사는 일찍 팔아요</b><p>평소 출렁임이 큰 회사는 파는 줄을 산 값 가까이 두거나, 산 다음 날 아침에 팔아요.</p></li>
  </ol>
  <p class="lead">${nOk}가지 가운데 꾀가 정한 날을 들여다보는 법은 ${nDate}가지뿐이에요. 다만 이 셈에서 정한 날은 아무렇게나 뽑혀서, 그 까닭일 수 있어요.</p>
  <div class="warnbox">
    <h3>넓게 세면 차이가 작아요</h3>
    <p>판에 있는 회사 365곳은 그냥 들고만 있어도 100원이 ${w(B['b3-hold'].all.mean)}원이 돼요. 더 넓은 회사 2,557곳에서는 ${w(B2['b3-hold']?.mean ?? 0)}원이에요. 365곳이 그만큼 좋게 나오는 묶음이에요.</p>
    <div class="tw"><table class="cmp">
      <caption>모든 때를 셌을 때 100원이 얼마가 됐나</caption>
      <thead><tr><th>법</th><th>365곳</th><th>2,557곳</th></tr></thead>
      <tbody>${cmp.map(([nm, a, b, sub]) => `<tr><td>${esc(nm)}${sub ? `<small>${esc(sub)}</small>` : ''}</td><td><b class="${st(a)}">${w(a)}원</b></td><td><b class="${b == null ? 'eq' : st(b)}">${b == null ? '없음' : w(b) + '원'}</b></td></tr>`).join('')}</tbody>
    </table></div>
    ${c1 && c2 ? `<p>같은 길끼리 짝지어 견주고, 산 달 묶음으로 2,000번 다시 뽑아 흔들림 폭을 쟀어요.</p>
    <p>365곳에서는 1등 법이 지금 법보다 100원에 ${won(c1.d)} 더 벌었어요. 낮게 잡아도 ${won(c1.lo)}${c1.lo > 0 ? '이라 우연으로 보기 어려워요' : '이라 우연일 수도 있어요'}.</p>
    <p>2,557곳에서는 ${won(c2.d)} 더 벌었지만, 흔들림 폭이 ${won(c2.lo)}에서 ${won(c2.hi)}까지예요. ${c2.lo > 0 ? '그래도 우연으로 보기 어려워요.' : '우연일 수도 있어서, 넓게 세면 낫다고 말할 수 없어요.'}</p>` : `<p>넓게 세면 1등 법과 지금 법의 차이는 100원에 ${(Math.abs((top.d2?.mean ?? 0) - (B2['b2-live']?.mean ?? 0)) * 100).toFixed(1)}원쯤이에요.</p>`}
    ${best2 && best2.id !== top.id ? `<p>넓게 세면 가장 앞은 「${esc(best2.meta?.name)}」${eyo(best2.meta?.name ?? '')}.</p>` : ''}
  </div>
</section>
<section class="band">
  <h2>서른여섯 가지, 좋은 차례</h2>
  <p class="lead">나중 때는 2025년 7월 뒤에 산 날이에요. 일꾼은 그 앞 날로만 법을 골랐어요. 다른 회사 묶음은 회사 2,557곳으로 다시 굴린 셈이에요.${tops.length ? ` 앞 열 가운데 ${tops.length}가지를 1등과 짝지어 보니 ${same10}가지는 차이가 우연일 수 있을 만큼 작았어요. 그래서 앞자리 차례는 바뀔 수 있어요.` : ''}</p>
  <div class="btns" role="group" aria-label="차례 고르기"><button type="button" id="o1" aria-pressed="true">정한 차례</button><button type="button" id="o2" aria-pressed="false">다른 회사 묶음 차례</button></div>
  <ol class="list" id="list">${rows.map(r => card(r)).join('')}</ol>
</section>
<section class="band">
  <h2>견줄 것 넷</h2>
  <p class="lead">지금 쓰는 법과 옛 법을 같은 엔진, 같은 길로 굴렸어요.</p>
  <ol class="list">${refs.map(r => card(r, true)).join('')}</ol>
</section>
<section class="band">
  <h2>어떻게 셌나요</h2>
  <ul class="how">
    <li>판에 있는 회사 365곳의 2023년 4월부터 2026년 12월 7일까지 장 끝 값을 썼어요.</li>
    <li>그날까지 20일 동안 많이 오른 회사를 산 날만 골랐어요. 꾀가 고르는 회사를 닮게 한 거예요.</li>
    <li>산 날 8만 4천 번을 100만 번 굴렸어요. 장 중 값과 꾀가 정한 날은 매번 다르게 지었어요.</li>
    <li>장 중 값은 받아 둔 9시 값과 한 시간 값 1만 7천여 개로 꼴을 맞췄어요.</li>
    <li>사고파는 값 0.25프로를 뺐어요. 40장날까지 안 팔면 그날 장 끝에 팔았어요.</li>
    <li>모든 법이 같은 길을 봤어요. 그래서 법끼리 바로 견줄 수 있어요.</li>
    <li>일꾼이 낸 100만 번을 따로 다시 굴려 숫자가 모두 같은지 맞댔어요.</li>
    <li>정한 차례는 셈을 보기 전에 정했어요. 문을 많이 지난 차례, 같으면 나중 때 100원이 큰 차례예요.</li>
    <li>다섯째 문은 일하는 중간에 더했어요. 365곳 셈이 너무 좋게 나와서, 넓은 묶음으로 한 번 더 걸렀어요.</li>
  </ul>
  <h2 class="gap">조심할 것</h2>
  <ul class="how">
    <li>회사 365곳은 지금 판에 있는 회사예요. 지금 남은 회사만 세면 지난날 셈이 좋게 나올 수 있어요.</li>
    <li>2025년 뒤는 오르는 장이 길었어요. 오래 들고 있는 법이 그 덕을 봤을 수 있어요.</li>
    <li>이 셈에서 꾀가 정한 날은 회사 길과 상관없이 뽑혀요. 그래서 정한 날이 진짜로 쓸모 있는지는 여기서 잴 수 없어요.</li>
    <li>장 중 값은 지은 값이라 실제 한 시간마다 값과 다를 수 있어요.</li>
  </ul>
  <p class="safe">지난 값으로 굴려 본 셈이에요. 앞날을 맞히지 않고, 사고팔기를 권하지 않아요.</p>
</section>
</main>
<script>{
  const $ = id => document.getElementById(id), big = $('big'), say = $('say'), list = $('list'), o1 = $('o1'), o2 = $('o2');
  big.addEventListener('click', () => { const on = document.body.classList.toggle('big'); big.textContent = on ? '글씨 보통' : '글씨 크게'; big.setAttribute('aria-pressed', String(on)); });
  const order = k => { const items = [...list.children]; items.sort((a, b) => Number(a.dataset['k' + k]) - Number(b.dataset['k' + k])); for (const li of items) { list.appendChild(li); li.querySelector('.rk').textContent = li.dataset['r' + k]; } o1.setAttribute('aria-pressed', String(k === 1)); o2.setAttribute('aria-pressed', String(k === 2)); };
  o1.addEventListener('click', () => order(1)); o2.addEventListener('click', () => order(2));
  say.addEventListener('click', () => { try { const s = window.speechSynthesis; if (!s) return; s.cancel(); const t = [document.querySelector('h1').textContent, $('find').textContent, $('find2').textContent, ...[...list.querySelectorAll('.row .nm')].slice(0, 3).map((e, i) => (i + 1) + '번째, ' + e.textContent)].join('. '); const u = new SpeechSynthesisUtterance(t); u.lang = 'ko-KR'; u.rate = 0.9; s.speak(u); } catch (e) {} });
}</script>
`;
process.stdout.write(html);
