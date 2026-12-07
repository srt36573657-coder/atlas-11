# r29 연습 — 씨앗 A(20261208)에서 고른 것을 씨앗 B(1048576) 길에서 다시 잼(같은 train · 다른 아무 수)
import sys, json, numpy as np, importlib.util as U
W = '/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/c0247/sell36/work/'
def mod(n, p):
    s = U.spec_from_file_location(n, W + p); m = U.module_from_spec(s); s.loader.exec_module(m); return m
O = mod('o', 'r29-opt.py'); B = mod('b', 'r29-buck.py')
def base(tag):
    m, R, D = O.load(tag); F = B.ftr(tag)
    S = [round(c['s'], 4) for c in m['cols'] if c['fam'] == 'buy']; ids = [i for i, c in enumerate(m['cols']) if c['fam'] == 'buy']
    return S, R[:, ids], D[:, ids], F
SA, RA, DA, FA = base('p2'); SB, RB, DB, FB = base('b1')
common = [s for s in SA if s in SB]; iA = [SA.index(s) for s in common]; iB = [SB.index(s) for s in common]
RA, DA, RB, DB = RA[:, iA], DA[:, iA], RB[:, iB], DB[:, iB]
def rep(name, rA, rB):
    print(name.ljust(22), 'A mean %.2f cvar5 %.2f | B mean %.2f cvar5 %.2f' % (rA.mean() * 100, O.cv(rA) * 100, rB.mean() * 100, O.cv(rB) * 100))
def wv(d):
    w = np.zeros(len(common))
    for s, x in d.items(): w[common.index(round(s, 4))] += x
    return w / w.sum()
for s in (0.08, 0.10, 0.11, 0.12, 0.13):
    k = common.index(s); rep('single %.2f' % s, RA[:, k], RB[:, k])
w, _ = O.lp(RA, -0.105); rep('LP all rungs', RA @ w, RB @ w)
w = wv({0.03: 0.4014, 0.12: 0.5986}); rep('2 rungs 3/12', RA @ w, RB @ w)
w = wv({s / 100: 1 for s in range(3, 15)}); rep('ramp 3-14', RA @ w, RB @ w)
w = wv({0.04: 1, 0.08: 1, 0.12: 1}); rep('thirds 4/8/12', RA @ w, RB @ w)
def sig3(R, F, p):
    x = (F[:, 0] - 0.029) / 0.01; w1 = np.clip(p['a1'] + p['b1'] * x, 0, 1); wm = np.minimum(np.clip(p['a2'] + p['b2'] * x, 0, 1), 1 - w1)
    k = lambda s: common.index(s)
    return w1 * R[:, k(p['s1'])] + wm * R[:, k(p['sm'])] + (1 - w1 - wm) * R[:, k(p['s2'])]
p = {"s1": 0.03, "sm": 0.08, "s2": 0.12, "a1": 0.3, "b1": 0.05, "a2": 0.1, "b2": 0.0}; rep('3 rungs sigma', sig3(RA, FA, p), sig3(RB, FB, p))
for feat, nb in ((0, 2), (0, 4), (5, 4)):
    f = FA[:, feat]; qs = np.quantile(f, np.linspace(0, 1, nb + 1)[1:-1]); lab = np.searchsorted(qs, f)
    w, rA, _ = B.blp(RA, lab, nb, -0.105); labB = np.searchsorted(qs, FB[:, feat])
    rB = (RB * w[labB]).sum(1); rep('bucket f%d x%d' % (feat, nb), rA, rB)
