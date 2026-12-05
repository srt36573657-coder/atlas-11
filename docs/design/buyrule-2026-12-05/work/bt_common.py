# 주문 1205-1326 — 사는 법만 바꿔 보기 · 공통 자료(꾀 셈 바탕 · su21.py 와 같은 법)
import json, sys, gzip, os
import numpy as np
REPO = '/home/claude/atlas-11'
S = '/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad'
LIVE = S + '/buy/live'
sys.path.insert(0, REPO + '/scripts/atlas11/next')
import su21_s36 as S36  # noqa: E402

J = lambda p: json.load(open(p, encoding='utf-8'))
b = J(REPO + '/public/data/atlas11/view/board.json')
cond = J(LIVE + '/atlas/data/cond.json')
cap = {c: cond['co']['cap'][k] for k, c in enumerate(cond['co']['c'])}
B = {c['code']: c for c in b['companies']}
late = {x['code'] for x in b['late']}
DATES = J(LIVE + '/atlas/data/days.json')['dates']
DI = {d: i for i, d in enumerate(DATES)}
INDN = lambda c: B[c]['group']['label']
CODES = sorted(B)
IXN = sorted(set(INDN(c) for c in CODES)); IXI = {n: i for i, n in enumerate(IXN)}
IXc = np.array([IXI[INDN(c)] for c in CODES])
capv = np.array([cap.get(c) or np.nan for c in CODES], float)


def co_close(c):
    try: co = J(LIVE + '/atlas/data/co/' + c + '.json')
    except Exception: return None
    cl, k0 = co.get('close'), co.get('k0')
    if not isinstance(cl, list) or not isinstance(k0, int): return None
    a = np.full(len(DATES), np.nan)
    for j, x in enumerate(cl):
        t = j + k0
        if 0 <= t < len(DATES) and isinstance(x, (int, float)) and x > 0: a[t] = x
    return a


PM = np.array([(lambda a: a if a is not None else np.full(len(DATES), np.nan))(co_close(c)) for c in CODES])


def noon_lists(T, day, ncol):
    """판 날 차례 T(어제) · 오늘 day · 오늘 2시(또는 1시) 값 칸 ncol → 꾀 서른하나 목록(거래량 꾀 다섯은 빈 목록) — su21.py 낮 꾀와 같은 부름"""
    nc = np.where(np.isfinite(ncol), ncol, PM[:, T])
    r = S36.lists36(CODES, IXc, np.hstack([PM[:, :T + 1], nc[:, None]]), T + 1, capv, vol=None, dates=DATES[:T + 1] + [day], late=late)
    return {k: [str(c) for c in (L or [])] for k, L in r['lists'].items()}


def pick_need(g, need=3):
    """그날 꾀 need 개 이상이 함께 고른 회사(su21_settle.mjs pick5 와 같음 — 꾀마다 한 번)"""
    n = {}
    for k in S36.KINDS:
        for c in set(g.get(k) or []): n[c] = n.get(c, 0) + 1
    return {c for c, v in n.items() if v >= need}


def hour_items():
    return json.load(gzip.open(S + '/streak/hour-1y.json.gz', 'rt', encoding='utf-8'))
