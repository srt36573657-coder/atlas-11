# 주문 1205-1651 — 다른 셈틀: 회사 하나씩 · 설정 하나씩 · 때 하나씩 걸어가며 셈(셈틀 py_engine.py 와 따로 짬 · 결정표 order-1651.txt 만 보고)
#   맞댐: 1년 남은 돈 · 날마다 늘고 준 돈 · 가장 많이 묶인 돈 · 묶음 수 · 더 산 번 · 100원당 10원 넘게 잃은 묶음 · 한 회사 가장 많이 묶인 돈 · 수수료 셈
import json, math, sys, numpy as np
S = '/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad'
D = np.load(S + '/pyr/data.npz'); META = json.load(open(S + '/pyr/meta.json'))
PXa, PICKa = D['PX'], D['PICK']; W = META['W']; nC, nW = PICKa.shape
PX = PXa.tolist(); PICK = PICKa.tolist()
FEE = 0.00015


def tax(t): return 0.0015 if W[t] < '2026-01-01' else 0.0020


def good(v): return v is not None and not math.isnan(v) and v > 0


def walk(a, cond, cap, x):
    cap = cap if cap else 10 ** 9
    pnl = [0.0] * nW; pnlC = [0.0] * nW; capd = [0.0] * nW
    npos = nadd = nbig = 0; maxco = 0.0
    for i in range(nC):
        q = 0; cost = 0.0; lastb = 0.0; peak = 0.0; ent = -1; lp = None; hv0 = 0.0
        for t in range(nW):
            flow = 0.0; flowC = 0.0; pend = False
            for p in range(8):
                v = PX[i][t][p]; ok = good(v); sold = False
                if q > 0 and ok:
                    if v * 100 <= peak * (100 - x):          # 가장 높았던 값에서 100원당 x원 넘게(같아도) 내려옴 → 모두 팖
                        flow += q * v; flowC += q * v * (1 - FEE - tax(t)); npos += 1
                        if (q * v - cost) / cost < -0.10: nbig += 1
                        q = 0; cost = 0.0; lastb = 0.0; peak = 0.0; ent = -1; sold = True
                    elif v > peak:
                        peak = v
                if ok: lp = v
                buy_now = (p == 6 and PICK[i][t] and ok) or (p == 7 and pend and ok)
                if p == 6 and PICK[i][t] and not ok: pend = True
                if buy_now and not sold:
                    if q > 0:
                        up = (v > lastb) if cond == 0 else (v * q > cost) if cond == 1 else True
                        if a > 0 and ent < t and up and q + a <= cap:
                            q += a; cost += a * v; lastb = v; nadd += 1; flow -= a * v; flowC -= a * v * (1 + FEE)
                            if v > peak: peak = v
                    else:
                        q = 10; cost = 10 * v; lastb = v; peak = v; ent = t; flow -= 10 * v; flowC -= 10 * v * (1 + FEE)
            hv = q * lp if q > 0 else 0.0
            pnl[t] += flow + hv - hv0; pnlC[t] += flowC + hv - hv0; hv0 = hv
            capd[t] += cost; maxco = max(maxco, cost)
        if q > 0:                                           # 마지막 날 들고 있음 — 그때 값으로 셈
            npos += 1
            if (q * lp - cost) / cost < -0.10: nbig += 1
            pnlC[nW - 1] -= q * lp * (FEE + tax(nW - 1))
    return {'profit': sum(pnl), 'pnl': pnl, 'cost': sum(pnlC), 'peak': max(capd), 'n': npos, 'nadd': nadd, 'big': nbig, 'maxco': maxco}


if __name__ == '__main__':
    E = json.load(open(S + '/pyr/eval.json')); rows = E['rows']
    ks = sorted(set([0, 2, 3, 6, 9, 30, 45, 66, 79, 86, 94, 100, 115, 121, 132] + E['top']))
    bad = 0
    sys.path.insert(0, S + '/pyr'); import py_engine as EN
    R = EN.run(EN.settings())
    for k in ks:
        r = rows[k]; w = walk(r['a'], r['cond'], r['cap'], r['x'])
        dd = max(abs(a - b) for a, b in zip(w['pnl'], R['pnl'][k]))
        same = abs(w['profit'] - r['profit']) < 1e-3 and abs(w['cost'] - r['cost']) < 1e-3 and abs(w['peak'] - r['peak']) < 1e-3 and w['n'] == r['n'] and w['nadd'] == r['nadd'] and w['big'] == r['big'] and abs(w['maxco'] / w['peak'] - r['conc']) < 1e-9 and dd < 1e-3
        bad += not same
        print(k, 'same' if same else 'DIFF', round(w['profit']), round(r['profit']), w['n'], r['n'], w['nadd'], r['nadd'], w['big'], r['big'], 'day max diff', round(dd, 6))
    print('settings checked', len(ks), 'diff', bad)
