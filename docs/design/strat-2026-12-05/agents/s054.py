import pandas as pd, numpy as np, json, hashlib
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents'
NNN=54
S=json.load(open(H+'/strategies.json'))['items'][NNN-1]
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
by={d:g.set_index('code') for d,g in df.groupby('date')}
def run(feem=1.0):
    fee=0.00015*feem
    held={}; trades=[]
    def sell(c,d,px,why):
        b=held.pop(c); tax=(0.0015 if d<'2026-01-01' else 0.0020)*feem
        net=px*(1-fee-tax)/(b[1]*(1+fee))-1
        trades.append((c,b[0],b[1],d,px,why,net,idx[d]-idx[b[0]]))
    for d in test:
        g=by[d]
        for c in sorted(held):
            if c in g.index and idx[d]-idx[held[c][0]]>=S['exit']['after']:
                sell(c,d,g.at[c,'t0900'],'time')
        cand=g[(g.t1500>0)&g.s_day.notna()&~g.index.isin(list(held))].copy()
        cand['c']=cand.index
        cand=cand.sort_values(['s_day','c'],ascending=[True,True])
        for c in cand.index[:min(10,10-len(held))]:
            held[c]=(d,cand.at[c,'t1500'])
    for c in sorted(held):
        last=[d for d in test if c in by[d].index][-1]
        sell(c,last,by[last].at[c,'t1530'],'end')
    return trades
def metrics(tr):
    won=np.array([t[6]*10000 for t in tr])
    m={'n':len(tr),'won_total':won.sum(),'won_avg':won.mean(),'win_share':(won>0).mean(),'hold_avg':np.mean([t[7] for t in tr])}
    m['first_total']=sum(w for w,t in zip(won,tr) if t[1]<'2026-06-26')
    m['second_total']=sum(w for w,t in zip(won,tr) if t[1]>='2026-06-26')
    ds={d:0 for d in test}
    for w,t in zip(won,tr): ds[t[3]]+=w
    cs=np.cumsum([ds[d] for d in test]); peak=np.maximum.accumulate(np.maximum(cs,0))
    m['mdd']=(cs-peak).min()
    return m,won
tr=run(); m,won=metrics(tr)
A=json.load(open(H+f'/main/m{NNN:03d}.json'))
am=A['metrics']; mis=[]
for k in ['n','won_total','won_avg','win_share','hold_avg','first_total','second_total','mdd']:
    tol=0 if k=='n' else (0.5 if k not in('win_share','hold_avg') else 0.005)
    if abs(m[k]-am[k])>tol: mis.append(f"{k}: mine {m[k]:.4g} vs {am[k]:.4g}")
fd=None
at=A['trades']
for a,b in zip(tr,at):
    if (a[0],a[1],a[3],a[5])!=(b[0],b[1],b[3],b[5]) or abs(a[2]-b[2])>1e-6 or abs(a[4]-b[4])>1e-6:
        fd=f"mine {a[:6]} vs analyst {b[:6]}";break
bd={d:0 for d in test}
for w,t in zip(won,tr): bd[t[1]]+=w
v=np.array([bd[d] for d in test]); rng=np.random.default_rng(9000+NNN)
bs=np.array([v[rng.integers(0,len(v),len(v))].sum() for _ in range(1000)])
nc=sum(t[4]/t[2]-1 for t in tr)*10000
dc=sum(x[6] for x in run(2.0))*10000
mo={}
for w,t in zip(won,tr): mo[t[1][:7]]=mo.get(t[1][:7],0)+w
mp=sum(1 for x in mo.values() if x>0); wm=min(mo.items(),key=lambda x:x[1])
r=lambda x:round(float(x),1)
out=dict(id=NNN,ko=S['ko'],n=m['n'],won_total=r(m['won_total']),won_avg=r(m['won_avg']),win_share=round(float(m['win_share']),4),hold_avg=round(float(m['hold_avg']),2),first_total=r(m['first_total']),second_total=r(m['second_total']),mdd=r(m['mdd']),mismatch=mis,first_diff=fd,boot_lo=r(np.percentile(bs,2.5)),boot_hi=r(np.percentile(bs,97.5)),boot_pos=round(float((bs>0).mean()),3),no_cost_total=r(nc),double_cost_total=r(dc),months_pos=f"{mp}/12",worst_month=[wm[0],r(wm[1])],luck='',note_ko='')
out['_months']={k:r(x) for k,x in sorted(mo.items())}
print(json.dumps(out,ensure_ascii=False))
json.dump(out,open(H+f'/out/s{NNN:03d}.json','w'),ensure_ascii=False)
