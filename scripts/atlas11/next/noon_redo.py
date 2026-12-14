#!/usr/bin/env python3
"""낮 꾀(오후 2시) 다시 세기 — su21.py 낮 꾀 칸(NOON · 새 방식 s36-v4 + 지금 방식 s36-v3 · 거래량 꾀 다섯 뺌)을 그날 그때 자료로 그대로 다시 셈
   주문 1214-2209(사장님 2026-12-14(서울) 22:09 「더 정확허게 해」 · 12-15 00:52 「더 현명하게 해 야 너네 좆나게 해」
   — 물음 「오늘 빠진 오후 2시 꾀를 2시 바로 전 값으로 채울까요?」 · 「… 다른 날과 똑같이 채워요 …」의 답 · docs/design/fill-2026-12-15/order-2209.txt)

   그날 그때 자료(앞날 값이 섞이지 않게)
   · 판(--board) = 그 시각 손자병법 판(꾀 일곱 그날 365곳 · 판 날 = 그날 앞 장날 · lib/atlas11/su-universe.mjs buildSuView 를 그 시각으로 다시 만든 것)
   · 종가 = 사이트 자료(--live 의 atlas/data · co · days) 가운데 판 날까지만(그날 종가는 쓰지 않음)
   · 오후 2시 값 열(--col) — now:<지금 시장 받기 파일>(그 회차 값 · su21.py 와 같음) | bars:<분봉 파일>(오후 2시 정각까지 마지막 1분 봉 끝 값 · w)
     값이 없는 회사는 판 날 종가(su21.py 와 같음) · 값이 판의 80% 아래면 못 셈
   · 몸집(cond.json 억 원) = 판 날 종가로 되돌림(그 시각 사이트 몸집은 판 날 값 · 주식 수 그대로 · --caps raw 는 지금 자료 그대로 — 맞대 보기만)
   맞대 보기(2026-12-15 01:30) — 같은 셈으로 12월 10일 · 11일 낮 꾀를 다시 세니 장부와 꾀 30 · 31가지가 두 방식 모두 차례까지 같음
     (12월 8일 · 9일은 꾀 1 ~ 4가지가 다름 — 그 뒤 고쳐진 옛 값 · 판 탓으로 봄 · 몸집을 되돌리지 않으면 11일도 꾀 하나가 다름)

   쓰는 법
     python3 scripts/atlas11/next/noon_redo.py --live <사이트 자료> --board <판 json> --day 2026-12-14 --col bars:reports/atlas11/su-now/bars/2026-12-14.json
        [--at <받은 때 ISO>] [--caps back|raw] [--out <json>] [--ledger reports/atlas11/su21/settle.json(그날 장부와 맞댐)]
        [--fill reports/atlas11/su21/noon-fill.json --order 1214-2209 --why <까닭> --board-say <판 말> --made <ISO>](그 날 칸이 없을 때만 덧붙임)
     python3 scripts/atlas11/next/noon_redo.py --selftest
"""
import argparse, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import su21_s36 as S36
import su21_s36_now as S36N

FILL_SCHEMA = 'su21-noon-fill-1'
J = lambda p: json.load(open(p, encoding='utf-8'))
ok = lambda v: isinstance(v, (int, float)) and not isinstance(v, bool) and v > 0


def closes_of(live, codes, dates):
    """회사마다 종가(atlas/data/co/<번호>.json close · k0 = days.json 차례) → 회사 × 날 행렬(없는 날 nan) — su21.py co_close 그대로"""
    P = np.full((len(codes), len(dates)), np.nan)
    for j, c in enumerate(codes):
        try: co = J(os.path.join(live, 'atlas/data/co', c + '.json'))
        except Exception: continue
        cl, k0 = co.get('close'), co.get('k0')
        if not isinstance(cl, list) or not isinstance(k0, int): continue
        for i, x in enumerate(cl):
            t = i + k0
            if 0 <= t < len(dates) and ok(x): P[j, t] = x
    return P


