/* 회사 쪽 값과 실적 · 더 알아보기(주문 1120-1447 · 사장님 2026-11-20(마카오) 14:47 「검색한 기업의 상세 정보를 한눈에 … 연간 수익률 및 기간별 주가 변동률 현재 주가와 과거 주가 흐름 …
   기업의 매출, 영업이익 등 주요 재무지표 … 예전에 있던 회사 7단 분석과 그리고 뉴스 그리고 공시가 있어야 한다 … 머스크라면 … 단순하고 본질 중심 … 간편하게」 · 15:27 「모든 작업을 5시까지 …」)
   여섯 칸 판(주문 1130-1243 · 사장님 2026-11-30(서울) 12:43 「… 이제안대로 만들어야 하는데 정말 초 전문가 답게」 · 13:23 「어 맞아」 · 14:07 이어서 — 박승혁 님 「회사」 메뉴 · 설계 docs/design/su-face-2026-11-30/prep36/C05.md)
   위에서 아래: 찾기(su-find.js) → ① 한눈에 → ② 하는 일 → ③ 번 돈 세 해 → ④ 조심할 것 셋(손실 먼저 · 옛 「위험」 자리) → ⑤ 지나온 길과 요즘 소식(옛 「미래 전망」 자리 · 앞날은 적지 않음) → ⑥ 이 회사를 고른 꾀 · 사기 전에 멈춰요 · 더 알아보기(su-sonja-kkoe.js)
   셈과 화면 글은 모두 su-coval-core.js(시험 tests/atlas11/su-coval-six.test.mjs · 검사 check_su.mjs 55) · 여기는 그리기만 · 글은 HTML 글(그림 속 글 0) · 빨강은 오른 값 숫자에만 · 내린 값은 파랑 · 「%」 0(「100원이 ○원」)
   자료 = /atlas/data/co/<번호>.json(올리기 작업이 날마다 만듦 · 고치지 않음 — close · fin · products · per · pbr) + /data/atlas11/view/stocks/<번호>.json(365곳 · 새 판 60날 값 · 뉴스 · 회사 알림 수)
   본질(docs/손자병법_본질.md) — 손실 먼저 · 「%」 대신 「100원이 ○원」 · 앞날을 맞히지 않음(증권사 앞날 값 · 사고팔기 의견 · 남이 쓴 뉴스 제목은 화면에 적지 않고 바깥 고리만) */
import {h, s} from '/su/su-fig.js';
import {head, endSeal, chev} from '/su/su-sonja.js';
import {stepTag} from '/su/su-sonja-top.js';
import {COSIX_RULE, glanceOf, moveSay, dropOf, dropSay, spansOf, finRows, FIN_K, finVal, shrinkOf, shrinkSay, opSays, debtOf, debtSay, newsOf, newsRow, warnSays,
  doSay, doNote, dayText, wonText, yearName, YEAR_N, sectorText, stillOf, stillSay, STILL_HEAD, STILL_DO, STILL_DROP, STILL_SPAN, refillSay} from '/su/su-coval-core.js';
const NF = new Intl.NumberFormat('ko-KR');
const ok = v => typeof v === 'number' && Number.isFinite(v);

