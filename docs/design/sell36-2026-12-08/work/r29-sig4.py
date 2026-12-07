# r29 연습 — 세 칸 흔들림 사다리 + 차분한 회사만 깊은 칸을 더 깊게(같은 5만 길 · 씨앗 A 기록 p2 · p3)
#   깊은 칸 깊이 = s2 × (2.9%/σ)^g (σ < 2.9% 일 때만 · 4배까지) · 얕은 칸 s1 몫 a1 + b1·x · 가운데 칸 sm 몫 a2 + b2·x · x = (σ − 2.9%) ÷ 1%
import sys, json, itertools, numpy as np, importlib.util as U
W = '/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/c0247/sell36/work/'
s_ = U.spec_from_file_location('o', W + 'r29-opt.py'); O = U.module_from_spec(s_); s_.loader.exec_module(O)
m2, R2, D2 = O.load('p2'); m3, R3, D3 = O.load('p3')
sig = np.fromfile(W + 'r29-rec-p3.f.f32', dtype=np.float32).reshape(50000, 6)[:, 0].astype(np.float64)
col = {('g00', round(c['s'], 4)): (R2[:, i], D2[:, i]) for i, c in enumerate(m2['cols']) if c['fam'] == 'buy'}
col.update({(c['fam'], round(c['s'], 4)): (R3[:, i], D3[:, i]) for i, c in enumerate(m3['cols'])})
calm = sig < 0.029; x = (sig - 0.029) / 0.01
def mix(p):
    w1 = np.clip(p['a1'] + p['b1'] * x, 0, 1); wm = np.minimum(np.clip(p['a2'] + p['b2'] * x, 0, 1), 1 - w1); w2 = 1 - w1 - wm
    deep = np.where(calm, col[(p['g'], p['s2'])][0], col[('g00', p['s2'])][0]); deepd = np.where(calm, col[(p['g'], p['s2'])][1], col[('g00', p['s2'])][1])
    return w1 * col[('g00', p['s1'])][0] + wm * col[('g00', p['sm'])][0] + w2 * deep, w1 * col[('g00', p['s1'])][1] + wm * col[('g00', p['sm'])][1] + w2 * deepd
C = json.loads(sys.argv[1])
if C.get('do') == 'eval':
    r, d = mix(C['p']); print('EVAL', O.fmt(O.stats(r, d))); sys.exit()
out = []
for g, s1, sm, s2, a1, b1, a2, b2 in itertools.product(C['g'], C['s1'], C['sm'], C['s2'], C['a1'], C['b1'], C['a2'], C['b2']):
    p = dict(g=g, s1=s1, sm=sm, s2=s2, a1=a1, b1=b1, a2=a2, b2=b2); r, d = mix(p); c = O.cv(r)
    if c >= C['cmin']: out.append((r.mean(), c, p))
out.sort(key=lambda t: -t[0])
for t in out[:C.get('top', 10)]: print('mean %.3f cvar5 %.3f' % (t[0] * 100, t[1] * 100), json.dumps(t[2]))
