# 몇 시에 사면 가장 쌌나 — 1년 · 364곳 · 여덟 때(주문 1204-0421) · --sell 이면 몇 시에 팔면 가장 비쌌나(주문 1204-0519)
#   잣대 r_T = 그 때 값 ÷ 그날 종가 − 1(프로) — 0보다 작으면 종가보다 싸게 산 것 · 가장 작은 평균이 1등(가장 유리)
#   교차 검증: 장날을 다시 뽑기 1000번(장날째로 · 같은 날 회사끼리 함께 움직이는 것을 지킴) · 장날 반 나누기 1000번 · 회사 반 나누기 1000번 · 앞 반년 → 뒤 반년
#   눈 100개(렌즈): 시장 · 크기 · 종류 · 업종 · 요일 · 달 · 철 · 반년 · 시장 오른 날 · 내린 날 · 시가 틈 · 전날 · 출렁임 · 값 높이 · 거래량 · 달 처음과 끝 · 옵션 만기 · 긴 쉼 뒤 · …
#   --sell: 1등 = 가장 큰 평균(종가보다 비싸게 판 것) · 다시 뽑기 · 반 나누기 · 앞뒤 반년 · 달 · 눈 100개 모두 가장 큰 쪽으로 · 같은 씨앗이면 같은 천 번 뽑기를 파는 잣대로 다시 봄
#   쓰는 법: python3 analyze.py <days.csv.gz> <out dir> [씨앗] [--clean] [--sell]
import json, os, sys
import numpy as np
import pandas as pd

ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
SRC, OUT = ARGS[:2]
SEED = int(ARGS[2]) if len(ARGS) > 2 else 20261204
SELL = '--sell' in sys.argv  # 파는 때(주문 1204-0519) — 1등을 가장 큰 평균으로
pick = (lambda a, axis=None: np.argmax(a, axis)) if SELL else (lambda a, axis=None: np.argmin(a, axis))
CLEAN = '--clean' in sys.argv  # 깨끗한 날만: 1일 막대 시가 = 9시 막대 첫 값 · 야후 종가 = 우리 종가(네이버) · 종가가 소수 아님(배당 · 증자로 고친 값이 아님)
os.makedirs(OUT, exist_ok=True)
T8 = ['t0900', 't1000', 't1100', 't1200', 't1300', 't1400', 't1500', 't1530']
KO = {'t0900': '9시 시초가', 't1000': '10시', 't1100': '11시', 't1200': '12시', 't1300': '1시', 't1400': '2시', 't1500': '3시', 't1530': '3시 30분 종가'}
df = pd.read_csv(SRC, dtype={'code': str})
ALLN = len(df)
if CLEAN:
    df = df[((df['t0900'] / df['b0900o'] - 1).abs() < 1e-4) & ((df['t1530'] - df['ours']).abs() < 0.5) & ((df['t1530'] % 1).abs() < 0.001)].copy()
for t in T8: df['r_' + t] = (df[t] / df['t1530'] - 1) * 100
R = ['r_' + t for t in T8]
df['date'] = pd.to_datetime(df['date'])
days = np.array(sorted(df['date'].unique()))
dix = {d: i for i, d in enumerate(days)}
df['di'] = df['date'].map(dix)

# 곁들이 값(렌즈용) — 모두 그날 아침에 알 수 있는 것과 그날 끝에야 아는 것(풀이용)을 갈라 둠
df = df.sort_values(['code', 'date'])
df['ret'] = (df['t1530'] / df['prev'] - 1) * 100                       # 그날 오르내림(전날 종가 → 그날 종가)
df['gap'] = (df['t0900'] / df['prev'] - 1) * 100                       # 시가 틈
df['ret1'] = df.groupby('code')['ret'].shift(1)                         # 전날 오르내림
df['vol20'] = df.groupby('code')['ret'].transform(lambda s: s.shift(1).rolling(20, min_periods=15).std())
df['dv20'] = df.groupby('code')['dvol'].transform(lambda s: s.shift(1).rolling(20, min_periods=15).mean())
df['vsurge'] = df['dvol'] / df['dv20']
mk = df.groupby('di')['ret'].mean()                                     # 시장(364곳 같은 무게) 그날 오르내림
df['mret'] = df['di'].map(mk)
df['mret1'] = df['di'].map(mk.shift(1))
df['wd'] = df['date'].dt.weekday
df['ym'] = df['date'].dt.strftime('%Y-%m')
dl = pd.Series(days)
pos = dl.groupby(dl.dt.strftime('%Y-%m')).cumcount()
cnt = dl.groupby(dl.dt.strftime('%Y-%m')).transform('count')
df['dom'] = df['di'].map(dict(enumerate(np.where(pos < 3, 'first', np.where(pos >= cnt - 3, 'last', 'mid')))))
gapd = (dl.diff().dt.days.fillna(1)).values
df['afterbreak'] = df['di'].map(dict(enumerate(gapd >= 4)))              # 4일 넘게 쉰 뒤(긴 연휴)
second_thu = set()
for ym, g in dl.groupby(dl.dt.strftime('%Y-%m')):
    th = [d for d in g if d.weekday() == 3]
    if len(th) >= 2: second_thu.add(th[1])