def redo(live, board, day, col, caps='back'):
    """그날 낮 꾀 두 방식 → {day, hm, at, cov, board, caps, noon: {rule, g}, way: {rule, g}} — col = ('now', 파일 json) | ('bars', 파일 json)"""
    B = {c['code']: c for c in board['companies']}
    late = {x['code'] for x in board.get('late') or []}
    cond = J(os.path.join(live, 'atlas/data/cond.json'))
    cap = {c: cond['co']['cap'][k] for k, c in enumerate(cond['co']['c'])}
    dates = J(os.path.join(live, 'atlas/data/days.json'))['dates']
    T = max((i for i, d in enumerate(dates) if d <= board['asOf']), default=-1)
    if T < 0 or dates[T] != board['asOf'] or not day > dates[T]: raise ValueError('판 날 %s · 그날 %s' % (board.get('asOf'), day))
    codes = sorted(B)
    lab = lambda c: B[c]['group']['label']
    names = sorted(set(lab(c) for c in codes)); ix = {n: i for i, n in enumerate(names)}
    IXc = np.array([ix[lab(c)] for c in codes])
    P = closes_of(live, codes, dates)
    last = len(dates) - 1
    def cap_at(j, c):
        v = cap.get(c)
        if not v: return np.nan
        if caps == 'raw': return float(v)
        p0, p1 = P[j, T], P[j, last]
        return float(v) * p0 / p1 if np.isfinite(p0) and np.isfinite(p1) and p1 > 0 else float(v)
    capv = np.array([cap_at(j, c) for j, c in enumerate(codes)], float)
    kind, src = col
    if kind == 'now':
        pr = src.get('prices') or {}
        if pr.get('day') != day: raise ValueError('지금 시장 값 날 %s' % pr.get('day'))
        pp = pr.get('p') or {}
        v = np.array([float(pp[c]) if ok(pp.get(c)) else np.nan for c in codes]); hm, at = src.get('hm'), src.get('at')
    elif kind == 'bars':
        if src.get('day') != day: raise ValueError('분봉 날 %s' % src.get('day'))
        w = src.get('w') or {}
        v = np.array([float(w[c][0]) if isinstance(w.get(c), list) and w[c] and ok(w[c][0]) else np.nan for c in codes]); hm, at = '14:00', None
    else: raise ValueError(kind)
    cov = int(np.isfinite(v).sum())
    if cov < 0.8 * len(codes): raise ValueError('오후 2시 값 모자람 %d / %d' % (cov, len(codes)))
    v = np.where(np.isfinite(v), v, P[:, T])
    M, dd = np.hstack([P[:, :T + 1], v[:, None]]), dates[:T + 1] + [day]
    nr = S36.lists36(codes, IXc, M, T + 1, capv, vol=None, dates=dd, late=late)
    nw = S36N.lists36(codes, IXc, M, T + 1, capv, vol=None, dates=dd, late=late)
    g = lambda L: {k: [str(c) for c in v] for k, v in L.items() if v}
    return {'day': day, 'hm': hm, 'at': at, 'cov': cov, 'board': {'asOf': board['asOf'], 'n': len(codes), 'id': board.get('boardId')}, 'caps': caps,
            'noon': {'rule': S36.RULE_ID, 'g': g(nr['lists'])}, 'way': {'rule': S36N.RULE_ID, 'g': g(nw['lists'])}}


def match(r, ledger):
    """그날 장부(noon · noonW)와 맞댐 → {side: {kinds, same, order, setDiff}}"""
    out = {}
    for side, key in (('noon', 'noon'), ('way', 'noonW')):
        L = ((ledger.get(key) or {}).get(r['day']) or {}).get('g') or {}
        A = r[side]['g']; ks = sorted(set(A) | set(L))
        out[side] = {'kinds': len(ks), 'order': [k for k in ks if A.get(k) != L.get(k)], 'set': [k for k in ks if set(A.get(k) or []) != set(L.get(k) or [])]}
    return out


