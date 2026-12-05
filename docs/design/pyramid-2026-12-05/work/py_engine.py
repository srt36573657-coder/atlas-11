# 주문 1205-1651 — 오르면 더 사기 셈틀(회사 × 설정을 한꺼번에 · 장날 × 하루 여덟 때를 차례로)
#   처음 = 그날 오후 2시 꾀 셋 넘게 겹쳐 고른 회사를 2시 59분 값에 10주(회사마다 · 이미 들고 있으면 처음이 아님)
#   더 사기 = 들고 있는 회사를 다른 날 또 고르고 2시 59분 값이 「산 값」보다 높으면 A주 더(COND 0 = 바로 앞에 산 값 · 1 = 평균 산 값 · 2 = 값은 안 봄) · 모두 CAP 주까지
#   팔기 = 처음 산 뒤 가장 높았던 값(산 값 포함 · 때마다 새로 씀)에서 100원당 X원 넘게(같아도) 내려온 때 그 값에 모두 · 정한 날 없음
#   때 차례 = 9시 · 10 ~ 14시 · 2시 59분(먼저 내려왔나 봄 → 그다음 더 사기 · 처음 사기 — 그때 판 회사는 그때 다시 사지 않음) · 종가(2시 59분 값이 없던 회사만 같은 차례로)
#   2시 59분 값이 없으면 그날 종가에 삼(1326 과 같음 · 그 종가는 산 값이라 내려왔나 보지 않음) · 마지막 날 들고 있는 것은 그날까지 가장 늦은 값으로 셈
import numpy as np, json
S = '/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad'
D = np.load(S + '/pyr/data.npz'); META = json.load(open(S + '/pyr/meta.json'))
PX, PICK, YCf = D['PX'], D['PICK'], D['YCf']; W = META['W']; nC, nW, _ = PX.shape
FEE = 0.00015
TAX = np.array([0.0015 if d < '2026-01-01' else 0.0020 for d in W])
Q0 = 10


def settings():
    out = []
    for x in (3, 4, 5, 6, 7, 8, 10):
        out.append({'a': 0, 'cond': 2, 'cap': 0, 'x': x})
    for a in (5, 10):
        for cond in (0, 1, 2):
            for cap in (0, 30, 60):          # 0 = 끝없음
                for x in (3, 4, 5, 6, 7, 8, 10):
                    out.append({'a': a, 'cond': cond, 'cap': cap, 'x': x})
    return out