df['expiry'] = df['date'].isin(second_thu)
df = df.sort_values(['date', 'code']).reset_index(drop=True)

def agg(sub):
    S = np.zeros((len(days), 8)); N = np.zeros(len(days))
    g = sub.groupby('di')
    S[g.size().index.values] = g[R].sum().values
    N[g.size().index.values] = g.size().values
    return S, N

def stats(sub, B=1000, rng=None):
    S, N = agg(sub)
    keep = N > 0
    S, N = S[keep], N[keep]
    m = S.sum(0) / max(N.sum(), 1)
    out = {'n': int(N.sum()), 'days': int(keep.sum()), 'codes': int(sub['code'].nunique()), 'mean': [round(float(x), 4) for x in m],
           'median': [round(float(x), 4) for x in sub[R].median()], 'cheaper': [round(float(x), 4) for x in (sub[R] < 0).mean()],
           'dearer': [round(float(x), 4) for x in (sub[R] > 0).mean()], 'win': T8[int(pick(m))]}
    if B and keep.sum() >= 10:
        rng = rng or np.random.default_rng(SEED)
        W = rng.multinomial(len(N), np.full(len(N), 1 / len(N)), size=B)       # 장날째로 다시 뽑기
        M = (W @ S) / (W @ N)[:, None]
        w = pick(M, 1)
        out['boot_win'] = {T8[k]: round(float((w == k).mean()), 4) for k in range(8) if (w == k).any()}
        out['boot_ci'] = [[round(float(np.percentile(M[:, k], 2.5)), 4), round(float(np.percentile(M[:, k], 97.5)), 4)] for k in range(8)]
        out['boot_same'] = round(float((w == pick(m)).mean()), 4)
    return out

rng = np.random.default_rng(SEED)
res = {'order': '1204-0519' if SELL else '1204-0421', 'side': 'sell' if SELL else 'buy', 'src': 'Yahoo Finance chart v8 60m · 1d(1년) → build.py', 'seed': SEED, 'times': T8, 'ko': KO,
       'span': [str(days[0])[:10], str(days[-1])[:10]], 'days': len(days), 'codes': int(df['code'].nunique()), 'rows': len(df), 'clean': CLEAN, 'rows_before_clean': ALLN}
res['all'] = stats(df, 1000, rng)
# 무게를 달리 — 회사마다 같은 무게 · 장날마다 같은 무게 · 끝 5프로 자른 평균
res['stock_eq'] = [round(float(x), 4) for x in df.groupby('code')[R].mean().mean()]
res['day_eq'] = [round(float(x), 4) for x in df.groupby('di')[R].mean().mean()]
res['trim5'] = [round(float(x), 4) for x in [df[c].clip(df[c].quantile(.05), df[c].quantile(.95)).mean() for c in R]]
# 가장 싼 때가 몇 번 나왔나(하루 · 회사마다 여덟 값 가운데 가장 낮은 때)
P = df[T8].values
low = np.argmin(P, 1)
res['cheapest_share'] = {T8[k]: round(float((low == k).mean()), 4) for k in range(8)}
high = np.argmax(P, 1)  # 가장 비싼 때(파는 쪽)
res['dearest_share'] = {T8[k]: round(float((high == k).mean()), 4) for k in range(8)}
# 다음 날 종가까지 들고 있었다면(산 때만 다르고 판 때는 같음)
nx = df.dropna(subset=['next'])
res['next_close'] = [round(float(((nx['next'] / nx[t] - 1) * 100).mean()), 4) for t in T8]
# 견줌: 10 ~ 14시를 막대 첫 값으로
alt = [round(float(((df[c] / df['t1530'] - 1) * 100).mean()), 4) for c in ['o1000', 'o1100', 'o1200', 'o1300', 'o1400']]
res['alt_open_bars'] = dict(zip(['t1000', 't1100', 't1200', 't1300', 't1400'], alt))

