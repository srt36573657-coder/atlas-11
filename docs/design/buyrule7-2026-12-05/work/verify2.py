# 따로 다시 셈 — 일곱 방법의 1등을 바탕 파일(lots.json · picks.json · bars.pkl · 사이트 종가)에서 판다스로 새로 셈
import json, pickle, sys, numpy as np, pandas as pd, warnings
warnings.filterwarnings('ignore')
S = '/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad'
sys.path.insert(0, S + '/buy')
from bt_common import CODES, PM, DI, IXc, S36
lots = pd.DataFrame(json.load(open(S + '/buy/lots.json'))['lots']); PK = json.load(open(S + '/buy/picks.json'))['days']
X = pickle.load(open(S + '/buy/bars.pkl', 'rb')); W = X['W']; NOON = X['NOON']
E = json.load(open(S + '/buy2/eval.json')); VA = json.load(open(S + '/buy2/variants.json')); R = E['rules']
ci = {c: i for i, c in enumerate(CODES)}
lots['i'] = lots.c.map(ci); lots['h1'] = lots.d <= '2026-06-04'
cnt = {(d, c): v for d, r in PK.items() for c, v in pd.Series([c for k in S36.KINDS for c in dict.fromkeys(r['g'].get(k) or [])]).value_counts().items()}
lots['ovl'] = [cnt[(d, c)] for d, c in zip(lots.d, lots.c)]
def show(s, mu):
    pr, iv = (mu * lots.p10).sum(), (mu * lots.i10).sum(); b = R[E['best'][str(s)]]
    h1 = (mu * lots.p10)[lots.h1].sum(); h2 = (mu * lots.p10)[~lots.h1].sum()
    print(s, VA[E['best'][str(s)]]['name'][:34], '| mine %.0f %.4f %.0f %.0f | eval %.0f %.4f %.0f %.0f | same %s' % (pr, iv / lots.i10.sum(), h1, h2, b['prof'], b['inv'] / R[E['cur']]['inv'], b['h1'], b['h2'],
          abs(pr - b['prof']) < 1 and abs(h1 - b['h1']) < 1 and abs(iv / lots.i10.sum() - b['inv'] / R[E['cur']]['inv']) < 1e-9))
    return mu
M = {}
M[1] = show(1, np.select([lots.ovl == 3, lots.ovl == 4], [2.0, 1.0], 0.0))
real = lots[lots.how.isin(['d', 'c'])]
def g_score(g, j, Lb=20):
    w = real[(real.k == g) & (real.sj <= j) & (real.sj > j - Lb)]
    return None if len(w) < 5 else w.p10.sum() / w.i10.sum()
sc = {(g, j): g_score(g, j) for g, j in set(zip(lots.k, lots.j))}
M[2] = show(2, np.array([1.0 if sc[(g, j)] is None else (1.0 if sc[(g, j)] > 0 else 0.0) for g, j in zip(lots.k, lots.j)]))
Mm = VA[E['best']['3']]['p']['M']
M[3] = show(3, np.maximum(1, np.round(Mm / lots.buy)) / 10)
LR = np.diff(np.log(PM), axis=1)
def s60(t):
    a = LR[:, t - 61:t - 1]; s = np.nanstd(a, axis=1, ddof=1); s[np.isfinite(a).sum(1) < 48] = np.nan; return s
cut = {}
for j, d in enumerate(W):
    s = s60(DI[d]); cut[j] = (s, np.nanquantile(s, 1 / 3), np.nanquantile(s, 2 / 3))
b4 = [0 if cut[j][0][i] <= cut[j][1] else (1 if cut[j][0][i] <= cut[j][2] else 2) for i, j in zip(lots.i, lots.j)]
M[4] = show(4, np.array([0.0, 1.0, 1.0])[b4])
m2 = np.array([(NOON[i, j] / PM[i, DI[d] - 1] - 1) if np.isfinite(NOON[i, j]) else 0.0 for i, j, d in zip(lots.i, lots.j, lots.d)])
M[5] = show(5, np.select([m2 < 0, m2 < 0.03, m2 < 0.08], [0.0, 2.0, 2.0], 0.0))
keep = np.zeros(len(lots))
for d, g in lots.groupby('d'):
    comp = g.drop_duplicates('c')[['c', 'ovl', 'i']].copy()
    fst = {}
    for k in S36.KINDS:
        for c in dict.fromkeys(PK[d]['g'].get(k) or []): fst.setdefault(c, len(fst))
    comp['first'] = comp.c.map(fst); comp['ind'] = [IXc[i] for i in comp.i]
    comp = comp.sort_values(['ovl', 'first'], ascending=[False, True]); comp['rk'] = comp.groupby('ind').cumcount()
    ok = set(comp.c[comp.rk < 3]); keep[g.index] = [1.0 if c in ok else 0.0 for c in g.c]
M[6] = show(6, keep)
Rd = real.groupby('sj').p10.sum().reindex(range(len(W)), fill_value=0.0); has = real.groupby('sj').size().reindex(range(len(W)), fill_value=0) > 0
md = np.ones(len(W))
for t in range(len(W)):
    a = range(max(0, t - 4), t + 1)
    if has.iloc[list(a)].any(): md[t] = 3.0 if Rd.iloc[list(a)].sum() < 0 else 0.0
M[7] = show(7, md[lots.j.values])
# 다른 씨앗 2만 번(열 장날 묶음) — 지금보다 많이 남긴 몫
rng = np.random.default_rng(77); n = len(W)
dp = lots.groupby('j').p10.sum().reindex(range(n), fill_value=0.0).values
for s, mu in M.items():
    db = (lots.assign(x=mu * lots.p10).groupby('j').x.sum().reindex(range(n), fill_value=0.0)).values
    beat = 0
    for _ in range(20000):
        st = rng.integers(0, n, size=-(-n // 10)); idx = np.concatenate([(np.arange(10) + x) % n for x in st])[:n]
        beat += db[idx].sum() > dp[idx].sum()
    print('beat', s, round(beat / 20000, 4), 'eval', round(R[E['best'][str(s)]]['beat'], 4))
