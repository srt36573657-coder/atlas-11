import pandas as pd, numpy as np, json, hashlib
H='.'
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
S=json.load(open(H+'/strategies.json'))['items'][8]
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
by={d:g.set_index('code') for d,g in df.groupby('date')}
def sim(fm=1.0):
    held={}; trades=[]
    def sell(c,d,px,why):
        b=held.pop(c); trades.append((c,b[0],b[1],d,px,why,b[2]))
    for d in test:
        g=by[d]
        for c in sorted(held):
            if c in g.index and idx[d]-idx[held[c][0]]>=1:
                p=g.at[c,'t0900']
                if p>0: sell(c,d,p,'time')
        if len(held)<10:
            cand=g[(g.t1500>0)&g.s_ret5.notna()]
            cand=cand[~cand.index.isin(held)]
            cand=cand.reset_index().sort_values(['s_ret5','code'])
            for _,r in cand.head(10-len(held)).iterrows():
                held[r.code]=(d,r.t1500,0)
    last=test[-1]
    for c in sorted(held):
        sub=df[(df.code==c)&(df.date<=last)].sort_values('date')
        sell(c,sub.date.iloc[-1],sub.t1530.iloc[-1],'end')
    return trades
def net(t,fm):
    c,bd,bp,sd,sp,why,_=t
    tax=0.0015 if sd<'2026-01-01' else 0.0020
    return sp*(1-(0.00015+tax)*fm)/(bp*(1+0.00015*fm))-1 if False else sp*(1-0.00015*fm-tax*fm)/(bp*(1+0.00015*fm))-1
T=sim()
nets=np.array([net(t,1) for t in T]); won=nets*10000
n=len(T)
bd=np.array([t[1] for t in T]); sd=np.array([t[3] for t in T])
hold=np.mean([idx[t[3]]-idx[t[1]] for t in T])
first=won[bd<'2026-06-26'].sum(); second=won[bd>='2026-06-26'].sum()
ds=pd.Series(won,index=sd).groupby(level=0).sum().reindex(test,fill_value=0)
cs=np.concatenate([[0],ds.cumsum().values]); mdd=(cs-np.maximum.accumulate(cs)).min()
bs=pd.Series(won,index=bd).groupby(level=0).sum().reindex(test,fill_value=0).values
rng=np.random.default_rng(9009)
bt=np.array([bs[rng.integers(0,len(bs),len(bs))].sum() for _ in range(1000)])
nc=sum(((t[4]/t[2]-1)*10000) for t in T)
dc=sum(net(t,2)*10000 for t in T)
mon=pd.Series(won,index=[b[:7] for b in bd]).groupby(level=0).sum()
mon=mon.reindex([f'2026-{m:02d}' for m in range(1,13)],fill_value=0)
M=json.load(open(H+'/main/m009.json'));mm=M['metrics']
mine=dict(n=n,won_total=won.sum(),won_avg=won.mean(),win_share=(nets>0).mean(),hold_avg=hold,first_total=first,second_total=second,mdd=mdd)
mis=[]
for k,v in mine.items():
    if k=='n':
        if v!=mm[k]: mis.append(f'n {v} vs {mm[k]}')
    elif k in('win_share','hold_avg'):
        if abs(v-mm[k])>0.0005: mis.append(f'{k} {v:.4f} vs {mm[k]}')
    elif abs(v-mm[k])>0.5: mis.append(f'{k} {v:.1f} vs {mm[k]}')
fd=None
if mis:
    A=M['trades']
    key=lambda t:(t[1],t[0])
    a=sorted([(x[0],x[1],x[2],x[3],x[4]) for x in A],key=lambda t:(t[1],t[0]))
    b=sorted([(t[0],t[1],t[2],t[3],t[4]) for t in T],key=lambda t:(t[1],t[0]))
    for x,y in zip(a,b):
        if x!=y: fd=f'mine {y} vs analyst {x}';break
res=dict(id=9,ko=S['ko'],n=n,won_total=round(won.sum(),1),won_avg=round(won.mean(),1),win_share=round((nets>0).mean(),4),hold_avg=round(hold,2),first_total=round(first,1),second_total=round(second,1),mdd=round(mdd,1),mismatch=mis,first_diff=fd,boot_lo=round(np.percentile(bt,2.5),1),boot_hi=round(np.percentile(bt,97.5),1),boot_pos=round((bt>0).mean(),3),no_cost_total=round(nc,1),double_cost_total=round(dc,1),months_pos=f'{int((mon>0).sum())}/12',worst_month=[mon.idxmin(),round(mon.min(),1)],
luck="Whole-year profit is small against a bootstrap range that spans zero, and the first half gained while the second half lost, so this looks like luck among 100 tried rules.",
note_ko="이 규칙은 닷새 동안 가장 많이 내린 열 곳을 오후에 사서 다음 날 아침에 팔았습니다. 일 년 합계는 조금 벌었지만 앞 반년은 벌고 뒤 반년은 잃어 믿기 어렵습니다.")
json.dump(res,open(H+'/out/s009.json','w'),ensure_ascii=False)
print(json.dumps(res,ensure_ascii=False))
