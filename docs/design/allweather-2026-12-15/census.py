"""주문 1215-1135 — 오를 때도 내릴 때도 번 꾀 찾기(가짜 돈 · 지난 기록만 셈)

사장님 2026-12-15(서울) 11:35 「… 코스닥 코스피를 전수검사 … 2025년 1월 부터 지금 현재까지 만 원 이상 된 주식을 전부 다 …
  오를 때도 수익이 나고 내릴 때도 수익이 나는 그 꾀가 무엇인지 찾아라 몬테카를로 … 기본 한 1,000,000 번씩 돌려봐」 · 16:33 「응」

셈 ①(이 파일): 장날마다 사이트 꾀 셈(su21_s36.lists36 · s36-v4) 그대로 793곳에서 꾀마다 일곱 곳 → 고른 날 장 끝 값에 사서 닷새 뒤 장 끝 값
  · 땅 = 사이트 첫 쪽 잣대 그대로(su21_sun.land(market(P, t))) — 793곳 종가로 읽음
  · 몸집 = 지금 몸집 × 그날 종가 ÷ 마지막 종가(주식 수는 그대로로 봄) · 업종 = mkt.json 의 i
  · 거래량 꾀 다섯 = 저장소 reports/atlas11/universe/2026-12-02/bundle.json.gz 의 네이버 일봉 거래량(740곳 · 2026-12-01 까지)
  · 날마다 그날 값이 있는 회사만 넣음(아직 안 오른 회사는 뺌 — 거래량 몫 잣대 VOL_MIN 이 그날 있는 회사로 셈되게)
쓰는 법: python3 census.py <live 자료 폴더(atlas/data 가 든)> <저장소> <out.json> [--from 2025-01-02] [--jobs 2]
앞날을 맞히지 않는다 · 사고팔기를 권하지 않는다 · 진짜 돈이 오가지 않는다
"""
import gzip, json, glob, os, sys, time
import numpy as np

live, repo, out = sys.argv[1], sys.argv[2], sys.argv[3]
arg = lambda k, d: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
FROM, JOBS, H = arg('--from', '2025-01-02'), int(arg('--jobs', '2')), 5
PIT = '--pit' in sys.argv   # 그날 값 1만 원 이상(뒤늦게 아는 것 없이 · 따로 다시 센 일꾼이 짚은 점) — 없으면 지금 값 1만 원 이상(사장님 말씀 그대로)
sys.path.insert(0, os.path.join(repo, 'scripts/atlas11/next'))
import su21_s36 as S36
import su21_sun as SUN

base = os.path.join(live, 'atlas/data')
dates = json.load(open(os.path.join(base, 'days.json')))['dates']; T = len(dates) - 1
mkt = json.load(open(os.path.join(base, 'mkt.json')))['companies']
bundle = json.load(gzip.open(os.path.join(repo, 'reports/atlas11/universe/2026-12-02/bundle.json.gz')))['stocks']

codes, rows, capNow, ind, mk, names = [], [], [], [], [], []
for f in sorted(glob.glob(os.path.join(base, 'co/*.json'))):
    c = json.load(open(f)); cl = c.get('close') or []; k0 = c.get('k0', 0); info = c.get('c') or {}
    last = info.get('price') or (cl[-1] if cl else None)
    if last is None or (not PIT and last < 10000): continue          # 지금 값(마지막 장 끝 값) 1만 원 이상만 · PIT 면 모두 넣고 날마다 거름
    r = np.full(T + 1, np.nan); r[k0:k0 + len(cl)] = cl
    cap = info.get('cap')
    if not cap:                                                    # 몸집이 없는 30곳 — 네이버 목록 몸집(12월 1일 · 억 원)을 마지막 종가로 맞춤
        b = (bundle.get(c['code']) or {}).get('list') or {}
        i1 = dates.index('2026-12-01') if '2026-12-01' in dates else None
        if b.get('listValue') and i1 is not None and np.isfinite(r[i1]) and np.isfinite(r[T]): cap = b['listValue'] * r[T] / r[i1]
    codes.append(c['code']); rows.append(r); capNow.append(float(cap) if cap else np.nan)
    m = mkt.get(c['code']) or {}
    ind.append(info.get('i') or m.get('i') or '?'); names.append(m.get('n') or info.get('name') or c['code'])
    mk.append(info.get('market') or ((bundle.get(c['code']) or {}).get('list') or {}).get('market') or '?')
