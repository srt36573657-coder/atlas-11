"""새 방식 배우기(주문 1207-1347 · 사장님 2026-12-07(서울) 13:40 「200만번으로 확대 시켜 1나에 방식으로 몬테카를로를 소거법을 상승할 36가지 계산법을 학습하여 진화시켜서 다각도로 분석을 더 예리하게」 · 13:47 「응」)
  이해 보고 3번 「새 방식은 지난 기록으로 이백만 번 시험해서 꾀마다 셈을 더 낫게 바꿔요」 · 6번 「새 방식이 더 못하면 지금 방식으로 되돌릴 수 있어요」

  한 길(흉내 내 보기 + 소거를 하나로) — 꾀마다
    ① 셈 후보: 지금 셈(su21_s36_now.py MIX · 같은 무게) + 흉내 내 보기로 만든 후보(지금 식에 무게를 고르게 뽑아 줌 · 다른 쪽 식 하나를 더함 — 여러 쪽에서 봄)
    ② 지난 기록 날마다: 소거 열 가지(지금 방식 cuts 그대로)를 지난 회사 가운데 셈 점수 높은 일곱 곳 → 그 꾀가 들고 있는 날수(장부 SELL_DAYS) 뒤 값 ÷ 그날 값 = 그날 고른 곳의 오름
    ③ 다시 뽑기(흉내 내 보기 — 지난 날을 꾀 날수 길이 덩어리로 다시 뽑아 160번) · 후보마다 지금 셈보다 나은 번을 셈
    ④ 소거(앞 열에 일곱 날 — 배우는 날): 고른 날이 열에 여덟이 안 되면 · 앞 절반이나 뒤 절반에서 지금 셈보다 못하면 · 다시 뽑기 160번 가운데 지금 셈보다 나은 번이 열에 아홉(144번)이 안 되면 · 가장 좋은 날 스무 날에 하나를 빼면 지금 셈보다 못하면 → 뺌
    ⑤ 남은 후보 가운데 오름 평균이 가장 큰 셈 → 뒤 열에 셋 날(배울 때 안 본 날)에도 지금 셈보다 나으면 새 셈 · 아니면 지금 셈 그대로(새 방식이 지금보다 못할 수 있음 — 그 꾀는 바꾸지 않음)
  모두 = 후보 12,500개 × 다시 뽑기 160번 = 2,000,000번(거래량으로 고르는 다섯 꾀는 지난 기록에 거래량이 없어 지금 셈 그대로 · 나머지 서른하나에 나눔)
  앞날을 맞히지 않음 — 지난 기록에서 더 잘 맞았던 셈을 고를 뿐 · 사고팔기를 권하지 않음

  쓰는 법: python3 su21_learn.py --data <atlas/data 폴더> --board <board.json> --out <s36-learn.json> [--selftest]
"""
import json, os, sys, hashlib
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import su21_s36_now as NOW   # 지금 방식(12월 7일 굳힘) — feats · terms · cuts · _pct · MIX · EQ

RULE = 's36-learn-v1'
TOTAL = 2_000_000
BOOT = 160                      # 후보마다 다시 뽑기
CANDS = TOTAL // BOOT           # 후보 모두 12,500
K = NOW.K                       # 일곱 곳
SURE = 0.9                      # 다시 뽑기 열에 아홉
DAYS_MIN = 0.8                  # 고른 날 열에 여덟
TOP_CUT = 0.05                  # 가장 좋은 날 스무 날에 하나
TRAIN = 0.7                     # 앞 열에 일곱 날로 배우고 뒤 열에 셋 날로 맞대 봄(배울 때 안 본 날)
SELL_DAYS = {'g01': 4, 'g02': 6, 'g03': 6, 'g04': 4, 'g05': 3, 'g06': 6, 'g07': 4, 'g08': 4, 'g09': 7, 'g10': 7, 'g11': 5, 'g12': 6, 'g13': 4, 'g14': 6, 'g15': 5, 'g16': 9, 'g17': 4, 'g18': 5,
             'g19': 4, 'g20': 4, 'g21': 3, 'g22': 7, 'g23': 8, 'g24': 8, 'g25': 5, 'g26': 4, 'g27': 7, 'g28': 4, 'g29': 4, 'g30': 3, 'g31': 4, 'g32': 4, 'g33': 4, 'g34': 6, 'g35': 5, 'g36': 6}  # su21_settle.mjs SELL_DAYS 그대로
VOLK = tuple(sorted(NOW.BY))    # 거래량 꾀 다섯 — 지금 셈 그대로
POOL = tuple(e for e in NOW.EQ if NOW.EQ[e][2] not in ('오늘 쏠림', '닷새 쏠림', '한 달 쏠림'))  # 거래량 식(쏠림 셋)은 지난 기록에 없음
LEARN = tuple(k for k in NOW.KINDS if k not in VOLK)


def _seed(*xs):
    return int(hashlib.sha256('|'.join(map(str, xs)).encode()).hexdigest()[:12], 16)


