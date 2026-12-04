import pandas as pd, numpy as np, json, hashlib
H='.'
df=pd.read_csv(f'{H}/table.csv.gz',dtype={'code':str})
rule=json.load(open(f'{H}/strategies.json'))['items'][11]
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
by_day={d:g.set_index('code') for d,g in df.groupby('date')}
held={}; trades=[]
def sell(code,d,px,why):
    b=held.pop(code); trades.append([code,b[0],b[1],d,float(px),why])
for d in test:
    g=by_day[d]
    for code in sorted(held):
        if code in g.index and idx[d]-idx[held[code][0]]>=1:
            sell(code,d,g.at[code,'t0900'],'time')
    c=g[(g.t1500>0)&g.s_volr.notna()]
    c=c[~c.index.isin(held.keys())]
    c=c.assign(cc=c.index).sort_values(['s_volr','cc'],ascending=[False,True])
    for code in c.index[:min(10,10-len(held))]:
        held[code]=(d,float(c.at[code,'t1500']))
last=test[-1]
for code in sorted(held):
    sub=df[(df.code==code)&(df.date<=last)&(df.t1530>0)].sort_values('date')
    r=sub.iloc[-1]; sell(code,r.date,r.t1530,'end')
def net(t,mult=1,nocost=False):
    f=0 if nocost else 0.00015*mult
    tax=0 if nocost else (0.0015 if t[3]<'2026-01-01' else 0.0020)*mult
    return t[4]*(1-f-tax)/(t[2]*(1+f))-1
nets=np.array([net(t) for t in trades]); won=nets*10000
n=len(trades)
hold=np.mean([idx[t[3]]-idx[t[1]] for t in trades])
bd=np.array([t[1] for t in trades]); sd=np.array([t[3] for t in trades])
first=won[bd<'2026-06-26'].sum(); second=won[bd>='2026-06-26'].sum()
daily=pd.Series(0.0,index=test)
for t,w in zip(trades,won): daily[t[3]]+=w
cs=np.concatenate([[0],daily.cumsum().values]); mdd=(cs-np.maximum.accumulate(cs)).min()
buyd=pd.Series(0.0,index=test)
for t,w in zip(trades,won): buyd[t[1]]+=w
rng=np.random.default_rng(9012); v=buyd.values
bs=np.array([v[rng.integers(0,len(v),len(v))].sum() for _ in range(1000)])
nc=sum(10000*net(t,nocost=True) for t in trades); dc=sum(10000*net(t,2) for t in trades)
mon=pd.Series(0.0,index=[f'2026-{m:02d}' for m in range(1,13)])
for t,w in zip(trades,won): mon[t[1][:7]]+=w
m=json.load(open(f'{H}/main/m012.json')); M=m['metrics']; mism=[]
mine=dict(n=n,won_total=won.sum(),won_avg=won.mean(),win_share=(nets>0).mean(),hold_avg=hold,first_total=first,second_total=second,mdd=mdd)
for k,x in mine.items():
    if k=='n':
        if x!=M[k]: mism.append(f'n {x} vs {M[k]}')
    elif k in('win_share','hold_avg'):
        if abs(x-M[k])>0.005: mism.append(f'{k} {x:.4f} vs {M[k]}')
    elif abs(x-M[k])>0.5: mism.append(f'{k} {x:.1f} vs {M[k]}')
fd=None
if mism:
    for a,b in zip(trades,m['trades']):
        if a[0]!=b[0] or a[1]!=b[1] or a[3]!=b[3] or abs(a[2]-b[2])>1e-6 or abs(a[4]-b[4])>1e-6:
            fd=f'mine {a} vs analyst {b}'; break
print(mism,fd)
mp=int((mon>0).sum()); wm=mon.idxmin()
out=dict(id=12,ko=rule['ko'],n=n,won_total=round(won.sum(),1),won_avg=round(won.mean(),1),win_share=round((nets>0).mean(),4),hold_avg=round(hold,2),
 first_total=round(first,1),second_total=round(second,1),mdd=round(mdd,1),mismatch=mism,first_diff=fd,
 boot_lo=round(np.percentile(bs,2.5),1),boot_hi=round(np.percentile(bs,97.5),1),boot_pos=round((bs>0).mean(),3),
 no_cost_total=round(nc,1),double_cost_total=round(dc,1),months_pos=f'{mp}/12',worst_month=[wm,round(mon[wm],1)],luck='',note_ko='')
json.dump(out,open(f'{H}/out/s012.json','w'),ensure_ascii=False,indent=1)
print(out); print(mon.round(0).to_dict())
