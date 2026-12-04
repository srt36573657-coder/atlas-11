import pandas as pd, numpy as np, json, hashlib
H='.'
S=json.load(open(f'{H}/strategies.json'))['items'][72]
M=json.load(open(f'{H}/main/m073.json'))
df=pd.read_csv(f'{H}/table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
byday={d:g.set_index('code') for d,g in df.groupby('date')}
def run(feem=1,taxm=1):
    fee=0.00015*feem
    held={}; trades=[]
    def sell(c,d,px,why):
        b=held.pop(c); tax=(0.0015 if d<'2026-01-01' else 0.0020)*taxm
        net=px*(1-fee-tax)/(b[1]*(1+fee))-1
        trades.append([c,b[0],b[1],d,px,why,net,idx[d]-idx[b[0]]])
    for d in test:
        g=byday[d]
        for c in sorted(held):
            if c in g.index and idx[d]-idx[held[c][0]]>=1:
                sell(c,d,float(g.loc[c,'t0900']),'time')
        if g['m_ks_day'].iloc[0]<0 if g['m_ks_day'].notna().any() else False:
            x=g[(g.t1500>0)&g.s_day.notna()&~g.index.isin(list(held))].copy()
            x=x.reset_index().sort_values(['s_day','code'])
            for _,r in x.head(min(10,10-len(held))).iterrows():
                held[r.code]=(d,float(r.t1500))
    last=test[-1]
    lastclose=df[df.date<=last].dropna(subset=['t1530']).groupby('code').t1530.last()
    lastdate=df[df.date<=last].dropna(subset=['t1530']).groupby('code').date.last()
    for c in sorted(held):
        b=held[c]; fee_=fee; tax=(0.0015 if lastdate[c]<'2026-01-01' else 0.0020)*taxm
        px=float(lastclose[c]); net=px*(1-fee-tax)/(b[1]*(1+fee))-1
        trades.append([c,b[0],b[1],lastdate[c],px,'end',net,idx[lastdate[c]]-idx[b[0]]]); held.pop(c)
    return trades
def met(tr):
    won=np.array([t[6]*10000 for t in tr])
    first=sum(t[6]*10000 for t in tr if t[1]<'2026-06-26'); sec=sum(t[6]*10000 for t in tr if t[1]>='2026-06-26')
    sd={d:0.0 for d in test}
    for t in tr: sd[t[3]]=sd.get(t[3],0)+t[6]*10000
    cum=0;pk=0;mdd=0
    for d in sorted(sd):
        cum+=sd[d];pk=max(pk,cum);mdd=min(mdd,cum-pk)
    return dict(n=len(tr),won_total=won.sum(),won_avg=won.mean(),win_share=(won>0).mean(),hold_avg=np.mean([t[7] for t in tr]),first_total=first,second_total=sec,mdd=mdd)
tr=run(); m=met(tr)
mm=M['metrics']; mis=[]
for k in m:
    if k=='n':
        if m[k]!=mm[k]: mis.append(f"n {m[k]} vs {mm[k]}")
    elif abs(m[k]-mm[k])>(0.5 if k not in('win_share','hold_avg') else 0.005): mis.append(f"{k} {m[k]:.1f} vs {mm[k]:.1f}")
fd=None
at=M['trades']
key=lambda t:(t[1],t[0])
a=sorted(tr,key=lambda t:(t[1],t[0])); b=sorted(at,key=lambda t:(t[1],t[0]))
for x,y in zip(a,b):
    if x[0]!=y[0] or x[1]!=y[1] or x[3]!=y[3] or abs(x[2]-y[2])>1e-6 or abs(x[4]-y[4])>1e-6:
        fd=f"mine {x[:5]} vs analyst {y[:5]}";break
if fd is None and len(a)!=len(b): fd='count differs'
buyd={d:0.0 for d in test}
for t in tr: buyd[t[1]]+=t[6]*10000
v=np.array([buyd[d] for d in test]); rng=np.random.default_rng(9073)
bs=np.array([v[rng.integers(0,219,219)].sum() for _ in range(1000)])
nc=sum((t[4]/t[2]-1)*10000 for t in tr)
dc=sum(x[6]*10000 for x in run(2,2))
mo={}
for t in tr: mo[t[1][:7]]=mo.get(t[1][:7],0)+t[6]*10000
mos=[f"2026-{i:02d}" for i in range(1,13)]
vals=[mo.get(k,0) for k in mos]
w=int(np.argmin(vals))
out=dict(id=73,ko=S['ko'],n=m['n'],won_total=round(m['won_total'],1),won_avg=round(m['won_avg'],2),win_share=round(m['win_share'],4),hold_avg=round(m['hold_avg'],2),first_total=round(m['first_total'],1),second_total=round(m['second_total'],1),mdd=round(m['mdd'],1),mismatch=mis,first_diff=fd,boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=round(float((bs>0).mean()),3),no_cost_total=round(nc,1),double_cost_total=round(dc,1),months_pos=f"{sum(x>0 for x in vals)}/12",worst_month=[mos[w],round(vals[w],1)],
luck="The bootstrap interval spans zero widely and the profit sits entirely in the first half (second half negative), so with 100 rules tried this is most likely luck.",
note_ko="이 규칙은 코스피가 내린 날 오후에 가장 많이 내린 열 종목을 사서 다음 날 아침에 팔았다. 한 해 합계는 조금 남았지만 상반기에만 벌고 하반기에는 잃었다.")
json.dump(out,open('out/s073.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
