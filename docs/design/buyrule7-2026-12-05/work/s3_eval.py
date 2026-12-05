# 일곱 방법 — 1년 · 반년 · 10만 번(주문 1205-1326 과 같은 다시 뽑기) · 소거법 · 운 검사 · 반년씩 대 보기
import json, time, numpy as np
S = '/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad'
F = np.load(S + '/buy2/lotfeat.npz'); Mx = np.load(S + '/buy2/mult.npy').astype(np.float64)
VA = json.load(open(S + '/buy2/variants.json')); Z = np.load(S + '/buy/days.npz')
j = F['j'].astype(int); p10, i10, p10c, r, rc = F['p10'], F['i10'], F['p10c'], F['r'], F['rc']
H1 = Z['H1']; nW = len(H1); nV, nL = Mx.shape
cur = next(n for n, v in enumerate(VA) if np.allclose(Mx[n], 1))
st_ = np.r_[0, np.where(np.diff(j) > 0)[0] + 1]; dj = j[st_]          # 칸이 있는 날의 시작 자리 · 그 날
def daysum(A):                                                       # 칸 × → 날 ×(칸 없는 날은 0)
    out = np.zeros((A.shape[0], nW)); out[:, dj] = np.add.reduceat(A, st_, axis=1); return out
P = daysum(Mx * p10); I = daysum(Mx * i10); Pc = daysum(Mx * p10c)
prof, inv, profc = P.sum(1), I.sum(1), Pc.sum(1)
h1, h2 = P[:, H1].sum(1), P[:, ~H1].sum(1)
bdays = (I > 0).sum(1)
adv_day = P - P[cur]
top5 = np.sort(adv_day, axis=1)[:, -5:].clip(min=0).sum(1); wo5 = (prof - prof[cur]) - top5
# 10만 번(주문 1205-1326 의 C.npy 그대로 — 열 장날 묶음 · 씨앗 1326)
t0 = time.time(); C = np.load(S + '/buy/C.npy')
CP = C @ P.T.astype(np.float32)                                     # 100,000 × 규칙
curb = CP[:, cur]
mc = {'p5': np.percentile(CP, 5, axis=0), 'p50': np.percentile(CP, 50, axis=0), 'p95': np.percentile(CP, 95, axis=0), 'mean': CP.mean(0),
      'beat': (CP > curb[:, None]).mean(0), 'pos': (CP > 0).mean(0)}
print('mc %.1fs' % (time.time() - t0))
STEPS = ['지금 규칙 빼고 모든 설정', '1. 1년 동안 산 돈이 지금보다 많지 않음', '2. 1년 동안 지금보다 많이 남김', '3. 앞 반년 · 뒤 반년 모두 지금보다 많이 남김',
         '4. 10만 번 가운데 9만 5천 번 넘게 지금보다 많이 남김', '5. 가장 좋았던 날 다섯을 빼도 지금보다 많이 남김', '6. 1년에 60 장날 넘게 삼', '7. 수수료 · 세금을 빼도 지금보다 많이 남김']
oks = [np.ones(nV, bool), inv <= inv[cur] + 1e-6, prof > prof[cur], (h1 > h1[cur]) & (h2 > h2[cur]), mc['beat'] >= 0.95, wo5 > 0, bdays >= 60, profc > profc[cur]]
oks[0][cur] = False
alive = np.ones(nV, bool); gone = np.full(nV, -1); steps_all = []
for k_, ok in enumerate(oks):
    newly = alive & ~ok; gone[newly] = k_; alive &= ok; steps_all.append(alive.copy())
