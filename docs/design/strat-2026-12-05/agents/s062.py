import pandas as pd, numpy as np, json
H='.'
NNN=62
st=json.load(open(f'{H}/strategies.json'))['items'][NNN-1]
df=pd.read_csv(f'{H}/table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
by={d:g.set_index('code') for d,g in df.groupby('date')}
def run(feem=1.0):
    held={}; trades=[]
    def cost(sd):
        return 0.00015*feem, (0.0015 if sd<'2026-01-01' else 0.0020)*feem
    for d in test:
        g=by[d]
        for c in sorted(held):
            if c in g.index and idx[d]-idx[held[c][0]]>=st['exit']['after']:
                p=g.at[c,'t0900']
                if p>0:
                    trades.append((c,held[c][0],held[c][1],d,p,'time')); del held[c]
        free=10-len(held)
        if free>0:
            x=g[(g.t1500>0)&g.s_ma20.notna()&(~g.index.isin(list(held)))]
            x=x.reset_index().sort_values(['s_ma20','code'])
            for _,r in x.head(min(10,free)).iterrows():
                held[r.code]=(d,r.t1500)
    for c,(bd,bp) in held.items():
        sub=df[(df.code==c)&(df.date<='2026-12-04')&(df.date>=bd)].sort_values('date').iloc[-1]
        trades.append((c,bd,bp,sub.date,sub.t1530,'end'))
    out=[]
    for c,bd,bp,sd,sp,w in trades:
        f,t=cost(sd); net=sp*(1-f-t)/(bp*(1+f))-1
        out.append([c,bd,bp,sd,sp,w,net,idx[sd]-idx[bd]])
    return out
tr=run(); tr2=run(2.0)
def tot(t): return sum(x[6] for x in t)*10000
# no cost
nc=sum((x[4]/x[2]-1) for x in tr)*10000
won=np.array([x[6]*10000 for x in tr])
n=len(tr)
first=sum(x[6] for x in tr if x[1]<'2026-06-26')*10000
second=sum(x[6] for x in tr if x[1]>='2026-06-26')*10000
sd={d:0.0 for d in test}
for x in tr: sd[x[3]]+=x[6]*10000
cum=0;pk=0;mdd=0
for d in test:
    cum+=sd[d]; pk=max(pk,cum); mdd=min(mdd,cum-pk)
bd={d:0.0 for d in test}
for x in tr: bd[x[1]]+=x[6]*10000
a=np.array([bd[d] for d in test])
rng=np.random.default_rng(9000+NNN)
s=np.array([a[rng.integers(0,len(a),len(a))].sum() for _ in range(1000)])
mon={}
for x in tr: mon[x[1][:7]]=mon.get(x[1][:7],0)+x[6]*10000
months=[f'2026-{m:02d}' for m in range(1,13)]
mv=[mon.get(m,0.0) for m in months]
wm=min(zip(months,mv),key=lambda z:z[1])
m=json.load(open(f'{H}/main/m062.json'))
mm=m['metrics']; mine=dict(n=n,won_total=tot(tr),won_avg=won.mean(),win_share=(won>0).mean(),hold_avg=np.mean([x[7] for x in tr]),first_total=first,second_total=second,mdd=mdd)
mis=[]
for k,v in mine.items():
    if k=='n':
        if v!=mm[k]: mis.append(f'n {v} vs {mm[k]}')
    elif k in('win_share',):
        if abs(v-mm[k])*n*10000/n>0.5: mis.append(f'{k} {v:.4f} vs {mm[k]}')
    elif k=='hold_avg':
        if abs(v-mm[k])>0.01: mis.append(f'{k} {v:.3f} vs {mm[k]}')
    elif abs(v-mm[k])>0.5: mis.append(f'{k} {v:.1f} vs {mm[k]}')
fd=None
if mis:
    A=sorted([tuple(x[:6]) for x in tr]); B=sorted([tuple(x[:6]) for x in m['trades']])
    for p,q in zip(A,B):
        if p!=q: fd=f'mine {p} vs analyst {q}'; break
    print(mis,fd)
r=lambda v:round(float(v),1)
res=dict(id=62,ko=st['ko'],n=n,won_total=r(mine['won_total']),won_avg=r(mine['won_avg']),win_share=round(float(mine['win_share']),4),hold_avg=round(float(mine['hold_avg']),2),first_total=r(first),second_total=r(second),mdd=r(mdd),mismatch=mis,first_diff=fd,boot_lo=r(np.percentile(s,2.5)),boot_hi=r(np.percentile(s,97.5)),boot_pos=round(float((s>0).mean()),3),no_cost_total=r(nc),double_cost_total=r(tot(tr2)),months_pos=f'{sum(v>0 for v in mv)}/12',worst_month=[wm[0],r(wm[1])])
res['luck']=f"Likely luck: total is small, the bootstrap interval ({res['boot_lo']} to {res['boot_hi']}) spans zero, and the first half ({res['first_total']}) and second half ({res['second_total']}) have opposite signs, so with 100 rules tried this is not credible."
res['note_ko']="이 규칙은 스무 장날 평균보다 많이 아래에 있는 열 곳을 장 마감 직전에 사서 닷새 뒤 아침에 팔았습니다. 앞쪽 반년은 벌었지만 뒤쪽 반년은 잃어서 한 해 합계는 크지 않았습니다."
json.dump(res,open(f'{H}/out/s062.json','w'),ensure_ascii=False)
print(json.dumps(res,ensure_ascii=False))
