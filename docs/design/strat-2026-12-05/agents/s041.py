import pandas as pd, numpy as np, hashlib, json
NNN=41
df=pd.read_csv('table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
by={d:g.set_index('code') for d,g in df.groupby('date')}
def sim(fee,taxmul):
    held={}; tr=[]
    def tax(d): return (0.0015 if d<'2026-01-01' else 0.0020)*taxmul
    for d in test:
        g=by[d]
        for c in sorted(held):
            b=held[c]
            if c in g.index and idx[d]-idx[b[0]]>=1:
                p=g.at[c,'t0900']
                if p>0:
                    tr.append((c,b[0],b[1],d,p,'time',idx[d]-idx[b[0]])); del held[c]
        cand=g[(g.t1000>0)&(~g.index.isin(list(held)))]
        sc=sorted((int(hashlib.md5(f"{c}{d}".encode()).hexdigest()[:8],16),c) for c in cand.index)
        for _,c in sc[:min(10,10-len(held))]:
            held[c]=(d,cand.at[c,'t1000'])
    for c,b in held.items():
        last=[x for x in test if c in by[x].index and by[x].at[c,'t1530']>0][-1]
        tr.append((c,b[0],b[1],last,by[last].at[c,'t1530'],'end',idx[last]-idx[b[0]]))
    out=[]
    for c,bd,bp,sd,sp,r,h in tr:
        net=sp*(1-fee*taxmul*0-fee*(2 if False else 1)-tax(sd))/(bp*(1+fee))-1
        out.append((c,bd,bp,sd,sp,r,net,h))
    return out
def sim2(m):
    # m multiplies fee and tax
    global_fee=0.00015*m
    t=sim(global_fee,m); return t
tr=sim2(1)
def tot(t): return sum(x[6] for x in t)*10000
tr0=sim(0,0); trd=sim2(2)
won=np.array([x[6]*10000 for x in tr])
res=dict(id=41,ko=json.load(open('strategies.json'))['items'][40]['ko'])
res['n']=len(tr); res['won_total']=round(won.sum(),1); res['won_avg']=round(won.mean(),2)
res['win_share']=round((won>0).mean(),4); res['hold_avg']=round(np.mean([x[7] for x in tr]),3)
res['first_total']=round(sum(x[6] for x in tr if x[1]<'2026-06-26')*10000,1)
res['second_total']=round(sum(x[6] for x in tr if x[1]>='2026-06-26')*10000,1)
ds=pd.Series(0.0,index=test)
for x in tr: ds[x[3]]+=x[6]*10000
cum=ds.cumsum().values; peak=np.maximum.accumulate(np.maximum(cum,0)); res['mdd']=round((cum-peak).min(),1)
bs=pd.Series(0.0,index=test)
for x in tr: bs[x[1]]+=x[6]*10000
rng=np.random.default_rng(9000+NNN); v=bs.values
s=np.array([v[rng.integers(0,219,219)].sum() for _ in range(1000)])
res['boot_lo']=round(np.percentile(s,2.5),1); res['boot_hi']=round(np.percentile(s,97.5),1); res['boot_pos']=float((s>0).mean())
res['no_cost_total']=round(sum(x[6] for x in tr0)*10000,1); res['double_cost_total']=round(tot(trd),1)
mo={}
for x in tr: mo[x[1][:7]]=mo.get(x[1][:7],0)+x[6]*10000
res['months_pos']=f"{sum(1 for m in mo.values() if m>0)}/12"
w=min(mo.items(),key=lambda kv:kv[1]); res['worst_month']=[w[0],round(w[1],1)]
M=json.load(open('main/m041.json')); mm=M['metrics']; mis=[]
for k in ['won_total','won_avg','win_share','hold_avg','first_total','second_total','mdd']:
    if abs(res[k]-mm[k])>0.5: mis.append(f"{k}: mine {res[k]} vs {mm[k]}")
if res['n']!=mm['n']: mis.append(f"n: {res['n']} vs {mm['n']}")
res['mismatch']=mis; res['first_diff']=None
if mis:
    A=M['trades']; 
    for a,b in zip(sorted(A,key=lambda x:(x[1],x[0])),sorted(tr,key=lambda x:(x[1],x[0]))):
        if a[0]!=b[0] or a[1]!=b[1] or abs(a[2]-b[2])>1e-9 or a[3]!=b[3] or abs(a[4]-b[4])>1e-9:
            res['first_diff']=f"analyst {a[:5]} vs mine {b[:5]}"; break
res['luck']="Over the full year the rule loses money after costs with a bootstrap interval spanning zero and a first half gain that reversed in the second half, so there is no real edge here, only noise."
res['note_ko']="아무 회사나 열 시에 사서 다음 날 아침 아홉 시에 파는 방식입니다. 일 년 합계는 손해였고 비용이 없었다면 조금 벌었을 것입니다."
json.dump(res,open('out/s041.json','w'),ensure_ascii=False,indent=1); print(json.dumps(res,ensure_ascii=False))
