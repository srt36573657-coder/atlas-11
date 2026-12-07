# r29 연습 — 기록(같은 5만 길)에서 칸 섞음을 셈으로 찾음(엔진 다시 안 돌림)
#   늘고 준 몫이 칸 무게의 곧은 합이라 섞음의 mean 은 곧은 셈, cvar5 는 가장 나쁜 5프로 평균(오목) → 자르는 평면 LP(Kelley) 로 가장 좋은 섞음
#   쓰는 법: python3 -I work/r29-opt.py '<cmd json>'
import sys, json, numpy as np
from scipy.optimize import linprog
W = '/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/c0247/sell36/work/'

def load(tag):
    m = json.load(open(W + 'r29-rec-' + tag + '.json'))
    N, K = m['N'], m['K']
    R = np.fromfile(W + 'r29-rec-' + tag + '.r.f32', dtype=np.float32).reshape(N, K).astype(np.float64)
    D = np.fromfile(W + 'r29-rec-' + tag + '.d.f32', dtype=np.float32).reshape(N, K).astype(np.float64)
    return m, R, D

def stats(r, d=None):
    n = len(r); so = np.sort(r); k5 = max(1, int(n * 0.05))
    out = dict(mean=r.mean(), med=so[int(0.5 * (n - 1))], win=(r > 0).mean(), p5=so[int(0.05 * (n - 1))], cvar5=so[:k5].mean())
    if d is not None: out['days'] = d.mean()
    return out

def cv(r):
    k5 = max(1, int(len(r) * 0.05)); return np.partition(r, k5 - 1)[:k5].mean()

def lp(R, cmin, cols=None, maxit=400):
    """가장 좋은 섞음: max mean · cvar5 ≥ cmin · w ≥ 0 · 합 1"""
    if cols is None: cols = list(range(R.shape[1]))
    X = R[:, cols]; N, K = X.shape; k5 = max(1, int(N * 0.05)); mu = X.mean(0)
    cuts = []; w = None
    for it in range(maxit):
        A = np.array(cuts) if cuts else None
        res = linprog(-mu, A_ub=A, b_ub=(-cmin * np.ones(len(cuts)) if cuts else None), A_eq=np.ones((1, K)), b_eq=[1], bounds=[(0, None)] * K, method='highs')
        if res.status != 0: return None, None
        w = res.x; r = X @ w; S = np.argpartition(r, k5 - 1)[:k5]; c = r[S].mean()
        if c >= cmin - 1e-7: break
        cuts.append(-X[S].mean(0))
    full = np.zeros(R.shape[1]); full[cols] = w
    return full, it

def show(m, w, R, D, top=40):
    r = R @ w; d = D @ w; s = stats(r, d)
    idx = [i for i in np.argsort(-w) if w[i] > 1e-4][:top]
    parts = [(m['cols'][i]['fam'], round(m['cols'][i]['s'], 4), round(float(w[i]), 4)) for i in sorted(idx, key=lambda i: (m['cols'][i]['fam'], m['cols'][i]['s']))]
    return s, parts

def fmt(s):
    return ' '.join(f"{k} {v*100:.2f}" if k != 'days' else f"days {v:.2f}" for k, v in s.items())

def kfit(R, cmin, cand, k, start, rounds=6):
    """칸 k 개로 줄인 사다리: 고른 칸(cand 안 자리)을 옆 칸으로 옮겨 보며 restricted LP mean 이 오르면 남김"""
    best = sorted(start); bw, _ = lp(R, cmin, best); bm = (R @ bw).mean() if bw is not None else -9
    for _ in range(rounds):
        imp = False
        for pos in range(k):
            for dlt in (-2, -1, 1, 2):
                ci = cand.index(best[pos]) + dlt
                if ci < 0 or ci >= len(cand): continue
                nb = sorted(set(best[:pos] + [cand[ci]] + best[pos + 1:]))
                if len(nb) < k: continue
                w, _ = lp(R, cmin, nb)
                if w is None: continue
                mm = (R @ w).mean()
                if mm > bm + 1e-7: best, bw, bm, imp = nb, w, mm, True
        if not imp: break
    return best, bw

if __name__ == '__main__':
    C = json.loads(sys.argv[1]); m, R, D = load(C['tag']); cols = m['cols']
    fam = lambda name: [i for i, c in enumerate(cols) if c['fam'] == name]
    if C['do'] == 'single':
        for i in (fam(C['fam']) if 'fam' in C else range(len(cols))):
            s = stats(R[:, i], D[:, i]); print(cols[i]['fam'], round(cols[i]['s'], 4), fmt(s))
    elif C['do'] == 'lp':
        use = sum((fam(f) for f in C['fams']), []) if 'fams' in C else None
        w, it = lp(R, C['cmin'], use)
        if w is None: print('풀 수 없음'); sys.exit()
        s, parts = show(m, w, R, D); print('LP', 'it', it, fmt(s)); print(parts)
    elif C['do'] == 'eval':
        w = np.zeros(len(cols))
        for f, s, x in C['w']:
            i = min(fam(f), key=lambda i: abs(cols[i]['s'] - s)); w[i] += x
        w /= w.sum(); s, parts = show(m, w, R, D); print('EVAL', fmt(s)); print(parts)
    elif C['do'] == 'kfit':
        cand = fam(C['fam']); w0, _ = lp(R, C['cmin'], cand)
        order = sorted([i for i in cand if w0[i] > 1e-4], key=lambda i: -w0[i])
        start = sorted(order[:C['k']]) if len(order) >= C['k'] else sorted(order + [i for i in cand if i not in order][:C['k'] - len(order)])
        best, bw = kfit(R, C['cmin'], cand, C['k'], start)
        s, parts = show(m, bw, R, D); print('K', C['k'], fmt(s)); print(parts)
