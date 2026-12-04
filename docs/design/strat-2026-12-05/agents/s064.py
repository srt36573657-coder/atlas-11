import pandas as pd, numpy as np, json
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents/'
df=pd.read_csv(H+'table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if d>='2026-01-09']
by={d:g.set_index('code') for d,g in df.groupby('date')}
def sim(cm=1.0):
    held={}; trades=[]
    def sell(c,d,px,why):
        b=held.pop(c); fee=0.00015*cm; tax=(0.0015 if d<'2026-01-01' else 0.0020)*cm
        net=px*(1-fee-tax)/(b[1]*(1+fee))-1
        trades.append((c,b[0],b[1],d,px,why,net,idx[d]-idx[b[0]]))
    for d in test:
        g=by[d]
        for c in sorted(held):
            if c in g.index and idx[d]-idx[held[c][0]]>=1: sell(c,d,g.at[c,'t0900'],'time')
        slots=10-len(held)
        if slots>0:
            x=g[(g.t1500>0)&(g.s_volr>=2)&(g.s_day>0)&g.s_volr.notna()]
            x=x[~x.index.isin(list(held))].reset_index()
            x=x.sort_values(['s_volr','code'],ascending=[False,True]).head(min(10,slots))
            for _,r in x.iterrows(): held[r.code]=(d,r.t1500)
    for c in sorted(held):
        last=[d for d in test if c in by[d].index and by[d].at[c,'t1530']>0][-1]
        sell(c,last,by[last].at[c,'t1530'],'end')
    return trades
def stats(tr):
    won=np.array([t[6]*10000 for t in tr]); n=len(tr)
    f=sum(w for t,w in zip(tr,won) if t[1]<'2026-06-26'); 
    sd={d:0.0 for d in test}
    for t,w in zip(tr,won): sd[t[3]]+=w
    cs=np.cumsum([sd[d] for d in test]); pk=np.maximum.accumulate(np.concatenate([[0],cs]))[1:]
    return dict(n=n,won_total=won.sum(),won_avg=won.mean(),win_share=(won>0).mean(),hold_avg=np.mean([t[7] for t in tr]),first_total=f,second_total=won.sum()-f,mdd=(cs-pk).min())
tr=sim(); s=stats(tr)
m=json.load(open(H+'main/m064.json')); mm=m['metrics']
mis=[k for k in s if (k=='n' and s[k]!=mm[k]) or (k!='n' and abs(s[k]-mm[k])>(0.5 if k not in('win_share','hold_avg') else 0.005))]
fd=None
at=m['trades']
for a,b in zip(tr,at):
    if (a[0],a[1],a[3])!=(b[0],b[1],b[3]) or abs(a[2]-b[2])>1e-6 or abs(a[4]-b[4])>1e-6:
        fd=f"mine {a[:5]} vs analyst {b[:5]}"; break
if fd is None and len(tr)!=len(at): fd='length differs'
bd={d:0.0 for d in test}
for t in tr: bd[t[1]]+=t[6]*10000
v=np.array([bd[d] for d in test]); rng=np.random.default_rng(9064)
bs=np.array([v[rng.integers(0,len(v),len(v))].sum() for _ in range(1000)])
nc=sum((t[4]/t[2]-1)*10000 for t in tr); dc=stats(sim(2.0))['won_total']
mo={}
for t in tr: mo[t[1][:7]]=mo.get(t[1][:7],0)+t[6]*10000
months=[f'2026-{i:02d}' for i in range(1,13)]
pos=sum(1 for k in months if mo.get(k,0)>0); wm=min(months,key=lambda k:mo.get(k,0))
r=lambda x:round(float(x),1)
out=dict(id=64,ko='거래가 몰리고 오른 · 다음 날 9시',n=s['n'],won_total=r(s['won_total']),won_avg=round(s['won_avg'],2),win_share=round(s['win_share'],4),hold_avg=round(s['hold_avg'],2),first_total=r(s['first_total']),second_total=r(s['second_total']),mdd=r(s['mdd']),mismatch=[f"{k}: mine {s[k]:.2f} vs {mm[k]}" for k in mis],first_diff=fd,boot_lo=r(np.percentile(bs,2.5)),boot_hi=r(np.percentile(bs,97.5)),boot_pos=float((bs>0).mean()),no_cost_total=r(nc),double_cost_total=r(dc),months_pos=f"{pos}/12",worst_month=[wm,r(mo.get(wm,0))],luck='',note_ko='')
json.dump(out,open(H+'out/s064.json','w'),ensure_ascii=False,indent=1)
print(json.dumps(out,ensure_ascii=False)); print({k:round(v) for k,v in mo.items()})
