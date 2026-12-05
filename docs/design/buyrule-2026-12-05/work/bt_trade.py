# 사고팔기 흉내 — 지금 규칙 그대로(꾀마다 10주 · 2시 59분 값에 삼 · 정한 날 9시 시초가 · 종가가 산 값 88% 아래면 다음 장날 9시)
import json, pickle, numpy as np, warnings
warnings.filterwarnings('ignore')
from bt_common import *
SELL_DAYS = {'g01': 4, 'g02': 6, 'g03': 6, 'g04': 4, 'g05': 3, 'g06': 6, 'g07': 4, 'g08': 4, 'g09': 7, 'g10': 7, 'g11': 5, 'g12': 6, 'g13': 4, 'g14': 6, 'g15': 5, 'g16': 9, 'g17': 4, 'g18': 5,
             'g19': 4, 'g20': 4, 'g21': 3, 'g22': 7, 'g23': 8, 'g24': 8, 'g25': 5, 'g26': 4, 'g27': 7, 'g28': 4, 'g29': 4, 'g30': 3, 'g31': 4, 'g32': 4, 'g33': 4, 'g34': 6, 'g35': 5, 'g36': 6}
CUT = 88
X = pickle.load(open(S + '/buy/bars.pkl', 'rb')); W = X['W']; P3, OPN, YC = X['P3'], X['OPN'], X['YC']
PK = json.load(open(S + '/buy/picks.json'))['days']
CI = {c: i for i, c in enumerate(CODES)}
fin = lambda v: v is not None and np.isfinite(v) and v > 0
def sell_one(i, j0, buy, n):
    due, lastD, lastV, lastK = None, j0, None, 0
    v0 = YC[i, j0]
    if fin(v0):
        lastV = v0
        if v0 * 100 <= buy * CUT: due = 'c'
    for k in range(1, len(W) - j0):
        t = j0 + k
        if not due and k >= n: due = 'd'
        if due and fin(OPN[i, t]): return due, t, OPN[i, t], k
        v = YC[i, t]
        if not fin(v): continue
        lastD, lastV, lastK = t, v, k
        if not due and v * 100 <= buy * CUT: due = 'c'
    return 'h', lastD, (lastV if lastV is not None else buy), lastK
lots = []
miss = 0
COV = np.isfinite(X['NOON']).mean(axis=0)
SKIP = [W[j] for j in range(len(W)) if COV[j] < 0.8]   # 2시 값을 80% 넘게 못 받은 날은 고르지 않음(su21.py NCOL 과 같음)
for j, d in enumerate(W):
    if COV[j] < 0.8: continue
    r = PK[d]; ok = set(r['pick'])
    for k in S36.KINDS:
        for c in dict.fromkeys(r['g'].get(k) or []):
            if c not in ok: continue
            i = CI[c]
            buy, at = (P3[i, j], '14:59') if fin(P3[i, j]) else (YC[i, j], '15:30')
            if not fin(buy): miss += 1; continue
            how, t, sp, held = sell_one(i, j, buy, SELL_DAYS[k])
            lots.append({'j': j, 'd': d, 'k': k, 'c': c, 'buy': float(buy), 'at': at, 'how': how, 'sj': int(t), 'sell': float(sp), 'held': int(held)})
fee, tax = 0.00015, lambda sd: 0.0015 if sd < '2026-01-01' else 0.0020
for L in lots:
    L['p10'] = 10 * (L['sell'] - L['buy']); L['i10'] = 10 * L['buy']
    sd = W[L['sj']]
    L['p10c'] = 10 * (L['sell'] * (1 - fee - tax(sd)) - L['buy'] * (1 + fee))
json.dump({'lots': lots, 'miss': miss, 'skip': SKIP}, open(S + '/buy/lots.json', 'w'), ensure_ascii=False)
P = np.array([L['p10'] for L in lots]); I = np.array([L['i10'] for L in lots]); Pc = np.array([L['p10c'] for L in lots])
hows = {h: sum(1 for L in lots if L['how'] == h) for h in 'dch'}
print('skip', SKIP, 'lots', len(lots), 'miss', miss, 'hows', hows, 'at1459', sum(1 for L in lots if L['at'] == '14:59'))
print('total profit(won)', round(P.sum()), 'invest', round(I.sum()), 'per 10k', round(P.sum() / I.sum() * 1e4, 1), '| with costs', round(Pc.sum()), round(Pc.sum() / I.sum() * 1e4, 1))
print('win lots', round(np.mean(P > 0), 3), 'mean held', round(np.mean([L['held'] for L in lots]), 2))
