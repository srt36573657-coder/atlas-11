# 앞 반년에서 고른 규칙을 뒤 반년에 대 보기(그리고 거꾸로) — 고를 때 뒤 반년을 보지 않음
import json, itertools, numpy as np
from bt_common import S
Z = np.load(S + '/buy/days.npz'); F = json.load(open(S + '/buy/fam.json'))
P10, I10, H1 = Z['P10'], Z['I10'], Z['H1']
mc = json.load(open(S + '/buy/mc.json')); rules = mc['rules']
FK = ['A', 'B', 'C', 'D', 'E']
M = np.array([np.array([q // 10 for q in r['q']])[Z['s' + r['fam']]] for r in rules], float)
res = {}
for name, A_, B_ in (('앞 반년에서 고름 → 뒤 반년', H1, ~H1), ('뒤 반년에서 고름 → 앞 반년', ~H1, H1)):
    pa, ia, pb = M[:, A_] @ P10[A_], M[:, A_] @ I10[A_], M[:, B_] @ P10[B_]
    ok = ia <= I10[A_].sum() + 1e-6; ok[mc['cur']] = False
    cand = np.where(ok)[0]; top = cand[np.argsort(-pa[cand])]
    b = int(top[0]); r = rules[b]
    cur_b = P10[B_].sum()
    t10 = top[:10]
    res[name] = {'pick': b, 'fam': r['fam'], 'q': r['q'], 'in': float(pa[b]), 'cur_in': float(P10[A_].sum()), 'out': float(pb[b]), 'cur_out': float(cur_b),
                 'top10_beat': int((pb[t10] > cur_b).sum()), 'top10_out_mean': float(pb[t10].mean())}
    print(name, '| 고른 규칙', r['fam'], F[r['fam']]['names'], r['q'], '| 고른 쪽 %.0f (지금 %.0f) | 대 본 쪽 %.0f (지금 %.0f) | 앞 열 가운데 대 본 쪽에서 이긴 수 %d' % (pa[b], P10[A_].sum(), pb[b], cur_b, (pb[t10] > cur_b).sum()))
json.dump(res, open(S + '/buy/fwd.json', 'w'), ensure_ascii=False)
