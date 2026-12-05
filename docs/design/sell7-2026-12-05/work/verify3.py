# 따로 다시 셈 — 칸 하나씩, 때 하나씩 걸어가며 파는 셈(엔진과 다른 짜임)
import json, math, numpy as np
S = '/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad'
Z = np.load(S + '/sell7/path.npz', allow_pickle=True); R = Z['R']; N = Z['n']; I10 = Z['i10']; S60 = Z['s60']
E = json.load(open(S + '/sell7/eval.json')); V = E['v']
T = R.shape[1]; D1 = T // 8
fin = lambda x: x == x
def walk(n_, path, s60, sp):
    k = sp['kind']; peak = 1.0; due_open = None; act = False; legs = []; half_done = False; ext_on = False; ext_end = None
    last_close = None
    def lastc(): return last_close if last_close is not None else 1.0
    for t in range(7, T):
        d, p = divmod(t, 8); v = path[t]
        if p == 0 and due_open is not None and d >= due_open and fin(v):   # 정해진 9시 팔기(88 줄 · 정한 날 · 늘린 끝)
            legs.append(v); return legs if len(legs) == (2 if k in ('half_late', 'half_early') else 1) else legs + [v]
        if not fin(v): continue
        if p == 7: last_close = v
        before_plan = d < n_
        if ext_on:                                                    # 늘린 동안
            if v <= 1.0 or v <= peak * (1 - sp['tr' if k == 'extend' else 't']): legs.append(v); return legs
            peak = max(peak, v)
            continue
        if p == 0 and d >= n_ and due_open is None:                   # 정한 날 9시
            if k == 'extend' and v > 1 + sp['g']:
                ext_on = True; due_open = n_ + sp['e']; peak = max(peak, v); continue
            if k == 'half_late':
                legs.append(v); ext_on = True; due_open = n_ + sp['e']; peak = max(peak, v); continue
            legs.append(v)
            if k == 'half_early' and len(legs) == 1: legs.append(v)
            return legs
        peak = max(peak, v)
        if before_plan:
            if k == 'stop' and sp['mode'] == 'hour' and v <= 1 - sp['s']: return legs + [v]
            if k == 'trail' and peak >= 1 + sp['a'] and v <= peak * (1 - sp['t']): return legs + [v]
            if k == 'even':
                if v >= 1 + sp['a']: act = True
                if act and v <= 1 + sp['b']: return legs + [v]
            if k == 'vol' and sp['mode'] == 'hour' and fin(s60) and v <= 1 - sp['k'] * s60: return legs + [v]
            if k == 'time':
                m = max(1, math.ceil(sp['f_'] * n_))
                if d == m and p == sp['pt'] and m < n_ and v <= 1 + sp['h']: return legs + [v]
            if k == 'half_early' and not half_done and v >= 1 + sp['z']: legs.append(v); half_done = True
            if p == 7 and due_open is None:
                lv = 0.88
                if k == 'stop' and sp['mode'] == 'close': lv = max(lv, 1 - sp['s'])
                if k == 'vol' and sp['mode'] == 'close' and fin(s60): lv = max(lv, 1 - sp['k'] * s60)
                if v <= lv: due_open = d + 1
        if p == 0 and due_open is None and d >= n_: pass
    need = 2 if k in ('half_late', 'half_early') else 1
    while len(legs) < need: legs.append(lastc())
    return legs
def due_fix(n_, path, sp):
    return None
import sys
pick = [int(x) for x in sys.argv[1:]] or ([0] + [i for i in E["top11"][:3]] + [next(x["id"] for x in V if x["spec"]["kind"] == kk) for kk in ("stop", "extend", "half_late", "half_early", "even", "vol")])
for i in pick:
    sp = V[i]['spec']; prof = 0.0
    for n_ in range(len(N)):
        legs = walk(int(N[n_]), R[n_], S60[n_], sp)
        w = 1.0 / len(legs); prof += sum(w * I10[n_] * (x - 1) for x in legs)
    print(i, sp['kind'], V[i]['name'][:40], '| walk %.0f | engine %.0f | same %s' % (prof, V[i]['prof'], abs(prof - V[i]['prof']) < 1))
