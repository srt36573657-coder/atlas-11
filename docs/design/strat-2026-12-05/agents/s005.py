import json, numpy as np, pandas as pd
H='.'
S=json.load(open(f'{H}/strategies.json'))['items'][4]
df=pd.read_csv(f'{H}/table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
rows={d:g.set_index('code') for d,g in df.groupby('date')}
def sim(fee=0.00015,taxm=1.0):
    held={}; tr=[]
    def tax(d): return (0.0015 if d<'2026-01-01' else 0.0020)*taxm
    def sell(c,d,p,why):
        b=held.pop(c); bd=b[0]
        net=p*(1-fee-tax(d))/(b[1]*(1+fee))-1
        tr.append([c,bd,b[1],d,p,why,net,idx[d]-idx[bd]])
    for d in test:
        r=rows[d]
        for c in sorted(held):
            if c in r.index and idx[d]-idx[held[c][0]]>=1:
                sell(c,d,float(r.loc[c,'t0900']),'time')
        cand=r[(r.t1500>0)&r.s_day.notna()&(~r.index.isin(list(held)))].copy()
        cand.index.name=None; cand['code']=cand.index
        cand=cand.sort_values(['s_day','code'],ascending=[True,True])
        for c in cand.index[:max(0,min(10,10-len(held)))]:
            held[c]=(d,float(cand.loc[c,'t1500']))
    for c in sorted(held):
        last=df[(df.code==c)&(df.date<=test[-1])].iloc[-1]
        sell(c,last.date,float(last.t1530),'end')
    return tr
def met(tr):
    won=np.array([t[6]*10000 for t in tr])
    n=len(tr)
    f=sum(w for t,w in zip(tr,won) if t[1]<'2026-06-26'); 
    day={d:0.0 for d in test}
    for t,w in zip(tr,won): day[t[3]]=day.get(t[3],0)+w
    cs=0;pk=0;mdd=0
    for d in sorted(day):
        cs+=day[d];pk=max(pk,cs);mdd=min(mdd,cs-pk)
    return dict(n=n,won_total=won.sum(),won_avg=won.mean(),win_share=float((won>0).mean()),hold_avg=float(np.mean([t[7] for t in tr])),first_total=f,second_total=won.sum()-f,mdd=mdd),won
tr=sim(); m,won=met(tr)
# no-cost: tax 0 too
def nocost():
    return sum((t[4]/t[2]-1)*10000 for t in tr)
m2=met(sim(0.0003,2.0))[0]
ref=json.load(open(f'{H}/main/m005.json')); rm=ref['metrics']
mis=[]
for k in ['n','won_total','won_avg','win_share','hold_avg','first_total','second_total','mdd']:
    tol=0.5 if k!='n' else 0
    if k in('win_share','hold_avg'): tol=0.05
    if abs(m[k]-rm[k])>tol: mis.append(f"{k}: mine {round(m[k],2)} vs analyst {rm[k]}")
fd=None
rt=ref['trades']
for a,b in zip(tr,rt):
    if a[:2]!=b[:2] or a[3]!=b[3] or abs(a[4]-b[4])>1e-6 or abs(a[2]-b[2])>1e-6:
        fd=f"mine {a[:5]} vs analyst {b[:5]}";break
if fd is None and len(tr)!=len(rt): fd=f"length {len(tr)} vs {len(rt)}"
byb={d:0.0 for d in test}
for t,w in zip(tr,won): byb[t[1]]+=w
v=np.array([byb[d] for d in test]); rng=np.random.default_rng(9005)
bs=np.array([v[rng.integers(0,219,219)].sum() for _ in range(1000)])
mon={}
for t,w in zip(tr,won): mon[t[1][:7]]=mon.get(t[1][:7],0)+w
ms=[f'2026-{i:02d}' for i in range(1,13)]
vals=[mon.get(x,0) for x in ms]
wm=min(zip(vals,ms))
out=dict(id=5,ko=S['ko'],n=m['n'],won_total=round(m['won_total'],1),won_avg=round(m['won_avg'],1),win_share=round(m['win_share'],4),hold_avg=round(m['hold_avg'],2),first_total=round(m['first_total'],1),second_total=round(m['second_total'],1),mdd=round(m['mdd'],1),mismatch=mis,first_diff=fd,boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=round(float((bs>0).mean()),3),no_cost_total=round(nocost(),1),double_cost_total=round(m2['won_total'],1),months_pos=f"{sum(x>0 for x in vals)}/12",worst_month=[wm[1],round(wm[0],1)])
out['luck']="Likely luck: the bootstrap interval spans zero widely, the first half gained while the second half lost, and with 100 rules tried a result like this is expected by chance."
out['note_ko']="오늘 가장 많이 내린 열 곳을 오후에 사서 다음 날 아침에 팔았습니다. 한 해 합계는 조금 남았지만 상반기에만 벌고 하반기에는 잃었습니다."
json.dump(out,open(f'{H}/out/s005.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
