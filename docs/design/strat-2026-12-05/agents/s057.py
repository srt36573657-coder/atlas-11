import pandas as pd, numpy as np, json, hashlib
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents'
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
g={d:x.set_index('code') for d,x in df.groupby('date')}
def run(feemul=1.0):
    held={}; trades=[]
    def net(b,s,d):
        fee=0.00015*feemul; tax=(0.0015 if d<'2026-01-01' else 0.0020)*feemul
        return s*(1-fee-tax)/(b*(1+fee))-1
    for d in test:
        x=g[d]
        for c in sorted(held):
            if c in x.index:
                bd,bp=held[c]
                if idx[d]-idx[bd]>=5 and x.at[c,'t0900']>0:
                    trades.append((c,bd,bp,d,float(x.at[c,'t0900']),'time',net(bp,x.at[c,'t0900'],d),idx[d]-idx[bd])); del held[c]
        free=10-len(held)
        if free>0:
            cand=x[(x.t1500>0)&x.s_ret20.notna()&(~x.index.isin(list(held)))]
            cand=cand.reset_index().sort_values(['s_ret20','code'],ascending=[False,True])
            for _,r in cand.head(free).iterrows(): held[r.code]=(d,float(r.t1500))
    last=test[-1]
    for c in sorted(held):
        bd,bp=held[c]
        sub=df[(df.code==c)&(df.date<=last)&(df.date>=bd)].sort_values('date')
        sd=sub.date.iloc[-1]; sp=float(sub.t1530.iloc[-1])
        trades.append((c,bd,bp,sd,sp,'end',net(bp,sp,sd),idx[sd]-idx[bd]))
    return trades
tr=run(); T=pd.DataFrame(tr,columns=['c','bd','bp','sd','sp','why','net','hold']); T['won']=T.net*10000
def met(T):
    f=T[T.bd<'2026-06-26']; s=T[T.bd>='2026-06-26']
    daily=T.groupby('sd').won.sum().reindex(test,fill_value=0); cs=daily.cumsum().values
    mdd=float(np.min(cs-np.maximum.accumulate(np.concatenate([[0],cs]))[1:]))
    return dict(n=len(T),won_total=round(T.won.sum(),1),won_avg=round(T.won.mean(),2),win_share=round((T.net>0).mean(),4),hold_avg=round(T.hold.mean(),2),first_total=round(f.won.sum(),1),second_total=round(s.won.sum(),1),mdd=round(mdd,1))
m=met(T)
a=json.load(open(H+'/main/m057.json')); am=a['metrics']
mis=[]
for k in m:
    if k=='n':
        if m[k]!=am[k]: mis.append(f"n {m[k]} vs {am[k]}")
    elif abs(m[k]-am[k])>0.5 and k not in('win_share','hold_avg','won_avg'): mis.append(f"{k} {m[k]} vs {am[k]}")
    elif k=='won_avg' and abs(m[k]-am[k])>0.5: mis.append(f"{k} {m[k]} vs {am[k]}")
    elif k=='hold_avg' and abs(m[k]-am[k])>0.5: mis.append(f"{k} {m[k]} vs {am[k]}")
    elif k=='win_share' and abs(m[k]-am[k])>0.005: mis.append(f"{k} {m[k]} vs {am[k]}")
fd=None
at=a['trades']
if mis:
    for i,(r,q) in enumerate(zip(tr,at)):
        if (r[0],r[1],r[3])!=(q[0],q[1],q[3]) or abs(r[2]-q[2])>1e-6 or abs(r[4]-q[4])>1e-6:
            fd=f"trade {i}: mine {r[:5]} vs analyst {q[:5]}";break
bd=T.groupby('bd').won.sum().reindex(test,fill_value=0).values
rng=np.random.default_rng(9057)
bs=np.array([rng.choice(bd,len(bd)).sum() for _ in range(1000)])
nc=T.assign(n2=[ (r.sp/r.bp-1) for r in T.itertuples()]).n2.sum()*10000
T2=pd.DataFrame(run(2.0),columns=T.columns[:8]); dc=T2.net.sum()*10000
T['m']=T.bd.str[:7]; ms=T.groupby('m').won.sum().reindex([f'2026-{i:02d}' for i in range(1,13)],fill_value=0)
out=dict(id=57,ko='20장날 많이 오른 · 5장날 뒤 9시',**m,mismatch=mis,first_diff=fd,boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=round(float((bs>0).mean()),3),no_cost_total=round(float(nc),1),double_cost_total=round(float(dc),1),months_pos=f"{int((ms>0).sum())}/12",worst_month=[ms.idxmin(),round(float(ms.min()),1)])
json.dump(out,open(H+'/out/s057.json','w'),ensure_ascii=False)
print(out)
