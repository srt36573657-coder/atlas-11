# 주문 1205-1651 — 더 보기: 다른 씨앗 20만 번 · 반년씩 대 보기 · 묶음 크기 나눔 · 실제 보기(사장님 말씀 그대로 설정)
import json, numpy as np, sys
S = '/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad'
sys.path.insert(0, S + '/pyr')
import py_engine as E  # noqa: E402
EV = json.load(open(S + '/pyr/eval.json')); rows, B = EV['rows'], EV['base']
D = np.load(S + '/pyr/data.npz'); W = E.W; nW = len(W); H1 = np.arange(nW) < nW // 2
SET = E.settings(); R = E.run(SET, keep_pos=True)
f = lambda v, p: v / p * 1e4
OWN = next(r['k'] for r in rows if r['a'] == 5 and r['cond'] == 0 and r['cap'] == 0 and r['x'] == 5)
out = {}
# 1) 다른 씨앗 20만 번
M = np.vstack([R['pnl'], D['base'][None, :]]); PKS = np.array([r['peak'] for r in rows] + [B['peak']])
rng = np.random.default_rng(4616); NB, BL = 200_000, 10; nblk = -(-nW // BL); wins = np.zeros(len(rows), int)
for c0 in range(0, NB, 50_000):
    st0 = rng.integers(0, nW - BL + 1, size=(50_000, nblk)); idx = (st0[:, :, None] + np.arange(BL)).reshape(50_000, -1)[:, :nW]
    cnt = np.bincount((idx + np.arange(50_000)[:, None] * nW).ravel(), minlength=50_000 * nW).reshape(50_000, nW).astype(float)
    e = cnt @ M.T / PKS * 1e4; wins += (e[:, :-1] > e[:, -1:]).sum(0)
out['seed2'] = {'n': NB, 'seed': 4616, 'rows': [{'k': k, 'win': int(wins[k]) / NB, 'main': rows[k]['mcwin'] / 1e6} for k in EV['top'][:4] + [OWN]]}
print('seed2', out['seed2'])
# 2) 반년씩 대 보기 — 한쪽 반년에서 묶인 돈 만 원당 가장 많이 남긴 설정을 다른 반년에 댐
bh1, bh2 = f(B['h1'], B['peak']), f(B['h2'], B['peak'])
k1 = max(range(len(rows)), key=lambda k: f(rows[k]['h1'], rows[k]['peak'])); k2 = max(range(len(rows)), key=lambda k: f(rows[k]['h2'], rows[k]['peak']))
out['fwd'] = {'base': [bh1, bh2], 'pick1': {'k': k1, 'h1': f(rows[k1]['h1'], rows[k1]['peak']), 'h2': f(rows[k1]['h2'], rows[k1]['peak'])},
              'pick2': {'k': k2, 'h1': f(rows[k2]['h1'], rows[k2]['peak']), 'h2': f(rows[k2]['h2'], rows[k2]['peak'])}}
out['halfwins'] = {'h1': sum(1 for r in rows if f(r['h1'], r['peak']) > bh1), 'h2': sum(1 for r in rows if f(r['h2'], r['peak']) > bh2), 'n': len(rows)}
print('fwd', out['fwd'], out['halfwins'])
# 3) 사장님 말씀 그대로 설정 — 묶음 크기 나눔 · 더 산 번 · 반년마다 묶음 · 이긴 몫
P = [q for q in R['pos'] if q[0] == OWN]
mx = np.array([q[8] for q in P]); pl = np.array([q[6] - q[5] for q in P]); rr = pl / np.array([q[5] for q in P])
sizes = {str(s): int(np.sum(mx == s)) for s in sorted(set(mx.tolist()))}
grp = lambda m: {'n': int(m.sum()), 'won': float(pl[m].sum()), 'win': float(np.mean(pl[m] > 0)) if m.sum() else 0.0}
out['own'] = {'k': OWN, 'sizes': sizes, 'only10': grp(mx == 10), 'grew': grp(mx > 10), 'n': len(P),
              'h1n': int(sum(1 for q in P if q[2] < nW // 2)), 'h2n': int(sum(1 for q in P if q[2] >= nW // 2)),
              'h1win': float(np.mean([q[6] > q[5] for q in P if q[2] < nW // 2])), 'h2win': float(np.mean([q[6] > q[5] for q in P if q[2] >= nW // 2]))}
print('own', out['own'])
# 4) 실제 보기 — 가장 많이 더 산 묶음 가운데 남긴 것 하나 · 잃은 것 하나(같은 설정을 걸음마다 다시 걸어 날 · 값 · 주 수를 적음)
PX, PICK, CODES = D['PX'], D['PICK'], E.META['codes']
def story(c, e, t1):
    q, cost, last, peak, steps = 0, 0.0, 0.0, 0.0, []
    for t in range(e, t1 + 1):
        for p in range(8):
            v = PX[c, t, p]
            if not (np.isfinite(v) and v > 0): continue
            if q and v * 100 <= peak * 95: steps.append({'d': W[t], 'p': p, 'do': 'sell', 'v': float(v), 'q': q, 'peak': float(peak)}); return steps
            if q and v > peak: peak = v
            if p == 6 and PICK[c, t]:
                if q == 0: q, cost, last, peak = 10, 10 * v, v, v; steps.append({'d': W[t], 'p': p, 'do': 'buy', 'v': float(v), 'q': q})
                elif t > e and v > last: q += 5; cost += 5 * v; last = v; steps.append({'d': W[t], 'p': p, 'do': 'add', 'v': float(v), 'q': q})
                elif t > e: steps.append({'d': W[t], 'p': p, 'do': 'skip', 'v': float(v), 'q': q, 'last': float(last)})
    steps.append({'d': W[t1], 'p': 7, 'do': 'hold', 'v': float(PX[c, t1, 7]), 'q': q}); return steps
done = [q for q in P if q[4] == 't']
win = max((q for q in done if q[6] > q[5]), key=lambda q: (q[7], q[6] - q[5]))
lose = max((q for q in done if q[6] < q[5] and q[7] >= 1), key=lambda q: (q[7], q[5] - q[6]))
out['ex'] = [{'kind': kind, 'code': CODES[q[1]], 'from': W[q[2]], 'to': W[q[3]], 'cost': q[5], 'val': q[6], 'adds': q[7], 'maxsh': q[8], 'steps': story(q[1], q[2], q[3])} for kind, q in (('win', win), ('lose', lose))]
for x in out['ex']: print(x['kind'], x['code'], x['from'], x['to'], round(x['val'] - x['cost']), x['adds'], x['maxsh'], [(s['d'][5:], s['do'], round(s['v']), s['q']) for s in x['steps']][:12])
json.dump(out, open(S + '/pyr/more.json', 'w'), ensure_ascii=False)
