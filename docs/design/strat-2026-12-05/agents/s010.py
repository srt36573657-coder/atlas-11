import pandas as pd, numpy as np, json, hashlib
NNN=10
H='.'
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
S=json.load(open(H+'/strategies.json'))['items'][NNN-1]
dates=sorted(df['date'].unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
by={d:g.set_index('code') for d,g in df.groupby('date')}
FEE=0.00015
def tax(d): return 0.0015 if d<'2026-01-01' else 0.0020
def run(feem=1,taxm=1):
    held={}; trades=[]
    def sell(c,d,p,why):
        b=held.pop(c)
        net=p*(1-feem*FEE-taxm*tax(d))/(b['p']*(1+feem*FEE))-1
        trades.append([c,b['d'],b['p'],d,p,why,net,idx[d]-idx[b['d']]])
    for d in test:
        g=by[d]
        for c in sorted(held):
            if c in g.index and idx[d]-idx[held[c]['d']]>=S['exit']['after']:
                sell(c,d,float(g.at[c,'t0900']),'time')
        free=10-len(held)
        if free>0:
            cand=g[(g['t1500']>0)&g['s_ret20'].notna()]
            cand=cand[~cand.index.isin(list(held))]
            cand=cand.reset_index().sort_values(['s_ret20','code'],ascending=[False,True])
            for _,r in cand.head(free).iterrows():
                held[r['code']]={'p':float(r['t1500']),'d':d}
    last=test[-1]
    for c in sorted(held):
        x=df[(df.code==c)&(df.date<=last)].sort_values('date')
        sell(c,x.iloc[-1]['date'],float(x.iloc[-1]['t1530']),'end')
    return trades
tr=run()
won=lambda t:t[6]*10000
n=len(tr); tot=sum(map(won,tr))
res={'n':n,'won_total':tot,'won_avg':tot/n,'win_share':np.mean([t[6]>0 for t in tr]),'hold_avg':np.mean([t[7] for t in tr])}
res['first_total']=sum(won(t) for t in tr if t[1]<'2026-06-26'); res['second_total']=sum(won(t) for t in tr if t[1]>='2026-06-26')
sd={d:0.0 for d in test}; bd={d:0.0 for d in test}
for t in tr: sd[t[3]]+=won(t); bd[t[1]]+=won(t)
cs=np.cumsum([sd[d] for d in test]); res['mdd']=float(np.min(cs-np.maximum.accumulate(np.maximum(cs,0)*0+np.maximum.accumulate(np.concatenate([[0],cs]))[1:]))) 
arr=np.array([bd[d] for d in test]); rng=np.random.default_rng(9000+NNN)
bs=np.array([arr[rng.integers(0,len(arr),len(arr))].sum() for _ in range(1000)])
res['boot_lo']=np.percentile(bs,2.5); res['boot_hi']=np.percentile(bs,97.5); res['boot_pos']=float((bs>0).mean())
res['no_cost_total']=sum(won(t) for t in run(0,0))
res['double_cost_total']=sum(won(t) for t in run(2,2))
mo={}
for m in range(1,13): mo['2026-%02d'%m]=0.0
for t in tr: mo[t[1][:7]]+=won(t)
res['months_pos']='%d/12'%sum(v>0 for v in mo.values()); w=min(mo,key=mo.get); res['worst_month']=[w,mo[w]]
M=json.load(open('main/m010.json')); mm=M['metrics']; mis=[]
for k in ['n','won_total','won_avg','win_share','hold_avg','first_total','second_total','mdd']:
    a,b=res[k],mm[k]
    tol=0 if k=='n' else (0.5 if k in('won_total','first_total','second_total','mdd') else 0.5 if k=='won_avg' else 0.005)
    if abs(a-b)>tol: mis.append(f'{k}: mine {round(a,3)} vs analyst {b}')
fd=None
at=M['trades']
key=lambda t:(t[1],t[0])
A=sorted(at,key=key); B=sorted(tr,key=key)
for x,y in zip(A,B):
    if x[0]!=y[0] or x[1]!=y[1] or x[3]!=y[3] or abs(x[2]-y[2])>1e-6 or abs(x[4]-y[4])>1e-6:
        fd=f'analyst {x[:6]} vs mine {y[:6]}'; break
print(mis,fd,len(at),len(tr))
for k in res:
    if isinstance(res[k],(float,np.floating)): res[k]=round(float(res[k]),3 if k in('win_share','boot_pos','hold_avg') else 1)
res['worst_month']=[w,round(mo[w],1)]
out={'id':NNN,'ko':S['ko'],**res,'mismatch':mis,'first_diff':fd}
json.dump(out,open('out/s010_raw.json','w'),ensure_ascii=False)
print(out)
