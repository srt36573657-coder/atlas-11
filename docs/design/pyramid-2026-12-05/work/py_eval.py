# 주문 1205-1651 — 오르면 더 사기 · 설정 133 · 100만 번(열 장날 묶음 다시 뽑기 · 씨앗 1646) · 소거법 아홉 관문 · 지금 규칙과 견줌
#   잣대 = 묶인 돈 만 원당 남은 돈(1년 남은 돈 ÷ 돈이 가장 많이 묶인 날의 산 돈 × 10,000) — 회사마다 10주(더 사기)와 꾀마다 10주(지금)는 넣는 돈이 달라서
#   관문(결과를 보기 전에 정함): 1 1년 · 2 남긴 묶음 평균 ÷ 잃은 묶음 평균 · 3 100원당 10원 넘게 잃은 묶음 몫 · 4 반년 둘 · 5 100만 번 가운데 95만 번
#                               6 좋은 날 다섯 빼기 · 7 가장 많이 번 회사 다섯 빼기 · 8 수수료 · 세금 · 9 한 회사 몰림이 지금보다 크지 않음 — 모두 지금 규칙보다 나아야 넘음
import json, numpy as np, time, sys
S = '/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad'
sys.path.insert(0, S + '/pyr')
import py_engine as E  # noqa: E402
D = np.load(S + '/pyr/data.npz'); W = E.W; nW = len(W)
L = json.load(open(S + '/buy/lots.json'))['lots']; CODES = E.META['codes']; CI = {c: i for i, c in enumerate(CODES)}
SET = E.settings(); nS = len(SET); t0 = time.time()
R = E.run(SET); print('engine %.1fs' % (time.time() - t0))
H1 = np.arange(nW) < nW // 2

# 지금 규칙
bp, bpC, bcap = D['base'], D['baseC'], D['cap']
rl = np.array([(x['sell'] - x['buy']) / x['buy'] for x in L])
bco = np.zeros(len(CODES)); cday = np.zeros((len(CODES), nW))
for x in L:
    i = CI[x['c']]; bco[i] += x['p10']
    end = x['sj'] if x['how'] != 'h' else nW
    cday[i, x['j']:end] += 10 * x['buy']
B = {'profit': float(bp.sum()), 'peak': float(bcap.max()), 'n': len(L), 'win': float(np.mean(rl > 0)),
     'avgw': float(rl[rl > 0].mean()), 'avgl': float(-rl[rl < 0].mean()), 'big': int(np.sum(rl < -0.10)), 'h1': float(bp[H1].sum()), 'h2': float(bp[~H1].sum()),
     'top5d': float(np.sort(bp)[-5:].sum()), 'top5c': float(np.sort(bco)[-5:].sum()), 'cost': float(bpC.sum()), 'conc': float(cday.max() / bcap.max()),
     'days': float(np.mean([x['held'] for x in L]))}
B['ratio'] = B['avgw'] / B['avgl']; B['bigs'] = B['big'] / B['n']
eff = lambda v, pk: v / pk * 1e4
B['eff'] = eff(B['profit'], B['peak'])
print('base', {k: (round(v, 4) if isinstance(v, float) else v) for k, v in B.items()})

# 설정마다
st, pnl, pnlC, cap = R['st'], R['pnl'], R['pnlC'], R['cap']
rows = []
for k, s in enumerate(SET):
    pk = float(cap[k].max()); n = st['npos'][k]; nl = n - st['nwin'][k]
    r = {'k': k, **s, 'profit': float(pnl[k].sum()), 'peak': pk, 'n': int(n), 'nfirst': int(st['nfirst'][k]), 'nadd': int(st['nadd'][k]), 'win': float(st['nwin'][k] / n),
         'avgw': float(st['sumwin'][k] / max(1, st['nwin'][k])), 'big': int(st['nbig'][k]), 'days': float(st['days'][k] / n), 'maxsh': int(st['maxsh'][k]),
         'h1': float(pnl[k][H1].sum()), 'h2': float(pnl[k][~H1].sum()), 'top5d': float(np.sort(pnl[k])[-5:].sum()), 'top5c': float(np.sort(R['pc'][:, k])[-5:].sum()),
         'cost': float(pnlC[k].sum()), 'conc': float(R['maxco'][k] / pk), 'held_end': int(st['held_end'][k]), 'buyamt': float(st['buyamt'][k])}
    rows.append(r)
# 잃은 묶음 수(본전 0 은 빼고) — 묶음 기록으로 다시 셈
R2 = E.run(SET, keep_pos=True); P = R2['pos']
nloss = np.zeros(nS); sumloss = np.zeros(nS)
for (k, c, e, t, how, cst, val, ad, mx) in P:
    if val < cst: nloss[k] += 1; sumloss[k] += (cst - val) / cst
