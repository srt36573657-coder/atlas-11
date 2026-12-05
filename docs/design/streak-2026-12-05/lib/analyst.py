# 분석가 셈(주문 1205-1249) — 코스피 · 코스닥이 며칠 이어 오르고 며칠 이어 내리나 · 장(상승 · 횡보 · 하락)마다
#   쓰는 법: python3 analyst.py <closes.csv> <out.json>
#   규칙은 agents/brief.md 와 같음(R1 ~ R9 · 바꿔 보기 V01 ~ V10) — 일꾼 스무 명은 이 파일을 보지 않고 따로 짬
import csv, json, sys
import numpy as np

CSV, OUT = sys.argv[1], sys.argv[2]
rows = list(csv.DictReader(open(CSV)))
D = [r['date'] for r in rows]
C = {'KOSPI': np.array([float(r['kospi']) for r in rows]), 'KOSDAQ': np.array([float(r['kosdaq']) for r in rows])}
REG = ('상승장', '횡보장', '하락장')

def window(a, b):
    return [i for i, d in enumerate(D) if a <= d <= b]

def directions(c, W):
    return [1 if c[i] > c[i - 1] else (-1 if c[i] < c[i - 1] else 0) for i in W]

def runs_of(dirs, W):
    # (방향, 시작 줄, 길이) — 보합이 끊음 · 창 끝에서 잘림
    out, k = [], 0
    while k < len(dirs):
        if dirs[k] == 0: k += 1; continue
        j = k
        while j + 1 < len(dirs) and dirs[j + 1] == dirs[k]: j += 1
        out.append((dirs[k], W[k], j - k + 1, k == 0, j == len(dirs) - 1))
        k = j + 1
    return out

def reg_ret(c, back, thr, own=False):
    def f(i):
        p = i if own else i - 1
        r = c[p] / c[p - back] - 1
        return '상승장' if r > thr else ('하락장' if r < -thr else '횡보장')
    return f

def reg_ma(c):
    def ma(x): return c[x - 19:x + 1].mean()
    def f(i):
        p = i - 1
        if c[p] > ma(p) and ma(p) > ma(p - 5): return '상승장'
        if c[p] < ma(p) and ma(p) < ma(p - 5): return '하락장'
        return '횡보장'
    return f

def cell(dirs_days, runs):
    ups = [r[2] for r in runs if r[0] == 1]; dns = [r[2] for r in runs if r[0] == -1]
    return {'days': len(dirs_days), 'up_days': sum(1 for x in dirs_days if x == 1), 'down_days': sum(1 for x in dirs_days if x == -1),
            'flat_days': sum(1 for x in dirs_days if x == 0),
            'up_runs': len(ups), 'up_mean': round(float(np.mean(ups)), 4) if ups else None, 'up_max': max(ups) if ups else None,
            'down_runs': len(dns), 'down_mean': round(float(np.mean(dns)), 4) if dns else None, 'down_max': max(dns) if dns else None}

def cellset(c, W, regf, drop_edge=False, keep=None):
    dirs = directions(c, W)
    runs = runs_of(dirs, W)
    if drop_edge: runs = [r for r in runs if not (r[3] or r[4])]
    dreg = {i: regf(i) for i in W}
    out = {'전체': cell(dirs, runs)}
    for g in REG:
        out[g] = cell([d for d, i in zip(dirs, W) if dreg[i] == g], [r for r in runs if dreg[r[1]] == g])
    if keep is not None: keep.update({'dirs': dirs, 'runs': runs, 'reg': dreg})
    return out

def pool(k1, k2, W):
    # 두 지수의 줄을 그대로 모아서 셈(반올림한 평균을 다시 섞지 않음)
    out = {}
    for g in ('전체',) + REG:
        days, runs = [], []
        for k in (k1, k2):
            days += [d for d, i in zip(k['dirs'], W) if g == '전체' or k['reg'][i] == g]
            runs += [r for r in k['runs'] if g == '전체' or k['reg'][r[1]] == g]
        out[g] = cell(days, runs)
    return out

def table(W, regmaker, drop_edge=False, keep=None):
    k1, k2 = {}, {}
    a = cellset(C['KOSPI'], W, regmaker(C['KOSPI']), drop_edge, k1)
    b = cellset(C['KOSDAQ'], W, regmaker(C['KOSDAQ']), drop_edge, k2)
    if keep is not None: keep.update({'KOSPI': k1, 'KOSDAQ': k2})
    return {'KOSPI': a, 'KOSDAQ': b, '합침': pool(k1, k2, W)}

W6 = window('2026-06-05', '2026-12-04')
assert len(W6) == 125, len(W6)
K = {}
main = table(W6, lambda c: reg_ret(c, 20, 0.05), keep=K)

V = {}
V['V01'] = table(W6, lambda c: reg_ret(c, 20, 0.03))
V['V02'] = table(W6, lambda c: reg_ret(c, 20, 0.07))
V['V03'] = table(W6, lambda c: reg_ret(c, 20, 0.10))
V['V04'] = table(W6, lambda c: reg_ret(c, 10, 0.03))
V['V05'] = table(W6, lambda c: reg_ret(c, 60, 0.10))
V['V06'] = table(W6, lambda c: reg_ma(c))
V['V07'] = table(W6, lambda c: reg_ret(c, 20, 0.05, own=True))
V['V08'] = table(W6, lambda c: reg_ret(c, 20, 0.05), drop_edge=True)
g = np.zeros(len(D)); g[1:] = (C['KOSPI'][1:] / C['KOSPI'][:-1] - 1 + C['KOSDAQ'][1:] / C['KOSDAQ'][:-1] - 1) / 2
I = np.cumprod(1 + g)  # 2025-01-02 = 1.0
V['V09'] = {'합친지수': cellset(I, W6, reg_ret(I, 20, 0.05))}
W1 = window('2025-12-05', '2026-12-04')
V['V10'] = table(W1, lambda c: reg_ret(c, 20, 0.05))

