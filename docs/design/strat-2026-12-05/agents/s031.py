import pandas as pd, numpy as np, json, hashlib
H='.'
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
rows={d:g.set_index('code') for d,g in df.groupby('date')}
def run(mult=1.0, costs=True):
    fee=0.00015*mult*(1 if costs else 0)
    held={}; trades=[]
    def tax(d): return (0.0015 if d<'2026-01-01' else 0.0020)*mult*(1 if costs else 0)
    def sell(c,d,p,why):
        b=held.pop(c); bd,bp=b
        net=p*(1-fee-tax(d))/(bp*(1+fee))-1
        trades.append((c,bd,bp,d,p,why,net,idx[d]-idx[bd]))
    for d in test:
        r=rows[d]
        for c in sorted(held):
            if c in r.index and idx[d]-idx[held[c][0]]>=20:
                sell(c,d,r.at[c,'t0900'],'time')
        cand=[]
        for c,x in r.iterrows():
            if x['t1500']>0 and c not in held:
                cand.append((int(hashlib.md5(f"{c}{d}".encode()).hexdigest()[:8],16),c))
        cand.sort()
        for s,c in cand[:min(10,10-len(held))]:
            held[c]=(d,r.at[c,'t1500'])
    last=test[-1]
    for c in sorted(held):
        sub=df[(df.code==c)&(df.date<=last)&(df.date>='2026-01-09')]
        sell(c,sub.date.iloc[-1],sub.t1530.iloc[-1],'end')
    return trades
T=run()
def met(T):
    won=np.array([t[6]*10000 for t in T])
    return won
w=met(T)
first=sum(t[6]*10000 for t in T if t[1]<'2026-06-26'); second=w.sum()-first
sd={d:0.0 for d in test}
for t in T: sd[t[3]]+=t[6]*10000
cs=np.cumsum([sd[d] for d in test]); peak=np.maximum.accumulate(np.maximum(cs,0)); mdd=float((cs-peak).min())
bd={d:0.0 for d in test}
for t in T: bd[t[1]]+=t[6]*10000
arr=np.array([bd[d] for d in test]); rng=np.random.default_rng(9031)
bs=np.array([arr[rng.integers(0,219,219)].sum() for _ in range(1000)])
nc=sum(t[6] for t in run(costs=False))*10000; dc=sum(t[6] for t in run(2.0))*10000
mon={}
for t in T: mon[t[1][:7]]=mon.get(t[1][:7],0)+t[6]*10000
months=[f"2026-{m:02d}" for m in range(1,13)]
mv=[mon.get(m,0.0) for m in months]
m=json.load(open('main/m031.json')); M=m['metrics']
res=dict(n=len(T),won_total=round(w.sum(),1),won_avg=round(w.mean(),1),win_share=round(float((w>0).mean()),4),hold_avg=round(float(np.mean([t[7] for t in T])),2),first_total=round(first,1),second_total=round(second,1),mdd=round(mdd,1))
mis=[]
for k,v in res.items():
    if k=='n':
        if v!=M[k]: mis.append(f"n {v} vs {M[k]}")
    elif abs(v-M[k])>0.5 and k not in('win_share','hold_avg'): mis.append(f"{k} {v} vs {M[k]}")
    elif k in('win_share','hold_avg') and abs(v-M[k])>0.005: mis.append(f"{k} {v} vs {M[k]}")
fd=None
A=m['trades']
for a,b in zip(sorted(A),sorted(T)):
    if a[0]!=b[0] or a[1]!=b[1] or a[3]!=b[3] or abs(a[2]-b[2])>1e-6 or abs(a[4]-b[4])>1e-6:
        fd=f"mine {b[:5]} vs analyst {a[:5]}";break
print(res,mis,fd,len(A))
out=dict(id=31,ko='아무거나 · 20장날 뒤 9시',**res,mismatch=mis,first_diff=fd,boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=round(float((bs>0).mean()),3),no_cost_total=round(nc,1),double_cost_total=round(dc,1),months_pos=f"{sum(v>0 for v in mv)}/12",worst_month=[months[int(np.argmin(mv))],round(min(mv),1)],
luck="",note_ko="")
json.dump(out,open('out/s031.json','w'),ensure_ascii=False)
print(out, mv)
