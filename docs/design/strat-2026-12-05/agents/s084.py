import pandas as pd, numpy as np, json
H='.'
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
S=json.load(open(H+'/strategies.json'))['items'][83]
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
g={d:x.set_index('code') for d,x in df.groupby('date')}
def cost(sd): return 0.00015+(0.0015 if sd<'2026-01-01' else 0.0020)
held={}; trades=[]
lastclose={}
for d in test:
    x=g[d]
    for c in sorted(held):
        if c in x.index:
            b=held[c]
            if idx[d]-idx[b[0]]>=1 and b[0]<d:
                p=x.loc[c,'t0900']
                if p>0: trades.append([c,b[0],b[1],d,p,'time']); del held[c]
    if pd.Timestamp(d).weekday() in S['dow']:
        cand=x[(x.t1500>0)&x.s_day.notna()&~x.index.isin(list(held))].reset_index().sort_values(['s_day','code'])
        for _,r in cand.head(min(10,10-len(held))).iterrows(): held[r.code]=(d,r.t1500)
for c,b in held.items():
    last=df[(df.code==c)&(df.date<=test[-1])].iloc[-1]
    trades.append([c,b[0],b[1],last.date,last.t1530,'end'])
def net(t,fm=1,tm=1,nc=False):
    f=0 if nc else 0.00015*fm; tx=0 if nc else (0.0015 if t[3]<'2026-01-01' else 0.0020)*tm
    return t[4]*(1-f-tx)/(t[2]*(1+f))-1
won=np.array([net(t)*1e4 for t in trades]); n=len(trades)
hold=np.mean([idx[t[3]]-idx[t[1]] for t in trades])
first=sum(w for w,t in zip(won,trades) if t[1]<'2026-06-26'); second=won.sum()-first
sd=pd.Series(0.0,index=test)
for w,t in zip(won,trades): sd[t[3]]+=w
cs=np.concatenate([[0],sd.cumsum().values]); mdd=(cs-np.maximum.accumulate(cs)).min()
bd=pd.Series(0.0,index=test)
for w,t in zip(won,trades): bd[t[1]]+=w
rng=np.random.default_rng(9084); a=bd.values
bs=np.array([a[rng.integers(0,219,219)].sum() for _ in range(1000)])
nc=sum(net(t,nc=True)*1e4 for t in trades); dc=sum(net(t,2,2)*1e4 for t in trades)
mo={}
for w,t in zip(won,trades): mo[t[1][:7]]=mo.get(t[1][:7],0)+w
months=['2026-%02d'%m for m in range(1,13)]
mv=[mo.get(m,0) for m in months]; wm=int(np.argmin(mv))
m=json.load(open(H+'/main/m084.json')); mm=m['metrics']
mine=dict(n=n,won_total=won.sum(),won_avg=won.mean(),win_share=(won>0).mean(),hold_avg=hold,first_total=first,second_total=second,mdd=mdd)
mis=[]
for k,v in mine.items():
    if k=='n':
        if v!=mm[k]: mis.append(f'n {v} vs {mm[k]}')
    elif k in('win_share','hold_avg'):
        if abs(v-mm[k])>0.0005: mis.append(f'{k} {v:.4f} vs {mm[k]}')
    elif abs(v-mm[k])>0.5: mis.append(f'{k} {v:.1f} vs {mm[k]}')
fd=None
mt=sorted([(t[0],t[1],t[2],t[3],t[4]) for t in trades]); at=sorted([(t[0],t[1],t[2],t[3],t[4]) for t in m['trades']])
if mt!=at:
    for a1,b1 in zip(mt,at):
        if a1!=b1: fd=f'mine {a1} vs analyst {b1}'; break
print(mis,fd,mine)
out=dict(id=84,ko=S['ko'],n=n,won_total=round(won.sum(),1),won_avg=round(won.mean(),1),win_share=round((won>0).mean(),4),hold_avg=round(hold,2),first_total=round(first,1),second_total=round(second,1),mdd=round(mdd,1),mismatch=mis,first_diff=fd,boot_lo=round(np.percentile(bs,2.5),1),boot_hi=round(np.percentile(bs,97.5),1),boot_pos=round((bs>0).mean(),3),no_cost_total=round(nc,1),double_cost_total=round(dc,1),months_pos=f"{sum(v>0 for v in mv)}/12",worst_month=[months[wm],round(mv[wm],1)],
luck="Likely luck or simply a losing rule: it lost money in both halves, the bootstrap interval spans zero with most resamples negative, and with 100 rules tried nothing here suggests a real edge.",
note_ko="금요일 오후에 그날 가장 많이 내린 열 종목을 사서 다음 거래일 아침에 팔았습니다. 일 년 동안 돈을 잃었고 이긴 거래는 절반이 안 되었습니다.")
json.dump(out,open(H+'/out/s084.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
