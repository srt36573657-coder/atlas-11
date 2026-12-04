import pandas as pd, numpy as np, json, hashlib
H='.'
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
S=json.load(open(H+'/strategies.json'))['items'][78]
M=json.load(open(H+'/main/m079.json'))
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
g={d:x.set_index('code') for d,x in df.groupby('date')}
def sim(fee=0.00015,taxf=1.0):
    held={}; trades=[]
    def tax(d): return (0.0015 if d<'2026-01-01' else 0.0020)*taxf
    def net(b,s,d): return s*(1-fee*1-tax(d)) /(b*(1+fee)) -1
    for d in test:
        x=g[d]
        for c in sorted(held):
            if c in x.index:
                b=held[c]
                if idx[d]-idx[b[0]]>=1:
                    p=x.loc[c,'t0900']
                    trades.append((c,b[0],b[1],d,p,net(b[1],p,d))); del held[c]
        if x['m_kq_day'].iloc[0]<-0.01:
            cand=x[(x.t1500>0)&(~x.index.isin(held))]
            sc=[(int(hashlib.md5(f"{c}{d}".encode()).hexdigest()[:8],16),c) for c in cand.index]
            sc.sort()
            for _,c in sc[:min(10,10-len(held))]:
                held[c]=(d,float(x.loc[c,'t1500']))
    last=test[-1]
    for c,b in held.items():
        sub=df[(df.code==c)&(df.date<=last)].sort_values('date').iloc[-1]
        trades.append((c,b[0],b[1],sub.date,float(sub.t1530),net(b[1],float(sub.t1530),sub.date)))
    return trades
def met(tr):
    w=np.array([t[5]*10000 for t in tr]); 
    hold=np.mean([idx[t[3]]-idx[t[1]] for t in tr])
    f=sum(t[5]*1e4 for t in tr if t[1]<'2026-06-26'); s=sum(t[5]*1e4 for t in tr if t[1]>='2026-06-26')
    byd={d:0 for d in test}
    for t in tr: byd[t[3]]+=t[5]*1e4
    cs=np.cumsum([byd[d] for d in test]); pk=np.maximum.accumulate(np.concatenate([[0],cs]))[1:]
    mdd=(cs-pk).min()
    return dict(n=len(tr),won_total=w.sum(),won_avg=w.mean(),win_share=(w>0).mean(),hold_avg=hold,first_total=f,second_total=s,mdd=mdd)
tr=sim(); m=met(tr)
mm=M['metrics']; mis=[]
for k in m:
    if k=='n':
        if m[k]!=mm[k]: mis.append(f'n {m[k]} vs {mm[k]}')
    elif abs(m[k]-mm[k])>0.5 and k not in('win_share','hold_avg','won_avg'): mis.append(f'{k} {m[k]:.1f} vs {mm[k]}')
    elif k in('win_share','hold_avg','won_avg') and abs(m[k]-mm[k])>0.01: mis.append(f'{k} {m[k]:.3f} vs {mm[k]}')
fd=None
a=sorted([(t[0],t[1],round(t[2],4),t[3],round(t[4],4)) for t in tr])
b=sorted([(t[0],t[1],round(t[2],4),t[3],round(t[4],4)) for t in M['trades']])
for x,y in zip(a,b):
    if x!=y: fd=f'{x} vs {y}'; break
# bootstrap
byb={d:0 for d in test}
for t in tr: byb[t[1]]+=t[5]*1e4
v=np.array([byb[d] for d in test]); rng=np.random.default_rng(9079)
bs=np.array([v[rng.integers(0,len(v),len(v))].sum() for _ in range(1000)])
nc=sum(np.array([(t[4]/t[2]-1)*1e4 for t in tr]))
dc=sum(t[5]*1e4 for t in sim(0.0003,2.0))
mon={}
for t in tr: mon[t[1][:7]]=mon.get(t[1][:7],0)+t[5]*1e4
ms=[f'2026-{i:02d}' for i in range(1,13)]
vals=[mon.get(k,0) for k in ms]
wm=min(zip(vals,ms))
out=dict(id=79,ko=S['ko'],n=m['n'],won_total=round(m['won_total'],1),won_avg=round(m['won_avg'],1),win_share=round(m['win_share'],4),hold_avg=round(m['hold_avg'],2),first_total=round(m['first_total'],1),second_total=round(m['second_total'],1),mdd=round(m['mdd'],1),mismatch=mis,first_diff=fd,boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=round(float((bs>0).mean()),3),no_cost_total=round(nc,1),double_cost_total=round(dc,1),months_pos=f"{sum(x>0 for x in vals)}/12",worst_month=[wm[1],round(wm[0],1)])
json.dump(out,open('out/s079.json','w'),ensure_ascii=False)
print(out)
