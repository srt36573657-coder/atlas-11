import pandas as pd, numpy as np, json, hashlib
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents'
S=json.load(open(H+'/strategies.json'))['items'][28]
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
rows={d:g.set_index('code') for d,g in df.groupby('date')}
AFTER=S['exit']['after']; K=10
def sim(feem=1.0):
    held={}; trades=[]
    def tax(d): return 0.0015 if d<'2026-01-01' else 0.0020
    def net(b,s,d): return s*(1-0.00015*feem-tax(d)*feem)/(b*(1+0.00015*feem))-1
    for d in test:
        r=rows[d]
        for c in sorted(held):
            if c in r.index:
                b,bd=held[c]
                if idx[d]-idx[bd]>=AFTER:
                    s=r.at[c,'t0900']
                    trades.append((c,bd,b,d,s,'time',net(b,s,d),idx[d]-idx[bd])); del held[c]
        free=10-len(held)
        if free>0:
            cand=r[(r.t1500>0)&(~r.index.isin(list(held)))]
            sc=sorted((int(hashlib.md5(f"{c}{d}".encode()).hexdigest()[:8],16),c) for c in cand.index)
            for _,c in sc[:min(K,free)]:
                held[c]=(float(cand.at[c,'t1500']),d)
    for c,(b,bd) in sorted(held.items()):
        g=df[(df.code==c)&(df.date<=test[-1])].sort_values('date').iloc[-1]
        s=g.t1530; trades.append((c,bd,b,g.date,s,'end',net(b,s,g.date),idx[g.date]-idx[bd]))
    return trades
T=sim()
won=np.array([t[6]*10000 for t in T])
res=dict(n=len(T),won_total=round(won.sum(),1),won_avg=round(won.mean(),2),win_share=round((won>0).mean(),4),hold_avg=round(np.mean([t[7] for t in T]),2))
res['first_total']=round(sum(w for t,w in zip(T,won) if t[1]<'2026-06-26'),1)
res['second_total']=round(sum(w for t,w in zip(T,won) if t[1]>='2026-06-26'),1)
ds={d:0.0 for d in test}
for t,w in zip(T,won): ds[t[3]]+=w
cs=np.cumsum([ds[d] for d in test]); pk=np.maximum.accumulate(np.maximum(cs,0)); res['mdd']=round((cs-pk).min(),1)
m=json.load(open(H+'/main/m029.json'))
mm=m['metrics']; mis=[]
for k in res:
    if abs(res[k]-mm[k])>0.5 and k not in('win_share','hold_avg','won_avg'): mis.append(f"{k}: mine {res[k]} vs {mm[k]}")
if abs(res['win_share']-mm['win_share'])>0.0005: mis.append('win_share')
if abs(res['hold_avg']-mm['hold_avg'])>0.005: mis.append('hold_avg')
if abs(res['won_avg']-mm['won_avg'])>0.5: mis.append('won_avg')
fd=None
A=m['trades']; mine=sorted((t[1],t[0],t[2],t[3],t[4]) for t in T); theirs=sorted((a[1],a[0],a[2],a[3],a[4]) for a in A)
for a,b in zip(mine,theirs):
    if a!=b: fd=f"mine {a} vs analyst {b}"; break
bd={d:0.0 for d in test}
for t,w in zip(T,won): bd[t[1]]+=w
arr=np.array([bd[d] for d in test]); rng=np.random.default_rng(9029)
bs=np.array([arr[rng.integers(0,len(arr),len(arr))].sum() for _ in range(1000)])
nc=sum((t[4]/t[2]-1)*10000 for t in T)
dc=sum(t[6]*10000 for t in sim(2.0))
mo={}
for t,w in zip(T,won): mo[t[1][:7]]=mo.get(t[1][:7],0)+w
ms=[f"2026-{i:02d}" for i in range(1,13)]
vals=[mo.get(x,0.0) for x in ms]; wi=int(np.argmin(vals))
out=dict(id=29,ko=S['ko'],**res,mismatch=mis,first_diff=fd,boot_lo=round(np.percentile(bs,2.5),1),boot_hi=round(np.percentile(bs,97.5),1),boot_pos=round((bs>0).mean(),3),
 no_cost_total=round(nc,1),double_cost_total=round(dc,1),months_pos=f"{sum(v>0 for v in vals)}/12",worst_month=[ms[wi],round(vals[wi],1)])
out['luck']="Profit is likely luck: the bootstrap interval spans zero, all gains came in the first half while the second half lost money, and it is one of 100 rules tried."
out['note_ko']="이 규칙은 날마다 아무 회사나 열 곳을 사서 닷새 뒤 아침에 팔았습니다. 앞쪽 반년은 크게 벌었지만 뒤쪽 반년은 잃어서 우연일 가능성이 큽니다."
json.dump(out,open(H+'/out/s029.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
