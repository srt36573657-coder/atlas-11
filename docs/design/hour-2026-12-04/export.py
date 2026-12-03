# 분석 창 「언제 사면 쌌나」 자료 세 파일 만들기 — 주문 1204-0421
#   facts.json(한 줄 · 머리 숫자) · curves.json(때 여덟 × 묶음 셋 · 만 원어치마다 종가보다 몇 원) · lenses.json(일꾼 백 명이 본 99묶음)
#   값 = (그때 값 ÷ 그날 종가 − 1) × 100 의 평균(analyze.py) × 100 = 만 원어치 살 때 종가보다 몇 원 비쌌나(− 면 쌌나)
import json, os, sys
H = '/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/hour'
D = '/home/claude/wt/day/docs/design/hour-2026-12-04'
OUT = f'{H}/dash'; os.makedirs(OUT, exist_ok=True)
T = ['t0900', 't1000', 't1100', 't1200', 't1300', 't1400', 't1500', 't1530']
KO = ['9시 시초가', '10시', '11시', '12시', '1시', '2시', '3시 바로 전', '종가']
R = json.load(open(f'{H}/out_clean/result.json'))
LS = {x['id']: x for x in json.load(open(f'{H}/out_clean/lenses.json'))}
AG = json.load(open(f'{H}/agents/agg.json'))
RB = json.load(open(f'{H}/agents/a001.json')) if os.path.exists(f'{H}/agents/a001.json') else {}
src = lambda p: open(p, encoding='utf-8').read()
CODE = [{'label': 'export.py', 'value': src(__file__), 'type': 'code', 'lang': 'python'},
        {'label': 'analyze.py', 'value': src(f'{D}/analyze.py'), 'type': 'code', 'lang': 'python'}]