# 교차 검증 — 장날 반 나누기 1000번 · 회사 반 나누기 1000번
S, N = agg(df)
def half_days(B=1000):
    same, adv = 0, []
    for _ in range(B):
        p = rng.permutation(len(days)); a, b = p[: len(p) // 2], p[len(p) // 2:]
        ma = S[a].sum(0) / N[a].sum(); mb = S[b].sum(0) / N[b].sum()
        wa, wb = int(pick(ma)), int(pick(mb)); same += wa == wb; adv.append(mb[wa])
    adv = np.array(adv)
    return {'same': round(same / B, 4), 'adv_mean': round(float(adv.mean()), 4), 'adv_neg': round(float((adv < 0).mean()), 4), 'adv_pos': round(float((adv > 0).mean()), 4)}
def half_codes(B=1000):
    codes = np.array(sorted(df['code'].unique())); cidx = df['code'].map({c: i for i, c in enumerate(codes)}).values
    CS = np.zeros((len(codes), 8)); CN = np.zeros(len(codes))
    np.add.at(CS, cidx, df[R].values); np.add.at(CN, cidx, 1)
    same, adv = 0, []
    for _ in range(B):
        p = rng.permutation(len(codes)); a, b = p[: len(p) // 2], p[len(p) // 2:]
        ma = CS[a].sum(0) / CN[a].sum(); mb = CS[b].sum(0) / CN[b].sum()
        wa, wb = int(pick(ma)), int(pick(mb)); same += wa == wb; adv.append(mb[wa])
    adv = np.array(adv)
    return {'same': round(same / B, 4), 'adv_mean': round(float(adv.mean()), 4), 'adv_neg': round(float((adv < 0).mean()), 4), 'adv_pos': round(float((adv > 0).mean()), 4)}
res['cv_half_days'] = half_days()
res['cv_half_codes'] = half_codes()
h = len(days) // 2
m1 = S[:h].sum(0) / N[:h].sum(); m2 = S[h:].sum(0) / N[h:].sum()
res['walk'] = {'first': [round(float(x), 4) for x in m1], 'second': [round(float(x), 4) for x in m2], 'win_first': T8[int(pick(m1))], 'win_second': T8[int(pick(m2))],
               'span_first': [str(days[0])[:10], str(days[h - 1])[:10]], 'span_second': [str(days[h])[:10], str(days[-1])[:10]]}
# 달마다 1등
res['by_month_win'] = {ym: T8[int(pick(g[R].mean().values))] for ym, g in df.groupby('ym')}

# 눈 100개
q = lambda s, k: pd.qcut(s, k, labels=False, duplicates='drop')
df['capq'] = q(df['capEok'].rank(method='first'), 5)      # 0 = 작은 20프로
df['pxq'] = q(df['t1530'].rank(method='first'), 5)
df['vq'] = q(df['vol20'], 3)
df['sq'] = q(df['vsurge'], 3)
df['r1q'] = q(df['ret1'], 5)
mdays = df.drop_duplicates('di').set_index('di')['mret']
mq = pd.qcut(mdays, 5, labels=False)
df['mq'] = df['di'].map(mq)
WD = '월화수목금'
secs = df.drop_duplicates('code')['sector'].value_counts()
L = [('전체', df.index == df.index)]
L += [('시장 ' + m, df['market'] == m) for m in ['KOSPI', 'KOSDAQ']]
L += [(f'크기 {["가장 작은", "작은", "가운데", "큰", "가장 큰"][k]} 20프로', df['capq'] == k) for k in range(5)]
L += [('고른 까닭 ' + {'quality': '우량', 'trend': '요즘 흐름', 'profit': '흑자', 'size': '크기'}[k], df['kind'] == k) for k in ['quality', 'trend', 'profit', 'size']]
L += [(WD[k] + '요일', df['wd'] == k) for k in range(5)]
L += [(ym + ' 달', df['ym'] == ym) for ym in sorted(df['ym'].unique()) if ym != '2026-12']
L += [('철 ' + n, df['date'].dt.month.isin(ms)) for n, ms in [('겨울 12 ~ 2월', [12, 1, 2]), ('봄 3 ~ 5월', [3, 4, 5]), ('여름 6 ~ 8월', [6, 7, 8]), ('가을 9 ~ 11월', [9, 10, 11])]]
L += [('앞 반년', df['di'] < h), ('뒤 반년', df['di'] >= h)]
L += [('시장 오른 날', df['mret'] > 0), ('시장 내린 날', df['mret'] < 0), ('시장 크게 오른 날 위 20프로', df['mq'] == 4), ('시장 크게 내린 날 아래 20프로', df['mq'] == 0), ('시장 조용한 날 가운데 20프로', df['mq'] == 2)]
L += [('시가 틈 2프로 넘게 올라 시작', df['gap'] >= 2), ('시가 틈 0 ~ 2프로 올라 시작', (df['gap'] >= 0) & (df['gap'] < 2)), ('시가 틈 0 ~ 2프로 내려 시작', (df['gap'] < 0) & (df['gap'] > -2)), ('시가 틈 2프로 넘게 내려 시작', df['gap'] <= -2)]
L += [(f'전날 오르내림 {["가장 많이 내린", "내린", "가운데", "오른", "가장 많이 오른"][k]} 20프로', df['r1q'] == k) for k in range(5)]
L += [(f'출렁임 {["작은", "가운데", "큰"][k]} 셋째', df['vq'] == k) for k in range(3)]
L += [(f'값 높이 {["가장 낮은", "낮은", "가운데", "높은", "가장 높은"][k]} 20프로', df['pxq'] == k) for k in range(5)]
L += [(f'거래 몰림 {["적은", "보통", "많은"][k]} 셋째', df['sq'] == k) for k in range(3)]
L += [('달 처음 세 장날', df['dom'] == 'first'), ('달 가운데 장날', df['dom'] == 'mid'), ('달 끝 세 장날', df['dom'] == 'last')]
L += [('옵션 만기 날(둘째 목요일)', df['expiry']), ('만기 아닌 목요일', (df['wd'] == 3) & ~df['expiry'])]
L += [('긴 연휴 뒤 첫 장날', df['afterbreak'] == True)]
L += [('전날 시장 2프로 넘게 내린 다음 날', df['mret1'] <= -2), ('전날 시장 2프로 넘게 오른 다음 날', df['mret1'] >= 2)]
L += [('코스피 가장 큰 20프로', (df['market'] == 'KOSPI') & (df['capq'] == 4)), ('코스닥 가장 작은 20프로', (df['market'] == 'KOSDAQ') & (df['capq'] == 0))]
L += [('그날 오른 회사(풀이용)', df['t1530'] > df['prev']), ('그날 내린 회사(풀이용)', df['t1530'] < df['prev'])]
need = 100 - len(L)
L += [('업종 ' + s, df['sector'] == s) for s in secs.index[:need]]
assert len(L) == 100, len(L)
lens = []
for i, (name, mask) in enumerate(L, 1):
    sub = df[mask.values if hasattr(mask, 'values') else mask]
    st = stats(sub, 1000, np.random.default_rng(SEED + i))
    lens.append({'id': i, 'name': name, **st})
    sub[['code', 'date', *R]].assign(date=sub['date'].dt.strftime('%Y-%m-%d')).to_csv(os.path.join(OUT, f'lens{i:03d}.csv.gz'), index=False, compression='gzip', float_format='%.4f')
res['lenses_win'] = pd.Series([x['win'] for x in lens]).value_counts().to_dict()
json.dump(res, open(os.path.join(OUT, 'result.json'), 'w'), ensure_ascii=False, indent=1)
json.dump(lens, open(os.path.join(OUT, 'lenses.json'), 'w'), ensure_ascii=False, indent=1)
print(json.dumps({k: res[k] for k in ['span', 'days', 'codes', 'rows', 'cheapest_share', 'cv_half_days', 'cv_half_codes', 'lenses_win']}, ensure_ascii=False))
print('all mean', dict(zip(T8, res['all']['mean'])), 'boot', res['all'].get('boot_win'))
print('walk', res['walk']['win_first'], res['walk']['win_second'])
