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
  쓰는 법: python3 scripts/atlas11/next/su_smile.py --live <dist> --repo <저장소> [--which smile|bit] [--day YYYY-MM-DD] [--keep] [--now ISO]
           python3 scripts/atlas11/next/su_smile.py --selftest

  빗대어 탭(주문 1228-1554 · 사장님 2026-12-28(서울) 15:54 「웃음 옆에다 테이블을 하나 만들어빗대서 라고빗대서 그래서 꾀 중 이 지금 일등하고 있는빗서를
    웃음처럼 하루에 일 100,000,002 천씩 그렇게 사」 · 2026-12-29 00:04 「맞아」 — docs/design/bit-2026-12-29/order-1554.txt) — --which bit
    꾀 탭 「많이 오른 차례」 12월 28일 1등 빗대어 꾸짖기(g26 · 한 달 동안 같은 일을 하는 회사들은 내렸는데 혼자 버틴 곳) · 장날 닷새(12월 29 · 30일 · 1월 4 · 5 · 6일 —
    12월 31일 연말 휴장 · 1월 1일 신정) · 웃음과 같은 거름 · 같은 꾀 셈 · 앞 3곳 · 하루 1억 2천만 원 · 장부 reports/atlas11/su21/bit.json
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
# 장부 둘 — 웃음(주문 1216-0036) · 빗대어(주문 1228-1554) — 거름 · 꾀 셈 · 앞 3곳 · 하루 돈은 같고 꾀 · 날 · 장부 파일만 다름
BOOKS = {
    'smile': {'rule': RULE, 'schema': SCHEMA, 'kind': KIND, 'days': DAYS, 'file': 'reports/atlas11/su21/smile.json', 'name': '웃음'},
    'bit': {'rule': 'bit-v1', 'schema': 'su-bit-book-1', 'kind': 'g26', 'days': ('2026-12-29', '2026-12-30', '2027-01-04', '2027-01-05', '2027-01-06'),
            'file': 'reports/atlas11/su21/bit.json', 'name': '빗대어'},
}


