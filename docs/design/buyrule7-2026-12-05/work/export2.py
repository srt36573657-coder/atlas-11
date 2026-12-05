# 분석 창 자료 — {rows, meta} JSON(셈 코드를 meta 에 그대로) · 주문 1205-1441
import json, os, numpy as np
S = '/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad'
B = S + '/buy2'; OUT = B + '/dash'
E = json.load(open(B + '/eval.json')); VA = json.load(open(B + '/variants.json')); R = E['rules']; cur = E['cur']
P = np.load(B + '/P.npy'); Z = np.load(S + '/buy/days.npz'); st = json.load(open(S + '/buy/states.json'))
code = lambda f: open(f, encoding='utf-8').read()
def meta(*files):
    m = [{'label': os.path.basename(f), 'value': code(f), 'type': 'code', 'lang': 'python'} for f in files]
    m.append({'label': '이 파일을 만든 코드', 'value': code(B + '/export2.py'), 'type': 'code', 'lang': 'python'})
    m.append({'label': '바탕 자료', 'value': '주문 1205-1326 의 산 칸 15,677(지난 1년 244 장날 · 오후 2시 꾀 서른하나 · 꾀 셋 넘게 겹친 회사 · 2시 59분에 삼 · 파는 법은 사이트 sellOne 그대로)'})
    return m
def save(name, rows, m):
    json.dump({'rows': rows, 'meta': m}, open(f'{OUT}/{name}.json', 'w'), ensure_ascii=False, allow_nan=False); print(name, len(rows), os.path.getsize(f'{OUT}/{name}.json'))
NM = {1: ('꾀가 많이 겹칠수록', '겹친 꾀가 셋 · 넷 · 다섯 넘게일 때 몇 주씩 살지 바꿈'), 2: ('요즘 잘 맞힌 꾀', '꾀마다 지난 20 · 60 · 120 장날에 판 것이 남겼는지 보고 주 수를 바꿈'),
      3: ('같은 돈으로', '주 수 대신 칸마다 또는 회사마다 같은 돈으로 삼'), 4: ('흔들림 맞춤', '지난 60 장날 흔들림이 낮은 · 가운데 · 높은 회사마다 주 수를 바꿈'),
      5: ('2시 그 회사', '그 회사가 2시에 내렸는지, 얼마나 올랐는지에 따라 주 수를 바꿈'), 6: ('업종 나눠 사기', '한 업종에 고른 회사가 몰리면 몇 곳만 삼'),
      7: ('장부 흐름', '지금 규칙으로 판 것이 요즘 잃었는지 남겼는지에 따라 주 수를 바꿈')}
STEPS = E['steps']
def stepname(g): return '모두 넘음' if g < 0 else STEPS[g]
nb = 100000
rows = [{'key': '지금', '번호': 0, '이름': '지금 규칙', '생각': '꾀가 고른 회사를 꾀마다 늘 10주', '1등설정': '꾀마다 늘 10주', '설정수': 1, '남은돈': round(R[cur]['prof']), '산돈백': 100.0,
         '앞반년': round(R[cur]['h1']), '뒤반년': round(R[cur]['h2']), '가운데값': round(R[cur]['p50']), '이긴번': None, '사는날': R[cur]['bdays'], '수수료세금뺀': round(R[cur]['profc']),
         '좋은날뺀차이': None, '닿은단계': None, '떨어진곳': None}]
for s in range(1, 8):
    b = R[E['best'][str(s)]]; g = b['gone']
    rows.append({'key': f's{s}', '번호': s, '이름': NM[s][0], '생각': NM[s][1], '1등설정': b['name'], '설정수': sum(1 for x in R if x['s'] == s and x['id'] != cur),
                 '남은돈': round(b['prof']), '산돈백': round(b['inv'] / R[cur]['inv'] * 100, 1), '앞반년': round(b['h1']), '뒤반년': round(b['h2']), '가운데값': round(b['p50']),
                 '이긴번': round(b['beat'] * nb), '사는날': b['bdays'], '수수료세금뺀': round(b['profc']), '좋은날뺀차이': round(b['wo5']),
                 '닿은단계': (7 if g < 0 else g - 1), '떨어진곳': stepname(g)})
