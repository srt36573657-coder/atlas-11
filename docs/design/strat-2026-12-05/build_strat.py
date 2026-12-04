# 1년 한 시간 값 → 회사 · 장날마다 사고팔기 셈 표(주문 1205-0655 · 바탕 build.py 주문 1204-0421)
#   한 줄 = 한 회사 한 장날 · 값: 9시 시초가(1일 막대 시가) · 10 ~ 2시(그 시각 바로 전 한 시간 막대 마지막 값) · 3시 바로 전(14시 막대 마지막 값 ≈ 14:59) · 종가 · 그날 높은 값 · 낮은 값
#   거르개(사기 전에 알 수 있는 것만 — 3시 바로 전 값까지 · 앞 날 종가까지):
#     s_day 오늘(앞 날 종가 → 3시 바로 전) · s_intra 장중(시초가 → 3시 바로 전) · s_gap 시작 틈(앞 날 종가 → 시초가)
#     s_ret5 · s_ret20 5 · 20 장날 전 종가 → 3시 바로 전 · s_vol20 앞 20 장날 종가 오르내림 출렁임(표준편차)
#     s_volr 거래 몰림(오늘 3시 바로 전까지 거래량 ÷ 앞 20 장날 같은 때까지 거래량 평균) · s_hi20 · s_lo20 앞 20 장날 가장 높은 · 낮은 종가 대비 3시 바로 전
#     s_ma20 · s_ma5 앞 20 · 5 장날 종가 평균 대비 3시 바로 전 · s_rsi2(앞앞 날 종가 · 앞 날 종가 · 3시 바로 전 세 값 · 두 걸음 RSI)
#     m_ks_day 코스피 오늘(앞 날 종가 → 14시 막대 마지막 값) · m_ks_ma20 코스피 앞 날 종가 ÷ 앞 20 장날 종가 평균 − 1 · m_kq_day · m_kq_ma20 코스닥
#   빼는 줄: 한 시간 막대가 09 ~ 14시 여섯이 아닌 날(가장 늦은 날의 15시 막대 하나는 버리고 봄) · 빈 값 · 여덟 값 가운데 종가와 30프로 넘게 다른 값 · 1일 시가와 9시 막대 첫 값이 1프로 넘게 다른 날(값 맞춤이 다른 날)
#   쓰는 법: python3 build_strat.py <hour-1y.json.gz> <list.json> <out.csv.gz>
import gzip, json, sys, math
from datetime import datetime, timezone, timedelta
import numpy as np
import pandas as pd

KST = timezone(timedelta(hours=9))
SRC, LST, OUT = sys.argv[1:4]
D = json.load(gzip.open(SRC))
L = {x['code']: x for x in json.load(open(LST))['items']}
H6 = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00']


def daily(d):
    out = []
    for t, o, hi, lo, c, v in zip(d['t'], d['o'], d['h'], d['l'], d['c'], d['v']):
        if o and c and o > 0 and c > 0 and hi and lo:
            out.append((datetime.fromtimestamp(t, KST).strftime('%Y-%m-%d'), o, hi, lo, c, v or 0))
    # 같은 날 두 줄(야후가 오늘 막대를 따로 줄 때)은 뒤 것
    seen = {}
    for x in out: seen[x[0]] = x
    return [seen[k] for k in sorted(seen)]


def hourly(h):
    hb = {}
    for t, o, hi, lo, c, v in zip(h['t'], h['o'], h['h'], h['l'], h['c'], h['v']):
        k = datetime.fromtimestamp(t, KST)
        hm = k.strftime('%H:%M')
        if hm == '15:00': continue   # 가장 늦은 날에만 붙는 15시 막대(종가 한 점) — 1일 막대 종가를 씀
        hb.setdefault(k.strftime('%Y-%m-%d'), {})[hm] = (o, hi, lo, c, v)
    return hb


# 지수(코스피 · 코스닥) — 앞 날 종가 · 14시 막대 마지막 값 · 앞 20 장날 종가 평균
IDX = {}
for sym, key in [('^KS11', 'ks'), ('^KQ11', 'kq')]:
    it = (D.get('index') or {}).get(sym)
    if not it: continue
    dd = daily(it['d']); hb = hourly(it['h'])
    closes = [x[4] for x in dd]
    for i, x in enumerate(dd):
        if i < 21: continue
        day = x[0]; prev = closes[i - 1]
        ma20 = sum(closes[i - 20:i]) / 20                                    # 앞 20 장날(i−20 … i−1) 종가 평균
        b = hb.get(day, {}).get('14:00')
        IDX[(key, day)] = (b[3] / prev - 1 if b and b[3] else None, prev / ma20 - 1)

