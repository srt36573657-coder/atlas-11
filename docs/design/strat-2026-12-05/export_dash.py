# 분석 창(가장 나은 사고팔기) 자료 파일 만들기 — 주문 1205-0655
#   쓰는 법: python3 export_dash.py <j4 폴더> <셈틀 폴더(strat.py 있는 곳)> <내보낼 폴더>
#   만드는 것: rules.json(백 가지) · days.json(날마다 쌓인 돈 셋) · window.json(11월 13일부터 장부와 견줌) · variants.json(1년 1등을 조금씩 바꿈)
#   모두 {rows, meta} — meta 에 이 셈틀 글을 그대로 담음(다시 돌려 볼 수 있게)
import json, math, os, statistics, sys
import pandas as pd

J4, CODE, OUT = sys.argv[1:4]
os.makedirs(OUT, exist_ok=True)
ME = open(os.path.abspath(__file__), encoding='utf-8').read()
def src(name): return open(os.path.join(CODE, name), encoding='utf-8').read()

FROM, TO, HALF = '2026-01-09', '2026-12-04', '2026-06-26'
days = sorted(pd.read_csv(os.path.join(J4, 'table.csv.gz'), usecols=['date']).date.unique())
test = [d for d in days if FROM <= d <= TO]
main = {i: json.load(open(os.path.join(J4, 'main', f'm{i:03d}.json'))) for i in range(1, 101)}
agents = {r['id']: r for r in json.load(open(os.path.join(J4, 'agg.json')))['rows']}
mism = {x['id'] for x in json.load(open(os.path.join(J4, 'agg.json')))['mismatch']}

def rnd(v): return None if v is None else int(round(v))

def day_t(trades):
    # 날마다(산 날) 남은 돈 합 — 사지 않은 날은 0 · 219 장날
    ds = {d: 0.0 for d in test}
    for t in trades: ds[t[1]] = ds.get(t[1], 0.0) + t[6] * 1e4
    v = [ds[d] for d in test]
    sd = statistics.stdev(v)
    if sd == 0: return 0.0, 1.0
    t = statistics.mean(v) / (sd / math.sqrt(len(v)))
    return t, math.erfc(abs(t) / math.sqrt(2))

STRICT = 0.05 / 99            # 99가지(2번 시장 그대로 빼고)를 한꺼번에 견줄 때 엄한 거름
rows = []
for i in range(1, 101):
    m, a = main[i]['metrics'], agents[i]
    t, p = (None, None) if i == 2 else day_t(main[i]['trades'])
    rows.append({
        '번호': i, '이름': m['ko'], '무리': m.get('group'),
        '거래': m['n'], '한해': rnd(m['won_total']), '앞반년': rnd(m['first_total']), '뒤반년': rnd(m['second_total']),
        '만원당': rnd(m.get('won_avg')), '백번중이긴': rnd(m['win_share'] * 100) if m.get('win_share') is not None else None,
        '깊은떨어짐': rnd(m.get('mdd')), '천번중남음': rnd(m['boot_pos'] * 1000) if m.get('boot_pos') is not None else None,
        '엄한거름': None if p is None else ('넘음' if (p < STRICT and m['won_total'] > 0) else '못 넘음'),
        '일꾼셈': rnd(json.load(open(os.path.join(J4, 'agents', 'out', f's{i:03d}.json')))['won_total']),
        '일꾼같음': '다름' if i in mism else '같음',
        '비용없이': rnd(a['no_cost_total']), '비용두배': rnd(a['double_cost_total']),
        '남은달': int(str(a['months_pos']).split('/')[0]) if a.get('months_pos') else None,
        '일꾼한줄': a.get('note_ko'),
    })

common = [
    {'label': '입력', 'value': 'table.csv.gz — 고르신 365곳 가운데 값이 고르게 이어진 360곳 · 240 장날(2025-12-05 ~ 2026-12-04) · 야후 한 시간 막대와 1일 막대(가지 strat-data-1205-1, 2026-12-04 22:05 세계시에 받음)'},
    {'label': '셈 기간', 'value': f'{FROM} ~ {TO} · 219 장날 · 앞 반년은 산 날이 6월 25일까지, 뒤 반년은 6월 26일부터'},
    {'label': '돈', 'value': '만 원짜리 열 칸 — 한 칸에 만 원씩, 한 회사는 한 번에 한 칸'},
    {'label': '비용', 'value': '수수료 살 때 · 팔 때 각각 만 원에 1.5원 · 파는 세금 2026년 만 원에 20원(2025년 15원)'},
    {'label': 'export_dash.py', 'value': ME, 'type': 'code', 'lang': 'python'},
]
json.dump({'rows': rows, 'meta': common + [
    {'label': '엄한 거름', 'value': '날마다 남은 돈 합(219 장날)이 우연으로 나올 몫을 따져 0.05를 99로 나눈 것보다 작고, 1년 합이 남았을 때 넘음'},
    {'label': '일꾼 백 명', 'value': '방법마다 일꾼 하나가 셈틀을 새로 짜서 다시 셈(일꾼셈) · 0.5원 넘게 다르면 다름'},
    {'label': 'strat.py', 'value': src('strat.py'), 'type': 'code', 'lang': 'python'},
    {'label': 'strategies.py', 'value': src('strategies.py'), 'type': 'code', 'lang': 'python'},
    {'label': 'agg_agents.py', 'value': open(os.path.join(J4, 'agg_agents.py'), encoding='utf-8').read(), 'type': 'code', 'lang': 'python'},
]}, open(os.path.join(OUT, 'rules.json'), 'w'), ensure_ascii=False)

