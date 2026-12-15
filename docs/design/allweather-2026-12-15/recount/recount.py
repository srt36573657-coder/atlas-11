#!/usr/bin/env python3
"""Independent recount of allw/census.json and allw/mc.json (read-only on inputs).

Own implementation of: price matrix rebuild, market-state label (re-implements the
math of su21_sun.market/land with constants copied from it), 5-day forward returns,
per-land stats, and a separate Monte Carlo (different bit generator + seed, different
sampling code). Does NOT import su21_sun / su21_s36 / census.py / mc.py.

usage: python3 -I recount.py [runs=1000000] [seed=90210]
writes: recount.json, recount_report.txt (same folder as this script)
"""
import json, os, sys, time, math
import numpy as np

SP = '/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/'
OUTDIR = SP + 'allw/recount/'
RUNS = int(sys.argv[1]) if len(sys.argv) > 1 else 1_000_000
SEED = int(sys.argv[2]) if len(sys.argv) > 2 else 90210
TAG = sys.argv[3] if len(sys.argv) > 3 else ''
H, BLOCK, PICK = 5, 5, 7
B_LO, B_HI, SHAKE = 0.4, 0.6, 1.5          # copied from su21_sun.py (B_LO, B_HI, SHAKE); ORDER = fall, shake, rise, narrow, calm
KINDS = ['g%02d' % i for i in range(1, 37)]
T0 = time.time()


def log(*a):
    print('[%6.1fs]' % (time.time() - T0), *a, flush=True)


C = json.load(open(SP + 'allw/census.json'))
MC = json.load(open(SP + 'allw/mc.json'))
DATA = SP + 'fill/live/atlas/data/'
dates = json.load(open(DATA + 'days.json'))['dates']
codes = C['codes']; N = len(codes); T = len(dates) - 1
assert dates == C['dates'] and T == C['T'] and C['h'] == H, 'calendar / h mismatch'
pos_of = {c: j for j, c in enumerate(codes)}
DAYS = sorted(C['days'], key=lambda r: r['t'])
assert [r['t'] for r in DAYS] == [r['t'] for r in C['days']], 'census days not in t order'

# ---------------------------------------------------------------- rebuild P from raw co files
P = np.full((N, T + 1), np.nan)
for j, c in enumerate(codes):
    o = json.load(open(DATA + 'co/%s.json' % c))
    k0 = int(o.get('k0') or 0)
    for i, v in enumerate(o.get('close') or []):
        if v is not None:
            P[j, k0 + i] = float(v)
log('P rebuilt', P.shape, 'finite cells', int(np.isfinite(P).sum()))

# ---------------------------------------------------------------- step 1: market state (own code)
# equal-weight daily return per day s (1..T): mean over stocks of P[s]/P[s-1]-1, ignoring NaN cells
with np.errstate(invalid='ignore', divide='ignore'):
    DR = P[:, 1:] / P[:, :-1] - 1.0
keep = ~np.isnan(DR)
with np.errstate(invalid='ignore', divide='ignore'):
    EW = np.concatenate([[np.nan], np.where(keep, DR, 0.0).sum(axis=0) / keep.sum(axis=0)])


def pstd(x):
    m = x.sum() / len(x)
    return math.sqrt(float(((x - m) ** 2).sum()) / len(x))