sv = np.array([v['s'] for v in VA])
fun = {s: [int((a & (sv == s)).sum()) for a in steps_all] for s in range(1, 8)}
for s in range(1, 8): print('strategy', s, fun[s])
# 방법마다 1등 — 남은 것 가운데 10만 번 가운데 값 · 남은 것이 없으면 돈 거르기를 지난 것 가운데 가장 늦게 떨어진 것 → 10만 번 가운데 값
best = {}
for s in range(1, 8):
    ids = np.where((sv == s) & (np.arange(nV) != cur))[0]
    surv = ids[alive[ids]]
    if len(surv): b = surv[np.argmax(mc['p50'][surv])]; how = 'survived'
    else:
        g = np.where(gone[ids] < 0, 99, gone[ids]); top = ids[g == g.max()]
        b = top[np.argmax(mc['p50'][top])]; how = 'fell'
    best[s] = int(b)
    print(s, how, VA[b]['name'], 'prof %.0f inv %.3f h1 %.0f h2 %.0f p50 %.0f beat %.4f bdays %d gone %d' % (prof[b], inv[b] / inv[cur], h1[b], h2[b], mc['p50'][b], mc['beat'][b], bdays[b], gone[b]))
# 운 검사 ① 회사끼리 바꿔 붙이기 1,000번(방법 1 ~ 6) — 같은 날 산 칸끼리 「100원당 남은 몫」을 섞음 · 거르기 1 · 2 · 3 · 5 · 6 · 7 을 같은 법으로
def best_adv(Pv, Pcv, Iv, mask):
    pr, pc = Pv.sum(1), Pcv.sum(1); a1, a2 = Pv[:, H1].sum(1), Pv[:, ~H1].sum(1)
    ad = Pv - Pv[cur]; t5 = np.sort(ad, axis=1)[:, -5:].clip(min=0).sum(1)
    ok = (Iv.sum(1) <= Iv[cur].sum() + 1e-6) & (pr > pr[cur]) & (a1 > a1[cur]) & (a2 > a2[cur]) & ((pr - pr[cur]) - t5 > 0) & ((Iv > 0).sum(1) >= 60) & (pc > pc[cur])
    ok[cur] = False; ok &= mask
    return float((pr - pr[cur])[ok].max()) if ok.any() else 0.0
cross = (sv <= 6) | (np.arange(nV) == cur)
Wm = Mx[cross] * i10; cidx = np.where(cross)[0]; ccur = int(np.where(cidx == cur)[0][0])
def best_adv_c(Pv, Pcv, Iv, mask_sub):
    pr, pc = Pv.sum(1), Pcv.sum(1); a1, a2 = Pv[:, H1].sum(1), Pv[:, ~H1].sum(1)
    ad = Pv - Pv[ccur]; t5 = np.sort(ad, axis=1)[:, -5:].clip(min=0).sum(1)
    ok = (Iv.sum(1) <= Iv[ccur].sum() + 1e-6) & (pr > pr[ccur]) & (a1 > a1[ccur]) & (a2 > a2[ccur]) & ((pr - pr[ccur]) - t5 > 0) & ((Iv > 0).sum(1) >= 60) & (pc > pc[ccur])
    ok[ccur] = False
    return {s: (float((pr - pr[ccur])[ok & (sv[cidx] == s)].max()) if (ok & (sv[cidx] == s)).any() else 0.0) for s in range(1, 7)} | {'all': float((pr - pr[ccur])[ok].max()) if ok.any() else 0.0}
Ic = daysum(Wm)
real_c = best_adv_c(daysum(Wm * r), daysum(Wm * rc), Ic, None)
rng = np.random.default_rng(1441); nullc = {k: [] for k in real_c}; t0 = time.time()
blocks = [np.arange(a, b) for a, b in zip(st_, np.r_[st_[1:], nL])]
for it in range(1000):
    perm = np.concatenate([rng.permutation(b_) for b_ in blocks])
    res = best_adv_c(daysum(Wm * r[perm]), daysum(Wm * rc[perm]), Ic, None)
    for k_, v in res.items(): nullc[k_].append(v)
print('perm 1000 %.0fs' % (time.time() - t0))
luck = {}
for k_ in real_c:
    nv = np.array(nullc[k_]); luck[str(k_)] = {'real': real_c[k_], 'null': nv.tolist(), 'big': int((nv >= real_c[k_]).sum()) if real_c[k_] > 0 else None, 'n': len(nv), 'median': float(np.median(nv))}
    print('luck', k_, 'real %.0f null median %.0f p95 %.0f big %s' % (real_c[k_], np.median(nv), np.percentile(nv, 95), luck[str(k_)]['big']))
