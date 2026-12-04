import pandas as pd, numpy as np, json
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents'
ID=94
S=json.load(open(H+'/strategies.json'))['items'][ID-1]
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if d>='2026-01-09']
byday={d:g.set_index('code') for d,g in df.groupby('date')}
def run(feemul=1.0,taxmul=1.0,nocost=False):
    held={}; trades=[]
    def sell(c,d,p):
        b=held.pop(c); bd,bp=b
        tax=0.0015 if d<'2026-01-01' else 0.0020
        f,t=(0,0) if nocost else (0.00015*feemul,tax*taxmul)
        net=p*(1-f-t)/(bp*(1+f))-1
        trades.append((c,bd,bp,d,p,net,idx[d]-idx[bd]))
    for d in test:
        g=byday[d]
        for c in sorted(held):
            if c in g.index and idx[d]-idx[held[c][0]]>=1:
                sell(c,d,g.at[c,'t0900'])
        free=10-len(held)
        if free>0:
            x=g[(g.t1500>0)&(g.s_day>0)&g.s_ret20.notna()]
            x=x[[c not in held for c in x.index]]
            x=x.reset_index().sort_values(['s_ret20','code'])
            for _,r in x.head(free).iterrows(): held[r.code]=(d,r.t1500)
    last=test[-1]
    for c in sorted(held):
        w=df[(df.code==c)&(df.date<=last)&(df.date>='2026-01-09')].sort_values('date').iloc[-1]
        sell(c,w.date,w.t1530)
    return trades
tr=run()
won=lambda t:sum(x[5] for x in t)*10000
def mets(tr):
    n=len(tr); w=np.array([x[5]*10000 for x in tr])
    first=sum(x[5] for x in tr if x[1]<'2026-06-26')*1e4; second=sum(x[5] for x in tr if x[1]>='2026-06-26')*1e4
    ds={d:0.0 for d in test}
    for x in tr: ds[x[3]]+=x[5]*1e4
    cum=0;pk=0;mdd=0
    for d in test:
        cum+=ds[d];pk=max(pk,cum);mdd=min(mdd,cum-pk)
    return dict(n=n,won_total=w.sum(),won_avg=w.mean(),win_share=(w>0).mean(),hold_avg=np.mean([x[6] for x in tr]),first_total=first,second_total=second,mdd=mdd)
m=mets(tr)
M=json.load(open(H+'/main/m094.json')); mm=M['metrics']; mis=[]
for k in m:
    if k=='n':
        if m[k]!=mm[k]: mis.append(f"n {m[k]} vs {mm[k]}")
    elif k in('win_share','hold_avg'):
        if abs(m[k]-mm[k])>0.005: mis.append(f"{k} {m[k]:.4f} vs {mm[k]}")
    elif abs(m[k]-mm[k])>0.5: mis.append(f"{k} {m[k]:.1f} vs {mm[k]}")
fd=None
mt=[(t[0],t[1],t[2],t[3],t[4]) for t in M['trades']]
mine=[(t[0],t[1],t[2],t[3],t[4]) for t in tr]
if mis:
    ms=sorted(mine,key=lambda t:(t[1],t[0])); ts=sorted(mt,key=lambda t:(t[1],t[0]))
    for a,b in zip(ms,ts):
        if a!=b: fd=f"mine {a} vs analyst {b}";break
    if fd is None: fd="trade lists same prefix; length differs"
bd={d:0.0 for d in test}
for x in tr: bd[x[1]]+=x[5]*1e4
a=np.array([bd[d] for d in test]); rng=np.random.default_rng(9000+ID)
s=np.array([a[rng.integers(0,len(a),len(a))].sum() for _ in range(1000)])
nc=won(run(nocost=True)); dc=won(run(2,2))
mo={}
for x in tr: mo[x[1][:7]]=mo.get(x[1][:7],0)+x[5]*1e4
months=[f"2026-{i:02d}" for i in range(1,13)]
vals=[(k,round(mo.get(k,0),1)) for k in months]
print(m,mis,fd,vals)
out=dict(id=ID,ko=S['ko'],n=m['n'],won_total=round(m['won_total'],1),won_avg=round(m['won_avg'],1),win_share=round(m['win_share'],4),hold_avg=round(m['hold_avg'],2),first_total=round(m['first_total'],1),second_total=round(m['second_total'],1),mdd=round(m['mdd'],1),mismatch=mis,first_diff=fd,boot_lo=round(np.percentile(s,2.5),1),boot_hi=round(np.percentile(s,97.5),1),boot_pos=round(float((s>0).mean()),3),no_cost_total=round(nc,1),double_cost_total=round(dc,1),months_pos=f"{sum(v>0 for _,v in vals)}/12",worst_month=list(min(vals,key=lambda v:v[1])))
out['luck']="Likely luck: the bootstrap interval spans zero widely, profit came entirely from the first half while the second half lost, and with 100 rules tried a result like this is expected by chance."
out['note_ko']="스무 날 동안 많이 내렸다가 오늘 오른 회사를 사서 다음 날 아침에 팔았습니다. 앞쪽 반년은 벌었지만 뒤쪽 반년은 잃어서 믿기 어렵습니다."
json.dump(out,open(H+'/out/s094.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
