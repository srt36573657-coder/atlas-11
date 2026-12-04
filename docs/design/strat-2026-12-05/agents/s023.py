import pandas as pd, numpy as np, hashlib, json
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents/'
df=pd.read_csv(H+'table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
g={d:x.set_index('code') for d,x in df.groupby('date')}
def sim(cm=1.0):
    held={}; trades=[]
    def net(b,s,d):
        tax=0.0015 if d<'2026-01-01' else 0.0020
        return s*(1-(0.00015+tax*0)*cm-tax*cm)/(b*(1+0.00015*cm))-1
    for d in test:
        r=g[d]
        for c in sorted(held):
            if c in r.index and idx[d]-idx[held[c][0]]>=1:
                p=r.at[c,'t0900']
                b=held[c]; trades.append((c,b[0],b[1],d,p,net(b[1],p,d))); del held[c]
        free=10-len(held)
        if free>0:
            x=r[(r.market=='KOSPI')&(r.t1500>0)&(~r.index.isin(held.keys()))]
            sc=sorted((int(hashlib.md5(f"{c}{d}".encode()).hexdigest()[:8],16),c) for c in x.index)
            for s,c in sc[:free]: held[c]=(d,float(x.at[c,'t1500']))
    for c in sorted(held):
        b=held[c]; sub=df[(df.code==c)&(df.date<=test[-1])&(df.date>=test[0])].sort_values('date')
        p=float(sub.t1530.iloc[-1]); d=sub.date.iloc[-1]
        trades.append((c,b[0],b[1],d,p,net(b[1],p,d)))
    return trades
T=sim(); won=np.array([t[5]*1e4 for t in T])
n=len(T); tot=won.sum()
hold=np.mean([idx[t[3]]-idx[t[1]] for t in T])
first=sum(w for t,w in zip(T,won) if t[1]<'2026-06-26'); second=tot-first
sd=pd.Series(0.0,index=test)
for t,w in zip(T,won): sd[t[3]]+=w
cs=sd.cumsum().values; mdd=min(0,(cs-np.maximum.accumulate(np.maximum(cs,0))).min())
bd=pd.Series(0.0,index=test)
for t,w in zip(T,won): bd[t[1]]+=w
rng=np.random.default_rng(9023); v=bd.values
bs=np.array([v[rng.integers(0,219,219)].sum() for _ in range(1000)])
nc=sum(1e4*(t[4]/t[2]-1) for t in T)
dc=sum(x*1e4 for x in [t[5] for t in sim(2.0)])
mo={}
for t,w in zip(T,won): mo[t[1][:7]]=mo.get(t[1][:7],0)+w
months=[f"2026-{m:02d}" for m in range(1,13)]
mp=sum(1 for m in months if mo.get(m,0)>0); wm=min(months,key=lambda m:mo.get(m,0))
m=json.load(open(H+'main/m023.json')); M=m['metrics']; mism=[]
mine=dict(n=n,won_total=tot,won_avg=won.mean(),win_share=(won>0).mean(),hold_avg=hold,first_total=first,second_total=second,mdd=mdd)
for k,x in mine.items():
    if k=='n':
        if x!=M[k]: mism.append(f"n {x} vs {M[k]}")
    elif k in('win_share','hold_avg','won_avg'):
        if abs(x-M[k])>0.01 and k!='won_avg' or (k=='won_avg' and abs(x-M[k])>0.5): mism.append(f"{k} {x:.4f} vs {M[k]}")
    elif abs(x-M[k])>0.5: mism.append(f"{k} {x:.1f} vs {M[k]}")
fd=None
A=[(t[0],t[1],t[2],t[3],t[4]) for t in m['trades']]; B=[(t[0],t[1],t[2],t[3],t[4]) for t in T]
if sorted(A)!=sorted(B):
    sa,sb=sorted(A),sorted(B)
    for a,b in zip(sa,sb):
        if a!=b: fd=f"mine {b} vs analyst {a}"; break
print(mism,fd,len(A),len(B))
out=dict(id=23,ko="코스피 회사만 아무거나 · 다음 날 9시",n=n,won_total=round(tot,1),won_avg=round(won.mean(),2),win_share=round((won>0).mean(),4),hold_avg=round(hold,3),first_total=round(first,1),second_total=round(second,1),mdd=round(mdd,1),mismatch=mism,first_diff=fd,boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=round(float((bs>0).mean()),3),no_cost_total=round(nc,1),double_cost_total=round(dc,1),months_pos=f"{mp}/12",worst_month=[wm,round(mo.get(wm,0),1)])
out['luck']=("Likely luck: a random KOSPI buy at 14:59 and sale at next open earned %.0f won in total, but the bootstrap interval spans zero, the halves have opposite signs (%.0f vs %.0f), and it was one of 100 rules tried."%(tot,first,second)) if bs.min()<0 and np.percentile(bs,2.5)<0 else "Profit looks real-ish but with 100 rules tried some luck is likely."
out['note_ko']="코스피 회사를 아무거나 골라 오후 세 시 직전에 사고 다음 날 아침에 팔았습니다. 한 해 합계는 %s원이지만 앞 반년과 뒤 반년의 결과가 크게 달랐습니다."%format(int(round(tot)),',')
json.dump(out,open(H+'out/s023.json','w'),ensure_ascii=False,indent=1)
print(json.dumps(out,ensure_ascii=False))
