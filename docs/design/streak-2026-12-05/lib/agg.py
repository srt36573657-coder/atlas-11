# 일꾼 스무 명 셈을 분석가 셈과 맞대기(주문 1205-1249)
#   쓰는 법: python3 agg.py <analyst.json> <agents/out 폴더> <out.json>
import json, os, sys, glob

A = json.load(open(sys.argv[1])); OUTDIR = sys.argv[2]; OUT = sys.argv[3]
CELLS = ('전체', '상승장', '횡보장', '하락장')
INTK = ('days', 'up_days', 'down_days', 'flat_days', 'up_runs', 'up_max', 'down_runs', 'down_max')
FLK = ('up_mean', 'down_mean')

def same_cell(x, y):
    bad = []
    for k in INTK:
        if x.get(k) != y.get(k): bad.append(f'{k} {x.get(k)}≠{y.get(k)}')
    for k in FLK:
        a, b = x.get(k), y.get(k)
        if (a is None) != (b is None) or (a is not None and abs(a - b) > 0.00015): bad.append(f'{k} {a}≠{b}')
    return bad

def same_set(mine, theirs, label):
    bad = []
    for idx, cs in mine.items():
        if idx not in theirs: bad.append(f'{label} {idx} 없음'); continue
        for c in CELLS:
            for b in same_cell(cs[c], theirs[idx].get(c, {})): bad.append(f'{label} {idx} {c} {b}')
    return bad

rows, boots, shuf = [], {}, {'KOSPI': [], 'KOSDAQ': []}
for f in sorted(glob.glob(os.path.join(OUTDIR, 'a*.json'))):
    J = json.load(open(f)); n = int(J['agent']); v = J['variant']
    exp_v = 'V%02d' % (((n - 1) % 10) + 1)
    bad = [] if v == exp_v else [f'바꿔보기 이름 {v}≠{exp_v}']
    bad += same_set(A['main'], J['main'], '본셈')
    bad += same_set(A['variants'][exp_v], J['variant_result'], exp_v)
    for k, b in J['boot'].items():
        boots.setdefault(k, []).append(b)
    for idx in ('KOSPI', 'KOSDAQ'):
        shuf[idx].append(J['shuffle'][idx])
    rows.append({'일꾼': n, '바꿔보기': exp_v, '씨앗': J.get('seed'), '같음': '같음' if not bad else '다름', '다른곳': bad[:8], '한줄': J.get('note_ko')})

def spread(vals):
    vals = [x for x in vals if x is not None]
    return [round(min(vals), 4), round(max(vals), 4)] if vals else None
bsum = {}
for k, L in boots.items():
    bsum[k] = {f: spread([b.get(f) for b in L]) for f in ('up_lo', 'up_hi', 'down_lo', 'down_hi', 'up_gt_down')}
ssum = {idx: {f: spread([s.get(f) for s in L]) for f in ('up_mean', 'down_mean', 'p_up_ge', 'p_down_ge')} for idx, L in shuf.items()}
res = {'n': len(rows), 'same': sum(r['같음'] == '같음' for r in rows), 'rows': rows, 'boot_spread': bsum, 'shuffle_spread': ssum}
json.dump(res, open(OUT, 'w'), ensure_ascii=False, indent=1)
print('일꾼', res['n'], '같음', res['same'])
for r in rows:
    if r['같음'] != '같음': print(' 다름', r['일꾼'], r['바꿔보기'], r['다른곳'])
print('천번 폭(일꾼들) 합침|전체', bsum.get('합침|전체')); print('섞기(일꾼들)', ssum)
