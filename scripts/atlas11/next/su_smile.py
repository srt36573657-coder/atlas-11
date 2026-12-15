"""웃음 탭 — 웃음 속 칼 장부 고르기(주문 1216-0036 · 사장님 2026-12-16(서울) 00:36 「탭을 한나더 만들어 웃음 이라고 그래서 매일 그 웃음꾀 에서 3개졸목 찾아서
  매일 1억 2펀씩 매수해 5일동안」 — 앞 주문 1215-1135(오를 때도 내릴 때도 번 꾀 = 웃음 속 칼) · docs/design/smile-2026-12-16/order-0036.txt)

  장날 D(12월 16 · 17 · 18 · 21 · 22일 — 닷새) 하루 한 번(오후 2시 값이 모인 뒤 첫 올리기 · 꾀 일곱 새 장부와 같은 때 · 같은 바탕 · 한 번 적으면 고치지 않음)
    바탕 = su_pick7.load_base(모든 회사의 D 앞 장날까지 종가 + D 오후 2시 바로 전 값 — 네이버 분봉 13:59 봉까지 · reports/atlas11/su-now/bars/D.json 의 w)
      — D 장 끝 값 · D 오후 2시 뒤 값은 쓰지 않음(나중에 다시 세도 같은 바탕)
    ① 오후 2시 값이 없거나 1만 원 이하인 곳 · 기록이 1년(260 장날)이 안 되는 곳을 뺌(꾀 일곱 새 장부와 같은 거름)
    ② 사이트 꾀 셈 그대로(su21_s36.lists36 — 오후 2시 값을 오늘 칸으로 · 거래량 없이 · 낮 꾀와 같음) → 웃음 속 칼(g10 · 한 달 동안 오르다가 지난 닷새 동안 내린 곳)이 고른 곳
       (소거 열 가지 · 꾀 뜻 · 흉내 내 보기를 지난 곳 · 꾀 점수 큰 차례 · 일곱까지)
    ③ 앞 3곳(꾀 점수가 큰 차례) — 모자라면 모자란 대로(채우지 않음)
  올리기 작업만 --keep 으로 장부 reports/atlas11/su21/smile.json 에 적음 · 산 셈은 su_smile.mjs(오후 3시 바로 전 값 · 하루 1억 2천만 원을 산 곳마다 같은 돈)
  앞날을 맞히지 않음 · 사고팔기를 권하지 않음 · 진짜 돈이 오가지 않음(가짜 돈 장부)
  쓰는 법: python3 scripts/atlas11/next/su_smile.py --live <dist> --repo <저장소> [--day YYYY-MM-DD] [--keep] [--now ISO]
           python3 scripts/atlas11/next/su_smile.py --selftest
"""
import argparse, datetime, json, os, sys, time
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import su21_s36 as S36
import su_pick7 as P7

RULE = 'smile-v1'
SCHEMA = 'su-smile-book-1'
KIND = 'g10'            # 웃음 속 칼
THREE = 3
DAYS = ('2026-12-16', '2026-12-17', '2026-12-18', '2026-12-21', '2026-12-22')   # 장날 닷새(평일 · 쉬는 날 없음)
PER_DAY = 120_000_000   # 하루 1억 2천만 원(가짜 돈)


