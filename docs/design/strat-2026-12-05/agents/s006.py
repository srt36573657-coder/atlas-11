import pandas as pd, numpy as np, json, hashlib
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents/'
NNN=6
df=pd.read_csv(H+'table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
byday={d:g.set_index('code') for d,g in df.groupby('date')}
def run(feemul=1.0):
    fee=0.00015*feemul
    held={}; trades=[]
    def tax(d): return (0.0015 if d<'2026-01-01' else 0.0020)*feemul
    def net(b,s,d): return s*(1-fee-tax(d))/(b*(1+fee))-1
    for d in test:
        g=byday[d]
        for c in sorted(held):
            if c in g.index and idx[d]-idx[held[c][0]]>=1:
                p=g.at[c,'t0900']
                if p>0:
                    b=held[c]; trades.append((c,b[0],b[1],d,p,net(b[1],p,d))); del held[c]
        free=10-len(held)
        if free>0:
            x=g[(g.t1500>0)&g.s_intra.notna()]
            x=x[~x.index.isin(held)]
            x=x.reset_index().sort_values(['s_intra','code'],ascending=[False,True])
            for c in x.code.iloc[:min(10,free)]:
                held[c]=(d,g.at[c,'t1500'])
    for c,b in held.items():
        r=df[(df.code==c)&(df.date<='2026-12-04')].sort_values('date').iloc[-1]
        trades.append((c,b[0],b[1],r.date,r.t1530,net(b[1],r.t1530,r.date)))
    return trades
T=run()
def metrics(T):
    w=np.array([t[5]*10000 for t in T])
    bd=pd.Series(w).groupby([t[1] for t in T]).sum().reindex(test,fill_value=0)
    sd=pd.Series(w).groupby([t[3] for t in T]).sum().reindex(test,fill_value=0)
    cs=sd.cumsum().values; pk=np.maximum.accumulate(np.concatenate([[0],cs]))[1:]
    mdd=(cs-pk).min()
    f=sum(x for x,t in zip(w,T) if t[1]<'2026-06-26')
    return w,bd,mdd,f
w,bd,mdd,f=metrics(T)
tot=w.sum()
rng=np.random.default_rng(9000+NNN)
v=bd.values; bs=np.array([v[rng.integers(0,len(v),len(v))].sum() for _ in range(1000)])
nc=sum(((t[4]/t[2])-1)*10000 for t in T)
dc=sum(t[5] for t in run(2.0))*10000
mon=bd.groupby([d[:7] for d in bd.index]).sum()
wm=mon.idxmin()
hold=np.mean([idx[t[3]]-idx[t[1]] for t in T])
m=json.load(open(H+'main/m006.json'))
mm=m['metrics']; mine=dict(n=len(T),won_total=tot,won_avg=w.mean(),win_share=(w>0).mean(),hold_avg=hold,first_total=f,second_total=tot-f,mdd=mdd)
mis=[]
for k,x in mine.items():
    if k=='n':
        if x!=mm[k]: mis.append(f"n {x} vs {mm[k]}")
    elif k in('win_share','hold_avg'):
        if abs(x-mm[k])>0.005: mis.append(f"{k} {x:.4f} vs {mm[k]}")
    elif abs(x-mm[k])>0.5: mis.append(f"{k} {x:.1f} vs {mm[k]}")
fd=None
at=m['trades']
if mis:
    for a,b in zip(sorted(T,key=lambda t:(t[1],t[0])),sorted(at,key=lambda t:(t[1],t[0]))):
        if (a[0],a[1],a[3])!=(b[0],b[1],b[3]) or abs(a[2]-b[2])>1e-6 or abs(a[4]-b[4])>1e-6:
            fd=f"mine {a[:5]} vs analyst {b[:5]}"; break
r=lambda x:round(float(x),1)
out=dict(id=6,ko="장중 많이 오른 10곳 · 다음 날 9시",n=len(T),won_total=r(tot),won_avg=r(w.mean()),win_share=round(float((w>0).mean()),4),hold_avg=round(float(hold),2),first_total=r(f),second_total=r(tot-f),mdd=r(mdd),mismatch=mis,first_diff=fd,boot_lo=r(np.percentile(bs,2.5)),boot_hi=r(np.percentile(bs,97.5)),boot_pos=round(float((bs>0).mean()),3),no_cost_total=r(nc),double_cost_total=r(dc),months_pos=f"{int((mon>0).sum())}/12",worst_month=[wm,r(mon.min())])
out['luck']="Profit comes entirely from the first half while the second half lost money, the bootstrap interval spans zero, so with 100 rules tried this looks more like luck than a real edge."
out['note_ko']="이 규칙은 오후 3시 직전에 낮 동안 많이 오른 열 곳을 사서 다음 날 아침 9시에 팔았습니다. 앞쪽 반년은 벌었지만 뒤쪽 반년은 잃어서 꾸준하다고 보기 어렵습니다."
json.dump(out,open(H+'out/s006.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False)); print(len(mon),mon.round(0).to_dict())