def my_market(t):
    if t < 120:
        return None
    with np.errstate(invalid='ignore', divide='ignore'):
        r = P[:, t] / P[:, t - 20] - 1.0
    r = r[np.isfinite(r)]
    n = len(r)
    if n < 30:
        return None
    w = EW[t - 119:t + 1]
    w = w[np.isfinite(w)]
    s120 = pstd(w) if len(w) >= 60 else float('nan')
    s20 = pstd(w[-20:]) if len(w) >= 20 else float('nan')
    rs = np.sort(r)
    mid = float(rs[n // 2]) if n % 2 else float((rs[n // 2 - 1] + rs[n // 2]) / 2)
    return {'n': n, 'up': int((r > 0).sum()), 'mid': mid, 'mean': float(r.sum() / n),
            'shake': (s20 / s120) if (s120 == s120 and s120 > 0) else float('nan')}


def my_land(m):
    if m is None:
        return None
    n, up = m['n'], m['up']
    if 5 * up < 2 * n and m['mid'] < 0:           # up/n < 0.4 and median 20-day return < 0
        return 'fall'
    if math.isfinite(m['shake']) and m['shake'] >= SHAKE:
        return 'shake'
    if 5 * up > 3 * n and m['mid'] > 0:           # up/n > 0.6 and median > 0
        return 'rise'
    if m['mean'] > 0 and 2 * up <= n:             # mean > 0 and up/n <= 0.5
        return 'narrow'
    return 'calm'


lab_mine, lab_mis, mk_rows = {}, [], []
for r in DAYS:
    m = my_market(r['t'])
    L = my_land(m)
    lab_mine[r['d']] = L
    mk_rows.append((r['d'], m, L))
    if L != r['land']:
        lab_mis.append({'d': r['d'], 'census': r['land'], 'mine': L, 'm': m})
cnt_m = {k: sum(1 for v in lab_mine.values() if v == k) for k in ['fall', 'shake', 'rise', 'narrow', 'calm']}
cnt_c = {k: sum(1 for r in DAYS if r['land'] == k) for k in ['fall', 'shake', 'rise', 'narrow', 'calm']}
# how close any day came to a threshold (shows whether float noise could flip a label)
closest = {
    'shake_minus_1.5_min_abs': min(abs(m['shake'] - SHAKE) for _, m, _ in mk_rows if m and math.isfinite(m['shake'])),
    'median_min_abs': min(abs(m['mid']) for _, m, _ in mk_rows if m),
    'mean_min_abs': min(abs(m['mean']) for _, m, _ in mk_rows if m),
    'up_share_exact_on_0.4_0.5_0.6': sum(1 for _, m, _ in mk_rows if m and (5 * m['up'] == 2 * m['n'] or 2 * m['up'] == m['n'] or 5 * m['up'] == 3 * m['n'])),
}
S1 = {'days': len(DAYS), 'mismatches': len(lab_mis), 'counts_mine': cnt_m, 'counts_census': cnt_c,
      'closest_to_threshold': closest, 'mismatch_list': lab_mis[:20]}
log('step1 land mismatches', len(lab_mis), cnt_m)

# ---------------------------------------------------------------- step 2: per-method mean 5-day return
myret = {}
pairs = 0; pres_mis = []; maxd = 0.0; worst = None; over = 0; skipped_lists = 0; nlists = 0; bad_codes = 0; long_lists = 0
for r in DAYS:
    t = r['t']
    assert dates[t] == r['d']
    mine = {}
    for k, Lst in r['lists'].items():
        nlists += 1
        if len(Lst) > PICK:
            long_lists += 1
        idx = [pos_of[c] for c in Lst if c in pos_of]
        bad_codes += len(Lst) - len(idx)
        with np.errstate(invalid='ignore', divide='ignore'):
            v = P[idx, t + H] / P[idx, t] - 1.0
        fin = v[np.isfinite(v)]
        if len(fin) < len(v):
            skipped_lists += 1
        if len(fin):
            mine[k] = float(fin.sum() / len(fin))
    myret[r['d']] = mine
    for k in set(mine) | set(r['ret']):
        a, b = mine.get(k), r['ret'].get(k)
        if (a is None) != (b is None):
            pres_mis.append({'d': r['d'], 'k': k, 'mine': a, 'census': b}); continue
        pairs += 1
        dd = abs(a - b)
        if dd > maxd:
            maxd, worst = dd, {'d': r['d'], 'k': k, 'mine': a, 'census': b}
        if dd > 1e-9:
            over += 1
S2 = {'lists': nlists, 'pairs_compared': pairs, 'presence_mismatch': len(pres_mis), 'presence_examples': pres_mis[:10],
      'max_abs_diff': maxd, 'n_diff_over_1e-9': over, 'worst_pair': worst,
      'lists_with_a_skipped_nonfinite_pick': skipped_lists, 'pick_codes_not_in_universe': bad_codes, 'lists_longer_than_7': long_lists}
log('step2 pairs', pairs, 'max diff', maxd, 'over 1e-9', over, 'presence mismatch', len(pres_mis))

# ---------------------------------------------------------------- step 3: rr for every pick day (all 470 >= 30 sample)
RR = {}
rr_vals = 0; rr_null = 0; rr_max = 0.0; rr_over = 0
assert set(C['rr']) == {r['d'] for r in DAYS}, 'rr keys differ from pick days'
for r in DAYS:
    t = r['t']
    with np.errstate(invalid='ignore', divide='ignore'):
        x = P[:, t + H] / P[:, t] - 1.0
    x = np.where(np.isfinite(x), x, np.nan)
    RR[r['d']] = x
    ref = np.array([np.nan if v is None else float(v) for v in C['rr'][r['d']]])
    a, b = np.isnan(x), np.isnan(ref)
    rr_null += int((a != b).sum())
    both = ~a & ~b
    d = np.abs(x[both] - ref[both])
    rr_vals += int(both.sum())
    if len(d):
        rr_max = max(rr_max, float(d.max()))
        rr_over += int((d > 5.0e-7 + 1e-12).sum())          # census rounds rr to 6 decimals
S3 = {'days_compared': len(DAYS), 'values_compared': rr_vals, 'null_pattern_mismatch': rr_null,
      'max_abs_diff': rr_max, 'n_over_rounding_5e-7': rr_over, 'note': 'census rr is rounded to 6 decimals, so diffs up to 5e-7 are expected'}
log('step3 rr values', rr_vals, 'null mismatch', rr_null, 'max diff', rr_max)

# ---------------------------------------------------------------- step 4: per-land n / mean vs mc.json
def land_days(L):
    return [r['d'] for r in DAYS if (L == 'all' or lab_mine[r['d']] == L)]


S4 = {}
SERIES = {}
for L in ('rise', 'fall', 'all'):
    ds = land_days(L)
    ref = MC['lands'][L]
    st = ref['stats']
    rows = {}
    n_mis = 0; mean_max = 0.0; win_max = 0.0; wb_max = 0.0
    for k in KINDS:
        x = np.array([myret[d][k] for d in ds if k in myret[d]])
        SERIES[(L, k)] = x
        row = {'n': int(len(x)), 'n_mc': st[k]['n']}
        if len(x):
            row.update({'mean': float(x.mean()), 'win': float((x > 0).mean()), 'worst': float(x.min()), 'best': float(x.max())})
        if row['n'] != row['n_mc']:
            n_mis += 1
        if 'mean' in st[k] and len(x):
            row['mean_mc'] = st[k]['mean']
            mean_max = max(mean_max, abs(row['mean'] - st[k]['mean']))
            win_max = max(win_max, abs(row['win'] - st[k]['win']))
            wb_max = max(wb_max, abs(row['worst'] - st[k]['worst']), abs(row['best'] - st[k]['best']))
        rows[k] = row
    allv = np.concatenate([RR[d][np.isfinite(RR[d])] for d in ds])
    S4[L] = {'days_mine': len(ds), 'days_mc': ref['days'], 'dayList_equal': ds == ref['dayList'],
             'n_mismatch_methods': n_mis, 'mean_max_abs_diff': mean_max, 'win_max_abs_diff': win_max,
             'worst_best_max_abs_diff': wb_max,
             'mkt_mean_mine': float(allv.mean()), 'mkt_mean_mc': ref['mkt']['mean'],
             'mkt_up_mine': float((allv > 0).mean()), 'mkt_up_mc': ref['mkt']['up'],
             'methods': rows}
    log('step4', L, 'days', len(ds), 'n mismatch', n_mis, 'mean max diff', mean_max)

# ---------------------------------------------------------------- step 5: own Monte Carlo
CH_B, CH_R = 50_000, 4_000


def boot_pos(x, rng):
    """moving-block bootstrap: ceil(n/5) blocks of 5 consecutive values (n-4 possible starts); count resample means > 0"""
    n = len(x)
    cs = np.concatenate([[0.0], np.cumsum(x)])
    bm = (cs[BLOCK:] - cs[:-BLOCK]) / BLOCK                    # block means, K = n - 4
    K = len(bm); nb = -(-n // BLOCK)
    pos = 0; done = 0
    while done < RUNS:
        m = min(CH_B, RUNS - done)
        idx = np.minimum((rng.random((m, nb)) * K).astype(np.intp), K - 1)
        pos += int(np.count_nonzero(bm[idx].sum(axis=1) > 0.0))
        done += m
    return pos, K, nb


S5 = {}
for li, L in enumerate(('rise', 'fall')):
    rng = np.random.Generator(np.random.SFC64(SEED + 101 * (li + 1)))
    ds = land_days(L); nd = len(ds)
    st = MC['lands'][L]['stats']
    res = {}
    tb = time.time()
    for k in KINDS:
        x = SERIES[(L, k)]
        res[k] = {'n': int(len(x))}
        if len(x) >= 2 * BLOCK:
            p, K, nb = boot_pos(x, rng)
            res[k].update({'mean': float(x.mean()), 'bootShare': p / RUNS, 'blocks': nb, 'starts': K})
    log('step5', L, 'bootstrap done', round(time.time() - tb, 1), 's')
    # random-7 baseline: same days as each method, 7 draws with replacement from finite returns that day
    vals = [RR[d][np.isfinite(RR[d])] for d in ds]
    cnt = np.array([len(v) for v in vals], dtype=float)
    maxc = int(cnt.max())
    flat = np.zeros(nd * maxc)
    for i, v in enumerate(vals):
        flat[i * maxc:i * maxc + len(v)] = v
    offs = (np.arange(nd) * maxc)[None, :, None]
    W = np.array([[1.0 if k in myret[d] else 0.0 for k in KINDS] for d in ds])      # day x method
    nk = W.sum(axis=0)
    mk = np.array([res[k].get('mean', np.nan) for k in KINDS])
    below = np.zeros(36, np.int64); ssum = np.zeros(36); spos = np.zeros(36, np.int64)
    expect = np.array([np.mean([vals[i].mean() for i in range(nd) if W[i, ki]]) if nk[ki] else np.nan for ki in range(36)])
    tr = time.time(); done = 0
    cnt3 = cnt[None, :, None]
    while done < RUNS:
        m = min(CH_R, RUNS - done)
        idx = (rng.random((m, nd, PICK)) * cnt3).astype(np.intp)
        idx = np.minimum(idx, (cnt3 - 1).astype(np.intp))
        idx += offs
        day_mean = np.take(flat, idx).sum(axis=2) / PICK                # m x nd
        S = (day_mean @ W) / np.where(nk > 0, nk, 1.0)                  # m x 36
        below += (S < mk[None, :]).sum(axis=0)
        ssum += S.sum(axis=0)
        spos += (S > 0).sum(axis=0)
        done += m
    log('step5', L, 'random-7 done', round(time.time() - tr, 1), 's')
    bgap = 0.0; rgap = 0.0; mgap = 0.0
    for ki, k in enumerate(KINDS):
        if 'bootShare' not in res[k]:
            continue
        res[k].update({'randBelowShare': int(below[ki]) / RUNS, 'randMean': float(ssum[ki] / RUNS),
                       'randMeanExact': float(expect[ki]), 'randPosShare': int(spos[ki]) / RUNS})
        s = st[k]
        if 'bootPos' in s:
            res[k]['bootShare_mc'] = s['bootPos'] / MC['runs']
            res[k]['randBelowShare_mc'] = s['randBelow'] / MC['runs']
            res[k]['randMean_mc'] = s['randMean']
            res[k]['randPosShare_mc'] = s['randPos'] / MC['runs']
            res[k]['bootGap_pp'] = 100 * (res[k]['bootShare'] - res[k]['bootShare_mc'])
            res[k]['randGap_pp'] = 100 * (res[k]['randBelowShare'] - res[k]['randBelowShare_mc'])
            bgap = max(bgap, abs(res[k]['bootGap_pp']))
            rgap = max(rgap, abs(res[k]['randGap_pp']))
            mgap = max(mgap, abs(res[k]['randMean_mc'] - res[k]['randMeanExact']))
    S5[L] = {'days': nd, 'runs': RUNS, 'seed': SEED + 101 * (li + 1), 'rng': 'numpy SFC64, floor(u*K) indexing',
             'boot_gap_pp_max': bgap, 'rand_gap_pp_max': rgap, 'randMean_mc_vs_exact_max_abs': mgap, 'methods': res}

# ---------------------------------------------------------------- step 6
both_mine = [k for k in KINDS if all(S5[L]['methods'][k].get('bootShare', 0) > 0.95 for L in ('rise', 'fall'))]
both_mc = [k for k in KINDS if all(MC['lands'][L]['stats'][k].get('bootPos', 0) / MC['runs'] > 0.95 for L in ('rise', 'fall'))]
border = []
for k in KINDS:
    for L in ('rise', 'fall'):
        s = S5[L]['methods'][k].get('bootShare')
        if s is not None and abs(s - 0.95) < 0.01:
            border.append({'k': k, 'land': L, 'mine': s, 'mc': S5[L]['methods'][k].get('bootShare_mc')})
both_mean_pos = [k for k in KINDS if all(S4[L]['methods'][k].get('mean', -1) > 0 for L in ('rise', 'fall'))]
g10 = {}
for L in ('rise', 'fall'):
    m = S4[L]['methods']['g10']
    g10[L] = {'n': m['n'], 'mean': m['mean'], 'won_100_becomes': 100 * (1 + m['mean']),
              'bootShare': S5[L]['methods']['g10']['bootShare'], 'randBelowShare': S5[L]['methods']['g10']['randBelowShare'],
              'randMeanExact': S5[L]['methods']['g10']['randMeanExact']}
S6 = {'boot_gt_95_both_mine': both_mine, 'boot_gt_95_both_mc': both_mc, 'lists_equal': both_mine == both_mc,
      'borderline_within_1pp_of_95': border, 'mean_gt_0_both_mine': both_mean_pos,
      'g10': g10, 'g10_mean_gt_0_both': all(g10[L]['mean'] > 0 for L in ('rise', 'fall'))}

out = {'schema': 'allw-recount-1', 'inputs': {'census': SP + 'allw/census.json', 'mc': SP + 'allw/mc.json', 'raw': DATA},
       'runs': RUNS, 'seed': SEED, 'step1_land': S1, 'step2_ret': S2, 'step3_rr': S3, 'step4_land_stats': S4,
       'step5_montecarlo': S5, 'step6': S6, 'took_s': round(time.time() - T0, 1)}
json.dump(out, open(OUTDIR + 'recount%s.json' % TAG, 'w'), ensure_ascii=False, indent=1)
log('saved', OUTDIR + 'recount%s.json' % TAG)
