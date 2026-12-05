# 엔진 맞대기 — 장부의 오후 1시 꾀(11/30 ~ 12/04)를 지금 자료로 다시 셈
import json, time, numpy as np
from bt_common import *
Bk = J(REPO + '/reports/atlas11/su21/settle.json')
for d in sorted(Bk['noon']):
    t0 = time.time()
    T = DI[d] - 1
    nw = J(REPO + '/reports/atlas11/su-now/%s/1301.json' % d)
    pp = nw['prices']['p']
    ncol = np.array([float(pp[c]) if isinstance(pp.get(c), (int, float)) and pp[c] > 0 else np.nan for c in CODES])
    g = noon_lists(T, d, ncol)
    want = Bk['noon'][d]['g']
    same = sum(1 for k in S36.KINDS if (g.get(k) or []) == (want.get(k) or []))
    sset = sum(1 for k in S36.KINDS if set(g.get(k) or []) == set(want.get(k) or []))
    diff = [k for k in S36.KINDS if set(g.get(k) or []) != set(want.get(k) or [])]
    pk, pw = pick_need(g, 3), pick_need(want, 3)
    print(d, 'board', nw['prices'].get('board'), 'same order', same, 'same set', sset, 'diff', diff[:6], '| pick3 mine', len(pk), 'book', len(pw), 'common', len(pk & pw), '%.1fs' % (time.time() - t0))
