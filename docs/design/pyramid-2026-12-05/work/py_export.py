# 분석 창 자료 — {rows, meta} JSON(셈 코드를 meta 에 그대로) · 주문 1205-1651 오르면 더 사기
import json, os, numpy as np, sys
S = '/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad'
P = S + '/pyr'; OUT = P + '/dash'; os.makedirs(OUT, exist_ok=True)
sys.path.insert(0, P)
import py_engine as E  # noqa: E402
EV = json.load(open(P + '/eval.json')); MO = json.load(open(P + '/more.json')); rows, B, G = EV['rows'], EV['base'], EV['gates']
EF = np.load(P + '/EF.npy'); NB = EV['mc']['n']
code = lambda f: open(f, encoding='utf-8').read()
def meta(*files):
    m = [{'label': os.path.basename(f), 'value': code(f), 'type': 'code', 'lang': 'python'} for f in files]
    m.append({'label': '이 파일을 만든 코드', 'value': code(P + '/py_export.py'), 'type': 'code', 'lang': 'python'})
    m.append({'label': '바탕 자료', 'value': '주문 1205-1326 의 지난 1년 244 장날 · 오후 2시 꾀 셋 넘게 겹친 회사(picks.json) · 값 = 야후 한 시간 막대와 1일 막대(9시 · 10 ~ 14시 · 2시 59분 · 종가) · 지금 규칙 = 1326 장부 15,677칸'})
    return m
def save(name, rs, m):
    json.dump({'rows': rs, 'meta': m}, open(f'{OUT}/{name}.json', 'w'), ensure_ascii=False, allow_nan=False); print(name, len(rs), os.path.getsize(f'{OUT}/{name}.json'))
f = lambda v, p: v / p * 1e4
CN = {0: '바로 앞에 산 값보다 높으면', 1: '평균 산 값보다 높으면', 2: '값은 안 봄'}
def desc(r):
    if r['a'] == 0: return f"더 사지 않음 · 가장 높았던 값에서 {r['x']}원 내려오면 팖"
    return f"{r['a']}주씩 더 · {CN[r['cond']]} · {'모두 ' + str(r['cap']) + '주까지' if r['cap'] else '끝없이'} · 가장 높았던 값에서 {r['x']}원 내려오면 팖"
stopname = lambda s: '모두 넘음' if s >= len(G) else G[s]
OWN = MO['own']['k']
def row(r, key, rank):
    if key == '지금':
        return {'key': key, '순위': 0, '설정': '지금 규칙 · 꾀마다 10주 · 정한 날 9시에 팖 · 88원 줄', '더사기': None, '내려오는폭': None, '만원당': round(B['eff'], 1), '앞반년': round(f(B['h1'], B['peak']), 1), '뒤반년': round(f(B['h2'], B['peak']), 1),
                '1년': round(B['profit']), '묶인돈': round(B['peak']), '같은돈': round(B['profit']), '손익비': round(B['ratio'], 3), '큰손실100': round(B['bigs'] * 100, 2), '묶음': B['n'], '더산번': 0, '이긴몫': round(B['win'] * 100, 1),
                '들고있는날': round(B['days'], 2), '이긴번': None, '가운데': round(B['q50'], 1), '나쁜해': round(B['q05'], 1), '좋은해': round(B['q95'], 1), '수수료뺀만원당': round(f(B['cost'], B['peak']), 1), '몰림': round(B['conc'] * 100, 1), '멈춘곳': None}
    return {'key': key, '순위': rank, '설정': desc(r), '더사기': r['a'], '내려오는폭': r['x'], '만원당': round(r['eff'], 1), '앞반년': round(f(r['h1'], r['peak']), 1), '뒤반년': round(f(r['h2'], r['peak']), 1),
            '1년': round(r['profit']), '묶인돈': round(r['peak']), '같은돈': round(r['eff'] * B['peak'] / 1e4), '손익비': round(r['ratio'], 3), '큰손실100': round(r['bigs'] * 100, 2), '묶음': r['n'], '더산번': r['nadd'], '이긴몫': round(r['win'] * 100, 1),
            '들고있는날': round(r['days'], 2), '이긴번': r['mcwin'], '가운데': round(r['q50'], 1), '나쁜해': round(r['q05'], 1), '좋은해': round(r['q95'], 1), '수수료뺀만원당': round(f(r['cost'], r['peak']), 1), '몰림': round(r['conc'] * 100, 1), '멈춘곳': stopname(r['stop'])}
