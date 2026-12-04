import pandas as pd, numpy as np, json
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents'
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
byd={d:g.set_index('code') for d,g in df.groupby('date')}
def sim(cm=1.0):
    held={}; tr=[]
    def net(b,s,sd):
        tax=(0.0015 if sd<'2026-01-01' else 0.0020)*cm
        return s*(1-0.00015*cm-tax)/(b*(1+0.00015*cm))-1
    for d in test:
        g=byd[d]
        for c in sorted(held):
            if c in g.index:
                bd,bp=held[c]
                if idx[d]-idx[bd]>=1:
                    p=g.at[c,'t0900']
                    tr.append((c,bd,bp,d,p,'time',net(bp,p,d),idx[d]-idx[bd])); del held[c]
        free=10-len(held)
        if free>0:
            x=g[(g.t1500>0)&g.s_vol20.notna()]
            x=x[~x.index.isin(held)]
            x=x.assign(c=x.index).sort_values(['s_vol20','c'])
            for c in x.index[:free]:
                held[c]=(d,float(g.at[c,'t1500']))
    last=test[-1]
    for c in sorted(held):
        bd,bp=held[c]
        s=df[(df.code==c)&(df.date<=last)].sort_values('date').iloc[-1]
        tr.append((c,bd,bp,s.date,float(s.t1530),'end',net(bp,float(s.t1530),s.date),idx[s.date]-idx[bd]))
    return tr
tr=sim()
won=np.array([t[6]*10000 for t in tr])
def tot(t): return float(sum(x[6]*10000 for x in t))
bd=pd.Series(0.0,index=test)
for t in tr: bd[t[1]]+=t[6]*10000
sd=pd.Series(0.0,index=test)
for t in tr: sd[t[3]]+=t[6]*10000
cs=np.concatenate([[0],sd.cumsum().values]); mdd=float((cs-np.maximum.accumulate(cs)).min())
first=float(sum(t[6]*10000 for t in tr if t[1]<'2026-06-26')); second=float(sum(t[6]*10000 for t in tr if t[1]>='2026-06-26'))
m=json.load(open(H+'/main/m014.json')); M=m['metrics']
mine=dict(n=len(tr),won_total=tot(tr),won_avg=won.mean(),win_share=float((won>0).mean()),hold_avg=float(np.mean([t[7] for t in tr])),first_total=first,second_total=second,mdd=mdd)
mis=[]
for k,v in mine.items():
    tol=0 if k=='n' else (0.5 if k in('won_total','won_avg','first_total','second_total','mdd') else 0.005)
    if abs(v-M[k])>tol: mis.append(f"{k}: mine {round(v,2)} vs {M[k]}")
fd=None
if mis:
    at=m['trades']
    for a,b in zip(tr,at):
        if a[0]!=b[0] or a[1]!=b[1] or a[3]!=b[3] or abs(a[2]-b[2])>1e-6 or abs(a[4]-b[4])>1e-6:
            fd=f"mine {a[:5]} vs analyst {b[:5]}"; break
rng=np.random.default_rng(9014); v=bd.values
bs=np.array([v[rng.integers(0,len(v),len(v))].sum() for _ in range(1000)])
nc=sum(1 for _ in [0]) and float(sum(((t[4]/t[2])-1)*10000 for t in tr))
dc=tot(sim(2.0))
mon=pd.Series(0.0,index=[f'2026-{i:02d}' for i in range(1,13)])
for t in tr: mon[t[1][:7]]+=t[6]*10000
wm=mon.idxmin()
res=dict(id=14,ko='출렁임이 작은 10곳 · 다음 날 9시',n=len(tr),won_total=round(tot(tr),1),won_avg=round(won.mean(),1),win_share=round(mine['win_share'],4),hold_avg=round(mine['hold_avg'],2),first_total=round(first,1),second_total=round(second,1),mdd=round(mdd,1),mismatch=mis,first_diff=fd,boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=round(float((bs>0).mean()),3),no_cost_total=round(nc,1),double_cost_total=round(dc,1),months_pos=f"{int((mon>0).sum())}/12",worst_month=[wm,round(float(mon[wm]),1)])
res['_mon']=mon.round(0).to_dict()
print(json.dumps(res,ensure_ascii=False))
json.dump(res,open(H+'/out/s014.json','w'),ensure_ascii=False)
