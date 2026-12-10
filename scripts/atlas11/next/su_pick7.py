"""꾀 일곱 새 장부 — 고르기(주문 1211-0150 · 사장님 2026-12-11(서울) 01:41 「이꾀에 들어온 상승이 기대 되는 종목을 찾아라 … 몬태카르로 방식 100만번 …
  각 꾀애서 11개 … 소거법 100만번 … cia방식으로 하나씩 탈락시켜 각 꾀에 3개 종목을 매일 발굴하여 … 5거랴일 동안 총 6억에 금액만큼 매수 …
  평균 보편적은 매수율을 지키며 이 꾀들에 수익율을 ㅊ 적」 · 01:49 · 01:50 「총 2570개 종목중에 이 7가지에 꾀에 가까운 365개에 종목을 우선적으로 발굴해
  단 만원 이하에 종목은 제외 … 찾을때 몬테카를로 소거법 100만번 다영한 각도호 하서 찾아내」 · 01:55 「응」 — docs/design/pick7-2026-12-11/order-0150.txt)
  꾀 일곱 = 꾸준 탭 사진의 차례(적 첩자 쓰기 · 먼 데 사귀고 가까운 데 치기 · 기둥 바꾸기 · 미인 꾀 · 웃음 속 칼 · 불난 틈 타기 · 대신 쓰러지기)

  장날 D 하루 한 번(오후 2시 값이 모인 뒤 첫 올리기) — 한 번 적으면 고치지 않음(올리기 작업만 --keep 으로 장부 reports/atlas11/su21/pick7.json 에 적음)
    바탕: 모든 회사(dist/atlas/data · 2,557곳)의 D 앞 장날까지 종가 + D 오후 2시 바로 전 값(네이버 분봉 13:59 봉까지 마지막 값 · reports/atlas11/su-now/bars/D.json 의 w)
      — D 장 끝 값 · D 오후 2시 뒤 값은 쓰지 않음(나중에 다시 세도 같은 바탕)
    ① 오후 2시 값이 1만 원 이하인 회사는 뺌(값이 없는 회사도 뺌)
    ② 꾀 일곱에 가까운 365곳 — 꾀마다 「꾀 뜻」(su21_s36.means)에 맞고 꾀 점수(su21_s36.mixscore · 지금 새 방식 무게)가 있는 곳만
       흉내 내 보기 1,000,000번(꾀마다 고르게 나눔 · 번마다 식 무게를 흔들고 식 하나를 빼 보기도 하는 여러 각도) → 꾀마다 가까운 52곳 안에 든 몫(가까움)
       소거 1,000,000번(정보기관처럼 반대 증거 일곱 — 번마다 증거 무게를 새로 뽑아 반대 증거가 가장 많은 곳부터 하나씩 빼 꾀 무리마다 52곳 남김) → 남은 몫
       → 꾀 무리(가장 가까운 꾀)마다 남은 몫 큰 차례로 52곳 · 모자라면 다른 무리에서 남은 몫 차례로 채워 모두 365곳
    ③ 꾀마다 11곳 — 365곳 가운데 그 꾀 무리(가장 가까운 꾀가 그 꾀인 곳 · 꾀끼리 겹치지 않음) · 흉내 내 보기 1,000,000번(꾀마다 고르게 · 열두 각도 = 지난 250 · 120 · 60 장날 × 날 하나씩 · 닷새 묶음 × 그대로 · 요즘 흔들림에 맞춤)
       → 닷새 뒤 값이 오를 몫(오를 확률)이 큰 차례 11곳(같으면 평균 오름 · 번호)
    ④ 꾀마다 3곳 — 11곳을 소거 1,000,000번(꾀마다 고르게 · 반대 증거 일곱 · 겹침 증거는 남은 곳끼리 다시 셈) · 번마다 하나씩 여덟 곳을 빼고 남은 셋을 셈 → 남은 몫 큰 차례 3곳
    씨앗 = 규칙 · 날 · 단계 · 꾀(같은 바탕이면 같은 결과)
  앞날을 맞히지 않음 — 지난 기록으로 센 몫일 뿐 · 사고팔기를 권하지 않음 · 진짜 돈이 오가지 않음(가짜 돈 장부)
  쓰는 법: python3 scripts/atlas11/next/su_pick7.py --live <dist> --repo <저장소> [--day YYYY-MM-DD] [--keep] [--now ISO]
           python3 scripts/atlas11/next/su_pick7.py --selftest
"""
import argparse, datetime, hashlib, json, os, sys
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import su21_s36 as S36

