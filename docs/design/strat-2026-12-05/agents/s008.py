import pandas as pd, numpy as np, json
H='.'
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
days=sorted(df.date.unique()); idx={d:i for i,d in enumerate(days)}
test=[d for d in days if '2026-01-09'<=d<='2026-12-04']
by={d:g.set_index('code') for d,g in df.groupby('date')}
def run(mult=0.0):
    fee=0.00015*mult; held={}; trades=[]
    def sell(c,d,px,why):
        b=held.pop(c); tax=(0.0015 if d<'2026-01-01' else 0.0020)*mult
        net=px*(1-fee-tax)/(b[1]*(1+fee))-1
        trades.append((c,b[0],b[1],d,px,why,net,idx[d]-idx[b[0]]))
    for d in test:
        g=by[d]
        for c in sorted(held):
            if c in g.index and idx[d]-idx[held[c][0]]>=1:
                sell(c,d,g.at[c,'t0900'],'time')
        free=10-len(held)
        cand=g[(g.t1500>0)&g.s_ret5.notna()&~g.index.isin(list(held))].copy()
        cand['c']=cand.index; cand=cand.sort_values(['s_ret5','c'],ascending=[False,True])
        for c in cand.index[:max(free,0)]:
            held[c]=(d,cand.at[c,'t1500'])
    last=test[-1]
    for c in sorted(held):
        sub=df[(df.code==c)&(df.date<=last)&(df.date>='2026-01-09')]
        sell(c,sub.date.iloc[-1],sub.t1530.iloc[-1],'end')
    return trades
def metrics(tr):
    won=np.array([t[6]*10000 for t in tr])
    first=sum(w for t,w in zip(tr,won) if t[1]<'2026-06-26'); 
    daily=pd.Series(0.0,index=test)
    for t,w in zip(tr,won):
        if t[3] in daily.index: daily[t[3]]+=w
    cs=daily.cumsum().values; mdd=float((cs-np.maximum.accumulate(np.maximum(cs,-1e18))).min())
    mdd=min(mdd,0)
    # running sum starting at 0 peak
    peak=0;m=0
    for v in cs:
        peak=max(peak,v); m=min(m,v-peak)
    return dict(n=len(tr),won_total=won.sum(),won_avg=won.mean(),win_share=float((won>0).mean()),hold_avg=float(np.mean([t[7] for t in tr])),first_total=first,second_total=won.sum()-first,mdd=m),won
tr=run(1); M,won=metrics(tr)
m=json.load(open(H+'/main/m008.json')); am=m['metrics']
mis=[]
for k in ['n','won_total','won_avg','win_share','hold_avg','first_total','second_total','mdd']:
    tol=0 if k=='n' else (0.5 if k not in('win_share','hold_avg') else 0.0005)
    if abs(M[k]-am[k])>tol: mis.append(f"{k}: mine {M[k]:.3f} vs {am[k]}")
fd=None
at=m['trades']
for a,b in zip(tr,at):
    if a[0]!=b[0] or a[1]!=b[1] or abs(a[2]-b[2])>1e-6 or a[3]!=b[3] or abs(a[4]-b[4])>1e-6:
        fd=f"mine {a[:5]} vs analyst {b[:5]}"; break
bd=pd.Series(0.0,index=test)
for t,w in zip(tr,won): bd[t[1]]+=w
rng=np.random.default_rng(9008); v=bd.values
s=np.array([v[rng.integers(0,219,219)].sum() for _ in range(1000)])
nc=sum(t[6] for t in run(0))*0+sum(((t[4]/t[2])-1)*10000 for t in tr)
dc=sum(t[6]*10000 for t in run(2))
mo={}
for t,w in zip(tr,won): mo[t[1][:7]]=mo.get(t[1][:7],0)+w
months=[f"2026-{i:02d}" for i in range(1,13)]
pos=sum(mo.get(x,0)>0 for x in months); wm=min(months,key=lambda x:mo.get(x,0))
r=dict(id=8,ko="5장날 많이 오른 10곳 · 다음 날 9시",n=M['n'],won_total=round(M['won_total'],1),won_avg=round(M['won_avg'],1),win_share=round(M['win_share'],3),hold_avg=round(M['hold_avg'],2),first_total=round(M['first_total'],1),second_total=round(M['second_total'],1),mdd=round(M['mdd'],1),mismatch=mis,first_diff=fd,boot_lo=round(float(np.percentile(s,2.5)),1),boot_hi=round(float(np.percentile(s,97.5)),1),boot_pos=float((s>0).mean()),no_cost_total=round(nc,1),double_cost_total=round(dc,1),months_pos=f"{pos}/12",worst_month=[wm,round(mo.get(wm,0),1)])
r['luck']=""; r['note_ko']=""
json.dump(r,open(H+'/out/s008.json','w'),ensure_ascii=False)
print(r, mo)
