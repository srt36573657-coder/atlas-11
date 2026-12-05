# 분석 창 자료 — {rows, meta} JSON(셈 코드를 meta 에 그대로 붙임) · 주문 1205-1326
import json, numpy as np, os
from bt_common import S
B = S + '/buy'; OUT = B + '/dash'
mc = json.load(open(B + '/mc.json')); F = json.load(open(B + '/fam.json')); fwd = json.load(open(B + '/fwd.json'))
Z = np.load(B + '/days.npz'); st = json.load(open(B + '/states.json')); L = json.load(open(B + '/lots.json'))
P10, I10, P10c, N, H1 = Z['P10'], Z['I10'], Z['P10c'], Z['N'], Z['H1']
W = F['W']; R = mc['rules']; cur, best = mc['cur'], mc['best']
code = lambda f: open(B + '/' + f, encoding='utf-8').read()
def meta(*files, inp=None):
    m = [{'label': f, 'value': code(f), 'type': 'code', 'lang': 'python'} for f in files]
    m.append({'label': '이 파일을 만든 코드', 'value': code('export_dash.py'), 'type': 'code', 'lang': 'python'})
    if inp: m.append({'label': '바탕 자료', 'value': inp})
    return m
INP = '꾀 서른하나 = 사이트 su21_s36.py(지금 판 365곳 · 사이트 종가 877 장날) · 2시 값 = 야후 한 시간 막대(13시 막대 마지막 값) · 사고판 값 = 야후(2시 59분 = 14시 막대 마지막 값 · 9시 시초가 = 9시 막대 첫 값 · 88 줄 = 야후 종가) · 지수 = 야후 코스피 · 코스닥(종가는 주문 1205-1249 네 곳과 같음)'
def save(name, rows, m):
    json.dump({'rows': rows, 'meta': m}, open(f'{OUT}/{name}.json', 'w'), ensure_ascii=False, allow_nan=False)
    print(name, len(rows), os.path.getsize(f'{OUT}/{name}.json'))
