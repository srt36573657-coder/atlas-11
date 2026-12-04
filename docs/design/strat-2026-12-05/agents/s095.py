import json, hashlib, numpy as np, pandas as pd
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents'
NNN=95
S=json.load(open(H+'/strategies.json'))['items'][NNN-1]
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
df['date']=df['date'].astype(str)
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
rows={d:g.set_index('code') for d,g in df.groupby('date')}
FEE=0.00015
def tax(d): return 0.0015 if d<'2026-01-01' else 0.0020
held={}  # code -> (buy, buydate)
trades=[]
def sell(c,d,p,why):
    b,bd=held.pop(c); trades.append([c,bd,b,d,p,why,0,idx[d]-idx[bd]])
ops={'>':lambda a,b:a>b,'<':lambda a,b:a<b,'>=':lambda a,b:a>=b,'<=':lambda a,b:a<=b}
for d in test:
    r=rows[d]
    # 09:00
    for c in sorted(held):
        if c in r.index and S['exit']['at']=='open' and idx[d]-idx[held[c][1]]>=S['exit']['after']:
            sell(c,d,r.at[c,'t0900'],'time')
    # buy 14:59
    free=10-len(held)
    if free>0:
        x=r[(r.t1500>0)&(~r.index.isin(list(held)))]
        for col,op,v in S['pick']['where']:
            x=x[ops[op](x[col],v)&x[col].notna()]
        x=x[x[S['pick']['by']].notna()]
        x=x.assign(cc=x.index).sort_values([S['pick']['by'],'cc'],ascending=[S['pick']['order']=='asc',True])
        for c in x.index[:min(10,free)]:
            held[c]=(float(r.at[c,'t1500']),d)
last=test[-1]
for c in sorted(held):
    g=df[(df.code==c)&(df.date<=last)].sort_values('date').iloc[-1]
    sell(c,g.date,float(g.t1530),'end')
for t in trades:
    t[6]=t[4]*(1-FEE-tax(t[3]))/(t[2]*(1+FEE))-1
def won(ts,mult=1,nocost=False):
    out=0
    for t in ts:
        n=t[4]/t[2]-1 if nocost else t[4]*(1-mult*FEE-mult*tax(t[3]))/(t[2]*(1+mult*FEE))-1
        out+=n*10000
    return out
n=len(trades); w=[t[6]*10000 for t in trades]
res={'id':NNN,'ko':S['ko'],'n':n,'won_total':round(sum(w),1),'won_avg':round(sum(w)/n,1),
 'win_share':round(sum(1 for t in trades if t[6]>0)/n,4),'hold_avg':round(np.mean([t[7] for t in trades]),2)}
res['first_total']=round(sum(t[6]*10000 for t in trades if t[1]<'2026-06-26'),1)
res['second_total']=round(sum(t[6]*10000 for t in trades if t[1]>='2026-06-26'),1)
ds=pd.Series(0.0,index=test)
for t in trades: ds[t[3]]+=t[6]*10000
cum=np.concatenate([[0],ds.cumsum().values]); res['mdd']=round(float((cum-np.maximum.accumulate(cum)).min()),1)
M=json.load(open(H+'/main/m095.json')); mm=M['metrics']; mis=[]
if mm['n']!=n: mis.append(f"n {mm['n']} vs {n}")
for k in ['won_total','won_avg','hold_avg','first_total','second_total','mdd']:
    if abs(mm[k]-res[k])>0.5: mis.append(f"{k} {mm[k]} vs {res[k]}")
if abs(mm['win_share']-res['win_share'])*n>0.5/10000*n and abs(mm['win_share']-res['win_share'])>0.0006: mis.append(f"win_share {mm['win_share']} vs {res['win_share']}")
res['mismatch']=mis; fd=None
if mis:
    a=sorted(M['trades'],key=lambda t:(t[1],t[0])); b=sorted(trades,key=lambda t:(t[1],t[0]))
    for x,y in zip(a,b):
        if x[0]!=y[0] or x[1]!=y[1] or x[3]!=y[3] or abs(x[2]-y[2])>1e-6 or abs(x[4]-y[4])>1e-6:
            fd=f"analyst {x[:6]} vs mine {y[:6]}"; break
    if fd is None: fd=f"trade count analyst {len(a)} mine {len(b)}"
res['first_diff']=fd
bd=pd.Series(0.0,index=test)
for t in trades: bd[t[1]]+=t[6]*10000
rng=np.random.default_rng(9000+NNN); v=bd.values
bs=np.array([v[rng.integers(0,len(v),len(v))].sum() for _ in range(1000)])
res['boot_lo']=round(float(np.percentile(bs,2.5)),1);res['boot_hi']=round(float(np.percentile(bs,97.5)),1);res['boot_pos']=round(float((bs>0).mean()),3)
res['no_cost_total']=round(won(trades,nocost=True),1); res['double_cost_total']=round(won(trades,2),1)
mo={f'2026-{m:02d}':0.0 for m in range(1,13)}
for t in trades: mo[t[1][:7]]+=t[6]*10000
res['months_pos']=f"{sum(1 for x in mo.values() if x>0)}/12"
wm=min(mo.items(),key=lambda kv:kv[1]); res['worst_month']=[wm[0],round(wm[1],1)]
res['_months']={k:round(x,1) for k,x in mo.items()}
json.dump(res,open(H+'/out/s095.json','w'),ensure_ascii=False)
print(json.dumps(res,ensure_ascii=False))
