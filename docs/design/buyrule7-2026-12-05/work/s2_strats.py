# 일곱 방법 · 설정마다 산 칸별 배수(10주 = 1) — 2시에 알 수 있는 값만 씀
import json, itertools, numpy as np
S = '/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad'
F = np.load(S + '/buy2/lotfeat.npz'); nL = len(F['j'])
j, gi, ovl, m2, s20, s60 = F['j'].astype(int), F['gi'].astype(int), F['ovl'].astype(int), F['m2'], F['s20'], F['s60']
buy, p10, i10, sj, real = F['buy'], F['p10'], F['i10'], F['sj'].astype(int), F['real'].astype(bool)
assert np.all(np.diff(j) >= 0), '날 차례'
nW = 244; Q = (0, 1, 2, 3)
V = []   # {'s': 방법 번호, 'name': 쉬운 이름, 'p': 설정, 'm': 칸별 배수}
def add(s, name, p, m): V.append({'s': s, 'name': name, 'p': p, 'm': np.asarray(m, float)})
def qn(x): return f'{int(round(x * 10))}주'
# 1) 꾀가 많이 겹칠수록 — 겹친 꾀 셋 · 넷 · 다섯 넘게
b1 = np.select([ovl == 3, ovl == 4], [0, 1], 2)
for q in itertools.product(Q, repeat=3):
    add(1, f'꾀 셋 {qn(q[0])} · 넷 {qn(q[1])} · 다섯 넘게 {qn(q[2])}', {'q': q}, np.array(q, float)[b1])
# 2) 요즘 잘 맞힌 꾀를 더 믿기 — 꾀마다 지난 L 장날 안에 판 칸의 만 원당 남은 돈(오늘 9시까지 판 것만 · 다섯 칸 넘게)
def score(Lb):
    sc = np.full((36, nW), np.nan)
    for g in range(36):
        w = (gi == g) & real
        sjs, pp, ii = sj[w], p10[w], i10[w]
        for t in range(nW):
            k = (sjs <= t) & (sjs > t - Lb)
            if k.sum() >= 5: sc[g, t] = pp[k].sum() / ii[k].sum()
    return sc
for Lb in (20, 60, 120):
    sc = score(Lb); s_l = sc[gi, j]
    for qp, qneg in itertools.product((1, 2, 3), (0, 1)):
        m = np.where(np.isnan(s_l), 1.0, np.where(s_l > 0, qp, qneg))
        add(2, f'지난 {Lb} 장날 남긴 꾀 {qn(qp)} · 잃은 꾀 {qn(qneg)}', {'L': Lb, 'pos': qp, 'neg': qneg}, m)
    rk = np.full((36, nW), np.nan)
    for t in range(nW):
        ok = np.where(np.isfinite(sc[:, t]))[0]
        if len(ok) >= 3:
            o = ok[np.argsort(-sc[ok, t], kind='stable')]; n3 = len(o) / 3
            for r_, g in enumerate(o): rk[g, t] = 3 if r_ < n3 else (1 if r_ < 2 * n3 else 0)
    r_l = rk[gi, j]
    add(2, f'지난 {Lb} 장날 앞 셋째 꾀 30주 · 가운데 10주 · 뒤 셋째 0주', {'L': Lb, 'rank': True}, np.where(np.isnan(r_l), 1.0, r_l))
# 3) 주 수 대신 같은 돈 — 산 돈이 지금보다 많지 않게 맞춤(1주 아래는 1주)
CUR = i10.sum()
def fit(fn):
    lo, hi = 1e3, 1e8
    for _ in range(80):
        mid = (lo + hi) / 2
        if (fn(mid) * buy).sum() <= CUR: lo = mid
        else: hi = mid
    sh = fn(lo); return sh / 10.0, lo
nl = np.zeros(nL)
for t in range(nW):
    w = j == t
    if w.any():
        ci = F['ci'][w].astype(int); u, cnt = np.unique(ci, return_counts=True); mp = dict(zip(u, cnt)); nl[w] = [mp[c] for c in ci]
m, M = fit(lambda M: np.maximum(1, np.round(M / buy))); add(3, f'칸마다 같은 돈(약 {M / 1e4:.0f}만 원)', {'per': 'lot', 'M': M}, m)
m, M = fit(lambda M: np.maximum(1, np.round(M / (nl * buy)))); add(3, f'회사마다 같은 돈(약 {M / 1e4:.0f}만 원)', {'per': 'company', 'M': M}, m)
# 4) 많이 흔들리는 회사는 덜 — 지난 60 장날 흔들림이 365곳 가운데 낮은 셋째 · 가운데 · 높은 셋째
b4 = np.select([s60 <= F['s60q1'], s60 <= F['s60q2']], [0, 1], 2)
for q in itertools.product(Q, repeat=3):
    add(4, f'흔들림 낮음 {qn(q[0])} · 가운데 {qn(q[1])} · 높음 {qn(q[2])}', {'q': q}, np.array(q, float)[b4])