P = np.array(rows); capNow = np.array(capNow); N = len(codes)
labs = {x: i for i, x in enumerate(sorted(set(ind)))}; IXall = np.array([labs[x] for x in ind])
# 거래량 행렬(회사 × 날) — 일봉 [날, 시가, 고가, 저가, 종가, 거래량]
di = {d.replace('-', ''): i for i, d in enumerate(dates)}
V = np.full((N, T + 1), np.nan); nv = 0
for j, c in enumerate(codes):
    fr = (bundle.get(c) or {}).get('fchart') or {}
    got = 0
    for x in fr.get('rows') or []:
        i = di.get(str(x[0]))
        if i is not None and len(x) >= 6 and x[5] is not None and x[5] >= 0: V[j, i] = float(x[5]); got += 1
    nv += got > 0
t0 = next(i for i, d in enumerate(dates) if d >= FROM); days = list(range(t0, T - H + 1))
if '--limit' in sys.argv: days = days[:int(arg('--limit', '3'))]
print('회사', N, '· 거래량 있는 곳', nv, '· 몸집 없는 곳', int(np.isnan(capNow).sum()), '· 고를 날', len(days), dates[days[0]], '~', dates[days[-1]], flush=True)


def one_day(t):
    ex = np.isfinite(P[:, t]) & np.isfinite(capNow)                 # 그날 값이 있는 회사만
    if PIT: ex &= P[:, t] >= 10000                                  # 그날 값 1만 원 이상
    J = np.where(ex)[0]
    cs = [codes[j] for j in J]; Pt = P[J]; capt = capNow[J] * P[J, t] / P[J, T]
    capt = np.where(np.isfinite(capt), capt, capNow[J])
    R = S36.lists36(cs, IXall[J], Pt, t, capt, dates=dates, vmat=V[J])
    lists = {k: v for k, v in R['lists'].items() if v}
    at = {c: J[i] for i, c in enumerate(cs)}
    with np.errstate(invalid='ignore', divide='ignore'):
        rr = P[:, t + H] / P[:, t] - 1
        ret = {}
        for k, L in lists.items():
            r = rr[[at[c] for c in L]]; r = r[np.isfinite(r)]
            if len(r): ret[k] = float(r.mean())
    return {'t': t, 'd': dates[t], 'land': SUN.land(SUN.market(P, t)), 'n': int(len(J)), 'volN': int(R.get('volN') or 0),
            'lists': lists, 'ret': ret, 'why': {k: v for k, v in (R.get('why') or {}).items() if k not in lists}}


if __name__ == '__main__':
    t1 = time.time(); res = []
    if JOBS > 1:
        from multiprocessing import Pool
        with Pool(JOBS) as pool:
            for i, r in enumerate(pool.imap(one_day, days, chunksize=4)):
                res.append(r)
                if i % 25 == 0: print(i, r['d'], r['land'], len(r['lists']), 'kkoe', round(time.time() - t1), 's', flush=True)
    else:
        for i, t in enumerate(days):
            r = one_day(t); res.append(r)
            if i % 25 == 0: print(i, r['d'], r['land'], len(r['lists']), 'kkoe', round(time.time() - t1), 's', flush=True)
    rr_all = {}
    with np.errstate(invalid='ignore', divide='ignore'):
        for t in days:
            x = P[:, t + H] / P[:, t] - 1
            if PIT: x = np.where((P[:, t] >= 10000) & np.isfinite(capNow), x, np.nan)
            rr_all[dates[t]] = [None if not np.isfinite(v) else round(float(v), 6) for v in x]
    json.dump({'schema': 'allweather-census-1', 'order': '1215-1135', 'pit': PIT, 'from': FROM, 'h': H, 'codes': codes, 'names': names, 'market': mk, 'industry': ind,
               'capNow': [None if not np.isfinite(v) else round(float(v), 1) for v in capNow], 'dates': dates, 'T': T, 'days': res, 'rr': rr_all,
               'volCodes': int(nv), 'took': round(time.time() - t1, 1), 'rule': {'s36': getattr(S36, 'RULE', None), 'sun': SUN.RULE_ID}},
              open(out, 'w'), ensure_ascii=False)
    print('끝', len(res), '날', round(time.time() - t1), '초', flush=True)
