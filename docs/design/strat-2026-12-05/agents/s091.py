import pandas as pd, numpy as np, json, hashlib, operator as op
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents/'
NNN=91
S=json.load(open(H+'strategies.json'))['items'][NNN-1]
df=pd.read_csv(H+'table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
OPS={'<':op.lt,'>':op.gt,'<=':op.le,'>=':op.ge,'==':op.eq,'!=':op.ne}
by={d:g.set_index('code') for d,g in df.groupby('date')}
def run(feem=1.0):
    fee=0.00015*feem
    held={}; trades=[]
    def tax(d): return (0.0015 if d<'2026-01-01' else 0.0020)*feem
    def sell(c,d,p,reason):
        b=held.pop(c); net=p*(1-fee-tax(d))/(b['p']*(1+fee))-1
        trades.append([c,b['d'],b['p'],d,p,reason,net,idx[d]-idx[b['d']]])
    for d in test:
        g=by[d]
        for c in sorted(held):
            if c in g.index and idx[d]-idx[held[c]['d']]>=S['exit']['after'] and S['exit']['at']=='open':
                sell(c,d,g.at[c,'t0900'],'time')
        # buy at t1500
        ok=True
        if S['dow'] is not None and pd.Timestamp(d).weekday() not in S['dow']: ok=False
        if ok:
            cand=g[g['t1500']>0]
            cand=cand[[c not in held for c in cand.index]]
            for col,o,v in S['pick']['where']:
                cand=cand[OPS[o](cand[col],v)&cand[col].notna()]
            cand=cand[cand[S['pick']['by']].notna()]
            cand=cand.reset_index().sort_values([S['pick']['by'],'code'],ascending=[S['pick']['order']=='asc',True])
            for _,r in cand.head(min(10,10-len(held))).iterrows():
                held[r.code]={'d':d,'p':r.t1500}
    last=test[-1]
    for c in sorted(held):
        sub=df[(df.code==c)&(df.date<=last)&(df.date>='2026-01-09')]
        sell(c,sub.date.iloc[-1],sub.t1530.iloc[-1],'end')
    return trades
tr=run(); T=pd.DataFrame(tr,columns=['c','bd','bp','sd','sp','why','net','hold']); T['won']=T.net*10000
r=lambda x:round(float(x),1)
n=len(T); tot=T.won.sum()
first=T[T.bd<'2026-06-26'].won.sum(); second=T[T.bd>='2026-06-26'].won.sum()
ds=T.groupby('sd').won.sum().reindex(test,fill_value=0).cumsum().values
pk=np.maximum.accumulate(np.concatenate([[0],ds]))[1:]; mdd=(ds-pk).min()
byd=T.groupby('bd').won.sum().reindex(test,fill_value=0).values
rng=np.random.default_rng(9000+NNN)
bs=np.array([byd[rng.integers(0,len(byd),len(byd))].sum() for _ in range(1000)])
T2=pd.DataFrame(run(2.0),columns=['c','bd','bp','sd','sp','why','net','hold']); T2['won']=T2.net*10000
nc=(T.sp/T.bp-1).mul(10000).sum()
T['m']=T.bd.str[:7]; ms=T.groupby('m').won.sum().reindex([f'2026-{i:02d}' for i in range(1,13)],fill_value=0)
M=json.load(open(H+'main/m091.json')); mm=M['metrics']
mis=[]
mine={'n':n,'won_total':tot,'won_avg':T.won.mean(),'win_share':(T.net>0).mean(),'hold_avg':T.hold.mean(),'first_total':first,'second_total':second,'mdd':mdd}
for k,v in mine.items():
    a=mm[k]
    if k=='n': 
        if a!=v: mis.append(f'n {v} vs {a}')
    elif k in('win_share','hold_avg'):
        if abs(a-v)>0.005: mis.append(f'{k} {v:.4f} vs {a}')
    elif abs(a-v)>0.5: mis.append(f'{k} {v:.1f} vs {a}')
fd=None
at=M['trades']
for i,(x,y) in enumerate(zip(tr,at)):
    if x[:6]!=y[:6] or abs(x[2]-y[2])>1e-6 or abs(x[4]-y[4])>1e-6:
        fd=f'trade {i}: mine {x[:6]} vs analyst {y[:6]}'; break
print(mis,fd,len(tr),len(at))
ko=S['ko']
out=dict(id=91,ko=ko,n=n,won_total=r(tot),won_avg=r(T.won.mean()),win_share=round((T.net>0).mean(),4),hold_avg=round(T.hold.mean(),3),first_total=r(first),second_total=r(second),mdd=r(mdd),mismatch=mis,first_diff=fd,boot_lo=r(np.percentile(bs,2.5)),boot_hi=r(np.percentile(bs,97.5)),boot_pos=float((bs>0).mean()),no_cost_total=r(nc),double_cost_total=r(T2.won.sum()),months_pos=f'{int((ms>0).sum())}/12',worst_month=[ms.idxmin(),r(ms.min())],
luck='',note_ko='')
json.dump(out,open(H+'out/s091.json','w'),ensure_ascii=False,indent=1)
print(out)
