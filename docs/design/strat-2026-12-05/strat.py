# 사고팔기 방법 100가지 셈(주문 1205-0655) — 셈한 이의 셈틀 · 일꾼 백 명이 따로 다시 셈
#   쓰는 법: python3 strat.py <table.csv.gz> <strategies.json> <out 폴더> [--only 1,2,3] [--boot 1000]
#   한 날의 차례(장날마다):
#     ① 9시: 어제 종가로 정한 팔 차례(88원 줄 · 꼭대기에서 내림) → 9시 시초가 · 정한 날이 된 「9시」 팔기 → 9시 시초가 · 손절 · 익절은 9시 시초가가 이미 넘었으면 9시 시초가
#     ② 낮: 손절 · 익절 — 그날 낮은 값이 손절 값 이하면 손절 값(먼저) · 아니고 높은 값이 익절 값 이상이면 익절 값(산 다음 장날부터)
#     ③ 3시 바로 전: 두 걸음 힘이 정한 값을 넘으면 팖 · 정한 날이 된 「3시 바로 전」 팔기
#     ④ 사기: 사는 때(9시 · 10시 · 12시 · 3시 바로 전 · 종가)에 빈 칸만큼 고른 차례대로(가진 회사 빼고) — 9시에 사면 ①이 끝난 뒤 · 3시 바로 전에 사면 ③이 끝난 뒤
#     ⑤ 종가: 정한 날이 된 「종가」 팔기(그날 산 것의 그날 팔기 포함) · 88원 줄 · 꼭대기 셈 → 다음 장날 9시
#   그 회사 값이 없는 날: 사지 않음 · 팔 것은 값이 있는 다음 장날 같은 때로 미룸 · 손절 · 익절은 보지 않음
#   마지막 날까지 들고 있는 것은 마지막 날 종가로 셈(끝 셈)
#   한 번 사고팔 때 남은 몫 = 판 값 × (1 − 증권사 몫 − 거래세) ÷ (산 값 × (1 + 증권사 몫)) − 1 · 만 원짜리 한 칸이라 × 10,000원
import gzip, hashlib, json, math, os, sys
from collections import defaultdict
import numpy as np
import pandas as pd

TIMES = {'t0900': 0, 't1000': 1, 't1200': 2, 't1500': 3, 't1530': 4}   # 사는 때 차례


def load(path):
    df = pd.read_csv(path, dtype={'code': str})
    return df


def rand_score(code, date):
    return int(hashlib.md5(f'{code}{date}'.encode()).hexdigest()[:8], 16)


def ok(v, op, x):
    if v is None or (isinstance(v, float) and math.isnan(v)): return False
    return {'<': v < x, '<=': v <= x, '>': v > x, '>=': v >= x}[op]


def net_of(buy, sell, sell_date, cost):
    tax = cost['tax_before_2026'] if sell_date < '2026-01-01' else cost['tax_from_2026']
    return sell * (1 - cost['fee'] - tax) / (buy * (1 + cost['fee'])) - 1


