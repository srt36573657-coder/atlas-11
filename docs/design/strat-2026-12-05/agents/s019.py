import pandas as pd, numpy as np, json, hashlib
H='.'
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
rule=json.load(open(H+'/strategies.json'))['items'][18]
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
g={d:x.set_index('code') for d,x in df.groupby('date')}
def run(mult=0.0,costs=1.0):
    held={}; trades=[]
    def sell(c,d,px,why):
        b=held.pop(c); tax=0.0015 if d<'2026-01-01' else 0.0020
        f=0.00015*costs; t=tax*costs
        trades.append([c,b['d'],b['p'],d,px,why,px*(1-f-t)/(b['p']*(1+f))-1,idx[d]-idx[b['d']]])
    for d in test:
        rows=g[d]
        for c in sorted(list(held)):
            if c in rows.index and idx[d]-idx[held[c]['d']]>=1:
                sell(c,d,rows.at[c,'t0900'],'time')
        r=rows[(rows.t1500>0)&rows.s_ma20.notna()]
        r=r[~r.index.isin(list(held))]
        r=r.assign(cc=r.index).sort_values(['s_ma20','cc'])
        for c in r.index[:min(10,10-len(held))]:
            held[c]={'d':d,'p':rows.at[c,'t1500']}
    for c in sorted(list(held)):
        last=[d for d in test if c in g[d].index][-1]
        sell(c,last,g[last].at[c,'t1530'],'end')
    return trades
def stats(tr):
    won=np.array([t[6]*10000 for t in tr])
    n=len(tr); first=sum(t[6]*10000 for t in tr if t[1]<'2026-06-26'); sec=won.sum()-first
    ds={}
    for t in tr: ds[t[3]]=ds.get(t[3],0)+t[6]*10000
    run_=0;pk=0;mdd=0
    for d in test:
        run_+=ds.get(d,0);pk=max(pk,run_);mdd=min(mdd,run_-pk)
    return dict(n=n,won_total=won.sum(),won_avg=won.mean(),win_share=float((won>0).mean()),hold_avg=float(np.mean([t[7] for t in tr])),first_total=first,second_total=sec,mdd=mdd)
tr=run(); s=stats(tr)
m=json.load(open(H+'/main/m019.json')); mm=m['metrics']
mis=[]
for k in s:
    tol=0.5 if k in('won_total','first_total','second_total','mdd','won_avg') else 1e-3
    if k=='n':
        if s[k]!=mm[k]: mis.append(f'n {s[k]} vs {mm[k]}')
    elif abs(s[k]-mm[k])>(0.5 if k!='win_share' and k!='hold_avg' else 0.001): mis.append(f'{k} {s[k]:.2f} vs {mm[k]}')
fd=None
if mis:
    A=[(t[0],t[1],t[2],t[3],t[4]) for t in m['trades']]
    for a,b in zip(tr,m['trades']):
        if (a[0],a[1],a[3])!=(b[0],b[1],b[3]) or abs(a[4]-b[4])>1e-6 or abs(a[2]-b[2])>1e-6:
            fd=f'mine {a[:5]} vs analyst {b[:5]}';break
bd={d:0 for d in test}
for t in tr: bd[t[1]]+=t[6]*10000
arr=np.array([bd[d] for d in test]); rng=np.random.default_rng(9019)
bs=np.array([arr[rng.integers(0,219,219)].sum() for _ in range(1000)])
nc=sum(t[6] for t in run(costs=0.0))*0 
def tot(trs): return sum(t[6]*10000 for t in trs)
# no cost: recompute net without costs
nocost=sum((t[4]/t[2]-1)*10000 for t in tr)
dbl=tot(run(costs=2.0))
mo={}
for t in tr: mo[t[1][:7]]=mo.get(t[1][:7],0)+t[6]*10000
months=[f'2026-{i:02d}' for i in range(1,13)]
pos=sum(1 for k in months if mo.get(k,0)>0); worst=min(months,key=lambda k:mo.get(k,0))
out=dict(id=19,ko=rule['ko'],n=s['n'],won_total=round(s['won_total'],1),won_avg=round(s['won_avg'],1),win_share=round(s['win_share'],4),hold_avg=round(s['hold_avg'],2),first_total=round(s['first_total'],1),second_total=round(s['second_total'],1),mdd=round(s['mdd'],1),mismatch=mis,first_diff=fd,boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=float((bs>0).mean()),no_cost_total=round(nocost,1),double_cost_total=round(dbl,1),months_pos=f'{pos}/12',worst_month=[worst,round(mo.get(worst,0),1)])
out['luck']=''; out['note_ko']=''
json.dump(out,open('out/s019.json','w'),ensure_ascii=False)
print(out); print({k:round(v,1) for k,v in mo.items()})
