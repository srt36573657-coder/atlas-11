import pandas as pd, numpy as np, json, hashlib
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents/'
NNN=99
it=json.load(open(H+'strategies.json'))['items'][NNN-1]
m=json.load(open(H+'main/m099.json'))
df=pd.read_csv(H+'table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if d>='2026-01-09']
by={d:g.set_index('code') for d,g in df.groupby('date')}
def run(feemul=1.0,taxmul=1.0,nocost=False):
    held={}; trades=[]
    def net(b,s,sd):
        if nocost: return s/b-1
        fee=0.00015*feemul; tax=(0.0015 if sd<'2026-01-01' else 0.0020)*taxmul
        return s*(1-fee-tax)/(b*(1+fee))-1
    for d in test:
        g=by[d]
        for c in sorted(held):
            if c in g.index:
                b,bd=held[c]
                if idx[d]-idx[bd]>=3:
                    p=g.at[c,'t0900']
                    if p>0:
                        trades.append((c,bd,b,d,p,'time',net(b,p,d),idx[d]-idx[bd])); del held[c]
        free=10-len(held)
        if free>0:
            cand=g[(g.t1500>0)&(g.capRank<=100)&g.s_ret5.notna()]
            cand=cand[~cand.index.isin(held)]
            cand=cand.reset_index().sort_values(['s_ret5','code'])
            for _,r in cand.head(min(10,free)).iterrows():
                held[r.code]=(r.t1500,d)
    last=test[-1]
    for c,(b,bd) in sorted(held.items()):
        sub=df[(df.code==c)&(df.date<=last)].sort_values('date').iloc[-1]
        trades.append((c,bd,b,sub.date,sub.t1530,'end',net(b,sub.t1530,sub.date),idx[sub.date]-idx[bd]))
    return trades
def met(tr):
    won=np.array([t[6]*10000 for t in tr])
    r={'n':len(tr),'won_total':won.sum(),'won_avg':won.mean(),'win_share':(won>0).mean(),'hold_avg':np.mean([t[7] for t in tr])}
    r['first_total']=sum(w for w,t in zip(won,tr) if t[1]<'2026-06-26')
    r['second_total']=sum(w for w,t in zip(won,tr) if t[1]>='2026-06-26')
    ds={d:0.0 for d in test}
    for w,t in zip(won,tr): ds[t[3]]=ds.get(t[3],0)+w
    cs=0;pk=0;mdd=0
    for d in test:
        cs+=ds[d];pk=max(pk,cs);mdd=min(mdd,cs-pk)
    r['mdd']=mdd
    return r,won
tr=run(); r,won=met(tr)
mm=m['metrics']
mis=[]
for k in ['n','won_total','won_avg','win_share','hold_avg','first_total','second_total','mdd']:
    tol=0 if k=='n' else 0.5
    if k in('win_share','hold_avg','won_avg'): tol=0.01 if k!='won_avg' else 0.5
    if abs(r[k]-mm[k])>tol: mis.append(f"{k}: mine {r[k]:.2f} vs analyst {mm[k]:.2f}")
fd=None
if mis:
    A=m['trades']; key=lambda t:(t[1],t[0])
    a=sorted(A,key=key); b=sorted(tr,key=key)
    for x,y in zip(a,b):
        if x[0]!=y[0] or x[1]!=y[1] or x[3]!=y[3] or abs(x[2]-y[2])>1e-6 or abs(x[4]-y[4])>1e-6:
            fd=f"analyst {x[:5]} vs mine {y[:5]}";break
bd={d:0.0 for d in test}
for w,t in zip(won,tr): bd[t[1]]+=w
v=np.array([bd[d] for d in test]); rng=np.random.default_rng(9000+NNN)
s=np.array([v[rng.integers(0,len(v),len(v))].sum() for _ in range(1000)])
nc=sum(t[6] for t in run(nocost=True))*10000
dc=sum(t[6] for t in run(2,2))*10000
mo={}
for w,t in zip(won,tr): mo[t[1][:7]]=mo.get(t[1][:7],0)+w
months=[f"2026-{i:02d}" for i in range(1,13)]
vals=[mo.get(x,0.0) for x in months]
pos=sum(1 for x in vals if x>0); wi=int(np.argmin(vals))
out=dict(id=NNN,ko=it['ko'],n=r['n'],won_total=round(r['won_total'],1),won_avg=round(r['won_avg'],1),win_share=round(r['win_share'],4),hold_avg=round(r['hold_avg'],2),first_total=round(r['first_total'],1),second_total=round(r['second_total'],1),mdd=round(r['mdd'],1),mismatch=mis,first_diff=fd,boot_lo=round(float(np.percentile(s,2.5)),1),boot_hi=round(float(np.percentile(s,97.5)),1),boot_pos=round(float((s>0).mean()),3),no_cost_total=round(nc,1),double_cost_total=round(dc,1),months_pos=f"{pos}/12",worst_month=[months[wi],round(vals[wi],1)])
json.dump(out,open(H+'out/s099.json','w'),ensure_ascii=False)
print(out, r)
