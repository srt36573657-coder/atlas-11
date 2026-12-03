# 분석 창 「언제 팔면 비쌌나」 자료 세 파일 — 주문 1204-0519
#   facts_sell.json(한 줄) · curves_sell.json(때 여덟 × 묶음 셋) · lenses_sell.json(일꾼 백 명이 본 99묶음)
#   값 = (그때 값 ÷ 그날 종가 − 1) × 100 의 평균(analyze.py --sell) × 100 = 만 원어치 팔 때 종가보다 몇 원 더 받았나(− 면 덜 받음)
import json, os
H = '/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/hour'
D = '/home/claude/wt/day/docs/design/hour-2026-12-04'
OUT = f'{H}/dash_sell'; os.makedirs(OUT, exist_ok=True)
T = ['t0900', 't1000', 't1100', 't1200', 't1300', 't1400', 't1500', 't1530']
KO = ['9시 시초가', '10시', '11시', '12시', '1시', '2시', '3시 바로 전', '종가']
R = json.load(open(f'{H}/out_sell/result.json'))
LS = {x['id']: x for x in json.load(open(f'{H}/out_sell/lenses.json'))}
AG = json.load(open(f'{H}/agents_sell/agg_sell.json'))
RB = json.load(open(f'{H}/agents_sell/s001.json')) if os.path.exists(f'{H}/agents_sell/s001.json') else {}
src = lambda p: open(p, encoding='utf-8').read()
CODE = [{'label': 'export_sell.py', 'value': src(__file__), 'type': 'code', 'lang': 'python'},
        {'label': 'analyze.py', 'value': src(f'{D}/analyze.py'), 'type': 'code', 'lang': 'python'}]