def load(data, board):
    """지난 기록 — 판의 365곳 · 날 · 종가 · 업종 · 몸집"""
    B = json.load(open(board, encoding='utf-8'))
    dates = json.load(open(os.path.join(data, 'days.json'), encoding='utf-8'))['dates']
    cond = json.load(open(os.path.join(data, 'cond.json'), encoding='utf-8'))
    capd = {c: cond['co']['cap'][k] for k, c in enumerate(cond['co']['c'])}
    co = {c['code']: c for c in B['companies']}
    codes = sorted(co)
    P = np.full((len(codes), len(dates)), np.nan)
    for i, c in enumerate(codes):
        try: j = json.load(open(os.path.join(data, 'co', c + '.json'), encoding='utf-8'))
        except Exception: continue
        cl, k0 = j.get('close'), j.get('k0')
        if not isinstance(cl, list) or not isinstance(k0, int): continue
        for n, x in enumerate(cl):
            t = n + k0
            if 0 <= t < len(dates) and isinstance(x, (int, float)) and x > 0: P[i, t] = x
    names = sorted(set(co[c]['group']['label'] for c in codes)); ix = {n: i for i, n in enumerate(names)}
    IX = np.array([ix[co[c]['group']['label']] for c in codes])
    cap = np.array([capd.get(c) or np.nan for c in codes], float)
    return codes, dates, P, IX, cap


def panel(codes, P, IX, cap, t0, t1, step=1):
    """날마다 식의 365곳 안 차례(R[식] = 날 × 회사) · 소거 열 가지를 지난 회사(ok = 날 × 회사)"""
    days = list(range(t0, t1, step)); R = {e: np.full((len(days), len(codes)), np.nan) for e in POOL}; ok = np.zeros((len(days), len(codes)), bool)
    for n, t in enumerate(days):
        F = NOW.feats(codes, IX, P, t, cap); T = NOW.terms(F, P, t)
        cut = NOW.cuts(codes, P, t, cap, (), F); ok[n] = np.all(np.vstack([cut[c[0]] for c in NOW.CUT]), axis=0)
        for e in POOL: R[e][n] = NOW._pct(T[e])
    return days, R, ok


def daily(terms, W, R, ok, fwd):
    """셈 하나(식 · 방향 · 무게)로 날마다 고른 일곱 곳의 오름 평균 — 고를 곳이 일곱이 안 되는 날은 nan"""
    S = None
    for (e, d), w in zip(terms, W):
        s = R[e] if d > 0 else 1.0 - R[e]
        S = w * s if S is None else S + w * s
    S = np.where(ok & np.isfinite(S) & np.isfinite(fwd), S, -np.inf)
    top = np.argpartition(-S, K - 1, axis=1)[:, :K]
    v = np.take_along_axis(S, top, axis=1); f = np.take_along_axis(fwd, top, axis=1)
    out = np.where(np.all(np.isfinite(v), axis=1), np.nanmean(f, axis=1), np.nan)
    return out


def cands(k, n, rng):
    """셈 후보 n 개 — 0 = 지금 셈(같은 무게) · 반은 지금 식에 무게만 · 반은 다른 쪽 식 하나를 더함"""
    base = [tuple(x) for x in NOW.MIX[k]]
    out = [(base, np.full(len(base), 1.0 / len(base)))]
    extra = [e for e in POOL if e not in {b[0] for b in base}]
    while len(out) < n:
        if rng.random() < 0.5:
            t = list(base)
        else:
            t = list(base) + [(extra[int(rng.integers(len(extra)))], 1 if rng.random() < 0.5 else -1)]
        out.append((t, rng.dirichlet(np.ones(len(t)))))
    return out


def _trim(y):
    f = np.sort(y[np.isfinite(y)]); n = int(len(f) * (1 - TOP_CUT))
    return float(np.mean(f[:n])) if n else np.nan


def blocks(nd, H, rng, B):
    """다시 뽑기 — 꾀 날수 길이 덩어리로 지난 날을 다시 뽑음(B 번 × 날 차례)"""
    nb = int(np.ceil(nd / H)); st = rng.integers(0, max(1, nd - H + 1), size=(B, nb))
    return (st[:, :, None] + np.arange(H)[None, None, :]).reshape(B, -1)[:, :nd]


