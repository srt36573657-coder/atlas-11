# 주문 1205-1651 — 오르면 더 사기(회사마다 10주 → 다시 고르고 값이 오르면 5주 더) · 셈 바탕
#   값 = 회사 × 장날 × 하루 여덟 때(0 9시 시초가 · 1 ~ 5 = 10 · 11 · 12 · 13 · 14시 · 6 = 2시 59분 · 7 = 종가) — 주문 1205-1609 sv_build.py 와 같은 값
#   고름 = 주문 1205-1326 picks.json(그날 오후 2시 값으로 꾀 셋 넘게 겹친 회사) · 2시 값을 80% 넘게 못 받은 날은 고르지 않음(1326 과 같음)
#   지금 규칙 = 1326 lots.json(꾀마다 10주 · 정한 날 9시 · 88원 줄) — 날마다 그날 끝 값으로 다시 센 늘고 준 돈(아래 셈과 같은 잣대)
import json, gzip, pickle, datetime as dt, numpy as np, warnings, sys
warnings.filterwarnings('ignore')
S = '/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad'
sys.path.insert(0, S + '/buy')
from bt_common import CODES  # noqa: E402
X = pickle.load(open(S + '/buy/bars.pkl', 'rb')); W = X['W']; nW = len(W); nC = len(CODES)
H = json.load(gzip.open(S + '/buy/hour-1y.json.gz', 'rt', encoding='utf-8'))
pos = lambda v: v if isinstance(v, (int, float)) and v > 0 else np.nan
WI = {d: t for t, d in enumerate(W)}
PX = np.full((nC, nW, 8), np.nan, np.float64)
for i, c in enumerate(CODES):
    x = H['items'].get(c)
    if not x: continue
    h = x['h']
    for n, t in enumerate(h['t']):
        w = dt.datetime.utcfromtimestamp(t + h['off']); d, hm = w.strftime('%Y-%m-%d'), w.strftime('%H:%M')
        if d not in WI: continue
        col = {'09:00': 1, '10:00': 2, '11:00': 3, '12:00': 4, '13:00': 5, '14:00': 6}.get(hm)
        if col is None: continue
        PX[i, WI[d], col] = pos(h['c'][n])
        if hm == '09:00': PX[i, WI[d], 0] = pos(h['o'][n])
PX[:, :, 0] = np.where(np.isfinite(X['OPN']), X['OPN'], PX[:, :, 0])
PX[:, :, 6] = X['P3']; PX[:, :, 7] = X['YC']
# 1609 path.npz 와 같은 값인지 — 산 칸마다 산 날 종가 · 다음 날 여덟 때
P = np.load(S + '/sell7/path.npz'); L = json.load(open(S + '/buy/lots.json'))['lots']; CI = {c: i for i, c in enumerate(CODES)}
bad = 0
for n in range(0, len(L), 97):
    x = L[n]; i, j = CI[x['c']], x['j']
    a = PX[i, j:j + 27, :].reshape(-1) / x['buy']; b = P['R'][n][:a.size]
    a = a.copy(); a[:7] = np.nan
    if not np.array_equal(np.isfinite(a), np.isfinite(b)) or np.nanmax(np.abs(np.nan_to_num(a) - np.nan_to_num(b))) > 1e-12: bad += 1
print('PX vs path.npz sample mismatch', bad)
PK = json.load(open(S + '/buy/picks.json'))['days']
COV = np.isfinite(X['NOON']).mean(axis=0)
SKIP = np.array([COV[j] < 0.8 for j in range(nW)])
PICK = np.zeros((nC, nW), bool)
for j, d in enumerate(W):
    if SKIP[j]: continue
    for c in PK[d]['pick']: PICK[CI[c], j] = True
# 지금 규칙 날마다 늘고 준 돈(그날 끝) — 산 날 = 10 × (그날 종가 − 산 값) · 그 뒤 = 10 × (종가 − 앞 종가) · 판 날(9시) = 10 × (판 값 − 앞 종가) · 종가가 빈 날은 앞 값
YCf = X['YC'].copy()
for t in range(1, nW): YCf[:, t] = np.where(np.isfinite(YCf[:, t]), YCf[:, t], YCf[:, t - 1])
fee, tax = 0.00015, lambda t: 0.0015 if W[t] < '2026-01-01' else 0.0020
base = np.zeros(nW); baseC = np.zeros(nW); cap = np.zeros(nW); bigs = 0; tot = 0.0
for x in L:
    i, j, sj, buy, sell, how = CI[x['c']], x['j'], x['sj'], x['buy'], x['sell'], x['how']
    q = 10; prev = buy
    end = sj if how != 'h' else nW - 1
    for t in range(j, nW):
        if how != 'h' and t == sj:
            base[t] += q * (sell - prev); baseC[t] += q * (sell * (1 - fee - tax(t)) - prev); break
        v = YCf[i, t] if np.isfinite(YCf[i, t]) else prev
        last = how == 'h' and t == nW - 1
        if last: v = sell                                  # 들고 있음 = 1326 장부의 가장 늦은 값(수수료 · 세금은 그 값에 판다고 쳐서 뺌 — 1326 p10c 와 같음)
        base[t] += q * (v - prev); baseC[t] += q * (v - prev) - (q * buy * fee if t == j else 0) - (q * v * (fee + tax(t)) if last else 0)
        cap[t] += q * buy
        prev = v
        if how == 'h' and t == nW - 1: break
    tot += x['p10']
    if sell * 100 < buy * 90: bigs += 1
print('base total', round(base.sum()), 'lots p10 sum', round(tot), 'diff', round(base.sum() - tot, 4), '| with cost', round(baseC.sum()), 'p10c', round(sum(x['p10c'] for x in L)))
print('base peak cap', round(cap.max()), 'big lots', bigs, 'of', len(L))
np.savez(S + '/pyr/data.npz', PX=PX, PICK=PICK, SKIP=SKIP, base=base, baseC=baseC, cap=cap, YCf=YCf)
json.dump({'W': W, 'codes': CODES}, open(S + '/pyr/meta.json', 'w'))
print('picks', int(PICK.sum()), 'company-days · companies ever picked', int(PICK.any(axis=1).sum()), 'skip days', [W[j] for j in np.where(SKIP)[0]])
