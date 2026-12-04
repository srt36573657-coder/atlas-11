import pandas as pd, numpy as np, json
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents'
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
by={d:g.set_index('code') for d,g in df.groupby('date')}
def sim(cm=1):
    fee=0.00015*cm
    held={}; tr=[]
    def sell(c,d,p,why):
        b=held.pop(c); tax=(0.0015 if d<'2026-01-01' else 0.0020)*cm
        net=p*(1-fee-tax)/(b['p']*(1+fee))-1
        tr.append([c,b['d'],b['p'],d,p,why,net,idx[d]-idx[b['d']]])
    for d in test:
        g=by[d]
        for c in sorted(held):
            if c not in g.index: continue
            b=held[c]
            if b['flag']: sell(c,d,g.at[c,'t0900'],'cut88')
            elif idx[d]-idx[b['d']]>=5: sell(c,d,g.at[c,'t0900'],'time')
        free=10-len(held)
        if free>0:
            x=g[(g.t1500>0)&(g.s_volr>=2)&(g.s_day>0)&g.s_volr.notna()]
            x=x[[c not in held for c in x.index]]
            x=x.reset_index().sort_values(['s_volr','code'],ascending=[False,True])
            for _,r in x.head(free).iterrows():
                held[r.code]={'d':d,'p':r.t1500,'flag':False}
        for c in sorted(held):
            if c not in g.index: continue
            b=held[c]
            if g.at[c,'t1530']<=b['p']*0.88: b['flag']=True
    for c in list(held):
        s=df[(df.code==c)&(df.date<='2026-12-04')&(df.t1530>0)].sort_values('date').iloc[-1]
        sell(c,s.date,s.t1530,'end')
    return tr
tr=sim()
T=pd.DataFrame(tr,columns=['c','bd','bp','sd','sp','why','net','hold']); T['won']=T.net*10000
m={'n':len(T),'won_total':T.won.sum(),'won_avg':T.won.mean(),'win_share':(T.net>0).mean(),'hold_avg':T.hold.mean(),
 'first_total':T[T.bd<'2026-06-26'].won.sum(),'second_total':T[T.bd>='2026-06-26'].won.sum()}
ds=T.groupby('sd').won.sum().reindex(test,fill_value=0).cumsum().values
pk=np.maximum.accumulate(np.concatenate([[0],ds]))[1:]
m['mdd']=(ds-pk).min()
a=json.load(open(H+'/main/m087.json'))
am=a['metrics']; mis=[]
for k in m:
    if k=='n':
        if m[k]!=am[k]: mis.append(f'n {m[k]} vs {am[k]}')
    elif abs(m[k]-am[k])>0.5 and not (k in('win_share','hold_avg') and abs(m[k]-am[k])<0.5): mis.append(f'{k} {m[k]:.2f} vs {am[k]}')
at=[(t[0],t[1],t[2],t[3],t[4],t[5]) for t in a['trades']]
mt=[(t[0],t[1],t[2],t[3],t[4],t[5]) for t in tr]
fd=None
sa=sorted(at,key=lambda t:(t[1],t[0])); sm=sorted(mt,key=lambda t:(t[1],t[0]))
for x,y in zip(sa,sm):
    if x[:5]!=y[:5] or x[5]!=y[5]: fd=f'analyst {x} mine {y}';break
if fd is None and len(sa)!=len(sm): fd='length differs'
dsb=T.groupby('bd').won.sum().reindex(test,fill_value=0).values
rng=np.random.default_rng(9087)
bs=np.array([dsb[rng.integers(0,219,219)].sum() for _ in range(1000)])
nc=sum(t[4]/t[2]-1 for t in tr)*10000
dc=sim(2); dct=sum(t[6] for t in dc)*10000
T['mo']=T.bd.str[:7]; mo=T.groupby('mo').won.sum().reindex([f'2026-{i:02d}' for i in range(1,13)],fill_value=0)
out={'id':87,'ko':'거래가 몰리고 오른 · 5장날 · 88원 줄','n':int(m['n']),'won_total':round(m['won_total'],1),'won_avg':round(m['won_avg'],1),
'win_share':round(m['win_share'],4),'hold_avg':round(m['hold_avg'],2),'first_total':round(m['first_total'],1),'second_total':round(m['second_total'],1),
'mdd':round(m['mdd'],1),'mismatch':mis,'first_diff':fd,'boot_lo':round(np.percentile(bs,2.5),1),'boot_hi':round(np.percentile(bs,97.5),1),
'boot_pos':round((bs>0).mean(),3),'no_cost_total':round(nc,1),'double_cost_total':round(dct,1),'months_pos':f'{(mo>0).sum()}/12',
'worst_month':[mo.idxmin(),round(mo.min(),1)]}
json.dump(out,open(H+'/out/s087.json','w'),ensure_ascii=False)
print(out)
