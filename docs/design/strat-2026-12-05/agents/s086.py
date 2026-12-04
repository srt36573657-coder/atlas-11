import pandas as pd, numpy as np, json
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents/'
df=pd.read_csv(H+'table.csv.gz',dtype={'code':str})
R=json.load(open(H+'strategies.json'))['items'][85]
alld=sorted(df.date.unique()); idx={d:i for i,d in enumerate(alld)}
test=[d for d in alld if '2026-01-09'<=d<='2026-12-04']
rows={d:g.set_index('code') for d,g in df.groupby('date')}
def sim(mult=1.0):
    held={}; trades=[]
    def sell(c,d,p,why):
        b=held.pop(c); trades.append((c,b['d'],b['p'],d,p,why,b['i']))
    for d in test:
        g=rows[d]; i=idx[d]
        for c in sorted(held):
            if c not in g.index: continue
            h=held[c]
            if h['flag'] or i-h['i']>=5:
                sell(c,d,g.at[c,'t0900'],'cut88' if h['flag'] else 'time')
        cand=g[(g.t1500>0)&g.s_day.notna()]
        cand=cand[~cand.index.isin(held)]
        cand=cand.assign(cc=cand.index).sort_values(['s_day','cc'])
        for c in cand.index[:10-len(held)]:
            held[c]={'d':d,'p':g.at[c,'t1500'],'i':i,'flag':False}
        for c in sorted(held):
            if c in g.index:
                h=held[c]
                if g.at[c,'t1530']<=h['p']*0.88: h['flag']=True
    last=test[-1]
    for c in sorted(held):
        sub=df[(df.code==c)&(df.date<=last)].sort_values('date')
        r=sub.iloc[-1]; sell(c,r.date,r.t1530,'end')
    out=[]
    for c,bd,bp,sd,sp,why,bi in trades:
        fee=0.00015*mult; tax=(0.0015 if sd<'2026-01-01' else 0.0020)*mult
        net=sp*(1-fee-tax)/(bp*(1+fee))-1
        out.append([c,bd,bp,sd,sp,why,net,idx[sd]-bi])
    return out
def nocost(t):
    return sum((x[4]/x[2]-1)*10000 for x in t)
T=sim(); T2=sim(2.0)
won=np.array([x[6]*1e4 for x in T])
n=len(T)
tot=won.sum()
bd=pd.Series(won,index=[x[1] for x in T]).groupby(level=0).sum().reindex(test,fill_value=0).values
sd=pd.Series(won,index=[x[3] for x in T]).groupby(level=0).sum().reindex(test,fill_value=0).values
cs=np.cumsum(sd); mdd=float(min(0,(cs-np.maximum.accumulate(np.maximum(cs,0))).min()))
bds=[x[1] for x in T]
first=sum(w for w,b in zip(won,bds) if b<'2026-06-26'); second=tot-first
rng=np.random.default_rng(9086)
bs=np.array([bd[rng.integers(0,219,219)].sum() for _ in range(1000)])
months=pd.Series(won,index=[b[:7] for b in bds]).groupby(level=0).sum()
months=months.reindex([f'2026-{m:02d}' for m in range(1,13)],fill_value=0)
M=json.load(open(H+'main/m086.json')); mm=M['metrics']
mine=dict(n=n,won_total=tot,won_avg=won.mean(),win_share=(won>0).mean(),hold_avg=np.mean([x[7] for x in T]),first_total=first,second_total=second,mdd=mdd)
mis=[]
for k,v in mine.items():
    if k=='n':
        if v!=mm[k]: mis.append(f'n {v} vs {mm[k]}')
    elif k in('win_share','hold_avg'):
        if abs(v-mm[k])>0.01: mis.append(f'{k} {v:.3f} vs {mm[k]}')
    elif abs(v-mm[k])>0.5: mis.append(f'{k} {v:.1f} vs {mm[k]}')
fd=None
at=M['trades']
for a,b in zip(T,at):
    if [a[0],a[1],a[3],a[5]]!=[b[0],b[1],b[3],b[5]] or abs(a[2]-b[2])>1e-6 or abs(a[4]-b[4])>1e-6:
        fd=f'mine {a[:6]} vs analyst {b[:6]}'; break
if fd is None and len(T)!=len(at): fd='length differs'
print(mis,fd,mine)
res=dict(id=86,ko=R['ko'],n=n,won_total=round(tot,1),won_avg=round(won.mean(),1),win_share=round((won>0).mean(),3),hold_avg=round(mine['hold_avg'],2),first_total=round(first,1),second_total=round(second,1),mdd=round(mdd,1),mismatch=mis,first_diff=fd,boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=round(float((bs>0).mean()),3),no_cost_total=round(nocost(T),1),double_cost_total=round(sum(x[6] for x in T2)*1e4,1),months_pos=f'{int((months>0).sum())}/12',worst_month=[months.idxmin(),round(float(months.min()),1)])
json.dump(res,open(H+'out/s086.json','w'),ensure_ascii=False)
print(res)
