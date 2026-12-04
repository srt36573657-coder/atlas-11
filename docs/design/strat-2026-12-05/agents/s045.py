import pandas as pd,numpy as np,hashlib,json
df=pd.read_csv('table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); test=[d for d in dates if d>='2026-01-09']
def run(fee,taxm):
    tr=[]
    for d in test:
        g=df[(df.date==d)&(df.t0900>0)].copy()
        g['s']=[int(hashlib.md5(f"{c}{d}".encode()).hexdigest()[:8],16) for c in g.code]
        g=g.sort_values(['s','code']).head(10)
        tax=(0.0015 if d<'2026-01-01' else 0.0020)*taxm
        for _,r in g.iterrows():
            if not r.t1530>0: continue
            net=r.t1530*(1-fee*taxm-tax)/(r.t0900*(1+fee*taxm))-1
            tr.append((r.code,d,r.t0900,d,r.t1530,net))
    return tr
tr=run(0.00015,1)
w=np.array([t[5]*10000 for t in tr]); bd=np.array([t[1] for t in tr])
daily=pd.Series(w).groupby(bd).sum().reindex(test,fill_value=0.0)
cs=np.concatenate([[0],daily.cumsum().values]); mdd=(cs-np.maximum.accumulate(cs)).min()
first=w[bd<'2026-06-26'].sum(); second=w[bd>='2026-06-26'].sum()
rng=np.random.default_rng(9045); v=daily.values
b=np.array([v[rng.integers(0,219,219)].sum() for _ in range(1000)])
nc=sum(t[5] for t in run(0,0) ) if False else None
def tot(fee,tax):
    t=0
    for x in tr: t+=(x[4]*(1-fee-tax)/(x[2]*(1+fee))-1)*10000
    return t
mon=pd.Series(w).groupby([x[:7] for x in bd]).sum()
mon=mon.reindex([f"2026-{m:02d}" for m in range(1,13)],fill_value=0.0)
m=json.load(open('main/m045.json'))
mm=m['metrics']; mine=dict(n=len(tr),won_total=w.sum(),won_avg=w.mean(),win_share=(w>0).mean(),hold_avg=0.0,first_total=first,second_total=second,mdd=mdd)
mis=[k for k in mine if (k=='n' and mine[k]!=mm[k]) or (k!='n' and abs(mine[k]-mm[k])>(0.5 if k not in('win_share','hold_avg') else 0.001))]
mis=[f"{k}: mine {round(mine[k],3)} vs {mm[k]}" for k in mis]
at=[(t[0],t[1],t[2],t[3],t[4]) for t in tr]; an=[(t[0],t[1],t[2],t[3],t[4]) for t in m['trades']]
fd=None
if at!=an:
    for i,(a,c) in enumerate(zip(at,an)):
        if a!=c: fd=f"trade {i}: mine {a} vs analyst {c}"; break
out=dict(id=45,ko="아무거나 · 9시에 사서 그날 종가",n=len(tr),won_total=round(w.sum(),1),won_avg=round(w.mean(),1),win_share=round((w>0).mean(),4),hold_avg=0.0,first_total=round(first,1),second_total=round(second,1),mdd=round(mdd,1),mismatch=mis,first_diff=fd,boot_lo=round(np.percentile(b,2.5),1),boot_hi=round(np.percentile(b,97.5),1),boot_pos=float((b>0).mean()),no_cost_total=round(tot(0,0),1),double_cost_total=round(tot(0.0003,0.004),1),months_pos=f"{(mon>0).sum()}/12",worst_month=[mon.idxmin(),round(mon.min(),1)],
luck="This is a coin-flip basket that loses roughly the trading costs every day, so the loss is real (a cost drag), not luck, and no profit exists to be lucky about.",
note_ko="무작위로 열 곳을 아침에 사서 그날 장이 끝날 때 팔았습니다. 일 년 내내 수수료와 세금만큼 꾸준히 잃었습니다.")
json.dump(out,open('out/s045.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
