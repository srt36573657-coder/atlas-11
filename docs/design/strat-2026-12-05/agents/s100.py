import pandas as pd, numpy as np, json, hashlib
H='.'
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
byd={d:g.set_index('code') for d,g in df.groupby('date')}
def sim(mult=1.0):
    fee=0.00015*mult
    held={}  # code->(buy,bd)
    tr=[]
    def tax(d): return (0.0015 if d<'2026-01-01' else 0.0020)*mult
    for d in test:
        g=byd[d]
        for c in sorted(held):
            if c in g.index and idx[d]-idx[held[c][1]]>=1:
                b,bd=held.pop(c); s=g.at[c,'t0900']
                tr.append((c,bd,b,d,s,'time',s*(1-fee-tax(d))/(b*(1+fee))-1,idx[d]-idx[bd]))
        free=10-len(held)
        if free>0:
            x=g[(g.t1500>0)&(g.capRank<=100)&g.s_day.notna()&(~g.index.isin(list(held)))]
            x=x.reset_index().sort_values(['s_day','code'])
            for _,r in x.head(free).iterrows(): held[r.code]=(r.t1500,d)
    # buys store with buy price; need buy date, done above
    last=test[-1]
    for c in sorted(held):
        b,bd=held[c]
        gg=df[(df.code==c)&(df.date<=last)].sort_values('date').iloc[-1]
        s=gg.t1530; d=gg.date
        tr.append((c,bd,b,d,s,'end',s*(1-fee-tax(d))/(b*(1+fee))-1,idx[d]-idx[bd]))
    return tr
tr=sim()
net=np.array([t[6] for t in tr]); won=net*10000
def metrics(tr):
    won=np.array([t[6] for t in tr])*10000
    n=len(tr)
    sd=pd.Series(0.0,index=test)
    for t in tr: sd[t[3]]+=t[6]*10000
    cum=sd.cumsum().values; peak=np.maximum.accumulate(np.concatenate([[0],cum]))[1:]
    mdd=(cum-peak).min()
    return dict(n=n,won_total=won.sum(),won_avg=won.mean(),win_share=(won>0).mean(),hold_avg=np.mean([t[7] for t in tr]),
      first_total=sum(t[6]*10000 for t in tr if t[1]<'2026-06-26'),second_total=sum(t[6]*10000 for t in tr if t[1]>='2026-06-26'),mdd=mdd)
M=metrics(tr)
A=json.load(open('main/m100.json'))
am=A['metrics']; mism=[]
for k in M:
    if k=='n':
        if M[k]!=am[k]: mism.append(f'n {M[k]} vs {am[k]}')
    elif abs(M[k]-am[k])>0.5 and not (k in('win_share','hold_avg') and abs(M[k]-am[k])<1e-3): mism.append(f'{k} {M[k]:.1f} vs {am[k]}')
first=None
at=[tuple(t) for t in A['trades']]
mine=sorted(tr,key=lambda t:(t[1],t[0])); theirs=sorted(at,key=lambda t:(t[1],t[0]))
for a,b in zip(mine,theirs):
    if a[:2]!=b[:2] or a[3]!=b[3] or abs(a[2]-b[2])>1e-6 or abs(a[4]-b[4])>1e-6:
        first=f'mine {a[:5]} vs analyst {b[:5]}'; break
if first is None and len(mine)!=len(theirs): first='length differs'
bd=pd.Series(0.0,index=test)
for t in tr: bd[t[1]]+=t[6]*10000
rng=np.random.default_rng(9100)
v=bd.values; bs=np.array([v[rng.integers(0,219,219)].sum() for _ in range(1000)])
nc=sum(t[2] and (t[4]/t[2]-1)*10000 for t in tr)
dc=sum(t[6]*10000 for t in sim(2.0))
mo=pd.Series(0.0,index=[f'2026-{m:02d}' for m in range(1,13)])
for t in tr: mo[t[1][:7]]+=t[6]*10000
w=mo.idxmin()
r=dict(id=100,ko=json.load(open('strategies.json'))['items'][99]['ko'],n=M['n'],won_total=round(M['won_total'],1),won_avg=round(M['won_avg'],2),win_share=round(M['win_share'],4),hold_avg=round(M['hold_avg'],3),
 first_total=round(M['first_total'],1),second_total=round(M['second_total'],1),mdd=round(M['mdd'],1),mismatch=mism,first_diff=first,
 boot_lo=round(np.percentile(bs,2.5),1),boot_hi=round(np.percentile(bs,97.5),1),boot_pos=round((bs>0).mean(),3),
 no_cost_total=round(nc,1),double_cost_total=round(dc,1),months_pos=f'{(mo>0).sum()}/12',worst_month=[w,round(mo[w],1)])
r['luck']=f"With a bootstrap interval spanning zero, profit only in the first half (second half {r['second_total']}), and 100 rules tried, this profit is most likely luck."
r['note_ko']="큰 회사 백 곳 가운데 그날 가장 많이 내린 열 곳을 오후 세 시 직전에 사서 다음 날 아침 아홉 시에 팔았습니다. 전반 반년은 벌었지만 후반 반년은 잃어서 믿기 어렵습니다."
json.dump(r,open('out/s100.json','w'),ensure_ascii=False)
print(json.dumps(r,ensure_ascii=False))
