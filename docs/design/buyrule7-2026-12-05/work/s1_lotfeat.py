# 주문 1205-1441 — 산 칸마다 바탕 값(2시에 알 수 있는 것만) · 주문 1205-1326 의 산 칸 15,677 그대로
import json, pickle, sys, numpy as np, warnings
warnings.filterwarnings('ignore')
sys.path.insert(0, '/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/buy')
from bt_common import S, CODES, PM, DI, IXc, IXN, S36
B1 = S + '/buy'
L = json.load(open(B1 + '/lots.json'))['lots']; PK = json.load(open(B1 + '/picks.json'))['days']
X = pickle.load(open(B1 + '/bars.pkl', 'rb')); W = X['W']; NOON = X['NOON']
CI = {c: i for i, c in enumerate(CODES)}; KI = {k: n for n, k in enumerate(S36.KINDS)}
nW, nL = len(W), len(L)
# 회사마다 그날 겹친 꾀 수 · 첫 화면 차례(꾀 차례대로 처음 나온 자리)
ovl, first = {}, {}
for d, r in PK.items():
    cnt, fst, pos = {}, {}, 0
    for k in S36.KINDS:
        for c in dict.fromkeys(r['g'].get(k) or []):
            cnt[c] = cnt.get(c, 0) + 1; fst.setdefault(c, pos); pos += 1
    ovl[d], first[d] = cnt, fst
# 흔들림 — 어제까지 사이트 종가로 하루 로그 오르내림의 표준편차(20 · 60 장날)
LR = np.diff(np.log(PM), axis=1)            # LR[:, t-1] = t 날 오르내림
def sig(t, n):                               # 판 날 t(오늘) — 어제(t-1)까지 n 장날
    a = LR[:, t - 1 - n:t - 1]
    ok = np.isfinite(a).sum(1) >= int(n * 0.8)
    s = np.nanstd(a, axis=1, ddof=1); s[~ok] = np.nan
    return s
S20 = np.full((len(CODES), nW), np.nan); S60 = S20.copy()
for j, d in enumerate(W):
    t = DI[d]; S20[:, j] = sig(t, 20); S60[:, j] = sig(t, 60)
F = {k: np.zeros(nL) for k in ('j', 'ci', 'gi', 'ovl', 'first', 'm2', 's20', 's60', 's60q1', 's60q2', 'ind', 'buy', 'r', 'rc', 'p10', 'i10', 'p10c', 'sj', 'real')}
for n, x in enumerate(L):
    j, i, d = x['j'], CI[x['c']], x['d']
    nz = NOON[i, j]; yc = PM[i, DI[d] - 1]
    m2 = nz / yc - 1 if np.isfinite(nz) and np.isfinite(yc) else 0.0     # 2시 값이 없으면 어제 종가 그대로(사이트와 같음)
    q = np.nanquantile(S60[:, j], [1 / 3, 2 / 3])
    for k_, v in (('j', j), ('ci', i), ('gi', KI[x['k']]), ('ovl', ovl[d][x['c']]), ('first', first[d][x['c']]), ('m2', m2), ('s20', S20[i, j]), ('s60', S60[i, j]),
                  ('s60q1', q[0]), ('s60q2', q[1]), ('ind', IXc[i]), ('buy', x['buy']), ('r', x['p10'] / x['i10']), ('rc', x['p10c'] / x['i10']), ('p10', x['p10']), ('i10', x['i10']),
                  ('p10c', x['p10c']), ('sj', x['sj']), ('real', 1 if x['how'] in ('d', 'c') else 0)):
        F[k_][n] = v
np.savez(S + '/buy2/lotfeat.npz', **F)
o = F['ovl']; m = F['m2']
print('lots', nL, '| overlap 3:', int((o == 3).sum()), '4:', int((o == 4).sum()), '5+:', int((o >= 5).sum()), 'max', int(o.max()))
print('2pm move quantiles(%)', np.round(np.percentile(m * 100, [10, 25, 50, 75, 90]), 2))
for th in (1, 2, 3):
    print(' th', th, [int((m * 100 < -th).sum()), int(((m * 100 >= -th) & (m < 0)).sum()), int(((m >= 0) & (m * 100 <= th)).sum()), int((m * 100 > th).sum())])
s = F['s60']; print('s60 nan', int(np.isnan(s).sum()), '| tercile lots low/mid/high', int((s <= F['s60q1']).sum()), int(((s > F['s60q1']) & (s <= F['s60q2'])).sum()), int((s > F['s60q2']).sum()))
pd_ = {}
for j in range(nW):
    w = F['j'] == j
    if w.any():
        comps = {}
        for ci_, ind in zip(F['ci'][w], F['ind'][w]): comps.setdefault(int(ind), set()).add(int(ci_))
        pd_[j] = max(len(v) for v in comps.values())
print('max companies in one industry per day: quantiles', np.percentile(list(pd_.values()), [25, 50, 75, 90]), 'industries', len(IXN))
