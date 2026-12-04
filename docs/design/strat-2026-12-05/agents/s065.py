import json,hashlib,numpy as np,pandas as pd
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents/'
NNN=65
df=pd.read_csv(H+'table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
rows={d:g.set_index('code') for d,g in df.groupby('date')}
def run(feem=1):
    fee=0.00015*feem
    held={}; trades=[]
    def sell(c,d,p,why):
        b=held.pop(c); tax=(0.0015 if d<'2026-01-01' else 0.0020)*feem
        net=p*(1-fee-tax)/(b[1]*(1+fee))-1
        trades.append((c,b[0],b[1],d,p,why,net,idx[d]-idx[b[0]]))
    for d in test:
        r=rows[d]
        for c in sorted(held):
            if c in r.index and idx[d]-idx[held[c][0]]>=5:
                p=r.at[c,'t0900']
                if p>0: sell(c,d,p,'time')
        # buy 14:59
        free=10-len(held)
        if free>0:
            x=r[(r.t1500>0)&(r.s_volr>=2)&(r.s_day>0)&r.s_volr.notna()]
            x=x[~x.index.isin(list(held))]
            x=x.reset_index().sort_values(['s_volr','code'],ascending=[False,True])
            for _,q in x.head(min(10,free)).iterrows():
                held[q.code]=(d,q.t1500)
    for c in sorted(held):
        g=df[(df.code==c)&(df.date<='2026-12-04')].sort_values('date').iloc[-1]
        sell(c,g.date,g.t1530,'end')
    return trades
def met(tr):
    won=np.array([t[6]*10000 for t in tr])
    first=sum(w for t,w in zip(tr,won) if t[1]<'2026-06-26'); 
    ds=pd.Series(0.0,index=test)
    for t in tr: ds[t[3]]+=t[6]*10000
    cs=ds.cumsum().values; peak=np.maximum.accumulate(np.concatenate([[0],cs]))[1:]
    mdd=(cs-peak).min()
    return dict(n=len(tr),won_total=won.sum(),won_avg=won.mean(),win_share=(won>0).mean(),hold_avg=np.mean([t[7] for t in tr]),first_total=first,second_total=won.sum()-first,mdd=mdd)
tr=run(); m=met(tr)
a=json.load(open(H+'main/m065.json')); am=a['metrics']
mis=[]
for k in m:
    tol=0 if k=='n' else 0.5
    if k in('win_share','hold_avg'): tol=0.01
    if abs(m[k]-am[k])>tol: mis.append(f"{k}: mine {m[k]:.2f} vs {am[k]}")
fd=None
at=a['trades']
if len(at)!=len(tr) or any((x[0],x[1],x[3])!=(y[0],y[1],y[3]) or abs(x[2]-y[2])>1e-6 or abs(x[4]-y[4])>1e-6 for x,y in zip(tr,at)):
    for x,y in zip(tr,at):
        if (x[0],x[1],x[3],x[2],x[4])!=(y[0],y[1],y[3],y[2],y[4]): fd=f"mine {x[:5]} vs analyst {y[:5]}"; break
dsb=pd.Series(0.0,index=test)
for t in tr: dsb[t[1]]+=t[6]*10000
rng=np.random.default_rng(9000+NNN); v=dsb.values
bs=np.array([v[rng.integers(0,219,219)].sum() for _ in range(1000)])
nc=sum(t[2] and (t[4]/t[2]-1)*10000 for t in tr)
dc=sum(t[6]*10000 for t in run(2))
mon=pd.Series(0.0,index=[f'2026-{i:02d}' for i in range(1,13)])
for t in tr: mon[t[1][:7]]+=t[6]*10000
wm=mon.idxmin()
R=dict(id=65,ko=a['metrics']['ko'],**{k:round(float(m[k]),1 if k!='win_share' else 4) for k in m},mismatch=mis,first_diff=fd,
boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=float((bs>0).mean()),
no_cost_total=round(float(nc),1),double_cost_total=round(float(dc),1),months_pos=f"{int((mon>0).sum())}/12",worst_month=[wm,round(float(mon[wm]),1)])
R['n']=int(m['n'])
print(R, mon.round(0).to_dict())
json.dump(R,open(H+'out/s065.json','w'),ensure_ascii=False)
