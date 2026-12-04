import pandas as pd, numpy as np, json, hashlib
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents/'
NNN=36
df=pd.read_csv(H+'table.csv.gz',dtype={'code':str})
rule=json.load(open(H+'strategies.json'))['items'][NNN-1]
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if d>='2026-01-09']
rows={d:g.set_index('code') for d,g in df.groupby('date')}
def run(feem=1.0):
    fee=0.00015*feem
    held={}; trades=[]
    def sell(c,d,px,why):
        b=held.pop(c); tax=(0.0015 if d<'2026-01-01' else 0.0020)*feem
        net=px*(1-fee-tax)/(b['p']*(1+fee))-1
        trades.append([c,b['d'],b['p'],d,px,why,net,idx[d]-idx[b['d']]])
    for d in test:
        R=rows[d]
        for c in sorted(held):
            if c not in R.index: continue
            b=held[c]; r=R.loc[c]
            if idx[d]-idx[b['d']]>=5: sell(c,d,r.t0900,'time')
            elif b['d']<d and r.t0900>=b['p']*1.03: sell(c,d,r.t0900,'target_gap')
        for c in sorted(held):
            if c not in R.index: continue
            b=held[c]; r=R.loc[c]
            if b['d']<d and r.dhi>=b['p']*1.03: sell(c,d,b['p']*1.03,'target')
        slots=10-len(held)
        if slots>0:
            cand=R[(R.t1500>0)&(~R.index.isin(list(held)))]
            sc=sorted((int(hashlib.md5(f"{c}{d}".encode()).hexdigest()[:8],16),c) for c in cand.index)
            for s,c in sc[:slots]: held[c]={'d':d,'p':cand.loc[c,'t1500']}
    last=test[-1]
    for c in sorted(held):
        sub=df[(df.code==c)&(df.date<=last)].sort_values('date')
        sell(c,sub.date.iloc[-1],sub.t1530.iloc[-1],'end')
    return trades
def summ(tr):
    w=np.array([t[6]*10000 for t in tr])
    return w
tr=run(); w=summ(tr)
bd=pd.Series([t[6]*1e4 for t in tr],index=[t[1] for t in tr])
daily_buy=bd.groupby(level=0).sum().reindex(test).fillna(0)
sd=pd.Series([t[6]*1e4 for t in tr],index=[t[3] for t in tr]).groupby(level=0).sum().reindex(test).fillna(0)
cs=sd.cumsum().values; peak=np.maximum.accumulate(np.maximum(cs,0)); mdd=(cs-peak).min()
first=bd[bd.index<'2026-06-26'].sum(); second=bd[bd.index>='2026-06-26'].sum()
m=json.load(open(H+'main/m036.json')); M=m['metrics']; at=m['trades']
mine={'n':len(tr),'won_total':w.sum(),'won_avg':w.mean(),'win_share':(w>0).mean(),'hold_avg':np.mean([t[7] for t in tr]),'first_total':first,'second_total':second,'mdd':mdd}
mis=[]
for k,v in mine.items():
    a=M[k]
    if k=='n':
        if v!=a: mis.append(f"{k}: {v} vs {a}")
    elif k in('win_share','hold_avg'):
        if abs(v-a)>0.005: mis.append(f"{k}: {v:.4f} vs {a}")
    elif abs(v-a)>0.5: mis.append(f"{k}: {v:.1f} vs {a}")
fd=None
if mis:
    key=lambda t:(t[1],t[0],t[3])
    A=sorted(tr,key=key); B=sorted(at,key=key)
    for x,y in zip(A,B):
        if x[:5]!=y[:5] or abs(x[2]-y[2])>0.01 or abs(x[4]-y[4])>0.01:
            fd=f"mine {x[:6]} vs analyst {y[:6]}"; break
rng=np.random.default_rng(9000+NNN)
v=daily_buy.values; bs=np.array([v[rng.integers(0,len(v),len(v))].sum() for _ in range(1000)])
nc=summ(run(0.0)).sum(); dc=summ(run(2.0)).sum()
mon=bd.groupby(lambda s:s[:7]).sum().reindex([f"2026-{i:02d}" for i in range(1,13)]).fillna(0)
wm=mon.idxmin()
out={'id':NNN,'ko':rule['ko'],'n':len(tr),'won_total':round(w.sum(),1),'won_avg':round(w.mean(),1),'win_share':round((w>0).mean(),4),'hold_avg':round(mine['hold_avg'],2),'first_total':round(first,1),'second_total':round(second,1),'mdd':round(mdd,1),'mismatch':mis,'first_diff':fd,'boot_lo':round(np.percentile(bs,2.5),1),'boot_hi':round(np.percentile(bs,97.5),1),'boot_pos':round((bs>0).mean(),3),'no_cost_total':round(nc,1),'double_cost_total':round(dc,1),'months_pos':f"{(mon>0).sum()}/12",'worst_month':[wm,round(mon[wm],1)],
'luck':'','note_ko':''}
json.dump(out,open(H+'out/s036.json','w'),ensure_ascii=False,indent=1)
print(json.dumps(out,ensure_ascii=False,indent=1)); print(mon.round(0).to_dict())
