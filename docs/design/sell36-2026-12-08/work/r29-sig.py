# r29 연습 — 흔들림 사다리 찾기(같은 5만 길 기록에서 셈): 얕은 칸 s1 의 몫 w1(σ) = a + b·(σ−2.9%)/1% (0~1로 자름) · 깊은 칸 = s2 × (2.9%/σ)^g
import sys, json, itertools, numpy as np, importlib.util as U
W = '/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/c0247/sell36/work/'
s_ = U.spec_from_file_location('o', W + 'r29-opt.py'); O = U.module_from_spec(s_); s_.loader.exec_module(O)
def col(tag):
    m, R, D = O.load(tag); F = np.fromfile(W + 'r29-rec-' + tag + '.f.f32', dtype=np.float32).reshape(m['N'], 6).astype(np.float64)
    return m, R, D, F
def table(tagA, tagG):
    mA, RA, DA, F = col(tagA); mG, RG, DG, _ = col(tagG)
    cols = {}
    for i, c in enumerate(mA['cols']):
        if c['fam'] == 'buy': cols[('g00', round(c['s'], 4))] = (RA[:, i], DA[:, i])
    for i, c in enumerate(mG['cols']): cols[(c['fam'], round(c['s'], 4))] = (RG[:, i], DG[:, i])
    return cols, F[:, 0]
if __name__ == '__main__':
    C = json.loads(sys.argv[1]); cols, sig = table(C['A'], C['G']); x = (sig - 0.029) / 0.01
    cmin = C['cmin']; out = []
    for s1 in C['s1']:
        r1, d1 = cols[('g00', s1)]
        for g in C['g']:
            for s2 in C['s2']:
                if (g, s2) not in cols: continue
                r2, d2 = cols[(g, s2)]
                for a in C['a']:
                    for b in C['b']:
                        w = np.clip(a + b * x, 0, 1); r = w * r1 + (1 - w) * r2; c = O.cv(r)
                        if c >= cmin: out.append((r.mean(), c, s1, g, s2, a, b))
    out.sort(key=lambda t: -t[0])
    for t in out[:C.get('top', 12)]: print('mean %.3f cvar5 %.3f | s1 %.2f g %s s2 %.2f a %.2f b %.2f' % (t[0] * 100, t[1] * 100, *t[2:]))
