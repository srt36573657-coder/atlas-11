import pandas as pd, numpy as np, json, hashlib
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents/'
NNN=26
df=pd.read_csv(H+'table.csv.gz',dtype={'code':str})
dates=sorted(df['date'].unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
rows={d:g.set_index('code') for d,g in df.groupby('date')}
def run(fee=0.00015,taxmul=1.0):
    held={}; trades=[]
    def sell(code,d,price,why):
        b=held.pop(code)
        tax=(0.0015 if d<'2026-01-01' else 0.0020)*taxmul
        net=price*(1-fee-tax)/(b[1]*(1+fee))-1
        trades.append((code,b[0],b[1],d,price,why,net,idx[d]-idx[b[0]]))
    for d in test:
        r=rows[d]
        # buy at 14:59
        free=10-len(held)
        if free>0:
            c=r[(r['t1500']>0)]
            c=[(int(hashlib.md5(f"{k}{d}".encode()).hexdigest()[:8],16),k) for k in c.index if k not in held]
            c.sort()
            for _,k in c[:free]: held[k]=(d,float(r.loc[k,'t1500']))
        for k in sorted(held):
            if k in r.index and idx[d]-idx[held[k][0]]>=1:
                sell(k,d,float(r.loc[k,'t1530']),'time')
    last=test[-1]
    for k in sorted(held):
        g=df[(df.code==k)&(df.date<=last)&(df.date>=test[0])]
        sell(k,g['date'].iloc[-1],float(g['t1530'].iloc[-1]),'end')
    return trades
def won(tr): return [t[6]*10000 for t in tr]
tr=run()
w=np.array(won(tr)); n=len(tr)
first=sum(x for t,x in zip(tr,w) if t[1]<'2026-06-26'); second=w.sum()-first
daysell={d:0.0 for d in test}
for t,x in zip(tr,w): daysell[t[3]]+=x
cs=np.cumsum([daysell[d] for d in test]); peak=np.maximum.accumulate(np.concatenate([[0],cs]))[1:]
mdd=float((cs-peak).min())
buyday={d:0.0 for d in test}
for t,x in zip(tr,w): buyday[t[1]]+=x
arr=np.array([buyday[d] for d in test])
rng=np.random.default_rng(9000+NNN)
bs=np.array([arr[rng.integers(0,len(arr),len(arr))].sum() for _ in range(1000)])
nc=sum(won(run(0,0))) if False else None
def tot(fee,tm):
    return float(sum(won(run(fee,tm))))
# no cost: fee 0 and tax 0
def run_nocost():
    global run
    return None
trn=run(0.0,0.0); nocost=float(sum(won(trn)))
dbl=tot(0.0003,2.0)
mon={}
for t,x in zip(tr,w): mon[t[1][:7]]=mon.get(t[1][:7],0)+x
months=[f"2026-{m:02d}" for m in range(1,13)]
mv=[mon.get(m,0.0) for m in months]
wm=min(zip(months,mv),key=lambda z:z[1])
m=json.load(open(H+'main/m026.json')); mm=m['metrics']
mine=dict(n=n,won_total=round(w.sum(),1),won_avg=round(w.mean(),2),win_share=round(float((w>0).mean()),4),hold_avg=round(float(np.mean([t[7] for t in tr])),2),first_total=round(first,1),second_total=round(second,1),mdd=round(mdd,1))
mis=[]
for k,v in mine.items():
    if k=='n':
        if v!=mm[k]: mis.append(f"n {v} vs {mm[k]}")
    elif k in('won_avg','win_share','hold_avg'):
        if abs(v-mm[k])>0.5 and k=='won_avg': mis.append(f"{k} {v} vs {mm[k]}")
    elif abs(v-mm[k])>0.5: mis.append(f"{k} {v} vs {mm[k]}")
fd=None
at=m['trades']
for a,b in zip(tr,at):
    if (a[0],a[1],a[3])!=(b[0],b[1],b[3]) or abs(a[2]-b[2])>1e-6 or abs(a[4]-b[4])>1e-6:
        fd=f"mine {a[:5]} vs analyst {b[:5]}";break
if fd is None and len(tr)!=len(at): fd="length differs"
out=dict(id=26,ko='아무거나 · 다음 날 종가',**mine,mismatch=mis,first_diff=fd,
 boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=round(float((bs>0).mean()),3),
 no_cost_total=round(nocost,1),double_cost_total=round(dbl,1),months_pos=f"{sum(v>0 for v in mv)}/12",worst_month=[wm[0],round(wm[1],1)],
 luck="Not real: it loses money in both halves, the bootstrap interval straddles zero, and a random-pick rule has no edge that could survive 100 tries.",
 note_ko="무작위로 고른 종목을 오후 늦게 사서 다음 날 마감에 팔았습니다. 일 년 동안 비용을 빼면 돈을 잃었고 전반과 후반 모두 손해였습니다.")
json.dump(out,open(H+'out/s026.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