for N, sg in ((20, s20), (60, s60)):
    m, M = fit(lambda M, sg=sg: np.maximum(1, np.round(M * 0.03 / (sg * buy)))); add(4, f'흔들림에 거꾸로 맞춘 돈(지난 {N} 장날)', {'inv': N, 'M': M}, m)
# 5) 2시에 그 회사가 내려 있을 때 — 어제 종가에서 2시까지: 내림 · 0 ~ 3 · 3 ~ 8 · 8 넘게 오름(100원당)
b5 = np.select([m2 < 0, m2 < 0.03, m2 < 0.08], [0, 1, 2], 3)
for q in itertools.product(Q, repeat=4):
    add(5, f'2시 내림 {qn(q[0])} · 조금 오름 {qn(q[1])} · 오름 {qn(q[2])} · 크게 오름 {qn(q[3])}', {'q': q}, np.array(q, float)[b5])
# 6) 한 업종에 몰리지 않게 — 그날 고른 회사를 겹친 꾀 많은 차례로 업종마다 C 곳까지
rank6 = np.zeros(nL); nind = np.zeros(nL)
for t in range(nW):
    w = np.where(j == t)[0]
    if not len(w): continue
    comp = {}
    for n in w: comp.setdefault(int(F['ci'][n]), (-ovl[n], F['first'][n], int(F['ind'][n])))
    order = sorted(comp, key=lambda c: comp[c][:2]); seen, rk_, cnt = {}, {}, {}
    for c in order: ind = comp[c][2]; rk_[c] = seen.get(ind, 0); seen[ind] = rk_[c] + 1
    for n in w: c = int(F['ci'][n]); rank6[n] = rk_[c]; nind[n] = seen[comp[c][2]]
for C in (1, 2, 3):
    for keep in (1, 2):
        add(6, f'업종마다 {C}곳까지 · 남은 곳 {qn(keep)}', {'cap': C, 'keep': keep}, np.where(rank6 < C, keep, 0.0))
for T in (3, 4):
    add(6, f'고른 회사가 {T}곳 넘게 몰린 업종은 안 삼', {'crowd': T}, np.where(nind >= T, 0.0, 1.0))
# 7) 장부 흐름 — 지금 규칙으로 판 칸들이 날마다 남긴 돈(그날 9시에 판 것까지)
R = np.zeros(nW); has = np.zeros(nW, bool)
for t_, pp, rl in zip(sj, p10, real):
    if rl: R[t_] += pp; has[t_] = True
for Wn in (5, 10, 20):
    st = np.zeros(nW, int)   # 1 남김 · -1 잃음 · 0 모름
    for t in range(nW):
        a = slice(max(0, t - Wn + 1), t + 1)
        if has[a].any(): st[t] = 1 if R[a].sum() >= 0 else -1
    for qneg, qp in itertools.product(Q, Q):
        md = np.where(st < 0, qneg, np.where(st > 0, qp, 1)).astype(float)
        add(7, f'지난 {Wn} 장날 잃었으면 {qn(qneg)} · 남겼으면 {qn(qp)}', {'W': Wn, 'neg': qneg, 'pos': qp}, md[j])
for T in (2, 3):
    st = np.zeros(nW, int); seq = []
    for t in range(nW):
        if has[t]: seq.append(np.sign(R[t]))
        if len(seq) >= T and all(x < 0 for x in seq[-T:]): st[t] = -1
        elif len(seq) >= T and all(x > 0 for x in seq[-T:]): st[t] = 1
    for qneg, qp in itertools.product(Q, Q):
        md = np.where(st < 0, qneg, np.where(st > 0, qp, 1)).astype(float)
        add(7, f'{T}번 잇달아 잃었으면 {qn(qneg)} · 남겼으면 {qn(qp)}', {'T': T, 'neg': qneg, 'pos': qp}, md[j])
# 같은 배수는 하나로 · 지금 규칙(모두 1)은 따로
uniq, seen = [], set()
for v in V:
    key = np.round(v['m'], 6).tobytes()
    if key in seen: continue
    seen.add(key); uniq.append(v)
cur = [n for n, v in enumerate(uniq) if np.allclose(v['m'], 1)]
print('variants', len(V), 'unique', len(uniq), 'current-like', cur, {s: sum(1 for v in uniq if v['s'] == s) for s in range(1, 8)})
Mx = np.array([v['m'] for v in uniq], np.float32)
np.save(S + '/buy2/mult.npy', Mx)
json.dump([{'id': n, 's': v['s'], 'name': v['name'], 'p': {k: (list(x) if isinstance(x, tuple) else x) for k, x in v['p'].items()}} for n, v in enumerate(uniq)], open(S + '/buy2/variants.json', 'w'), ensure_ascii=False)
print('money check', [round((Mx[n] * i10).sum() / CUR, 4) for n, v in enumerate(uniq) if v['s'] in (3,) or 'inv' in v['p']])
