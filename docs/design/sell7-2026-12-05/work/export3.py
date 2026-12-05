# 분석 창 자료 — {rows, meta} JSON(셈 코드를 meta 에 그대로) · 주문 1205-1609
import json, os, numpy as np
S = '/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad'
B = S + '/sell7'; OUT = B + '/dash'
E = json.load(open(B + '/eval.json')); V = E['v']; c0 = V[0]; PL = np.load(B + '/PL.npy'); Z = np.load(B + '/path.npz', allow_pickle=True); i10 = Z['i10']
code = lambda f: open(f, encoding='utf-8').read()
def meta(*files):
    m = [{'label': os.path.basename(f), 'value': code(f), 'type': 'code', 'lang': 'python'} for f in files]
    m.append({'label': '이 파일을 만든 코드', 'value': code(B + '/export3.py'), 'type': 'code', 'lang': 'python'})
    m.append({'label': '바탕 자료', 'value': '주문 1205-1326 의 산 칸 15,677(지난 1년 244 장날 · 오후 2시 꾀 셋 넘게 겹친 회사 · 2시 59분에 삼) · 산 뒤 값 = 야후 한 시간 막대와 1일 막대(9시 · 10 ~ 14시 · 2시 59분 · 종가)'})
    return m
def save(name, rows, m):
    json.dump({'rows': rows, 'meta': m}, open(f'{OUT}/{name}.json', 'w'), ensure_ascii=False, allow_nan=False); print(name, len(rows), os.path.getsize(f'{OUT}/{name}.json'))
FN = {0: '지금 파는 법', 1: '덜 내렸을 때 끊기', 2: '높은 값에서 밀리면 팔기', 3: '오르면 더 들고 가기', 4: '반만 먼저 팔기', 5: '본전 지키기', 6: '흔들림에 맞춰 끊기', 7: '못 오르면 팔기'}
ST = E['steps']; stepname = lambda g: '모두 넘음' if g < 0 else ST[g]
NB = E['nb']
def row(x, key, rank):
    return {'key': key, '순위': rank, '방법': FN[x['f']], '설정': x['name'], '1년': round(x['prof']), '앞반년': round(x['h1']), '뒤반년': round(x['h2']),
            '평균이익': round(x['aw'] * 1e4, 1), '평균손실': round(x['al'] * 1e4, 1), '손익비': round(x['ratio'], 3), '큰손실': x['big'], '가장나쁜': round(x['worst'] * 1e4, 1),
            '묶인돈배': round(x['peak'] / c0['peak'], 3), '들고있는날': round(x['hold'], 2), '이긴번': (None if key == '지금' else round(x['beat'] * NB)),
            '가운데값': round(x['p50']), '나쁜해': round(x['p5']), '좋은해': round(x['p95']), '수수료세금뺀': round(x['profc']), '좋은날뺀차이': (None if key == '지금' else round(x['wo5'])),
            '멈춘곳': (None if key == '지금' else stepname(x['gone']))}
rows = [row(c0, '지금', 0)] + [row(V[i], f'r{k + 1}', k + 1) for k, i in enumerate(E['top11'])]
save('sets', rows, meta(B + '/sv_engine.py', B + '/sv_eval.py'))
rows = []
for f in range(1, 8):
    for k_, cnt in enumerate(E['fun'][str(f)]): rows.append({'key': f'{f}-{k_}', '번호': f, '방법': FN[f], '단계': k_, '거름': ST[k_], '남은설정': cnt})
save('funnel', rows, meta(B + '/sv_eval.py'))
ids = [0] + E['top11']; R = PL[ids] / i10[None, :]
ed = np.arange(-0.40, 0.62, 0.02); Rc = np.clip(R, -0.399, 0.619)
H = [np.histogram(Rc[a], ed)[0] for a in range(len(ids))]
save('dist', [{'구간': round(ed[k_] * 100), '구간끝': round(ed[k_ + 1] * 100), '지금': int(H[0][k_]), **{f'r{a}': int(H[a][k_]) for a in range(1, len(ids))}} for k_ in range(len(ed) - 1)], meta(B + '/sv_eval.py'))
rows = [{'id': x['id'], '번호': x['f'], '방법': FN[x['f']], '설정': x['name'], '1년': round(x['prof']), '앞반년': round(x['h1']), '뒤반년': round(x['h2']), '손익비': round(x['ratio'], 3),
         '큰손실': x['big'], '묶인돈배': round(x['peak'] / c0['peak'], 3), '이긴번': round(x['beat'] * NB), '나쁜해': round(x['p5']), '멈춘곳': stepname(x['gone'])} for x in V if x['id'] != 0]
save('allsets', rows, meta(B + '/sv_eval.py'))
rows = []
for f in [str(i) for i in range(1, 8)] + ['all']:
    for k_, lab in (('h1to2', '앞 반년에서 고름 → 뒤 반년에 댐'), ('h2to1', '뒤 반년에서 고름 → 앞 반년에 댐')):
        x = E['fwd'][f][k_]
        rows.append({'key': f'{f}-{k_}', '방법': '일곱 모두' if f == 'all' else FN[int(f)], '방향': lab, '고른설정': x['name'], '고른쪽': round(x['in']), '대본쪽': round(x['out']), '대본쪽지금': round(x['cur_out'])})
save('fwd', rows, meta(B + '/sv_eval.py'))
save('facts', [{'key': a, 'value': b, 'unit': c} for a, b, c in [('설정수', len(V) - 1, '가지'), ('흉내', NB, '번'), ('묶음', E['blk'], '장날'), ('장날', 244, '날'), ('산칸', 15677, '칸'),
      ('넘은설정', E['nsurv'], '가지'), ('반년넘은설정', E['stepn'][4], '가지'), ('큰손실넘은설정', E['stepn'][3], '가지')]], meta(B + '/sv_eval.py'))