rows, drop = [], {'odd': 0, 'null': 0, 'wild': 0, 'noday': 0, 'openmis': 0}
for code, it in D['items'].items():
    dd = daily(it['d']); hb = hourly(it['h'])
    dix = {x[0]: i for i, x in enumerate(dd)}
    closes = [x[4] for x in dd]
    hv = {}  # 날 → 3시 바로 전까지 거래량(한 시간 막대 여섯 합)
    for day, bars in hb.items():
        if sorted(bars) == H6 and all(bars[k][4] is not None for k in H6): hv[day] = sum(bars[k][4] for k in H6)
    for day, bars in sorted(hb.items()):
        if sorted(bars) != H6: drop['odd'] += 1; continue
        if day not in dix: drop['noday'] += 1; continue
        if any(bars[k][0] is None or bars[k][3] is None for k in H6): drop['null'] += 1; continue
        i = dix[day]; _, o, hi, lo, c, v = dd[i]
        P = [o] + [bars[k][3] for k in H6] + [c]
        if any(p is None or p <= 0 for p in P): drop['null'] += 1; continue
        if any(abs(p / c - 1) > 0.3 for p in P): drop['wild'] += 1; continue
        if abs(bars['09:00'][0] / o - 1) > 0.01: drop['openmis'] += 1; continue
        t1500 = P[6]
        prev = closes[i - 1] if i >= 1 else None
        def back(k): return closes[i - k] if i - k >= 0 else None
        s = {}
        s['s_day'] = t1500 / prev - 1 if prev else None
        s['s_intra'] = t1500 / o - 1
        s['s_gap'] = o / prev - 1 if prev else None
        s['s_ret5'] = t1500 / back(5) - 1 if back(5) else None
        s['s_ret20'] = t1500 / back(20) - 1 if back(20) else None
        if i >= 21:
            w = closes[i - 20:i]
            rr = [closes[j] / closes[j - 1] - 1 for j in range(i - 20, i)]
            s['s_vol20'] = float(np.std(rr, ddof=1))
            s['s_hi20'] = t1500 / max(w) - 1
            s['s_lo20'] = t1500 / min(w) - 1
            s['s_ma20'] = t1500 / (sum(w) / 20) - 1
            hvs = [hv.get(dd[j][0]) for j in range(i - 20, i)]
            hvs = [x for x in hvs if x]
            s['s_volr'] = hv[day] / (sum(hvs) / len(hvs)) if day in hv and len(hvs) >= 15 and sum(hvs) > 0 else None
        else:
            s.update({'s_vol20': None, 's_hi20': None, 's_lo20': None, 's_ma20': None, 's_volr': None})
        s['s_ma5'] = t1500 / (sum(closes[i - 5:i]) / 5) - 1 if i >= 5 else None
        if i >= 2:  # 두 걸음 RSI — 세 값(앞앞 날 종가 · 앞 날 종가 · 3시 바로 전)의 두 오르내림
            a, b, cc = closes[i - 2], closes[i - 1], t1500
            ups = max(b - a, 0) + max(cc - b, 0); dns = max(a - b, 0) + max(b - cc, 0)
            s['s_rsi2'] = 100.0 if dns == 0 else 100 - 100 / (1 + ups / dns)
        else: s['s_rsi2'] = None
        ks = IDX.get(('ks', day), (None, None)); kq = IDX.get(('kq', day), (None, None))
        a = L.get(code, {})
        rows.append([code, day, *P, hi, lo, v, hv.get(day), prev, a.get('market'), a.get('sector'), a.get('capRank'), a.get('kind'),
                     s['s_day'], s['s_intra'], s['s_gap'], s['s_ret5'], s['s_ret20'], s['s_vol20'], s['s_volr'], s['s_hi20'], s['s_lo20'], s['s_ma20'], s['s_ma5'], s['s_rsi2'],
                     ks[0], ks[1], kq[0], kq[1]])
cols = ['code', 'date', 't0900', 't1000', 't1100', 't1200', 't1300', 't1400', 't1500', 't1530', 'dhi', 'dlo', 'dvol', 'hv', 'prev', 'market', 'sector', 'capRank', 'kind',
        's_day', 's_intra', 's_gap', 's_ret5', 's_ret20', 's_vol20', 's_volr', 's_hi20', 's_lo20', 's_ma20', 's_ma5', 's_rsi2', 'm_ks_day', 'm_ks_ma20', 'm_kq_day', 'm_kq_ma20']
df = pd.DataFrame(rows, columns=cols).sort_values(['date', 'code']).reset_index(drop=True)
for c in cols[19:]: df[c] = df[c].astype(float).round(6)
df.to_csv(OUT, index=False, compression='gzip')
print(json.dumps({'rows': len(df), 'codes': int(df.code.nunique()), 'days': int(df.date.nunique()), 'from': df.date.min(), 'to': df.date.max(), 'drop': drop,
                  'idx_days': len({k[1] for k in IDX})}, ensure_ascii=False))