def pick_day(base, day, dates):
    """한 날 고르기 — base = su_pick7.load_base(…) · dates = D 앞 장날들 + [D] → 적을 기록(dict)"""
    codes, P, ind, cap, px2, t = base['codes'], base['P'], base['ind'], base['cap'], base['px2'], base['T']
    assert len(dates) == t + 1 and dates[t] == day, '날 차례'
    hist = np.isfinite(P[:, :t]).sum(axis=1)
    priced = np.isfinite(px2)
    over = priced & (px2 > P7.PX_MIN)
    keepU = over & (hist >= P7.NEED)
    U = np.where(keepU)[0]
    uc = [codes[j] for j in U]
    names = sorted(set(ind[j] for j in U)); IXI = {n: i for i, n in enumerate(names)}
    IX = np.array([IXI[ind[j]] for j in U])
    t0 = time.time()
    R = S36.lists36(uc, IX, P[U], t, cap[U], vol=None, dates=list(dates), late=set(), full=True)
    L = [str(c) for c in (R['lists'].get(KIND) or [])]
    fz = (R.get('funnel') or {}).get(KIND) or {}
    mx = (R.get('mix') or {}).get(KIND) or {}
    # 증거(검사가 사이트 회사 자료로 따로 다시 셈) — 오후 2시 값 · 닷새 앞 장 끝 값 · 스무 장날 앞 장 끝 값(웃음 속 칼 뜻 = 2시 값이 스무 장날 앞보다 높고 닷새 앞보다 낮음)
    PU, pos = P[U], {c: i for i, c in enumerate(uc)}
    num = lambda x: (int(x) if float(x).is_integer() else round(float(x), 4)) if np.isfinite(x) else None
    cands = [{'c': c, 'score': round(float(mx[c][0]), 6) if c in mx else None, 'px': num(PU[pos[c], t]), 'p5': num(PU[pos[c], t - 5]), 'p20': num(PU[pos[c], t - 20])} for c in L]
    return {'rule': RULE, 's36': S36.RULE_ID, 'kind': KIND, 'day': day, 'hm': '14:00', 'd5': dates[t - 5], 'd20': dates[t - 20],
            'universe': {'all': len(codes), 'priced': int(priced.sum()), 'cheap': int((priced & ~over).sum()), 'short': int((over & (hist < P7.NEED)).sum()), 'in': len(U)},
            'funnel': {k: int(v) for k, v in fz.items() if isinstance(v, (int, np.integer)) and not isinstance(v, bool)},
            'cands': cands, 'three': [{'c': x['c']} for x in cands[:THREE]], 'secs': round(time.time() - t0, 1)}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--live'); ap.add_argument('--repo'); ap.add_argument('--day'); ap.add_argument('--keep', action='store_true')
    ap.add_argument('--now'); ap.add_argument('--out'); ap.add_argument('--selftest', action='store_true')
    A = ap.parse_args()
    if A.selftest:
        return selftest()
    bookF = os.path.join(A.repo, 'reports/atlas11/su21/smile.json')
    try: book = json.load(open(bookF, encoding='utf-8'))
    except Exception: book = {'schema': SCHEMA, 'rule': RULE, 'kind': KIND, 'week': list(DAYS), 'perDay': PER_DAY, 'three': THREE, 'days': {}}
    assert book.get('schema') == SCHEMA and book.get('rule') == RULE and book.get('kind') == KIND, '장부 꼴'
    now = datetime.datetime.fromisoformat((A.now or datetime.datetime.now(datetime.timezone.utc).isoformat()).replace('Z', '+00:00'))
    kst = now.astimezone(datetime.timezone(datetime.timedelta(hours=9)))
    today, hm = kst.strftime('%Y-%m-%d'), kst.strftime('%H:%M')
    days = [A.day] if A.day else [d for d in DAYS if d <= today and d not in book['days']]
    allDates = json.load(open(os.path.join(A.live, 'atlas/data/days.json'), encoding='utf-8'))['dates']
    did = []
    for d in days:
        if d in book['days'] and not A.out: continue
        if d == today and hm < '14:01' and not A.day: continue
        bf = os.path.join(A.repo, 'reports/atlas11/su-now/bars', d + '.json')
        try: bars = json.load(open(bf, encoding='utf-8'))
        except Exception: bars = None
        if not bars:
            print('웃음 ' + d + ' — 오후 2시 값 파일 없음'); continue
        base = P7.load_base(A.live, d, bars)
        want = P7.prev_session(A.repo, d)
        if base['last'] != want:   # 굴린 자료가 바로 앞 장날까지 오지 않았으면 고르지 않음 — 다음 회차에 다시(꾀 일곱 새 장부와 같음)
            print('웃음 %s — 지난 장 끝 값 날이 %s 이라 고르지 않음(%s 이어야 함)' % (d, base['last'], want)); continue
        ok, got, n = P7.trading_ok(bars, base)
        if not ok: print('웃음 %s — 오후 2시 값 %d / %d 곳(모자람)' % (d, got, n)); continue
        dts = [x for x in allDates if x < d] + [d]
        rec = pick_day(base, d, dts)
        rec['at'] = now.astimezone(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'); rec['cover'] = [got, n]
        book['days'][d] = rec; did.append(d)
        U, F = rec['universe'], rec['funnel']
        print('웃음 %s — %d곳 → 1만 원 넘는 곳 %d → 웃음 속 칼 뜻에 맞는 곳 %s → %d곳 → 3곳 : %s' % (d, U['all'], U['in'], F.get('mean', '?'), len(rec['cands']), ','.join(x['c'] for x in rec['three'])))
    if A.out:
        json.dump(book, open(A.out, 'w', encoding='utf-8'), ensure_ascii=False); print('웃음 — 셈만 해서 ' + A.out + ' 에 적음')
    elif did and A.keep:
        os.makedirs(os.path.dirname(bookF), exist_ok=True)
        tmp = bookF + '.tmp'
        with open(tmp, 'w', encoding='utf-8') as f: json.dump(book, f, ensure_ascii=False, separators=(',', ':'))
        os.replace(tmp, bookF)
        print('웃음 장부에 적음 — ' + ', '.join(did))
    elif did:
        print('웃음 — 올리기 작업이 아니라 장부에 적지 않음(셈만 함)')
    else:
        print('웃음 — 새로 고를 날 없음(적은 날 %d)' % len(book['days']))


def selftest():
    """지어낸 바탕 — 한 달 오르고 닷새 내린 곳만 웃음 속 칼이 고르는지 · 1만 원 이하 · 기록 짧은 곳 뺌 · 앞 3곳 = 꾀 점수 차례"""
    rng = np.random.default_rng(16)
    N, T0 = 90, 400
    LR = rng.normal(0, 0.004, (N, T0))
    for j in range(0, 30):                                   # 0 ~ 29 = 한 달 오르다가 지난 닷새 내림
        LR[j, -21:-5] = 0.012; LR[j, -5:] = -0.006 - 0.0004 * j
    P = np.exp(np.cumsum(LR, axis=1)) * 20000
    P[40:50] *= 0.3                                          # 40 ~ 49 = 1만 원 아래
    P[50:55, :250] = np.nan                                  # 50 ~ 54 = 기록이 1년 안
    px2 = P[:, -1].copy(); Pm = np.hstack([P[:, :-1], px2[:, None]])
    codes = ['%06d' % (j + 1) for j in range(N)]
    base = {'codes': codes, 'P': Pm, 'ind': [str(j % 9) for j in range(N)], 'cap': np.full(N, 50000.0), 'px2': px2, 'T': T0 - 1, 'last': None}
    dates = ['2025-%02d-%02d' % (1 + i // 28, 1 + i % 28) if i < 336 else '2026-%02d-%02d' % (1 + (i - 336) // 28, 1 + (i - 336) % 28) for i in range(T0)]
    rec = pick_day(base, dates[-1], dates)
    assert rec['universe'] == {'all': N, 'priced': N, 'cheap': 10, 'short': 5, 'in': N - 15}, rec['universe']
    picked = [int(x['c']) - 1 for x in rec['cands']]
    assert 0 < len(picked) <= 7 and all(j < 30 for j in picked), ('한 달 오르고 닷새 내린 곳만', picked)
    sc = [x['score'] for x in rec['cands']]
    assert sc == sorted(sc, reverse=True), '꾀 점수 차례'
    assert [x['c'] for x in rec['three']] == [x['c'] for x in rec['cands'][:3]], '앞 3곳'
    assert rec['d5'] == dates[-6] and rec['d20'] == dates[-21], '닷새 앞 · 스무 장날 앞 날'
    for x in rec['cands']:
        j = int(x['c']) - 1
        assert x['px'] == round(float(Pm[j, -1]), 4) or x['px'] == int(Pm[j, -1]), '오후 2시 값 증거'
        assert x['p20'] < x['px'] < x['p5'], ('웃음 속 칼 뜻 증거', x)
    again = pick_day(base, dates[-1], dates)
    assert again['cands'] == rec['cands'], '같은 바탕이면 같은 결과'
    print('웃음 스스로 시험 통과 —', len(picked), '곳 ·', ','.join(x['c'] for x in rec['three']))


if __name__ == '__main__':
    main()
