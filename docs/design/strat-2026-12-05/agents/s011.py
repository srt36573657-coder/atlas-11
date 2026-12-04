import pandas as pd, numpy as np, json
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents/'
df=pd.read_csv(H+'table.csv.gz',dtype={'code':str})
days=sorted(df.date.unique()); idx={d:i for i,d in enumerate(days)}
test=[d for d in days if '2026-01-09'<=d<='2026-12-04']
g={d:x.set_index('code') for d,x in df.groupby('date')}
def sim(feem=1.0):
    fee=0.00015*feem
    held={}; trades=[]
    def tax(d): return (0.0015 if d<'2026-01-01' else 0.0020)*feem
    def net(b,s,d): return s*(1-fee-tax(d))/(b*(1+fee))-1
    for d in test:
        t=g[d]
        for c in sorted(held):
            if c in t.index and idx[d]-idx[held[c][0]]>=1:
                b=held[c]; p=t.at[c,'t0900']
                trades.append((c,b[0],b[1],d,p,'time',net(b[1],p,d),idx[d]-idx[b[0]])); del held[c]
        n=10-len(held)
        if n>0:
            x=t[(t.t1500>0)&t.s_ret20.notna()].copy()
            x=x[~x.index.isin(held)]
            x['c']=x.index
            x=x.sort_values(['s_ret20','c']).head(n)
            for c,r in x.iterrows(): held[c]=(d,r.t1500)
    last=test[-1]
    for c in sorted(held):
        b=held[c]; sub=df[(df.code==c)&(df.date<=last)&(df.date>='2026-01-09')]
        p=sub.sort_values('date').t1530.iloc[-1]; ld=sub.date.max()
        trades.append((c,b[0],b[1],ld,p,'end',net(b[1],p,ld),idx[ld]-idx[b[0]]))
    return trades
def won(tr): return np.array([t[6]*10000 for t in tr])
tr=sim(); w=won(tr)
n=len(tr)
first=sum(x for t,x in zip(tr,w) if t[1]<='2026-06-25'); second=w.sum()-first
sd=pd.Series(0.0,index=test)
for t,x in zip(tr,w): sd[t[3]]+=x
cum=np.concatenate([[0],sd.cumsum().values]); mdd=float((cum-np.maximum.accumulate(cum)).min())
bd=pd.Series(0.0,index=test)
for t,x in zip(tr,w): bd[t[1]]+=x
rng=np.random.default_rng(9011); v=bd.values
bs=np.array([v[rng.integers(0,219,219)].sum() for _ in range(1000)])
nc=0.0
trn=sim.__wrapped__ if hasattr(sim,'__wrapped__') else None
nocost=sum(t[2] and (t[4]/t[2]-1)*10000 for t in tr)
dbl=won(sim(2.0)).sum()
mo=pd.Series(w).groupby([t[1][:7] for t in tr]).sum()
m=json.load(open(H+'main/m011.json')); mm=m['metrics']
mine=dict(n=n,won_total=w.sum(),won_avg=w.mean(),win_share=(w>0).mean(),hold_avg=np.mean([t[7] for t in tr]),first_total=first,second_total=second,mdd=mdd)
mis=[]
for k,vv in mine.items():
    if k=='n':
        if vv!=mm[k]: mis.append(f'n {vv} vs {mm[k]}')
    elif k=='win_share':
        if abs(vv-mm[k])>0.0005: mis.append(f'{k} {vv:.4f} vs {mm[k]}')
    elif abs(vv-mm[k])>0.5: mis.append(f'{k} {vv:.1f} vs {mm[k]}')
fd=None
at=[(a[0],a[1],a[3]) for a in m['trades']]
for a,b in zip(tr,m['trades']):
    if (a[0],a[1],a[3])!=(b[0],b[1],b[3]) or abs(a[2]-b[2])>1e-6 or abs(a[4]-b[4])>1e-6:
        fd=f'mine {a[:5]} vs analyst {b[:5]}'; break
print(mis,fd,len(tr),len(m['trades']),dict(zip(range(12),[0]*12)) and mo.to_dict())
res=dict(id=11,ko='20장날 많이 내린 10곳 · 다음 날 9시',n=n,won_total=round(w.sum(),1),won_avg=round(w.mean(),1),win_share=round((w>0).mean(),4),hold_avg=round(mine['hold_avg'],3),first_total=round(first,1),second_total=round(second,1),mdd=round(mdd,1),mismatch=mis,first_diff=fd,boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=float((bs>0).mean()),no_cost_total=round(nocost,1),double_cost_total=round(dbl,1),months_pos=f'{int((mo>0).sum())}/12',worst_month=[mo.idxmin(),round(mo.min(),1)],
luck='With a bootstrap interval spanning zero, a first half that carries most of the profit and many losing months, this profit is probably luck among 100 rules tried.',
note_ko='이 규칙은 20장날 가장 많이 내린 열 곳을 오후에 사서 다음 날 아침에 팔았습니다. 한 해 합계는 플러스였지만 앞쪽 반년에 몰렸고 달마다 들쭉날쭉했습니다.')
json.dump(res,open(H+'out/s011.json','w'),ensure_ascii=False)
print(json.dumps(res,ensure_ascii=False))
