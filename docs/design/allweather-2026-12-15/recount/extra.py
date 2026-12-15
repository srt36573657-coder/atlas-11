#!/usr/bin/env python3
"""Extra checks on top of recount.json (read-only on inputs; adds key 'extra' to recount.json).
1. z-scores of MC gaps (mine vs mc.json) using binomial standard errors -> are gaps pure noise?
2. mc.json randMean vs the exact expectation, in units of its exact Monte Carlo standard error.
3. days whose median 20-day change is exactly 0 (knife-edge for the fall/rise rules).
4. universe check: universe = last close (2026-12-14) >= 10,000 won (chosen with hindsight).
   Compare mean 5-day forward return of that universe with a same-day universe
   (every raw co file whose close on the pick day is >= 10,000 won).
"""
import json, glob, math
import numpy as np

SP = '/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/'
OUT = SP + 'allw/recount/recount.json'
R = json.load(open(OUT))
C = json.load(open(SP + 'allw/census.json'))
MC = json.load(open(SP + 'allw/mc.json'))
DATA = SP + 'fill/live/atlas/data/'
dates = C['dates']; T = C['T']; H = 5; RUNS = R['runs']; RUNS_MC = MC['runs']
KINDS = ['g%02d' % i for i in range(1, 37)]
codes = C['codes']; pos_of = {c: j for j, c in enumerate(codes)}

# all raw co files -> full matrix
allc, rows, lastp = [], [], []
for f in sorted(glob.glob(DATA + 'co/*.json')):
    o = json.load(open(f)); cl = o.get('close') or []; k0 = int(o.get('k0') or 0)
    r = np.full(T + 1, np.nan); r[k0:k0 + len(cl)] = [np.nan if v is None else float(v) for v in cl]
    allc.append(o['code']); rows.append(r)
PA = np.array(rows)
inU = np.array([c in pos_of for c in allc])
P = PA[inU]
assert [c for c, u in zip(allc, inU) if u] == codes

landOf = {d: None for d in C['rr']}
for r in C['days']:
    landOf[r['d']] = r['land']
tOf = {r['d']: r['t'] for r in C['days']}
ex = {}

# 1 + 2
for L in ('rise', 'fall'):
    zb, zr, zm = [], [], []
    ds = [r['d'] for r in C['days'] if r['land'] == L]
    # per-day mean / variance of finite 5-day returns (the random-7 population)
    mu, var = {}, {}
    for d in ds:
        t = tOf[d]
        x = P[:, t + H] / P[:, t] - 1.0; x = x[np.isfinite(x)]
        mu[d] = float(x.mean()); var[d] = float(x.var())
    for k in KINDS:
        m = R['step5_montecarlo'][L]['methods'][k]
        if 'bootShare_mc' not in m:
            continue
        p1, p2 = m['bootShare'], m['bootShare_mc']
        se = math.sqrt(p1 * (1 - p1) / RUNS + p2 * (1 - p2) / RUNS_MC)
        if se > 0: zb.append((p1 - p2) / se)
        q1, q2 = m['randBelowShare'], m['randBelowShare_mc']
        se = math.sqrt(q1 * (1 - q1) / RUNS + q2 * (1 - q2) / RUNS_MC)
        if se > 0: zr.append((q1 - q2) / se)
        kd = [r['d'] for r in C['days'] if r['land'] == L and k in r['ret']]
        sdS = math.sqrt(sum(var[d] / 7 for d in kd)) / len(kd)
        exact = sum(mu[d] for d in kd) / len(kd)
        zm.append((m['randMean_mc'] - exact) / math.sqrt((sdS / math.sqrt(RUNS_MC)) ** 2 + (0.5e-6 / math.sqrt(3)) ** 2))
    f = lambda z: {'count': len(z), 'mean_z': round(float(np.mean(z)), 3), 'sd_z': round(float(np.std(z)), 3), 'max_abs_z': round(float(np.max(np.abs(z))), 3),
                   'share_abs_z_gt_2': round(float(np.mean(np.abs(z) > 2)), 3)}
    ex[L] = {'boot_gap_z': f(zb), 'rand_gap_z': f(zr), 'randMean_mc_vs_exact_z': f(zm)}

# 3 median exactly zero
ex['median_exactly_zero_days'] = []
for r in C['days']:
    t = r['t']
    x = P[:, t] / P[:, t - 20] - 1.0; x = x[np.isfinite(x)]
    if float(np.median(x)) == 0.0:
        ex['median_exactly_zero_days'].append({'d': r['d'], 'land': r['land'], 'n': int(len(x)), 'up': int((x > 0).sum()),
                                               'down': int((x < 0).sum()), 'flat': int((x == 0).sum())})

# 4 universe chosen by last price vs same-day universe
uni = {}
for L in ('rise', 'fall', 'all'):
    ds = [r['d'] for r in C['days'] if L == 'all' or r['land'] == L]
    a, b, nb_ = [], [], []
    for d in ds:
        t = tOf[d]
        with np.errstate(invalid='ignore', divide='ignore'):
            xa = P[:, t + H] / P[:, t] - 1.0
            ok_b = np.isfinite(PA[:, t]) & (PA[:, t] >= 10000)
            xb = PA[ok_b, t + H] / PA[ok_b, t] - 1.0
        a.append(float(np.nanmean(xa))); xb = xb[np.isfinite(xb)]; b.append(float(xb.mean())); nb_.append(len(xb))
    uni[L] = {'days': len(ds), 'hindsight_universe_mean_5d': float(np.mean(a)), 'same_day_universe_mean_5d': float(np.mean(b)),
              'gap': float(np.mean(a) - np.mean(b)), 'same_day_universe_avg_size': float(np.mean(nb_))}
ex['universe_check'] = uni
ex['raw_co_files'] = len(allc)
R['extra'] = ex
json.dump(R, open(OUT, 'w'), ensure_ascii=False, indent=1)
print(json.dumps(ex, indent=1, ensure_ascii=False))