def simulate(df, by_day, days, spec, cost, slots=10):
    """→ trades: [code, entry_date, entry_px, exit_date, exit_px, why, net, hold]"""
    di = {d: i for i, d in enumerate(days)}
    ent = spec['entry']; ex = spec['exit']; pk = spec['pick']
    trades, held = [], {}   # code → pos dict
    if spec.get('special') == 'hold_all':
        d0, dl = days[0], days[-1]
        first = by_day[d0].set_index('code'); last = df[df.date <= dl].sort_values('date').groupby('code').tail(1).set_index('code')
        for code in sorted(first.index):
            if code not in last.index: continue
            b = first.at[code, 't1500']; s = last.at[code, 't1530']; ld = last.at[code, 'date']
            trades.append([code, d0, b, ld, s, 'end', net_of(b, s, ld, cost), di[ld] - di[d0]])
        return trades

    def sell(code, d, px, why):
        p = held.pop(code)
        trades.append([code, p['d'], p['px'], d, px, why, net_of(p['px'], px, d, cost), di[d] - di[p['d']]])

    for d in days:
        rows = by_day[d]; R = rows.set_index('code', drop=False)
        have = set(R.index)
        i = di[d]
        # ① 9시
        for code in sorted(list(held)):
            p = held[code]
            if code not in have: continue
            o = R.at[code, 't0900']
            if p.get('flag'): sell(code, d, o, p['flag']); continue
            if ex['at'] == 'open' and i - di[p['d']] >= ex['after']: sell(code, d, o, 'time'); continue
            if i > di[p['d']]:
                if ex['stop'] is not None and o <= p['px'] * (1 - ex['stop']): sell(code, d, o, 'stop_gap'); continue
                if ex['target'] is not None and o >= p['px'] * (1 + ex['target']): sell(code, d, o, 'target_gap'); continue
        # 9시에 사기
        def buy_now(tkey):
            if ent != tkey: return
            free = slots - len(held)
            if free <= 0: return
            if spec['dow'] is not None and pd.Timestamp(d).dayofweek not in spec['dow']: return
            c = rows
            for col, op, x in spec['market']:
                v = c[col].iloc[0] if len(c) else None
                if not ok(v, op, x): return
            c = c[~c.code.isin(held)]
            c = c[c[tkey].notna() & (c[tkey] > 0)]
            if pk['mkt']: c = c[c.market == pk['mkt']]
            for col, op, x in pk['where']:
                c = c.loc[np.array([ok(v, op, x) for v in c[col]], dtype=bool)]
            if pk['by'] == 'rand':
                c = c.assign(_s=[rand_score(code, d) for code in c.code])
            elif pk['by'] == 'cap':
                c = c.assign(_s=c.capRank.astype(float))
            else:
                c = c.assign(_s=c[pk['by']].astype(float))
            c = c[c._s.notna()]
            c = c.sort_values(['_s', 'code'], ascending=[pk['order'] == 'asc', True]).head(min(free, pk['k']))
            for code, px in zip(c.code, c[tkey]):
                held[code] = {'d': d, 'px': float(px), 'peak': float(px)}
        buy_now('t0900')
        # ② 낮 — 손절 · 익절(산 다음 장날부터)
        if ex['stop'] is not None or ex['target'] is not None:
            for code in sorted(list(held)):
                p = held[code]
                if code not in have or i <= di[p['d']]: continue
                lo, hi = R.at[code, 'dlo'], R.at[code, 'dhi']
                if ex['stop'] is not None and lo <= p['px'] * (1 - ex['stop']): sell(code, d, p['px'] * (1 - ex['stop']), 'stop'); continue
                if ex['target'] is not None and hi >= p['px'] * (1 + ex['target']): sell(code, d, p['px'] * (1 + ex['target']), 'target'); continue
        buy_now('t1000'); buy_now('t1200')
        # ③ 3시 바로 전
        for code in sorted(list(held)):
            p = held[code]
            if code not in have: continue
            if p['d'] == d and ent == 't1500': continue
            if ex['rsi'] is not None and i > di[p['d']] and ok(R.at[code, 's_rsi2'], '>', ex['rsi']): sell(code, d, R.at[code, 't1500'], 'rsi'); continue
            if ex['at'] == 't1500' and i - di[p['d']] >= ex['after'] and not (p['d'] == d and TIMES[ent] >= TIMES['t1500']):
                sell(code, d, R.at[code, 't1500'], 'time'); continue
        buy_now('t1500')
        # ⑤ 종가
        for code in sorted(list(held)):
            p = held[code]
            if code not in have: continue
            if ex['at'] == 'close' and i - di[p['d']] >= ex['after'] and not (p['d'] == d and ent == 't1530'):
                sell(code, d, R.at[code, 't1530'], 'time'); continue
        buy_now('t1530')
        for code in sorted(list(held)):
            p = held[code]
            if code not in have: continue
            c = R.at[code, 't1530']
            if p['d'] == d and ent == 't1530': continue
            if ex['cut88'] and c <= p['px'] * 0.88: p['flag'] = 'cut88'; continue
            if ex['trail'] is not None:
                p['peak'] = max(p['peak'], c)
                if c <= p['peak'] * (1 - ex['trail']): p['flag'] = 'trail'
    # 끝 셈 — 마지막 날 종가(그날 값이 없으면 그 회사의 마지막 값 있는 날 종가)
    last = df.sort_values('date').groupby('code').tail(1).set_index('code')
    for code in sorted(list(held)):
        dl, s = last.at[code, 'date'], last.at[code, 't1530']
        if dl < held[code]['d']: dl, s = held[code]['d'], held[code]['px']
        sell(code, dl, s, 'end')
    return trades


