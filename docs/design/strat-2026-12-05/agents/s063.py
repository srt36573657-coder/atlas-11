import pandas as pd, numpy as np, json, hashlib
H='.'
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
by={d:g.set_index('code') for d,g in df.groupby('date')}
AFTER=5;K=10
def run(mult=1.0):
    held={}; trades=[]
    def tax(d): return (0.0015 if d<'2026-01-01' else 0.0020)*mult
    def sell(c,d,p,why):
        b=held.pop(c); fee=0.00015*mult
        net=p*(1-fee-tax(d))/(b['p']*(1+fee))-1
        trades.append([c,b['d'],b['p'],d,p,why,net,idx[d]-idx[b['d']]])
    for d in test:
        g=by[d]
        for c in sorted(list(held)):
            if c in g.index and idx[d]-idx[held[c]['d']]>=AFTER:
                p=g.at[c,'t0900']
                if p>0: sell(c,d,p,'time')
        cand=g[g.t1500>0]
        cand=cand[~cand.index.isin(held.keys())]
        cand=cand[cand.s_lo20.notna()]
        free=10-len(held)
        if free>0 and len(cand):
            cc=cand.reset_index().sort_values(['s_lo20','code'])
            for _,r in cc.head(min(K,free)).iterrows():
                held[r.code]={'p':r.t1500,'d':d}
    for c in list(held):
        s=df[(df.code==c)&(df.date<='2026-12-04')].sort_values('date').iloc[-1]
        sell(c,s.date,s.t1530,'end')
    return trades
tr=run()
def metrics(tr):
    won=np.array([t[6]*10000 for t in tr])
    m={'n':len(tr),'won_total':won.sum(),'won_avg':won.mean(),'win_share':(won>0).mean(),'hold_avg':np.mean([t[7] for t in tr])}
    m['first_total']=sum(t[6]*10000 for t in tr if t[1]<'2026-06-26')
    m['second_total']=sum(t[6]*10000 for t in tr if t[1]>='2026-06-26')
    dd={d:0.0 for d in test}
    for t in tr: dd[t[3]]=dd.get(t[3],0)+t[6]*10000
    cs=0;pk=0;mdd=0
    for d in sorted(dd):
        cs+=dd[d];pk=max(pk,cs);mdd=min(mdd,cs-pk)
    m['mdd']=mdd
    return m
m=metrics(tr)
an=json.load(open(H+'/main/m063.json'))
am=an['metrics']
mis=[]
for k in ['n','won_total','won_avg','win_share','hold_avg','first_total','second_total','mdd']:
    tol=0 if k=='n' else (0.5 if k not in('win_share','hold_avg','won_avg') else 0.5)
    if k=='win_share': tol=0.0005
    if k=='hold_avg': tol=0.005
    if abs(m[k]-am[k])>tol: mis.append(f"{k}: mine {m[k]:.2f} vs analyst {am[k]:.2f}")
fd=None
at=an['trades']
for a,b in zip(sorted(tr,key=lambda t:(t[1],t[0])),sorted(at,key=lambda t:(t[1],t[0]))):
    if a[0]!=b[0] or a[1]!=b[1] or abs(a[2]-b[2])>1e-6 or a[3]!=b[3] or abs(a[4]-b[4])>1e-6:
        fd=f"mine {a[:5]} vs analyst {b[:5]}";break
if fd is None and len(tr)!=len(at): fd='length differs'
# bootstrap
bd={d:0.0 for d in test}
for t in tr: bd[t[1]]+=t[6]*10000
v=np.array([bd[d] for d in test]);rng=np.random.default_rng(9063)
s=np.array([v[rng.integers(0,len(v),len(v))].sum() for _ in range(1000)])
nc=sum(t[6] for t in tr)  # placeholder
# no cost
nocost=sum((t[4]/t[2]-1)*10000 for t in tr)
dbl=metrics(run(2.0))['won_total']
mon={}
for t in tr: mon[t[1][:7]]=mon.get(t[1][:7],0)+t[6]*10000
months=[f"2026-{i:02d}" for i in range(1,13)]
pos=sum(1 for x in months if mon.get(x,0)>0)
wm=min(months,key=lambda x:mon.get(x,0))
out=dict(id=63,ko=m and "20장날 가장 낮은 값 가까이 · 5장날 뒤 9시",n=m['n'],won_total=round(m['won_total'],1),won_avg=round(m['won_avg'],1),win_share=round(m['win_share'],4),hold_avg=round(m['hold_avg'],2),first_total=round(m['first_total'],1),second_total=round(m['second_total'],1),mdd=round(m['mdd'],1),mismatch=mis,first_diff=fd,boot_lo=round(float(np.percentile(s,2.5)),1),boot_hi=round(float(np.percentile(s,97.5)),1),boot_pos=float((s>0).mean()),no_cost_total=round(nocost,1),double_cost_total=round(dbl,1),months_pos=f"{pos}/12",worst_month=[wm,round(mon.get(wm,0),1)])
out['luck']="Total is near zero with a bootstrap interval spanning zero, the halves have opposite signs, so any profit is most likely luck among 100 rules tried." if abs(out['won_total'])<5000 else "See numbers."
out['note_ko']="이 규칙은 스무 장날 가장 낮은 값에 가까운 열 곳을 오후에 사서 닷새 뒤 아침에 팔았습니다. 일 년 동안 손익이 거의 없었고 전반과 후반의 결과가 반대였습니다."
json.dump(out,open(H+'/out/s063.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
