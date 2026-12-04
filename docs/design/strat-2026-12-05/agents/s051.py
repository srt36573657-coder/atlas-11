import pandas as pd, numpy as np, json
H='.'
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
days=sorted(df['date'].unique()); idx={d:i for i,d in enumerate(days)}
test=[d for d in days if d>='2026-01-09']
by={d:g.set_index('code') for d,g in df.groupby('date')}
def sim(fee,taxf):
    held={}  # code->(buyday,price)
    trades=[]
    def net(b,s,d):
        tax=0.0015 if d<'2026-01-01' else 0.0020
        return s*(1-fee-tax*taxf)/(b*(1+fee))-1
    for d in test:
        g=by[d]
        for c in sorted(held):
            if c in g.index:
                bd,bp=held[c]
                if idx[d]-idx[bd]>=3:
                    p=g.at[c,'t0900']; trades.append((c,bd,bp,d,p,'time',net(bp,p,d),idx[d]-idx[bd])); del held[c]
        free=10-len(held)
        if free>0:
            cand=g[(g['t1500']>0)&g['s_ret5'].notna()]
            cand=cand[~cand.index.isin(held)]
            cand=cand.reset_index().sort_values(['s_ret5','code'])
            for _,r in cand.head(free).iterrows(): held[r['code']]=(d,r['t1500'])
    for c in sorted(held):
        bd,bp=held[c]
        sub=df[(df.code==c)&(df.date<=test[-1])&(df.date>='2026-01-09')]
        sd=sub['date'].max(); p=sub[sub.date==sd]['t1530'].iloc[0]
        trades.append((c,bd,bp,sd,p,'end',net(bp,p,sd),idx[sd]-idx[bd]))
    return trades
def metrics(tr):
    w=np.array([t[6]*10000 for t in tr])
    bd=np.array([t[1] for t in tr])
    first=w[bd<'2026-06-26'].sum(); second=w[bd>='2026-06-26'].sum()
    daily={d:0.0 for d in test}
    for t in tr: daily[t[3]]+=t[6]*10000
    run=0;pk=0;mdd=0
    for d in test:
        run+=daily[d]; pk=max(pk,run); mdd=min(mdd,run-pk)
    return dict(n=len(tr),won_total=w.sum(),won_avg=w.mean(),win_share=(w>0).mean(),hold_avg=np.mean([t[7] for t in tr]),first_total=first,second_total=second,mdd=mdd)
tr=sim(0.00015,1); m=metrics(tr)
a=json.load(open('main/m051.json')); am=a['metrics']
mis=[]
for k,v in m.items():
    av=am[k]
    tol=0.5 if k in('won_total','won_avg','first_total','second_total','mdd') else (0 if k=='n' else 0.01)
    if abs(v-av)>tol: mis.append(f"{k}: mine {v:.2f} vs {av}")
fd=None
at=a['trades']
if mis:
    mine=sorted([(t[0],t[1]) for t in tr]); 
    for x,y in zip(tr,at):
        if (x[0],x[1],x[3])!=(y[0],y[1],y[3]) or abs(x[2]-y[2])>1e-6 or abs(x[4]-y[4])>1e-6:
            fd=f"mine {x[:5]} vs analyst {y[:5]}"; break
daily={d:0.0 for d in test}
for t in tr: daily[t[1]]+=t[6]*10000
v=np.array([daily[d] for d in test]); rng=np.random.default_rng(9051)
bs=np.array([v[rng.integers(0,219,219)].sum() for _ in range(1000)])
nc=sum(t[6] for t in sim(0,0))*10000
# no-cost: net with zero fee/tax
dc=sum(t[6] for t in sim(0.0003,2))*10000
mo={}
for t in tr: mo[t[1][:7]]=mo.get(t[1][:7],0)+t[6]*10000
months=[f"2026-{i:02d}" for i in range(1,13)]
ms=[mo.get(x,0.0) for x in months]
pos=sum(1 for x in ms if x>0); wi=int(np.argmin(ms))
out=dict(id=51,ko=json.load(open('strategies.json'))['items'][50]['ko'],n=m['n'],won_total=round(m['won_total'],1),won_avg=round(m['won_avg'],1),win_share=round(m['win_share'],4),hold_avg=round(m['hold_avg'],2),first_total=round(m['first_total'],1),second_total=round(m['second_total'],1),mdd=round(m['mdd'],1),mismatch=mis,first_diff=fd,boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=round(float((bs>0).mean()),3),no_cost_total=round(nc,1),double_cost_total=round(dc,1),months_pos=f"{pos}/12",worst_month=[months[wi],round(ms[wi],1)])
json.dump(out,open('out/s051.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False)); print(ms)