top = EV['top']
sets = [row(None, '지금', 0), row(rows[OWN], '말씀', -1)] + [row(rows[k], f'r{i + 1}', i + 1) for i, k in enumerate(top)]
save('sets', sets, meta(P + '/py_engine.py', P + '/py_eval.py'))
# 관문 경주 — 더 사기 없음 · 5주씩 · 10주씩
FAM = [(0, '더 사지 않음'), (5, '5주씩 더'), (10, '10주씩 더')]
fun = []
for a, nm in FAM:
    rs = [r for r in rows if r['a'] == a]
    fun.append({'key': f'{a}-0', '묶음': nm, '더사기': a, '단계': 0, '거름': '처음', '남은설정': len(rs)})
    for g in range(len(G)): fun.append({'key': f'{a}-{g + 1}', '묶음': nm, '더사기': a, '단계': g + 1, '거름': G[g], '남은설정': sum(1 for r in rs if r['stop'] > g)})
save('funnel', fun, meta(P + '/py_eval.py'))
# 100만 번 나눔 — 묶인 돈 만 원당 남은 돈(지금 · 말씀 그대로 · 열한 가지)
ids = [OWN] + top; lo, hi, step = -8000, 12000, 250
ed = np.arange(lo, hi + step, step); cols = {'지금': EF[:, -1]}
cols['말씀'] = EF[:, OWN]
for i, k in enumerate(top): cols[f'r{i + 1}'] = EF[:, k]
Hs = {k: np.histogram(np.clip(v, lo, hi - 1), ed)[0] for k, v in cols.items()}
save('dist', [{'구간': int(ed[j]), '구간끝': int(ed[j + 1]), **{k: int(h[j]) for k, h in Hs.items()}} for j in range(len(ed) - 1)], meta(P + '/py_eval.py'))
# 사장님 말씀 그대로 — 묶음이 몇 주까지 컸나
o = MO['own']; sz = {int(k): v for k, v in o['sizes'].items()}
R = E.run(E.settings(), keep_pos=True); PS = [q for q in R['pos'] if q[0] == OWN]
grow = []
for lab, test in (('10주에서 그침', lambda m: m == 10), ('15주', lambda m: m == 15), ('20주', lambda m: m == 20), ('25주', lambda m: m == 25), ('30주 넘게', lambda m: m >= 30)):
    g = [q for q in PS if test(q[8])]; pl = [q[6] - q[5] for q in g]
    grow.append({'key': lab, '크기': lab, '묶음': len(g), '남은돈': round(sum(pl)), '이긴몫': round(100 * sum(1 for v in pl if v > 0) / max(1, len(g)), 1)})
assert sum(x['묶음'] for x in grow) == o['n']
save('grow', grow, meta(P + '/py_more.py', P + '/py_engine.py'))
# 실제 보기 두 묶음 — 가장 많이 남긴 묶음(두 번 넘게 더 산 것) · 두 번 넘게 더 사고도 잃은 묶음 가운데 가장 많이 잃은 것
PX, PICK, W, CODES = E.PX, E.PICK, E.W, E.META['codes']
CO = {c['code']: c['name'] for c in json.load(open('/home/claude/atlas-11/public/data/atlas11/view/board.json'))['companies']}
HM = ['9시', '10시', '11시', '12시', '1시', '2시', '2시 59분', '종가']
def story(c, e, t1):
    q, last, peak, out = 0, 0.0, 0.0, []
    for t in range(e, t1 + 1):
        for p in range(8):
            v = PX[c, t, p]
            if not (np.isfinite(v) and v > 0): continue
            if q and v * 100 <= peak * 95: out.append((W[t], HM[p], '모두 팖', float(v), q, float(peak))); return out
            if q and v > peak: peak = v
            if p == 6 and PICK[c, t]:
                if q == 0: q, last, peak = 10, v, v; out.append((W[t], HM[p], '처음 10주', float(v), q, None))
                elif t > e and v > last: q += 5; last = v; out.append((W[t], HM[p], '5주 더', float(v), q, None))
                elif t > e: out.append((W[t], HM[p], '안 삼(값이 바로 앞에 산 값보다 안 높음)', float(v), q, None))
    return out
