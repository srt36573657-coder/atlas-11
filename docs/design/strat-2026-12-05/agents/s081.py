import pandas as pd, numpy as np, json, hashlib
H='.'
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
S=json.load(open(H+'/strategies.json'))['items'][80]
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if d>='2026-01-09']
rows={d:g.set_index('code') for d,g in df.groupby('date')}
def sim(mult=1.0):
    fee=0.00015*mult
    held={}; trades=[]
    def tax(d): return (0.0015 if d<'2026-01-01' else 0.0020)*mult
    def sell(c,d,p,why):
        b=held.pop(c); net=p*(1-fee-tax(d))/(b['p']*(1+fee))-1
        trades.append((c,b['d'],b['p'],d,p,why,net,idx[d]-idx[b['d']]))
    for d in test:
        r=rows[d]
        for c in sorted(held):
            if c in r.index and idx[d]-idx[held[c]['d']]>=1 and held[c]['d']!=d:
                sell(c,d,r.at[c,'t0900'],'time')
        dow=pd.Timestamp(d).dayofweek
        if dow in S['dow']:
            cand=[]
            for c in r.index:
                p=r.at[c,'t1500']
                if not(p>0) or c in held: continue
                cand.append((int(hashlib.md5(f"{c}{d}".encode()).hexdigest()[:8],16),c,p))
            cand.sort()
            for _,c,p in cand[:min(10,10-len(held))]: held[c]={'d':d,'p':p}
    last=test[-1]
    for c in sorted(held):
        g=df[(df.code==c)&(df.date<=last)].sort_values('date')
        sell(c,g.date.iloc[-1],g.t1530.iloc[-1],'end')
    return trades
def met(tr):
    won=np.array([t[6]*10000 for t in tr]); 
    f=sum(w for t,w in zip(tr,won) if t[1]<'2026-06-26'); 
    day={d:0.0 for d in test}
    for t in tr: day[t[3]]=day.get(t[3],0)+t[6]*10000
    cs=np.cumsum([day[d] for d in test]); mdd=float((cs-np.maximum.accumulate(np.maximum(cs,0))).min()) if False else float((cs-np.maximum.accumulate(cs)).min())
    return dict(n=len(tr),won_total=won.sum(),won_avg=won.mean(),win_share=float((won>0).mean()),hold_avg=float(np.mean([t[7] for t in tr])),first_total=f,second_total=won.sum()-f,mdd=mdd)
tr=sim(); m=met(tr)
M=json.load(open(H+'/main/m081.json')); mm=M['metrics']
mis=[]
for k in m:
    if k=='n':
        if m[k]!=mm[k]: mis.append(f"n {m[k]} vs {mm[k]}")
    elif abs(m[k]-mm[k])>(0.5 if k not in('win_share','hold_avg') else 0.005): mis.append(f"{k} {round(m[k],2)} vs {mm[k]}")
fd=None
if mis:
    A=M['trades']
    for a,b in zip(tr,A):
        if a[:5]!=tuple(b[:5]): fd=f"mine {a[:5]} analyst {b[:5]}";break
bd={}
for t in tr: bd[t[1]]=bd.get(t[1],0)+t[6]*10000
v=np.array([bd.get(d,0.0) for d in test]); rng=np.random.default_rng(9081)
bs=np.array([v[rng.integers(0,len(v),len(v))].sum() for _ in range(1000)])
nc=sum((t[4]/t[2]-1)*10000 for t in tr)
dc=met(sim(2.0))['won_total']
mo={}
for t in tr: mo[t[1][:7]]=mo.get(t[1][:7],0)+t[6]*10000
months=[f"2026-{i:02d}" for i in range(1,13)]
ms=[mo.get(x,0.0) for x in months]; w=int(np.argmin(ms))
out=dict(id=81,ko=S['ko'],n=m['n'],won_total=round(m['won_total'],1),won_avg=round(m['won_avg'],1),win_share=round(m['win_share'],4),hold_avg=round(m['hold_avg'],2),first_total=round(m['first_total'],1),second_total=round(m['second_total'],1),mdd=round(m['mdd'],1),mismatch=mis,first_diff=fd,boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=round(float((bs>0).mean()),3),no_cost_total=round(nc,1),double_cost_total=round(dc,1),months_pos=f"{sum(x>0 for x in ms)}/12",worst_month=[months[w],round(ms[w],1)],luck="",note_ko="")
json.dump(out,open(H+'/out/s081.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
