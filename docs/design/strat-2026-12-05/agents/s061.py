import json, hashlib, numpy as np, pandas as pd
H='.'
NNN=61
S=json.load(open(f'{H}/strategies.json'))['items'][NNN-1]
M=json.load(open(f'{H}/main/m{NNN:03d}.json'))
df=pd.read_csv(f'{H}/table.csv.gz',dtype={'code':str})
dates=sorted(df['date'].unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
byday={d:g.set_index('code') for d,g in df.groupby('date')}
ex=S['exit']; K=S['pick']['k']
def run(feem=1.0):
    fee=0.00015*feem
    held={}; trades=[]
    def sell(code,d,px,why):
        p=held.pop(code)
        tax=(0.0015 if d<'2026-01-01' else 0.0020)*feem
        net=px*(1-fee-tax)/(p['bp']*(1+fee))-1
        trades.append([code,p['bd'],p['bp'],d,px,why,net,idx[d]-idx[p['bd']]])
    for d in test:
        g=byday[d]; i=idx[d]
        for c in sorted(held):
            if c not in g.index: continue
            p=held[c]
            if p['flag']: sell(c,d,g.at[c,'t0900'],'trail')
            elif ex['at']=='open' and i-idx[p['bd']]>=ex['after']: sell(c,d,g.at[c,'t0900'],'time')
        # buy t1500
        cand=g[(g['t1500']>0)&(g['s_hi20']>0)]
        cand=cand[np.array([c not in held for c in cand.index],dtype=bool)]
        cand=cand.assign(sc=cand['s_hi20']).dropna(subset=['sc']).reset_index().sort_values(['sc','code'],ascending=[False,True])
        for _,r in cand.head(min(K,10-len(held))).iterrows():
            held[r['code']]=dict(bd=d,bp=r['t1500'],peak=r['t1500'],flag=False)
        for c in sorted(held):
            if c not in g.index: continue
            p=held[c]; cl=g.at[c,'t1530']
            if ex['cut88'] and cl<=p['bp']*0.88: p['flag']=True
            elif ex['trail']:
                p['peak']=max(p['peak'],cl)
                if cl<=p['peak']*(1-ex['trail']): p['flag']=True
    for c in list(held):
        sub=df[(df.code==c)&(df.date<='2026-12-04')].sort_values('date').iloc[-1]
        sell(c,sub['date'],sub['t1530'],'end')
    return trades
def stats(tr):
    t=pd.DataFrame(tr,columns='code bd bp sd sp why net hold'.split()); t['won']=t.net*10000
    return t
t=stats(run()); 
mdaily=t.groupby('sd').won.sum().reindex(test,fill_value=0).cumsum().values
run_=np.concatenate([[0],mdaily]); mdd=float((run_-np.maximum.accumulate(run_)).min())
res=dict(id=NNN,ko=S['ko'],n=int(len(t)),won_total=round(t.won.sum(),1),won_avg=round(t.won.mean(),2),
 win_share=round((t.net>0).mean(),4),hold_avg=round(t.hold.mean(),2),
 first_total=round(t[t.bd<'2026-06-26'].won.sum(),1),second_total=round(t[t.bd>='2026-06-26'].won.sum(),1),mdd=round(mdd,1))
m=M['metrics']; mis=[]
for k in ['n','won_total','won_avg','win_share','hold_avg','first_total','second_total','mdd']:
    tol=0 if k=='n' else (0.5 if k not in('win_share','hold_avg') else 0.005)
    if abs(res[k]-m[k])>tol: mis.append(f"{k}: mine {res[k]} vs analyst {m[k]}")
fd=None
if mis:
    at=M['trades']; mine=t[['code','bd','bp','sd','sp','why','net','hold']].values.tolist()
    for a,b in zip(mine,at):
        if a[0]!=b[0] or a[1]!=b[1] or a[3]!=b[3] or abs(a[2]-b[2])>1e-6 or abs(a[4]-b[4])>0.01 or a[5]!=b[5]:
            fd=f"mine {a} vs analyst {b}"; break
    if fd is None: fd=f"lengths {len(mine)} vs {len(at)}"
bd=t.groupby('bd').won.sum().reindex(test,fill_value=0).values
rng=np.random.default_rng(9000+NNN)
bs=np.array([bd[rng.integers(0,len(bd),len(bd))].sum() for _ in range(1000)])
nc=0
def tot(feem,fee0=False):
    tr=run(feem); return stats(tr).won.sum()
# no cost: feem=0
nocost=tot(0.0); dbl=tot(2.0)
t['mo']=t.bd.str[:7]
mo=t.groupby('mo').won.sum().reindex([f'2026-{m:02d}' for m in range(1,13)],fill_value=0)
res.update(mismatch=mis,first_diff=fd,boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),
 boot_pos=round(float((bs>0).mean()),3),no_cost_total=round(nocost,1),double_cost_total=round(dbl,1),
 months_pos=f"{int((mo>0).sum())}/12",worst_month=[mo.idxmin(),round(float(mo.min()),1)])
json.dump(res,open(f'{H}/out/s061.json','w'),ensure_ascii=False,indent=1)
print(json.dumps(res,ensure_ascii=False)); print(t.why.value_counts().to_dict())