INP = {'label': 'Input', 'value': 'days.csv.gz(build.py 가 야후 한 시간 막대 · 하루 막대 1년에서 만든 회사 · 날마다 여덟 때 값 · 네이버 종가와 같은 줄만 · 2025-12-04 ~ 2026-12-02)'}
W = lambda m: round(m * 100, 1)  # 퍼센트 평균 → 만 원어치마다 원
def dump(name, rows, meta):
    json.dump({'rows': rows, 'meta': meta}, open(f'{OUT}/{name}.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    print(name, len(rows), os.path.getsize(f'{OUT}/{name}.json'))

# 1. curves — 묶음 셋(모든 날 · 시장 오른 날 · 시장 내린 날) × 때 여덟
A = R['all']; rows = []
for sl, ko_sl, x in [('all', '모든 날', A), ('up', '시장 오른 날', LS[36]), ('down', '시장 내린 날', LS[37])]:
    for k, t in enumerate(T):
        lo, hi = x['boot_ci'][k]
        rows.append({'slice': sl, 'slice_ko': ko_sl, 'order': k + 1, 't': t, 'ko': KO[k], 'won': W(x['mean'][k]),
                     'cheaper_share': round(x['cheaper'][k], 3), 'lo_won': W(lo), 'hi_won': W(hi),
                     'boot_wins': round(x['boot_win'].get(t, 0) * 1000) if sl == 'all' else None, 'days': x['days'], 'n': x['n']})
dump('curves', rows, CODE + [INP, {'label': '묶음', 'value': '모든 날 = result.json all(뽑기 씨 20261204) · 시장 오른 날 · 시장 내린 날 = lenses.json 36 · 37(그날 코스피 · 코스닥 모든 회사 평균이 오르면 오른 날 — 장이 끝나야 앎)'}])

# 2. lenses — 99묶음(002 ~ 100 · 001 = 모든 날은 따로 다시 만든 일꾼)
GR = [(1, 1, '모든 날', 1), (2, 3, '시장', 1), (4, 8, '회사 크기', 1), (9, 12, '고른 까닭', 1), (13, 17, '요일', 1), (18, 29, '달', 1),
      (30, 35, '철 · 반년', 1), (36, 40, '그날 시장', 0), (41, 44, '9시 시작 틈', 1), (45, 49, '전날 오르내림', 1), (50, 52, '그날 출렁임', 0),
      (53, 57, '값 높이', 1), (58, 60, '그날 거래 몰림', 0), (61, 63, '달 안 때', 1), (64, 66, '특별한 날', 1), (67, 68, '전날 시장', 1),
      (69, 70, '큰 곳 · 작은 곳', 1), (71, 72, '풀이용', 0), (73, 100, '업종', 1)]
grp = lambda i: next((g, k) for a, b, g, k in GR if a <= i <= b)
TK = dict(zip(T, KO))
rows = []
for i in range(2, 101):
    a = json.load(open(f'{H}/agents/a{i:03d}.json')); L = LS[i]; g, known = grp(i)
    m = L['mean']; best = min(range(7), key=lambda k: m[k])
    nm = L['name'].replace('KOSPI', '코스피').replace('KOSDAQ', '코스닥').replace('IT서비스', '정보기술 서비스')
    rows.append({'id': i, 'name': nm, 'group': g, 'known_before': bool(known), 'explain_only': i in (71, 72), 'n': L['n'], 'days': L['days'],
                 'win': L['win'], 'win_ko': TK[L['win']], 'won_open': W(m[0]), 'won_noon': W(m[3]), 'won_three': W(m[6]), 'won_best': W(min(m)),
                 'boot_share': round(L['boot_win'].get(L['win'], 0), 3), 'boot_per100': round(L['boot_win'].get(L['win'], 0) * 100), 'open_worst': bool(a['open_worst']), 'checker_same': not a['mismatch']})
dump('lenses', rows, CODE + [{'label': 'agg.py', 'value': src(f'{H}/agents/agg.py'), 'type': 'code', 'lang': 'python'},
                             {'label': 'Input', 'value': 'lenses.json(analyze.py) · 일꾼 보고 a002 ~ a100.json(일꾼마다 자기 코드로 다시 셈 · 천 번 뽑기 씨 7000 + 번호)'},
                             {'label': '갈래', 'value': 'known_before = 사는 때 전에 알 수 있는 묶음(그날 시장 · 출렁임 · 거래 몰림 · 그날 오른 · 내린 회사는 장이 끝나야 앎)'}])

# 3. facts — 한 줄
use = [r for r in rows if not r['explain_only']]; kn = [r for r in use if r['known_before']]
f = {'rows': R['rows'], 'codes': R['codes'], 'listed': 365, 'days': R['days'], 'start': R['span'][0], 'end': R['span'][1],
     'won_open': W(A['mean'][0]), 'won_three': W(A['mean'][6]), 'won_noon': W(A['mean'][3]), 'gap_open_three': round(W(A['mean'][0]) - W(A['mean'][6]), 1),
     'boot_three': round(A['boot_win'].get('t1500', 0) * 1000), 'boot_noon': round(A['boot_win'].get('t1200', 0) * 1000), 'boot_open': round(A['boot_win'].get('t0900', 0) * 1000),
     'lens_used': len(use), 'lens_three': sum(r['win'] == 't1500' for r in use), 'lens_noon': sum(r['win'] == 't1200' for r in use),
     'lens_three_noon': sum(r['win'] in ('t1500', 't1200') for r in use), 'lens_after_noon': sum(r['win'] in ('t1200', 't1300', 't1400', 't1500') for r in use),
     'lens_open_worst': sum(r['open_worst'] for r in use), 'lens_open_win': sum(r['win'] == 't0900' for r in use),
     'known_used': len(kn), 'known_three_noon': sum(r['win'] in ('t1500', 't1200') for r in kn), 'known_open_worst': sum(r['open_worst'] for r in kn),
     'known_open_win': sum(r['win'] == 't0900' for r in kn), 'checkers': len(rows), 'checker_diff': sum(not r['checker_same'] for r in rows) + len(AG['mismatch_by_me']),
     'half_code_same': round(R['cv_half_codes']['same'] * 1000), 'half_code_adv': round(R['cv_half_codes']['adv_neg'] * 1000),
     'half_day_adv': round(R['cv_half_days']['adv_neg'] * 1000), 'walk_first': TK[R['walk']['win_first']], 'walk_second': TK[R['walk']['win_second']],
     'open_cheapest_share': round(R['cheapest_share']['t0900'] * 100),
     'cheap_three': round(-W(A['mean'][6])), 'cheap_noon': round(-W(A['mean'][3])), 'dear_open': round(W(A['mean'][0])), 'gap_open_three_r': round(W(A['mean'][0]) - W(A['mean'][6])),
     'boot_three_noon': round((A['boot_win'].get('t1500', 0) + A['boot_win'].get('t1200', 0)) * 1000),
     'start_ko': '{}년 {}월 {}일'.format(*map(int, R['span'][0].split('-'))), 'end_ko': '{}년 {}월 {}일'.format(*map(int, R['span'][1].split('-'))), 'rebuild_rows': RB.get('rows'), 'rebuild_days': RB.get('days'), 'rebuild_win': {'15:00': '3시 바로 전', '12:00': '12시'}.get(RB.get('win'), RB.get('win')),
     'rebuild_boot_three': round(RB.get('boot_win', {}).get('15:00', 0) * 1000), 'rebuild_boot_noon': round(RB.get('boot_win', {}).get('12:00', 0) * 1000),
     'rebuild_dear_open': round(RB['mean'][0] * 100) if RB else None, 'rebuild_cheap_three': round(-RB['mean'][6] * 100) if RB else None, 'rebuild_open_worst': RB.get('open_worst')}
dump('facts', [f], CODE + [{'label': 'agg.py', 'value': src(f'{H}/agents/agg.py'), 'type': 'code', 'lang': 'python'}, INP,
                           {'label': '뜻', 'value': 'boot_* = 날을 천 번 다시 뽑아(같은 날 회사는 함께) 그때가 가장 쌌던 번 수 · half_code_* = 회사를 반씩 천 번 나눠 한쪽에서 고른 때가 다른 쪽에서도 1등(same) · 종가보다 쌈(adv) 천 번 중 번 수 · walk = 앞 반년에서 고른 때 · 뒤 반년 1등 · open_cheapest_share = 회사 · 날마다 여덟 때 가운데 9시가 가장 쌌던 몫(백에 몇)'}])
print(json.dumps(f, ensure_ascii=False))
