import pandas as pd, numpy as np, json, hashlib
H='.'
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
by_day={d:g.set_index('code') for d,g in df.groupby('date')}
def simulate():
    held={}  # code -> dict
    trades=[]
    def sell(c,d,p,reason):
        h=held.pop(c); trades.append([c,h['bd'],h['buy'],d,p,reason,h['bi']])
    for d in test:
        g=by_day[d]; i=idx[d]
        for c in sorted(held):
            if c not in g.index: continue
            h=held[c]
            if h['flag'] or i-h['bi']>=5:
                sell(c,d,g.at[c,'t0900'],'cut88' if h['flag'] else 'time')
        # buy t1500
        free=10-len(held)
        if free>0:
            cand=g[(g.t1500>0)&g.s_ret20.notna()]
            cand=cand[[c not in held for c in cand.index]]
            cand=cand.reset_index().sort_values(['s_ret20','code'],ascending=[False,True])
            for _,r in cand.head(min(10,free)).iterrows():
                held[r.code]={'bd':d,'buy':r.t1500,'bi':i,'flag':False}
        for c in sorted(held):
            if c not in g.index: continue
            h=held[c]
            if g.at[c,'t1530']<=h['buy']*0.88: h['flag']=True
    for c in list(held):
        s=df[(df.code==c)&(df.date<='2026-12-04')].sort_values('date').iloc[-1]
        sell(c,s.date,s.t1530,'end') if False else None
        h=held.pop(c); trades.append([c,h['bd'],h['buy'],s.date,s.t1530,'end',h['bi']])
    return trades
def net(b,s,sd,fm=1,nocost=False):
    if nocost: return s/b-1
    tax=0.0015 if sd<'2026-01-01' else 0.0020
    return s*(1-fm*(0.00015+tax))/(b*(1+fm*0.00015))-1
T=simulate()
rows=[]
for c,bd,bp,sd,sp,r,bi in T:
    rows.append(dict(code=c,bd=bd,bp=bp,sd=sd,sp=sp,r=r,hold=idx[sd]-bi,net=net(bp,sp,sd)))
t=pd.DataFrame(rows); t['won']=t.net*10000
res={}
res['n']=len(t); res['won_total']=round(t.won.sum(),1); res['won_avg']=round(t.won.mean(),1)
res['win_share']=round((t.net>0).mean(),4); res['hold_avg']=round(t.hold.mean(),2)
res['first_total']=round(t[t.bd<'2026-06-26'].won.sum(),1); res['second_total']=round(t[t.bd>='2026-06-26'].won.sum(),1)
ds=t.groupby('sd').won.sum().reindex(test,fill_value=0); cs=ds.cumsum().values
peak=np.maximum.accumulate(np.concatenate([[0],cs]))[1:]
res['mdd']=round((cs-peak).min(),1)
m=json.load(open('main/m085.json')); mm=m['metrics']
mis=[]
for k in ['n','won_total','won_avg','win_share','hold_avg','first_total','second_total','mdd']:
    if abs(res[k]-mm[k])>(0 if k=='n' else (0.5 if k not in('win_share','hold_avg') else 0.01)): mis.append(f"{k}: mine {res[k]} vs {mm[k]}")
mine=sorted([(r.code,r.bd,r.bp,r.sd,r.sp,r.r) for r in t.itertuples()],key=lambda x:(x[1],x[0]))
an=sorted([(a[0],a[1],a[2],a[3],a[4],a[5]) for a in m['trades']],key=lambda x:(x[1],x[0]))
fd=None
for a,b in zip(mine,an):
    if a[:5]!=b[:5] or a[5]!=b[5]:
        fd=f"mine {a} vs analyst {b}";break
if fd is None and len(mine)!=len(an): fd='length differs'
bd=t.groupby('bd').won.sum().reindex(test,fill_value=0).values
rng=np.random.default_rng(9085)
bs=np.array([rng.choice(bd,len(bd),replace=True).sum() for _ in range(1000)])
res['boot_lo']=round(np.percentile(bs,2.5),1); res['boot_hi']=round(np.percentile(bs,97.5),1); res['boot_pos']=round((bs>0).mean(),3)
res['no_cost_total']=round(sum(net(r.bp,r.sp,r.sd,nocost=True) for r in t.itertuples())*10000,1)
res['double_cost_total']=round(sum(net(r.bp,r.sp,r.sd,fm=2) for r in t.itertuples())*10000,1)
mo=t.groupby(t.bd.str[:7]).won.sum()
mo=mo.reindex([f'2026-{k:02d}' for k in range(1,13)],fill_value=0)
res['months_pos']=f"{int((mo>0).sum())}/12"; w=mo.idxmin(); res['worst_month']=[w,round(mo[w],1)]
res['mismatch']=mis; res['first_diff']=fd
print(res, mo.round(0).to_dict())
json.dump(res,open('out/_tmp085.json','w'),ensure_ascii=False)
