# 파는 법 엔진(칸 × 때 한꺼번에) — 꾀마다 정한 날(n)을 가운데에 둠
#   때 열 t = 날 d × 8 + 때 p(0 9시 · 1 ~ 5 10 ~ 14시 · 6 2시 59분 · 7 종가) · 산 날(d=0)은 종가만 · 값 = 산 값에 견준 몫
import numpy as np
S = '/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad'
Z = np.load(S + '/sell7/path.npz', allow_pickle=True)
R = Z['R'].astype(np.float64); n = Z['n']; j0 = Z['j']; i10 = Z['i10']; s60 = Z['s60']; nW = int(Z['nW'][0])
nL, T = R.shape; D1 = T // 8; BIG = 10 ** 9
col = np.arange(T)[None, :]
OPEN = R[:, 0::8]; CLOSE = R[:, 7::8]                       # 칸 × 날
okO = np.isfinite(OPEN)
nxt = np.full((nL, D1 + 1), -1, int)                        # nxt[:, d] = d 날부터 처음 9시 값이 있는 날
for d in range(D1 - 1, -1, -1): nxt[:, d] = np.where(okO[:, d], d, nxt[:, d + 1])
def open_from(day):                                         # day(칸마다) 날부터 처음 9시 값의 열 · 없으면 BIG
    day = np.clip(day, 0, D1); dd = nxt[np.arange(nL), day]
    return np.where(dd >= 0, dd * 8, BIG)
Rn = np.where(np.isfinite(R), R, np.nan)
RM = np.fmax.accumulate(np.where(np.isfinite(R), R, -np.inf), axis=1); RM = np.maximum(RM, 1.0)   # 산 뒤 가장 높았던 몫(산 값 포함)
PRE = (col >= 7) & (col < n[:, None] * 8)                  # 산 날 종가부터 정한 날 9시 바로 앞까지
def first(mask):                                             # 칸마다 처음 참인 열 · 없으면 BIG
    a = mask.argmax(1); return np.where(mask[np.arange(nL), a], a, BIG)
def cut_close(level, upto=None):                             # 종가가 level 아래면 다음 장날 9시(지금 88 줄 방식) — 정한 날 앞날까지
    lim = n if upto is None else upto
    m = (CLOSE <= level[:, None] if np.ndim(level) else CLOSE <= level) & (np.arange(D1)[None, :] < lim[:, None])
    d = first(m); return np.where(d < BIG, open_from(d + 1), BIG)
PLAN = open_from(n)                                          # 정한 날 9시(없으면 그 뒤 처음 9시)
CUT88 = cut_close(0.88)
LASTC = np.full(nL, np.nan)
for n_ in range(nL):
    f = np.where(np.isfinite(CLOSE[n_]))[0]; LASTC[n_] = CLOSE[n_, f[-1]] if len(f) else 1.0
def legs_price(ex):
    px = np.where(ex < BIG, Rn[np.arange(nL), np.minimum(ex, T - 1)], LASTC)
    return np.where(np.isfinite(px), px, LASTC)
def leg(ex, w=1.0): return (np.asarray(ex), w)
def base(*extra):                                            # 지금 규칙(88 줄 · 정한 날) + 앞당기는 것들
    return np.minimum.reduce([CUT88, PLAN] + list(extra))
def hourly(mask):                                            # 정한 날 앞 때마다 보다가 참이면 그 때 값에 팖
    return first(PRE & mask)
def extend_after(start, end_day, cond):                      # start 열 뒤부터 end_day 날 9시 앞까지 cond 면 그 때 · 아니면 end_day 9시
    m = (col > start[:, None]) & (col < open_from(end_day)[:, None]) & cond
    t = first(m); return np.minimum(t, open_from(end_day))
def run(spec):
    k = spec['kind']; p = spec
    if k == 'now': L_ = [leg(base())]
    elif k == 'stop':
        if p['mode'] == 'hour': L_ = [leg(base(hourly(Rn <= 1 - p['s'])))]
        else: L_ = [leg(np.minimum(cut_close(1 - p['s']), PLAN))]
    elif k == 'trail':
        L_ = [leg(base(hourly((RM >= 1 + p['a']) & (Rn <= RM * (1 - p['t'])))))]
    elif k == 'extend':
        b = base(); ext = (b == PLAN) & (PLAN < BIG) & (CUT88 > PLAN)   # 88 줄이 정한 날 9시와 겹치면 손절이 먼저
        po = Rn[np.arange(nL), np.minimum(PLAN, T - 1)]; ext &= np.isfinite(po) & (po > 1 + p['g'])
        e2 = extend_after(PLAN, n + p['e'], (Rn <= 1.0) | (Rn <= RM * (1 - p['tr'])))
        L_ = [leg(np.where(ext, e2, b))]
    elif k == 'half_late':
        b = base(); e2 = extend_after(PLAN, n + p['e'], (Rn <= 1.0) | (Rn <= RM * (1 - p['t'])))
        L_ = [leg(b, 0.5), leg(np.where((b == PLAN) & (CUT88 > PLAN), e2, b), 0.5)]
    elif k == 'half_early':
        b = base(); tg = hourly(Rn >= 1 + p['z'])
        L_ = [leg(np.minimum(b, tg), 0.5), leg(b, 0.5)]
    elif k == 'even':
        act = np.fmax.accumulate(np.where(PRE & (Rn >= 1 + p['a']), 1.0, 0.0), axis=1) > 0
        L_ = [leg(base(hourly(act & (Rn <= 1 + p['b']))))]
    elif k == 'vol':
        lv = np.where(np.isfinite(s60), 1 - p['k'] * s60, 0.0)
        if p['mode'] == 'hour': L_ = [leg(base(hourly(Rn <= lv[:, None])))]
        else: L_ = [leg(base(cut_close(lv)))]
    elif k == 'time':
        m = np.maximum(1, np.ceil(p['f'] * n).astype(int)); tc = m * 8 + p['pt']
        v = Rn[np.arange(nL), np.minimum(tc, T - 1)]
        hit = (m < n) & np.isfinite(v) & (v <= 1 + p['h'])
        L_ = [leg(base(np.where(hit, tc, BIG)))]
    else: raise ValueError(k)
    prof = np.zeros(nL); exday = []
    for ex, w in L_:
        px = legs_price(ex); prof += w * i10 * (px - 1)
        exday.append((np.where(ex < BIG, ex // 8, -1), px, w))
    return prof, exday
