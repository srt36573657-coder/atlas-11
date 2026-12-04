import pandas as pd, numpy as np, json, hashlib
H='.'
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
rule=json.load(open(H+'/strategies.json'))['items'][14]
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
by={d:g.set_index('code') for d,g in df.groupby('date')}
def sim(fee_m=1,tax_m=1):
    held={}  # code->(buyprice,buydate)
    trades=[]
    for d in test:
        g=by[d]
        for c in sorted(held):
            if c in g.index:
                bp,bd=held[c]
                if idx[d]-idx[bd]>=1:
                    sp=g.at[c,'t0900']
                    if sp>0:
                        trades.append((c,bd,bp,d,sp,'time')); del held[c]
        free=10-len(held)
        if free>0:
            x=g[(g.t1500>0)&g.s_vol20.notna()&~g.index.isin(list(held))].copy()
            x['cd']=x.index
            x=x.sort_values(['s_vol20','cd'],ascending=[False,True])
            for c in x.index[:min(10,free)]:
                held[c]=(x.at[c,'t1500'],d)
    last=test[-1]
    for c in sorted(held):
        bp,bd=held[c]
        s=df[(df.code==c)&(df.date<=last)].sort_values('date')
        trades.append((c,bd,bp,s.date.iloc[-1],s.t1530.iloc[-1],'end'))
    return trades
def net(t,fm=1,tm=1):
    c,bd,bp,sd,sp,r=t
    fee=0.00015*fm; tax=(0.0015 if sd<'2026-01-01' else 0.0020)*tm
    return sp*(1-fee-tax)/(bp*(1+fee))-1
T=sim()
nets=np.array([net(t) for t in T]); won=nets*10000
n=len(T)
hold=np.mean([idx[t[3]]-idx[t[1]] for t in T])
first=sum(w for t,w in zip(T,won) if t[1]<'2026-06-26'); second=won.sum()-first
sd=pd.Series(won).groupby([t[3] for t in T]).sum().reindex(test,fill_value=0)
cs=np.concatenate([[0],sd.cumsum().values]); mdd=float((cs-np.maximum.accumulate(cs)).min())
bd=pd.Series(won).groupby([t[1] for t in T]).sum().reindex(test,fill_value=0).values
rng=np.random.default_rng(9015)
bs=np.array([bd[rng.integers(0,219,219)].sum() for _ in range(1000)])
nocost=sum((t[4]/t[2]-1)*10000 for t in T)
dbl=sum(net(t,2,2)*10000 for t in T)
mo=pd.Series(won).groupby([t[1][:7] for t in T]).sum()
mo=mo.reindex([f'2026-{m:02d}' for m in range(1,13)],fill_value=0)
m=json.load(open(H+'/main/m015.json')); mm=m['metrics']; mine=dict(n=n,won_total=won.sum(),won_avg=won.mean(),win_share=(nets>0).mean(),hold_avg=hold,first_total=first,second_total=second,mdd=mdd)
mis=[f"{k}: mine {v:.2f} vs {mm[k]}" for k,v in mine.items() if (k=='n' and v!=mm[k]) or (k!='n' and abs(v-mm[k])>(0.5 if k not in('win_share','hold_avg') else 0.006))]
fd=None
at=m['trades']
for a,b in zip(T,at):
    if (a[0],a[1],a[3])!=(b[0],b[1],b[3]) or abs(a[2]-b[2])>1e-6 or abs(a[4]-b[4])>1e-6:
        fd=f"mine {a} vs analyst {b}";break
if fd is None and len(T)!=len(at): fd='length differs'
print(mis,fd,len(T),len(at))
out=dict(id=15,ko=rule['ko'],n=n,won_total=round(won.sum(),1),won_avg=round(won.mean(),1),win_share=round((nets>0).mean(),3),hold_avg=round(hold,2),first_total=round(first,1),second_total=round(second,1),mdd=round(mdd,1),mismatch=mis,first_diff=fd,
 boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=round(float((bs>0).mean()),3),
 no_cost_total=round(nocost,1),double_cost_total=round(dbl,1),months_pos=f"{int((mo>0).sum())}/12",worst_month=[mo.idxmin(),round(float(mo.min()),1)],
 luck="",note_ko="")
json.dump(out,open(H+'/out/s015.json','w'),ensure_ascii=False,indent=1)
print(out)
