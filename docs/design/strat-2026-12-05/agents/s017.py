import pandas as pd, numpy as np, json
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents/'
df=pd.read_csv(H+'table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
by={d:g.set_index('code') for d,g in df.groupby('date')}
def run(mult=1.0, costs=True):
    fee=0.00015*mult*costs
    held={}; trades=[]
    def net(b,s,d):
        tax=(0.0015 if d<'2026-01-01' else 0.0020)*mult*costs
        return s*(1-fee-tax)/(b*(1+fee))-1
    for d in test:
        g=by[d]
        for c in sorted(held):
            if c in g.index and idx[d]-idx[held[c][0]]>=1:
                b=held[c]; p=g.at[c,'t0900']
                trades.append((c,b[0],b[1],d,p,'time',net(b[1],p,d),idx[d]-idx[b[0]])); del held[c]
        free=10-len(held)
        if free>0:
            x=g[(g.t1500>0)&g.s_lo20.notna()]
            x=x[~x.index.isin(held)]
            x=x.assign(cc=x.index).sort_values(['s_lo20','cc'])
            for c in x.index[:min(10,free)]: held[c]=(d,float(x.at[c,'t1500']))
    for c in sorted(held):
        b=held[c]
        sub=df[(df.code==c)&(df.date<=test[-1])&(df.date>=b[0])&(df.t1530>0)]
        r=sub.iloc[-1]; p=float(r.t1530)
        trades.append((c,b[0],b[1],r.date,p,'end',net(b[1],p,r.date),idx[r.date]-idx[b[0]]))
    return trades
tr=run()
t=pd.DataFrame(tr,columns=['c','bd','bp','sd','sp','why','net','hold']); t['won']=t.net*10000
sell=t.groupby('sd').won.sum().reindex(test).fillna(0).cumsum()
mdd=float((sell-np.maximum.accumulate(np.maximum(sell,0))).min())
buy=t.groupby('bd').won.sum().reindex(test).fillna(0)
rng=np.random.default_rng(9017); v=buy.values
bs=np.array([v[rng.integers(0,len(v),len(v))].sum() for _ in range(1000)])
m=json.load(open(H+'main/m017.json')); mm=m['metrics']
mine=dict(n=len(t),won_total=t.won.sum(),won_avg=t.won.mean(),win_share=(t.net>0).mean(),hold_avg=t['hold'].mean(),
 first_total=t[t.bd<'2026-06-26'].won.sum(),second_total=t[t.bd>='2026-06-26'].won.sum(),mdd=mdd)
mis=[]
for k,val in mine.items():
    tol=0.5 if k in('won_total','first_total','second_total','mdd','won_avg') else 1e-3
    if k=='n': tol=0
    if abs(val-mm[k])>tol: mis.append(f"{k}: mine {val:.4f} vs {mm[k]:.4f}")
a=[(x[0],x[1],round(x[2],4),x[3],round(x[4],4)) for x in m['trades']]
b=[(x.c,x.bd,round(x.bp,4),x.sd,round(x.sp,4)) for x in t.itertuples()]
fd=None
for i,(p,q) in enumerate(zip(sorted(a),sorted(b))):
    if p!=q: fd=f"trade {i}: analyst {p} vs mine {q}"; break
nc=pd.DataFrame(run(costs=False),columns=t.columns[:-1]); nct=((nc.net)*10000).sum()
dc=pd.DataFrame(run(mult=2),columns=t.columns[:-1]); dct=(dc.net*10000).sum()
mo=t.assign(m=t.bd.str[:7]).groupby('m').won.sum()
months=[f"2026-{i:02d}" for i in range(1,13)]
mo=mo.reindex(months).fillna(0)
wm=mo.idxmin()
r=dict(id=17,ko=json.load(open(H+'strategies.json'))['items'][16]['ko'],n=int(len(t)),won_total=round(mine['won_total'],1),won_avg=round(mine['won_avg'],1),
 win_share=round(mine['win_share'],4),hold_avg=round(mine['hold_avg'],3),first_total=round(mine['first_total'],1),second_total=round(mine['second_total'],1),mdd=round(mdd,1),
 mismatch=mis,first_diff=fd,boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=float((bs>0).mean()),
 no_cost_total=round(nct,1),double_cost_total=round(dct,1),months_pos=f"{int((mo>0).sum())}/12",worst_month=[wm,round(float(mo[wm]),1)])
r['luck']="Likely luck: the total is about zero, the bootstrap interval spans zero widely, and the first half gain was fully reversed in the second half."
r['note_ko']="이 규칙은 스무 날 가장 낮은 값 가까운 열 곳을 오후에 사서 다음 날 아침에 팔았습니다. 한 해 합계는 거의 제자리였고 앞 반년 이익을 뒤 반년이 되돌렸습니다."
json.dump(r,open(H+'out/s017.json','w'),ensure_ascii=False)
print(json.dumps(r,ensure_ascii=False))
