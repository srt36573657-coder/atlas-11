import pandas as pd, numpy as np, json
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents'
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
rows={d:g.set_index('code') for d,g in df.groupby('date')}
def sim(fm=1,tm=1):
    held={};tr=[]
    def sell(c,d,px,why):
        b=held.pop(c); fee=0.00015*fm; tax=(0.0015 if d<'2026-01-01' else 0.0020)*tm
        net=px*(1-fee-tax)/(b[1]*(1+fee))-1
        tr.append([c,b[0],b[1],d,px,why,net,idx[d]-idx[b[0]]])
    for d in test:
        r=rows[d]
        for c in sorted(held):
            if c in r.index and idx[d]-idx[held[c][0]]>=1:
                sell(c,d,float(r.at[c,'t0900']),'time')
        n=10-len(held)
        if n>0:
            x=r[(r.t1500>0)&r.s_intra.notna()&~r.index.isin(list(held))]
            x=x.assign(cc=x.index).sort_values(['s_intra','cc'])
            for c in x.index[:n]: held[c]=(d,float(x.at[c,'t1500']))
    for c in sorted(held):
        g=df[(df.code==c)&(df.date<=test[-1])].sort_values('date')
        sell(c,g.date.iloc[-1],float(g.t1530.iloc[-1]),'end')
    return tr
tr=sim()
def stats(tr):
    won=np.array([t[6]*10000 for t in tr])
    return won
won=stats(tr)
first=sum(w for w,t in zip(won,tr) if t[1]<'2026-06-26')
by_sell=pd.Series(0.0,index=test)
for w,t in zip(won,tr): by_sell[t[3]]+=w
cs=np.concatenate([[0],by_sell.cumsum().values]); mdd=(cs-np.maximum.accumulate(cs)).min()
buyd=pd.Series(0.0,index=test)
for w,t in zip(won,tr): buyd[t[1]]+=w
rng=np.random.default_rng(9007)
bs=np.array([buyd.values[rng.integers(0,219,219)].sum() for _ in range(1000)])
nc=sum(stats(sim(0,0)))
dc=sum(stats(sim(2,2)))
mon={}
for w,t in zip(won,tr): mon[t[1][:7]]=mon.get(t[1][:7],0)+w
mp=sum(1 for m in range(1,13) if mon.get('2026-%02d'%m,0)>0)
wm=min(mon.items(),key=lambda kv:kv[1])
m=json.load(open(H+'/main/m007.json'));M=m['metrics']
mine=dict(n=len(tr),won_total=won.sum(),won_avg=won.mean(),win_share=(won>0).mean(),hold_avg=np.mean([t[7] for t in tr]),first_total=first,second_total=won.sum()-first,mdd=mdd)
mis=[]
for k,v in mine.items():
    if k=='n':
        if v!=M['n']: mis.append(f"n {v} vs {M['n']}")
    elif k in('win_share','hold_avg'):
        if abs(v-M[k])>0.001: mis.append(f"{k} {v:.4f} vs {M[k]}")
    elif abs(v-M[k])>0.5: mis.append(f"{k} {v:.1f} vs {M[k]}")
fd=None
A=m['trades']
for a,b in zip(tr,A):
    if a[:2]!=b[:2] or a[3]!=b[3] or abs(a[2]-b[2])>1e-6 or abs(a[4]-b[4])>1e-6 or abs(a[6]-b[6])>1e-9:
        fd=f"mine {a} vs analyst {b}";break
if fd is None and len(tr)!=len(A): fd='length differs'
out=dict(id=7,ko=M['ko'],n=len(tr),won_total=round(won.sum(),1),won_avg=round(won.mean(),1),win_share=round((won>0).mean(),4),hold_avg=round(mine['hold_avg'],3),first_total=round(first,1),second_total=round(won.sum()-first,1),mdd=round(mdd,1),mismatch=mis,first_diff=fd,boot_lo=round(np.percentile(bs,2.5),1),boot_hi=round(np.percentile(bs,97.5),1),boot_pos=round((bs>0).mean(),3),no_cost_total=round(nc,1),double_cost_total=round(dc,1),months_pos=f"{mp}/12",worst_month=[wm[0],round(wm[1],1)])
json.dump(out,open(H+'/out/s007.json','w'),ensure_ascii=False)
print(out)
