# 꾀마다 정한 날 중심 파는 법 일곱 — 설정마다 1년 · 반년 · 손익비 · 큰 손실 · 50만 번 · 소거법 여덟 · 가장 나은 11 · 반년씩 대 보기
import json, time, itertools, sys, numpy as np
S = '/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad'
sys.path.insert(0, S + '/sell7'); import sv_engine as E
W = json.load(open(S + '/buy/fam.json'))['W']; nW = len(W); H1 = np.array([d <= '2026-06-04' for d in W])
j0, i10 = E.j0, E.i10; nL = E.nL
V = [{'f': 0, 'kind': 'now', 'name': '지금 파는 법(정한 날 9시 · 종가 88 아래면 다음 날 9시)'}]
pc = lambda x: f'{round(x * 100)}'
for s, md in itertools.product([0.02, 0.03, 0.04, 0.05, 0.06, 0.07, 0.08, 0.09, 0.10], ['hour', 'close']):
    V.append({'f': 1, 'kind': 'stop', 's': s, 'mode': md, 'name': f'100원이 {100 - round(s * 100)}원 아래로 ' + ('내리면 그때 팖(한 시간마다)' if md == 'hour' else '끝나면 다음 날 9시에 팖')})
for t, a in itertools.product([0.03, 0.04, 0.05, 0.06, 0.08, 0.10], [0, 0.02, 0.04, 0.06, 0.08]):
    V.append({'f': 2, 'kind': 'trail', 't': t, 'a': a, 'name': f'{100 + round(a * 100)}원 넘게 오른 적이 있고, 가장 높았던 값에서 100원당 {pc(t)}원 밀리면 팖'})
for g, e, tr in itertools.product([0, 0.02, 0.04, 0.06], [2, 3, 4, 6, 8, 10], [0.03, 0.05, 0.08]):
    V.append({'f': 3, 'kind': 'extend', 'g': g, 'e': e, 'tr': tr, 'name': f'정한 날 9시에 {100 + round(g * 100)}원 넘으면 {e}장날 더 들고, 본전이나 높은 값에서 {pc(tr)}원 밀리면 팖'})
for e, t in itertools.product([2, 3, 4, 6, 8, 10], [0.03, 0.05, 0.08]):
    V.append({'f': 4, 'kind': 'half_late', 'e': e, 't': t, 'name': f'정한 날 반 팔고, 나머지 반은 {e}장날 더 들고 본전이나 높은 값에서 {pc(t)}원 밀리면 팖'})
for z in [0.04, 0.06, 0.08, 0.10, 0.12, 0.15]:
    V.append({'f': 4, 'kind': 'half_early', 'z': z, 'name': f'정한 날 앞에 {100 + round(z * 100)}원이 되면 반 팔고, 나머지는 지금처럼'})
for a, b in itertools.product([0.02, 0.03, 0.04, 0.05, 0.06, 0.08, 0.10], [0, 0.01, 0.02]):
    V.append({'f': 5, 'kind': 'even', 'a': a, 'b': b, 'name': f'{100 + round(a * 100)}원 넘게 오르면 그 뒤 {100 + round(b * 100)}원 아래에서 팖(한 시간마다)'})
for k, md in itertools.product([0.75, 1, 1.25, 1.5, 2, 2.5, 3], ['hour', 'close']):
    V.append({'f': 6, 'kind': 'vol', 'k': k, 'mode': md, 'name': f'하루 흔들림의 {k}배만큼 내리면 ' + ('그때 팖(한 시간마다)' if md == 'hour' else '다음 날 9시에 팖(종가로 봄)')})
for f, h, pt in itertools.product([0.25, 0.34, 0.5, 0.67, 0.75], [-0.02, 0, 0.02], [0, 6]):
    V.append({'f': 7, 'kind': 'time', 'f_': f, 'h': h, 'pt': pt, 'name': f'정한 날의 {round(f * 100)}% 되는 날 ' + ('9시' if pt == 0 else '2시 59분') + f'에 {100 + round(h * 100)}원 아래면 팖'})
for v in V:
    if v['kind'] == 'time': v['f'] = 7; v['f'] = 7
