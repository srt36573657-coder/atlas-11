import pandas as pd, numpy as np, json
H='.'
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
dates=sorted(df['date'].unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
g={d:x.set_index('code') for d,x in df.groupby('date')}
def run(feem=1,taxm=1):
    held={}; trades=[]
    def sell(c,d,px,why):
        p=held.pop(c); tax=(0.0015 if d<'2026-01-01' else 0.0020)*taxm
        net=px*(1-0.00015*feem-tax)/(p['b']*(1+0.00015*feem))-1
        trades.append([c,p['d'],p['b'],d,px,why,net,idx[d]-idx[p['d']]])
    for d in test:
        day=g[d]
        for c in sorted(held):
            if c in day.index:
                p=held[c]
                if p['flag'] or idx[d]-idx[p['d']]>=5: sell(c,d,day.at[c,'t0900'],'cut88' if p['flag'] else 'time')
        r=day[(day.t1500>0)&(day.s_hi20>0)&(~day.index.isin(list(held)))].copy()
        r['c']=r.index; r=r.sort_values(['s_hi20','c'],ascending=[False,True])
        for c in r.index[:10-len(held)]: held[c]={'d':d,'b':r.at[c,'t1500'],'flag':False}
        for c in sorted(held):
            if c in day.index and day.at[c,'t1530']<=held[c]['b']*0.88: held[c]['flag']=True
    last=test[-1]
    for c in sorted(held):
        sub=df[(df.code==c)&(df.date<=last)]
        sell(c,sub.date.iloc[-1],sub.t1530.iloc[-1],'end')
    return trades
T=run()
W=lambda t:t[6]*10000
won=np.array([W(t) for t in T])
a=json.load(open('main/m088.json')); M=a['metrics']
half='2026-06-26'
first=sum(W(t) for t in T if t[1]<half); second=sum(W(t) for t in T if t[1]>=half)
pd_=pd.Series(0.0,index=test)
for t in T: pd_[t[3]]+=W(t)
cs=np.cumsum(pd_.values); mdd=float((cs-np.maximum.accumulate(np.maximum(cs,0))).min())
res=dict(n=len(T),won_total=won.sum(),won_avg=won.mean(),win_share=(won>0).mean(),hold_avg=np.mean([t[7] for t in T]),first_total=first,second_total=second,mdd=mdd)
mis=[f"{k}: mine {res[k]:.2f} vs {M[k]}" for k in res if abs(res[k]-M[k])>0.5 and (k not in('win_share','hold_avg') or abs(res[k]-M[k])>0.005)]
fd=None
if mis:
    for x,y in zip(T,a['trades']):
        if x[:2]!=y[:2] or x[3]!=y[3] or abs(x[2]-y[2])>1e-6 or abs(x[4]-y[4])>1e-6: fd=f"mine {x[:6]} vs analyst {y[:6]}";break
bd=pd.Series(0.0,index=test)
for t in T: bd[t[1]]+=W(t)
rng=np.random.default_rng(9088); v=bd.values
s=np.array([v[rng.integers(0,219,219)].sum() for _ in range(1000)])
nc=sum(t[4]/t[2]-1 for t in T)*10000
T2=run(2,2); dc=sum(W(t) for t in T2)
mo={}
for t in T: mo[t[1][:7]]=mo.get(t[1][:7],0)+W(t)
ms=[f"2026-{m:02d}" for m in range(1,13)]
mv=[mo.get(m,0.0) for m in ms]; wm=int(np.argmin(mv))
out=dict(id=88,ko=M['ko'],n=len(T),won_total=round(won.sum(),1),won_avg=round(won.mean(),1),win_share=round((won>0).mean(),4),hold_avg=round(res['hold_avg'],2),first_total=round(first,1),second_total=round(second,1),mdd=round(mdd,1),mismatch=mis,first_diff=fd,boot_lo=round(np.percentile(s,2.5),1),boot_hi=round(np.percentile(s,97.5),1),boot_pos=round((s>0).mean(),3),no_cost_total=round(nc,1),double_cost_total=round(dc,1),months_pos=f"{sum(x>0 for x in mv)}/12",worst_month=[ms[wm],round(mv[wm],1)],luck="",note_ko="")
print(json.dumps(out,ensure_ascii=False),mv)
json.dump(out,open('out/s088.json','w'),ensure_ascii=False)
