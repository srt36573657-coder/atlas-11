# r29 연습 — 세 칸 흔들림 사다리(같은 5만 길 기록에서 셈): 얕은 칸 s1 몫 w1 = a1 + b1·x · 가운데 칸 sm 몫 wm = a2 + b2·x · 깊은 칸 s2 = 나머지 (x = (σ − 2.9%) ÷ 1%)
import sys, json, itertools, numpy as np, importlib.util as U
W = '/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/c0247/sell36/work/'
s_ = U.spec_from_file_location('o', W + 'r29-opt.py'); O = U.module_from_spec(s_); s_.loader.exec_module(O)
def cols_of(tag):
    m, R, D = O.load(tag); F = np.fromfile(W + 'r29-rec-' + tag + '.f.f32', dtype=np.float32).reshape(m['N'], 6).astype(np.float64)
    c = {round(x['s'], 4): (R[:, i], D[:, i]) for i, x in enumerate(m['cols']) if x['fam'] == 'buy'}
    return c, F[:, 0]
def mix(c, sig, p):
    x = (sig - 0.029) / 0.01
    w1 = np.clip(p['a1'] + p['b1'] * x, 0, 1); wm = np.clip(p['a2'] + p['b2'] * x, 0, 1); wm = np.minimum(wm, 1 - w1); w2 = 1 - w1 - wm
    r = w1 * c[p['s1']][0] + wm * c[p['sm']][0] + w2 * c[p['s2']][0]; d = w1 * c[p['s1']][1] + wm * c[p['sm']][1] + w2 * c[p['s2']][1]
    return r, d
if __name__ == '__main__':
    C = json.loads(sys.argv[1]); c, sig = cols_of(C['tag']); out = []
    if C.get('do') == 'eval':
        r, d = mix(c, sig, C['p']); print('EVAL', C['tag'], O.fmt(O.stats(r, d))); sys.exit()
    for s1, sm, s2, a1, b1, a2, b2 in itertools.product(C['s1'], C['sm'], C['s2'], C['a1'], C['b1'], C['a2'], C['b2']):
        p = dict(s1=s1, sm=sm, s2=s2, a1=a1, b1=b1, a2=a2, b2=b2); r, d = mix(c, sig, p); cv = O.cv(r)
        if cv >= C['cmin']: out.append((r.mean(), cv, p))
    out.sort(key=lambda t: -t[0])
    for t in out[:C.get('top', 10)]: print('mean %.3f cvar5 %.3f' % (t[0] * 100, t[1] * 100), json.dumps(t[2]))