def put_fill(path, r, meta):
    """빠진 날 칸(noon-fill.json)에 그 날을 덧붙임 — 이미 있으면 그대로(고치지 않음) → 덧붙였나"""
    F = J(path) if os.path.exists(path) else {'schema': FILL_SCHEMA, 'note': '빠진 날 낮 꾀(주문 1214-2209) — scripts/atlas11/next/noon_redo.py 가 그날 그때 자료로 다시 센 것 · 정산 장부(su21_settle.mjs fillNoon)가 그 날 칸이 없을 때만 한 번 적음', 'days': {}}
    if F.get('schema') != FILL_SCHEMA: raise ValueError('꼴 %s' % F.get('schema'))
    if r['day'] in F['days']: return False
    F['days'][r['day']] = {'hm': r['hm'], 'at': r['at'], 'noon': r['noon'], 'way': r['way'], 'fill': meta}
    F['days'] = dict(sorted(F['days'].items()))
    with open(path, 'w', encoding='utf-8') as f: json.dump(F, f, ensure_ascii=False, indent=1); f.write('\n')
    return True


def selftest():
    """가짜 자료 — 다시 센 값 = su21_s36 · su21_s36_now 를 바로 부른 값 · 그날 종가가 바뀌어도 같음(앞날 값 안 씀) · 몸집 되돌림 · 값 모자람 · 장부 맞댐 · 덧붙임 한 번"""
    import tempfile, shutil
    rng = np.random.default_rng(7)
    N, D = 60, 300
    tmp = tempfile.mkdtemp(prefix='noon-redo-')
    try:
        dates = []
        t0 = np.datetime64('2025-09-01')
        while len(dates) < D:
            if np.is_busday(t0): dates.append(str(t0))
            t0 += np.timedelta64(1, 'D')
        codes = ['%06d' % (100 + j) for j in range(N)]
        LR = rng.normal(0.0004, 0.02, (N, D)); P = np.exp(np.cumsum(LR, axis=1)) * 20000
        os.makedirs(os.path.join(tmp, 'atlas/data/co'))
        for j, c in enumerate(codes):
            json.dump({'code': c, 'k0': 0, 'close': [int(x) for x in P[j]]}, open(os.path.join(tmp, 'atlas/data/co', c + '.json'), 'w'))
        caps = [int(3000 + 50 * j) for j in range(N)]
        json.dump({'co': {'c': codes, 'cap': caps}}, open(os.path.join(tmp, 'atlas/data/cond.json'), 'w'))
        json.dump({'dates': dates}, open(os.path.join(tmp, 'atlas/data/days.json'), 'w'))
        asOf, day = dates[-2], dates[-1]
        board = {'asOf': asOf, 'boardId': 'b', 'companies': [{'code': c, 'group': {'label': '업종%d' % (j % 6)}} for j, c in enumerate(codes)], 'late': [{'code': codes[3]}]}
        w = {c: [int(P[j, -2] * 1.01), '13:59'] for j, c in enumerate(codes) if j % 10}
        r = redo(tmp, board, day, ('bars', {'day': day, 'w': w}))
        # 바로 부른 값(같은 몸집 되돌림 · 같은 행렬)
        Pi = np.array([[int(x) for x in P[j]] for j in range(N)], float)
        capv = np.array([caps[j] * Pi[j, -2] / Pi[j, -1] for j in range(N)])
        col = np.array([w[c][0] if c in w else Pi[j, -2] for j, c in enumerate(codes)], float)
        M = np.hstack([Pi[:, :-1], col[:, None]]); IXc = np.array([j % 6 for j in range(N)])
        want = S36.lists36(codes, IXc, M, D - 1, capv, vol=None, dates=dates[:-1] + [day], late={codes[3]})
        assert r['noon']['g'] == {k: v for k, v in want['lists'].items() if v}, '새 방식 = 바로 부른 값'
        assert r['hm'] == '14:00' and r['cov'] == len(w) and r['caps'] == 'back'
        # 그날 종가가 바뀌어도 같음(몸집은 그날 종가로 되돌리므로 그날 종가 비율만 바뀌면 같음 — 종가 열을 두 배로 하고 몸집도 두 배면 같은 값)
        for j, c in enumerate(codes):
            f = os.path.join(tmp, 'atlas/data/co', c + '.json'); x = J(f); x['close'][-1] = x['close'][-1] * 2; json.dump(x, open(f, 'w'))
        json.dump({'co': {'c': codes, 'cap': [v * 2 for v in caps]}}, open(os.path.join(tmp, 'atlas/data/cond.json'), 'w'))
        r2 = redo(tmp, board, day, ('bars', {'day': day, 'w': w}))
        assert r2['noon']['g'] == r['noon']['g'] and r2['way']['g'] == r['way']['g'], '그날 종가 · 그날 몸집은 안 씀'
        try: redo(tmp, board, day, ('bars', {'day': day, 'w': dict(list(w.items())[:10])})); raise AssertionError('모자람')
        except ValueError: pass
        L = {'noon': {day: {'g': r['noon']['g']}}, 'noonW': {day: {'g': r['way']['g']}}}
        m = match(r, L); assert not m['noon']['order'] and not m['way']['order']
        fp = os.path.join(tmp, 'fill.json')
        assert put_fill(fp, r, {'made': 'x'}) and not put_fill(fp, r, {'made': 'y'}) and J(fp)['days'][day]['fill'] == {'made': 'x'}, '한 번만'
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    print('낮 꾀 다시 세기 셀프 시험 — 통과')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--selftest', action='store_true'); ap.add_argument('--live'); ap.add_argument('--board'); ap.add_argument('--day'); ap.add_argument('--col')
    ap.add_argument('--at', default=None); ap.add_argument('--caps', default='back', choices=['back', 'raw']); ap.add_argument('--out', default=None); ap.add_argument('--ledger', default=None)
    ap.add_argument('--fill', default=None); ap.add_argument('--order', default=None); ap.add_argument('--why', default=None); ap.add_argument('--board-say', default=None); ap.add_argument('--made', default=None)
    ap.add_argument('--check', default=None)
    A = ap.parse_args()
    if A.selftest: return selftest()
    kind, f = A.col.split(':', 1)
    r = redo(A.live, J(A.board), A.day, (kind, J(f)), A.caps)
    if A.at: r['at'] = A.at
    if A.out:
        with open(A.out, 'w', encoding='utf-8') as fo: json.dump(r, fo, ensure_ascii=False, indent=1)
    m = match(r, J(A.ledger)) if A.ledger else None
    say = {'day': r['day'], 'hm': r['hm'], 'at': r['at'], 'cov': r['cov'], 'board': r['board'], 'caps': r['caps'], 'kinds': len(r['noon']['g']), 'wayKinds': len(r['way']['g'])}
    if m: say['ledger'] = {s: {'kinds': v['kinds'], 'order': v['order'], 'set': v['set']} for s, v in m.items()}
    if A.fill:
        meta = {'made': A.made, 'order': A.order, 'why': A.why, 'board': A.board_say, 'price': ('오후 2시 정각 값 — 분봉 13:59 봉 끝 값(' + f + ' w · ' + str(r['cov']) + '곳)') if kind == 'bars' else ('지금 시장 받기 ' + f),
                'closes': '판 날 ' + r['board']['asOf'] + ' 까지 종가', 'caps': '몸집을 판 날 종가로 되돌림' if A.caps == 'back' else '몸집 그대로', 'check': A.check, 'tool': 'scripts/atlas11/next/noon_redo.py'}
        meta = {k: v for k, v in meta.items() if isinstance(v, str) and v}
        if not meta.get('made'): raise SystemExit('--made 가 필요함')
        say['fill'] = put_fill(A.fill, r, meta)
    print(json.dumps(say, ensure_ascii=False))


if __name__ == '__main__':
    main()
