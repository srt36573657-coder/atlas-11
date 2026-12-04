import pandas as pd, numpy as np, json
H='.'
S=json.load(open(f'{H}/strategies.json'))['items'][51]
df=pd.read_csv(f'{H}/table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
g={d:x.set_index('code') for d,x in df.groupby('date')}
AFTER=S['exit']['after']
def sim(cm=1.0):
    held={}; tr=[]
    def sell(c,d,p,why):
        b=held.pop(c); tax=(0.0015 if d<'2026-01-01' else 0.0020)*cm
        net=p*(1-0.00015*cm-tax)/(b[1]*(1+0.00015*cm))-1
        tr.append([c,b[0],b[1],d,p,why,net,idx[d]-idx[b[0]]])
    for d in test:
        x=g[d]
        for c in sorted(held):
            if c in x.index and idx[d]-idx[held[c][0]]>=AFTER and x.loc[c,'t0900']>0:
                sell(c,d,float(x.loc[c,'t0900']),'time')
        free=10-len(held)
        if free>0:
            cand=x[(x.t1500>0)&x.s_ret5.notna()&~x.index.isin(list(held))]
            cand=cand.assign(cc=cand.index).sort_values(['s_ret5','cc'])
            for c in cand.index[:min(10,free)]:
                held[c]=(d,float(cand.loc[c,'t1500']))
    last=g[test[-1]]
    for c in sorted(held):
        sub=df[(df.code==c)&(df.date<=test[-1])&(df.t1530>0)]
        sell(c,sub.date.max(),float(sub.t1530.iloc[-1]),'end')
    return tr
def metrics(tr):
    w=np.array([t[6]*10000 for t in tr])
    fd=[t[1] for t in tr]
    first=sum(v for v,b in zip(w,fd) if b<'2026-06-26'); sec=w.sum()-first
    s=pd.Series(0.0,index=test)
    for t,v in zip(tr,w): s[t[3]]+=v
    cs=s.cumsum().values; pk=np.maximum.accumulate(np.concatenate([[0],cs]))[1:]
    mdd=float((cs-pk).min())
    return dict(n=len(tr),won_total=w.sum(),won_avg=w.mean(),win_share=float((w>0).mean()),hold_avg=float(np.mean([t[7] for t in tr])),first_total=first,second_total=sec,mdd=mdd),w
tr=sim(); m,w=metrics(tr)
M=json.load(open(f'{H}/main/m052.json')); mm=M['metrics']
mis=[]
for k in m:
    if k=='n':
        if m[k]!=mm[k]: mis.append(f'n {m[k]} vs {mm[k]}')
    elif k in('win_share','hold_avg'):
        if abs(m[k]-mm[k])>0.005: mis.append(f'{k} {m[k]:.4f} vs {mm[k]}')
    elif abs(m[k]-mm[k])>0.5: mis.append(f'{k} {m[k]:.1f} vs {mm[k]}')
fdiff=None
at=M['trades']
for a,b in zip(tr,at):
    if a[0]!=b[0] or a[1]!=b[1] or a[3]!=b[3] or abs(a[2]-b[2])>1e-6 or abs(a[4]-b[4])>1e-6:
        fdiff=f'mine {a[:6]} vs analyst {b[:6]}';break
if fdiff is None and len(tr)!=len(at): fdiff='length differs'
ds=pd.Series(0.0,index=test)
for t,v in zip(tr,w): ds[t[1]]+=v
rng=np.random.default_rng(9052); a=ds.values
bs=np.array([a[rng.integers(0,219,219)].sum() for _ in range(1000)])
nc=sum(t[6] for t in tr)  # placeholder
tr0=[]
nc=sum(((t[4]/t[2])-1)*10000 for t in tr)
dc=sum(x[6] for x in sim(2.0))*10000
mo=pd.Series(0.0,index=[f'2026-{i:02d}' for i in range(1,13)])
for t,v in zip(tr,w): mo[t[1][:7]]+=v
wm=mo.idxmin()
out=dict(id=52,ko=S['ko'],n=m['n'],won_total=round(m['won_total'],1),won_avg=round(m['won_avg'],1),win_share=round(m['win_share'],4),hold_avg=round(m['hold_avg'],2),first_total=round(m['first_total'],1),second_total=round(m['second_total'],1),mdd=round(m['mdd'],1),mismatch=mis,first_diff=fdiff,boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=round(float((bs>0).mean()),3),no_cost_total=round(nc,1),double_cost_total=round(dc,1),months_pos=f'{int((mo>0).sum())}/12',worst_month=[wm,round(float(mo[wm]),1)],luck='',note_ko='')
json.dump(out,open(f'{H}/out/s052.json','w'),ensure_ascii=False)
print(out, len(tr))
