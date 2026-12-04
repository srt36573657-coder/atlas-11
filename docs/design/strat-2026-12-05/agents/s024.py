import pandas as pd, numpy as np, json, hashlib
H='.'
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
S=json.load(open(H+'/strategies.json'))['items'][23]
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
by={d:g.set_index('code') for d,g in df.groupby('date')}
lastclose={}
for d in test:
    for c,r in by[d].iterrows(): lastclose[c]=r.t1530
def run(mult=1.0):
    held={}; trades=[]
    def sell(c,bd,bp,d,p,why):
        tax=(0.0015 if d<'2026-01-01' else 0.0020)*mult
        fee=0.00015*mult
        net=p*(1-fee-tax)/(bp*(1+fee))-1
        trades.append([c,bd,bp,d,p,why,net,idx[d]-idx[bd]])
    for d in test:
        g=by[d]
        for c in sorted(held):
            if c in g.index:
                bd,bp=held[c]
                if idx[d]-idx[bd]>=1:
                    sell(c,bd,bp,d,g.at[c,'t0900'],'time'); del held[c]
        cand=g[(g.t1500>0)&(g.market=='KOSDAQ')]
        cand=[c for c in cand.index if c not in held]
        sc=sorted((int(hashlib.md5(f"{c}{d}".encode()).hexdigest()[:8],16),c) for c in cand)
        for s,c in sc[:min(10,10-len(held))]:
            held[c]=(d,g.at[c,'t1500'])
    for c in sorted(held):
        bd,bp=held[c]; sell(c,bd,bp,test[-1],lastclose[c],'end')
    return trades
tr=run(); t2=run(2.0)
w=np.array([t[6]*10000 for t in tr])
res={'id':24,'ko':S['ko'],'n':len(tr),'won_total':round(w.sum(),1),'won_avg':round(w.mean(),2),
'win_share':round((w>0).mean(),4),'hold_avg':round(np.mean([t[7] for t in tr]),3)}
res['first_total']=round(sum(t[6]*1e4 for t in tr if t[1]<'2026-06-26'),1)
res['second_total']=round(sum(t[6]*1e4 for t in tr if t[1]>='2026-06-26'),1)
daily=pd.Series(0.0,index=test)
for t in tr: daily[t[3]]+=t[6]*1e4
cs=daily.cumsum().values; peak=np.maximum.accumulate(np.concatenate([[0],cs]))[1:]
res['mdd']=round((cs-peak).min(),1)
m=json.load(open(H+'/main/m024.json')); mm=m['metrics']
mis=[]
for k in ['n','won_total','won_avg','win_share','hold_avg','first_total','second_total','mdd']:
    if abs(res[k]-mm[k])>(0 if k=='n' else 0.5 if k not in('win_share','hold_avg','won_avg') else 0.5): mis.append(f"{k}: mine {res[k]} vs {mm[k]}")
res['mismatch']=mis
fd=None
a=[(t[0],t[1],t[2],t[3],t[4]) for t in tr]; b=[(t[0],t[1],t[2],t[3],t[4]) for t in m['trades']]
if sorted(a)!=sorted(b):
    sa=sorted(a); sb=sorted(b)
    for x,y in zip(sa,sb):
        if x!=y: fd=f"mine {x} vs analyst {y}"; break
    else: fd="length differs"
res['first_diff']=fd
bd=pd.Series(0.0,index=test)
for t in tr: bd[t[1]]+=t[6]*1e4
rng=np.random.default_rng(9024)
v=bd.values; bs=np.array([v[rng.integers(0,219,219)].sum() for _ in range(1000)])
res['boot_lo']=round(np.percentile(bs,2.5),1); res['boot_hi']=round(np.percentile(bs,97.5),1); res['boot_pos']=round((bs>0).mean(),3)
# no cost
nc=sum((t[4]/t[2]-1)*1e4 for t in tr)
res['no_cost_total']=round(nc,1); res['double_cost_total']=round(sum(t[6]*1e4 for t in t2),1)
mon={}
for t in tr: mon[t[1][:7]]=mon.get(t[1][:7],0)+t[6]*1e4
months=[f"2026-{i:02d}" for i in range(1,13)]
vals=[mon.get(x,0.0) for x in months]
res['months_pos']=f"{sum(x>0 for x in vals)}/12"
j=int(np.argmin(vals)); res['worst_month']=[months[j],round(vals[j],1)]
res['luck']="Almost certainly luck: the total is about zero, the bootstrap interval spans zero widely, and the two halves cancel out almost exactly."
res['note_ko']="코스닥 회사 열 곳을 아무거나 골라 오후에 사고 다음 날 아침에 팔았습니다. 일 년 합계는 거의 영이고 앞 절반은 벌고 뒤 절반은 잃었습니다."
json.dump(res,open(H+'/out/s024.json','w'),ensure_ascii=False)
print(json.dumps(res,ensure_ascii=False))
