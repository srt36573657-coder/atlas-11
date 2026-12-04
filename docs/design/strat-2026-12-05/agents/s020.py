import pandas as pd, numpy as np, json
H='.'
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
by={d:g.set_index('code') for d,g in df.groupby('date')}
def sim(cm=1):
    fee=0.00015*cm
    held={}; trades=[]
    def sell(c,d,p,why):
        b=held.pop(c); tax=(0.0015 if d<'2026-01-01' else 0.0020)*cm
        net=p*(1-fee-tax)/(b[1]*(1+fee))-1
        trades.append((c,b[0],b[1],d,p,why,net,idx[d]-idx[b[0]]))
    for d in test:
        g=by[d]
        for c in sorted(held):
            if c in g.index and idx[d]-idx[held[c][0]]>=1:
                sell(c,d,float(g.at[c,'t0900']),'time')
        cand=g[(g.t1500>0)&g.s_rsi2.notna()&~g.index.isin(list(held))].copy()
        cand['c']=cand.index
        cand=cand.sort_values(['s_rsi2','c'])
        for c in cand.index[:min(10,10-len(held))]:
            held[c]=(d,float(cand.at[c,'t1500']))
    last=test[-1]
    for c in sorted(held):
        sub=df[(df.code==c)&(df.date<=last)].sort_values('date').iloc[-1]
        sell(c,sub.date,float(sub.t1530),'end')
    return trades
def met(tr):
    n=len(tr); w=np.array([t[6]*10000 for t in tr])
    f=sum(x for t,x in zip(tr,w) if t[1]<'2026-06-26'); tot=w.sum()
    day={d:0.0 for d in test}
    for t in tr: day[t[3]]+=t[6]*10000
    cs=np.cumsum([day[d] for d in test]); mdd=float((cs-np.maximum.accumulate(np.maximum(cs,0))).min()) if False else float((cs-np.maximum.accumulate(np.concatenate([[0],cs]))[1:]).min())
    return dict(n=n,won_total=tot,won_avg=tot/n,win_share=float((w>0).mean()),hold_avg=float(np.mean([t[7] for t in tr])),first_total=f,second_total=tot-f,mdd=mdd)
tr=sim(); m=met(tr)
M=json.load(open(H+'/main/m020.json'));mm=M['metrics']
mis=[]
for k in m:
    if k=='n':
        if m[k]!=mm['n']: mis.append(f"n {m[k]} vs {mm['n']}")
    elif abs(m[k]-mm[k])>0.5 and not (k in('win_share','hold_avg') and abs(m[k]-mm[k])<1e-3): mis.append(f"{k} {m[k]:.1f} vs {mm[k]:.1f}")
fd=None
at=[(t[0],t[1],t[3]) for t in tr]; mt=[(t[0],t[1],t[3]) for t in M['trades']]
st=sorted(tr,key=lambda t:(t[1],t[0])); sm=sorted(M['trades'],key=lambda t:(t[1],t[0]))
for a,b in zip(st,sm):
    if (a[0],a[1],a[3])!=(b[0],b[1],b[3]) or abs(a[2]-b[2])>1e-6 or abs(a[4]-b[4])>1e-6:
        fd=f"mine {a[:5]} vs analyst {b[:5]}";break
if fd is None and len(st)!=len(sm): fd='length differs'
buy={d:0.0 for d in test}
for t in tr: buy[t[1]]+=t[6]*10000
a=np.array([buy[d] for d in test]); rng=np.random.default_rng(9020)
bs=np.array([a[rng.integers(0,219,219)].sum() for _ in range(1000)])
nc=sum(t[6]*10000 for t in sim(0)); dc=sum(t[6]*10000 for t in sim(2))
mo={}
for t in tr: mo[t[1][:7]]=mo.get(t[1][:7],0)+t[6]*10000
for i in range(1,13): mo.setdefault(f'2026-{i:02d}',0.0)
pos=sum(v>0 for v in mo.values()); wm=min(mo.items(),key=lambda x:x[1])
r=dict(id=20,ko=mm['ko'],n=m['n'],won_total=round(m['won_total'],1),won_avg=round(m['won_avg'],1),win_share=round(m['win_share'],4),hold_avg=round(m['hold_avg'],2),first_total=round(m['first_total'],1),second_total=round(m['second_total'],1),mdd=round(m['mdd'],1),mismatch=mis,first_diff=fd,boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=round(float((bs>0).mean()),3),no_cost_total=round(nc,1),double_cost_total=round(dc,1),months_pos=f"{pos}/12",worst_month=[wm[0],round(wm[1],1)])
r['luck']=''; r['note_ko']=''
json.dump(r,open(H+'/out/s020.json','w'),ensure_ascii=False)
print(json.dumps(r,ensure_ascii=False)); print(sorted(mo.items()))