# 천 번 다시 뽑기(줄 단위) · 천 번 섞기(날 단위)
rng = np.random.default_rng(1205)
def runs_by(name, gname):
    rs = K[name]['runs']; reg = K[name]['reg']
    pick = [r for r in rs if gname == '전체' or reg[r[1]] == gname]
    return np.array([r[2] for r in pick if r[0] == 1]), np.array([r[2] for r in pick if r[0] == -1])
boot = {}
for name in ('KOSPI', 'KOSDAQ', '합침'):
    for gname in ('전체',) + REG:
        if name == '합침':
            u1, d1 = runs_by('KOSPI', gname); u2, d2 = runs_by('KOSDAQ', gname)
            u, d = np.concatenate([u1, u2]), np.concatenate([d1, d2])
        else:
            u, d = runs_by(name, gname)
        um, dm = [], []
        for _ in range(1000):
            um.append(rng.choice(u, len(u)).mean() if len(u) >= 2 else np.nan)
            dm.append(rng.choice(d, len(d)).mean() if len(d) >= 2 else np.nan)
        um, dm = np.array(um), np.array(dm)
        ok_u, ok_d = len(u) >= 2, len(d) >= 2
        boot[f'{name}|{gname}'] = {'up_lo': round(float(np.percentile(um, 2.5)), 4) if ok_u else None, 'up_hi': round(float(np.percentile(um, 97.5)), 4) if ok_u else None,
                                   'down_lo': round(float(np.percentile(dm, 2.5)), 4) if ok_d else None, 'down_hi': round(float(np.percentile(dm, 97.5)), 4) if ok_d else None,
                                   'up_gt_down': round(float(np.mean(um > dm)), 3) if (ok_u and ok_d) else None, 'n_up': int(len(u)), 'n_down': int(len(d))}

def mean_runs(dirs):
    rs = runs_of(list(dirs), list(range(len(dirs))))
    u = [r[2] for r in rs if r[0] == 1]; d = [r[2] for r in rs if r[0] == -1]
    return (np.mean(u) if u else np.nan), (np.mean(d) if d else np.nan)
shuffle = {}
for name in ('KOSPI', 'KOSDAQ'):
    dirs = np.array(K[name]['dirs']); au, ad = mean_runs(dirs)
    su, sd = [], []
    for _ in range(1000):
        x = rng.permutation(dirs); a, b = mean_runs(x); su.append(a); sd.append(b)
    su, sd = np.array(su), np.array(sd)
    p = float(np.mean(dirs == 1)); q = float(np.mean(dirs == -1))
    shuffle[name] = {'actual_up': round(float(au), 4), 'actual_down': round(float(ad), 4),
                     'up_mean': round(float(su.mean()), 4), 'up_lo': round(float(np.percentile(su, 2.5)), 4), 'up_hi': round(float(np.percentile(su, 97.5)), 4),
                     'down_mean': round(float(sd.mean()), 4), 'down_lo': round(float(np.percentile(sd, 2.5)), 4), 'down_hi': round(float(np.percentile(sd, 97.5)), 4),
                     'p_up_ge': round(float(np.mean(su >= au)), 3), 'p_down_ge': round(float(np.mean(sd >= ad)), 3),
                     'coin_up': round(1 / (1 - p), 4), 'coin_down': round(1 / (1 - q), 4), 'p_up': round(p, 4)}

# 그림용 — 날마다 값 · 장 · 방향, 줄 목록
days = []
for i in W6:
    days.append({'날': D[i], '코스피': float(C['KOSPI'][i]), '코스닥': float(C['KOSDAQ'][i]),
                 '코스피방향': K['KOSPI']['dirs'][W6.index(i)], '코스닥방향': K['KOSDAQ']['dirs'][W6.index(i)],
                 '코스피장': K['KOSPI']['reg'][i], '코스닥장': K['KOSDAQ']['reg'][i]})
runlist = []
for name in ('KOSPI', 'KOSDAQ'):
    for r in K[name]['runs']:
        runlist.append({'지수': '코스피' if name == 'KOSPI' else '코스닥', '방향': '오름' if r[0] == 1 else '내림', '시작': D[r[1]], '끝': D[r[1] + r[2] - 1], '날수': r[2], '장': K[name]['reg'][r[1]],
                        '처음바뀜': round(float(C[name][r[1] + r[2] - 1] / C[name][r[1] - 1] - 1), 4)})
json.dump({'main': main, 'variants': V, 'boot': boot, 'shuffle': shuffle, 'days': days, 'runs': runlist,
           'window': [D[W6[0]], D[W6[-1]]], 'n': len(W6)}, open(OUT, 'w'), ensure_ascii=False, indent=1)

def show(t, name):
    for gname in ('전체',) + REG:
        x = t[name][gname]
        print(f"  {name:6} {gname}: 날 {x['days']:3} (오름 {x['up_days']} 내림 {x['down_days']} 보합 {x['flat_days']}) · 오름줄 {x['up_runs']} 평균 {x['up_mean']} 가장긴 {x['up_max']} · 내림줄 {x['down_runs']} 평균 {x['down_mean']} 가장긴 {x['down_max']}")
for nm in ('KOSPI', 'KOSDAQ', '합침'): show(main, nm)
print('shuffle', json.dumps(shuffle, ensure_ascii=False))
