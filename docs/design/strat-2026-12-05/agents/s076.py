import pandas as pd, numpy as np, json, hashlib
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents'
NNN=76
S=json.load(open(H+'/strategies.json'))['items'][NNN-1]
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
rows={d:g.set_index('code') for d,g in df.groupby('date')}
def run(feemul=1.0,taxmul=1.0):
    fee=0.00015*feemul
    held={}; trades=[]
    def net(b,s,d):
        tax=(0.0015 if d<'2026-01-01' else 0.0020)*taxmul
        return s*(1-fee-tax)/(b*(1+fee))-1
    for d in test:
        r=rows[d]
        for c in sorted(held):
            if c in r.index:
                h=held[c]
                if idx[d]-idx[h[0]]>=S['exit']['after'] and r.at[c,'t0900']>0:
                    trades.append((c,h[0],h[1],d,float(r.at[c,'t0900']),'time',net(h[1],r.at[c,'t0900'],d),idx[d]-idx[h[0]]));del held[c]
        ok=all(((not pd.isna(r[col].iloc[0])) and (r[col].iloc[0]<v)) for col,op,v in S['market']) if len(r) else False
        if ok and len(held)<10:
            cand=r[(r.t1500>0)&r.s_ret20.notna()&~r.index.isin(list(held))]
            cand=cand.reset_index().sort_values(['s_ret20','code'],ascending=[False,True])
            for _,x in cand.head(min(10,10-len(held))).iterrows():
                held[x.code]=(d,float(x.t1500))
    last=test[-1]
    for c in sorted(held):
        sub=df[(df.code==c)&(df.date<=last)].sort_values('date').iloc[-1]
        h=held[c]; trades.append((c,h[0],h[1],sub.date,float(sub.t1530),'end',net(h[1],sub.t1530,sub.date),idx[sub.date]-idx[h[0]]))
    return trades
tr=run()
won=np.array([t[6]*10000 for t in tr])
def sums(tr,key):
    s={d:0.0 for d in test}
    for t in tr: s[t[key]]+=t[6]*10000
    return s
buy=sums(tr,1); sell=sums(tr,3)
cum=0;pk=0;mdd=0
for d in test:
    cum+=sell[d];pk=max(pk,cum);mdd=min(mdd,cum-pk)
first=sum(t[6]*10000 for t in tr if t[1]<'2026-06-26'); second=won.sum()-first
res=dict(id=NNN,ko=S['ko'],n=len(tr),won_total=round(won.sum(),1),won_avg=round(won.mean(),1),win_share=round(float((won>0).mean()),4),hold_avg=round(float(np.mean([t[7] for t in tr])),2),first_total=round(first,1),second_total=round(second,1),mdd=round(mdd,1))
m=json.load(open(H+'/main/m076.json'))
mm=m['metrics'];mis=[]
for k in ['won_total','won_avg','first_total','second_total','mdd','hold_avg','win_share']:
    if abs(res[k]-mm[k])>(0.5 if k not in('hold_avg','win_share') else 0.01): mis.append(f"{k}: mine {res[k]} vs {mm[k]}")
if res['n']!=mm['n']: mis.append(f"n: mine {res['n']} vs {mm['n']}")
fd=None
if mis:
    a=sorted([(t[1],t[0],t[3]) for t in tr]); b=sorted([(t[1],t[0],t[3]) for t in m['trades']])
    for x,y in zip(a,b):
        if x!=y: fd=f"mine {x} vs analyst {y}";break
res['mismatch']=mis;res['first_diff']=fd
v=np.array([buy[d] for d in test]);rng=np.random.default_rng(9000+NNN)
bs=np.array([v[rng.integers(0,len(v),len(v))].sum() for _ in range(1000)])
res.update(boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=round(float((bs>0).mean()),3))
nc=sum((t[6]+ (0.0 if False else 0))*0 for t in tr)
nct=sum((t[5]*0 for t in []),0)
res['no_cost_total']=round(sum((t[4]/t[2]-1)*10000 for t in tr),1)
res['double_cost_total']=round(sum(t[6]*10000 for t in run(2,2)),1)
mo={}
for t in tr: mo[t[1][:7]]=mo.get(t[1][:7],0)+t[6]*10000
ms=[f'2026-{i:02d}' for i in range(1,13)]
vals=[mo.get(k,0.0) for k in ms]
res['months_pos']=f"{sum(x>0 for x in vals)}/12"
w=min(range(12),key=lambda i:vals[i]);res['worst_month']=[ms[w],round(vals[w],1)]
json.dump(res,open(H+'/out/s076.json','w'),ensure_ascii=False)
print(res,vals)