nV = len(V); print('variants', nV)
fee = 0.00015; taxd = np.array([0.0015 if d < '2026-01-01' else 0.0020 for d in W] + [0.0020] * 40)
PL = np.zeros((nV, nL)); PLc = np.zeros((nV, nL)); EXP = np.zeros((nV, nW + 1)); HOLD = np.zeros(nV)
t0 = time.time()
for vi, v in enumerate(V):
    spec = dict(v); spec['f'] = v.get('f_', None) if v['kind'] == 'time' else None
    if v['kind'] == 'time': spec['f'] = v['f_']
    prof, legs = E.run(spec)
    PL[vi] = prof
    pcst = np.zeros(nL); ex = np.zeros(nW + 1)
    for exd, px, w in legs:
        sd = np.where(exd >= 0, j0 + exd, nW - 1)                      # 판 날(장날 번호)
        pcst += w * i10 * (px * (1 - fee - taxd[np.minimum(sd, len(taxd) - 1)]) - (1 + fee))
        end = np.where(exd >= 0, np.minimum(j0 + exd, nW), nW)
        np.add.at(ex, j0, w * i10); np.add.at(ex, end, -w * i10)
        HOLD[vi] += (w * i10 * (end - j0)).sum()
    PLc[vi] = pcst; EXP[vi] = np.cumsum(ex)
