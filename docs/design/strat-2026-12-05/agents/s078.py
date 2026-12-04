import pandas as pd, numpy as np, json, hashlib
H='.'
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
S=json.load(open(H+'/strategies.json'))['items'][77]
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
byday={d:g.set_index('code') for d,g in df.groupby('date')}
def run(feem=1,taxm=1):
    held={}; trades=[]
    def sell(c,d,px,why):
        b=held.pop(c); fee=0.00015*feem; tax=(0.0015 if d<'2026-01-01' else 0.0020)*taxm
        trades.append((c,b['d'],b['p'],d,px,why,px*(1-fee-tax)/(b['p']*(1+fee))-1,idx[d]-idx[b['d']]))
    for d in test:
        g=byday[d]
        for c in sorted(held):
            if c in g.index and idx[d]-idx[held[c]['d']]>=1:
                sell(c,d,g.loc[c,'t0900'],'time')
        r=g.iloc[0]
        mk=r['m_ks_ma20']
        if pd.notna(mk) and mk<0:
            cand=g[(g.t1500>0)&(~g.index.isin(held))]
            cand=cand.assign(sc=[int(hashlib.md5(f"{c}{d}".encode()).hexdigest()[:8],16) for c in cand.index]).reset_index().sort_values(['sc','code'])
            for _,x in cand.head(max(0,min(10,10-len(held)))).iterrows():
                held[x['code']]={'d':d,'p':x['t1500']}
    last=test[-1]
    for c in sorted(held):
        gg=df[(df.code==c)&(df.date<=last)].sort_values('date').iloc[-1]
        sell(c,gg.date,gg.t1530,'end')
    return trades
def stats(tr):
    won=np.array([t[6]*10000 for t in tr])
    tot=won.sum()
    fh=sum(t[6]*10000 for t in tr if t[1]<='2026-06-25'); sh=tot-fh
    ds={}
    for t in tr: ds[t[3]]=ds.get(t[3],0)+t[6]*10000
    cum=0;pk=0;mdd=0
    for d in test:
        cum+=ds.get(d,0);pk=max(pk,cum);mdd=min(mdd,cum-pk)
    return dict(n=len(tr),won_total=tot,won_avg=won.mean(),win_share=(won>0).mean(),hold_avg=np.mean([t[7] for t in tr]),first_total=fh,second_total=sh,mdd=mdd)
tr=run(); st=stats(tr)
m=json.load(open(H+'/main/m078.json'))
mm=m['metrics']; mis=[]
for k in st:
    if k=='n':
        if st[k]!=mm[k]: mis.append(f"n {st[k]} vs {mm[k]}")
    elif abs(st[k]-mm[k])>(0.5 if k not in('win_share','hold_avg') else 0.005): mis.append(f"{k} {st[k]:.2f} vs {mm[k]}")
fd=None
if mis:
    for a,b in zip(tr,m['trades']):
        if a[0]!=b[0] or a[1]!=b[1] or a[3]!=b[3] or abs(a[2]-b[2])>0.01 or abs(a[4]-b[4])>0.01:
            fd=f"mine {a[:6]} vs analyst {b[:6]}";break
bd={d:0 for d in test}
for t in tr: bd[t[1]]+=t[6]*10000
v=np.array([bd[d] for d in test]); rng=np.random.default_rng(9078)
bs=np.array([v[rng.integers(0,len(v),len(v))].sum() for _ in range(1000)])
nc=sum(t[6]*10000 for t in run(0,0))
dc=sum(t[6]*10000 for t in run(2,2))
mo={f"2026-{i:02d}":0 for i in range(1,13)}
for t in tr: mo[t[1][:7]]+=t[6]*10000
wm=min(mo.items(),key=lambda x:x[1])
out=dict(id=78,ko=S['ko'],n=st['n'],won_total=round(st['won_total'],1),won_avg=round(st['won_avg'],1),win_share=round(st['win_share'],4),hold_avg=round(st['hold_avg'],2),first_total=round(st['first_total'],1),second_total=round(st['second_total'],1),mdd=round(st['mdd'],1),mismatch=mis,first_diff=fd,boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=round(float((bs>0).mean()),3),no_cost_total=round(nc,1),double_cost_total=round(dc,1),months_pos=f"{sum(1 for x in mo.values() if x>0)}/12",worst_month=[wm[0],round(wm[1],1)],
luck="With a negative total, a bootstrap interval spanning zero and a first half that reversed in the second half, this rule shows no real edge and its early profit is likely luck among 100 tries.",
note_ko="이 규칙은 코스피가 20장날 평균 아래일 때만 아무 회사나 사서 다음 날 아침에 팔았습니다. 일 년 합계는 손해였고 앞쪽 반년의 이익이 뒤쪽 반년에 사라졌습니다.")
if st['won_total']>0: out['luck']="Positive total but interval and halves should be judged cautiously; likely luck among 100 tries."
json.dump(out,open(H+'/out/s078.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
