# 주문 1205-1609 — 산 칸마다 산 뒤 값 길(하루 여덟 때) · 꾀마다 정한 날
#   때 = 0 9시 시초가(9시 막대 첫 값 · 없으면 1일 시가) · 1 ~ 5 = 10 · 11 · 12 · 13 · 14시(그 앞 한 시간 막대 마지막 값) · 6 = 2시 59분(14시 막대 마지막 값) · 7 = 종가(야후 1일)
import json, gzip, pickle, datetime as dt, numpy as np, warnings
warnings.filterwarnings('ignore')
S = '/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad'
import sys; sys.path.insert(0, S + '/buy')
from bt_common import CODES, S36
X = pickle.load(open(S + '/buy/bars.pkl', 'rb')); W = X['W']; nW = len(W)
H = json.load(gzip.open(S + '/buy/hour-1y.json.gz', 'rt', encoding='utf-8'))
pos = lambda v: v if isinstance(v, (int, float)) and v > 0 else np.nan
WI = {d: t for t, d in enumerate(W)}
PX = np.full((len(CODES), nW, 8), np.nan, np.float64)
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
PX[:, :, 0] = np.where(np.isfinite(X['OPN']), X['OPN'], PX[:, :, 0])     # 1326 과 같은 9시 시초가(9시 막대 첫 값 · 없으면 1일 시가)
PX[:, :, 6] = X['P3']; PX[:, :, 7] = X['YC']                             # 1326 과 같은 2시 59분 · 종가
SD = {'g01': 4, 'g02': 6, 'g03': 6, 'g04': 4, 'g05': 3, 'g06': 6, 'g07': 4, 'g08': 4, 'g09': 7, 'g10': 7, 'g11': 5, 'g12': 6, 'g13': 4, 'g14': 6, 'g15': 5, 'g16': 9, 'g17': 4, 'g18': 5,
      'g19': 4, 'g20': 4, 'g21': 3, 'g22': 7, 'g23': 8, 'g24': 8, 'g25': 5, 'g26': 4, 'g27': 7, 'g28': 4, 'g29': 4, 'g30': 3, 'g31': 4, 'g32': 4, 'g33': 4, 'g34': 6, 'g35': 5, 'g36': 6}
L = json.load(open(S + '/buy/lots.json'))['lots']; F = np.load(S + '/buy2/lotfeat.npz')
CI = {c: i for i, c in enumerate(CODES)}
D = 26                                   # 산 날 뒤 26 장날까지
nL, T = len(L), (D + 1) * 8
R = np.full((nL, T), np.nan, np.float64)
for n, x in enumerate(L):
    i, j = CI[x['c']], x['j']
    seg = PX[i, j:j + D + 1, :] / x['buy']
    flat = np.full((D + 1) * 8, np.nan); flat[:seg.size] = seg.reshape(-1)
    flat[:7] = np.nan                    # 산 날은 종가만(2시 59분에 삼)
    R[n] = flat
lot = {'j': np.array([x['j'] for x in L]), 'n': np.array([SD[x['k']] for x in L]), 'buy': np.array([x['buy'] for x in L]), 'i10': np.array([x['i10'] for x in L]),
       'p10': np.array([x['p10'] for x in L]), 'sj': np.array([x['sj'] for x in L]), 'how': np.array([x['how'] for x in L]), 'sell': np.array([x['sell'] for x in L]),
       's60': F['s60'], 'nW': np.array([nW]), 'gi': F['gi']}
np.savez(S + '/sell7/path.npz', R=R, **lot)
print('lots', nL, 'T', T, 'finite share', round(float(np.isfinite(R).mean()), 3), 'hourly finite', round(float(np.isfinite(PX[:, :, 1:6]).mean()), 3))