# 운 검사 ② 방법 7(날마다 같은 배수) — 날짜 밀기 205번
m7 = np.where(sv == 7)[0]; md7 = np.zeros((len(m7), nW))
for a, n in enumerate(m7): md7[a, j] = Mx[n]
def p7(md):
    Mm = md[:, j]; return daysum(Mm * p10), daysum(Mm * p10c), daysum(Mm * i10)
def ba7(md):
    Pv, Pcv, Iv = p7(md)
    pr, pc = Pv.sum(1), Pcv.sum(1); a1, a2 = Pv[:, H1].sum(1), Pv[:, ~H1].sum(1); ad = Pv - P[cur]; t5 = np.sort(ad, axis=1)[:, -5:].clip(min=0).sum(1)
    ok = (Iv.sum(1) <= inv[cur] + 1e-6) & (pr > prof[cur]) & (a1 > h1[cur]) & (a2 > h2[cur]) & ((pr - prof[cur]) - t5 > 0) & ((Iv > 0).sum(1) >= 60) & (pc > profc[cur])
    return float((pr - prof[cur])[ok].max()) if ok.any() else 0.0
real7 = ba7(md7); sh = [s_ for s_ in range(1, nW) if min(s_, nW - s_) >= 20]
null7 = np.array([ba7(np.roll(md7, s_, axis=1)) for s_ in sh])
luck['7'] = {'real': real7, 'null': null7.tolist(), 'big': int((null7 >= real7).sum()) if real7 > 0 else None, 'n': len(null7), 'median': float(np.median(null7)), 'how': 'shift'}
print('luck 7 real %.0f null median %.0f big %s/%d' % (real7, np.median(null7), luck['7']['big'], len(null7)))
# 반년씩 대 보기 — 한쪽 반년에서 산 돈이 지금보다 많지 않은 설정 가운데 가장 많이 남긴 것을 다른 반년에 댐
fwd = {}
for s in range(1, 8):
    fwd[s] = {}
    for nm, A_, B_ in (('h1to2', H1, ~H1), ('h2to1', ~H1, H1)):
        ids = np.where(sv == s)[0]; ia = I[ids][:, A_].sum(1); pa = P[ids][:, A_].sum(1); pb = P[ids][:, B_].sum(1)
        ok = (ia <= I[cur, A_].sum() + 1e-6) & (ids != cur)
        if not ok.any(): fwd[s][nm] = None; continue
        b = ids[ok][np.argmax(pa[ok])]
        fwd[s][nm] = {'id': int(b), 'name': VA[b]['name'], 'in': float(P[b, A_].sum()), 'cur_in': float(P[cur, A_].sum()), 'out': float(P[b, B_].sum()), 'cur_out': float(P[cur, B_].sum())}
    print('fwd', s, {k_: (None if v is None else (v['name'][:30], round(v['out'] / 1e8, 2), round(v['cur_out'] / 1e8, 2))) for k_, v in fwd[s].items()})
out = {'cur': cur, 'best': best, 'steps': STEPS, 'fun': fun, 'luck': luck, 'fwd': fwd,
       'rules': [{'id': n, 's': VA[n]['s'], 'name': VA[n]['name'], 'prof': float(prof[n]), 'inv': float(inv[n]), 'profc': float(profc[n]), 'h1': float(h1[n]), 'h2': float(h2[n]), 'bdays': int(bdays[n]),
                  'wo5': float(wo5[n]), 'gone': int(gone[n]), **{k_: float(v[n]) for k_, v in mc.items()}} for n in range(nV)]}
json.dump(out, open(S + '/buy2/eval.json', 'w'), ensure_ascii=False)
np.save(S + '/buy2/P.npy', P); np.save(S + '/buy2/I.npy', I)
print('cur prof %.0f inv %.0f' % (prof[cur], inv[cur]))
