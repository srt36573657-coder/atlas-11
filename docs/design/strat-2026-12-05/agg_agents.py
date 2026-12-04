# 일꾼 백 명이 따로 센 것(out/sNNN.json)을 분석가 셈(main/mNNN.json)과 맞대어 모음 — 주문 1205-0655
#   쓰는 법: python3 agg_agents.py <agents 폴더> <main 폴더> <out.json>
#   맞댐: n 같아야 · won_total first_total second_total mdd 0.5원 안 · won_avg 0.06원 안 · win_share 0.0006 안 · hold_avg 0.006 안
import json, sys, re, os, glob

AG, MAIN, OUT = sys.argv[1:4]
TOL = {'won_total': 0.5, 'first_total': 0.5, 'second_total': 0.5, 'mdd': 0.5, 'won_avg': 0.06, 'win_share': 0.0006, 'hold_avg': 0.006}
rows, miss, selfmiss, nofile = [], [], [], []
for i in range(1, 101):
    m = json.load(open(f'{MAIN}/m{i:03d}.json'))['metrics']
    p = f'{AG}/out/s{i:03d}.json'
    if not os.path.exists(p):
        nofile.append(i); continue
    try:
        s = json.load(open(p))
    except Exception as e:
        nofile.append(i); continue
    d = []
    if int(s.get('n', -1)) != int(m['n']): d.append(f"n {s.get('n')} vs {m['n']}")
    for k, t in TOL.items():
        a, b = s.get(k), m.get(k)
        if a is None or b is None:
            if m.get('special') or i == 2: continue          # 2번(시장 그대로)은 한 번 사서 끝까지 — 날마다 흐름 셈이 없음
            d.append(f'{k} 없음'); continue
        dec = len(repr(float(a)).split('.')[1]) if '.' in repr(float(a)) else 0
        t = max(t, 0.5 * 10 ** -dec + 1e-9)                 # 일꾼이 덜 자른 자리(4.9 처럼)는 그 자리까지만 맞댐
        if abs(float(a) - float(b)) > t: d.append(f'{k} {a} vs {b}')
    if d: miss.append({'id': i, 'diff': d, 'first_diff': s.get('first_diff')})
    if s.get('mismatch'): selfmiss.append({'id': i, 'mismatch': s.get('mismatch'), 'first_diff': s.get('first_diff')})
    luck = (s.get('luck') or '').lower()
    verdict = 'luck' if re.search(r'luck|noise|not (a )?real|no (real )?edge|not convincing|faded|not robust|not durable|unstable|not worth', luck) else 'real?'
    rows.append({'id': i, 'ko': m['ko'], 'group': m.get('group'),
                 'n': m['n'], 'won_total': m['won_total'], 'won_avg': m['won_avg'], 'first_total': m['first_total'], 'second_total': m['second_total'],
                 'mdd': m['mdd'], 'boot_pos_main': m.get('boot_pos'), 'boot_lo_main': m.get('boot_lo'), 'boot_hi_main': m.get('boot_hi'),
                 'boot_pos_agent': s.get('boot_pos'), 'boot_lo_agent': s.get('boot_lo'), 'boot_hi_agent': s.get('boot_hi'),
                 'no_cost_total': s.get('no_cost_total'), 'double_cost_total': s.get('double_cost_total'),
                 'months_pos': s.get('months_pos'), 'worst_month': s.get('worst_month'),
                 'luck': s.get('luck'), 'verdict': verdict, 'note_ko': s.get('note_ko')})
res = {'checked': len(rows), 'nofile': nofile, 'mismatch_n': len(miss), 'mismatch': miss, 'self_mismatch': selfmiss, 'rows': rows}
json.dump(res, open(OUT, 'w'), ensure_ascii=False, indent=1)
print(json.dumps({'checked': len(rows), 'nofile': nofile, 'mismatch_n': len(miss), 'self_mismatch_n': len(selfmiss),
                  'verdict_luck': sum(r['verdict'] == 'luck' for r in rows)}, ensure_ascii=False))
for x in miss: print('MISS', x)
for x in selfmiss: print('SELF', x)
