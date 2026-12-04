import pandas as pd, numpy as np, json, hashlib, operator as op
H='.'
NNN=74
R=json.load(open(f'{H}/strategies.json'))['items'][NNN-1]
df=pd.read_csv(f'{H}/table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
OPS={'>':op.gt,'>=':op.ge,'<':op.lt,'<=':op.le,'==':op.eq,'!=':op.ne}
byd={d:g.set_index('code') for d,g in df.groupby('date')}
def run(fee=0.00015,taxm=1.0):
    held={}; trades=[]
    def tax(d): return (0.0015 if d<'2026-01-01' else 0.0020)*taxm
    def net(b,s,d): return s*(1-fee*1-tax(d)/1*1 if False else 1-fee-tax(d))/(b*(1+fee))-1
    for d in test:
        g=byd[d]
        for c in sorted(held):
            if c in g.index and R['exit']['at']=='open' and idx[d]-idx[held[c][0]]>=R['exit']['after']:
                p=g.at[c,'t0900']; b=held[c]
                trades.append((c,b[0],b[1],d,p,net(b[1],p,d),idx[d]-idx[b[0]])); del held[c]
        # buy at t1500
        if R['dow'] is not None and pd.Timestamp(d).weekday() not in R['dow']: continue
        if not all(OPS[o](g.iloc[0][col],v) if pd.notna(g.iloc[0][col]) else False for col,o,v in R['market']): continue
        cand=g[(g['t1500']>0)&g[R['pick']['by']].notna()]
        cand=cand[[c not in held for c in cand.index]]
        for col,o,v in R['pick']['where']:
            cand=cand[cand[col].notna()&OPS[o](cand[col],v)]
        if R['pick']['mkt']: cand=cand[cand.market==R['pick']['mkt']]
        cand=cand.assign(code_=cand.index).sort_values([R['pick']['by'],'code_'],ascending=[R['pick']['order']=='asc',True])
        for c in cand.index[:min(10,10-len(held))]:
            held[c]=(d,cand.at[c,'t1500'])
    last=test[-1]
    for c in sorted(held):
        b=held[c]; gg=df[(df.code==c)&(df.date<=last)].iloc[-1]
        trades.append((c,b[0],b[1],gg.date,gg.t1530,net(b[1],gg.t1530,gg.date),idx[gg.date]-idx[b[0]]))
    return trades
T=run()
won=np.array([t[5]*10000 for t in T])
def mdd(T):
    s=pd.Series(0.0,index=test)
    for t in T: s[t[3]]+=t[5]*10000
    c=s.cumsum().values; pk=np.maximum.accumulate(np.r_[0,c])[1:]  # peak starts at 0
    return float((c-pk).min())
buyd=np.array([t[1] for t in T])
m=dict(n=len(T),won_total=won.sum(),won_avg=won.mean(),win_share=(won>0).mean(),hold_avg=np.mean([t[6] for t in T]),
 first_total=won[buyd<'2026-06-26'].sum(),second_total=won[buyd>='2026-06-26'].sum(),mdd=mdd(T))
A=json.load(open(f'{H}/main/m074.json')); am=A['metrics']
mis=[]
for k in ['n','won_total','won_avg','win_share','hold_avg','first_total','second_total','mdd']:
    tol=0 if k=='n' else (0.5 if k in('won_total','first_total','second_total','mdd') else 0.01 if k=='won_avg' else 0.001)
    if abs(m[k]-am[k])>tol: mis.append(f'{k}: mine {m[k]:.4f} vs {am[k]:.4f}')
fd=None
mine=[(t[0],t[1],round(t[2],4),t[3],round(t[4],4)) for t in T]
theirs=[(t[0],t[1],round(t[2],4),t[3],round(t[4],4)) for t in A['trades']]
if mine!=theirs:
    for a,b in zip(sorted(mine,key=lambda x:(x[1],x[0])),sorted(theirs,key=lambda x:(x[1],x[0]))):
        if a!=b: fd=f'mine {a} vs analyst {b}';break
    else: fd='length differs'
bd=pd.Series(0.0,index=test)
for t in T: bd[t[1]]+=t[5]*10000
rng=np.random.default_rng(9000+NNN)
v=bd.values; bs=np.array([v[rng.integers(0,len(v),len(v))].sum() for _ in range(1000)])
nc=sum((t[4]/t[2]-1)*10000 for t in T)
dc=run(0.0003,2.0); dct=sum(t[5]*10000 for t in dc)
mon=pd.Series(won).groupby([b[:7] for b in buyd]).sum().reindex([f'2026-{i:02d}' for i in range(1,13)],fill_value=0)
out=dict(id=NNN,ko=R['ko'],n=m['n'],won_total=round(m['won_total'],1),won_avg=round(m['won_avg'],2),win_share=round(m['win_share'],4),hold_avg=round(m['hold_avg'],2),
 first_total=round(m['first_total'],1),second_total=round(m['second_total'],1),mdd=round(m['mdd'],1),mismatch=mis,first_diff=fd,
 boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=round(float((bs>0).mean()),3),
 no_cost_total=round(nc,1),double_cost_total=round(dct,1),months_pos=f'{int((mon>0).sum())}/12',worst_month=[mon.idxmin(),round(float(mon.min()),1)])
print(out)
json.dump(out,open(f'{H}/out/s074.json','w'),ensure_ascii=False)
