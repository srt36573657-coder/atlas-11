import pandas as pd, numpy as np, json, hashlib
H='.'
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
S=json.load(open(H+'/strategies.json'))['items'][15]
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
by={d:g.set_index('code') for d,g in df.groupby('date')}
def run(feemul=1.0, nocost=False):
    fee=0 if nocost else 0.00015*feemul
    def tax(d): return 0 if nocost else (0.0015 if d<'2026-01-01' else 0.0020)*feemul
    held={}; tr=[]
    def sell(c,d,p,why):
        b=held.pop(c); net=p*(1-fee-tax(d))/(b[1]*(1+fee))-1
        tr.append((c,b[0],b[1],d,p,why,net,idx[d]-idx[b[0]]))
    for d in test:
        g=by[d]
        for c in sorted(held):
            if c in g.index and idx[d]-idx[held[c][0]]>=1:
                sell(c,d,g.at[c,'t0900'],'time')
        gg=g[(g.t1500>0)&g.s_hi20.notna()&~g.index.isin(list(held))].copy()
        gg['cc']=gg.index
        gg=gg.sort_values(['s_hi20','cc'],ascending=[False,True])
        for c in gg.index[:min(10,10-len(held))]:
            held[c]=(d,gg.at[c,'t1500'])
    for c in sorted(held):
        last=df[(df.code==c)&(df.date<=test[-1])&(df.date>=test[0])].sort_values('date').iloc[-1]
        sell(c,last.date,last.t1530,'end')
    return tr
def metrics(tr):
    won=np.array([t[6]*10000 for t in tr])
    fh=[t[6]*10000 for t in tr if t[1]<'2026-06-26']; sh=[t[6]*10000 for t in tr if t[1]>='2026-06-26']
    ds={}
    for t in tr: ds[t[3]]=ds.get(t[3],0)+t[6]*10000
    cum=0;pk=0;mdd=0
    for d in test:
        cum+=ds.get(d,0);pk=max(pk,cum);mdd=min(mdd,cum-pk)
    return dict(n=len(tr),won_total=won.sum(),won_avg=won.mean(),win_share=(won>0).mean(),hold_avg=np.mean([t[7] for t in tr]),first_total=sum(fh),second_total=sum(sh),mdd=mdd)
tr=run(); m=metrics(tr)
A=json.load(open(H+'/main/m016.json'))
am=A['metrics']; mism=[]
for k in m:
    tol=0 if k=='n' else (0.5 if k not in('win_share','hold_avg') else 0.01)
    if abs(m[k]-am[k])>tol: mism.append(f"{k}: mine {m[k]:.2f} vs {am[k]}")
first=None
at=A['trades']
if len(at)!=len(tr) or any((a[0],a[1],a[3])!=(b[0],b[1],b[3]) or abs(a[2]-b[2])>1e-6 or abs(a[4]-b[4])>1e-6 for a,b in zip(at,tr)):
    for a,b in zip(at,tr):
        if (a[0],a[1],a[3])!=(b[0],b[1],b[3]) or abs(a[4]-b[4])>1e-6:
            first=f"analyst {a[:5]} vs mine {b[:5]}";break
bd={d:0 for d in test}
for t in tr: bd[t[1]]+=t[6]*10000
v=np.array([bd[d] for d in test]); rng=np.random.default_rng(9016)
bs=np.array([v[rng.integers(0,len(v),len(v))].sum() for _ in range(1000)])
nc=sum(t[6] for t in run(nocost=True))*10000; dc=sum(t[6] for t in run(feemul=2))*10000
mo={}
for t in tr: mo[t[1][:7]]=mo.get(t[1][:7],0)+t[6]*10000
mos=[mo.get(f'2026-{i:02d}',0) for i in range(1,13)]
wm=min(mo,key=mo.get)
r=lambda x:round(float(x),1)
out=dict(id=16,ko=S['ko'],n=m['n'],won_total=r(m['won_total']),won_avg=r(m['won_avg']),win_share=round(float(m['win_share']),4),hold_avg=round(float(m['hold_avg']),2),first_total=r(m['first_total']),second_total=r(m['second_total']),mdd=r(m['mdd']),mismatch=mism,first_diff=first,boot_lo=r(np.percentile(bs,2.5)),boot_hi=r(np.percentile(bs,97.5)),boot_pos=float((bs>0).mean()),no_cost_total=r(nc),double_cost_total=r(dc),months_pos=f"{sum(x>0 for x in mos)}/12",worst_month=[wm,r(mo[wm])])
json.dump(out,open(H+'/out/s016.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