RULE = 'pick7-v1'
SCHEMA = 'su-pick7-book-1'
KINDS7 = ('g33', 'g23', 'g25', 'g31', 'g10', 'g05', 'g11')   # 꾸준 탭 사진 차례(주문 1211-0141)
FROM = '2026-12-11'
WEEK = ('2026-12-11', '2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17')   # 다섯 장날(평일 · 쉬는 날 없음 — 장이 안 연 날은 고르지 않음)
PX_MIN = 10000.0        # 오후 2시 값이 이 값 이하면 뺌(만 원 이하 제외)
POOL = 365
QUOTA = 52              # 꾀 무리마다 · 7 × 52 = 364 + 1
ELEVEN = 11
THREE = 3
RUNS = 1_000_000        # 단계마다(꾀마다 고르게 나눔)
HORIZON = 5             # 닷새 뒤
WINS = (250, 120, 60)
NEED = 260              # 지난 종가가 이만큼 있어야 셈(su21_s36.NEED_T 와 같음)
COVER = 0.9             # 오후 2시 값을 받은 회사가 이만큼 넘어야 그날을 셈
SIGMA = 0.5             # 가까움 — 식 무게 흔들기(로그 정규 · 표준편차)
DROP = 1.0 / 3          # 가까움 — 식 하나를 빼 보는 몫(식이 둘 이상일 때)
BATCH = 4000
UP_EPS = 1e-5          # 닷새 뒤 합이 이만큼 넘어야 「오름」 — 값이 제자리로 돌아온 닷새(합 0 · 셈 찌꺼기 ±1e-17)는 오름이 아님(따로 다시 세는 검사와 같은 잣대)
EVID_A = ('far', 'small', 'wild', 'limit', 'split', 'halt', 'gap')
EVID_C = ('prob', 'down', 'wild', 'hot', 'small', 'far', 'same')
SAY_A = {'far': '꾀와 덜 가까움', 'small': '몸집이 작음', 'wild': '값이 심하게 흔들림', 'limit': '한 달 안에 끝까지 오르내린 날', 'split': '주식을 쪼개거나 합친 흔적',
         'halt': '거래가 멈춘 날', 'gap': '빠진 값'}
SAY_C = {'prob': '오를 몫이 작음', 'down': '크게 질 때가 큼', 'wild': '값이 심하게 흔들림', 'hot': '닷새 동안 이미 많이 오름', 'small': '몸집이 작음',
         'far': '꾀와 덜 가까움', 'same': '남은 곳과 같이 움직임'}


def seed_of(*xs):
    return int(hashlib.sha256('|'.join(map(str, (RULE,) + xs)).encode()).hexdigest()[:16], 16)


