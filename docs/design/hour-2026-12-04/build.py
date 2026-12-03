# 1년 한 시간 값 → 회사 · 날마다 여덟 때 값 표(주문 1204-0421)
#   여덟 때: 09:00 시초가(1일 막대 시가 = 장 처음 값) · 10:00 · 11:00 · 12:00 · 13:00 · 14:00 · 15:00(그 시각 바로 전 한 시간 막대의 마지막 값) · 15:30 종가(1일 막대 종가)
#   야후 60분 막대는 09:00 ~ 15:00 여섯 개(15:00 ~ 15:30 과 마감 동시호가는 막대에 없음 — 그래서 15:00 값 = 14:00 막대 마지막 값 · 종가는 1일 막대)
#   빼는 날: 막대 차례가 여섯이 아닌 날(늦게 연 날 · 오늘처럼 덜 끝난 날) · 값이 빈 막대 · 여덟 값 가운데 종가와 30프로 넘게 다른 값(한국 하루 제한 폭 밖 = 자료 잘못)
#   쓰는 법: python3 build.py <hour-1y.json.gz> <list.json> <out.csv.gz> [input.json — 우리 종가]
import gzip, json, sys
from datetime import datetime, timezone, timedelta
import pandas as pd

KST = timezone(timedelta(hours=9))
SRC, LST, OUT = sys.argv[1:4]
OURS = {}  # 우리 자료 종가(public/data/input.json · 네이버) — 야후 값이 고쳐진(배당 · 증자 맞춤) 날을 가려냄 · 넷째 인자(없으면 빈 표)
if len(sys.argv) > 4:
    for a in json.load(open(sys.argv[4]))['assets']:
        for p in a.get('prices', []): OURS[(a['code'], p['date'])] = p['close']
D = json.load(gzip.open(SRC))
L = {x['code']: x for x in json.load(open(LST))['items']}
H6 = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00']
T8 = ['t0900', 't1000', 't1100', 't1200', 't1300', 't1400', 't1500', 't1530']
rows, drop = [], {'odd': 0, 'null': 0, 'wild': 0, 'noday': 0}
for code, it in D['items'].items():
    d, h = it['d'], it['h']
    dd = []
    for t, o, hi, lo, c, v in zip(d['t'], d['o'], d['h'], d['l'], d['c'], d['v']):
        dd.append((datetime.fromtimestamp(t, KST).strftime('%Y-%m-%d'), o, hi, lo, c, v))
    dd = [x for x in dd if x[1] and x[4] and x[1] > 0 and x[4] > 0]
    dix = {x[0]: i for i, x in enumerate(dd)}
    hb = {}
    for t, o, hi, lo, c, v in zip(h['t'], h['o'], h['h'], h['l'], h['c'], h['v']):
        k = datetime.fromtimestamp(t, KST)
        hb.setdefault(k.strftime('%Y-%m-%d'), {})[k.strftime('%H:%M')] = (o, hi, lo, c, v)
    for day, bars in hb.items():
        if sorted(bars) != H6: drop['odd'] += 1; continue
        if day not in dix: drop['noday'] += 1; continue
        if any(bars[k][0] is None or bars[k][3] is None for k in H6): drop['null'] += 1; continue
        i = dix[day]; _, o, hi, lo, c, v = dd[i]
        P = [o] + [bars[k][3] for k in H6] + [c]           # 10:00 = 09시 막대 마지막 값 … 15:00 = 14시 막대 마지막 값
        Po = [o] + [bars[k][0] for k in H6[1:]] + [None, c]  # 견줌용: 10 ~ 14시 막대 첫 값
        if any(p is None or p <= 0 for p in P): drop['null'] += 1; continue
        if any(abs(p / c - 1) > 0.3 for p in P): drop['wild'] += 1; continue
        prev = dd[i - 1][4] if i > 0 else None
        nxt = dd[i + 1][4] if i + 1 < len(dd) else None
        a = L.get(code, {})
        rows.append([code, day, *P, *Po[1:6], hi, lo, v, prev, nxt, a.get('market'), a.get('sector'), a.get('capRank'), a.get('capEok'), a.get('kind'), sum((bars[k][4] or 0) for k in H6),
                     bars['09:00'][0], OURS.get((code, day))])
cols = ['code', 'date', *T8, 'o1000', 'o1100', 'o1200', 'o1300', 'o1400', 'dhi', 'dlo', 'dvol', 'prev', 'next', 'market', 'sector', 'capRank', 'capEok', 'kind', 'hvol', 'b0900o', 'ours']
df = pd.DataFrame(rows, columns=cols).sort_values(['date', 'code'])
df.to_csv(OUT, index=False, compression='gzip')
print('rows', len(df), 'codes', df.code.nunique(), 'days', df.date.nunique(), df.date.min(), df.date.max(), 'drop', drop)
