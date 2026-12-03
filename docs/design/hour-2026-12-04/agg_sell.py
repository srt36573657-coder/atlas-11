# 일꾼 백 명 보고(s002 ~ s100) 모으기 — 주문 1204-0519 파는 때
#   s001 = 날 자료부터 따로 다시 만든 일꾼(다른 꼴) · 따로 셈 · 1등 = 가장 큰 평균(종가보다 비싸게 판 것)
import json, os
from collections import Counter
H = '/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/hour'
T = ['t0900', 't1000', 't1100', 't1200', 't1300', 't1400', 't1500', 't1530']
KO = {'t0900': '9시', 't1000': '10시', 't1100': '11시', 't1200': '12시', 't1300': '1시', 't1400': '2시', 't1500': '3시', 't1530': '종가'}
FUT = {71, 72}                                                   # 그날 오른 · 내린 회사(풀이용)
AFTER = set(range(36, 41)) | set(range(50, 53)) | set(range(58, 61)) | FUT   # 장이 끝나야 아는 묶음
rows, miss, my_diff = [], [], []
for i in range(2, 101):
    p = f'{H}/agents_sell/s{i:03d}.json'
    if not os.path.exists(p): miss.append(i); continue
    a = json.load(open(p)); L = json.load(open(f'{H}/lensjson_sell/lens{i:03d}.json'))
    d = []
    if a['n'] != L['n']: d.append(f"n {a['n']}≠{L['n']}")
    if a['days'] != L['days']: d.append(f"days {a['days']}≠{L['days']}")
    for k in range(8):
        if abs(a['mean'][k] - L['mean'][k]) > 0.001: d.append(f"mean {T[k]} {a['mean'][k]}≠{L['mean'][k]}")
    if a['win'] != L['win']: d.append(f"win {a['win']}≠{L['win']}")
    if d: my_diff.append((i, d))
    bw = a.get('boot_win', {}); bwin = max(bw, key=bw.get) if bw else None
    rb = a['robust']; agree = sum(1 for k in ('drop1pct_win', 'median_win', 'first_half_win', 'second_half_win') if rb.get(k) == a['win'])
    rows.append(dict(id=i, name=a['name'], win=a['win'], bwin=bwin, mism=a['mismatch'], ci09=a['ci_t0900'], ci10=a['ci_t1000'],
                     open_best=a['open_best'], three_worst=a['three_worst'], agree=agree, fut=i in FUT, known=i not in AFTER, mean=a['mean']))
use = [r for r in rows if not r['fut']]; kn = [r for r in use if r['known']]
out = {'got': len(rows), 'missing': miss, 'mismatch_by_checker': [(r['id'], r['mism']) for r in rows if r['mism']], 'mismatch_by_me': my_diff,
       'used': len(use), 'win_count': dict(Counter(r['win'] for r in use).most_common()), 'boot_majority_count': dict(Counter(r['bwin'] for r in use).most_common()),
       'open_best': sum(r['open_best'] for r in use), 'three_worst': sum(r['three_worst'] for r in use),
       'ci09_above0': sum(1 for r in use if r['ci09'][0] > 0), 'm09_above0': sum(1 for r in use if r['mean'][0] > 0),
       'known_used': len(kn), 'known_open_best': sum(r['open_best'] for r in kn), 'known_three_worst': sum(r['three_worst'] for r in kn),
       'known_close_best': sum(r['win'] == 't1530' for r in kn),
       'not_open': [(r['id'], r['name'], KO[r['win']], '앎' if r['known'] else '장 끝에 앎') for r in use if r['win'] != 't0900'],
       'agree4': sum(1 for r in use if r['agree'] == 4), 'agree_ge3': sum(1 for r in use if r['agree'] >= 3),
       'fut': [(r['id'], r['name'], KO[r['win']]) for r in rows if r['fut']]}
gap = sorted((round(max(r['mean']) - r['mean'][0], 4), r['id'], r['name'], KO[r['win']]) for r in use)
out['gap_open_vs_best_median'] = gap[len(gap) // 2][0]; out['gap_open_vs_best_top'] = gap[::-1][:6]
json.dump(out, open(f'{H}/agents_sell/agg_sell.json', 'w'), ensure_ascii=False, indent=1)
for k, v in out.items(): print(k, json.dumps(v, ensure_ascii=False)[:700])