def run(SET, keep_pos=False):
    nS = len(SET)
    A = np.array([s['a'] for s in SET], float)[None, :]
    X = np.array([s['x'] for s in SET], float)[None, :]
    COND = np.array([s['cond'] for s in SET])[None, :]
    CAP = np.array([s['cap'] if s['cap'] else 1e9 for s in SET], float)[None, :]
    sh = np.zeros((nC, nS)); cost = np.zeros((nC, nS)); last = np.zeros((nC, nS)); peak = np.zeros((nC, nS))
    ent = np.full((nC, nS), -1); adds = np.zeros((nC, nS)); mxsh = np.zeros((nC, nS))
    lp = np.full(nC, np.nan)                                          # 회사마다 가장 늦게 본 값
    cash = np.zeros(nS); cashC = np.zeros(nS); hv_prev = np.zeros(nS)
    pnl = np.zeros((nS, nW)); pnlC = np.zeros((nS, nW)); capd = np.zeros((nS, nW)); maxco = np.zeros(nS)
    st = {k: np.zeros(nS) for k in ('npos', 'nwin', 'sumwin', 'sumloss', 'nbig', 'nadd', 'days', 'maxsh', 'buyamt', 'nfirst', 'held_end')}
    POS = [] if keep_pos else None
    pc = np.zeros((nC, nS))                                           # 회사마다 남은 돈(판 것 + 마지막 날 들고 있는 것)
    cash_prev = np.zeros(nS); cashC_prev = np.zeros(nS)

    def close_pos(mask, val, t, how):
        # mask (C,S) 팔린 묶음 · val (C,S) 판 값 × 주 수(들고 있음은 그때 값)
        nonlocal pc
        pl = np.where(mask, val - cost, 0.0)
        pc = pc + pl
        r = np.where(mask, pl / np.where(cost > 0, cost, 1), 0.0)
        st['npos'] += mask.sum(0); st['nwin'] += (mask & (pl > 0)).sum(0)
        st['sumwin'] += np.where(mask & (pl > 0), r, 0).sum(0); st['sumloss'] += np.where(mask & (pl < 0), -r, 0).sum(0)
        st['nbig'] += (mask & (r < -0.10)).sum(0); st['days'] += np.where(mask, t - ent, 0).sum(0)
        st['maxsh'] = np.maximum(st['maxsh'], np.where(mask, mxsh, 0).max(0))
        if POS is not None:
            for c, s in zip(*np.nonzero(mask)):
                POS.append((int(s), int(c), int(ent[c, s]), int(t), how, float(cost[c, s]), float(val[c, s]), int(adds[c, s]), int(mxsh[c, s])))

    for t in range(nW):
        pend = np.zeros(nC, bool)
        for p in range(8):
            v = PX[:, t, p]; fin = np.isfinite(v) & (v > 0); V = np.where(fin, v, 0.0)[:, None]
            hold = sh > 0
            trig = hold & fin[:, None] & (V * 100 <= peak * (100 - X))
            if trig.any():
                val = sh * V
                close_pos(trig, val, t, 't')
                cash += np.where(trig, val, 0).sum(0); cashC += np.where(trig, val * (1 - FEE - TAX[t]), 0).sum(0)
                sh[trig] = 0; cost[trig] = 0; last[trig] = 0; peak[trig] = 0; adds[trig] = 0; mxsh[trig] = 0; ent[trig] = -1
            up = (sh > 0) & fin[:, None] & (V > peak)
            peak = np.where(up, V, peak)
            if fin.any(): lp = np.where(fin, v, lp)
            if p in (6, 7):
                pk = PICK[:, t] & (fin if p == 6 else (pend & fin))
                if p == 6: pend = PICK[:, t] & ~fin
                if pk.any():
                    P = pk[:, None]
                    hold = sh > 0
                    ok = np.where(COND == 0, V > last, np.where(COND == 1, V * sh > cost, True))
                    add = hold & P & (A > 0) & ok & (sh + A <= CAP) & (ent < t)
                    if add.any():
                        amt = np.where(add, A * V, 0)
                        sh = sh + np.where(add, A, 0); cost = cost + amt; last = np.where(add, V, last)
                        cash -= amt.sum(0); cashC -= (amt * (1 + FEE)).sum(0); adds += add; st['nadd'] += add.sum(0); st['buyamt'] += amt.sum(0)
                        peak = np.where(add & (V > peak), V, peak); mxsh = np.maximum(mxsh, sh)
                    new = (sh == 0) & P & ~trig                     # 바로 그때 판 회사는 그때 다시 사지 않음(2시 59분 · 종가)
                    if new.any():
                        amt = np.where(new, Q0 * V, 0)
                        sh = np.where(new, Q0, sh); cost = np.where(new, amt, cost); last = np.where(new, V, last); peak = np.where(new, V, peak)
                        ent = np.where(new, t, ent); mxsh = np.where(new, Q0, mxsh); adds = np.where(new, 0, adds)
                        cash -= amt.sum(0); cashC -= (amt * (1 + FEE)).sum(0); st['nfirst'] += new.sum(0); st['buyamt'] += amt.sum(0)
        hv = (sh * np.nan_to_num(lp)[:, None]).sum(0)
        pnl[:, t] = (cash - cash_prev) + (hv - hv_prev)
        pnlC[:, t] = (cashC - cashC_prev) + (hv - hv_prev)
        cash_prev = cash.copy(); cashC_prev = cashC.copy(); hv_prev = hv
        capd[:, t] = cost.sum(0); maxco = np.maximum(maxco, cost.max(0))
    # 마지막 날 들고 있는 것 — 그때 값으로 셈(수수료 · 세금은 그 값에 판다고 쳐서 뺌)
    hold = sh > 0
    val = sh * np.nan_to_num(lp)[:, None]
    st['held_end'] = hold.sum(0)
    close_pos(hold, val, nW - 1, 'h')
    pnlC[:, nW - 1] -= np.where(hold, val * (FEE + TAX[nW - 1]), 0).sum(0)
    return {'pnl': pnl, 'pnlC': pnlC, 'cap': capd, 'maxco': maxco, 'st': st, 'pos': POS, 'pc': pc}


if __name__ == '__main__':
    import time
    SET = settings(); t0 = time.time(); R = run(SET); print('settings', len(SET), '%.1fs' % (time.time() - t0))
    tot = R['pnl'].sum(1)
    for k in [0, 2, 7 + 2, 7 + 21 + 2, 7 + 63 + 2]:
        s = SET[k]; st = {a: float(b[k]) for a, b in R['st'].items()}
        print(s, 'profit', round(tot[k]), 'peak cap', round(R['cap'][k].max()), 'pos', int(st['npos']), 'adds', int(st['nadd']), 'big', int(st['nbig']), 'win', round(st['nwin'] / st['npos'], 3), 'days', round(st['days'] / st['npos'], 1), 'maxsh', int(st['maxsh']), 'maxco', round(R['maxco'][k]))
