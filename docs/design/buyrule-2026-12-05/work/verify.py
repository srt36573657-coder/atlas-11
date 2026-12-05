# 따로 다시 셈(판다스 · 다른 길) — 장부 칸에서 바로 상태를 붙여 셈 · 다른 씨앗으로 2만 번
import json, numpy as np, pandas as pd
S = '/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/buy'
lots = pd.DataFrame(json.load(open(S + '/lots.json'))['lots'])
st = pd.DataFrame(json.load(open(S + '/states.json')))
st['today'] = np.where(st['m'] < 0, '내림', '오름')
df = lots.merge(st[['d', 'reg', 'today', 'run', 'm']], on='d', how='left')
print('lots', len(df), 'profit', round(df.p10.sum()), 'invest', round(df.i10.sum()))
g = df.groupby('reg').agg(p=('p10', 'sum'), i=('i10', 'sum'), n=('p10', 'size'), days=('d', 'nunique'))
g['per10k'] = g.p / g.i * 1e4; print(g.round(1))
mult = {('하락장', '내림'): 0, ('하락장', '오름'): 0, ('횡보장', '내림'): 3, ('횡보장', '오름'): 3, ('상승장', '내림'): 0, ('상승장', '오름'): 1}
df['mu'] = [mult[(a, b)] for a, b in zip(df.reg, df.today)]
h1 = df.d <= '2026-06-04'
print('best rule profit', round((df.mu * df.p10).sum()), 'invest ratio', round((df.mu * df.i10).sum() / df.i10.sum(), 4),
      'h1', round((df.mu * df.p10)[h1].sum()), 'h2', round((df.mu * df.p10)[~h1].sum()), 'cur h1', round(df.p10[h1].sum()), 'cur h2', round(df.p10[~h1].sum()))
print('with costs best', round((df.mu * df.p10c).sum()), 'cur', round(df.p10c.sum()))
# 날마다 묶어 다시 뽑기 2만 번(씨앗 다름 · 열 장날 묶음)
days = sorted(st.d); di = {d: i for i, d in enumerate(days)}
dp = np.zeros(len(days)); db = np.zeros(len(days))
for d, p, m_ in zip(df.d, df.p10, df.mu): dp[di[d]] += p; db[di[d]] += m_ * p
rng = np.random.default_rng(77); n = len(days); beat = 0; B = 20000; diffs = []
for _ in range(B):
    s0 = rng.integers(0, n, size=-(-n // 10))
    idx = np.concatenate([(np.arange(10) + s) % n for s in s0])[:n]
    a, b = dp[idx].sum(), db[idx].sum(); beat += b > a; diffs.append(b - a)
print('beat share (20k, other seed)', beat / B, 'diff median', round(np.median(diffs)))
# 가장 많이 산 돈이 묶인 날(들고 있는 돈의 가장 큰 값)
W = days; ex_c = np.zeros(n); ex_b = np.zeros(n)
for j, sj, i10, m_ in zip(df.j, df.sj, df.i10, df.mu):
    ex_c[j:sj] += i10; ex_b[j:sj] += m_ * i10
print('peak money cur', round(ex_c.max()), W[int(ex_c.argmax())], 'best', round(ex_b.max()), W[int(ex_b.argmax())])