# 날마다 쌓인 돈 — 판 날 기준 · 1년 1등 · 앞 반년 1등 · 아무거나(1번)
best = max((r for r in rows if r['번호'] != 2), key=lambda r: r['한해'])['번호']
h1 = max((r for r in rows if r['번호'] != 2), key=lambda r: r['앞반년'])['번호']
def cum(i):
    ds = {d: 0.0 for d in test}
    for t in main[i]['trades']: ds[t[3]] = ds.get(t[3], 0.0) + t[6] * 1e4
    out, s = [], 0.0
    for d in test: s += ds[d]; out.append(int(round(s)))
    return out
c1, c2, c3 = cum(best), cum(h1), cum(1)
drows = [{'날': d, '가장나은': c1[k], '앞반년일등': c2[k], '아무거나': c3[k]} for k, d in enumerate(test)]
json.dump({'rows': drows, 'meta': common + [
    {'label': '세 줄', 'value': f'가장나은 = 1년 합 1등({best}번) · 앞반년일등 = 앞 반년 합 1등({h1}번) · 아무거나 = 1번(아무 회사나 열 곳, 3시 바로 전에 사서 다음 날 9시)'},
    {'label': '셈', 'value': '판 날마다 남은 돈을 더해 쌓음 · 마지막 날 남은 것은 그날 종가로 팖'},
]}, open(os.path.join(OUT, 'days.json'), 'w'), ensure_ascii=False)

# 11월 13일 ~ 12월 4일 — 지금 기준(정산 장부 서른여섯 꾀) · 방법 셋
L = json.load(open(os.path.join(J4, 'ledger36.json')))   # [산 날, 꾀, 회사, 산 값, 판 날, 판 값, 판/들고 있음, 비용 뺀 몫, 산 돈]
def led(xs):
    nets = [x[7] for x in xs]
    return {'거래': len(nets), '만원당': rnd(statistics.mean(nets) * 1e4), '백번중이긴': rnd(sum(v > 0 for v in nets) / len(nets) * 100)}
win = {r['id']: r for r in json.load(open(os.path.join(J4, 'win1113', 'results.json')))}
def wn(i): r = win[i]; return {'거래': r['n'], '만원당': rnd(r['won_avg']), '백번중이긴': rnd(r['win_share'] * 100), '들고있음': r.get('end_n', 0)}
wrows = [
    {'열쇠': '지금기준', '이름': '지금 기준 · 서른여섯 꾀', **led(L), '들고있음': sum(x[6] != '팖' for x in L)},
    {'열쇠': '판것만', '이름': '지금 기준 · 판 것만', **led([x for x in L if x[6] == '팖']), '들고있음': 0},
    {'열쇠': '가장나은', '이름': f'1년 1등 · {best}번', **wn(best)},
    {'열쇠': '앞반년일등', '이름': f'앞 반년 1등 · {h1}번', **wn(h1)},
    {'열쇠': '아무거나', '이름': '아무거나 고르기 · 1번', **wn(1)},
]
json.dump({'rows': wrows, 'meta': [
    {'label': '기간', 'value': '2026-11-13 ~ 2026-12-04 · 15 장날(11월 19일 수능 날은 시간 값이 달라 방법 셈에서 뺌)'},
    {'label': '지금 기준', 'value': '정산 장부(scripts/atlas11/next/su21_settle.mjs)가 적은 서른여섯 꾀의 줄 — 아직 들고 있는 것은 12월 4일 값으로 셈 · 비용은 같은 수수료와 세금'},
    {'label': '방법 셋', 'value': '11월 13일에 빈 열 칸으로 시작 · 12월 4일까지 못 판 것은 그날 종가로 팖'},
    {'label': 'export_dash.py', 'value': ME, 'type': 'code', 'lang': 'python'},
]}, open(os.path.join(OUT, 'window.json'), 'w'), ensure_ascii=False)

# 1년 1등을 조금씩 바꿔 보기(901 ~ 909 · 910은 1등과 똑같이 나와 뺌)
NAME = {901: '열 곳 대신 다섯 곳만', 902: '코스피가 0.5 넘게 오른 날만', 903: '코스피 대신 코스닥이 오른 날만', 904: '다음 날 대신 이틀 뒤 9시에 팔기',
        905: '다음 날 3시 바로 전에 팔기', 906: '다음 날 종가에 팔기', 907: '큰 회사 100곳 안에서만', 908: '코스피 회사만', 909: '코스닥 회사만'}
b = main[best]['metrics']
vrows = [{'번호': best, '이름': f'{best}번 그대로', '거래': b['n'], '한해': rnd(b['won_total']), '앞반년': rnd(b['first_total']), '뒤반년': rnd(b['second_total']),
          '만원당': rnd(b['won_avg']), '천번중남음': rnd(b['boot_pos'] * 1000)}]
for r in json.load(open(os.path.join(J4, 'var97', 'results.json'))):
    if r['id'] not in NAME: continue
    vrows.append({'번호': r['id'], '이름': NAME[r['id']], '거래': r['n'], '한해': rnd(r['won_total']), '앞반년': rnd(r['first_total']), '뒤반년': rnd(r['second_total']),
                  '만원당': rnd(r['won_avg']), '천번중남음': rnd(r['boot_pos'] * 1000)})
json.dump({'rows': vrows, 'meta': common + [
    {'label': '바꿔 본 것', 'value': json.dumps(json.load(open(os.path.join(J4, 'variants97.json')))['items'], ensure_ascii=False)},
]}, open(os.path.join(OUT, 'variants.json'), 'w'), ensure_ascii=False)

print(json.dumps({'best': best, 'h1': h1, 'rules': len(rows), 'days': len(drows), 'window': wrows, 'variants': len(vrows),
                  'strict_pass': [r['번호'] for r in rows if r['엄한거름'] == '넘음'],
                  'sizes': {f: os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT)}}, ensure_ascii=False))