def pick_day(base, day, dates, B=None):
    """한 날 고르기 — base = su_pick7.load_base(…) · dates = D 앞 장날들 + [D] · B = BOOKS 의 하나(없으면 웃음) → 적을 기록(dict)"""
    B = B or BOOKS['smile']; kind = B['kind']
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
    L = [str(c) for c in (R['lists'].get(kind) or [])]
    fz = (R.get('funnel') or {}).get(kind) or {}
    mx = (R.get('mix') or {}).get(kind) or {}
    # 증거(검사가 사이트 회사 자료로 따로 다시 셈) — 오후 2시 값 · 닷새 앞 장 끝 값 · 스무 장날 앞 장 끝 값(웃음 속 칼 뜻 = 2시 값이 스무 장날 앞보다 높고 닷새 앞보다 낮음)
    PU, pos = P[U], {c: i for i, c in enumerate(uc)}
    num = lambda x: (int(x) if float(x).is_integer() else round(float(x), 4)) if np.isfinite(x) else None
    cands = [{'c': c, 'score': round(float(mx[c][0]), 6) if c in mx else None, 'px': num(PU[pos[c], t]), 'p5': num(PU[pos[c], t - 5]), 'p20': num(PU[pos[c], t - 20])} for c in L]
    if kind == 'g26':   # 빗대어 꾸짖기 뜻 증거 — 같은 업종 다른 회사들 한 달(스무 장날) 오르내림의 가운데 값(꾀 셈과 같은 S36._others_med) · 업종 이름 · 다른 회사 수
        with np.errstate(invalid='ignore', divide='ignore'):
            r20 = np.log(PU[:, t] / PU[:, t - 20])
        i20 = S36._others_med(r20, IX)
        for x in cands:
            j = pos[x['c']]
            x['ind'] = ind[U[j]]; x['i20'] = round(float(i20[j]), 6) if np.isfinite(i20[j]) else None
            x['peers'] = int(sum(1 for k in range(len(U)) if k != j and IX[k] == IX[j] and np.isfinite(r20[k])))
    return {'rule': B['rule'], 's36': S36.RULE_ID, 'kind': kind, 'day': day, 'hm': '14:00', 'd5': dates[t - 5], 'd20': dates[t - 20],
            'universe': {'all': len(codes), 'priced': int(priced.sum()), 'cheap': int((priced & ~over).sum()), 'short': int((over & (hist < P7.NEED)).sum()), 'in': len(U)},
            'funnel': {k: int(v) for k, v in fz.items() if isinstance(v, (int, np.integer)) and not isinstance(v, bool)},
            'cands': cands, 'three': [{'c': x['c']} for x in cands[:THREE]], 'secs': round(time.time() - t0, 1)}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--live'); ap.add_argument('--repo'); ap.add_argument('--day'); ap.add_argument('--keep', action='store_true')
    ap.add_argument('--now'); ap.add_argument('--out'); ap.add_argument('--selftest', action='store_true'); ap.add_argument('--which', default='smile', choices=sorted(BOOKS))
    A = ap.parse_args()
    if A.selftest:
        return selftest()
    B = BOOKS[A.which]; NM = B['name']
    bookF = os.path.join(A.repo, B['file'])
    try: book = json.load(open(bookF, encoding='utf-8'))
    except Exception: book = {'schema': B['schema'], 'rule': B['rule'], 'kind': B['kind'], 'week': list(B['days']), 'perDay': PER_DAY, 'three': THREE, 'days': {}}
    assert book.get('schema') == B['schema'] and book.get('rule') == B['rule'] and book.get('kind') == B['kind'], '장부 꼴'
    now = datetime.datetime.fromisoformat((A.now or datetime.datetime.now(datetime.timezone.utc).isoformat()).replace('Z', '+00:00'))
    kst = now.astimezone(datetime.timezone(datetime.timedelta(hours=9)))
    today, hm = kst.strftime('%Y-%m-%d'), kst.strftime('%H:%M')
    days = [A.day] if A.day else [d for d in B['days'] if d <= today and d not in book['days']]
    allDates = json.load(open(os.path.join(A.live, 'atlas/data/days.json'), encoding='utf-8'))['dates']
    did = []
    for d in days:
        if d in book['days'] and not A.out: continue
        if d == today and hm < '14:01' and not A.day: continue
        bf = os.path.join(A.repo, 'reports/atlas11/su-now/bars', d + '.json')
        try: bars = json.load(open(bf, encoding='utf-8'))
        except Exception: bars = None
        if not bars:
            print(NM + ' ' + d + ' — 오후 2시 값 파일 없음'); continue
        base = P7.load_base(A.live, d, bars)
        want = P7.prev_session(A.repo, d)
        if base['last'] != want:   # 굴린 자료가 바로 앞 장날까지 오지 않았으면 고르지 않음 — 다음 회차에 다시(꾀 일곱 새 장부와 같음)
            print('%s %s — 지난 장 끝 값 날이 %s 이라 고르지 않음(%s 이어야 함)' % (NM, d, base['last'], want)); continue
        ok, got, n = P7.trading_ok(bars, base)
        if not ok: print('%s %s — 오후 2시 값 %d / %d 곳(모자람)' % (NM, d, got, n)); continue
        dts = [x for x in allDates if x < d] + [d]
        rec = pick_day(base, d, dts, B)
        rec['at'] = now.astimezone(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'); rec['cover'] = [got, n]
        book['days'][d] = rec; did.append(d)
        U, F = rec['universe'], rec['funnel']
        print('%s %s — %d곳 → 1만 원 넘는 곳 %d → 꾀 뜻에 맞는 곳 %s → %d곳 → 3곳 : %s' % (NM, d, U['all'], U['in'], F.get('mean', '?'), len(rec['cands']), ','.join(x['c'] for x in rec['three'])))
    if A.out:
        json.dump(book, open(A.out, 'w', encoding='utf-8'), ensure_ascii=False); print(NM + ' — 셈만 해서 ' + A.out + ' 에 적음')
    elif did and A.keep:
        os.makedirs(os.path.dirname(bookF), exist_ok=True)
        tmp = bookF + '.tmp'
        with open(tmp, 'w', encoding='utf-8') as f: json.dump(book, f, ensure_ascii=False, separators=(',', ':'))
        os.replace(tmp, bookF)
        print(NM + ' 장부에 적음 — ' + ', '.join(did))
    elif did:
        print(NM + ' — 올리기 작업이 아니라 장부에 적지 않음(셈만 함)')
    else:
        print(NM + ' — 새로 고를 날 없음(적은 날 %d)' % len(book['days']))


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
    selftest_bit()


def selftest_bit():
    """빗대어 꾸짖기 — 업종 다른 회사들은 한 달 내렸는데 혼자 버틴 곳만 고르는지 · 증거(업종 가운데 값 i20 < 0 · 자기 한 달 ≥ 0) · 앞 3곳 · 장부 이름"""
    rng = np.random.default_rng(29)
    N, T0 = 120, 400
    LR = rng.normal(0, 0.004, (N, T0))
    ind = [str(j % 6) for j in range(N)]                     # 업종 여섯 · 업종마다 스무 곳
    for j in range(N):
        if int(ind[j]) in (0, 1):                            # 업종 0 · 1 = 한 달 동안 크게 내림
            LR[j, -20:] = -0.01
        else:                                                # 다른 업종 = 한 달 동안 오름(업종 가운데 값이 0 보다 커서 뜻에 안 맞음)
            LR[j, -20:] += 0.004
    for j in (0, 6, 12, 1, 7):                               # 그 가운데 다섯 곳은 혼자 버팀(한 달 오름)
        LR[j, -20:] = 0.004
    P = np.exp(np.cumsum(LR, axis=1)) * 20000
    px2 = P[:, -1].copy(); Pm = np.hstack([P[:, :-1], px2[:, None]])
    codes = ['%06d' % (j + 1) for j in range(N)]
    base = {'codes': codes, 'P': Pm, 'ind': ind, 'cap': np.full(N, 50000.0), 'px2': px2, 'T': T0 - 1, 'last': None}
    dates = ['2025-%02d-%02d' % (1 + i // 28, 1 + i % 28) if i < 336 else '2026-%02d-%02d' % (1 + (i - 336) // 28, 1 + (i - 336) % 28) for i in range(T0)]
    B = BOOKS['bit']
    rec = pick_day(base, dates[-1], dates, B)
    assert rec['rule'] == 'bit-v1' and rec['kind'] == 'g26', rec['rule']
    picked = [int(x['c']) - 1 for x in rec['cands']]
    assert 0 < len(picked) <= 7 and all(j in (0, 6, 12, 1, 7) for j in picked), ('혼자 버틴 곳만', picked)
    for x in rec['cands']:
        assert x['i20'] is not None and x['i20'] < 0 and x['px'] >= x['p20'] and x['peers'] >= 10 and x['ind'] in ('0', '1'), ('빗대어 꾸짖기 뜻 증거', x)
    assert [x['c'] for x in rec['three']] == [x['c'] for x in rec['cands'][:3]], '앞 3곳'
    assert BOOKS['bit']['days'] == ('2026-12-29', '2026-12-30', '2027-01-04', '2027-01-05', '2027-01-06') and BOOKS['bit']['file'].endswith('/bit.json')
    print('빗대어 스스로 시험 통과 —', len(picked), '곳 ·', ','.join(x['c'] for x in rec['three']))


if __name__ == '__main__':
    main()
