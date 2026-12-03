# 일꾼 백 명 보고(a002 ~ a100) 모으기 — 주문 1204-0421
#   a001 = 날 자료부터 따로 다시 만든 일꾼(다른 꼴) · 따로 셈
import json, os, sys
from collections import Counter
H = '/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/hour'
T = ['t0900', 't1000', 't1100', 't1200', 't1300', 't1400', 't1500', 't1530']
KO = {'t0900': '9시', 't1000': '10시', 't1100': '11시', 't1200': '12시', 't1300': '1시', 't1400': '2시', 't1500': '3시', 't1530': '종가'}
FUT = {71, 72}  # 그날 오른 · 내린 회사(그날 끝을 알아야 나뉨 = 풀이용 · 표에 넣지 않음)
rows, miss, my_diff = [], [], []
for i in range(2, 101):
    p = f'{H}/agents/a{i:03d}.json'
    if not os.path.exists(p): miss.append(i); continue
    a = json.load(open(p)); L = json.load(open(f'{H}/lensjson/lens{i:03d}.json'))
    # 내 셈과 일꾼 셈을 다시 맞춤(일꾼이 적은 mismatch 말고 여기서도 따로)
    d = []
    if a['n'] != L['n']: d.append(f"n {a['n']}≠{L['n']}")
    if a['days'] != L['days']: d.append(f"days {a['days']}≠{L['days']}")
    for k in range(8):
        if abs(a['mean'][k] - L['mean'][k]) > 0.001: d.append(f"mean {T[k]} {a['mean'][k]}≠{L['mean'][k]}")
    if a['win'] != L['win']: d.append(f"win {a['win']}≠{L['win']}")
    if d: my_diff.append((i, d))
    bw = a.get('boot_win', {}); bwin = max(bw, key=bw.get) if bw else None
    rb = a['robust']; agree = sum(1 for k in ('drop1pct_win', 'median_win', 'first_half_win', 'second_half_win') if rb.get(k) == a['win'])
    rows.append(dict(id=i, name=a['name'], n=a['n'], days=a['days'], win=a['win'], bwin=bwin, bshare=bw.get(a['win'], 0), mism=a['mismatch'],
                     ci15=a['ci_t1500'], ci09=a['ci_t0900'], open_worst=a['open_worst'], agree=agree, fut=i in FUT,
                     m15=a['mean'][6], m12=a['mean'][3], m09=a['mean'][0], mean=a['mean']))
use = [r for r in rows if not r['fut']]
out = {}
out['got'] = len(rows); out['missing'] = miss
out['mismatch_by_checker'] = [(r['id'], r['mism']) for r in rows if r['mism']]
out['mismatch_by_me'] = my_diff
out['win_count'] = dict(Counter(r['win'] for r in use).most_common())
out['win_15_or_12'] = sum(1 for r in use if r['win'] in ('t1500', 't1200'))
out['boot_majority_count'] = dict(Counter(r['bwin'] for r in use).most_common())
out['open_worst'] = sum(1 for r in use if r['open_worst'])
out['open_not_worst'] = [(r['id'], r['name']) for r in use if not r['open_worst']]
out['ci15_below0'] = sum(1 for r in use if r['ci15'][1] < 0)
out['ci09_above0'] = sum(1 for r in use if r['ci09'][0] > 0)
out['ci09_above0_ge0'] = sum(1 for r in use if r['ci09'][0] >= 0)
out['m15_below0'] = sum(1 for r in use if r['m15'] < 0)
out['m09_above_m15'] = sum(1 for r in use if r['m09'] > r['m15'])
out['m09_above0'] = sum(1 for r in use if r['m09'] > 0)
out['afternoon_win'] = sum(1 for r in use if r['win'] in ('t1200', 't1300', 't1400', 't1500'))
out['morning_win'] = [(r['id'], r['name'], KO[r['win']]) for r in use if r['win'] in ('t0900', 't1000', 't1100')]
out['agree4'] = sum(1 for r in use if r['agree'] == 4); out['agree_ge3'] = sum(1 for r in use if r['agree'] >= 3)
out['used'] = len(use)
out['fut'] = [(r['id'], r['name'], KO[r['win']], r['m09'], r['m15']) for r in rows if r['fut']]
# 「3시 · 12시가 둘 다 안 진」 묶음 — 그때 3시와 1등의 차이
gap = []
for r in use:
    best = min(r['mean'][:7]); gap.append((round(r['m15'] - best, 4), r['id'], r['name'], KO[r['win']]))
gap.sort(reverse=True); out['gap_15_vs_best_top'] = gap[:8]
out['gap_15_vs_best_median'] = sorted(g[0] for g in gap)[len(gap) // 2]
json.dump(out, open(f'{H}/agents/agg.json', 'w'), ensure_ascii=False, indent=1)
for k, v in out.items(): print(k, json.dumps(v, ensure_ascii=False)[:600])
