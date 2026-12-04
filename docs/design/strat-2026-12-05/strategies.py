# 사고팔기 방법 100가지(주문 1205-0655) — strategies.json 을 만듦
#   모든 방법: 만 원짜리 열 칸(한 칸 = 한 회사 · 10,000원) · 칸이 비면 고른 차례대로 채움 · 같은 회사는 한 칸만
#   pick.by = 거르개 이름(build_strat.py) · 'rand'(회사 · 날 md5 앞 8자리 — 아무거나) · 'cap'(시가총액 차례 · 1 = 가장 큼)
#   pick.order = 'desc'(큰 것부터) · 'asc'(작은 것부터) · 같으면 회사 번호 작은 것부터
#   pick.where = [[거르개, '<' | '<=' | '>' | '>=', 값], …] · pick.mkt = 'KOSPI' | 'KOSDAQ' · market = [[m_ks_day | m_ks_ma20 | m_kq_day | m_kq_ma20, 연산, 값]] · dow = [0 월 … 4 금]
#   entry = 't0900'(9시 시초가) · 't1000' · 't1200'(그 시각 바로 전 값) · 't1500'(3시 바로 전) · 't1530'(종가)
#   exit.at = 'open'(9시 시초가) · 't1500'(3시 바로 전) · 'close'(종가) · exit.after = 산 날로부터 몇 장날 뒤(0 = 그날)
#   exit.stop · target = 산 값에서 몇 내리면 · 오르면(0.05 = 5프로) — 다음 장날부터 9시 시초가 · 그날 낮은 값 · 높은 값으로 봄(둘 다 닿으면 손절 먼저)
#   exit.trail = 산 뒤 가장 높은 종가에서 몇 내린 종가면 다음 장날 9시 시초가 · exit.cut88 = 종가가 산 값의 88프로 아래면 다음 장날 9시 시초가
#   exit.rsi = 다음 장날부터 3시 바로 전 s_rsi2 가 이 값을 넘으면 그 3시 바로 전에 팖
import json, os

S = []
def add(ko, group, by, order='desc', entry='t1500', at='open', after=1, where=None, mkt=None, market=None, dow=None, stop=None, target=None, trail=None, cut88=False, rsi=None, special=None):
    S.append({'id': len(S) + 1, 'ko': ko, 'group': group, 'entry': entry,
              'pick': {'by': by, 'order': order, 'k': 10, 'where': where or [], 'mkt': mkt}, 'market': market or [], 'dow': dow,
              'exit': {'at': at, 'after': after, 'stop': stop, 'target': target, 'trail': trail, 'cut88': cut88, 'rsi': rsi}, 'special': special})

G1, G2, G3, G4, G5, G6, G7, G8, G9, G10 = ('잣대', '무엇을 사나', '언제 파나', '언제 사나', '시작 틈', '들고 있는 날', '시장 거르개', '요일', '지금 규칙 모양', '섞음')
add('아무거나 10곳 · 3시 바로 전에 사서 다음 날 9시', G1, 'rand', 'asc')
add('시장 그대로 — 모든 회사를 첫날 사서 끝날까지', G1, 'rand', 'asc', special='hold_all')
add('아무거나 10곳 · 5장날 뒤 9시 · 88원 줄', G1, 'rand', 'asc', after=5, cut88=True)
# 무엇을 사나 — 3시 바로 전에 사서 다음 날 9시
for ko, by, od in [('오늘 많이 오른', 's_day', 'desc'), ('오늘 많이 내린', 's_day', 'asc'), ('장중 많이 오른', 's_intra', 'desc'), ('장중 많이 내린', 's_intra', 'asc'),
                   ('5장날 많이 오른', 's_ret5', 'desc'), ('5장날 많이 내린', 's_ret5', 'asc'), ('20장날 많이 오른', 's_ret20', 'desc'), ('20장날 많이 내린', 's_ret20', 'asc'),
                   ('거래가 몰린', 's_volr', 'desc'), ('거래가 한산한', 's_volr', 'asc'), ('출렁임이 작은', 's_vol20', 'asc'), ('출렁임이 큰', 's_vol20', 'desc'),
                   ('20장날 가장 높은 값 가까이', 's_hi20', 'desc'), ('20장날 가장 낮은 값 가까이', 's_lo20', 'asc'), ('20장날 평균보다 많이 위', 's_ma20', 'desc'),
                   ('20장날 평균보다 많이 아래', 's_ma20', 'asc'), ('두 걸음 힘이 약한', 's_rsi2', 'asc'), ('큰 회사', 'cap', 'asc'), ('작은 회사', 'cap', 'desc')]:
    add(f'{ko} 10곳 · 다음 날 9시', G2, by, od)
