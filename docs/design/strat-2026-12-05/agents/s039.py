import pandas as pd, numpy as np, json, hashlib
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents'
NNN=39
R=json.load(open(H+'/strategies.json'))['items'][NNN-1]
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
rows={d:g.set_index('code') for d,g in df.groupby('date')}
def sim(feem=1.0):
    fee=0.00015*feem
    held={}  # code -> dict
    trades=[]
    def sell(c,d,px,why):
        p=held.pop(c); tax=(0.0015 if d<'2026-01-01' else 0.0020)*feem
        net=px*(1-fee-tax)/(p['buy']*(1+fee))-1
        trades.append([c,p['bd'],p['buy'],d,px,why,net,idx[d]-idx[p['bd']]])
    ex=R['exit']
    for d in test:
        g=rows.get(d)
        if g is None: continue
        for c in sorted(held):
            if c not in g.index: continue
            p=held[c]; r=g.loc[c]
            if p['flag']: sell(c,d,r.t0900,'trail')
            elif ex['at']=='open' and idx[d]-idx[p['bd']]>=ex['after']: sell(c,d,r.t0900,'time')
        # entry t1500
        free=10-len(held)
        if free>0:
            cand=g[(g.t1500>0)]
            cand=[c for c in cand.index if c not in held]
            sc=sorted((int(hashlib.md5(f"{c}{d}".encode()).hexdigest()[:8],16),c) for c in cand)
            for s,c in sc[:min(10,free)]:
                held[c]=dict(buy=float(g.loc[c,'t1500']),bd=d,peak=float(g.loc[c,'t1500']),flag=False)
        for c in sorted(held):
            if c not in g.index: continue
            p=held[c]; cl=g.loc[c,'t1530']
            if ex['trail']:
                p['peak']=max(p['peak'],cl)
                if cl<=p['peak']*(1-ex['trail']): p['flag']=True
    last={}
    for d in test:
        for c,r in rows[d].iterrows(): last[c]=(d,r.t1530)
    for c in sorted(held): sell(c,last[c][0] if False else test[-1],last[c][1],'end')
    return trades
def summ(tr):
    won=np.array([t[6]*10000 for t in tr])
    return won
T=sim()
won=summ(T)
n=len(T)
bd=pd.Series(won).groupby([t[1] for t in T]).sum().reindex(test,fill_value=0).values
sd=pd.Series(won).groupby([t[3] for t in T]).sum().reindex(test,fill_value=0).values
cs=np.cumsum(sd); pk=np.maximum.accumulate(np.concatenate([[0],cs]))[1:]
mdd=float((cs-pk).min())
first=sum(w for w,t in zip(won,T) if t[1]<'2026-06-26'); second=won.sum()-first
rng=np.random.default_rng(9000+NNN)
b=np.array([bd[rng.integers(0,len(bd),len(bd))].sum() for _ in range(1000)])
nc=sum(t[6]*10000 for t in T)
# no cost total
nocost=sum((t[4]/t[2]-1)*10000 for t in T)
dbl=summ(sim(2.0)).sum()
mo={}
for w,t in zip(won,T): mo[t[1][:7]]=mo.get(t[1][:7],0)+w
months=[f"2026-{m:02d}" for m in range(1,13)]
mp=sum(1 for m in months if mo.get(m,0)>0); worst=min(months,key=lambda m:mo.get(m,0))
M=json.load(open(H+'/main/m039.json'))
mm=M['metrics']
mine=dict(n=n,won_total=won.sum(),won_avg=won.mean(),win_share=(won>0).mean(),hold_avg=np.mean([t[7] for t in T]),first_total=first,second_total=second,mdd=mdd)
mis=[]
for k,v in mine.items():
    a=mm[k]
    tol=0.5 if k in('won_total','first_total','second_total','mdd','won_avg') else 0.01
    if abs(v-a)>tol: mis.append(f"{k}: mine {v:.2f} vs analyst {a}")
fd=None
AT=M['trades']
if len(AT)!=n or any(a[0]!=t[0] or a[1]!=t[1] or a[3]!=t[3] or abs(a[4]-t[4])>1e-6 for a,t in zip(AT,T)):
    sa=lambda x:sorted(x,key=lambda t:(t[1],t[0]))
    for a,t in zip(sa(AT),sa(T)):
        if a[0]!=t[0] or a[1]!=t[1] or a[3]!=t[3] or abs(a[4]-t[4])>1e-6: fd=f"analyst {a[:6]} vs mine {t[:6]}";break
    if fd is None: fd="trade count differs"
out=dict(id=NNN,ko=R['ko'],n=n,won_total=round(won.sum(),1),won_avg=round(won.mean(),1),win_share=round((won>0).mean(),4),hold_avg=round(mine['hold_avg'],2),first_total=round(first,1),second_total=round(second,1),mdd=round(mdd,1),mismatch=mis,first_diff=fd,boot_lo=round(float(np.percentile(b,2.5)),1),boot_hi=round(float(np.percentile(b,97.5)),1),boot_pos=round(float((b>0).mean()),3),no_cost_total=round(nocost,1),double_cost_total=round(float(dbl),1),months_pos=f"{mp}/12",worst_month=[worst,round(mo.get(worst,0),1)])
print(out)
json.dump(out,open(H+'/out/s039.json','w'),ensure_ascii=False)