def split_runs(n, k):
    """n 번을 k 몫으로 고르게(앞 몫이 하나씩 더)"""
    return [n // k + (1 if i < n % k else 0) for i in range(k)]


def pct(x):
    return S36._pct(x)


# ── ② 가까운 365곳 ──
def closeness(T, ok, runs, day):
    """꾀마다 가까움 몫 — {k: 몫 배열(N)} · 가까운 52곳 안에 든 번 수 ÷ 그 꾀 번 수"""
    N = len(next(iter(T.values())))
    Q = {}
    out, used = {}, {}
    for k, n in zip(KINDS7, split_runs(runs, len(KINDS7))):
        E = S36.MIX[k]
        cols = np.where(ok[k])[0]
        cnt = np.zeros(N)
        used[k] = n
        if len(cols) == 0 or n == 0:
            out[k] = cnt; continue
        Qk = []
        for e, d, w in E:
            if e not in Q: Q[e] = pct(T[e])
            q = Q[e] if d > 0 else 1.0 - Q[e]
            Qk.append(q[cols])
        Qk = np.array(Qk)                      # 식 × 후보
        w0 = np.array([w for _, _, w in E], float)
        K = min(QUOTA, len(cols))
        rng = np.random.default_rng(seed_of(day, 'A-mc', k))
        left = n
        while left > 0:
            b = min(BATCH, left); left -= b
            W = w0 * np.exp(SIGMA * rng.standard_normal((b, len(E))))
            if len(E) >= 2:
                drop = rng.random(b) < DROP
                which = rng.integers(0, len(E), b)
                W[drop, which[drop]] = 0.0
            W = W / W.sum(axis=1, keepdims=True)
            S = W @ Qk                           # 번 × 후보
            if K >= S.shape[1]:
                cnt[cols] += b; continue
            thr = np.partition(S, S.shape[1] - K, axis=1)[:, S.shape[1] - K][:, None]
            cnt[cols] += (S >= thr).sum(axis=0)
        out[k] = cnt / n
    return out, used


def evidence_a(F, C, cap, near):
    """반대 증거 일곱(0 ~ 1 · 클수록 반대) — 365곳 소거"""
    with np.errstate(invalid='ignore'):
        e = {'far': 1.0 - near,
             'small': 1.0 - np.nan_to_num(pct(np.asarray(cap, float)), nan=0.0),
             'wild': np.nan_to_num(pct(F['vol20']), nan=1.0),
             'limit': (~C['limit']).astype(float),
             'split': (~C['split']).astype(float),
             'halt': (~C['halt']).astype(float),
             'gap': (~(C['m21'] & C['y240'])).astype(float)}
    return np.array([e[x] for x in EVID_A])


def eliminate_groups(Ev, group, quota, runs, day):
    """소거 runs 번 — 번마다 증거 무게(디리클레 1)를 뽑아 무리마다 반대가 가장 큰 곳부터 하나씩 빼 quota 곳 남김 → 남은 번 수"""
    M = Ev.shape[1]
    keep = np.zeros(M)
    rng = np.random.default_rng(seed_of(day, 'A-el'))
    gs = [np.where(group == g)[0] for g in range(len(KINDS7))]
    left = runs
    while left > 0:
        b = min(BATCH, left); left -= b
        W = rng.dirichlet(np.ones(Ev.shape[0]), b)
        S = W @ Ev                                   # 번 × 후보(반대 크기)
        for idx in gs:
            if len(idx) == 0: continue
            if len(idx) <= quota:
                keep[idx] += b; continue
            Sg = S[:, idx] + np.arange(len(idx))[None, :] * 1e-12
            # 하나씩 빼기 = 반대가 큰 곳부터 len - quota 곳을 뺌 → 반대가 작은 quota 곳이 남음(같으면 번호 앞 곳이 남음 · 1e-12 × 번호)
            surv = np.argpartition(Sg, quota - 1, axis=1)[:, :quota]
            keep += np.bincount(idx[surv.ravel()], minlength=M)
    return keep


# ── ③ 꾀마다 11곳 — 닷새 뒤 오를 몫 ──
def angles():
    return [(w, blk, sc) for w in WINS for blk in (False, True) for sc in (False, True)]


def future_mc(LR, runs, day, k, chunk=48):
    """LR = 후보 × 지난 장날 로그 오름(D 앞 장날까지 · 오늘 반나절은 뺌) · 열두 각도 → (오를 몫, 평균, 크게 질 때 평균(아래 5 몫))
       후보가 많으면 묶음으로 나눠 같은 씨앗으로 다시 뽑음(뽑는 날은 후보 수와 상관없어 모두 같은 날을 씀)"""
    if LR.shape[0] > chunk:
        parts = [future_mc(LR[i:i + chunk], runs, day, k, chunk) for i in range(0, LR.shape[0], chunk)]
        return tuple(np.concatenate([p[x] for p in parts]) for x in range(3))
    n, H = LR.shape
    A = angles()
    rng = np.random.default_rng(seed_of(day, 'B-mc', k))
    Z = np.nan_to_num(LR)
    v20 = np.nanstd(LR[:, -20:], axis=1)
    sims = []
    per = split_runs(runs, len(A))
    for (w, blk, sc), m in zip(A, per):
        if m == 0: continue
        X = Z[:, -w:]
        if sc:
            vw = np.nanstd(LR[:, -w:], axis=1)
            with np.errstate(invalid='ignore', divide='ignore'):
                f = np.where((vw > 0) & np.isfinite(v20), v20 / vw, 1.0)
            X = X * f[:, None]
        if blk:
            cs = np.concatenate([np.zeros((n, 1)), np.cumsum(X, axis=1)], axis=1)
            B5 = cs[:, HORIZON:] - cs[:, :-HORIZON]       # 닷새 묶음 합(w - 4 개)
            idx = rng.integers(0, B5.shape[1], m)
            sims.append(B5[:, idx].astype(np.float32))
        else:
            out = np.zeros((n, m), np.float32)
            left, at = m, 0
            while left > 0:
                b = min(50000, left); left -= b
                idx = rng.integers(0, w, (b, HORIZON))
                out[:, at:at + b] = X[:, idx].sum(axis=2); at += b
            sims.append(out)
    Sm = np.concatenate(sims, axis=1)
    up = (Sm > UP_EPS).mean(axis=1)
    mean = Sm.mean(axis=1, dtype=np.float64)
    q = max(1, int(Sm.shape[1] * 0.05))
    low = np.partition(Sm, q - 1, axis=1)[:, :q].mean(axis=1, dtype=np.float64)
    return up, mean, low


# ── ④ 꾀마다 3곳 — 하나씩 여덟 곳 빼기 ──
def eliminate_three(Ev, Cabs, runs, day, k):
    """Ev = 증거 여섯(겹침 빼고) × 11 · Cabs = 11 × 11 같이 움직임(절댓값 · 대각 0) → 남은 번 수"""
    n = Ev.shape[1]
    keep = np.zeros(n)
    rng = np.random.default_rng(seed_of(day, 'C-el', k))
    left = runs
    tie = np.arange(n)[None, :] * 1e-12
    while left > 0:
        b = min(20000, left); left -= b
        W = rng.dirichlet(np.ones(len(EVID_C)), b)
        base = W[:, :-1] @ Ev                       # 번 × 11
        alive = np.ones((b, n), bool)
        for _ in range(n - THREE):
            cnt = alive.sum(axis=1, keepdims=True) - 1
            same = (alive.astype(float) @ Cabs) / np.maximum(cnt, 1)
            # 겹침 = 남은 곳끼리 같이 움직인 평균을 남은 곳 안 차례(0 ~ 1)로
            s2 = np.where(alive, same, -np.inf)
            rk = np.argsort(np.argsort(s2, axis=1, kind='stable'), axis=1, kind='stable').astype(float)
            na = alive.sum(axis=1, keepdims=True)
            rk = (rk - (n - na)) / np.maximum(na - 1, 1)
            score = base + W[:, -1:] * rk + tie
            score = np.where(alive, score, -np.inf)
            worst = score.argmax(axis=1)
            alive[np.arange(b), worst] = False
        keep += alive.sum(axis=0)
    return keep


# ── 바탕 읽기 ──
def load_base(live, day, bars):
    J = lambda p: json.load(open(p, encoding='utf-8'))
    dates = J(os.path.join(live, 'atlas/data/days.json'))['dates']
    mk = J(os.path.join(live, 'atlas/data/mkt.json'))['companies']
    cond = J(os.path.join(live, 'atlas/data/cond.json'))
    capd = {c: cond['co']['cap'][j] for j, c in enumerate(cond['co']['c'])}
    past = [d for d in dates if d < day]
    T0 = len(past)
    codes, rows, ind, cap, px2 = [], [], [], [], []
    w = (bars or {}).get('w') or {}
    for c in sorted(mk):
        try: co = J(os.path.join(live, 'atlas/data/co', c + '.json'))
        except Exception: continue
        cl, k0 = co.get('close'), co.get('k0')
        if not isinstance(cl, list) or not isinstance(k0, int): continue
        a = np.full(T0 + 1, np.nan)
        for j, x in enumerate(cl):
            t = j + k0
            if 0 <= t < T0 and isinstance(x, (int, float)) and x > 0: a[t] = x
        v = w.get(c)
        p2 = float(v[0]) if isinstance(v, list) and v and isinstance(v[0], (int, float)) and v[0] > 0 else np.nan
        a[T0] = p2
        codes.append(c); rows.append(a); ind.append(str((mk.get(c) or {}).get('i') or '?')); cap.append(capd.get(c) if isinstance(capd.get(c), (int, float)) else np.nan); px2.append(p2)
    return {'codes': codes, 'P': np.array(rows), 'ind': ind, 'cap': np.array(cap, float), 'px2': np.array(px2), 'T': T0, 'last': past[-1] if past else None}


def pick_day(base, day, runs=RUNS):
    """한 날 고르기 — base = load_base(…) → 적을 기록(dict)"""
    codes, P, ind, cap, px2, t = base['codes'], base['P'], base['ind'], base['cap'], base['px2'], base['T']
    Nall = len(codes)
    hist = np.isfinite(P[:, :t]).sum(axis=1)
    priced = np.isfinite(px2)
    keepU = priced & (px2 > PX_MIN) & (hist >= NEED)
    U = np.where(keepU)[0]
    uc = [codes[j] for j in U]
    PU = P[U]; capU = cap[U]
    names = sorted(set(ind[j] for j in U)); IXI = {n: i for i, n in enumerate(names)}
    IX = np.array([IXI[ind[j]] for j in U])
    F = S36.feats(uc, IX, PU, t, capU)
    C = S36.cuts(uc, PU, t, capU, set(), F)
    Mn = S36.means(F, PU, t)
    T = S36.terms(F, PU, t)
    Qs = {}
    score = {k: S36.mixscore(k, T, Qs) for k in KINDS7}
    ok = {k: np.logical_and.reduce(list(Mn[k].values())) & np.isfinite(score[k]) for k in KINDS7}
    # ② 가까움 → 소거
    near, usedA = closeness(T, ok, runs, day)
    NR = np.array([near[k] for k in KINDS7])           # 꾀 × 회사
    best = NR.argmax(axis=0); bestv = NR.max(axis=0)
    cand = np.where(bestv > 0)[0]
    Ev = evidence_a(F, C, capU, bestv)[:, cand]
    keepA = eliminate_groups(Ev, best[cand], QUOTA, runs, day)
    sA = keepA / runs
    pool = []
    for g in range(len(KINDS7)):
        idx = [j for j in range(len(cand)) if best[cand[j]] == g]
        idx.sort(key=lambda j: (-sA[j], -bestv[cand[j]], uc[cand[j]]))
        pool += idx[:QUOTA]
    taken = set(pool)
    rest = sorted([j for j in range(len(cand)) if j not in taken], key=lambda j: (-sA[j], -bestv[cand[j]], uc[cand[j]]))
    pool += rest[:POOL - len(pool)]
    poolU = [cand[j] for j in pool]                     # U 안 번호
    inPool = set(poolU)
    # ③ 꾀마다 11곳
    LR = np.log(PU[:, 1:t + 1] / PU[:, :t])
    LR[~np.isfinite(LR)] = np.nan
    eleven, three, statsB, chk = {}, {}, {}, {}
    per = split_runs(runs, len(KINDS7))
    for gi, (k, nB) in enumerate(zip(KINDS7, per)):
        ck = sorted([j for j in poolU if best[j] == gi], key=lambda j: uc[j])   # 그 꾀 무리(가장 가까운 꾀가 이 꾀인 곳) — 꾀끼리 겹치지 않음
        if not ck:
            eleven[k], three[k] = [], []; continue
        up, mean, low = future_mc(LR[ck][:, :-1], nB, day, k)
        order = sorted(range(len(ck)), key=lambda i: (-up[i], -mean[i], uc[ck[i]]))[:ELEVEN]
        E11 = [ck[i] for i in order]
        eleven[k] = [{'c': uc[j], 'up': round(float(up[i]), 6), 'mean': round(float(mean[i]), 6), 'low': round(float(low[i]), 6), 'near': round(float(near[k][j]), 6)}
                     for i, j in zip(order, E11)]
        statsB[k] = {'cand': len(ck)}
        if len(E11) <= THREE:
            three[k] = [{'c': uc[j], 'keep': nB} for j in E11]; continue
        # ④ 3곳 — 증거(11곳 안 차례 0 ~ 1)
        upv = np.array([up[i] for i in order]); lowv = np.array([low[i] for i in order])
        with np.errstate(invalid='ignore'):
            ev = {'prob': 1.0 - pct(upv), 'down': 1.0 - pct(lowv), 'wild': pct(F['vol20'][E11]), 'hot': pct(F['r5'][E11]),
                  'small': 1.0 - pct(capU[E11]), 'far': 1.0 - pct(np.array([near[k][j] for j in E11]))}
        Ev3 = np.nan_to_num(np.array([ev[x] for x in EVID_C[:-1]]), nan=0.5)
        Z = np.nan_to_num(LR[E11][:, :-1][:, -60:])
        Zc = Z - Z.mean(axis=1, keepdims=True)
        den = np.sqrt((Zc * Zc).sum(axis=1))
        with np.errstate(invalid='ignore', divide='ignore'):
            Cm = (Zc @ Zc.T) / np.outer(den, den)
        Cabs = np.abs(np.nan_to_num(Cm)); np.fill_diagonal(Cabs, 0.0)
        keepC = eliminate_three(Ev3, Cabs, nB, day, k)
        o3 = sorted(range(len(E11)), key=lambda i: (-keepC[i], -upv[i], uc[E11[i]]))[:THREE]
        three[k] = [{'c': uc[E11[i]], 'keep': int(keepC[i])} for i in o3]
        for row, i in zip(eleven[k], range(len(E11))):
            row['keep'] = int(keepC[i]); row['ev'] = [round(float(Ev3[x][i]), 6) for x in range(len(EVID_C) - 1)]
        # 검사용 바탕(따로 다시 세는 검사 check_su 80 · scripts/atlas11/next/check_p7.mjs — 11곳의 지난 장날 로그 오름 250 · 같이 움직임 11 × 11 · 증거 여섯 · 이 셈의 오를 몫 · 남은 번 수 · 꾀 번 수)
        L11 = LR[E11][:, :-1][:, -max(WINS):]
        chk[k] = {'c': [uc[j] for j in E11], 'lr': [[None if not np.isfinite(v) else round(float(v), 6) for v in row] for row in L11],
                  'cabs': [[round(float(v), 6) for v in row] for row in Cabs], 'ev': [[round(float(v), 6) for v in Ev3[x]] for x in range(len(EVID_C) - 1)],
                  'up': [r['up'] for r in eleven[k]], 'keep': [int(keepC[i]) for i in range(len(E11))], 'nb': int(nB)}
    return {
        'day': day, 'rule': RULE, 'hm': '14:00', 'last': base['last'],
        'universe': {'all': Nall, 'priced': int(priced.sum()), 'cheap': int((priced & (px2 <= PX_MIN)).sum()), 'short': int((priced & (px2 > PX_MIN) & (hist < NEED)).sum()), 'in': int(len(U))},
        'near': {k: int(ok[k].sum()) for k in KINDS7},
        'pool': [{'c': uc[cand[j]], 'k': KINDS7[best[cand[j]]], 'near': round(float(bestv[cand[j]]), 6), 'keep': round(float(sA[j]), 6), 'px2': float(px2[U[cand[j]]])} for j in pool],
        'eleven': eleven, 'three': three,
        'runs': {'a-mc': int(sum(usedA.values())), 'a-el': runs, 'b-mc': runs, 'c-el': runs},
        'cand': {k: statsB.get(k, {}).get('cand', 0) for k in KINDS7},
        'px2': {r['c']: float(px2[U[uc.index(r['c'])]]) for k in KINDS7 for r in three[k]},
        'chk': chk,
    }


def prev_weekday(day):
    """바로 앞 평일(토 · 일 건너뜀 — 12월 11일 ~ 17일 다섯 장날 사이에는 쉬는 날이 없음)"""
    d = datetime.date.fromisoformat(day) - datetime.timedelta(days=1)
    while d.weekday() >= 5: d -= datetime.timedelta(days=1)
    return d.isoformat()


def trading_ok(bars, base):
    """그날 고를 수 있나 — 오후 2시 값을 받은 회사 몫(지난 종가가 있는 회사 가운데) · 지난 종가가 있는 회사가 모든 회사의 8할 넘게(옛 자료로 고르지 않게)"""
    w = (bars or {}).get('w') or {}
    t = base['T']
    has = np.isfinite(base['P'][:, t - 1]) if t >= 1 else np.zeros(len(base['codes']), bool)
    n = int(has.sum())
    got = sum(1 for j, c in enumerate(base['codes']) if has[j] and c in w)
    return n > 0 and n >= 0.8 * len(base['codes']) and got >= COVER * n, got, n


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--live'); ap.add_argument('--repo'); ap.add_argument('--day'); ap.add_argument('--keep', action='store_true')
    ap.add_argument('--now'); ap.add_argument('--runs', type=int, default=RUNS); ap.add_argument('--selftest', action='store_true')
    A = ap.parse_args()
    if A.selftest:
        return selftest()
    bookF = os.path.join(A.repo, 'reports/atlas11/su21/pick7.json')
    try: book = json.load(open(bookF, encoding='utf-8'))
    except Exception: book = {'schema': SCHEMA, 'rule': RULE, 'from': FROM, 'week': list(WEEK), 'kinds': list(KINDS7), 'days': {}}
    assert book.get('schema') == SCHEMA and book.get('rule') == RULE, '장부 꼴'
    now = datetime.datetime.fromisoformat((A.now or datetime.datetime.now(datetime.timezone.utc).isoformat()).replace('Z', '+00:00'))
    kst = now.astimezone(datetime.timezone(datetime.timedelta(hours=9)))
    today, hm = kst.strftime('%Y-%m-%d'), kst.strftime('%H:%M')
    days = [A.day] if A.day else [d for d in WEEK if d <= today and d not in book['days']]
    did, chks = [], {}
    for d in days:
        if d in book['days']: continue
        if d == today and hm < '14:01': continue
        bf = os.path.join(A.repo, 'reports/atlas11/su-now/bars', d + '.json')
        try: bars = json.load(open(bf, encoding='utf-8'))
        except Exception: bars = None
        if not bars: print('꾀 일곱 ' + d + ' — 오후 2시 값 파일 없음'); continue
        base = load_base(A.live, d, bars)
        if base['last'] != prev_weekday(d):  # 굴린 자료가 바로 앞 장날까지 오지 않았으면(종가를 못 받은 회차) 고르지 않음 — 다음 회차에 다시
            print('꾀 일곱 %s — 지난 장 끝 값 날이 %s 이라 고르지 않음(%s 이어야 함)' % (d, base['last'], prev_weekday(d))); continue
        ok, got, n = trading_ok(bars, base)
        if not ok: print('꾀 일곱 %s — 오후 2시 값 %d / %d 곳(모자람)' % (d, got, n)); continue
        rec = pick_day(base, d, A.runs)
        rec['at'] = now.astimezone(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'); rec['cover'] = [got, n]
        chk = rec.pop('chk')
        book['days'][d] = rec; did.append(d); chks[d] = chk
        print('꾀 일곱 %s — %d곳 → 1만 원 넘는 곳 %d → 365곳 → 꾀마다 11 → 3 : %s' % (d, rec['universe']['all'], rec['universe']['in'], ' · '.join(k + ' ' + ','.join(x['c'] for x in rec['three'][k]) for k in KINDS7)))
    if did and A.keep:
        os.makedirs(os.path.dirname(bookF), exist_ok=True)
        tmp = bookF + '.tmp'
        with open(tmp, 'w', encoding='utf-8') as f: json.dump(book, f, ensure_ascii=False, separators=(',', ':'))
        os.replace(tmp, bookF)
        cd = os.path.join(A.repo, 'reports/atlas11/su21/pick7-chk'); os.makedirs(cd, exist_ok=True)
        for d, c in chks.items():
            with open(os.path.join(cd, d + '.json'), 'w', encoding='utf-8') as f: json.dump({'schema': 'su-pick7-chk-1', 'rule': RULE, 'day': d, 'evid': list(EVID_C), 'wins': list(WINS), 'horizon': HORIZON, 'k': c}, f, ensure_ascii=False, separators=(',', ':'))
        print('꾀 일곱 장부에 적음 — ' + ', '.join(did))
    elif did:
        print('꾀 일곱 — 올리기 작업이 아니라 장부에 적지 않음(셈만 함)')
    else:
        print('꾀 일곱 — 새로 고를 날 없음(적은 날 %d)' % len(book['days']))


def selftest():
    """가짜 바탕으로 걸음마다 맞는지 — 작은 수로 느린 셈과 맞댐"""
    rng = np.random.default_rng(7)
    N, T = 400, 300
    LRm = rng.normal(0.0004, 0.02, (N, T)); LRm[::7] += 0.001
    P = np.exp(np.concatenate([np.zeros((N, 1)), np.cumsum(LRm, axis=1)], axis=1)) * 20000
    P[:40] *= 0.3                                   # 앞 40곳은 1만 원 아래로
    codes = ['%06d' % (j + 1) for j in range(N)]
    base = {'codes': codes, 'P': P, 'ind': ['업종%d' % (j % 12) for j in range(N)], 'cap': np.arange(N, 0, -1) * 50.0 + 1000, 'px2': P[:, -1].copy(), 'T': T, 'last': 'x'}
    r = pick_day(base, '2026-12-11', runs=70_000)
    assert r['universe']['cheap'] >= 1 and all(x['px2'] > PX_MIN for x in r['pool']), '만 원 이하 뺌'
    pc = [x['c'] for x in r['pool']]
    assert len(pc) == len(set(pc)) and len(pc) <= POOL, '365곳 겹침 없음'
    for k in KINDS7:
        e = [x['c'] for x in r['eleven'][k]]; t3 = [x['c'] for x in r['three'][k]]
        assert set(e) <= set(pc) and set(t3) <= set(e) and len(t3) == min(THREE, len(e)), ('11 · 3 안', k)
        ups = [x['up'] for x in r['eleven'][k]]
        assert ups == sorted(ups, reverse=True), ('오를 몫 차례', k)
    r2 = pick_day(base, '2026-12-11', runs=70_000)
    assert json.dumps(r2, sort_keys=True) == json.dumps(r, sort_keys=True), '같은 바탕 같은 결과'
    # 소거(하나씩 빼기)를 느린 셈과 맞댐 — 작은 수
    Ev = rng.random((len(EVID_A), 30)); grp = np.array([j % 7 for j in range(30)])
    fast = eliminate_groups(Ev, grp, 3, 500, 'x')
    slow = np.zeros(30); rr = np.random.default_rng(seed_of('x', 'A-el'))
    W = rr.dirichlet(np.ones(Ev.shape[0]), 500)
    for w in W:
        s = w @ Ev
        for g in range(7):
            idx = [j for j in range(30) if grp[j] == g]
            alive = list(idx)
            while len(alive) > 3:
                worst = max(alive, key=lambda j: s[j] + (idx.index(j)) * 1e-12); alive.remove(worst)
            for j in alive: slow[j] += 1
    assert np.array_equal(fast, slow), ('소거 빠른 셈 = 느린 셈', fast, slow)
    Ev3 = rng.random((len(EVID_C) - 1, 11)); Cabs = np.abs(rng.normal(0, 0.3, (11, 11))); Cabs = (Cabs + Cabs.T) / 2; np.fill_diagonal(Cabs, 0)
    fast3 = eliminate_three(Ev3, Cabs, 300, 'y', 'g05')
    rr = np.random.default_rng(seed_of('y', 'C-el', 'g05')); W = rr.dirichlet(np.ones(len(EVID_C)), 300); slow3 = np.zeros(11)
    for w in W:
        alive = list(range(11))
        while len(alive) > THREE:
            same = {j: sum(Cabs[j][i] for i in alive if i != j) / (len(alive) - 1) for j in alive}
            srt = sorted(alive, key=lambda j: (same[j], j)); rk = {j: i / (len(alive) - 1) for i, j in enumerate(srt)}
            sc = {j: float(w[:-1] @ Ev3[:, j]) + w[-1] * rk[j] + j * 1e-12 for j in alive}
            worst = max(alive, key=lambda j: sc[j]); alive.remove(worst)
        for j in alive: slow3[j] += 1
    assert np.array_equal(fast3, slow3), ('셋 남기기 빠른 셈 = 느린 셈', fast3, slow3)
    print('꾀 일곱 셀프 시험 — 통과(365곳 %d · 꾀마다 11 · 3 · 소거 맞댐 둘)' % len(pc))


if __name__ == '__main__':
    main()