print('engine %.1fs' % (time.time() - t0))
assert abs(PL[0].sum() - 140352158) < 1
r = PL / i10[None, :]
win = r > 0; los = r < 0
aw = np.where(win.any(1), (r * win).sum(1) / np.maximum(win.sum(1), 1), 0); al = np.where(los.any(1), -(r * los).sum(1) / np.maximum(los.sum(1), 1), 0)
ratio = aw / np.maximum(al, 1e-12); big = (r < -0.10).sum(1); worst = r.min(1); winrate = win.mean(1)
wsum = (PL * win).sum(1); lsum = -(PL * los).sum(1)
day = np.zeros((nV, nW)); np.add.at(day.T, j0, PL.T); dayc = np.zeros((nV, nW)); np.add.at(dayc.T, j0, PLc.T)
prof, profc = day.sum(1), dayc.sum(1); h1, h2 = day[:, H1].sum(1), day[:, ~H1].sum(1)
adv = day - day[0]; top5 = np.sort(adv, axis=1)[:, -5:].clip(min=0).sum(1); wo5 = (prof - prof[0]) - top5
peak = EXP[:, :nW].max(1); hold_days = HOLD / i10.sum()
# 50만 번 — 열 장날 묶음 다시 뽑기(둥글게) · 씨앗 1609
NB, BLK = 500_000, 10; rng = np.random.default_rng(1609); nblk = -(-nW // BLK)
CP = np.zeros((NB, nV), np.float32); t0 = time.time()
for b0 in range(0, NB, 50_000):
    m = min(50_000, NB - b0); st = rng.integers(0, nW, size=(m, nblk))
    idx = ((st[:, :, None] + np.arange(BLK)[None, None, :]) % nW).reshape(m, -1)[:, :nW]
    C = np.zeros((m, nW), np.float32)
    for r_, row in enumerate(idx): C[r_] = np.bincount(row, minlength=nW)
    CP[b0:b0 + m] = C @ day.T.astype(np.float32)
print('mc %.1fs' % (time.time() - t0))
beat = (CP > CP[:, [0]]).mean(0); q = np.percentile(CP, [5, 50, 95], axis=0); mcmean = CP.mean(0)
STEPS = ['지금 파는 법 빼고 모든 설정', '1. 1년 동안 지금보다 많이 남김', '2. 남긴 칸 평균 ÷ 잃은 칸 평균이 지금보다 큼', '3. 100원당 10원 넘게 잃은 칸이 지금보다 적음',
         '4. 앞 반년 · 뒤 반년 모두 지금보다 많이 남김', '5. 50만 번 가운데 47만 5천 번 넘게 지금보다 많이 남김', '6. 가장 좋았던 날 다섯을 빼도 지금보다 많이 남김',
         '7. 수수료 · 세금을 빼도 지금보다 많이 남김', '8. 돈이 가장 많이 묶인 날이 지금의 1.5배를 넘지 않음']
oks = [np.arange(nV) != 0, prof > prof[0], ratio > ratio[0], big < big[0], (h1 > h1[0]) & (h2 > h2[0]), beat >= 0.95, wo5 > 0, profc > profc[0], peak <= 1.5 * peak[0]]
alive = np.ones(nV, bool); gone = np.full(nV, -1); steps = []
for k_, ok in enumerate(oks):
    gone[alive & ~ok] = k_; alive &= ok; steps.append(int(alive.sum()))
fam = np.array([v['f'] for v in V])
fun = {f: [int(((gone < 0) | (gone > k_)).__and__(fam == f).sum()) if k_ else int((fam == f).sum()) for k_ in range(len(STEPS))] for f in range(1, 8)}
print('steps', steps); print('fun', fun)
surv = np.where(alive)[0]; order = surv[np.argsort(-q[1][surv])]
far = np.where(~alive & (np.arange(nV) != 0))[0]; g2 = np.where(gone[far] < 0, 99, gone[far])
fill = far[np.lexsort((-q[1][far], -g2))]
top11 = list(order[:11]) + [int(x) for x in fill[:max(0, 11 - len(order))]]
fwd = {}
for f in range(1, 8):
    ids = np.where(fam == f)[0]; fwd[f] = {}
    for nm, A_, B_ in (('h1to2', H1, ~H1), ('h2to1', ~H1, H1)):
        pa = day[ids][:, A_].sum(1); b = ids[np.argmax(pa)]
        fwd[f][nm] = {'id': int(b), 'name': V[b]['name'], 'in': float(day[b, A_].sum()), 'cur_in': float(day[0, A_].sum()), 'out': float(day[b, B_].sum()), 'cur_out': float(day[0, B_].sum())}
ids_all = np.arange(1, nV)
for nm, A_, B_ in (('h1to2', H1, ~H1), ('h2to1', ~H1, H1)):
    b = ids_all[np.argmax(day[ids_all][:, A_].sum(1))]
    fwd.setdefault('all', {})[nm] = {'id': int(b), 'name': V[b]['name'], 'in': float(day[b, A_].sum()), 'cur_in': float(day[0, A_].sum()), 'out': float(day[b, B_].sum()), 'cur_out': float(day[0, B_].sum())}
out = {'nb': NB, 'blk': BLK, 'seed': 1609, 'steps': STEPS, 'stepn': steps, 'fun': fun, 'top11': [int(x) for x in top11], 'nsurv': int(len(order)), 'fwd': fwd,
       'v': [{'id': i, 'f': int(fam[i]), 'name': V[i]['name'], 'spec': {k: (float(x) if isinstance(x, (int, float)) else x) for k, x in V[i].items() if k not in ('name',)},
              'prof': float(prof[i]), 'profc': float(profc[i]), 'h1': float(h1[i]), 'h2': float(h2[i]), 'aw': float(aw[i]), 'al': float(al[i]), 'ratio': float(ratio[i]), 'big': int(big[i]),
              'worst': float(worst[i]), 'winrate': float(winrate[i]), 'wsum': float(wsum[i]), 'lsum': float(lsum[i]), 'wo5': float(wo5[i]), 'peak': float(peak[i]), 'hold': float(hold_days[i]),
              'beat': float(beat[i]), 'p5': float(q[0][i]), 'p50': float(q[1][i]), 'p95': float(q[2][i]), 'mean': float(mcmean[i]), 'gone': int(gone[i])} for i in range(nV)]}
json.dump(out, open(S + '/sell7/eval.json', 'w'), ensure_ascii=False)
np.save(S + '/sell7/day.npy', day); np.save(S + '/sell7/PL.npy', PL.astype(np.float64))
np.save(S + '/sell7/CPsel.npy', CP[:, [0] + [int(x) for x in top11]])
c0 = out['v'][0]
print('NOW prof %.0f ratio %.3f aw %.4f al %.4f big %d peak %.0f hold %.2f' % (c0['prof'], c0['ratio'], c0['aw'], c0['al'], c0['big'], c0['peak'], c0['hold']))
for i in top11:
    x = out['v'][i]; print(' ', x['f'], x['name'][:58], '| %.2f억 ratio %.3f big %d h1 %.2f h2 %.2f beat %.4f p50 %.2f wo5 %.2f peak %.2f gone %d' % (x['prof'] / 1e8, x['ratio'], x['big'], x['h1'] / 1e8, x['h2'] / 1e8, x['beat'], x['p50'] / 1e8, x['wo5'] / 1e8, x['peak'] / c0['peak'], x['gone']))
for f in range(1, 8): print('fwd', f, {k_: (v['name'][:36], round(v['out'] / 1e8, 2), round(v['cur_out'] / 1e8, 2)) for k_, v in fwd[f].items()})
print('fwd all', {k_: (v['name'][:40], round(v['out'] / 1e8, 2), round(v['cur_out'] / 1e8, 2)) for k_, v in fwd['all'].items()})
