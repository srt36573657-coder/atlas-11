import pandas as pd, numpy as np, json, hashlib
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents'
NNN=30
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
rule=json.load(open(H+'/strategies.json'))['items'][NNN-1]
dates=sorted(df['date'].unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
rows={d:g.set_index('code') for d,g in df.groupby('date')}
AFTER=rule['exit']['after']
def run(fee=0.00015,taxf=1.0):
    held={}; trades=[]
    def tax(d): return (0.0015 if d<'2026-01-01' else 0.0020)*taxf
    def net(b,s,d): return s*(1-fee-tax(d))/(b*(1+fee))-1
    last_close={}
    for d in test:
        R=rows[d]
        for c in sorted(held):
            if c in R.index and idx[d]-idx[held[c][0]]>=AFTER:
                b=held[c]; p=R.at[c,'t0900']
                trades.append((c,b[0],b[1],d,p,'time',net(b[1],p,d),idx[d]-idx[b[0]])); del held[c]
        free=10-len(held)
        if free>0:
            cand=R[(R['t1500']>0)&(~R.index.isin(list(held)))].copy()
            cand['sc']=[int(hashlib.md5(f"{c}{d}".encode()).hexdigest()[:8],16) for c in cand.index]
            cand=cand.reset_index().sort_values(['sc','code'])
            for _,r in cand.head(min(10,free)).iterrows(): held[r['code']]=(d,r['t1500'])
    # end
    tw=df[(df.date>='2026-01-09')&(df.date<='2026-12-04')]
    lc=tw.sort_values('date').groupby('code').last()
    for c in sorted(held):
        b=held[c]; p=lc.at[c,'t1530']; d=lc.at[c,'date']
        trades.append((c,b[0],b[1],d,p,'end',net(b[1],p,d),idx[d]-idx[b[0]]))
    return trades
tr=run()
won=np.array([t[6]*10000 for t in tr])
n=len(tr)
def tot(t): return sum(x[6]*10000 for x in t)
first=sum(t[6]*10000 for t in tr if t[1]<'2026-06-26'); second=sum(t[6]*10000 for t in tr if t[1]>='2026-06-26')
ds=pd.Series(0.0,index=test)
for t in tr: ds[t[3]]+=t[6]*10000
cum=np.cumsum(ds.values); peak=np.maximum.accumulate(np.concatenate([[0],cum]))[1:]
mdd=float((cum-peak).min())
bd=pd.Series(0.0,index=test)
for t in tr: bd[t[1]]+=t[6]*10000
rng=np.random.default_rng(9000+NNN)
v=bd.values; s=np.array([v[rng.integers(0,len(v),len(v))].sum() for _ in range(1000)])
m=json.load(open(H+f'/main/m{NNN:03d}.json')); M=m['metrics']
mine=dict(n=n,won_total=tot(tr),won_avg=tot(tr)/n,win_share=float((won>0).mean()),hold_avg=float(np.mean([t[7] for t in tr])),first_total=first,second_total=second,mdd=mdd)
mism=[]
for k,x in mine.items():
    if k=='n':
        if x!=M[k]: mism.append(f"n {x} vs {M[k]}")
    elif k in('win_share',): 
        if abs(x-M[k])>0.005: mism.append(f"{k} {x:.4f} vs {M[k]}")
    elif k=='hold_avg':
        if abs(x-M[k])>0.01: mism.append(f"{k} {x:.2f} vs {M[k]}")
    elif abs(x-M[k])>0.5: mism.append(f"{k} {x:.1f} vs {M[k]}")
fd=None
at=m['trades']
key=lambda t:(t[0],t[1])
a={(t[0],t[1]):t for t in at}; b={(t[0],t[1]):t for t in tr}
if mism:
    for t in sorted(tr,key=lambda t:(t[1],t[0])):
        o=a.get((t[0],t[1]))
        if o is None or o[3]!=t[3] or abs(o[4]-t[4])>1e-6 or abs(o[2]-t[2])>1e-6:
            fd=f"first diff mine={t[:6]} analyst={o[:6] if o else None}"; break
    if fd is None: fd="no trade-level diff; metric definition only"
nc=run(0,0); nc=tot(nc) if False else None
def tot_cost(f,tf): return tot(run(f,tf))
nocost=tot_cost(0.0,0.0); dbl=tot_cost(0.0003,2.0)
mo=pd.Series([t[6]*10000 for t in tr],index=[t[1][:7] for t in tr]).groupby(level=0).sum()
mo=mo.reindex([f"2026-{i:02d}" for i in range(1,13)]).fillna(0)
r1=lambda x:round(float(x),1)
out=dict(id=NNN,ko=rule['ko'],n=n,won_total=r1(mine['won_total']),won_avg=r1(mine['won_avg']),win_share=round(mine['win_share'],4),hold_avg=round(mine['hold_avg'],2),first_total=r1(first),second_total=r1(second),mdd=r1(mdd),mismatch=mism,first_diff=fd,boot_lo=r1(np.percentile(s,2.5)),boot_hi=r1(np.percentile(s,97.5)),boot_pos=round(float((s>0).mean()),3),no_cost_total=r1(nocost),double_cost_total=r1(dbl),months_pos=f"{int((mo>0).sum())}/12",worst_month=[mo.idxmin(),r1(mo.min())])
out['luck']="Placeholder"
out['note_ko']="x"
json.dump(out,open(H+f'/out/s{NNN:03d}.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
