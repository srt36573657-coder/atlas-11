import pandas as pd, numpy as np, json, hashlib
H='.'
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
S=json.load(open(H+'/strategies.json'))['items'][39]
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
rows={d:g.set_index('code') for d,g in df.groupby('date')}
def sim(fm=1,tm=1):
    fee=0.00015*fm
    held={}; trades=[]
    def tax(d): return (0.0015 if d<'2026-01-01' else 0.0020)*tm
    def net(b,s,d): return s*(1-fee-tax(d))/(b*(1+fee))-1
    for d in test:
        r=rows[d]
        for c in sorted(held):
            if c in r.index and idx[d]-idx[held[c][0]]>=1:
                p=r.at[c,'t0900']
                bd,bp=held.pop(c); trades.append((c,bd,bp,d,p,net(bp,p,d),idx[d]-idx[bd]))
        cand=r[r.t0900>0]
        cand=[c for c in cand.index if c not in held]
        sc=sorted(cand,key=lambda c:(int(hashlib.md5(f"{c}{d}".encode()).hexdigest()[:8],16),c))
        for c in sc[:min(10,10-len(held))]:
            held[c]=(d,r.at[c,'t0900'])
    last=test[-1]
    for c in sorted(held):
        bd,bp=held[c]
        sub=df[(df.code==c)&(df.date<=last)].sort_values('date').iloc[-1]
        p=sub.t1530; trades.append((c,bd,bp,sub.date,p,net(bp,p,sub.date),idx[sub.date]-idx[bd]))
    return trades
T=sim()
t=pd.DataFrame(T,columns=['c','bd','bp','sd','sp','net','hold']); t['won']=t.net*10000
tot=t.won.sum()
ds=t.groupby('sd').won.sum().reindex(test,fill_value=0); cs=ds.cumsum().values
mdd=float((cs-np.maximum.accumulate(np.maximum(cs,0))).min())
fh=t[t.bd<'2026-06-26'].won.sum(); sh=t[t.bd>='2026-06-26'].won.sum()
bd=t.groupby('bd').won.sum().reindex(test,fill_value=0).values
rng=np.random.default_rng(9040)
bs=np.array([bd[rng.integers(0,len(bd),len(bd))].sum() for _ in range(1000)])
t0=pd.DataFrame(sim(0,0),columns=['c','bd','bp','sd','sp','net','hold']); nocost=(t0.net*10000).sum()
t2=pd.DataFrame(sim(2,2),columns=['c','bd','bp','sd','sp','net','hold']); dbl=(t2.net*10000).sum()
t['m']=t.bd.str[:7]; mo=t.groupby('m').won.sum()
mo=mo.reindex([f'2026-{i:02d}' for i in range(1,13)],fill_value=0)
m=json.load(open(H+'/main/m040.json'))
M=m['metrics']; mine=dict(n=len(t),won_total=tot,won_avg=t.won.mean(),win_share=(t.net>0).mean(),hold_avg=t.hold.mean(),first_total=fh,second_total=sh,mdd=mdd)
mis=[]
for k,v in mine.items():
    if k=='n':
        if v!=M[k]: mis.append(f"n {v} vs {M[k]}")
    elif k in('win_share',):
        if abs(v-M[k])*len(t)>0.5/10000*0+0.5 and abs(v-M[k])>0.001: mis.append(k)
    elif abs(v-M[k])>0.5: mis.append(f"{k} {v:.1f} vs {M[k]}")
fd=None
A=m['trades']
if mis:
    for i,(a,b) in enumerate(zip(T,A)):
        if (a[0],a[1],a[3])!=(b[0],b[1],b[3]) or abs(a[2]-b[2])>1e-9 or abs(a[4]-b[4])>1e-9:
            fd=f"trade {i}: mine {a[:5]} vs analyst {b[:5]}"; break
    if fd is None and len(T)!=len(A): fd='length differs'
out=dict(id=40,ko=S['ko'],n=len(t),won_total=round(tot,1),won_avg=round(t.won.mean(),1),win_share=round((t.net>0).mean(),4),hold_avg=round(t.hold.mean(),3),first_total=round(fh,1),second_total=round(sh,1),mdd=round(mdd,1),mismatch=mis,first_diff=fd,
boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=float((bs>0).mean()),no_cost_total=round(nocost,1),double_cost_total=round(dbl,1),
months_pos=f"{int((mo>0).sum())}/12",worst_month=[mo.idxmin(),round(float(mo.min()),1)],
luck="Random next-open trading loses money in both halves with a bootstrap range that mostly sits below or around zero, so any profit would be luck and here there is none.",
note_ko="무작위로 고른 열 회사를 아침 시초가에 사서 다음 날 시초가에 파는 일을 매일 되풀이했습니다. 일 년 동안 수수료와 세금 때문에 돈을 잃었고 전반과 후반 모두 손해였습니다.")
json.dump(out,open(H+'/out/s040.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
