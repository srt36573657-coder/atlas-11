# 지난 1년 장날마다 오후 2시 값으로 꾀 서른하나를 다시 셈 → 꾀 셋 넘게 겹친 회사(su21.py 낮 꾀 · su21_settle.mjs pick5 와 같은 법)
import json, pickle, time, numpy as np
from bt_common import *
X = pickle.load(open(S + '/buy/bars.pkl', 'rb'))
out = {}
t0 = time.time()
for j, d in enumerate(X['W']):
    g = noon_lists(DI[d] - 1, d, X['NOON'][:, j])
    out[d] = {'g': {k: v for k, v in g.items() if v}, 'pick': sorted(pick_need(g, 3))}
json.dump({'rule': S36.RULE_ID, 'need': 3, 'days': out}, open(S + '/buy/picks.json', 'w'), ensure_ascii=False)
n = [len(v['pick']) for v in out.values()]
print('days', len(out), 'pick per day mean', round(np.mean(n), 2), 'min', min(n), 'max', max(n), 'zero days', sum(1 for x in n if x == 0), '%.0fs' % (time.time() - t0))
