import pandas as pd, numpy as np, json, hashlib
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents'
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
by={d:g.set_index('code') for d,g in df.groupby('date')}
def sim(mult=1.0):
    fee=0.00015*mult
    held={}; trades=[]
    def tax(d): return (0.0015 if d<'2026-01-01' else 0.0020)*mult
    for d in test:
        g=by[d]
        for c in sorted(held):
            if c in g.index and idx[d]-idx[held[c][0]]>=3:
                trades.append((c,held[c][0],held[c][1],d,g.at[c,'t0900']));del held[c]
        ok=g.at['m_ks_day'] if False else g['m_ks_day'].iloc[0]
        if pd.notna(ok) and ok<-0.01:
            cand=g[(g.t1500>0)&g.s_day.notna()&~g.index.isin(list(held))].copy()
            cand['c']=cand.index
            cand=cand.sort_values(['s_day','c'])
            for c in cand.index[:min(10,10-len(held))]:
                held[c]=(d,cand.at[c,'t1500'])
    for c in sorted(held):
        sub=df[(df.code==c)&(df.date<=test[-1])]
        trades.append((c,held[c][0],held[c][1],sub.date.iloc[-1] if False else sub.sort_values('date').date.iloc[-1],sub.sort_values('date').t1530.iloc[-1]))
    out=[]
    for c,bd,bp,sd,sp in trades:
        net=sp*(1-fee-tax(sd))/(bp*(1+fee))-1
        out.append((c,bd,bp,sd,sp,net,idx[sd]-idx[bd]))
    return out
T=sim()
won=np.array([t[5]*10000 for t in T])
n=len(T); tot=won.sum()
bd=np.array([t[1] for t in T])
first=won[bd<'2026-06-26'].sum(); second=won[bd>='2026-06-26'].sum()
sellsum=pd.Series(won).groupby([t[3] for t in T]).sum().reindex(test,fill_value=0).cumsum().values
peak=np.maximum.accumulate(np.concatenate([[0],sellsum]))[1:]
mdd=(sellsum-peak).min()
daily=pd.Series(won).groupby(bd).sum().reindex(test,fill_value=0).values
rng=np.random.default_rng(9080)
bs=np.array([daily[rng.integers(0,len(daily),len(daily))].sum() for _ in range(1000)])
nc=sum(((t[4]/t[2])-1)*10000 for t in T)
dc=sim(2.0); dct=sum(t[5]*10000 for t in dc)
mo=pd.Series(won).groupby([b[:7] for b in bd]).sum()
res=dict(id=80,ko=json.load(open(H+'/strategies.json'))['items'][79]['ko'],n=n,won_total=round(tot,1),won_avg=round(tot/n,1),
 win_share=round((won>0).mean(),3),hold_avg=round(np.mean([t[6] for t in T]),2),first_total=round(first,1),second_total=round(second,1),mdd=round(mdd,1))
m=json.load(open(H+'/main/m080.json'));M=m['metrics']
mis=[]
for k in ['n','won_total','won_avg','win_share','hold_avg','first_total','second_total','mdd']:
    if abs(res[k]-M[k])>(0 if k=='n' else 0.5 if k not in('win_share','hold_avg') else 0.01): mis.append(f"{k}: mine {res[k]} vs analyst {M[k]}")
fd=None
if mis:
    A=m['trades']; mine=sorted((t[1],t[0]) for t in T); theirs=sorted((a[1],a[0]) for a in A)
    for x,y in zip(mine,theirs):
        if x!=y: fd=f"first differing trade mine {x} vs analyst {y}";break
res.update(mismatch=mis,first_diff=fd,boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=round(float((bs>0).mean()),3),
 no_cost_total=round(nc,1),double_cost_total=round(dct,1),months_pos=f"{int((mo>0).sum())}/12",worst_month=[mo.idxmin(),round(float(mo.min()),1)])
res['_extra']=dict(months=len(mo))
json.dump(res,open(H+'/out/s080.json','w'),ensure_ascii=False)
print(res)