/** 1년 꺾은선 — 가는 먹선 · 1년 전 값 점선 · 가장 높던 곳 빈 점 · 바닥 남빛 점 · 끝 점(주문 1120-1447 「과거 주가 흐름」 그대로) · pk · lo = 줄 안 자리(없으면 점 0) */
function yearPic(y, pk = null, lo = null) {
  const W = 320, H = 132, P = 10, hi = Math.max(...y), mn = Math.min(...y), f = v => Math.round(v * 10) / 10, n = y.length;
  const x = i => P + (W - 2 * P) * i / (n - 1), yy = v => P + (H - 2 * P) * (hi === mn ? 0.5 : 1 - (v - mn) / (hi - mn));
  const g = s('svg', {class: 'sj-cypic', viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true', focusable: 'false', preserveAspectRatio: 'none'});
  g.append(s('path', {class: 'sj-cybase', d: `M${P} ${f(yy(y[0]))}H${W - P}`}));
  g.append(s('polyline', {class: 'sj-cyline', points: y.map((v, i) => f(x(i)) + ',' + f(yy(v))).join(' ')}));
  if (pk != null && lo != null) g.append(s('circle', {class: 'sj-cypk', cx: f(x(pk)), cy: f(yy(y[pk])), r: 4.5}), s('circle', {class: 'sj-cylo', cx: f(x(lo)), cy: f(yy(y[lo])), r: 5.5}));
  g.append(s('circle', {class: 'sj-cyend', cx: f(x(n - 1)), cy: f(yy(y[n - 1])), r: 4.5}));
  return g;
}
/** 1년 막대 — 왼쪽 끝 = 가장 낮을 때 · 오른쪽 끝 = 가장 높을 때 · 점 = 지금(모양은 SVG 속성 · 글은 막대 밖 HTML) */
function yearBar(pos) {
  const W = 320, H = 36, P = 12, x = Math.round((P + (W - 2 * P) * Math.min(1, Math.max(0, pos))) * 10) / 10;
  return s('svg', {class: 'sj-cgbar', viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true', focusable: 'false'},
    s('rect', {class: 'sj-cgtr', x: P, y: 13, width: W - 2 * P, height: 10, rx: 5}),
    s('rect', {class: 'sj-cgfill', x: P, y: 13, width: Math.max(0, Math.round((x - P) * 10) / 10), height: 10, rx: 5}),
    s('circle', {class: 'sj-cgdot', cx: x, cy: 18, r: 11}));
}
/** 칸 머리(새 여섯 칸 — 22 굵게 · 붓 글씨 장 머리는 ⑥ 옛 칸에만) */
const cxHead = (t, sub = null) => h('div', {class: 'sj-cxhd'}, h('h2', {class: 'sj-cxh', text: t}), sub ? h('p', {class: 'sj-cxs', text: sub}) : null);

/** 자료 묶음 → 여섯 칸이 쓰는 셈 한 벌(그리기 전에 한 번 · 검사 55 · 시험과 같은 셈) */
export function coSix(co, view, S, board = null, sec = null) { // board = 바탕 날(값이 멈춘 회사의 「값을 받지 못한 날」 셈 · 주문 1201-2119) · sec = 시장 목록 분야(365곳 밖 · 회사 자료가 빈 회사 · 주문 1212-1409)
  const c = co?.c ?? {}, F = finRows(co?.fin), G = glanceOf(S, view);
  const sector = sectorText(typeof c.i === 'string' && c.i ? c.i : typeof view?.group?.label === 'string' && view.group.label ? view.group.label : typeof sec === 'string' && sec ? sec : null); // 하는 일이 빈 회사는 쉬운 분야 이름(D04 ⑤) · 「IT」 → 「정보 기술」
  return {G, D: dropOf(S), SP: spansOf(S), F, SH: shrinkOf(F), DB: debtOf(F), NW: newsOf(view), DO: doSay(c.products, sector), products: c.products, sector, src: S.src, ref: G?.day ?? null, ST: stillOf(S, view, board)};
}

/** ① 한눈에 — 이름 · 시장 · 분야 → 지금 값 → 어제보다 → 1년 가장 낮을 때와 높을 때 막대 위 지금 점(C05 ①) */
export function coGlance({name, kick, X6}) {
  const G = X6.G, today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10), M = moveSay(G, today), td = G?.day === today; // 주문 1130-1450 — 값이 오늘 것일 때만 「지금 값」(장중에는 앞 장날 마지막 값이라 「값」)
  const ST = X6.ST ?? null, SS = stillSay(ST, G?.day); // 값이 멈춘 회사(주문 1201-2119) — 「마지막 값」 날 · 「어제와 같아요」 · 1년 막대 대신 멈춘 날 · 값을 못 받은 날 · 멈춤 칸
  return h('section', {class: 'sj-sec sj-ph sj-cog', 'aria-label': name, 'data-rule': COSIX_RULE, 'data-src': X6.src},
    stepTag(3), // 걸음(날짜는 값 아래 한 번만 — C05 ⑥ 「날짜는 하나로」)
    h('p', {class: 'sj-k', text: kick}),
    h('div', {class: 'sj-today'}, h('h1', {class: 'sj-h1', 'data-proper': ''}, h('b', {class: 'sj-land', text: name}))),
    G ? h('div', {class: 'sj-cgv'},
      h('p', {class: 'sj-cgnow', 'data-say': ''}, h('span', {class: 'sj-cgk', text: td && !ST ? '지금 값' : '값'}), ' ', h('b', {class: 'sj-cgp', text: wonText(G.now)})),
      ST ? (SS.since ? h('p', {class: 'sj-cgd', 'data-still': 'since', text: SS.since}) : null) : G.day ? h('p', {class: 'sj-cgd', text: dayText(G.day) + ' 마지막 값이에요.'}) : null,
      ST ? (SS.got ? h('p', {class: 'sj-cgd', 'data-still': 'got', text: SS.got}) : null) : h('p', {class: 'sj-cgm', 'data-m': M.m}, h('span', {class: 'sj-cgsh', 'aria-hidden': 'true', text: M.m === 'up' ? '▲' : M.m === 'dn' ? '▼' : '―'}), h('span', {class: 'sj-cgmt', 'data-say': '', text: M.t})))
      : h('p', {class: 'sj-cgnone', text: '값 자료가 없어요. 억지로 채우지 않았어요.'}),
    ST ? h('div', {class: 'sj-cgst', role: 'note', 'data-since': ST.since ?? '', 'data-n': String(ST.n)}, h('b', {class: 'sj-cgstk', text: STILL_HEAD}), h('p', {class: 'sj-cgstt', text: STILL_DO}))
    : G ? h('div', {class: 'sj-cgy', role: 'img', 'aria-label': yearName(G.days) + ' 동안 가장 낮을 때 ' + wonText(G.lo) + ' · 가장 높을 때 ' + wonText(G.hi) + ' · ' + (td ? '지금 ' : '그날 ') + wonText(G.now)},
      h('p', {class: 'sj-cgyk', 'aria-hidden': 'true', text: yearName(G.days) + ' 동안'}),
      yearBar(G.pos),
      h('div', {class: 'sj-cgends', 'aria-hidden': 'true'},
        h('p', {class: 'sj-cglo'}, h('span', {text: '가장 낮을 때'}), h('b', {text: wonText(G.lo)})),
        h('p', {class: 'sj-cghi'}, h('span', {text: '가장 높을 때'}), h('b', {text: wonText(G.hi)}))),
      h('p', {class: 'sj-cgcap', 'aria-hidden': 'true', text: td ? '막대 위 점이 지금 값이에요.' : '막대 위 점이 그날 값이에요.'})) : null,
    refillNote(X6.RF, G?.day ?? null));
}
/** 365곳 빈자리 칸(주문 1202-0214) — 뺀 회사 · 들어온 회사 쪽 한눈에 맨 아래 · 파랑 왼쪽 줄(멈춤 칸과 같은 틀) · 고르기를 권하는 말 없음 */
function refillNote(RF, ref = null) {
  const R = refillSay(RF, ref);
  return R ? h('div', {class: 'sj-cgrf', role: 'note', 'data-refill': RF.side, 'data-when': RF.when}, h('b', {class: 'sj-cgrfk', text: R.head}), ...R.lines.map(t => h('p', {class: 'sj-cgrft', text: t})),
    R.pair ? h('p', {class: 'sj-cgrft sj-cgrfp'}, h('span', {class: 'sj-cgrfpk', text: R.pair.k}), ' ', h('b', {'data-proper': '', text: R.pair.name})) : null, ...R.tail.map(t => h('p', {class: 'sj-cgrft', text: t}))) : null;
}

/** ② 하는 일 — 회사가 쓴 말을 쉬운 말로(표에 없는 말이 남으면 분야 이름 · 지어내지 않음 · C05 ②) */
export function coWork(X6) {
  const D = X6.DO;
  return h('section', {class: 'sj-sec sj-cowk', 'aria-label': '하는 일', 'data-from': D?.from ?? 'none'},
    cxHead('하는 일'),
    ...(D ? D.says.map((t, i) => h('p', {class: 'sj-cwk', ...(i ? {} : {'data-say': ''}), text: t})) : [h('p', {class: 'sj-cwk', text: '하는 일 자료가 없어요.'})]),
    D?.from === 'sector' ? h('p', {class: 'sj-cxs', text: doNote(X6.products)}) : null);
}

/** ③ 번 돈 세 해 — 판 돈 · 장사로 번 돈 · 남은 돈을 해마다 막대로(갈래마다 가장 큰 해 = 꽉 찬 막대 · 줄어든 해 · 잃은 해는 파랑) · 「줄어든 해」 한 줄 · 회사 값 견주기는 접힌 칸(C05 ③) */
export function coMoney(X6, co) {
  const F = X6.F, SH = X6.SH;
  const grp = ([k, name]) => { const rows = F.filter(r => r[k] != null); if (!rows.length) return null; const mx = Math.max(...rows.map(r => Math.abs(r[k]))) || 1;
    return h('div', {class: 'sj-cfg', 'data-k': k},
      h('h3', {class: 'sj-cfgk', text: name}),
      h('ol', {class: 'sj-cfb'}, ...rows.map(r => { const dn = r[k] < 0 || SH[k].includes(r.t), wv = Math.round(1000 * Math.abs(r[k]) / mx) / 10;
        return h('li', {class: 'sj-cfr', 'data-year': r.t, 'data-m': dn ? 'dn' : 'eq', 'data-v': String(r[k])},
          h('span', {class: 'sj-cfyr', text: r.t + '년'}),
          s('svg', {class: 'sj-cfbar', viewBox: '0 0 100 12', preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false'}, s('rect', {class: 'sj-cfbr', x: 0, y: 0, width: Math.max(1.5, wv), height: 12, rx: 2})),
          h('b', {class: 'sj-cfv', text: finVal(r[k])})); }))); };
  const per = ok(co?.per) && co.per > 0 ? co.per : null, pbr = ok(co?.pbr) && co.pbr > 0 ? co.pbr : null, pd = dayText(co?.c?.priceDate), x1 = v => v.toFixed(1).replace(/\.0$/, '');
  const sh = shrinkSay(SH, F), nDn = ['rev', 'op', 'net'].reduce((a, k) => a + SH[k].length, 0), anyDn = F.some(r => FIN_K.some(([k]) => (r[k] != null && r[k] < 0) || SH[k].includes(r.t)));
  return h('section', {class: 'sj-sec sj-cofn', 'aria-label': '번 돈 세 해', 'data-years': F.map(r => r.t).join(',')},
    cxHead('번 돈 세 해', F.length ? '한 해 셈이 끝난 것만 적었어요.' : null),
    ...(F.length ? FIN_K.map(grp) : [h('p', {class: 'sj-cwk', text: '번 돈 자료가 없어요.'})]),
    sh ? h('p', {class: 'sj-cfs', 'data-n': String(nDn)}, h('b', {text: sh})) : null,
    anyDn ? h('p', {class: 'sj-cxs', text: '파란 막대는 줄어든 해나 잃은 해예요.'}) : null,
    per || pbr ? h('details', {class: 'sj-drawer sj-cfxd'}, h('summary', {}, h('span', {class: 'sj-s1', text: '회사 값과 견주기'}), chev()),
      h('p', {class: 'sj-cxs', text: pd ? '네이버 증권이 ' + pd + ' 값으로 센 수예요.' : '네이버 증권이 센 수예요.'}),
      per ? h('p', {class: 'sj-cfxl', text: '회사 값은 한 해 남은 돈의 ' + x1(per) + '배였어요.'}) : null,
      pbr ? h('p', {class: 'sj-cfxl', text: '회사 값은 자기 돈의 ' + x1(pbr) + '배였어요.'}) : null) : null,
    F.length ? h('p', {class: 'sj-cxs', text: '숫자는 네이버 증권에서 가져왔어요.'}) : null);
}

/** ④ 조심할 것 셋(손실 먼저 · 옛 「위험」 자리 · C05 ④) — 하나 1년 가장 크게 떨어진 때 · 둘 자기 돈 100원마다 빚(세 해) · 셋 번 돈이 줄어든 해 · 덧붙임 시장 조심 알림(자료에 있을 때만) · 신호등 · 점수 · 등급 0 */
export function coWatch(X6) {
  const D = X6.D, DB = X6.DB, ref = X6.ref, DS = dropSay(D, ref), dbs = debtSay(DB), wn = warnSays(X6.NW?.warn ?? null, ref);
  const item = (k, n, t, ...kids) => h('li', {class: 'sj-cw', 'data-w': k}, h('p', {class: 'sj-cwk'}, h('span', {class: 'sj-cwn', text: n}), h('b', {text: t})), ...kids);
  const one = item('drop', '하나', (D ? yearName(D.days) : '1년') + ' 동안 가장 많이 떨어진 때',
    ...(!DS ? [h('p', {class: 'sj-cwd', text: '값 자료가 없어요.'})] : DS.none ? [h('p', {class: 'sj-cwd', ...(X6.ST ? {'data-still': ''} : {}), text: X6.ST ? STILL_DROP : '떨어진 날이 없었어요.'})]
      : [h('p', {class: 'sj-cwv', 'data-m': 'dn'}, '100원이 ', h('b', {text: DS.v}), '이 됐어요.'), h('p', {class: 'sj-cwd', text: DS.from}), h('p', {class: 'sj-cwd', text: DS.to})]));
  const two = item('debt', '둘', '자기 돈 100원마다 빚',
    ...(DB.length ? [h('ul', {class: 'sj-cwdb'}, ...DB.map(r => h('li', {'data-year': r.t, 'data-v': String(r.v)}, h('span', {text: r.t + '년'}), h('b', {text: NF.format(r.v) + '원'})))),
      dbs ? h('p', {class: 'sj-cwd', text: dbs}) : null] : [h('p', {class: 'sj-cwd', text: '빚 자료가 없어요.'})]));
  const three = item('shrink', '셋', '번 돈이 줄어든 해', ...opSays(X6.SH, X6.F).map(x => h('p', {class: 'sj-cwd', ...(x.dn ? {'data-m': 'dn'} : {}), text: x.t})));
  return h('section', {class: 'sj-sec sj-cowr', 'aria-label': '조심할 것 셋'},
    cxHead('조심할 것 셋', '잃을 수 있는 것부터 적었어요.'),
    h('ol', {class: 'sj-cwl'}, one, two, three),
    wn.length ? h('p', {class: 'sj-cwx', 'data-day': X6.NW.warn}, h('b', {text: '덧붙임'}), ...wn.map(t => h('span', {text: t}))) : null);
}

/** ⑤ 지나온 길과 요즘 소식(옛 「미래 전망」 자리 · 「전망」 글자 0 · C05 ⑤) — 1년 꺾은선 · 1주 · 1달 · 1년 100원이 → 뉴스 · 회사 알림은 수와 날만(제목 0 · D04 ②) + 바깥 고리 → 「앞으로는 아무도 몰라요」 */
export function coPast(X6, S, code) {
  const NW = X6.NW, n = S.c.length, D = X6.D, ref = X6.ref, ST = X6.ST ?? null;
  const SP = ST?.since ? X6.SP.filter(x => !(x.from && x.from >= ST.since)) : X6.SP, cut = X6.SP.length - SP.length; // 값이 멈춘 뒤 날과 견준 줄(「100원이 100원」)은 뺌(주문 1201-2119)
  const y = n >= 2 ? S.c.slice(-Math.min(n, YEAR_N)) : null, k0 = n - (y?.length ?? 0), dd = !!y && !!D && D.r < 0; // 꺾은선 = 조심할 것 하나 · 1년 동안 100원이와 같은 한 해(같은 줄 · 같은 자리)
  const fig = y ? h('figure', {class: 'sj-cyfig', 'aria-label': yearName(y.length - 1) + ' 값 꺾은선 · 처음 ' + wonText(y[0]) + ' · 지금 ' + wonText(y.at(-1)) + (dd ? ' · 가장 크게 떨어진 바닥 ' + wonText(D.lo) : '')},
    yearPic(y, dd ? D.pkI - k0 : null, dd ? D.loI - k0 : null),
    h('figcaption', {}, h('span', {text: '점선 = ' + (y.length - 1 >= 250 ? '1년' : (y.length - 1) + '번 장날') + ' 전 값'}), dd ? h('span', {text: '큰 점 = 가장 많이 떨어진 곳'}) : null)) : null;
  const nwRow = (k, t, x) => { const R = newsRow(x, ref); return h('li', {'data-k': k, 'data-n': String(x.n), 'data-last': x.last ?? ''}, h('span', {class: 'sj-cnwk', text: t}), h('b', {class: 'sj-cnwn', text: R.n}), h('span', {class: 'sj-cnwd', text: R.d})); };
  return h('section', {class: 'sj-sec sj-copa', 'aria-label': '지나온 길과 요즘 소식'},
    cxHead('지나온 길과 요즘 소식'),
    fig,
    SP.length ? h('ul', {class: 'sj-cpsp'}, ...SP.map(x => h('li', {'data-span': x.k, 'data-m': x.m}, h('span', {text: x.k + ' 동안'}), h('b', {text: x.v})))) : null,
    cut ? h('p', {class: 'sj-cxs', 'data-still': 'span', text: STILL_SPAN}) : null,
    h('h3', {class: 'sj-cxh3', text: '요즘 소식'}),
    NW ? h('ul', {class: 'sj-cpnw'}, nwRow('news', '뉴스', NW.news), nwRow('notes', '회사 알림', NW.notes)) : null,
    h('p', {class: 'sj-cxs', text: NW ? '모은 수와 날짜만 적었어요. 제목은 바깥 쪽에서 보세요.' : '뉴스와 회사 알림은 바깥 쪽에서 보세요.'}),
    h('a', {class: 'sj-colk sj-colout', href: 'https://finance.naver.com/item/news.naver?code=' + code, target: '_blank', rel: 'noopener noreferrer'}, h('b', {text: '뉴스 · 회사 알림 보기'}), h('span', {text: '네이버 증권 · 바깥 쪽이 열려요'}), h('i', {'aria-hidden': 'true', text: '↗'})),
    h('p', {class: 'sj-cpend'}, h('b', {text: '앞으로 어떻게 될지는 아무도 몰라요.'}), h('span', {text: '그래서 지난 기록만 적었어요.'})));
}

/** 더 알아보기 칸 — 옛 단계 따져 보기(이 사이트 안 옛 쪽 · 6 「앞으로 클까?」 · 7 「범위」는 남의 짐작 · 「열 번 중 아홉 번」이라 지움 — 주문 1130-1243 · A04 ②) · 증권사 글(바깥 네이버 증권 · 우리 화면에는 적지 않음)
 *  뉴스 · 회사 알림 고리는 ⑤ 지나온 길과 요즘 소식으로 옮김(같은 고리는 한 번만) */
export function coLinkSec(code, c) {
  if (!/^[0-9A-Z]{6}$/.test(String(code ?? ''))) return null;
  const nx = p => '/next/?su=back#/' + p, enc = encodeURIComponent, g = typeof c?.g === 'string' && /^[\w-]+$/.test(c.g) ? c.g : null, ind = typeof c?.i === 'string' && c.i ? c.i : null;
  const seven = [g ? ['1', '갈래', nx('ch/g/' + enc(g))] : null, ind ? ['2', '분야', nx('ch/i/' + enc(ind))] : null, ['3', '회사', nx('w/' + code)], ['4', '지나온 길', nx('w/' + code + '/past')],
    ['5', '누구와 다투나', nx('w/' + code + '/rivals')]].filter(Boolean);
  const out = (href, b, sp) => h('a', {class: 'sj-colk sj-colout', href, target: '_blank', rel: 'noopener noreferrer'}, h('b', {text: b}), h('span', {text: sp}), h('i', {'aria-hidden': 'true', text: '↗'}));
  return h('section', {class: 'sj-sec sj-colink', 'aria-label': '더 알아보기'},
    head('길', '한 걸음 더', h('h2', {class: 'sj-h2'}, h('span', {class: 'sj-brush', text: '더 알아보기'}))),
    h('h3', {class: 'sj-cfh', text: '옛 단계로 따져 본 글'}), // 「더 알아보기」+「회사」가 붙어 읽히면 「기회」가 됨 — 낱말 거르기(그래서 「…보기」로 끝내지 않음) · 쉬운 말(주문 1129-1340 — 분석 → 따져 보기 · 공시 → 회사 알림 · 증권사 → 증권 회사)
    h('ol', {class: 'sj-co7'}, ...seven.map(([k, t, href]) => h('li', {'data-step': k}, h('a', {class: 'sj-colk', href}, h('span', {class: 'sj-co7n', 'aria-hidden': 'true', text: k}), h('b', {text: t}), h('i', {'aria-hidden': 'true', text: '›'}))))),
    h('h3', {class: 'sj-cfh', text: '증권 회사 글'}),
    h('p', {class: 'sj-rule', text: '증권 회사가 쓴 앞날 값은 여기에 적지 않아요. 앞날을 맞히는 글이라서 그래요.'}),
    out('https://finance.naver.com/item/coinfo.naver?code=' + code, '증권 회사 글 보기', '네이버 증권 · 바깥 쪽이 열려요'),
    endSeal('길'));
}
