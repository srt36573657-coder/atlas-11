import pandas as pd, numpy as np, json
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents/'
df=pd.read_csv(H+'table.csv.gz',dtype={'code':str})
rule=json.load(open(H+'strategies.json'))['items'][20]
alld=sorted(df['date'].unique()); idx={d:i for i,d in enumerate(alld)}
test=[d for d in alld if '2026-01-09'<=d<='2026-12-04']
rows={d:g.set_index('code') for d,g in df.groupby('date')}
def run(feem=1.0):
    fee=0.00015*feem
    held={}; trades=[]
    for d in test:
        g=rows[d]; tax=(0.0015 if d<'2026-01-01' else 0.0020)*feem
        for c in sorted(held):
            if c in g.index and idx[d]-idx[held[c][0]]>=1:
                b=held[c]; trades.append((c,b[0],b[1],d,float(g.at[c,'t0900']),'time')); del held[c]
        cand=g[(g['t1500']>0)&g['capRank'].notna()]
        cand=cand[~cand.index.isin(held)].copy(); cand['cc']=cand.index
        cand=cand.sort_values(['capRank','cc'])
        for c in cand.index[:min(10,10-len(held))]:
            held[c]=(d,float(cand.at[c,'t1500']))
    for c,b in held.items():
        sub=df[(df.code==c)&(df.date<='2026-12-04')].sort_values('date').iloc[-1]
        trades.append((c,b[0],b[1],sub['date'],float(sub['t1530']),'end'))
    out=[]
    for c,bd,bp,sd,sp,r in trades:
        tx=(0.0015 if sd<'2026-01-01' else 0.0020)*feem
        net=sp*(1-fee-tx)/(bp*(1+fee))-1
        out.append([c,bd,bp,sd,sp,r,net,idx[sd]-idx[bd]])
    return out
T=run(); T0=None
def won(t): return np.array([x[6]*10000 for x in t])
w=won(T)
res={'id':21,'ko':rule['ko'],'n':len(T),'won_total':round(w.sum(),1),'won_avg':round(w.mean(),2),
'win_share':round((w>0).mean(),4),'hold_avg':round(np.mean([x[7] for x in T]),2)}
res['first_total']=round(sum(x[6]*1e4 for x in T if x[1]<'2026-06-26'),1)
res['second_total']=round(sum(x[6]*1e4 for x in T if x[1]>='2026-06-26'),1)
ds=pd.Series(0.0,index=test)
for x in T: ds[x[3]]+=x[6]*1e4
cs=ds.cumsum().values; peak=np.maximum.accumulate(np.concatenate([[0],cs]))[1:]
res['mdd']=round((cs-peak).min(),1)
m=json.load(open(H+'main/m021.json')); M=m['metrics']
mis=[]
for k in ['n','won_total','won_avg','win_share','hold_avg','first_total','second_total','mdd']:
    tol=0 if k=='n' else (0.5 if k in('won_total','first_total','second_total','mdd') else 0.01)
    if abs(res[k]-M[k])>tol: mis.append(f"{k}: mine {res[k]} vs analyst {M[k]}")
res['mismatch']=mis
fd=None
A=m['trades']
key=lambda t:(t[1],t[0])
Ts=sorted(T,key=key); As=sorted(A,key=key)
for a,b in zip(Ts,As):
    if a[0]!=b[0] or a[1]!=b[1] or a[3]!=b[3] or abs(a[2]-b[2])>1e-6 or abs(a[4]-b[4])>1e-6 or abs(a[6]-b[6])>1e-9:
        fd=f"mine {a[:6]} vs analyst {b[:6]}";break
if fd is None and len(Ts)!=len(As): fd='trade counts differ'
res['first_diff']=fd
bd=pd.Series(0.0,index=test)
for x in T: bd[x[1]]+=x[6]*1e4
rng=np.random.default_rng(9021)
arr=bd.values; s=np.array([arr[rng.integers(0,219,219)].sum() for _ in range(1000)])
res['boot_lo']=round(np.percentile(s,2.5),1); res['boot_hi']=round(np.percentile(s,97.5),1); res['boot_pos']=round((s>0).mean(),3)
res['no_cost_total']=round(sum((x[4]/x[2]-1)*1e4 for x in T),1)
res['double_cost_total']=round(won(run(2.0)).sum(),1)
mo={}
for x in T: mo[x[1][:7]]=mo.get(x[1][:7],0)+x[6]*1e4
ms=[mo.get(f'2026-{i:02d}',0.0) for i in range(1,13)]
res['months_pos']=f"{sum(v>0 for v in ms)}/12"
wi=int(np.argmin(ms)); res['worst_month']=[f'2026-{wi+1:02d}',round(ms[wi],1)]
res['_dbg']=dict(ms=[round(v) for v in ms],lo=res['boot_lo'])
json.dump(res,open('/tmp/r21.json','w'),ensure_ascii=False)
print(json.dumps(res,ensure_ascii=False))
