# 분석 창(며칠 오르고 며칠 내리나) 자료 파일 만들기 — 주문 1205-1249
#   쓰는 법: python3 export_dash.py <streak 폴더>
#   만드는 것(dash/): cells · daily · runs · variants · workers · coin · library — 모두 {rows, meta}
import csv, json, os, sys

S = sys.argv[1]; LIB = os.path.join(S, 'lib'); OUT = os.path.join(S, 'dash')
os.makedirs(OUT, exist_ok=True)
A = json.load(open(os.path.join(LIB, 'analyst.json')))
G = json.load(open(os.path.join(LIB, 'agg.json')))
ME = open(os.path.abspath(__file__), encoding='utf-8').read()
CODE = lambda n: open(os.path.join(LIB, n), encoding='utf-8').read()
rows = list(csv.DictReader(open(os.path.join(S, 'closes.csv'))))
D = [r['date'] for r in rows]; IDX = {d: i for i, d in enumerate(D)}
C = {'코스피': [float(r['kospi']) for r in rows], '코스닥': [float(r['kosdaq']) for r in rows]}
EN = {'코스피': 'KOSPI', '코스닥': 'KOSDAQ', '합침': '합침'}
REG = ('전체', '상승장', '횡보장', '하락장')

SRC = ('closes.csv — 코스피 · 코스닥 날마다 종가 469 장날(2025-01-02 ~ 2026-12-04). 네이버 증권 일봉(두 주소) · 야후 차트 · 네이버 모바일 지수 값 네 곳에서 따로 받아 469날 모두 소수 둘째 자리까지 같음 '
       '(깃허브 일꾼 atlas11-streak-1205 · 가지 streak-data-1205-1 · 2026-12-05 03:58 세계시에 받음). 한국거래소 정보데이터시스템은 로그인을 요구해 받지 못함')
RULE = ('6개월 = 2026-06-05 ~ 2026-12-04, 125 장날 · 오른 날 = 그날 종가가 전날 종가보다 높음, 내린 날 = 낮음 · 줄 = 같은 쪽으로 이어진 날들(창 끝에서 잘린 줄도 셈) · '
        '평균 = 줄 길이를 더해 줄 수로 나눔 · 합침 = 두 지수의 줄을 모두 모아 평균 · 장 = 그날 바로 전날까지 20 장날 동안 바뀐 폭으로 나눔 — 백 원이 105원보다 커졌으면 상승장, 95원보다 작아졌으면 하락장, 그 사이는 횡보장 · 줄의 장 = 그 줄 첫날의 장')
def meta(extra=()):
    return [{'label': '입력', 'value': SRC}, {'label': '규칙', 'value': RULE}, *extra,
            {'label': 'analyst.py', 'value': CODE('analyst.py'), 'type': 'code', 'lang': 'python'},
            {'label': 'export_dash.py', 'value': ME, 'type': 'code', 'lang': 'python'}]
def dump(name, rws, m):
    json.dump({'rows': rws, 'meta': m}, open(os.path.join(OUT, name + '.json'), 'w'), ensure_ascii=False)

def r2(x): return None if x is None else round(float(x), 2)
def r1(x): return None if x is None else round(float(x), 1)

# 날마다 바뀐 몫(만 원이면 몇 원) — 장별 오른 날 · 내린 날 크기
def day_moves(nm, g):
    ups, dns = [], []
    for x in A['days']:
        if g != '전체' and x[nm + '장'] != g: continue
        i = IDX[x['날']]; r = C[nm][i] / C[nm][i - 1] - 1
        (ups if r > 0 else dns).append(r)
    return ups, dns

cells = []
for nm in ('코스피', '코스닥', '합침'):
    for g in REG:
        x = A['main'][EN[nm]][g]; b = A['boot'][f'{EN[nm]}|{g}']
        if nm == '합침':
            u1, d1 = day_moves('코스피', g); u2, d2 = day_moves('코스닥', g); ups, dns = u1 + u2, d1 + d2
        else:
            ups, dns = day_moves(nm, g)
        cells.append({'열쇠': f'{nm}|{g}', '지수': nm, '장': g, '날': x['days'], '오른날': x['up_days'], '내린날': x['down_days'],
                      '오름줄': x['up_runs'], '오름평균': r2(x['up_mean']), '오름평균1': r1(x['up_mean']), '오름가장긴': x['up_max'],
                      '내림줄': x['down_runs'], '내림평균': r2(x['down_mean']), '내림평균1': r1(x['down_mean']), '내림가장긴': x['down_max'],
                      '오름폭낮': r2(b['up_lo']), '오름폭높': r2(b['up_hi']), '내림폭낮': r2(b['down_lo']), '내림폭높': r2(b['down_hi']),
                      '오름이더긴': None if b['up_gt_down'] is None else int(round(b['up_gt_down'] * 1000)),
                      '오른날크기': int(round(sum(ups) / len(ups) * 1e4)) if ups else None,
                      '내린날크기': int(round(-sum(dns) / len(dns) * 1e4)) if dns else None})