save('strategies', rows, meta(B + '/s2_strats.py', B + '/s3_eval.py'))
rows = []
for s in range(1, 8):
    for k_, c in enumerate(E['fun'][str(s)]): rows.append({'key': f's{s}-{k_}', '방법': NM[s][0], '번호': s, '단계': k_, '거름': STEPS[k_], '남은설정': c})
save('funnel', rows, meta(B + '/s3_eval.py'))
C = np.load(S + '/buy/C.npy'); ids = [cur] + [E['best'][str(s)] for s in range(1, 8)]
SB = C @ P[ids].T
lo, hi = np.floor(SB.min() / 5e7) * 5e7, np.ceil(SB.max() / 5e7) * 5e7; ed = np.arange(lo, hi + 5e7, 5e7)
H = [np.histogram(SB[:, a], ed)[0] for a in range(len(ids))]
save('mc', [{'구간': round(ed[k_]), '구간끝': round(ed[k_ + 1]), '지금': int(H[0][k_]), **{f's{s}': int(H[s][k_]) for s in range(1, 8)}} for k_ in range(len(ed) - 1)], meta(B + '/s3_eval.py'))
cs = np.cumsum(P[ids], axis=1)
save('daily', [{'날': st[t]['d'], '장': st[t]['reg'], '지금': round(cs[0, t]), **{f's{s}': round(cs[s, t]) for s in range(1, 8)}} for t in range(P.shape[1])], meta(B + '/s3_eval.py'))
rows = []
for x in R:
    if x['id'] == cur: continue
    rows.append({'id': x['id'], '번호': x['s'], '방법': NM[x['s']][0], '설정': x['name'], '남은돈': round(x['prof']), '산돈백': round(x['inv'] / R[cur]['inv'] * 100, 1), '앞반년': round(x['h1']), '뒤반년': round(x['h2']),
                 '가운데값': round(x['p50']), '이긴번': round(x['beat'] * nb), '사는날': x['bdays'], '떨어진곳': stepname(x['gone'])})
save('variants', rows, meta(B + '/s2_strats.py', B + '/s3_eval.py'))
rows = []
for s in range(1, 8):
    for k_, lab in (('h1to2', '앞 반년에서 고름 → 뒤 반년에 댐'), ('h2to1', '뒤 반년에서 고름 → 앞 반년에 댐')):
        f = E['fwd'][str(s)][k_]
        if f is None: rows.append({'key': f's{s}-{k_}', '방법': NM[s][0], '번호': s, '방향': lab, '고른설정': '산 돈이 지금보다 적은 설정이 없음', '고른쪽': None, '고른쪽지금': None, '대본쪽': None, '대본쪽지금': None}); continue
        rows.append({'key': f's{s}-{k_}', '방법': NM[s][0], '번호': s, '방향': lab, '고른설정': f['name'], '고른쪽': round(f['in']), '고른쪽지금': round(f['cur_in']), '대본쪽': round(f['out']), '대본쪽지금': round(f['cur_out'])})
save('fwd', rows, meta(B + '/s3_eval.py'))
rows = []
for k_, v in E['luck'].items():
    nmk = '방법 1 ~ 6 모두' if k_ == 'all' else NM[int(k_)][0]
    rows.append({'key': k_, '방법': nmk, '검사': '날짜 밀기' if k_ == '7' else '회사끼리 바꿔 붙이기', '횟수': v['n'], '진짜차이': round(v['real']), '섞은가운데': round(v['median']),
                 '섞은위95': round(float(np.percentile(v['null'], 95))), '섞어도남은번': int(sum(1 for x in v['null'] if x > 0))})
save('luck', rows, meta(B + '/s3_eval.py'))
nv = sum(1 for x in R if x['id'] != cur)
save('facts', [{'key': a, 'value': b, 'unit': c} for a, b, c in [('설정수', nv, '가지'), ('흉내', nb, '번'), ('묶음', 10, '장날'), ('섞기', 1000, '번'), ('밀기', 205, '번'), ('장날', 244, '날'),
      ('산칸', 15677, '칸'), ('넘은설정', sum(1 for x in R if x['gone'] < 0 and x['id'] != cur), '가지'), ('반년넘은설정', sum(1 for x in R if (x['gone'] >= 4 or x['gone'] < 0) and x['id'] != cur), '가지')]], meta(B + '/s3_eval.py'))
