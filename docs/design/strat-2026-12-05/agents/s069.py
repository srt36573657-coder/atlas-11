import pandas as pd, numpy as np, json
H='.'
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
by={d:g.set_index('code') for d,g in df.groupby('date')}
def run(feemul=1,nocost=False):
    held={}  # code->(buyday,price)
    trades=[]
    def sell(c,d,p,r):
        b=held.pop(c)
        fee=0 if nocost else 0.00015*feemul
        tax=0 if nocost else (0.0015 if d<'2026-01-01' else 0.0020)*feemul
        net=p*(1-fee-tax)/(b[1]*(1+fee))-1
        trades.append((c,b[0],b[1],d,p,r,net,idx[d]-idx[b[0]]))
    for d in test:
        g=by[d]
        for c in sorted(held):
            if c in g.index and idx[d]-idx[held[c][0]]>=5:
                sell(c,d,float(g.loc[c,'t0900']),'time')
        free=10-len(held)
        if free>0:
            x=g[(g.t1500>0)&g.s_vol20.notna()].copy()
            x=x[~x.index.isin(held)]
            x['cd']=x.index
            x=x.sort_values(['s_vol20','cd'])
            for c in x.index[:free]:
                held[c]=(d,float(x.loc[c,'t1500']))
    for c in sorted(held):
        sub=df[(df.code==c)&(df.date<=test[-1])].sort_values('date')
        sell(c,sub.date.iloc[-1],float(sub.t1530.iloc[-1]),'end')
    return trades
T=run()
won=np.array([t[6]*10000 for t in T])
n=len(T)
res=dict(id=69,n=n,won_total=round(won.sum(),1),won_avg=round(won.mean(),2),win_share=round((won>0).mean(),3),hold_avg=round(np.mean([t[7] for t in T]),2))
res['first_total']=round(sum(w for t,w in zip(T,won) if t[1]<'2026-06-26'),1)
res['second_total']=round(sum(w for t,w in zip(T,won) if t[1]>='2026-06-26'),1)
ds=pd.Series(0.0,index=test)
for t,w in zip(T,won): ds[t[3]]+=w
cs=ds.cumsum().values; peak=np.maximum.accumulate(np.r_[0,cs])[1:]
res['mdd']=round((cs-peak).min(),1)
m=json.load(open('main/m069.json'));mm=m['metrics']
mis=[]
for k in ['won_total','won_avg','win_share','hold_avg','first_total','second_total','mdd']:
    tol=0.5 if k in('won_total','won_avg','first_total','second_total','mdd') else 0.006
    if abs(res[k]-mm[k])>tol: mis.append(f"{k}: mine {res[k]} vs {mm[k]}")
if n!=mm['n']: mis.append(f"n: {n} vs {mm['n']}")
fd=None
at=m['trades']
for a,b in zip(T,at):
    if (a[0],a[1],a[3])!=(b[0],b[1],b[3]) or abs(a[2]-b[2])>1e-6 or abs(a[4]-b[4])>1e-6:
        fd=f"mine {a[:5]} vs analyst {b[:5]}";break
res['mismatch']=mis; res['first_diff']=fd
bd=pd.Series(0.0,index=test)
for t,w in zip(T,won): bd[t[1]]+=w
rng=np.random.default_rng(9069); v=bd.values
s=np.array([v[rng.integers(0,219,219)].sum() for _ in range(1000)])
res['boot_lo']=round(np.percentile(s,2.5),1);res['boot_hi']=round(np.percentile(s,97.5),1);res['boot_pos']=round((s>0).mean(),3)
res['no_cost_total']=round(sum(t[6] for t in run(nocost=True))*10000,1)
res['double_cost_total']=round(sum(t[6] for t in run(feemul=2))*10000,1)
mon={}
for t,w in zip(T,won): mon[t[1][:7]]=mon.get(t[1][:7],0)+w
res['months_pos']=f"{sum(1 for v in mon.values() if v>0)}/12"
wm=min(mon.items(),key=lambda kv:kv[1]); res['worst_month']=[wm[0],round(wm[1],1)]
res['_mon']={k:round(v) for k,v in sorted(mon.items())}
print(json.dumps(res,ensure_ascii=False))