for k, r in enumerate(rows):
    r['avgl'] = float(sumloss[k] / max(1, nloss[k])); r['ratio'] = r['avgw'] / r['avgl'] if r['avgl'] > 0 else 0.0; r['bigs'] = r['big'] / r['n']
    r['eff'] = eff(r['profit'], r['peak'])
    assert abs(sumloss[k] - st['sumloss'][k]) < 1e-6, (k, sumloss[k], st['sumloss'][k])
    assert len([1 for q in P if q[0] == k]) == r['n']

# 100만 번 — 열 장날 묶음(시작 날 고르게) 스물다섯 개를 이어 244 장날 · 같은 해를 모든 설정과 지금 규칙에 함께 씀(짝 견줌)
NB, CH, BL, SEED = 1_000_000, 100_000, 10, 1646
M = np.vstack([pnl, bp[None, :]])                       # (nS+1, nW)
PKS = np.array([r['peak'] for r in rows] + [B['peak']])
rng = np.random.default_rng(SEED); EF = np.empty((NB, nS + 1), np.float32); t1 = time.time()
nblk = -(-nW // BL)
for c0 in range(0, NB, CH):
    st0 = rng.integers(0, nW - BL + 1, size=(CH, nblk))
    idx = (st0[:, :, None] + np.arange(BL)[None, None, :]).reshape(CH, -1)[:, :nW]
    cnt = np.bincount((idx + np.arange(CH)[:, None] * nW).ravel(), minlength=CH * nW).reshape(CH, nW).astype(np.float64)
    EF[c0:c0 + CH] = (cnt @ M.T / PKS * 1e4).astype(np.float32)
print('mc %.1fs' % (time.time() - t1))
bE = EF[:, -1]
for k, r in enumerate(rows):
    e = EF[:, k]; r['mcwin'] = int(np.sum(e > bE)); r['q05'], r['q50'], r['q95'] = [float(v) for v in np.quantile(e, [0.05, 0.5, 0.95])]
B['q05'], B['q50'], B['q95'] = [float(v) for v in np.quantile(bE, [0.05, 0.5, 0.95])]

# 소거법
G = [('1년', lambda r: r['eff'] > B['eff']),
     ('평균 비', lambda r: r['ratio'] > B['ratio']),
     ('큰 손실', lambda r: r['bigs'] < B['bigs']),
     ('반년 둘', lambda r: eff(r['h1'], r['peak']) > eff(B['h1'], B['peak']) and eff(r['h2'], r['peak']) > eff(B['h2'], B['peak'])),
     ('100만 번', lambda r: r['mcwin'] >= 950_000),
     ('좋은 날 다섯', lambda r: eff(r['profit'] - r['top5d'], r['peak']) > eff(B['profit'] - B['top5d'], B['peak'])),
     ('좋은 회사 다섯', lambda r: eff(r['profit'] - r['top5c'], r['peak']) > eff(B['profit'] - B['top5c'], B['peak'])),
     ('수수료 세금', lambda r: eff(r['cost'], r['peak']) > eff(B['cost'], B['peak'])),
     ('한 회사 몰림', lambda r: r['conc'] <= B['conc'])]
for r in rows:
    r['stop'] = len(G)
    for g, (name, f) in enumerate(G):
        if not f(r): r['stop'] = g; break
funnel = [nS] + [sum(1 for r in rows if r['stop'] > g) for g in range(len(G))]
print('funnel', funnel)
alive = [r for r in rows if r['stop'] == len(G)]
top = sorted(rows, key=lambda r: (-r['stop'], -r['q50']))[:11]
json.dump({'base': B, 'rows': rows, 'gates': [g for g, _ in G], 'funnel': funnel, 'top': [r['k'] for r in top], 'mc': {'n': NB, 'block': BL, 'seed': SEED}}, open(S + '/pyr/eval.json', 'w'), ensure_ascii=False)
np.save(S + '/pyr/EF.npy', EF)
CN = {0: '바로 앞 산 값', 1: '평균 산 값', 2: '값 안 봄'}
for r in top:
    print(r['k'], 'a', r['a'], CN[r['cond']], 'cap', r['cap'] or '-', 'x', r['x'], '| eff', round(r['eff'], 1), 'profit', round(r['profit']), 'peak', round(r['peak']), 'mcwin', r['mcwin'], 'q05/50/95', round(r['q05']), round(r['q50']), round(r['q95']),
          'ratio', round(r['ratio'], 2), 'bigs', round(r['bigs'], 4), 'conc', round(r['conc'], 3), 'stop', r['stop'])
own = next(r for r in rows if r['a'] == 5 and r['cond'] == 0 and r['cap'] == 0 and r['x'] == 5)
print('owner rule', {k: own[k] for k in ('eff', 'profit', 'peak', 'mcwin', 'q50', 'ratio', 'bigs', 'conc', 'stop', 'n', 'nadd', 'win', 'days', 'maxsh')})
print('base eff', round(B['eff'], 1), 'q50', round(B['q50']), 'ratio', round(B['ratio'], 3), 'bigs', round(B['bigs'], 4), 'conc', round(B['conc'], 4))
