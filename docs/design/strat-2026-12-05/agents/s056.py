import pandas as pd, numpy as np, json, hashlib
H='.'
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
rule=json.load(open(H+'/strategies.json'))['items'][55]
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
by_day={d:g.set_index('code') for d,g in df.groupby('date')}
def run(feeM=1.0):
    held={}  # code->(buyprice,buyday)
    trades=[]
    def tax(d): return (0.0015 if d<'2026-01-01' else 0.0020)*feeM
    def sell(c,sd,sp,reason):
        bp,bd=held.pop(c); fee=0.00015*feeM
        net=sp*(1-fee-tax(sd))/(bp*(1+fee))-1
        trades.append((c,bd,bp,sd,sp,reason,net,idx[sd]-idx[bd]))
    for d in test:
        g=by_day[d]
        for c in sorted(held):
            if c in g.index and idx[d]-idx[held[c][1]]>=1:
                sell(c,d,g.loc[c,'t0900'],'time')
        # buy at 1500
        c_=g[(g.t1500>0)&(g.s_rsi2<10)&g.s_rsi2.notna()]
        c_=c_[~c_.index.isin(held)]
        c_=c_.reset_index().sort_values(['s_rsi2','code'])
        n=min(10,10-len(held))
        for _,r in c_.head(n).iterrows(): held[r['code']]=(r['t1500'],d)
    last=test[-1]
    for c in sorted(held):
        sub=df[(df.code==c)&(df.date<=last)&(df.date>=test[0])]
        sell(c,sub.date.max(),sub.iloc[-1].t1530 if sub.date.max()==sub.date.iloc[-1] else sub.sort_values('date').iloc[-1].t1530,'end')
    return trades
def metrics(tr):
    w=np.array([t[6]*10000 for t in tr])
    first=sum(t[6]*10000 for t in tr if t[1]<'2026-06-26'); second=sum(t[6]*10000 for t in tr if t[1]>='2026-06-26')
    pd_={d:0.0 for d in test}
    for t in tr: pd_[t[3]]=pd_.get(t[3],0)+t[6]*10000
    s=np.cumsum([pd_[d] for d in sorted(pd_) if d in set(test)]) if False else np.cumsum([pd_.get(d,0) for d in test])
    peak=np.maximum.accumulate(np.concatenate([[0],s]))[1:]
    mdd=(s-peak).min()
    return dict(n=len(tr),won_total=w.sum(),won_avg=w.mean(),win_share=(w>0).mean(),hold_avg=np.mean([t[7] for t in tr]),first_total=first,second_total=second,mdd=mdd)
tr=run(); m=metrics(tr)
ana=json.load(open(H+'/main/m056.json'))
am=ana['metrics']; mis=[]
for k in m:
    if k=='n':
        if m[k]!=am[k]: mis.append(f'n {m[k]} vs {am[k]}')
    elif abs(m[k]-am[k])>(0.5 if k not in('win_share','hold_avg','won_avg') else 0.005): mis.append(f'{k} {m[k]:.3f} vs {am[k]}')
fd=None
at=ana['trades']
mine=[[t[0],t[1],t[2],t[3],t[4],t[5],t[6],t[7]] for t in tr]
key=lambda t:(t[1],t[0])
a_s=sorted(at,key=key); m_s=sorted(mine,key=key)
for x,y in zip(a_s,m_s):
    if x[:6]!=y[:6] or abs(x[6]-y[6])>1e-9: fd=f'mine {y[:6]} vs analyst {x[:6]}'; break
if fd is None and len(a_s)!=len(m_s): fd='length differs'
# bootstrap
bd={d:0.0 for d in test}
for t in tr: bd[t[1]]+=t[6]*10000
v=np.array([bd[d] for d in test]); rng=np.random.default_rng(9056)
bs=np.array([v[rng.integers(0,len(v),len(v))].sum() for _ in range(1000)])
nc=sum(t[6]*10000 for t in tr)
# no cost: recompute net gross
nc=sum((t[4]/t[2]-1)*10000 for t in tr)
dc=sum(x[6]*10000 for x in run(2.0))
mon={}
for t in tr: mon[t[1][:7]]=mon.get(t[1][:7],0)+t[6]*10000
ms=[f'2026-{i:02d}' for i in range(1,13)]
vals=[mon.get(x,0.0) for x in ms]
wm=min(zip(vals,ms))
out=dict(id=56,ko=rule['ko'],n=m['n'],won_total=round(m['won_total'],1),won_avg=round(m['won_avg'],2),win_share=round(m['win_share'],4),hold_avg=round(m['hold_avg'],3),first_total=round(m['first_total'],1),second_total=round(m['second_total'],1),mdd=round(m['mdd'],1),mismatch=mis,first_diff=fd,boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=round(float((bs>0).mean()),3),no_cost_total=round(nc,1),double_cost_total=round(dc,1),months_pos=f"{sum(x>0 for x in vals)}/12",worst_month=[wm[1],round(wm[0],1)])
out['luck']="Likely luck: the bootstrap interval spans zero widely, profit came entirely from the first half while the second half lost, and one of 100 tried rules is expected to look good by chance."
out['note_ko']="이 규칙은 두 걸음 힘이 아주 낮은 회사를 오후에 사서 다음 날 아침에 팔았습니다. 전반에는 벌었지만 후반에는 잃어서 믿기 어렵습니다."
json.dump(out,open(H+'/out/s056.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
