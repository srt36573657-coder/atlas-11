import pandas as pd, numpy as np, json
ID=97
H='.'
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
S=json.load(open(H+'/strategies.json'))['items'][ID-1]
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if d>='2026-01-09']
by={d:g.set_index('code') for d,g in df.groupby('date')}
def run(mult=1.0):
    fee=0.00015*mult
    held={}; trades=[]
    def tax(d): return (0.0015 if d<'2026-01-01' else 0.0020)*mult
    def net(b,s,d): return s*(1-fee-tax(d))/(b*(1+fee))-1
    for d in test:
        g=by[d]
        for c in sorted(held):
            if c in g.index and idx[d]-idx[held[c][0]]>=1:
                bd,bp=held.pop(c); p=g.loc[c,'t0900']
                trades.append((c,bd,bp,d,p,'time',net(bp,p,d),idx[d]-idx[bd]))
        if g['m_ks_day'].dropna().iloc[0]>0 if g['m_ks_day'].notna().any() else False:
            cand=g[(g.t1500>0)&g.s_intra.notna()&~g.index.isin(list(held))]
            cand=cand.assign(cc=cand.index).sort_values(['s_intra','cc'],ascending=[False,True])
            for c in cand.index[:min(10,10-len(held))]:
                held[c]=(d,cand.loc[c,'t1500'])
    last=test[-1]
    for c in sorted(held):
        bd,bp=held[c]; gg=df[(df.code==c)&(df.date<=last)].sort_values('date').iloc[-1]
        trades.append((c,bd,bp,gg.date,gg.t1530,'end',net(bp,gg.t1530,gg.date),idx[gg.date]-idx[bd]))
    return trades
def met(tr):
    w=np.array([t[6]*10000 for t in tr])
    fh=sum(t[6]*10000 for t in tr if t[1]<'2026-06-26'); sh=w.sum()-fh
    ds={}
    for t in tr: ds[t[3]]=ds.get(t[3],0)+t[6]*10000
    run_=0;pk=0;mdd=0
    for d in test:
        run_+=ds.get(d,0); pk=max(pk,run_); mdd=min(mdd,run_-pk)
    return dict(n=len(tr),won_total=w.sum(),won_avg=w.mean(),win_share=(w>0).mean(),hold_avg=np.mean([t[7] for t in tr]),first_total=fh,second_total=sh,mdd=mdd)
tr=run(); m=met(tr)
M=json.load(open(H+'/main/m097.json')); mm=M['metrics']
mis=[]
for k in m:
    tol=0.5 if k in('won_total','won_avg','first_total','second_total','mdd') else (0 if k=='n' else 0.006)
    if abs(m[k]-mm[k])>tol: mis.append(f"{k}: mine {m[k]:.2f} vs {mm[k]:.2f}")
fd=None
if mis:
    for a,b in zip(tr,M['trades']):
        if a[0]!=b[0] or a[1]!=b[1] or abs(a[2]-b[2])>1e-6 or a[3]!=b[3] or abs(a[4]-b[4])>1e-6: fd=f"mine {a[:5]} vs analyst {b[:5]}"; break
bd={}
for t in tr: bd[t[1]]=bd.get(t[1],0)+t[6]*10000
v=np.array([bd.get(d,0) for d in test]); rng=np.random.default_rng(9000+ID)
bs=np.array([v[rng.integers(0,len(v),len(v))].sum() for _ in range(1000)])
mo={}
for t in tr: mo[t[1][:7]]=mo.get(t[1][:7],0)+t[6]*10000
months=[f"2026-{i:02d}" for i in range(1,13)]
mv=[mo.get(x,0) for x in months]
wm=min(zip(months,mv),key=lambda z:z[1])
nc=sum(( t[2] and t[4]/t[2]-1)*10000 for t in tr)
dc=met(run(2.0))['won_total']
out=dict(id=ID,ko=S['ko'],n=m['n'],won_total=round(m['won_total'],1),won_avg=round(m['won_avg'],1),win_share=round(m['win_share'],4),hold_avg=round(m['hold_avg'],2),first_total=round(m['first_total'],1),second_total=round(m['second_total'],1),mdd=round(m['mdd'],1),mismatch=mis,first_diff=fd,boot_lo=round(np.percentile(bs,2.5),1),boot_hi=round(np.percentile(bs,97.5),1),boot_pos=float((bs>0).mean()),no_cost_total=round(nc,1),double_cost_total=round(dc,1),months_pos=f"{sum(x>0 for x in mv)}/12",worst_month=[wm[0],round(wm[1],1)])
json.dump(out,open(H+'/out/s097.json','w'),ensure_ascii=False)
print(out)
