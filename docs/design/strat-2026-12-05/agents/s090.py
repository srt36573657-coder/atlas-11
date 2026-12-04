import pandas as pd, numpy as np, json, hashlib
H='.'
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
byday={d:g.set_index('code') for d,g in df.groupby('date')}
def sim(cm=1.0):
    fee=0.00015*cm
    held={}  # code -> dict
    trades=[]
    def tax(d): return (0.0015 if d<'2026-01-01' else 0.0020)*cm
    def sell(c,d,p,why):
        h=held.pop(c)
        net=p*(1-fee-tax(d))/(h['bp']*(1+fee))-1
        trades.append([c,h['bd'],h['bp'],d,float(p),why,net,idx[d]-idx[h['bd']]])
    for d in test:
        g=byday[d]
        for c in sorted(held):
            if c not in g.index: continue
            h=held[c]
            if h['flag']: sell(c,d,g.at[c,'t0900'],'cut88')
            elif idx[d]-idx[h['bd']]>=5: sell(c,d,g.at[c,'t0900'],'time')
        # buy t1500
        free=10-len(held)
        if free>0:
            x=g[(g.t1500>0)&g.s_rsi2.notna()]
            x=x[~x.index.isin(list(held))]
            x=x.reset_index().sort_values(['s_rsi2','code'])
            for _,r in x.head(min(10,free)).iterrows():
                held[r['code']]={'bd':d,'bp':float(r['t1500']),'flag':False}
        for c in sorted(held):
            if c not in g.index: continue
            h=held[c]
            if g.at[c,'t1530']<=h['bp']*0.88: h['flag']=True
    last=test[-1]
    for c in sorted(held):
        sub=df[(df.code==c)&(df.date<=last)&(df.date>=test[0])]
        sell(c,sub.date.iloc[-1],float(sub.t1530.iloc[-1]),'end')
    return trades
tr=sim()
def stats(tr):
    won=np.array([t[6]*10000 for t in tr])
    s=pd.Series(0.0,index=test)
    for t in tr: s[t[3]]+=t[6]*10000
    cs=s.cumsum().values; pk=np.maximum.accumulate(np.concatenate([[0],cs]))[1:]
    return won,float((cs-pk).min())
won,mdd=stats(tr)
first=sum(t[6]*10000 for t in tr if t[1]<'2026-06-26'); second=won.sum()-first
m=json.load(open(H+'/main/m090.json'))['metrics']
mine=dict(n=len(tr),won_total=won.sum(),won_avg=won.mean(),win_share=(won>0).mean(),hold_avg=np.mean([t[7] for t in tr]),first_total=first,second_total=second,mdd=mdd)
mis=[]
for k,v in mine.items():
    a=m[k]
    if k=='n':
        if a!=v: mis.append(f'n {v} vs {a}')
    elif k in('win_share','hold_avg'):
        if abs(a-v)>0.01: mis.append(f'{k} {v:.4f} vs {a}')
    elif abs(a-v)>0.5: mis.append(f'{k} {v:.1f} vs {a}')
an=json.load(open(H+'/main/m090.json'))['trades']
fd=None
for i,(a,b) in enumerate(zip(tr,an)):
    if a[:2]!=b[:2] or a[3]!=b[3] or abs(a[2]-b[2])>1e-6 or abs(a[4]-b[4])>1e-6:
        fd=f'trade {i}: mine {a[:5]} vs {b[:5]}';break
if fd is None and len(tr)!=len(an): fd='length differs'
# bootstrap
bd=pd.Series(0.0,index=test)
for t in tr: bd[t[1]]+=t[6]*10000
rng=np.random.default_rng(9090)
v=bd.values; bs=np.array([v[rng.integers(0,219,219)].sum() for _ in range(1000)])
nc=sum(( t[4]/t[2]-1)*10000 for t in tr)
dc=sum(t[6]*10000 for t in sim(2.0))
mo=pd.Series(0.0,index=[f'2026-{i:02d}' for i in range(1,13)])
for t in tr: mo[t[1][:7]]+=t[6]*10000
out=dict(id=90,ko="두 걸음 힘이 약한 · 5장날 · 88원 줄",n=len(tr),won_total=round(won.sum(),1),won_avg=round(won.mean(),1),win_share=round((won>0).mean(),4),hold_avg=round(mine['hold_avg'],2),first_total=round(first,1),second_total=round(second,1),mdd=round(mdd,1),mismatch=mis,first_diff=fd,boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=round(float((bs>0).mean()),3),no_cost_total=round(nc,1),double_cost_total=round(dc,1),months_pos=f"{int((mo>0).sum())}/12",worst_month=[mo.idxmin(),round(float(mo.min()),1)])
json.dump(out,open(H+'/out/s090.json','w'),ensure_ascii=False)
print(out, mo.round(0).tolist())