add('코스피 회사만 아무거나 · 다음 날 9시', G2, 'rand', 'asc', mkt='KOSPI')
add('코스닥 회사만 아무거나 · 다음 날 9시', G2, 'rand', 'asc', mkt='KOSDAQ')
# 언제 파나 — 아무거나 10곳 · 3시 바로 전에 사기
add('아무거나 · 다음 날 3시 바로 전', G3, 'rand', 'asc', at='t1500', after=1)
add('아무거나 · 다음 날 종가', G3, 'rand', 'asc', at='close', after=1)
for n in (2, 3, 5, 10, 20): add(f'아무거나 · {n}장날 뒤 9시', G3, 'rand', 'asc', after=n)
add('아무거나 · 10장날 뒤 9시 · 88원 줄', G3, 'rand', 'asc', after=10, cut88=True)
add('아무거나 · 5 내리면 · 5 오르면 · 10장날', G3, 'rand', 'asc', after=10, stop=0.05, target=0.05)
add('아무거나 · 8 내리면 · 15 오르면 · 20장날', G3, 'rand', 'asc', after=20, stop=0.08, target=0.15)
add('아무거나 · 3 내리면 · 3 오르면 · 5장날', G3, 'rand', 'asc', after=5, stop=0.03, target=0.03)
add('아무거나 · 3 오르면 · 5장날', G3, 'rand', 'asc', after=5, target=0.03)
add('아무거나 · 5 내리면 · 10장날', G3, 'rand', 'asc', after=10, stop=0.05)
add('아무거나 · 꼭대기에서 8 내리면 · 20장날', G3, 'rand', 'asc', after=20, trail=0.08)
add('아무거나 · 꼭대기에서 5 내리면 · 10장날', G3, 'rand', 'asc', after=10, trail=0.05)
# 언제 사나 — 아무거나 10곳
add('아무거나 · 9시 시초가에 사서 다음 날 9시', G4, 'rand', 'asc', entry='t0900')
add('아무거나 · 10시에 사서 다음 날 9시', G4, 'rand', 'asc', entry='t1000')
add('아무거나 · 12시에 사서 다음 날 9시', G4, 'rand', 'asc', entry='t1200')
add('아무거나 · 종가에 사서 다음 날 9시', G4, 'rand', 'asc', entry='t1530')
add('아무거나 · 9시에 사서 그날 3시 바로 전', G4, 'rand', 'asc', entry='t0900', at='t1500', after=0)
add('아무거나 · 9시에 사서 그날 종가', G4, 'rand', 'asc', entry='t0900', at='close', after=0)
add('아무거나 · 10시에 사서 그날 종가', G4, 'rand', 'asc', entry='t1000', at='close', after=0)
# 시작 틈 — 9시 시초가에 사기
add('낮게 연 10곳 · 9시에 사서 그날 종가', G5, 's_gap', 'asc', entry='t0900', at='close', after=0)
add('낮게 연 10곳 · 9시에 사서 다음 날 9시', G5, 's_gap', 'asc', entry='t0900')
add('높게 연 10곳 · 9시에 사서 그날 종가', G5, 's_gap', 'desc', entry='t0900', at='close', after=0)
add('높게 연 10곳 · 9시에 사서 다음 날 9시', G5, 's_gap', 'desc', entry='t0900')
# 들고 있는 날 — 3시 바로 전에 사기
add('5장날 많이 내린 · 3장날 뒤 9시', G6, 's_ret5', 'asc', after=3)
add('5장날 많이 내린 · 5장날 뒤 9시', G6, 's_ret5', 'asc', after=5)
add('오늘 많이 내린 · 3장날 뒤 9시', G6, 's_day', 'asc', after=3)
add('오늘 많이 내린 · 5장날 뒤 9시', G6, 's_day', 'asc', after=5)
add('두 걸음 힘이 약한 · 힘이 70 넘으면 3시 바로 전 · 5장날', G6, 's_rsi2', 'asc', after=5, rsi=70)
add('두 걸음 힘이 10 아래인 · 다음 날 9시', G6, 's_rsi2', 'asc', where=[['s_rsi2', '<', 10]])
add('20장날 많이 오른 · 5장날 뒤 9시', G6, 's_ret20', 'desc', after=5)
add('20장날 많이 오른 · 20장날 뒤 9시', G6, 's_ret20', 'desc', after=20)
add('20장날 많이 오른 · 꼭대기에서 10 내리면 · 40장날', G6, 's_ret20', 'desc', after=40, trail=0.10)
add('20장날 가장 높은 값을 넘은 · 10장날 뒤 9시', G6, 's_hi20', 'desc', after=10, where=[['s_hi20', '>', 0]])
add('20장날 가장 높은 값을 넘은 · 꼭대기에서 8 내리면 · 20장날', G6, 's_hi20', 'desc', after=20, trail=0.08, where=[['s_hi20', '>', 0]])
add('20장날 평균보다 많이 아래 · 5장날 뒤 9시', G6, 's_ma20', 'asc', after=5)
add('20장날 가장 낮은 값 가까이 · 5장날 뒤 9시', G6, 's_lo20', 'asc', after=5)
add('거래가 몰리고 오른 · 다음 날 9시', G6, 's_volr', 'desc', where=[['s_volr', '>=', 2], ['s_day', '>', 0]])
add('거래가 몰리고 오른 · 5장날 뒤 9시', G6, 's_volr', 'desc', after=5, where=[['s_volr', '>=', 2], ['s_day', '>', 0]])
add('거래가 몰리고 내린 · 다음 날 9시', G6, 's_volr', 'desc', where=[['s_volr', '>=', 2], ['s_day', '<', 0]])
add('거래가 몰리고 내린 · 5장날 뒤 9시', G6, 's_volr', 'desc', after=5, where=[['s_volr', '>=', 2], ['s_day', '<', 0]])
add('출렁임이 작은 · 20장날 뒤 9시', G6, 's_vol20', 'asc', after=20)
add('출렁임이 작은 · 5장날 뒤 9시', G6, 's_vol20', 'asc', after=5)
add('큰 회사 · 20장날 뒤 9시', G6, 'cap', 'asc', after=20)
# 시장 거르개 — 3시 바로 전에 사기
add('아무거나 · 코스피가 오늘 내린 날만 · 다음 날 9시', G7, 'rand', 'asc', market=[['m_ks_day', '<', 0]])
add('아무거나 · 코스피가 오늘 오른 날만 · 다음 날 9시', G7, 'rand', 'asc', market=[['m_ks_day', '>', 0]])
add('오늘 많이 내린 · 코스피가 내린 날만 · 다음 날 9시', G7, 's_day', 'asc', market=[['m_ks_day', '<', 0]])
add('오늘 많이 내린 · 코스피가 오른 날만 · 다음 날 9시', G7, 's_day', 'asc', market=[['m_ks_day', '>', 0]])
add('20장날 많이 오른 · 코스피가 20장날 평균 위일 때만 · 5장날', G7, 's_ret20', 'desc', after=5, market=[['m_ks_ma20', '>', 0]])
add('20장날 많이 오른 · 코스피가 20장날 평균 아래일 때만 · 5장날', G7, 's_ret20', 'desc', after=5, market=[['m_ks_ma20', '<', 0]])
add('아무거나 · 코스피가 20장날 평균 위일 때만 · 다음 날 9시', G7, 'rand', 'asc', market=[['m_ks_ma20', '>', 0]])
add('아무거나 · 코스피가 20장날 평균 아래일 때만 · 다음 날 9시', G7, 'rand', 'asc', market=[['m_ks_ma20', '<', 0]])
add('아무거나 · 코스닥이 오늘 1 넘게 내린 날만 · 다음 날 9시', G7, 'rand', 'asc', market=[['m_kq_day', '<', -0.01]])
add('오늘 많이 내린 · 코스피가 오늘 1 넘게 내린 날만 · 3장날', G7, 's_day', 'asc', after=3, market=[['m_ks_day', '<', -0.01]])
# 요일 — 3시 바로 전에 사서 다음 장날 9시
add('아무거나 · 금요일에만 사기', G8, 'rand', 'asc', dow=[4])
add('아무거나 · 월 ~ 목요일에만 사기', G8, 'rand', 'asc', dow=[0, 1, 2, 3])
add('아무거나 · 월요일에만 사기', G8, 'rand', 'asc', dow=[0])
add('오늘 많이 내린 · 금요일에만 사기', G8, 's_day', 'asc', dow=[4])
# 지금 규칙 모양 — 3시 바로 전에 사서 5장날 뒤 9시 · 88원 줄
add('20장날 많이 오른 · 5장날 · 88원 줄', G9, 's_ret20', 'desc', after=5, cut88=True)
add('오늘 많이 내린 · 5장날 · 88원 줄', G9, 's_day', 'asc', after=5, cut88=True)
add('거래가 몰리고 오른 · 5장날 · 88원 줄', G9, 's_volr', 'desc', after=5, cut88=True, where=[['s_volr', '>=', 2], ['s_day', '>', 0]])
add('20장날 가장 높은 값을 넘은 · 5장날 · 88원 줄', G9, 's_hi20', 'desc', after=5, cut88=True, where=[['s_hi20', '>', 0]])
add('출렁임이 작은 · 5장날 · 88원 줄', G9, 's_vol20', 'asc', after=5, cut88=True)
add('두 걸음 힘이 약한 · 5장날 · 88원 줄', G9, 's_rsi2', 'asc', after=5, cut88=True)
# 섞음
add('오르는 길에 오늘 내린(20장날 평균 위) · 다음 날 9시', G10, 's_day', 'asc', where=[['s_day', '<', 0], ['s_ma20', '>', 0]])
add('오르는 길에 오늘 내린(20장날 평균 위) · 3장날 뒤 9시', G10, 's_day', 'asc', after=3, where=[['s_day', '<', 0], ['s_ma20', '>', 0]])
add('20장날 많이 올랐는데 오늘 내린 · 다음 날 9시', G10, 's_ret20', 'desc', where=[['s_day', '<', 0]])
add('20장날 많이 내렸는데 오늘 오른 · 다음 날 9시', G10, 's_ret20', 'asc', where=[['s_day', '>', 0]])
add('출렁임이 작고 20장날 평균 위 · 10장날 뒤 9시', G10, 's_vol20', 'asc', after=10, where=[['s_ma20', '>', 0]])
add('거래가 몰리며 20장날 가장 높은 값을 넘은 · 8 내리면 · 15 오르면 · 20장날', G10, 's_volr', 'desc', after=20, stop=0.08, target=0.15, where=[['s_hi20', '>', 0], ['s_volr', '>=', 1.5]])
add('장중 많이 오른 · 코스피가 오른 날만 · 다음 날 9시', G10, 's_intra', 'desc', market=[['m_ks_day', '>', 0]])
add('장중 많이 내린 · 코스피가 내린 날만 · 다음 날 9시', G10, 's_intra', 'asc', market=[['m_ks_day', '<', 0]])
add('큰 회사 100곳 안에서 5장날 많이 내린 · 3장날 뒤 9시', G10, 's_ret5', 'asc', after=3, where=[['capRank', '<=', 100]])
add('큰 회사 100곳 안에서 오늘 많이 내린 · 다음 날 9시', G10, 's_day', 'asc', where=[['capRank', '<=', 100]])
assert len(S) == 100, len(S)
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'strategies.json')
json.dump({'schema': 'strat-100-1', 'order': '1205-0655', 'slots': 10, 'unit': 10000,
           'cost': {'fee': 0.00015, 'tax_before_2026': 0.0015, 'tax_from_2026': 0.0020, 'note': '사고팔 때 증권사 몫 0.015프로씩(흔한 휴대폰 주문 값) · 팔 때 거래세(2025년 0.15프로 · 2026년 1월 1일부터 코스피 0.05 + 농어촌특별세 0.15 · 코스닥 0.20 — 둘 다 0.20프로)'},
           'items': S}, open(out, 'w'), ensure_ascii=False, indent=1)
print(len(S), out)
