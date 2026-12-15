"""주문 1215-1135 셈 ② — 꾀마다 오르는 땅 · 내리는 땅 100만 번 흉내(census.json 을 읽음)

A. 날 묶음 다시 뽑기(1,000,000번) — 그 땅의 꾀 날들을 차례대로 두고 닷새씩 묶어(이웃 날은 닷새 뒤 값이 겹치므로) 다시 뽑아 평균이 0 넘은 몫
B. 아무렇게나 일곱(1,000,000번) — 꾀가 고른 바로 그날들에 그날 값이 있는 793곳 가운데 아무렇게나 일곱을 골라 같은 셈 → 꾀 평균보다 낮은 몫
쓰는 법: python3 mc.py census.json out.json [--runs 1000000] [--seed 20261215]
"""
import json, sys, time
import numpy as np

src, out = sys.argv[1], sys.argv[2]
arg = lambda k, d: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
RUNS, SEED, B, CH = int(arg('--runs', '1000000')), int(arg('--seed', '20261215')), 5, 20000
C = json.load(open(src))
KINDS = ['g%02d' % i for i in range(1, 37)]
days = C['days']; rr = C['rr']
res = {'schema': 'allweather-mc-1', 'order': '1215-1135', 'runs': RUNS, 'seed': SEED, 'block': B, 'lands': {}}
t1 = time.time()
for L in ('rise', 'fall', None):
    D = [d for d in days if (d['land'] == L if L else True)]
    nd = len(D)
    R = np.array([[np.nan if v is None else v for v in rr[d['d']]] for d in D])      # 날 × 회사 닷새 뒤 오르내림
    X = np.full((nd, 36), np.nan)
    for i, d in enumerate(D):
        for k, v in d['ret'].items(): X[i, KINDS.index(k)] = v
    have = np.isfinite(X)
    rng = np.random.default_rng(SEED + (1 if L == 'rise' else 2 if L == 'fall' else 3))
    st = {}
    # A. 날 묶음 다시 뽑기
    for ki, k in enumerate(KINDS):
        x = X[have[:, ki], ki]; n = len(x)
        if n < 2 * B: st[k] = {'n': int(n)}; continue
        bs = np.convolve(x, np.ones(B), 'valid')            # 닷새 묶음 합(시작 n - B + 1 곳)
        nb = int(np.ceil(n / B)); pos = 0
        for c0 in range(0, RUNS, CH):
            m = min(CH, RUNS - c0)
            s = bs[rng.integers(0, len(bs), size=(m, nb))].sum(1) / (nb * B)
            pos += int((s > 0).sum())
        st[k] = {'n': int(n), 'mean': round(float(x.mean()), 6), 'win': round(float((x > 0).mean()), 4), 'worst': round(float(x.min()), 6),
                 'best': round(float(x.max()), 6), 'bootPos': pos}
    # B. 아무렇게나 일곱 — 날마다 그날 값이 있는 곳에서 일곱 · 꾀마다 그 꾀가 고른 날만 평균
    ok = [np.where(np.isfinite(R[i]))[0] for i in range(nd)]
    W = have.astype(float); nk = W.sum(0)
    mean_k = np.array([st[k].get('mean', np.nan) for k in KINDS])
    below = np.zeros(36, np.int64); rsum = np.zeros(36); rpos = np.zeros(36, np.int64)
    for c0 in range(0, RUNS, CH):
        m = min(CH, RUNS - c0)
        M = np.empty((m, nd))
        for i in range(nd):
            o = ok[i]; v = R[i, o]
            M[:, i] = v[rng.integers(0, len(o), size=(m, 7))].mean(1)    # 같은 곳을 두 번 고를 수 있음(793곳에서 일곱 — 거의 없음)
        S = (M @ W) / np.where(nk > 0, nk, 1)
        below += (S < mean_k[None, :]).sum(0); rsum += S.sum(0); rpos += (S > 0).sum(0)
    for ki, k in enumerate(KINDS):
        if 'mean' in st[k]: st[k].update({'randBelow': int(below[ki]), 'randMean': round(float(rsum[ki] / RUNS), 6), 'randPos': int(rpos[ki])})
    allr = R[np.isfinite(R)]
    res['lands'][L or 'all'] = {'days': nd, 'dayList': [d['d'] for d in D], 'stats': st, 'mkt': {'mean': round(float(np.nanmean(R)), 6), 'up': round(float((allr > 0).mean()), 4)}}
    print(L or 'all', nd, '날 ·', round(time.time() - t1), '초', flush=True)
res['took'] = round(time.time() - t1, 1)
json.dump(res, open(out, 'w'), ensure_ascii=False)
print('끝', res['took'], '초')
