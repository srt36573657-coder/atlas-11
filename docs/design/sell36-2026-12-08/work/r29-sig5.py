# r29 연습 — 무리 사다리(같은 5만 길 기록에서 셈): 얕은 무리 · 가운데 무리 · 깊은 무리, 무리 안 칸은 1프로 간격 같은 몫
#   얕은 몫 w1 = a1 + b1·x · 가운데 몫 wm = a2 + b2·x · 깊은 몫 = 나머지 · x = (σ − 2.9%) ÷ 1%
import sys, json, itertools, numpy as np, importlib.util as U
W = '/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/c0247/sell36/work/'
s_ = U.spec_from_file_location('o', W + 'r29-opt.py'); O = U.module_from_spec(s_); s_.loader.exec_module(O)
def ready(tag):
    m, R, D = O.load(tag); sig = np.fromfile(W + 'r29-rec-' + tag + '.f.f32', dtype=np.float32).reshape(m['N'], 6)[:, 0].astype(np.float64)
    col = {round(c['s'], 4): (R[:, i], D[:, i]) for i, c in enumerate(m['cols']) if c['fam'] == 'buy'}
    return col, (sig - 0.029) / 0.01
def grp(col, G):
    return np.mean([col[round(s, 4)][0] for s in G], 0), np.mean([col[round(s, 4)][1] for s in G], 0)
def mix(col, x, p, cache={}):
    k1, km, kd = tuple(p['G1']), tuple(p['Gm']), tuple(p['Gd'])
    for k in (k1, km, kd):
        if (id(col), k) not in cache: cache[(id(col), k)] = grp(col, k)
    (r1, d1), (rm, dm), (rd, dd) = cache[(id(col), k1)], cache[(id(col), km)], cache[(id(col), kd)]
    w1 = np.clip(p['a1'] + p['b1'] * x, 0, 1); wm = np.minimum(np.clip(p['a2'] + p['b2'] * x, 0, 1), 1 - w1); wd = 1 - w1 - wm
    return w1 * r1 + wm * rm + wd * rd, w1 * d1 + wm * dm + wd * dd
if __name__ == '__main__':
    C = json.loads(sys.argv[1]); col, x = ready(C['tag'])
    if C.get('do') == 'eval':
        r, d = mix(col, x, C['p']); print('EVAL', C['tag'], O.fmt(O.stats(r, d))); sys.exit()
    out = []
    for G1, Gm, Gd, a1, b1, a2, b2 in itertools.product(C['G1'], C['Gm'], C['Gd'], C['a1'], C['b1'], C['a2'], C['b2']):
        p = dict(G1=G1, Gm=Gm, Gd=Gd, a1=a1, b1=b1, a2=a2, b2=b2); r, d = mix(col, x, p); c = O.cv(r)
        if c >= C['cmin']: out.append((r.mean(), c, p))
    out.sort(key=lambda t: -t[0])
    for t in out[:C.get('top', 10)]: print('mean %.3f cvar5 %.3f' % (t[0] * 100, t[1] * 100), json.dumps(t[2]))
