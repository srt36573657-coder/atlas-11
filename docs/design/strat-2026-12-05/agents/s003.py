import pandas as pd, numpy as np, json, hashlib
H='.'
NNN=3
S=json.load(open(f'{H}/strategies.json'))['items'][NNN-1]
df=pd.read_csv(f'{H}/table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if d>='2026-01-09']
rows={d:g.set_index('code') for d,g in df.groupby('date')}
def run(feem=1,taxm=1):
    fee=0.00015*feem
    held={}  # code -> dict
    trades=[]
    def sell(c,d,px,why):
        p=held.pop(c); tax=(0.0015 if d<'2026-01-01' else 0.0020)*taxm
        net=px*(1-fee-tax)/(p['bp']*(1+fee))-1
        trades.append([c,p['bd'],p['bp'],d,px,why,net,idx[d]-idx[p['bd']]])
    for d in test:
        R=rows[d]; i=idx[d]
        for c in sorted(held):
            if c not in R.index: continue
            p=held[c]
            if p['flag']: sell(c,d,R.at[c,'t0900'],'cut88')
            elif i-idx[p['bd']]>=S['exit']['after']: sell(c,d,R.at[c,'t0900'],'time')
        # buy at t1500
        cand=R[R.t1500>0]
        cand=[c for c in cand.index if c not in held]
        sc=sorted(cand,key=lambda c:(int(hashlib.md5(f"{c}{d}".encode()).hexdigest()[:8],16),c))
        for c in sc[:min(10,10-len(held))]:
            held[c]=dict(bp=R.at[c,'t1500'],bd=d,flag=False)
        for c in sorted(held):
            if c not in R.index: continue
            p=held[c]
            if p['flag']: continue
            if R.at[c,'t1530']<=p['bp']*0.88: p['flag']=True
    last=test[-1]
    for c in sorted(held):
        g=df[(df.code==c)&(df.date<=last)&(df.t1530>0)].sort_values('date').iloc[-1]
        sell(c,g.date,g.t1530,'end')
    return trades
tr=run()
T=pd.DataFrame(tr,columns=['code','bd','bp','sd','sp','why','net','hold']); T['won']=T.net*10000
def metrics(T):
    d={'n':len(T),'won_total':T.won.sum(),'won_avg':T.won.mean(),'win_share':(T.net>0).mean(),'hold_avg':T.hold.mean(),
       'first_total':T[T.bd<'2026-06-26'].won.sum(),'second_total':T[T.bd>='2026-06-26'].won.sum()}
    ds=T.groupby('sd').won.sum().reindex(test,fill_value=0).cumsum().values
    pk=np.maximum.accumulate(np.maximum(ds,0)); d['mdd']=(ds-pk).min()
    return d
M=metrics(T)
A=json.load(open(f'{H}/main/m003.json'))
am=A['metrics']; mism=[]
for k in M:
    if k=='n':
        if M[k]!=am[k]: mism.append(f"n {M[k]} vs {am[k]}")
    elif abs(M[k]-am[k])>(0.5 if k not in('win_share','hold_avg','won_avg') else (0.005 if k=='win_share' else 0.5)): mism.append(f"{k} {round(M[k],2)} vs {am[k]}")
first=None
at=A['trades']
mine=T.sort_values(['bd','code','sd']).reset_index(drop=True)
mt=sorted(at,key=lambda t:(t[1],t[0],t[3]))
for a,(_,b) in zip(mt,mine.iterrows()):
    if a[0]!=b.code or a[1]!=b.bd or abs(a[2]-b.bp)>1e-6 or a[3]!=b.sd or abs(a[4]-b.sp)>1e-6:
        first=f"analyst {a[:5]} vs mine {[b.code,b.bd,b.bp,b.sd,b.sp]}"; break
if first is None and len(mt)!=len(mine): first='length differs'
ds=T.groupby('bd').won.sum().reindex(test,fill_value=0).values
rng=np.random.default_rng(9000+NNN)
bs=np.array([ds[rng.integers(0,len(ds),len(ds))].sum() for _ in range(1000)])
nc=run(0,0); nc=sum(t[6] for t in nc)*10000
dc=sum(t[6] for t in run(2,2))*10000
T['m']=T.bd.str[:7]; ms=T.groupby('m').won.sum()
mp=sum(1 for m in [f'2026-{x:02d}' for x in range(1,13)] if ms.get(m,0)>0)
wm=ms.idxmin()
r=lambda x:round(float(x),1)
out=dict(id=NNN,ko=S['ko'],n=int(M['n']),won_total=r(M['won_total']),won_avg=r(M['won_avg']),win_share=round(float(M['win_share']),4),hold_avg=round(float(M['hold_avg']),2),
 first_total=r(M['first_total']),second_total=r(M['second_total']),mdd=r(M['mdd']),mismatch=mism,first_diff=first,
 boot_lo=r(np.percentile(bs,2.5)),boot_hi=r(np.percentile(bs,97.5)),boot_pos=round(float((bs>0).mean()),3),
 no_cost_total=r(nc),double_cost_total=r(dc),months_pos=f"{mp}/12",worst_month=[wm,r(ms.min())])
json.dump(out,open('out/s003.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
print(ms.round(0).to_dict())
