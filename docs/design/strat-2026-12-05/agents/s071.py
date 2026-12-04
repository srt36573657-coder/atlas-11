import pandas as pd,numpy as np,json,hashlib
H='.'
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
days=sorted(df.date.unique()); idx={d:i for i,d in enumerate(days)}
test=[d for d in days if '2026-01-09'<=d<='2026-12-04']
rows={d:g.set_index('code') for d,g in df.groupby('date')}
def sim(fm=1,tm=1):
    held={};tr=[]
    def sell(c,d,p,why):
        b=held.pop(c);tax=(0.0015 if d<'2026-01-01' else 0.0020)*tm
        tr.append((c,b[0],b[1],d,p,why,p*(1-0.00015*tm-tax)/(b[1]*(1+0.00015*tm))-1,idx[d]-idx[b[0]]))
    for d in test:
        R=rows[d]
        for c in sorted(held):
            if c in R.index and idx[d]-idx[held[c][0]]>=1: sell(c,d,R.at[c,'t0900'],'time')
        v=R.m_ks_day.iloc[0]
        if v==v and v<0 and len(held)<10:
            cand=R[(R.t1500>0)&(~R.index.isin(held))]
            sc=sorted((int(hashlib.md5(f"{c}{d}".encode()).hexdigest()[:8],16),c) for c in cand.index)
            for s,c in sc[:10-len(held)]: held[c]=(d,R.at[c,'t1500'])
    for c in sorted(held):
        for d in reversed(test):
            if c in rows[d].index and rows[d].at[c,'t1530']>0: sell(c,d,rows[d].at[c,'t1530'],'end');break
    return tr
tr=sim();won=np.array([t[6]*10000 for t in tr])
def tot(t): return sum(x[6]*10000 for x in t)
daily=pd.Series(0.0,index=test)
for t in tr: daily[t[3]]+=t[6]*10000
cs=daily.cumsum().values;mdd=float((cs-np.maximum.accumulate(np.maximum(cs,0))).min())
m=json.load(open(H+'/main/m071.json'));me=m['metrics']
fh=sum(t[6]*10000 for t in tr if t[1]<'2026-06-26');sh=sum(t[6]*10000 for t in tr if t[1]>='2026-06-26')
mine=dict(n=len(tr),won_total=won.sum(),won_avg=won.mean(),win_share=(won>0).mean(),hold_avg=np.mean([t[7] for t in tr]),first_total=fh,second_total=sh,mdd=mdd)
mis=[]
for k,v in mine.items():
    if k=='n':
        if v!=me[k]: mis.append(f"n {v} vs {me[k]}")
    elif k in('win_share','hold_avg'):
        if abs(v-me[k])>0.01: mis.append(f"{k} {v:.3f} vs {me[k]}")
    elif abs(v-me[k])>0.5: mis.append(f"{k} {v:.1f} vs {me[k]}")
fd=None
mt=[(a[0],a[1],a[3]) for a in m['trades']];ot=[(a[0],a[1],a[3]) for a in tr]
if mis or sorted(mt)!=sorted(ot):
    for a,b in zip(sorted(m['trades'],key=lambda x:(x[1],x[0])),sorted(tr,key=lambda x:(x[1],x[0]))):
        if (a[0],a[1],a[2],a[3],a[4])!=(b[0],b[1],b[2],b[3],b[4]): fd=f"analyst {a[:5]} vs mine {b[:5]}";break
bd=pd.Series(0.0,index=test)
for t in tr: bd[t[1]]+=t[6]*10000
rng=np.random.default_rng(9071);a=bd.values
bs=np.array([a[rng.integers(0,219,219)].sum() for _ in range(1000)])
nc=sum((t[4]*1.0/t[2]-1)*10000 for t in tr)
dc=tot(sim(2,2))
mo=pd.Series({t[1][:7]:0 for t in tr},dtype=float)
ms={}
for t in tr: ms[t[1][:7]]=ms.get(t[1][:7],0)+t[6]*10000
allm=[f"2026-{i:02d}" for i in range(1,13)]
vals=[ms.get(k,0.0) for k in allm];w=min(allm,key=lambda k:ms.get(k,0.0))
r=lambda x:round(float(x),1)
out=dict(id=71,ko="아무거나 · 코스피가 오늘 내린 날만 · 다음 날 9시",n=len(tr),won_total=r(won.sum()),won_avg=r(won.mean()),win_share=round(float((won>0).mean()),4),hold_avg=round(float(mine['hold_avg']),2),first_total=r(fh),second_total=r(sh),mdd=r(mdd),mismatch=mis,first_diff=fd,boot_lo=r(np.percentile(bs,2.5)),boot_hi=r(np.percentile(bs,97.5)),boot_pos=round(float((bs>0).mean()),3),no_cost_total=r(nc),double_cost_total=r(dc),months_pos=f"{sum(v>0 for v in vals)}/12",worst_month=[w,r(ms.get(w,0))],
luck="",note_ko="")
json.dump(out,open(H+'/out/s071.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
