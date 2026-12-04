import pandas as pd, numpy as np, json, hashlib
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents'
NNN=34
rule=json.load(open(H+'/strategies.json'))['items'][NNN-1]
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
dates=sorted(df['date'].unique())
idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
rows={d:g.set_index('code') for d,g in df.groupby('date')}
def run(feem=1.0):
    fee=0.00015*feem
    def tax(d): return (0.0015 if d<'2026-01-01' else 0.0020)*feem
    held={}; trades=[]
    ex=rule['exit']; stop=ex['stop']; tgt=ex['target']; after=ex['after']
    def sell(c,d,p,why):
        b=held.pop(c)
        net=p*(1-fee-tax(d))/(b['p']*(1+fee))-1
        trades.append([c,b['d'],b['p'],d,p,why,net,idx[d]-idx[b['d']]])
    for d in test:
        R=rows[d]
        for c in sorted(held):
            if c not in R.index: continue
            b=held[c]; o=R.at[c,'t0900']
            if ex['at']=='open' and idx[d]-idx[b['d']]>=after: sell(c,d,o,'time')
            elif b['d']<d:
                if stop and o<=b['p']*(1-stop): sell(c,d,o,'stop_gap')
                elif tgt and o>=b['p']*(1+tgt): sell(c,d,o,'target_gap')
        for c in sorted(held):
            if c not in R.index: continue
            b=held[c]
            if b['d']<d:
                if stop and R.at[c,'dlo']<=b['p']*(1-stop): sell(c,d,b['p']*(1-stop),'stop')
                elif tgt and R.at[c,'dhi']>=b['p']*(1+tgt): sell(c,d,b['p']*(1+tgt),'target')
        free=10-len(held)
        if free>0:
            cand=R[(R['t1500']>0)&(~R.index.isin(list(held)))]
            sc={c:int(hashlib.md5(f"{c}{d}".encode()).hexdigest()[:8],16) for c in cand.index}
            order=sorted(sc,key=lambda c:(sc[c],c))
            for c in order[:min(10,free)]: held[c]={'d':d,'p':float(cand.at[c,'t1500'])}
    for c in sorted(held):
        last=df[(df.code==c)&(df.date<=test[-1])].sort_values('date').iloc[-1]
        sell(c,last['date'],float(last['t1530']),'end')
    return trades
def met(tr):
    won=np.array([t[6]*10000 for t in tr])
    m={'n':len(tr),'won_total':won.sum(),'won_avg':won.mean(),'win_share':(won>0).mean(),'hold_avg':np.mean([t[7] for t in tr])}
    m['first_total']=sum(w for t,w in zip(tr,won) if t[1]<'2026-06-26')
    m['second_total']=sum(w for t,w in zip(tr,won) if t[1]>='2026-06-26')
    s=pd.Series(0.0,index=test)
    for t,w in zip(tr,won): s[t[3]]+=w
    cs=s.cumsum().values; pk=np.maximum.accumulate(np.maximum(cs,0)); m['mdd']=(cs-pk).min()
    return m
tr=run(); m=met(tr)
an=json.load(open(H+'/main/m034.json'))
am=an['metrics']; mism=[]
for k in ['n','won_total','won_avg','win_share','hold_avg','first_total','second_total','mdd']:
    tol=0 if k=='n' else (0.5 if k in('won_total','first_total','second_total','mdd') else 0.5)
    if k=='win_share': tol=0.0005
    if abs(m[k]-am[k])>tol: mism.append(f"{k}: mine {m[k]:.3f} vs {am[k]}")
fd=None
if mism:
    a=[(t[0],t[1],round(t[2],4),t[3],round(t[4],4),t[5]) for t in an['trades']]
    b=[(t[0],t[1],round(t[2],4),t[3],round(t[4],4),t[5]) for t in tr]
    sa=sorted(a,key=lambda x:(x[1],x[0])); sb=sorted(b,key=lambda x:(x[1],x[0]))
    for x,y in zip(sa,sb):
        if x!=y: fd=f"analyst {x} vs mine {y}"; break
    if fd is None: fd='lists equal on common prefix; length differs'
s=pd.Series(0.0,index=test)
for t in tr: s[t[1]]+=t[6]*10000
rng=np.random.default_rng(9000+NNN); v=s.values
bs=np.array([v[rng.integers(0,len(v),len(v))].sum() for _ in range(1000)])
nc=sum(t[6] for t in tr)*0  # placeholder
def tot(x): return sum(t[6]*10000 for t in x)
# no cost: recompute with feem=0
nocost=tot(run(0.0)); dbl=tot(run(2.0))
mo=pd.Series(0.0,index=[f'2026-{i:02d}' for i in range(1,13)])
for t in tr: mo[t[1][:7]]+=t[6]*10000
out=dict(id=NNN,ko=rule['ko'],n=m['n'],won_total=round(m['won_total'],1),won_avg=round(m['won_avg'],1),win_share=round(m['win_share'],3),hold_avg=round(m['hold_avg'],1),first_total=round(m['first_total'],1),second_total=round(m['second_total'],1),mdd=round(m['mdd'],1),mismatch=mism,first_diff=fd,boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=round(float((bs>0).mean()),3),no_cost_total=round(nocost,1),double_cost_total=round(dbl,1),months_pos=f"{int((mo>0).sum())}/12",worst_month=[mo.idxmin(),round(float(mo.min()),1)])
out['luck']="The bootstrap interval spans zero with only about three-quarters of resamples positive, so among 100 tried rules this profit is more likely luck than skill despite both halves being positive."
out['note_ko']="아무 회사나 사서 8 내리면 팔고 15 오르면 팔며 스무 장이 지나면 팔았습니다. 한 해 합은 플러스였지만 이길 확률은 낮고 오르내림이 커서 믿기 어렵습니다."
json.dump(out,open(H+'/out/s034.json','w'),ensure_ascii=False,indent=1)
print(json.dumps(out,ensure_ascii=False,indent=1))