qtxt = lambda r: ' · '.join(f'{n} {q}주' for n, q in zip(F[r['fam']]['names'], r['q']))
# 가장 많이 묶인 돈(들고 있는 동안 산 돈 합의 가장 큰 날)
def mult_of(r): return np.array([q // 10 for q in r['q']])[Z['s' + r['fam']]]
def peak(mu):
    ex = np.zeros(len(W))
    for x in L['lots']: ex[x['j']:x['sj']] += mu[x['j']] * x['i10']
    return float(ex.max())
# 1) 규칙(지금 + 남은 일곱)
rows = []
for rank, i in enumerate([cur] + mc['order']):
    r = R[i]; mu = mult_of(r)
    rows.append({'key': '지금' if i == cur else f'남은{rank}', '이름': '지금 규칙' if i == cur else ('가장 나은 규칙' if i == best else f'남은 규칙 {rank}'),
                 '갈래': F[r['fam']]['ko'] if i != cur else '늘 같음', '규칙': '꾀마다 늘 10주' if i == cur else qtxt(r),
                 '남은돈': round(r['prof']), '산돈': round(r['inv']), '산돈백': round(r['inv'] / R[cur]['inv'] * 100, 1), '만원당': round(r['prof'] / r['inv'] * 1e4, 1),
                 '앞반년': round(r['h1']), '뒤반년': round(r['h2']), '가운데값': round(r['p50']), '아래쪽': round(r['p5']), '위쪽': round(r['p95']),
                 '이긴번': round(r['beat'] * mc['nb']) if i != cur else None, '사는날': r['bdays'], '수수료세금뺀': round(r['profc']), '가장많이묶인돈': round(peak(mu))})
save('rules', rows, meta('bt_mc.py', 'bt_trade.py', inp=INP))
# 2) 상태마다(갈래 다섯)
rows = []
for k in ['A', 'B', 'C', 'D', 'E']:
    s = Z['s' + k]
    for j, nm in enumerate(F[k]['names']):
        w = s == j
        rows.append({'key': f'{k}{j}', '갈래': F[k]['ko'], '상태': nm, '장날': int(w.sum()), '산칸': int(N[w].sum()), '남은돈': round(P10[w].sum()), '산돈': round(I10[w].sum()),
                     '만원당': round(P10[w].sum() / I10[w].sum() * 1e4, 1) if I10[w].sum() else 0, '앞반년': round(P10[w & H1].sum()), '뒤반년': round(P10[w & ~H1].sum()),
                     '만원당수수료': round(P10c[w].sum() / I10[w].sum() * 1e4, 1) if I10[w].sum() else 0, '가장나은주': (R[best]['q'][j] if k == 'E' else None)})
save('states', rows, meta('bt_days.py', 'bt_state.py', inp=INP))
# 3) 소거법
save('funnel', [{'단계': j, '거름': n, '남은규칙': c} for j, (n, c) in enumerate(mc['steps'])], meta('bt_mc.py'))
# 4) 10만 번 — 1년 남은 돈 나눔(지금 · 가장 나은)
C = np.load(B + '/C.npy')
cb = C @ P10; bb = C @ (mult_of(R[best]) * P10)
lo, hi = np.floor(min(cb.min(), bb.min()) / 5e7) * 5e7, np.ceil(max(cb.max(), bb.max()) / 5e7) * 5e7
edges = np.arange(lo, hi + 5e7, 5e7)
hc, _ = np.histogram(cb, edges); hb, _ = np.histogram(bb, edges)
save('mc', [{'구간': round(edges[j]), '구간끝': round(edges[j + 1]), '지금': int(hc[j]), '가장나은': int(hb[j])} for j in range(len(hc))], meta('bt_mc.py'))
# 5) 운 검사(시점 밀기)
sh = mc['shift']
save('luck', [{'밀기': int(s), '가장큰차이': round(v)} for s, v in zip(sh['shifts'], sh['null'])], meta('bt_mc.py'))
# 6) 날마다
mu = mult_of(R[best]); cc, bc = np.cumsum(P10), np.cumsum(mu * P10)
rows = []
for j, d in enumerate(W):
    x = st[j]
    rows.append({'날': d, '장': x['reg'], '오늘2시': (round(x['m'] * 1e4) if np.isfinite(x['m']) else None), '이어짐': x['run'], '산칸': int(N[j]),
                 '지금남은돈': round(P10[j]), '가장나은몇배': int(mu[j]), '가장나은남은돈': round(mu[j] * P10[j]), '지금쌓임': round(cc[j]), '가장나은쌓임': round(bc[j])})
save('daily', rows, meta('bt_state.py', 'bt_days.py', inp=INP))
# 7) 반년씩 대 보기
rows = []
for k_, v in fwd.items():
    r = R[v['pick']]
    rows.append({'방향': k_, '고른규칙': F[r['fam']]['ko'] + ' — ' + qtxt(r), '고른쪽': round(v['in']), '고른쪽지금': round(v['cur_in']), '대본쪽': round(v['out']), '대본쪽지금': round(v['cur_out']), '앞열이김': v['top10_beat']})
save('fwd', rows, meta('fwd.py'))
# 8) 낱 숫자
lk = sh; k_sh = round(lk['p'] * (len(lk['null']) + 1)) - 1; k_pm = round(mc['perm']['p'] * (mc['perm']['n'] + 1)) - 1
fam_pass = {k: sum(1 for r in R if r['fam'] == k and r['gone'] is None) for k in 'ABCDE'}
facts = [('규칙수', mc['steps'][0][1], '가지'), ('흉내', mc['nb'], '번'), ('묶음', mc['blk'], '장날'), ('장날', len(W), '날'), ('고른날', int((N > 0).sum()), '날'),
         ('산칸', int(N.sum()), '칸'), ('밀기수', len(lk['null']), '번'), ('밀기큰수', k_sh, '번'), ('진짜차이', round(lk['real']), '원'), ('밀기가운데', round(float(np.median(lk['null']))), '원'),
         ('섞기수', mc['perm']['n'], '번'), ('섞기큰수', k_pm, '번'), ('오늘통과', fam_pass['A'] + fam_pass['B'], '가지'), ('이어짐통과', fam_pass['C'], '가지'),
         ('장통과', fam_pass['D'], '가지'), ('장오늘통과', fam_pass['E'], '가지'), ('빈날', len(L['skip']), '날')]
save('facts', [{'key': a, 'value': b, 'unit': c} for a, b, c in facts], meta('bt_mc.py', inp=INP))
