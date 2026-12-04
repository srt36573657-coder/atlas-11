import pandas as pd, numpy as np, json, hashlib
H='.'
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
rows={d:g.set_index('code') for d,g in df.groupby('date')}
def run(feem=1,taxm=1):
    held={}; trades=[]
    def sell(c,d,px,why):
        b=held.pop(c); fee=0.00015*feem; tax=(0.0015 if d<'2026-01-01' else 0.0020)*taxm
        trades.append([c,b[0],b[1],d,px,why,px*(1-fee-tax)/(b[1]*(1+fee))-1,idx[d]-idx[b[0]]])
    for d in test:
        r=rows[d]
        for c in sorted(held):
            if c in r.index and idx[d]-idx[held[c][0]]>=1:
                sell(c,d,float(r.at[c,'t0900']),'time')
        free=10-len(held)
        if free>0:
            cand=r[(r.t1200>0)&(~r.index.isin(list(held)))]
            sc=sorted((int(hashlib.md5(f"{c}{d}".encode()).hexdigest()[:8],16),c) for c in cand.index)
            for _,c in sc[:free]: held[c]=(d,float(cand.at[c,'t1200']))
    for c in sorted(held):
        sub=df[(df.code==c)&(df.date<='2026-12-04')]
        sell(c,sub.date.iloc[-1] if False else sub.sort_values('date').date.iloc[-1],float(sub.sort_values('date').t1530.iloc[-1]),'end')
    return trades
def met(tr):
    w=np.array([t[6]*10000 for t in tr]); 
    day={d:0.0 for d in test}
    for t in tr: day[t[3]]+=t[6]*10000
    cs=np.cumsum([day[d] for d in test]); mdd=float((cs-np.maximum.accumulate(np.maximum(cs,0))).min())
    f=sum(t[6]*10000 for t in tr if t[1]<'2026-06-26'); 
    return dict(n=len(tr),won_total=round(w.sum(),1),won_avg=round(w.mean(),1),win_share=round(float((w>0).mean()),4),hold_avg=round(float(np.mean([t[7] for t in tr])),3),first_total=round(f,1),second_total=round(w.sum()-f,1),mdd=round(mdd,1))
tr=run(); m=met(tr)
mine=json.load(open(H+'/main/m042.json')); am=mine['metrics']
mis=[f"{k}: mine {m[k]} vs {am[k]}" for k in m if abs(m[k]-am[k])>(0 if k=='n' else 0.5) and k not in('win_share','hold_avg')]
for k in('win_share','hold_avg'):
    if abs(m[k]-am[k])>0.0006: mis.append(f"{k}: mine {m[k]} vs {am[k]}")
fd=None
at=mine['trades']
for a,b in zip(tr,at):
    if [a[0],a[1],a[3],a[5]]!=[b[0],b[1],b[3],b[5]] or abs(a[2]-b[2])>1e-6 or abs(a[4]-b[4])>1e-6:
        fd=f"mine {a[:6]} vs analyst {b[:6]}"; break
if fd is None and len(tr)!=len(at): fd='length differs'
bd={d:0.0 for d in test}
for t in tr: bd[t[1]]+=t[6]*10000
v=np.array([bd[d] for d in test]); rng=np.random.default_rng(9042)
bs=np.array([v[rng.integers(0,len(v),len(v))].sum() for _ in range(1000)])
nc=sum(t[6] for t in run(0,0))*10000; dc=sum(t[6] for t in run(2,2))*10000
mo={}
for t in tr: mo[t[1][:7]]=mo.get(t[1][:7],0)+t[6]*10000
months=[f"2026-{i:02d}" for i in range(1,13)]
pos=sum(1 for k in months if mo.get(k,0)>0); wm=min(((k,round(mo.get(k,0),1)) for k in months),key=lambda x:x[1])
out=dict(id=42,ko=json.load(open(H+'/strategies.json'))['items'][41]['ko'],**m,mismatch=mis,first_diff=fd,boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=round(float((bs>0).mean()),3),no_cost_total=round(nc,1),double_cost_total=round(dc,1),months_pos=f"{pos}/12",worst_month=list(wm),
 luck="With a bootstrap interval spanning zero, a strongly positive first half undone by a negative second half, and 100 rules tried, this profit is most likely luck.",
 note_ko="이 규칙은 아무 회사나 열두 시에 사서 다음 날 아침 아홉 시에 팔았다. 전반기에는 벌었지만 후반기에는 잃어서 한 해 이익은 믿기 어렵다.")
json.dump(out,open(H+'/out/s042.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