done = [q for q in PS if q[4] == 't' and q[7] >= 2]
win = max((q for q in done if q[6] > q[5]), key=lambda q: q[6] - q[5]); lose = max((q for q in done if q[6] < q[5]), key=lambda q: q[5] - q[6])
ex = []
for kind, q in (('남긴 묶음', win), ('잃은 묶음', lose)):
    st = story(q[1], q[2], q[3]); assert st[-1][2] == '모두 팖' and abs(st[-1][3] * st[-1][4] - q[6]) < 1e-6 and st[0][2] == '처음 10주'
    for n, (d, hm, do, v, qq, pk) in enumerate(st):
        ex.append({'key': f'{kind}-{n}', '묶음': kind, '회사': CO.get(CODES[q[1]], CODES[q[1]]), '차례': n + 1, '날': d, '때': hm, '한일': do, '값': round(v), '주수': qq, '가장높았던값': (None if pk is None else round(pk)),
                   '산돈모두': round(q[5]), '판돈': round(q[6]), '남은돈': round(q[6] - q[5])})
save('ex', ex, meta(P + '/py_export.py'))
# 설정 모두
save('allsets', [{'key': f"k{r['k']}", '설정': desc(r), '더사기': r['a'], '산값': ('—' if r['a'] == 0 else CN[r['cond']]), '모두몇주': (r['cap'] or None), '내려오는폭': r['x'], '만원당': round(r['eff'], 1),
                  '앞반년': round(f(r['h1'], r['peak']), 1), '뒤반년': round(f(r['h2'], r['peak']), 1), '1년': round(r['profit']), '묶인돈': round(r['peak']), '큰손실100': round(r['bigs'] * 100, 2), '이긴번': r['mcwin'],
                  '가운데': round(r['q50'], 1), '몰림': round(r['conc'] * 100, 1), '멈춘곳': stopname(r['stop'])} for r in rows], meta(P + '/py_eval.py'))
fw = MO['fwd']
facts = [('설정수', len(rows), '가지'), ('흉내', NB, '번'), ('묶음', EV['mc']['block'], '장날'), ('장날', len(W), '날'), ('넘은설정', EV['funnel'][-1], '가지'),
         ('1년넘은', EV['funnel'][1], '가지'), ('평균비넘은', EV['funnel'][2], '가지'), ('큰손실넘은', EV['funnel'][3], '가지'), ('반년넘은', EV['funnel'][4], '가지'),
         ('앞반년이긴설정', MO['halfwins']['h1'], '가지'), ('뒤반년이긴설정', MO['halfwins']['h2'], '가지'),
         ('다른씨앗이긴몫말씀', round(next(x['win'] for x in MO['seed2']['rows'] if x['k'] == OWN) * 100, 1), '%'), ('다른씨앗흉내', MO['seed2']['n'], '번'),
         ('앞에서고름뒤반년', round(fw['pick1']['h2'], 1), '원'), ('뒤에서고름앞반년', round(fw['pick2']['h1'], 1), '원'), ('뒤에서고름뒤반년', round(fw['pick2']['h2'], 1), '원'),
         ('지금앞반년', round(fw['base'][0], 1), '원'), ('지금뒤반년', round(fw['base'][1], 1), '원'), ('맞댄설정', 20, '가지')]
save('facts', [{'key': a, 'value': b, 'unit': c} for a, b, c in facts], meta(P + '/py_eval.py', P + '/py_more.py', P + '/py_walk.py'))
