import pandas as pd, numpy as np, json, hashlib
H='.'
NNN=58
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
g={d:x.set_index('code') for d,x in df.groupby('date')}
def sim(feem=1,after=20,k=10):
    held={}; trades=[]
    def sell(c,d,p,r): 
        b=held.pop(c); trades.append((c,b['d'],b['p'],d,p,r))
    for d in test:
        t=g[d]
        for c in sorted(held):
            if c in t.index and idx[d]-idx[held[c]['d']]>=after:
                sell(c,d,t.at[c,'t0900'],'time')
        # 14:59 buy
        cand=t[(t.t1500>0)&t.s_ret20.notna()&~t.index.isin(list(held))]
        cand=cand.assign(cc=cand.index).sort_values(['s_ret20','cc'],ascending=[False,True])
        for c in cand.index[:max(0,min(k,10-len(held)))]:
            held[c]={'d':d,'p':t.at[c,'t1500']}
    last=test[-1]
    for c in sorted(held):
        s=df[(df.code==c)&(df.date<=last)&(df.date>=held[c]['d'])].sort_values('date').iloc[-1]
        sell(c,s.date,s.t1530,'end')
    out=[]
    for c,bd,bp,sd,sp,r in trades:
        tax=0.0015 if sd<'2026-01-01' else 0.0020
        f=0.00015*feem; tax*=feem
        net=sp*(1-f-tax)/(bp*(1+f))-1
        out.append([c,bd,bp,sd,sp,r,net,idx[sd]-idx[bd]])
    return out
tr=sim(); 
net=np.array([x[6] for x in tr]); won=net*10000
n=len(tr)
fm=lambda: None
first=sum(w for x,w in zip(tr,won) if x[1]<'2026-06-26'); second=won.sum()-first
daily={d:0.0 for d in test}
for x,w in zip(tr,won): daily[x[3]]+=w
cs=0;pk=0;mdd=0
for d in test:
    cs+=daily[d];pk=max(pk,cs);mdd=min(mdd,cs-pk)
buyd={d:0.0 for d in test}
for x,w in zip(tr,won): buyd[x[1]]+=w
arr=np.array([buyd[d] for d in test])
rng=np.random.default_rng(9000+NNN)
bs=np.array([arr[rng.integers(0,len(arr),len(arr))].sum() for _ in range(1000)])
nc=sum((x[4]/x[2]-1)*10000 for x in tr)
dc=sum(x[6] for x in sim(2))*10000
mon={}
for x,w in zip(tr,won): mon[x[1][:7]]=mon.get(x[1][:7],0)+w
months=[f'2026-{m:02d}' for m in range(1,13)]
mv=[mon.get(m,0.0) for m in months]
wm=min(range(12),key=lambda i:mv[i])
m=json.load(open(H+'/main/m058.json'))
mt=m['metrics']; mine=dict(n=n,won_total=won.sum(),won_avg=won.mean(),win_share=(net>0).mean(),hold_avg=np.mean([x[7] for x in tr]),first_total=first,second_total=second,mdd=mdd)
mis=[f'{k}: mine {v:.2f} vs {mt[k]}' for k,v in mine.items() if abs(v-mt[k])>(0 if k=='n' else (0.5 if k not in('win_share','hold_avg') else 0.01))]
fd=None
at=m['trades']
for a,b in zip(tr,at):
    if a[:6]!=b[:6] or abs(a[6]-b[6])>1e-9: fd=f'mine {a} vs analyst {b}';break
print(mine,mis,fd,len(at))
res=dict(id=58,ko='20장날 많이 오른 · 20장날 뒤 9시',n=n,won_total=round(won.sum(),1),won_avg=round(won.mean(),1),win_share=round((net>0).mean(),4),hold_avg=round(mine['hold_avg'],2),first_total=round(first,1),second_total=round(second,1),mdd=round(mdd,1),mismatch=mis,first_diff=fd,boot_lo=round(np.percentile(bs,2.5),1),boot_hi=round(np.percentile(bs,97.5),1),boot_pos=round((bs>0).mean(),3),no_cost_total=round(nc,1),double_cost_total=round(dc,1),months_pos=f'{sum(v>0 for v in mv)}/12',worst_month=[months[wm],round(mv[wm],1)],
luck='Likely luck: the 95% bootstrap interval spans zero, the profit came entirely from the first half while the second half lost, and it is one of 100 rules tried.',
note_ko='이 규칙은 스무 장날 동안 많이 오른 회사를 사서 스무 장날 뒤 아침에 팔았습니다. 앞쪽 반년은 벌었지만 뒤쪽 반년은 잃어서 믿기 어렵습니다.')
json.dump(res,open(H+'/out/s058.json','w'),ensure_ascii=False)
print(json.dumps(res,ensure_ascii=False))
