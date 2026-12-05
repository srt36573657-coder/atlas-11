# 날마다 시장 상태(2시에 알 수 있는 것만) — 오늘 2시까지 · 어제까지 이어짐 · 장(어제까지 20 장날)
import json, pickle, numpy as np
from bt_common import S
X = pickle.load(open(S + '/buy/bars.pkl', 'rb')); W, IX = X['W'], X['IX']
rows = [l.strip().split(',') for l in open(S + '/streak/closes.csv').readlines()[1:]]
CD = [r[0] for r in rows]; KS = np.array([float(r[1]) for r in rows]); KQ = np.array([float(r[2]) for r in rows])
ci = {d: i for i, d in enumerate(CD)}
chg = np.r_[np.nan, ((KS[1:] / KS[:-1] - 1) + (KQ[1:] / KQ[:-1] - 1)) / 2]   # 두 지수 하루 바뀐 몫 평균
st = []
for j, d in enumerate(W):
    y = ci[d] - 1                                   # 어제
    ks13, kq13 = IX['^KS11']['h13'][j], IX['^KQ11']['h13'][j]
    m = ((ks13 / KS[y] - 1) + (kq13 / KQ[y] - 1)) / 2
    s = 1 if chg[y] > 0 else -1; n = 0                # 어제까지 같은 쪽으로 며칠
    while y - n >= 1 and np.sign(chg[y - n]) == s: n += 1
    r20 = ((KS[y] / KS[y - 20]) + (KQ[y] / KQ[y - 20])) / 2
    reg = '상승장' if r20 > 1.05 else '하락장' if r20 < 0.95 else '횡보장'
    st.append({'d': d, 'm': float(m), 'run': int(s * n), 'r20': float(r20), 'reg': reg, 'ks13': ks13, 'kq13': kq13, 'ksy': float(KS[y]), 'kqy': float(KQ[y])})
json.dump(st, open(S + '/buy/states.json', 'w'), ensure_ascii=False)
m = np.array([x['m'] for x in st])
print('2pm move pct: quantiles', np.round(np.percentile(m * 100, [10, 25, 50, 75, 90]), 2), 'down days', int((m < 0).sum()), 'up', int((m >= 0).sum()))
for th in (0.5, 1.0, 1.5):
    print('th', th, [int(((m * 100) < -th).sum()), int(((m * 100 >= -th) & (m < 0)).sum()), int(((m >= 0) & (m * 100 <= th)).sum()), int((m * 100 > th).sum())])
from collections import Counter
print('run', sorted(Counter(max(-3, min(3, x['run'])) for x in st).items()))
print('reg', Counter(x['reg'] for x in st))
print('reg x today', Counter((x['reg'], x['m'] < 0) for x in st))
h1 = [x for x in st if x['d'] <= '2026-06-04']; print('half1 days', len(h1), 'half2', len(st) - len(h1))
