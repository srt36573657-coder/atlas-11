import pandas as pd, numpy as np, json, hashlib
H='.'
NNN=28
S=json.load(open(f'{H}/strategies.json'))['items'][NNN-1]
df=pd.read_csv(f'{H}/table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
by={d:g.set_index('code') for d,g in df.groupby('date')}
AFTER=S['exit']['after']
def sc(code,d): return int(hashlib.md5(f"{code}{d}".encode()).hexdigest()[:8],16)
def run(fee=0.00015,tax_mult=1.0):
    held={}; trades=[]
    def sell(code,d,px,why):
        b=held.pop(code)
        tax=(0.0015 if d<'2026-01-01' else 0.0020)*tax_mult
        net=px*(1-fee-tax)/(b[1]*(1+fee))-1
        trades.append([code,b[0],b[1],d,px,why,net,idx[d]-idx[b[0]]])
    for d in test:
        g=by[d]
        for c in sorted(held):
            if c in g.index and idx[d]-idx[held[c][0]]>=AFTER:
                p=g.at[c,'t0900']
                if p==p: sell(c,d,p,'time')
        # buy at t1500
        free=10-len(held)
        if free>0:
            cand=[(sc(c,d),c) for c in g.index if c not in held and g.at[c,'t1500']>0]
            cand.sort()
            for _,c in cand[:min(10,free)]:
                held[c]=(d,float(g.at[c,'t1500']))
    for c in sorted(held):
        sub=df[(df.code==c)&(df.date<=test[-1])&(df.date>=test[0])]
        sell(c,sub.date.iloc[-1],float(sub.t1530.iloc[-1]),'end')
    return trades
tr=run()
def metrics(tr):
    won=np.array([t[6]*10000 for t in tr])
    return won
won=metrics(tr)
n=len(tr)
half='2026-06-26'
first=sum(w for t,w in zip(tr,won) if t[1]<half); second=won.sum()-first
sd={}
for t,w in zip(tr,won): sd[t[3]]=sd.get(t[3],0)+w
cum=0;peak=0;mdd=0
for d in test:
    cum+=sd.get(d,0);peak=max(peak,cum);mdd=min(mdd,cum-peak)
bd={d:0.0 for d in test}
for t,w in zip(tr,won): bd[t[1]]=bd.get(t[1],0)+w
arr=np.array([bd[d] for d in test])
rng=np.random.default_rng(9000+NNN)
bs=np.array([arr[rng.integers(0,len(arr),len(arr))].sum() for _ in range(1000)])
nc=run(fee=0,tax_mult=0); dc=run(fee=0.0003,tax_mult=2)
nct=sum(t[6] for t in nc)*10000; dct=sum(t[6] for t in dc)*10000
ms={}
for t,w in zip(tr,won): ms[t[1][:7]]=ms.get(t[1][:7],0)+w
months=[f'2026-{m:02d}' for m in range(1,13)]
mv=[ms.get(m,0) for m in months]
wm=min(range(12),key=lambda i:mv[i])
M=json.load(open('main/m028.json')); mm=M['metrics']
mine=dict(n=n,won_total=won.sum(),won_avg=won.mean(),win_share=float((won>0).mean()),hold_avg=float(np.mean([t[7] for t in tr])),first_total=first,second_total=second,mdd=mdd)
mis=[]
if n!=mm['n']: mis.append(f"n {n} vs {mm['n']}")
for k in mine:
    if k!='n' and abs(mine[k]-mm[k])>(0.5 if k not in('win_share','hold_avg') else 0.005): mis.append(f"{k} {mine[k]:.2f} vs {mm[k]}")
fd=None
if mis:
    a=[(t[0],t[1],t[2],t[3],t[4]) for t in tr]; b=[(t[0],t[1],t[2],t[3],t[4]) for t in M['trades']]
    for x,y in zip(sorted(a,key=lambda z:(z[1],z[0])),sorted(b,key=lambda z:(z[1],z[0]))):
        if x!=y: fd=f"mine {x} vs analyst {y}";break
out=dict(id=NNN,ko=S['ko'],n=n,won_total=round(float(won.sum()),1),won_avg=round(float(won.mean()),1),win_share=round(mine['win_share'],4),hold_avg=round(mine['hold_avg'],2),first_total=round(float(first),1),second_total=round(float(second),1),mdd=round(float(mdd),1),mismatch=mis,first_diff=fd,boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=round(float((bs>0).mean()),3),no_cost_total=round(float(nct),1),double_cost_total=round(float(dct),1),months_pos=f"{sum(v>0 for v in mv)}/12",worst_month=[months[wm],round(float(mv[wm]),1)],
luck="",note_ko="")
json.dump(out,open('out/s028.json','w'),ensure_ascii=False,indent=1)
print(json.dumps(out,ensure_ascii=False,indent=1))