def metrics(trades, days, unit=10000, boot=1000, seed=20261205):
    if not trades:
        return {'n': 0}
    T = pd.DataFrame(trades, columns=['code', 'd', 'px', 'xd', 'xpx', 'why', 'net', 'hold'])
    half = days[(len(days) + 1) // 2]   # 뒤 반년 첫날
    won = T.net * unit
    by_entry = won.groupby(T.d).sum()
    first, second = won[T.d < half], won[T.d >= half]
    cur = won.groupby(T.xd).sum().reindex(days, fill_value=0).cumsum()
    peak = cur.cummax(); mdd = float((cur - peak).min())
    rng = np.random.default_rng(seed)
    ed = np.array(sorted(by_entry.index)); ev = by_entry.reindex(ed).values
    allv = by_entry.reindex(days, fill_value=0).values     # 산 일이 없는 날도 0 으로 넣어 뽑음(날 수 그대로)
    bt = np.array([allv[rng.integers(0, len(allv), len(allv))].sum() for _ in range(boot)]) if boot else np.array([])
    return {'n': int(len(T)), 'won_total': round(float(won.sum()), 1), 'won_avg': round(float(won.mean()), 2), 'won_median': round(float(won.median()), 2),
            'win_share': round(float((T.net > 0).mean()), 4), 'hold_avg': round(float(T.hold.mean()), 2),
            'first_total': round(float(first.sum()), 1), 'second_total': round(float(second.sum()), 1), 'first_n': int(len(first)), 'second_n': int(len(second)),
            'first_avg': round(float(first.mean()), 2) if len(first) else None, 'second_avg': round(float(second.mean()), 2) if len(second) else None,
            'mdd': round(mdd, 1), 'end_n': int((T.why == 'end').sum()),
            'why': {k: int(v) for k, v in T.why.value_counts().items()},
            'boot_lo': round(float(np.percentile(bt, 2.5)), 1) if boot else None, 'boot_hi': round(float(np.percentile(bt, 97.5)), 1) if boot else None,
            'boot_pos': round(float((bt > 0).mean()), 3) if boot else None, 'half': half}


def main():
    a = sys.argv[1:]
    src, sj, out = a[0], a[1], a[2]
    only = [int(x) for x in a[a.index('--only') + 1].split(',')] if '--only' in a else None
    boot = int(a[a.index('--boot') + 1]) if '--boot' in a else 1000
    frm = a[a.index('--from') + 1] if '--from' in a else None
    to = a[a.index('--to') + 1] if '--to' in a else None
    J = json.load(open(sj)); cost = J['cost']
    df = load(src)
    alld = sorted(df.date.unique())
    start = frm or alld[21]                       # 앞 21 장날은 20 장날 거르개를 채우는 데만 씀
    days = [d for d in alld if d >= start and (to is None or d <= to)]
    df = df[(df.date >= days[0]) & (df.date <= days[-1])].copy()
    by_day = {d: g for d, g in df.groupby('date')}
    os.makedirs(out, exist_ok=True)
    res = []
    for sp in J['items']:
        if only and sp['id'] not in only: continue
        tr = simulate(df, by_day, days, sp, cost, J['slots'])
        if sp.get('special') == 'hold_all':   # 시장 그대로 — 모든 회사에 같은 돈 · 열 칸 돈(10만 원)으로 맞춤 · 앞 반년 = 첫날 → 뒤 반년 첫날 앞 장날 종가 · 뒤 반년 = 그 종가 → 끝
            half = days[(len(days) + 1) // 2]; hd = days[days.index(half) - 1]
            T = pd.DataFrame(tr, columns=['code', 'd', 'px', 'xd', 'xpx', 'why', 'net', 'hold'])
            mid = df[df.date == hd].set_index('code').t1530
            T['mid'] = [mid.get(c) for c in T.code]; T = T[T.mid.notna()]
            cap = J['unit'] * J['slots']
            r1 = float((T.mid / T.px - 1).mean()); r2 = float((T.xpx / T.mid - 1).mean())
            m = {'n': int(len(T)), 'won_total': round(float(T.net.mean()) * cap, 1), 'won_avg': None, 'won_median': None, 'win_share': round(float((T.net > 0).mean()), 4),
                 'hold_avg': round(float(T.hold.mean()), 2), 'first_total': round(r1 * cap, 1), 'second_total': round(r2 * cap, 1), 'first_n': int(len(T)), 'second_n': int(len(T)),
                 'first_avg': None, 'second_avg': None, 'mdd': None, 'end_n': int(len(T)), 'why': {'end': int(len(T))}, 'boot_lo': None, 'boot_hi': None, 'boot_pos': None, 'half': half,
                 'note': '모든 회사에 같은 돈 · 사고팔기 한 번 값만 뺌(앞 · 뒤 반년은 값 바뀜만)'}
        else:
            m = metrics(tr, days, J['unit'], boot)
        m.update({'id': sp['id'], 'ko': sp['ko'], 'group': sp['group'], 'from': days[0], 'to': days[-1], 'days': len(days)})
        res.append(m)
        json.dump({'metrics': m, 'trades': tr}, open(os.path.join(out, f"m{sp['id']:03d}.json"), 'w'), ensure_ascii=False, default=float)
        print(sp['id'], m.get('n'), m.get('won_total'), m.get('first_total'), m.get('second_total'), sp['ko'], flush=True)
    json.dump(res, open(os.path.join(out, 'results.json'), 'w'), ensure_ascii=False, indent=0, default=float)


if __name__ == '__main__':
    main()
