# 규칙 후보 · 여러 번 흉내 내 보기 10만 번(날을 열 장날 묶음으로 다시 뽑음) · 소거법 · 시점 밀기 검사
import json, itertools, time, numpy as np
from bt_common import S
Z = np.load(S + '/buy/days.npz'); F = json.load(open(S + '/buy/fam.json'))
P10, I10, P10c, N, H1 = Z['P10'], Z['I10'], Z['P10c'], Z['N'], Z['H1']
nW = len(P10); FK = ['A', 'B', 'C', 'D', 'E']
SV = {k: Z['s' + k] for k in FK}
NS = {k: len(F[k]['names']) for k in FK}
GRID = (0, 1, 2, 3)            # 0주 · 10주 · 20주 · 30주(꾀마다)
NB, BLK, SEED = 100_000, 10, 1326
# 1) 규칙 — 갈래마다 상태마다 몇 주 · 날마다 같은 규칙은 하나로(쉬운 갈래 먼저 남김)
rules, seen = [], {}
for k in FK:
    for q in itertools.product(GRID, repeat=NS[k]):
        mult = np.array(q)[SV[k]]
        key = mult.tobytes()
        if key in seen: continue
        seen[key] = len(rules); rules.append({'fam': k, 'q': [10 * x for x in q], 'mult': mult})
