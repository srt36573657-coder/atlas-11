import pandas as pd, numpy as np, json, hashlib
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents/'
NNN=35
df=pd.read_csv(H+'table.csv.gz',dtype={'code':str})
rule=json.load(open(H+'strategies.json'))['items'][NNN-1]
dates=sorted(df['date'].unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
byday={d:g.set_index('code') for d,g in df.groupby('date')}
ex=rule['exit']; STOP=ex['stop']; TGT=ex['target']; AFTER=ex['after']
def sim(fee=0.00015,taxmul=1.0,feemul=1.0):
    fee=fee*feemul
    held={}; trades=[]
    def sell(c,d,px,why):
        b=held.pop(c)
        tax=(0.0015 if d<'2026-01-01' else 0.0020)*taxmul
        net=px*(1-fee-tax)/(b['p']*(1+fee))-1
        trades.append([c,b['d'],b['p'],d,px,why,net,idx[d]-idx[b['d']]])
    for d in test:
        r=byday[d]
        for c in sorted(held):
            if c not in r.index: continue
            row=r.loc[c]; b=held[c]
            if idx[d]-idx[b['d']]>=AFTER: sell(c,d,row['t0900'],'time')
            elif b['d']<d:
                if row['t0900']<=b['p']*(1-STOP): sell(c,d,row['t0900'],'stop_gap')
                elif row['t0900']>=b['p']*(1+TGT): sell(c,d,row['t0900'],'target_gap')
        for c in sorted(held):
            if c not in r.index: continue
            row=r.loc[c]; b=held[c]
            if b['d']<d:
                if row['dlo']<=b['p']*(1-STOP): sell(c,d,b['p']*(1-STOP),'stop')
                elif row['dhi']>=b['p']*(1+TGT): sell(c,d,b['p']*(1+TGT),'target')
        free=10-len(held)
        if free>0:
            cand=[(int(hashlib.md5(f"{c}{d}".encode()).hexdigest()[:8],16),c) for c,p in r['t1500'].items() if p>0 and c not in held]
            cand.sort()
            for s,c in cand[:free]: held[c]={'d':d,'p':r.loc[c,'t1500']}
    last=df[df.date<='2026-12-04'].sort_values('date').groupby('code').tail(1).set_index('code')
    for c in sorted(held): sell(c,last.loc[c,'date'],last.loc[c,'t1530'],'end')
    return trades
def metrics(tr):
    won=np.array([t[6]*10000 for t in tr])
    n=len(tr)
    f=sum(w for w,t in zip(won,tr) if t[1]<'2026-06-26'); s=sum(w for w,t in zip(won,tr) if t[1]>='2026-06-26')
    ds=pd.Series(0.0,index=test)
    for w,t in zip(won,tr):
        if t[3] in ds.index: ds[t[3]]+=w
    cs=np.cumsum(ds.values); pk=np.maximum.accumulate(np.concatenate([[0],cs]))[1:]
    return dict(n=n,won_total=round(won.sum(),1),won_avg=round(won.mean(),2),win_share=round((won>0).mean(),4),
        hold_avg=round(np.mean([t[7] for t in tr]),2),first_total=round(f,1),second_total=round(s,1),mdd=round((cs-pk).min(),1)),won
tr=sim(); m,won=metrics(tr)
an=json.load(open(H+'main/m035.json')); am=an['metrics']
mis=[]
for k in ['n','won_total','won_avg','win_share','hold_avg','first_total','second_total','mdd']:
    tol=0 if k=='n' else (0.5 if 'tot' in k or k=='mdd' else 0.01)
    if abs(m[k]-am[k])>tol: mis.append(f"{k}: mine {m[k]} vs {am[k]}")
fd=None
at=an['trades']
for a,b in zip(tr,at):
    if a[:6]!=b[:6] and (a[0],a[1],a[3],a[5])!=(b[0],b[1],b[3],b[5]) or abs(a[4]-b[4])>1e-6:
        fd=f"mine {a[:6]} vs analyst {b[:6]}"; break
if fd is None and len(tr)!=len(at): fd='length differs'
bd=pd.Series(0.0,index=test)
for w,t in zip(won,tr):
    if t[1] in bd.index: bd[t[1]]+=w
rng=np.random.default_rng(9000+NNN); v=bd.values
bs=np.array([v[rng.integers(0,len(v),len(v))].sum() for _ in range(1000)])
nc=sum(t[4]/t[2]-1 for t in tr)*10000
dc=sum(t['net'] for t in [dict(net=x[6]) for x in sim(feemul=2,taxmul=2)])*10000
ms=pd.Series(0.0,index=[f"2026-{i:02d}" for i in range(1,13)])
for w,t in zip(won,tr): ms[t[1][:7]]+=w
res=dict(id=NNN,ko=rule['ko'],**m,mismatch=mis,first_diff=fd,boot_lo=round(np.percentile(bs,2.5),1),boot_hi=round(np.percentile(bs,97.5),1),boot_pos=float((bs>0).mean()),
 no_cost_total=round(nc,1),double_cost_total=round(dc,1),months_pos=f"{int((ms>0).sum())}/12",worst_month=[ms.idxmin(),round(ms.min(),1)])
json.dump(res,open(H+'out/s035.json','w'),ensure_ascii=False)
print(json.dumps(res,ensure_ascii=False))
