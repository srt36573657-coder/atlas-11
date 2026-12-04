import pandas as pd, numpy as np, hashlib, json
H='.'
NNN=32
st=json.load(open(f'{H}/strategies.json'))['items'][NNN-1]
df=pd.read_csv(f'{H}/table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
rows={d:g.set_index('code') for d,g in df.groupby('date')}
def sim(fm=1.0):
    fee=0.00015*fm
    held={}; trades=[]; flag=set()
    def tax(d): return (0.0015 if d<'2026-01-01' else 0.0020)*fm
    def sell(c,d,p,why):
        b=held.pop(c); flag.discard(c)
        net=p*(1-fee-tax(d))/(b['p']*(1+fee))-1
        trades.append([c,b['d'],b['p'],d,p,why,net,idx[d]-idx[b['d']]])
    for d in test:
        R=rows[d]
        for c in sorted(held):
            if c not in R.index: continue
            if c in flag: sell(c,d,R.at[c,'t0900'],'cut88')
            elif idx[d]-idx[held[c]['d']]>=st['exit']['after']: sell(c,d,R.at[c,'t0900'],'time')
        # buy t1500
        cand=[]
        for c,r in R.iterrows():
            if c in held or not r['t1500']>0: continue
            cand.append((int(hashlib.md5(f"{c}{d}".encode()).hexdigest()[:8],16),c))
        cand.sort()
        for s,c in cand[:min(10,10-len(held))]:
            held[c]={'d':d,'p':R.at[c,'t1500']}
        for c in sorted(held):
            if c not in R.index: continue
            if R.at[c,'t1530']<=held[c]['p']*0.88: flag.add(c)
    last=test[-1]
    for c in sorted(held):
        sub=df[(df.code==c)&(df.date<=last)&(df.date>='2026-01-09')].sort_values('date')
        sell(c,sub.date.iloc[-1],sub.t1530.iloc[-1],'end')
    return trades
tr=sim()
def met(tr):
    w=np.array([t[6]*10000 for t in tr])
    fh=sum(x for x,t in zip(w,tr) if t[1]<'2026-06-26'); 
    daily={d:0.0 for d in test}
    for x,t in zip(w,tr): daily[t[3]]+=x
    cs=np.cumsum([daily[d] for d in test]); peak=np.maximum.accumulate(np.concatenate([[0],cs]))[1:]
    mdd=float((cs-peak).min())
    return dict(n=len(tr),won_total=round(w.sum(),1),won_avg=round(w.mean(),2),win_share=round(float((w>0).mean()),4),
      hold_avg=round(float(np.mean([t[7] for t in tr])),2),first_total=round(fh,1),second_total=round(w.sum()-fh,1),mdd=round(mdd,1)),w
m,w=met(tr)
ana=json.load(open(f'{H}/main/m{NNN:03d}.json'))
mismatch=[]
for k,v in m.items():
    a=ana['metrics'][k]
    if abs(a-v)>(0.5 if k not in('win_share','hold_avg','won_avg') else 0.01 if k!='won_avg' else 0.5) : mismatch.append(f"{k}: mine {v} vs {a}")
fd=None
at=ana['trades']
if mismatch or len(at)!=len(tr):
    key=lambda t:(t[1],t[0],t[3])
    A=sorted(at,key=key);B=sorted(tr,key=key)
    for a,b in zip(A,B):
        if a[0]!=b[0] or a[1]!=b[1] or a[3]!=b[3] or abs(a[4]-b[4])>1e-6 or abs(a[2]-b[2])>1e-6:
            fd=f"analyst {a[:6]} vs mine {b[:6]}";break
bd={}
for x,t in zip(w,tr): bd[t[1]]=bd.get(t[1],0)+x
dv=np.array([bd.get(d,0.0) for d in test])
rng=np.random.default_rng(9000+NNN)
bs=np.array([dv[rng.integers(0,len(dv),len(dv))].sum() for _ in range(1000)])
nc=sum(t[6] for t in tr)  # placeholder replaced below
def total(fm): return round(sum(x[6] for x in sim(fm))*10000,1)
nocost=total(0.0); dbl=total(2.0)
mon={}
for x,t in zip(w,tr): mon[t[1][:7]]=mon.get(t[1][:7],0)+x
months=[f"2026-{i:02d}" for i in range(1,13)]
mp=sum(1 for k in months if mon.get(k,0)>0); wm=min(((k,round(mon.get(k,0),1)) for k in months),key=lambda z:z[1])
out=dict(id=NNN,ko=st['ko'],**m,mismatch=mismatch,first_diff=fd,boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=round(float((bs>0).mean()),3),
 no_cost_total=nocost,double_cost_total=dbl,months_pos=f"{mp}/12",worst_month=list(wm),
 luck="Net loss with a bootstrap interval spanning zero, both halves negative and few positive months, so there is no profit to credit to skill or luck.",
 note_ko="아무 회사나 골라 열 번째 장날 아침에 팔았고, 종가가 산 값보다 크게 빠지면 다음 날 아침에 팔았습니다. 일 년 동안 손해가 났고 상반기와 하반기 모두 마이너스였습니다.")
note=out['note_ko'].replace('십이 퍼센트','열두 푼')
out['note_ko']=note
json.dump(out,open(f'{H}/out/s{NNN:03d}.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