R = len(rules); M = np.array([r['mult'] for r in rules], float)          # 규칙 × 날
cur = next(i for i, r in enumerate(rules) if np.all(r['mult'] == 1))
print('rules', R, {k: sum(1 for r in rules if r['fam'] == k) for k in FK}, 'current id', cur)
prof, inv, profc = M @ P10, M @ I10, M @ P10c
ph1, ph2 = M[:, H1] @ P10[H1], M[:, ~H1] @ P10[~H1]
bdays = ((M > 0) & (N > 0)).sum(1)
adv_day = (M - 1) * P10                                                   # 날마다 지금보다 더 남긴 돈
top5 = np.sort(adv_day, axis=1)[:, -5:].clip(min=0).sum(1)
adv_wo5 = (prof - prof[cur]) - top5
# 2) 10만 번 — 열 장날 묶음 다시 뽑기(둥글게 이어 붙임) → 날마다 뽑힌 수
t0 = time.time(); rng = np.random.default_rng(SEED)
nblk = -(-nW // BLK)
C = np.zeros((NB, nW), np.float32)
for b0 in range(0, NB, 10_000):
    st = rng.integers(0, nW, size=(min(10_000, NB - b0), nblk))
    idx = ((st[:, :, None] + np.arange(BLK)[None, None, :]) % nW).reshape(st.shape[0], -1)[:, :nW]
    for r_, row in enumerate(idx): C[b0 + r_] = np.bincount(row, minlength=nW)
print('bootstrap counts %.1fs' % (time.time() - t0))
CP = C * P10[None, :].astype(np.float32); CI = C * I10[None, :].astype(np.float32)
mc = {x: np.zeros(R) for x in ('mean', 'p5', 'p25', 'p50', 'p75', 'p95', 'beat', 'pos', 'imean', 'beat_pm')}
curb = CP.sum(1); curi = CI.sum(1)
for a in range(0, R, 256):
    Mm = M[a:a + 256].T.astype(np.float32)                                # 날 × 규칙
    pb = CP @ Mm; ib = CI @ Mm
    q = np.percentile(pb, [5, 25, 50, 75, 95], axis=0)
    for n_, v in zip(('p5', 'p25', 'p50', 'p75', 'p95'), q): mc[n_][a:a + 256] = v
    mc['mean'][a:a + 256] = pb.mean(0); mc['imean'][a:a + 256] = ib.mean(0)
    mc['beat'][a:a + 256] = (pb > curb[:, None]).mean(0); mc['pos'][a:a + 256] = (pb > 0).mean(0)
    with np.errstate(invalid='ignore', divide='ignore'):
        mc['beat_pm'][a:a + 256] = (pb / ib > (curb / curi)[:, None]).mean(0)
print('mc %.1fs' % (time.time() - t0))
# 3) 소거법
alive = np.ones(R, bool); alive[cur] = False
steps = [('지금 규칙 빼고 모든 규칙', alive.copy())]
def cut(name, ok):
    global alive
    alive = alive & ok; steps.append((name, alive.copy()))
cut('1. 1년 동안 산 돈이 지금보다 많지 않음', inv <= inv[cur] + 1e-6)
cut('2. 1년 동안 지금보다 많이 남김', prof > prof[cur])
cut('3. 앞 반년 · 뒤 반년 모두 지금보다 많이 남김', (ph1 > ph1[cur]) & (ph2 > ph2[cur]))
cut('4. 10만 번 가운데 9만 5천 번 넘게 지금보다 많이 남김', mc['beat'] >= 0.95)
cut('5. 가장 좋았던 날 다섯을 빼도 지금보다 많이 남김', adv_wo5 > 0)
cut('6. 1년에 60 장날 넘게 삼', bdays >= 60)
cut('7. 수수료 · 세금을 빼도 지금보다 많이 남김', profc > profc[cur])
surv = np.where(alive)[0]
order = surv[np.lexsort((-mc['beat'][surv], -mc['p50'][surv]))]
best = int(order[0]) if len(order) else None
for name, a in steps: print('%-40s %5d' % (name, a.sum()))
# 4) 시점 밀기 — 상태를 20 장날 넘게 밀어 엉뚱한 날에 붙여도 이만큼 나오나(소거 1 · 2 · 3 · 5 · 6 · 7 을 같은 법으로)
def best_adv(Msh, only=None):
    p = Msh @ P10; i_ = Msh @ I10; pc = Msh @ P10c
    a1, a2 = Msh[:, H1] @ P10[H1], Msh[:, ~H1] @ P10[~H1]
    ad = (Msh - 1) * P10; t5 = np.sort(ad, axis=1)[:, -5:].clip(min=0).sum(1)
    ok = (i_ <= I10.sum() + 1e-6) & (p > P10.sum()) & (a1 > P10[H1].sum()) & (a2 > P10[~H1].sum()) & ((p - P10.sum()) - t5 > 0) & (((Msh > 0) & (N > 0)).sum(1) >= 60) & (pc > P10c.sum())
    ok[cur] = False
    if only is not None: ok &= only
    return float((p - P10.sum())[ok].max()) if ok.any() else 0.0
real = best_adv(M)
sh = [s for s in range(1, nW) if min(s, nW - s) >= 20]
null = []
for s in sh:
    Msh = np.roll(M, s, axis=1)    # 규칙의 날마다 몇 주를 s 장날 밀어 붙임
    null.append(best_adv(Msh))
null = np.array(null)
pshift = (int((null >= real).sum()) + 1) / (len(null) + 1)
print('shift test: real best adv', round(real), 'null median', round(np.median(null)), 'p95', round(np.percentile(null, 95)), 'n', len(null), 'p', round(pshift, 4))
famck = {}
for k in FK:
    fm = np.array([r['fam'] == k for r in rules])
    rk = best_adv(M, fm); nk = np.array([best_adv(np.roll(M, s_, axis=1), fm) for s_ in sh])
    famck[k] = {'real': rk, 'median': float(np.median(nk)), 'p95': float(np.percentile(nk, 95)), 'p': (int((nk >= rk).sum()) + 1) / (len(nk) + 1)}
    print('shift', k, F[k]['ko'], 'real', round(rk), 'null med', round(np.median(nk)), 'p', round(famck[k]['p'], 3))
rngp = np.random.default_rng(SEED + 1); permv = []
nb_ = -(-nW // BLK)
for _ in range(1000):
    perm = np.concatenate([np.arange(b_ * BLK, min(nW, (b_ + 1) * BLK)) for b_ in rngp.permutation(nb_)])
    permv.append(best_adv(M[:, perm]))
permv = np.array(permv); pperm = (int((permv >= real).sum()) + 1) / (len(permv) + 1)
print('block-permutation test: null median', round(np.median(permv)), 'p95', round(np.percentile(permv, 95)), 'p', round(pperm, 4))
out = {'nb': NB, 'blk': BLK, 'seed': SEED, 'R': R, 'cur': cur, 'best': best,
       'steps': [[n_, int(a.sum())] for n_, a in steps],
       'rules': [{'id': i, 'fam': rules[i]['fam'], 'q': rules[i]['q'], 'prof': float(prof[i]), 'inv': float(inv[i]), 'profc': float(profc[i]), 'h1': float(ph1[i]), 'h2': float(ph2[i]),
                  'bdays': int(bdays[i]), 'top5': float(top5[i]), 'wo5': float(adv_wo5[i]), **{k_: float(v[i]) for k_, v in mc.items()},
                  'gone': next((j for j, (_, a) in enumerate(steps) if not a[i]), None)} for i in range(R)],
       'order': [int(x) for x in order], 'shift': {'real': real, 'null': null.tolist(), 'shifts': sh, 'p': pshift, 'fam': famck}, 'perm': {'null': permv.tolist(), 'p': pperm, 'n': len(permv)}}
json.dump(out, open(S + '/buy/mc.json', 'w'), ensure_ascii=False)
np.save(S + '/buy/C.npy', C)   # 같은 10만 번을 다시 쓰려고(가장 나은 규칙 그림)
if best is not None:
    r = out['rules'][best]; c0 = out['rules'][cur]
    print('BEST', r['fam'], F[r['fam']]['names'], r['q'], 'prof', round(r['prof']), 'inv', round(r['inv']), 'h1', round(r['h1']), 'h2', round(r['h2']), 'p50', round(r['p50']), 'beat', r['beat'], 'bdays', r['bdays'])
    print('CUR prof', round(c0['prof']), 'inv', round(c0['inv']), 'p50', round(c0['p50']))
    for i in order[:12]:
        r = out['rules'][i]; print('  ', r['fam'], r['q'], 'prof %.0f inv %.2f p50 %.0f beat %.4f bdays %d wo5 %.0f' % (r['prof'], r['inv'] / c0['inv'], r['p50'], r['beat'], r['bdays'], r['wo5']))
