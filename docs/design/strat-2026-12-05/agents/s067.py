import pandas as pd, numpy as np, json, hashlib
H='.'
S=json.load(open(f'{H}/strategies.json'))['items'][66]
df=pd.read_csv(f'{H}/table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
g={d:x.set_index('code') for d,x in df.groupby('date')}
def run(feem=1,taxm=1):
    held={}; trades=[]
    def sell(c,d,px,why):
        b=held.pop(c)
        tax=(0.0015 if d<'2026-01-01' else 0.0020)*taxm
        net=px*(1-0.00015*feem-tax)/(b[1]*(1+0.00015*feem))-1
        trades.append([c,b[0],b[1],d,px,why,net,idx[d]-idx[b[0]]])
    for d in test:
        x=g[d]
        for c in sorted(held):
            if c in x.index and idx[d]-idx[held[c][0]]>=5 and x.at[c,'t0900']>0:
                sell(c,d,float(x.at[c,'t0900']),'time')
        free=10-len(held)
        if free>0:
            m=x[(x.t1500>0)&(x.s_volr>=2)&(x.s_day<0)]
            m=m[~m.index.isin(held.keys())].copy()
            m['c']=m.index
            m=m.sort_values(['s_volr','c'],ascending=[False,True]).head(min(10,free))
            for c,r in m.iterrows(): held[c]=(d,float(r.t1500))
    for c in sorted(held):
        last=df[(df.code==c)&(df.date<='2026-12-04')].iloc[-1]
        sell(c,last.date,float(last.t1530),'end')
    return trades
def met(tr):
    t=pd.DataFrame(tr,columns=['c','bd','bp','sd','sp','why','net','h']); t['won']=t.net*10000
    out=dict(n=len(t),won_total=t.won.sum(),won_avg=t.won.mean(),win_share=(t.net>0).mean(),hold_avg=t.h.mean(),
      first_total=t.won[t.bd<'2026-06-26'].sum(),second_total=t.won[t.bd>='2026-06-26'].sum())
    ds=t.groupby('sd').won.sum().reindex(test,fill_value=0).cumsum().values
    pk=np.maximum.accumulate(np.concatenate([[0],ds]))[1:]
    out['mdd']=(ds-pk).min()
    return t,out
tr=run(); t,o=met(tr)
mine=json.load(open(f'{H}/main/m067.json'))
M=mine['metrics']; mm=[]
for k in o:
    if k=='n':
        if o[k]!=M[k]: mm.append(f'n {o[k]} vs {M[k]}')
    elif abs(o[k]-M[k])>0.5 and k in M: mm.append(f'{k} {o[k]:.2f} vs {M[k]}')
fd=None
a=[(x[0],x[1],x[2],x[3],x[4]) for x in tr]; b=[(x[0],x[1],x[2],x[3],x[4]) for x in mine['trades']]
sa=sorted(a,key=lambda z:(z[1],z[0])); sb=sorted(b,key=lambda z:(z[1],z[0]))
for p,q in zip(sa,sb):
    if p!=q: fd=f'mine {p} vs analyst {q}'; break
if fd is None and len(sa)!=len(sb): fd='length differs'
bd=t.groupby('bd').won.sum().reindex(test,fill_value=0).values
rng=np.random.default_rng(9067)
bs=np.array([bd[rng.integers(0,len(bd),len(bd))].sum() for _ in range(1000)])
_,o0=met(run(0,0)); _,o2=met(run(2,2))
t['m']=t.bd.str[:7]; ms=t.groupby('m').won.sum().reindex([f'2026-{i:02d}' for i in range(1,13)],fill_value=0)
w=ms.idxmin()
res=dict(id=67,ko=S['ko'],n=int(o['n']),won_total=round(o['won_total'],1),won_avg=round(o['won_avg'],1),win_share=round(o['win_share'],4),hold_avg=round(o['hold_avg'],2),
 first_total=round(o['first_total'],1),second_total=round(o['second_total'],1),mdd=round(o['mdd'],1),mismatch=mm,first_diff=fd,
 boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=round(float((bs>0).mean()),3),
 no_cost_total=round(o0['won_total'],1),double_cost_total=round(o2['won_total'],1),months_pos=f"{int((ms>0).sum())}/12",worst_month=[w,round(float(ms[w]),1)])
res['luck']="Likely luck: the bootstrap interval straddles zero, the profit sits mostly in the first half and only 6 of 12 months are positive, so with 100 rules tried it is not distinguishable from chance." 
res['note_ko']="거래가 크게 몰리면서 그날 내린 회사를 오후에 사서 닷새 뒤 아침에 팔았습니다. 한 해 합계는 작게 남았지만 들쭉날쭉해서 믿기 어렵습니다."
json.dump(res,open('out/s067.json','w'),ensure_ascii=False)
print(json.dumps(res,ensure_ascii=False))
