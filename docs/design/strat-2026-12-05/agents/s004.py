import pandas as pd, numpy as np, json, hashlib
H='.'
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
NNN=4
rule=json.load(open(H+'/strategies.json'))['items'][NNN-1]
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
by={d:g.set_index('code') for d,g in df.groupby('date')}
last_close={}
for d in test:
    for c,v in by[d]['t1530'].items(): last_close[c]=v
def sim(feem=1.0):
    held={}; trades=[]
    def sell(c,d,p,why):
        b=held.pop(c); trades.append([c,b[0],b[1],d,p,why,idx[d]-idx[b[0]]])
    for d in test:
        g=by[d]
        for c in sorted(held):
            if c in g.index and idx[d]-idx[held[c][0]]>=rule['exit']['after']:
                sell(c,d,g.at[c,'t0900'],'time')
        ok=g[(g.t1500>0)&(~g.index.isin(held))].copy()
        ok=ok[ok.s_day.notna()].reset_index()
        ok=ok.sort_values(['s_day','code'],ascending=[False,True])
        for _,r in ok.head(min(10,10-len(held))).iterrows():
            held[r.code]=(d,r.t1500)
    for c in sorted(held): sell(c,test[-1],last_close[c],'end')
    return trades
def net(t,m=1.0):
    tax=0.0015 if t[3]<'2026-01-01' else 0.0020
    f=0.00015*m; tx=tax*m
    return t[4]*(1-f-tx)/(t[2]*(1+f))-1
T=sim()
nets=np.array([net(t) for t in T]); won=nets*10000
n=len(T)
first=sum(w for t,w in zip(T,won) if t[1]<'2026-06-26'); second=won.sum()-first
daily={}
for t,w in zip(T,won): daily[t[3]]=daily.get(t[3],0)+w
run=0;peak=0;mdd=0
for d in test:
    run+=daily.get(d,0); peak=max(peak,run); mdd=min(mdd,run-peak)
buyd={d:0.0 for d in test}
for t,w in zip(T,won): buyd[t[1]]+=w
arr=np.array([buyd[d] for d in test])
rng=np.random.default_rng(9000+NNN)
bs=np.array([arr[rng.integers(0,len(arr),len(arr))].sum() for _ in range(1000)])
nc=sum((t[4]/t[2]-1)*10000 for t in T)
dc=sum(net(t,2)*10000 for t in T)
mon={}
for t,w in zip(T,won): mon[t[1][:7]]=mon.get(t[1][:7],0)+w
months=[f'2026-{m:02d}' for m in range(1,13)]
mp=sum(1 for m in months if mon.get(m,0)>0)
worst=min(((m,mon.get(m,0)) for m in months),key=lambda x:x[1])
M=json.load(open(H+'/main/m004.json'))
mm=M['metrics']; mine=dict(n=n,won_total=won.sum(),won_avg=won.mean(),win_share=(nets>0).mean(),hold_avg=np.mean([t[6] for t in T]),first_total=first,second_total=second,mdd=mdd)
mis=[]
for k,v in mine.items():
    if k=='n':
        if v!=mm['n']: mis.append(f'n {v} vs {mm["n"]}')
    elif k in('win_share','hold_avg'):
        if abs(v-mm[k])>0.005: mis.append(f'{k} {v:.4f} vs {mm[k]}')
    elif abs(v-mm[k])>0.5: mis.append(f'{k} {v:.1f} vs {mm[k]}')
fd=None
if mis:
    for a,b in zip(T,M['trades']):
        if a[0]!=b[0] or a[1]!=b[1] or a[3]!=b[3] or abs(a[2]-b[2])>1e-6 or abs(a[4]-b[4])>1e-6: fd=f'mine {a[:5]} vs analyst {b[:5]}';break
print(mis,fd,len(M['trades']))
out=dict(id=NNN,ko=rule['ko'],n=n,won_total=round(won.sum(),1),won_avg=round(won.mean(),1),win_share=round((nets>0).mean(),4),hold_avg=round(mine['hold_avg'],2),first_total=round(first,1),second_total=round(second,1),mdd=round(mdd,1),mismatch=mis,first_diff=fd,boot_lo=round(np.percentile(bs,2.5),1),boot_hi=round(np.percentile(bs,97.5),1),boot_pos=round((bs>0).mean(),3),no_cost_total=round(nc,1),double_cost_total=round(dc,1),months_pos=f'{mp}/12',worst_month=[worst[0],round(worst[1],1)],
luck='The bootstrap says the full year is positive, but the whole profit came in the first half and the second half lost money, so with 100 rules tried this looks more like luck or a faded effect than a durable edge.',
note_ko='오늘 가장 많이 오른 열 곳을 오후 세시 직전에 사서 다음 날 아침에 팔았습니다. 상반기에는 크게 벌었지만 하반기에는 잃어서 꾸준하다고 보기 어렵습니다.')
json.dump(out,open(H+'/out/s004.json','w'),ensure_ascii=False,indent=1)
print(json.dumps(out,ensure_ascii=False))
