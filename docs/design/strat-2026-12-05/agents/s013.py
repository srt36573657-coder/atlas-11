import pandas as pd, numpy as np, json, hashlib
H='.'
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
rows={d:g.set_index('code') for d,g in df.groupby('date')}
def run(feem=1.0):
    fee=0.00015*feem
    held={}; trades=[]
    def sell(c,d,px,why):
        b=held.pop(c); tax=(0.0015 if d<'2026-01-01' else 0.0020)*feem
        net=px*(1-fee-tax)/(b[1]*(1+fee))-1
        trades.append((c,b[0],b[1],d,px,why,net,idx[d]-idx[b[0]]))
    for d in test:
        g=rows[d]
        for c in sorted(held):
            if c in g.index and idx[d]-idx[held[c][0]]>=1:
                sell(c,d,float(g.at[c,'t0900']),'time')
        free=10-len(held)
        if free>0:
            x=g[(g.t1500>0)&g.s_volr.notna()&~g.index.isin(list(held))]
            x=x.reset_index().sort_values(['s_volr','code'])
            for _,r in x.head(free).iterrows(): held[r.code]=(d,float(r.t1500))
    for c in sorted(held):
        last=[d for d in test if c in rows[d].index][-1]
        sell(c,last,float(rows[last].at[c,'t1530']),'end')
    return trades
tr=run(); won=np.array([t[6]*10000 for t in tr])
ds=np.zeros(len(test)); ti={d:i for i,d in enumerate(test)}
for t in tr: ds[ti[t[1]]]+=t[6]*10000
sd=np.zeros(len(test))
for t in tr: sd[ti[t[3]]]+=t[6]*10000
cs=np.cumsum(sd); pk=np.maximum.accumulate(np.concatenate([[0],cs]))[1:]
mdd=float((cs-pk).min())
first=sum(t[6]*10000 for t in tr if t[1]<'2026-06-26'); second=won.sum()-first
rng=np.random.default_rng(9013)
bs=np.array([ds[rng.integers(0,len(ds),len(ds))].sum() for _ in range(1000)])
nc=sum((t[4]/t[2]-1)*10000 for t in tr)
dc=sum(t[6]*10000 for t in run(2.0))
mon={}
for t in tr: mon[t[1][:7]]=mon.get(t[1][:7],0)+t[6]*10000
m=json.load(open('main/m013.json'));M=m['metrics']
mine=dict(n=len(tr),won_total=won.sum(),won_avg=won.mean(),win_share=(won>0).mean(),hold_avg=np.mean([t[7] for t in tr]),first_total=first,second_total=second,mdd=mdd)
mis=[]
for k,v in mine.items():
    if k=='n':
        if v!=M[k]: mis.append(f'n {v} vs {M[k]}')
    elif k in('win_share','hold_avg'):
        if abs(v-M[k])>0.005: mis.append(f'{k} {v:.4f} vs {M[k]}')
    elif abs(v-M[k])>0.5: mis.append(f'{k} {v:.1f} vs {M[k]}')
fd=None
at=[(a[0],a[1],a[2],a[3],a[4]) for a in m['trades']]
mt=[(t[0],t[1],t[2],t[3],t[4]) for t in tr]
for a,b in zip(mt,at):
    if a!=b: fd=f'mine {a} vs analyst {b}';break
print(len(tr),mis,fd,mine)
worst=min(mon.items(),key=lambda kv:kv[1])
out=dict(id=13,ko=json.load(open('strategies.json'))['items'][12]['ko'],n=len(tr),won_total=round(won.sum(),1),won_avg=round(won.mean(),2),win_share=round((won>0).mean(),4),hold_avg=round(mine['hold_avg'],2),first_total=round(first,1),second_total=round(second,1),mdd=round(mdd,1),mismatch=mis,first_diff=fd,boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=float((bs>0).mean()),no_cost_total=round(nc,1),double_cost_total=round(dc,1),months_pos=f"{sum(v>0 for v in mon.values())}/12",worst_month=[worst[0],round(worst[1],1)],
luck="Profit is likely luck: the bootstrap interval spans zero, the first half gained while the second half lost, and 100 rules were tried.",
note_ko="이 규칙은 거래가 가장 한산한 열 곳을 오후 세 시 직전에 사서 다음 날 아침 아홉 시에 팔았다. 한 해 합계는 작은 이익이었지만 앞쪽 반년은 벌고 뒤쪽 반년은 잃어 믿기 어렵다.")
json.dump(out,open('out/s013.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