dump('cells', cells, meta([{'label': '천 번 다시 뽑기', 'value': '칸마다 오름 줄과 내림 줄을 같은 수만큼 다시 뽑아 평균을 내기를 천 번 — 가운데 950번이 드는 폭(오름폭낮 ~ 오름폭높) · 오름이더긴 = 천 번 중 오름 평균이 내림 평균보다 길었던 번 수 · 씨앗 1205'},
                           {'label': '크기', 'value': '오른날크기 = 그 장의 오른 날 하루에 만 원이 평균 몇 원 늘었나 · 내린날크기 = 내린 날 하루에 평균 몇 원 줄었나(줄어든 크기를 양수로 적음)'}]))

daily = []
for x in A['days']:
    i = IDX[x['날']]
    daily.append({'날': x['날'], '코스피': x['코스피'], '코스닥': x['코스닥'],
                  '코스피방향': '오름' if x['코스피방향'] == 1 else ('내림' if x['코스피방향'] == -1 else '보합'),
                  '코스닥방향': '오름' if x['코스닥방향'] == 1 else ('내림' if x['코스닥방향'] == -1 else '보합'),
                  '코스피장': x['코스피장'], '코스닥장': x['코스닥장'],
                  '코스피바뀜': int(round((C['코스피'][i] / C['코스피'][i - 1] - 1) * 1e4)), '코스닥바뀜': int(round((C['코스닥'][i] / C['코스닥'][i - 1] - 1) * 1e4))})
dump('daily', daily, meta([{'label': '바뀜', 'value': '그날 만 원이 몇 원 바뀌었나(전날 종가 대비)'}]))

runs = [{'번호': k + 1, '지수': r['지수'], '방향': r['방향'], '시작': r['시작'], '끝': r['끝'], '날수': r['날수'], '장': r['장'], '바뀜': int(round(r['처음바뀜'] * 1e4))} for k, r in enumerate(A['runs'])]
dump('runs', runs, meta([{'label': '바뀜', 'value': '그 줄 첫날 전날 종가에서 줄 끝날 종가까지 만 원이 몇 원 바뀌었나'}]))

VN = {'본셈': '본셈 — 20 장날 · 105원 / 95원', 'V01': '선을 103원 / 97원으로', 'V02': '선을 107원 / 93원으로', 'V03': '선을 110원 / 90원으로',
      'V04': '열흘 동안 · 103원 / 97원', 'V05': '석 달(60 장날) 동안 · 110원 / 90원', 'V06': '20일 평균선 위아래와 그 선의 기울기', 'V07': '그날 움직임까지 넣어 장을 정함',
      'V08': '창 끝에서 잘린 줄은 뺌', 'V09': '두 지수를 반씩 섞은 한 줄', 'V10': '1년(2025-12-05 ~)으로 넓힘'}
variants = []
for v in ('본셈',) + tuple('V%02d' % i for i in range(1, 11)):
    t = A['main']['합침'] if v == '본셈' else (A['variants']['V09']['합친지수'] if v == 'V09' else A['variants'][v]['합침'])
    for g in REG:
        x = t[g]
        variants.append({'열쇠': f'{v}|{g}', '바꿔보기': v, '이름': VN[v], '장': g, '날': x['days'], '오름줄': x['up_runs'], '오름평균': r2(x['up_mean']),
                         '내림줄': x['down_runs'], '내림평균': r2(x['down_mean'])})
dump('variants', variants, meta([{'label': '바꿔 본 것', 'value': '본셈 하나 + 장 나누는 법이나 기간을 하나씩만 바꾼 열 가지(일꾼 스무 명이 한 가지를 둘씩 맡아 따로 셈 · 모두 분석가 셈과 같음) · 합침 기준(V09 는 두 지수를 반씩 섞은 한 줄)'}]))