INP = {'label': 'Input', 'value': 'days.csv.gz(build.py 가 야후 한 시간 막대 · 하루 막대 1년에서 만든 회사 · 날마다 여덟 때 값 · 우리 종가와 같은 줄만 · 2025-12-04 ~ 2026-12-02) · analyze.py --clean --sell'}
W = lambda m: round(m * 100, 1)
def dump(name, rows, meta):
    json.dump({'rows': rows, 'meta': meta}, open(f'{OUT}/{name}.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    print(name, len(rows), os.path.getsize(f'{OUT}/{name}.json'))

A = R['all']; rows = []
for sl, ko_sl, x in [('all', '모든 날', A), ('up', '시장 오른 날', LS[36]), ('down', '시장 내린 날', LS[37])]:
    for k, t in enumerate(T):
        lo, hi = x['boot_ci'][k]
        rows.append({'slice': sl, 'slice_ko': ko_sl, 'order': k + 1, 't': t, 'ko': KO[k], 'won': W(x['mean'][k]), 'dearer_share': round(x['dearer'][k], 3),
                     'lo_won': W(lo), 'hi_won': W(hi), 'boot_wins': round(x['boot_win'].get(t, 0) * 1000) if sl == 'all' else None, 'days': x['days'], 'n': x['n']})
dump('curves_sell', rows, CODE + [INP, {'label': '묶음', 'value': '모든 날 = result.json all(씨 20261204 · 파는 잣대) · 시장 오른 날 · 내린 날 = lenses.json 36 · 37(장이 끝나야 앎)'}])

GR = [(1, 1, '모든 날', 1), (2, 3, '시장', 1), (4, 8, '회사 크기', 1), (9, 12, '고른 까닭', 1), (13, 17, '요일', 1), (18, 29, '달', 1),
      (30, 35, '철 · 반년', 1), (36, 40, '그날 시장', 0), (41, 44, '9시 시작 틈', 1), (45, 49, '전날 오르내림', 1), (50, 52, '그날 출렁임', 0),
      (53, 57, '값 높이', 1), (58, 60, '그날 거래 몰림', 0), (61, 63, '달 안 때', 1), (64, 66, '특별한 날', 1), (67, 68, '전날 시장', 1),
      (69, 70, '큰 곳 · 작은 곳', 1), (71, 72, '풀이용', 0), (73, 100, '업종', 1)]
grp = lambda i: next((g, k) for a, b, g, k in GR if a <= i <= b)
TK = dict(zip(T, KO)); rows = []
for i in range(2, 101):
    a = json.load(open(f'{H}/agents_sell/s{i:03d}.json')); L = LS[i]; g, known = grp(i); m = L['mean']
    nm = L['name'].replace('KOSPI', '코스피').replace('KOSDAQ', '코스닥').replace('IT서비스', '정보기술 서비스')
    rows.append({'id': i, 'name': nm, 'group': g, 'known_before': bool(known), 'explain_only': i in (71, 72), 'n': L['n'], 'days': L['days'],
                 'win': L['win'], 'win_ko': TK[L['win']], 'won_open': W(m[0]), 'won_ten': W(m[1]), 'won_three': W(m[6]), 'won_best': W(max(m)),
                 'boot_share': round(L['boot_win'].get(L['win'], 0), 3), 'boot_per100': round(L['boot_win'].get(L['win'], 0) * 100),
                 'open_best': bool(a['open_best']), 'checker_same': not a['mismatch']})
dump('lenses_sell', rows, CODE + [{'label': 'agg_sell.py', 'value': src(f'{H}/agents_sell/agg_sell.py'), 'type': 'code', 'lang': 'python'},
                                  {'label': 'Input', 'value': 'lenses.json(analyze.py --sell) · 일꾼 보고 s002 ~ s100.json(일꾼마다 자기 코드로 다시 셈 · 천 번 뽑기 씨 8000 + 번호)'},
                                  {'label': '갈래', 'value': 'known_before = 파는 때 전에 알 수 있는 묶음(그날 시장 · 출렁임 · 거래 몰림 · 그날 오른 · 내린 회사는 장이 끝나야 앎)'}])

use = [r for r in rows if not r['explain_only']]; kn = [r for r in use if r['known_before']]
bw = A['boot_win']
f = {'rows': R['rows'], 'codes': R['codes'], 'days': R['days'],
     'start_ko': '{}년 {}월 {}일'.format(*map(int, R['span'][0].split('-'))), 'end_ko': '{}년 {}월 {}일'.format(*map(int, R['span'][1].split('-'))),
     'more_open': round(W(A['mean'][0])), 'more_ten': round(W(A['mean'][1])), 'less_three': round(-W(A['mean'][6])),
     'dearer_open': round(A['dearer'][0] * 100), 'open_dearest_share': round(R['dearest_share']['t0900'] * 100),
     'boot_open': round(bw.get('t0900', 0) * 1000), 'boot_close': round(bw.get('t1530', 0) * 1000), 'boot_ten': round(bw.get('t1000', 0) * 1000),
     'half_day_same': round(R['cv_half_days']['same'] * 1000), 'half_day_pos': round(R['cv_half_days']['adv_pos'] * 1000),
     'half_code_same': round(R['cv_half_codes']['same'] * 1000), 'half_code_pos': round(R['cv_half_codes']['adv_pos'] * 1000),
     'walk_first': TK[R['walk']['win_first']], 'walk_second': TK[R['walk']['win_second']],
     'lens_used': len(use), 'lens_open': sum(r['win'] == 't0900' for r in use), 'lens_close': sum(r['win'] == 't1530' for r in use),
     'known_used': len(kn), 'known_open': sum(r['win'] == 't0900' for r in kn), 'known_close': sum(r['win'] == 't1530' for r in kn),
     'known_open_best': AG['known_open_best'], 'checkers': len(rows), 'checker_diff': sum(not r['checker_same'] for r in rows) + len(AG['mismatch_by_me']),
     'rebuild_rows': RB.get('rows'), 'rebuild_days': RB.get('days'), 'rebuild_boot_open': round(RB.get('boot_win', {}).get('09:00', 0) * 1000) if RB else None,
     'rebuild_more_open': round(RB['mean'][0] * 100) if RB else None, 'rebuild_open_best': RB.get('open_best')}
dump('facts_sell', [f], CODE + [{'label': 'agg_sell.py', 'value': src(f'{H}/agents_sell/agg_sell.py'), 'type': 'code', 'lang': 'python'}, INP,
                                {'label': '뜻', 'value': 'boot_* = 날을 천 번 다시 뽑아(같은 날 회사는 함께) 그때가 가장 비쌌던 번 수 · half_* = 날 · 회사를 반씩 천 번 나눠 한쪽 1등이 다른 쪽에서도 1등(same) · 종가보다 비쌈(pos) · open_dearest_share = 회사 · 날마다 여덟 때 가운데 9시가 가장 비쌌던 몫(백에 몇) · dearer_open = 9시가 종가보다 비쌌던 날 몫(백에 몇)'}])
print(json.dumps(f, ensure_ascii=False))
