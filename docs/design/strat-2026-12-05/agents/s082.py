import pandas as pd, numpy as np, json, hashlib
H='.'
NNN=82
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
dates=sorted(df['date'].unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if d>='2026-01-09']
by={d:g.set_index('code') for d,g in df.groupby('date')}
def sim(feem=1.0):
    fee=0.00015*feem
    held={}; trades=[]
    def tax(d): return (0.0015 if d<'2026-01-01' else 0.0020)*feem
    def net(b,s,d): return s*(1-fee-tax(d))/(b*(1+fee))-1
    for d in test:
        g=by[d]
        for c in sorted(held):
            if c in g.index:
                bd,bp=held[c]
                if idx[d]-idx[bd]>=1:
                    p=g.at[c,'t0900']
                    trades.append((c,bd,bp,d,p,net(bp,p,d),idx[d]-idx[bd])); del held[c]
        dow=pd.Timestamp(d).weekday()
        if dow in (0,1,2,3):
            free=10-len(held)
            if free>0:
                cand=g[(g['t1500']>0)&(~g.index.isin(list(held)))]
                sc=sorted((int(hashlib.md5(f"{c}{d}".encode()).hexdigest()[:8],16),c) for c in cand.index)
                for s,c in sc[:min(10,free)]:
                    held[c]=(d,cand.at[c,'t1500'])
    last=test[-1]
    for c in sorted(held):
        bd,bp=held[c]
        sub=df[(df.code==c)&(df.date<=last)&(df.date>=bd)]
        p=sub.iloc[-1]['t1530']; sd=sub.iloc[-1]['date']
        trades.append((c,bd,bp,sd,p,net(bp,p,sd),idx[sd]-idx[bd]))
    return trades
def met(tr):
    won=np.array([t[5]*10000 for t in tr])
    n=len(tr)
    daily={d:0.0 for d in test}
    for t in tr: daily.setdefault(t[3],0.0); daily[t[3]]+=t[5]*10000
    cs=np.cumsum([daily[d] for d in test]); mdd=float(np.min(cs-np.maximum.accumulate(np.maximum(cs,0)*0+np.maximum.accumulate(cs)))) if n else 0
    mdd=float((cs-np.maximum.accumulate(cs)).min())
    return won,mdd
tr=sim(); won,mdd=met(tr)
m=json.load(open(H+'/main/m082.json'))
M=m['metrics']
res=dict(n=len(tr),won_total=won.sum(),won_avg=won.mean(),win_share=(won>0).mean(),hold_avg=np.mean([t[6] for t in tr]),
 first_total=sum(w for w,t in zip(won,tr) if t[1]<'2026-06-26'),second_total=sum(w for w,t in zip(won,tr) if t[1]>='2026-06-26'),mdd=mdd)
mis=[]
for k,v in res.items():
    if k=='n':
        if v!=M[k]: mis.append(f"n {v} vs {M[k]}")
    elif k in('win_share','hold_avg'):
        if abs(v-M[k])>0.005: mis.append(f"{k} {v:.3f} vs {M[k]}")
    elif abs(v-M[k])>0.5: mis.append(f"{k} {v:.1f} vs {M[k]}")
fd=None
at=m['trades']
mine=sorted([[t[0],t[1],float(t[2]),t[3],float(t[4])] for t in tr],key=lambda x:(x[1],x[0]))
theirs=sorted([[t[0],t[1],float(t[2]),t[3],float(t[4])] for t in at],key=lambda x:(x[1],x[0]))
if mine!=theirs:
    for a,b in zip(mine,theirs):
        if a!=b: fd=f"mine {a} vs analyst {b}";break
    else: fd=f"length {len(mine)} vs {len(theirs)}"
bd={d:0.0 for d in test}
for t,w in zip(tr,won): bd[t[1]]+=w
arr=np.array([bd[d] for d in test])
rng=np.random.default_rng(9000+NNN)
bs=np.array([arr[rng.integers(0,len(arr),len(arr))].sum() for _ in range(1000)])
nc=sum(t[4]/t[2]-1 for t in tr)*10000
dc=sum(x[5] for x in sim(2.0))*10000
mo={}
for t,w in zip(tr,won): mo[t[1][:7]]=mo.get(t[1][:7],0)+w
ms=[f"2026-{i:02d}" for i in range(1,13)]
vals=[mo.get(k,0.0) for k in ms]
wm=min(zip(vals,ms))
out=dict(id=82,ko="아무거나 · 월 ~ 목요일에만 사기",n=len(tr),won_total=round(float(won.sum()),1),won_avg=round(float(won.mean()),2),
 win_share=round(float((won>0).mean()),3),hold_avg=round(float(res['hold_avg']),2),first_total=round(float(res['first_total']),1),
 second_total=round(float(res['second_total']),1),mdd=round(mdd,1),mismatch=mis,first_diff=fd,
 boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=round(float((bs>0).mean()),3),
 no_cost_total=round(float(nc),1),double_cost_total=round(float(dc),1),months_pos=f"{sum(v>0 for v in vals)}/12",worst_month=[wm[1],round(float(wm[0]),1)])
json.dump(out,open(H+'/out/s082.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