workers = [{'일꾼': r['일꾼'], '바꿔보기': r['바꿔보기'], '바꿔본것': VN[r['바꿔보기']], '같음': r['같음'], '씨앗': r['씨앗']} for r in G['rows']]
dump('workers', workers, [{'label': '맞대기', 'value': '일꾼마다 셈틀을 처음부터 새로 짜 본셈 12칸 · 자기 바꿔보기 12칸을 셈 — 날 수 · 줄 수 · 가장 긴 줄은 한 자리도 다르지 않게, 평균은 소수 넷째 자리까지 같으면 「같음」'},
                          {'label': '천 번 다시 뽑기 폭(일꾼 스물)', 'value': json.dumps(G['boot_spread'], ensure_ascii=False)},
                          {'label': '천 번 섞기(일꾼 스물)', 'value': json.dumps(G['shuffle_spread'], ensure_ascii=False)},
                          {'label': 'brief.md', 'value': open(os.path.join(S, 'agents', 'brief.md'), encoding='utf-8').read(), 'type': 'code', 'lang': 'markdown'},
                          {'label': 'agg.py', 'value': CODE('agg.py'), 'type': 'code', 'lang': 'python'}])

coin = []
for nm in ('코스피', '코스닥'):
    s = A['shuffle'][EN[nm]]
    coin.append({'지수': nm, '오른날백번중': int(round(s['p_up'] * 100)), '실제오름': r2(s['actual_up']), '섞은오름': r2(s['up_mean']), '섞은오름낮': r2(s['up_lo']), '섞은오름높': r2(s['up_hi']),
                 '동전오름': r2(s['coin_up']), '실제내림': r2(s['actual_down']), '섞은내림': r2(s['down_mean']), '섞은내림낮': r2(s['down_lo']), '섞은내림높': r2(s['down_hi']),
                 '동전내림': r2(s['coin_down']), '섞어도오름이만큼': int(round(s['p_up_ge'] * 1000)), '섞어도내림이만큼': int(round(s['p_down_ge'] * 1000))})
dump('coin', coin, meta([{'label': '천 번 섞기', 'value': '125 장날의 오름 · 내림 차례만 천 번 마구 섞어(오른 날 수는 그대로) 줄 평균을 다시 셈 — 섞은오름 = 그 평균, 낮 ~ 높 = 가운데 950번 폭, 섞어도오름이만큼 = 천 번 중 실제보다 길거나 같았던 번 수 · 씨앗 1205'},
                         {'label': '동전 던지기 셈', 'value': '오른 날 몫이 p 이면 날마다 동전을 던진 것과 같을 때 오름 평균은 1 ÷ (1 − p), 내림 평균은 1 ÷ p'}]))

