import pandas as pd, numpy as np, json
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents'
NNN=70
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if d>='2026-01-09']
by={d:g.set_index('code') for d,g in df.groupby('date')}
AFTER=20
def run(mf=1.0):
    held={}; trades=[]
    def sell(c,d,p,why):
        b=held.pop(c)
        tax=0.0015 if d<'2026-01-01' else 0.0020
        net=p*(1-0.00015*mf-tax*mf)/(b['p']*(1+0.00015*mf))-1
        trades.append([c,b['d'],b['p'],d,p,why,net,idx[d]-idx[b['d']]])
    for d in test:
        g=by[d]
        for c in sorted(held):
            if c in g.index and idx[d]-idx[held[c]['d']]>=AFTER:
                sell(c,d,float(g.loc[c,'t0900']),'time')
        # buy at 1500
        free=10-len(held)
        if free>0:
            cand=g[(g.t1500>0)&g.capRank.notna()]
            cand=cand[~cand.index.isin(held)]
            cand=cand.assign(c=cand.index).sort_values(['capRank','c'])
            for c in list(cand.index[:min(10,free)]):
                held[c]={'d':d,'p':float(cand.loc[c,'t1500'])}
    for c in sorted(held):
        last=None
        for d in test:
            if c in by[d].index: last=d
        sell(c,last,float(by[last].loc[c,'t1530']),'end')
    return trades
tr=run(); n=len(tr)
won=np.array([t[6]*10000 for t in tr])
half='2026-06-26'
bd=np.array([t[1] for t in tr])
first=won[bd<half].sum(); second=won[bd>=half].sum()
daily=pd.Series(0.0,index=test)
for t,w in zip(tr,won): daily[t[3]]+=w
cs=np.cumsum(daily.values); pk=np.maximum.accumulate(np.maximum(cs,0)); mdd=(cs-pk).min()
res=dict(id=70,ko=json.load(open(H+'/strategies.json'))['items'][69]['ko'],n=n,won_total=round(won.sum(),1),won_avg=round(won.mean(),1),
 win_share=round(float((won>0).mean()),3),hold_avg=round(float(np.mean([t[7] for t in tr])),2),first_total=round(first,1),second_total=round(second,1),mdd=round(mdd,1))
m=json.load(open(H+'/main/m070.json')); mm=m['metrics']
mis=[]
for k in ['n','won_total','won_avg','win_share','hold_avg','first_total','second_total','mdd']:
    tol=0 if k=='n' else (0.5 if k in('won_total','won_avg','first_total','second_total','mdd') else 0.01)
    if abs(res[k]-mm[k])>tol: mis.append(f"{k}: mine {res[k]} vs {mm[k]}")
fd=None
at=m['trades']
if len(at)!=n or any(not(a[0]==b[0] and a[1]==b[1] and a[3]==b[3] and abs(a[2]-b[2])<1e-6 and abs(a[4]-b[4])<1e-6) for a,b in zip(sorted(tr,key=lambda x:(x[1],x[0])),sorted(at,key=lambda x:(x[1],x[0])))):
    fd='trade lists differ'
res['mismatch']=mis; res['first_diff']=fd
bw=pd.Series(0.0,index=test)
for t,w in zip(tr,won): bw[t[1]]+=w
rng=np.random.default_rng(9000+NNN)
v=bw.values; s=np.array([v[rng.integers(0,len(v),len(v))].sum() for _ in range(1000)])
res['boot_lo']=round(float(np.percentile(s,2.5)),1); res['boot_hi']=round(float(np.percentile(s,97.5)),1); res['boot_pos']=round(float((s>0).mean()),3)
nc=run(0.0); res['no_cost_total']=round(sum(t[6] for t in nc)*10000,1)
dc=run(2.0); res['double_cost_total']=round(sum(t[6] for t in dc)*10000,1)
ms={f"2026-{i:02d}":0.0 for i in range(1,13)}
for t,w in zip(tr,won): ms[t[1][:7]]+=w
res['months_pos']=f"{sum(1 for x in ms.values() if x>0)}/12"
wm=min(ms.items(),key=lambda x:x[1]); res['worst_month']=[wm[0],round(wm[1],1)]
res['luck']="Profit is likely mostly luck: the 95% bootstrap range spans zero, the gain came entirely from the first half while the second half lost, and one of 100 tried rules will look good by chance."
res['note_ko']="이 규칙은 가장 큰 회사 열 곳을 사서 스무 장날 뒤 아침에 팔았습니다. 앞쪽 반년은 크게 벌었지만 뒤쪽 반년은 잃어서 믿기 어렵습니다."
json.dump(res,open(H+'/out/s070.json','w'),ensure_ascii=False)
print(json.dumps(res,ensure_ascii=False),list(ms.items()))