def learn(codes, dates, P, IX, cap, t0=None, t1=None, step=1, log=print):
    T = len(dates); Hmax = max(SELL_DAYS.values())
    t0 = t0 or 260; t1 = t1 or T - Hmax - 1
    days, R, ok = panel(codes, P, IX, cap, t0, t1, step)
    nper = {k: CANDS // len(LEARN) + (1 if i < CANDS % len(LEARN) else 0) for i, k in enumerate(LEARN)}
    res, draws = {}, 0
    for k in NOW.KINDS:
        cur = [list(x) for x in NOW.MIX[k]]
        if k in VOLK:
            res[k] = {'from': 'now', 'why': '사고판 양으로 고르는 꾀 — 지난 기록에 사고판 양이 없어 지금 셈 그대로', 'terms': [[e, d, round(1 / len(cur), 4)] for e, d in cur]}
            continue
        H = SELL_DAYS[k]
        with np.errstate(invalid='ignore', divide='ignore'):
            fwd = np.vstack([P[:, t + H] / P[:, t] - 1.0 for t in days])
        rng = np.random.default_rng(_seed('s36-learn', k))
        C = cands(k, nper[k], rng)
        Y = np.vstack([daily(t, w, R, ok, fwd) for t, w in C])          # 후보 × 날
        nd = len(days); ntr = int(nd * TRAIN)                              # 앞 열에 일곱 = 배우는 날 · 뒤 열에 셋 = 맞대 보는 날(배울 때 안 봄)
        Ytr, Yte = Y[:, :ntr], Y[:, ntr:]
        mean = lambda A: np.where(np.isfinite(A).any(axis=1), np.nanmean(np.where(np.isfinite(A), A, np.nan), axis=1), -np.inf)
        cover = np.isfinite(Ytr).mean(axis=1); m = mean(Ytr); h = ntr // 2; h1, h2 = mean(Ytr[:, :h]), mean(Ytr[:, h:])
        idx = blocks(ntr, H, rng, BOOT)                                   # 다시 뽑기 160번 — 모든 후보가 같은 뽑기
        Bm = np.stack([mean(Ytr[:, ix]) for ix in idx], axis=1)           # 후보 × 다시 뽑기
        win = (Bm > Bm[0:1, :]).mean(axis=1); draws += len(C) * BOOT
        trim = np.array([_trim(y) for y in Ytr])                          # 가장 좋은 날 스무 날에 하나를 뺀 평균
        keep = (cover >= DAYS_MIN) & (h1 > h1[0]) & (h2 > h2[0]) & (win >= SURE) & (trim > trim[0]) & (m > m[0])
        keep[0] = False
        kept = int(keep.sum()); best = int(np.argmax(np.where(keep, m, -np.inf))) if kept else 0
        te = mean(Yte); test_ok = bool(kept and te[best] > te[0])         # 맞대 보는 날에도 지금 셈보다 나아야 바꿈
        if not test_ok: best = 0
        t, w = C[best]
        res[k] = {'from': 'learned' if test_ok else 'now', 'H': H, 'cand': len(C), 'boot': BOOT, 'kept': kept,
                  'terms': [[e, int(d), round(float(x), 4)] for (e, d), x in zip(t, w)],
                  'now': {'train': round(float(m[0]), 6), 'test': round(float(te[0]), 6), 'cover': round(float(cover[0]), 4)},
                  'new': {'train': round(float(m[best]), 6), 'test': round(float(te[best]), 6), 'cover': round(float(cover[best]), 4), 'win': round(float(win[best]), 4)},
                  'why': ('배우는 날 다시 뽑기 열에 아홉 넘게 · 맞대 보는 날에도 지금 셈보다 나았어요' if test_ok else
                          '배우는 날에는 나았지만 맞대 보는 날에 지금 셈보다 못해 지금 셈 그대로예요' if kept else '지금 셈보다 꾸준히 나은 셈이 없어 지금 셈 그대로예요')}
        log(k, res[k]['from'], kept, res[k]['now']['train'], res[k]['new']['train'], res[k]['now']['test'], res[k]['new']['test'])
    return {'schema': 'su21-s36-learn-1', 'rule': RULE, 'total': draws, 'boot': BOOT, 'cands': sum(r.get('cand', 0) for r in res.values()),
            'from': dates[days[0]], 'to': dates[days[-1]], 'days': len(days), 'step': step, 'k': K, 'pool': list(POOL), 'vol': list(VOLK), 'now': 's36-v3', 'kinds': res}


if __name__ == '__main__':
    a = sys.argv[1:]
    arg = lambda k, d=None: a[a.index(k) + 1] if k in a and a.index(k) + 1 < len(a) else d
    if '--selftest' in a:
        assert CANDS * BOOT == TOTAL == 2_000_000 and len(LEARN) == 31 and len(VOLK) == 5 and len(POOL) == 25
        rng = np.random.default_rng(1); C = cands('g01', 50, rng)
        assert len(C) == 50 and [tuple(x) for x in C[0][0]] == [tuple(x) for x in NOW.MIX['g01']] and np.allclose(C[0][1], 1 / 3) and all(abs(w.sum() - 1) < 1e-9 for _, w in C)
        ix = blocks(100, 7, rng, 5); assert ix.shape == (5, 100) and ix.max() < 100 and ix.min() >= 0
        print('selftest ok')
        sys.exit(0)
    codes, dates, P, IX, cap = load(arg('--data'), arg('--board'))
    out = learn(codes, dates, P, IX, cap, step=int(arg('--step', '1')))
    s = json.dumps(out, ensure_ascii=False)
    if arg('--out'): open(arg('--out'), 'w', encoding='utf-8').write(s + '\n')
    print('total', out['total'], 'learned', sum(1 for r in out['kinds'].values() if r['from'] == 'learned'), out['from'], out['to'], out['days'])