LIBR = [
 {'번호': 1, '무엇': '다우 · 나스닥 · 멕시코 · 닛케이 지수 일별 종가(1978 ~ 2020)에서 오른 날이 이어진 평균은 2.06 · 2.45 · 2.49 · 2.07일, 내린 날은 1.84 · 1.92 · 2.18 · 1.91일. 대부분 동전 던지기 모양을 따르고 아주 긴 줄만 어긋남',
  '견줌': '우리 코스피 오름 2.10 · 내림 1.88일, 코스닥 1.88 · 1.74일 — 다우 · 닛케이와 거의 같은 크기', '출처': 'Olivares-Sánchez 외, An empirical data analysis of “price runs” in daily financial indices, PLoS ONE 17(7) e0270492 · 표 6', '해': 2022,
  '주소': 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9262240', '믿음': '높음 · 원문 표를 직접 엶'},
 {'번호': 2, '무엇': '다우 30종목 일별 값의 줄(같은 쪽으로 이어진 날들) 수가 동전 던지기 기대와 거의 같음 — 실제 735.1 · 기대 759.8, 줄이 기대보다 아주 조금 김',
  '견줌': '우리도 천 번 섞은 값과 견줘 보니 실제 줄 길이가 섞은 값 폭 안에 듦', '출처': 'Eugene F. Fama, The Behavior of Stock-Market Prices, The Journal of Business 38(1) · 같은 표를 다모다란(뉴욕대) 강의 쪽에서 다시 확인', '해': 1965,
  '주소': 'https://pages.stern.nyu.edu/~adamodar/New_Home_Page/invfables/pricepatterns.htm', '믿음': '높음 · 원문은 일꾼이 엶, 표는 직접 확인'},
 {'번호': 3, '무엇': '코스피 일별 수익률은 하루 오르내림 한도가 15일 때도 30일 때도 「앞날과 상관없이 움직인다」를 깨지 못함',
  '견줌': '날마다 오르내림이 동전처럼 보인다는 우리 셈과 같은 쪽', '출처': 'Seddighi · Yoon, Stock Market Efficiency and Price Limits: Evidence from Korea, Asian Journal of Economics and Empirical Research 5(2)', '해': 2018,
  '주소': 'https://core.ac.uk/download/524158436.pdf', '믿음': '보통 · 일꾼이 엶'},
 {'번호': 4, '무엇': '1990년부터의 자료로 한국 시장은 지난 값으로 다음 값을 맞히기 어려운 시장(약한 효율)으로 나옴',
  '견줌': '같은 쪽 · 다만 줄 길이를 직접 센 한국 논문은 찾지 못함', '출처': 'Kim · Shamsuddin, Are Asian stock markets efficient?, Journal of Empirical Finance 15(3)', '해': 2008,
  '주소': 'https://ideas.repec.org/a/eee/empfin/v15y2008i3p518-532.html', '믿음': '높음 · 요약만 엶'},
 {'번호': 5, '무엇': '학계의 상승장 · 하락장은 저점에서 20 넘게 오르면 상승장, 고점에서 15 넘게 내리면 하락장처럼 큰 선을 씀',
  '견줌': '우리 「한 달 동안 백 원이 105원 · 95원」은 훨씬 짧은 흐름 — 학계 뜻의 상승장 · 하락장과 같지 않음', '출처': 'Lunde · Timmermann, Duration dependence in stock prices, Journal of Business & Economic Statistics 22 (정의는 Kole · van Dijk 글에서 읽음)', '해': 2004,
  '주소': 'https://ideas.repec.org/a/bes/jnlbes/v22y2004p253-273.html', '믿음': '높음 · 요약과 정의를 옮긴 글을 엶'},
 {'번호': 6, '무엇': '고점 · 저점을 8개월 창으로 찾고 넉 달보다 짧은 구간은 지우는 규칙 — 몇 달 단위로 장을 나눔',
  '견줌': '우리 장 나누기는 한 달 단위라 더 자주 바뀜', '출처': 'Pagan · Sossounov, A simple framework for analysing bull and bear markets, Journal of Applied Econometrics 18(1)', '해': 2003,
  '주소': 'https://ideas.repec.org/a/jae/japmet/v18y2003i1p23-46.html', '믿음': '높음 · 요약만 엶'},
 {'번호': 7, '무엇': '상승장 안에도 짧은 조정이, 하락장 안에도 짧은 반등이 있음',
  '견줌': '지난 6개월 「상승장」은 크게 내린 뒤 한 달 반등한 때가 많았고, 그 뒤 되밀림 — 이 모양과 같음', '출처': 'Maheu · McCurdy · Song, Components of bull and bear markets, Journal of Business & Economic Statistics 30(3)', '해': 2012,
  '주소': 'https://www.economics.utoronto.ca/public/workingPapers/tecipa-402.pdf', '믿음': '높음 · 초고를 엶'},
 {'번호': 8, '무엇': '2026년 1월 19일 코스피가 12 장날 이어 올라 4,904.66에 마감했다는 보도',
  '견줌': '우리 자료도 1월 2일 ~ 19일 12일 이어 오름 · 19일 종가 4,904.66 — 보도와 같음(자료 맞대기)', '출처': '뉴시스 「1.32% 상승한 4904.66 마감」 · 뉴스토마토 「코스피 12거래일 연속 상승」', '해': 2026,
  '주소': 'https://mobile.newsis.com/view/NISX20260119_0003482217', '믿음': '보통 · 기사 제목과 숫자'},
]
dump('library', LIBR, [{'label': '도서관 한 번', 'value': '조사 일꾼 셋(한국 시장 연구 · 세계 연구 · 장 나누는 법)이 논문 · 공식 자료를 찾고, 1번 표 숫자와 2번 표는 직접 다시 열어 확인 · 넷째 일꾼(한국 시장 사실)은 웹 쪽 허락을 기다리다 멈춰 넣지 못함 · 블로그 · 매매 글은 쓰지 않음'}])
print({f: os.path.getsize(os.path.join(OUT, f)) for f in sorted(os.listdir(OUT))})
print('cells 합침|전체', [c for c in cells if c['열쇠'] == '합침|전체'][0])
