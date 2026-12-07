# r29 연습 — 무리(흔들림 등)마다 다른 사다리를 한 꼬리 잣대 아래 함께 풂(자르는 평면 LP)
import sys, json, numpy as np
from scipy.optimize import linprog
exec(open('/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/c0247/sell36/work/r29-opt.py').read().split("if __name__")[0])
def ftr(tag):
    m = json.load(open(W + 'r29-rec-' + tag + '.json'))
    return np.fromfile(W + 'r29-rec-' + tag + '.f.f32', dtype=np.float32).reshape(m['N'], 6).astype(np.float64)
def blp(R, lab, B, cmin, maxit=350):
    N, K = R.shape; k5 = int(N * 0.05)
    M = np.zeros((N, B * K))
    for b in range(B): M[lab == b, b * K:(b + 1) * K] = R[lab == b]
    mu = M.mean(0); Aeq = np.zeros((B, B * K))
    for b in range(B): Aeq[b, b * K:(b + 1) * K] = 1
    cuts = []
    for it in range(maxit):
        res = linprog(-mu, A_ub=np.array(cuts) if cuts else None, b_ub=(-cmin * np.ones(len(cuts)) if cuts else None), A_eq=Aeq, b_eq=np.ones(B), bounds=[(0, None)] * (B * K), method='highs')
        x = res.x; r = M @ x; S = np.argpartition(r, k5 - 1)[:k5]
        if r[S].mean() >= cmin - 1e-7: break
        cuts.append(-M[S].mean(0))
    return x.reshape(B, K), r, it
if __name__ == '__main__':
    C = json.loads(sys.argv[1]); m, R, D = load(C['tag']); F = ftr(C['tag'])
    ids = [i for i, c in enumerate(m['cols']) if c['fam'] == C['fam']]; S = [m['cols'][i]['s'] for i in ids]
    X = R[:, ids]; f = F[:, C.get('feat', 0)]; qs = np.quantile(f, np.linspace(0, 1, C['B'] + 1)[1:-1]); lab = np.searchsorted(qs, f)
    w, r, it = blp(X, lab, C['B'], C['cmin'])
    s = stats(r, (D[:, ids] * w[lab]).sum(1)); print('BUCKET', C['B'], 'feat', C.get('feat', 0), 'cuts', [round(q, 4) for q in qs], 'it', it, fmt(s))
    for b in range(C['B']):
        sel = lab == b; rb = r[sel]
        print(' b%d n %d' % (b, sel.sum()), 'mean %.2f cvar(in all-worst) %d' % (rb.mean() * 100, np.sum(r[sel] <= np.sort(r)[int(len(r) * 0.05) - 1])), [(round(S[k], 3), round(w[b, k], 3)) for k in range(len(S)) if w[b, k] > 0.005])
