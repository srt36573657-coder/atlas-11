import pandas as pd, numpy as np, json
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents/'
df=pd.read_csv(H+'table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
rows={d:g.set_index('code') for d,g in df.groupby('date')}
def sim(cm=1.0):
    fee=0.00015*cm
    def tax(d): return (0.0015 if d<'2026-01-01' else 0.0020)*cm
    held={}; tr=[]
    def sell(c,d,p,why):
        b=held.pop(c); bd,bp=b
        net=p*(1-fee-tax(d))/(bp*(1+fee))-1
        tr.append([c,bd,bp,d,p,why,net,idx[d]-idx[bd]])
    for d in test:
        r=rows[d]
        for c in sorted(held):
            if c in r.index and idx[d]-idx[held[c][0]]>=1:
                sell(c,d,float(r.at[c,'t0900']),'time')
        g=r[(r.t1500>0)&r.s_ma20.notna()]
        g=g[~g.index.isin(held)]
        g=g.assign(cc=g.index).sort_values(['s_ma20','cc'],ascending=[False,True])
        for c in g.index[:min(10,10-len(held))]:
            held[c]=(d,float(g.at[c,'t1500']))
    for c in sorted(held):
        last=df[(df.code==c)&(df.date<=test[-1])].iloc[-1]
        sell(c,last.date,float(last.t1530),'end')
    return tr
tr=sim()
def stats(tr):
    won=np.array([t[6]*10000 for t in tr])
    s={'n':len(tr),'won_total':won.sum(),'won_avg':won.mean(),'win_share':(won>0).mean(),'hold_avg':np.mean([t[7] for t in tr])}
    s['first_total']=sum(t[6]*10000 for t in tr if t[1]<'2026-06-26')
    s['second_total']=sum(t[6]*10000 for t in tr if t[1]>='2026-06-26')
    sd={d:0.0 for d in test}
    for t in tr: sd[t[3]]=sd.get(t[3],0)+t[6]*10000
    cum=np.cumsum([sd[d] for d in test]); pk=np.maximum.accumulate(np.maximum(cum,0))
    s['mdd']=(cum-pk).min()
    return s
s=stats(tr)
m=json.load(open(H+'main/m018.json'))
mm=m['metrics']
mis=[]
for k in ['n','won_total','won_avg','win_share','hold_avg','first_total','second_total','mdd']:
    tol=0 if k=='n' else (0.5 if k in('won_total','won_avg','first_total','second_total','mdd') else 0.01)
    if abs(s[k]-mm[k])>tol: mis.append(f"{k}: mine {s[k]:.3f} vs {mm[k]}")
fd=None
at=m['trades']
key=lambda t:(t[1],t[0])
a=sorted(tr,key=lambda t:(t[3],t[0],t[1])); b=sorted(at,key=lambda t:(t[3],t[0],t[1]))
for x,y in zip(a,b):
    if x[0]!=y[0] or x[1]!=y[1] or x[3]!=y[3] or abs(x[2]-y[2])>1e-6 or abs(x[4]-y[4])>1e-6:
        fd=f"mine {x[:5]} vs analyst {y[:5]}";break
bd={d:0.0 for d in test}
for t in tr: bd[t[1]]+=t[6]*10000
v=np.array([bd[d] for d in test]); rng=np.random.default_rng(9018)
bs=np.array([v[rng.integers(0,len(v),len(v))].sum() for _ in range(1000)])
nc=sum((t[4]/t[2]-1)*10000 for t in tr)
dc=stats(sim(2.0))['won_total']
mo={}
for t in tr: mo[t[1][:7]]=mo.get(t[1][:7],0)+t[6]*10000
mo={f'2026-{i:02d}':mo.get(f'2026-{i:02d}',0) for i in range(1,13)}
wm=min(mo.items(),key=lambda x:x[1])
out=dict(id=18,ko=json.load(open(H+'strategies.json'))['items'][17]['ko'],n=s['n'],won_total=round(s['won_total'],1),won_avg=round(s['won_avg'],1),win_share=round(s['win_share'],3),hold_avg=round(s['hold_avg'],2),first_total=round(s['first_total'],1),second_total=round(s['second_total'],1),mdd=round(s['mdd'],1),mismatch=mis,first_diff=fd,boot_lo=round(np.percentile(bs,2.5),1),boot_hi=round(np.percentile(bs,97.5),1),boot_pos=round((bs>0).mean(),3),no_cost_total=round(nc,1),double_cost_total=round(dc,1),months_pos=f"{sum(1 for x in mo.values() if x>0)}/12",worst_month=[wm[0],round(wm[1],1)])
json.dump(out,open(H+'out/s018.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
