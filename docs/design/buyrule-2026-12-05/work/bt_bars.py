# 야후 1년 막대(한국거래소 값) → 날마다 값 · 2시 값은 「어제 사이트 종가 × 야후 어제 종가에서 2시까지 바뀐 몫」 · 지수 2시 값
import json, gzip, datetime as dt, numpy as np, pickle, warnings
warnings.filterwarnings('ignore')
from bt_common import *
H = json.load(gzip.open(S + '/buy/hour-1y.json.gz', 'rt', encoding='utf-8'))
def kst(t, off): return dt.datetime.utcfromtimestamp(t + off)
def series(x):
    h, d = x['h'], x['d']
    day, hb = {}, {}
    for i, t in enumerate(d['t']):
        day[kst(t, d['off']).strftime('%Y-%m-%d')] = {'o': d['o'][i], 'c': d['c'][i]}
    for i, t in enumerate(h['t']):
        w = kst(t, h['off']); hb.setdefault(w.strftime('%Y-%m-%d'), {})[w.strftime('%H:%M')] = {'o': h['o'][i], 'c': h['c'][i]}
    return day, hb
YD = sorted({kst(t, x['d']['off']).strftime('%Y-%m-%d') for x in H['items'].values() for t in x['d']['t']})
W = [d for d in YD if '2025-12-05' <= d <= '2026-12-04' and d in DI and DI[d] >= 1]
AD = ['2025-12-04'] + W   # 앞 날 하나 더(2시 몫의 바탕)
nC, nW = len(CODES), len(W)
pos = lambda v: v if isinstance(v, (int, float)) and v > 0 else np.nan
def two(b):   # 2시 값 = 13시 막대 마지막 값(빈 값이면 14시 막대 첫 값)
    v = pos((b.get('13:00') or {}).get('c'))
    return v if np.isfinite(v) else pos((b.get('14:00') or {}).get('o'))
NOON = np.full((nC, nW), np.nan); P3, O9, YC, YO = NOON.copy(), NOON.copy(), NOON.copy(), NOON.copy()
for i, c in enumerate(CODES):
    x = H['items'].get(c)
    if not x: continue
    day, hb = series(x)
    for j, d in enumerate(W):
        y, b, yp = day.get(d) or {}, hb.get(d, {}), day.get(AD[j]) or {}
        YC[i, j], YO[i, j] = pos(y.get('c')), pos(y.get('o'))
        P3[i, j] = pos((b.get('14:00') or {}).get('c'))
        O9[i, j] = pos((b.get('09:00') or {}).get('o'))
        h13, ypc, apc = two(b), pos(yp.get('c')), PM[i, DI[d] - 1]
        if np.isfinite(h13) and np.isfinite(ypc) and np.isfinite(apc): NOON[i, j] = apc * h13 / ypc
OPN = np.where(np.isfinite(O9), O9, YO)   # 9시 시초가 = 9시 막대 첫 값(없으면 1일 막대 시가)
print('days', nW, W[0], W[-1], '| NOON', int(np.isfinite(NOON).sum()), 'P3', int(np.isfinite(P3).sum()), 'OPN', int(np.isfinite(OPN).sum()), 'YC', int(np.isfinite(YC).sum()), 'of', nC * nW)
r = NOON / PM[:, [DI[d] for d in W]]; r = r[np.isfinite(r)]
print('noon vs that day site close: median |diff|', np.round(np.median(np.abs(r - 1)), 4), '>15%', int((np.abs(r - 1) > 0.15).sum()))
IX = {}
for s in ('^KS11', '^KQ11'):
    day, hb = series(H['index'][s])
    IX[s] = {'c': [pos((day.get(d) or {}).get('c')) for d in AD], 'h13': [two(hb.get(d, {})) for d in W]}
cl = {l.split(',')[0]: l.strip().split(',')[1:] for l in open(S + '/streak/closes.csv').readlines()[1:]}
mx = max(abs(IX['^KS11']['c'][j] - float(cl[d][0])) for j, d in enumerate(AD))
print('yahoo kospi daily vs closes.csv max diff', round(mx, 3))
pickle.dump({'W': W, 'AD': AD, 'NOON': NOON, 'P3': P3, 'OPN': OPN, 'YC': YC, 'IX': IX}, open(S + '/buy/bars.pkl', 'wb'))
