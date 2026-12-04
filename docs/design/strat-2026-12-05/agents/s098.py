import pandas as pd, numpy as np, json
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents/'
NNN=98
df=pd.read_csv(H+'table.csv.gz',dtype={'code':str})
rule=json.load(open(H+'strategies.json'))['items'][NNN-1]
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
by={d:g.set_index('code') for d,g in df.groupby('date')}
def run(fm=1,tm=1):
    fee=0.00015*fm
    held={}; trades=[]
    for d in test:
        g=by[d]
        for c in sorted(held):
            if c in g.index and idx[d]-idx[held[c][0]]>=1:
                p=g.loc[c,'t0900']
                if p>0:
                    b=held[c][1]; tax=(0.0015 if d<'2026-01-01' else 0.0020)*tm
                    trades.append((c,held[c][0],b,d,p,'time',p*(1-fee-tax)/(b*(1+fee))-1,idx[d]-idx[held[c][0]])); del held[c]
        ok=g['m_ks_day'].iloc[0]<0 if len(g) and pd.notna(g['m_ks_day'].iloc[0]) else False
        if ok and len(held)<10:
            h=g[(g.t1500>0)&g.s_intra.notna()&~g.index.isin(list(held))].copy()
            h['c']=h.index; h=h.sort_values(['s_intra','c'])
            for c,r in h.head(10-len(held)).iterrows(): held[c]=(d,r.t1500)
    return trades
tr=run()
def metr(tr):
    won=np.array([t[6]*10000 for t in tr])
    return won
won=metr(tr)
n=len(tr)
first=sum(t[6]*10000 for t in tr if t[1]<'2026-06-26'); second=sum(t[6]*10000 for t in tr if t[1]>='2026-06-26')
sd={}
for t in tr: sd[t[3]]=sd.get(t[3],0)+t[6]*10000
cum=0;pk=0;mdd=0
for d in test:
    cum+=sd.get(d,0);pk=max(pk,cum);mdd=min(mdd,cum-pk)
bd={d:0.0 for d in test}
for t in tr: bd[t[1]]+=t[6]*10000
arr=np.array([bd[d] for d in test])
rng=np.random.default_rng(9000+NNN)
bs=np.array([arr[rng.integers(0,len(arr),len(arr))].sum() for _ in range(1000)])
nc=sum(t[6] for t in run(0,0))*10000
dc=sum(t[6] for t in run(2,2))*10000
mo={}
for t in tr: mo[t[1][:7]]=mo.get(t[1][:7],0)+t[6]*10000
months=['2026-%02d'%m for m in range(1,13)]
mv=[mo.get(m,0) for m in months]
m=json.load(open(H+'main/m098.json')); M=m['metrics']
mine=dict(n=n,won_total=won.sum(),won_avg=won.mean(),win_share=(won>0).mean(),hold_avg=np.mean([t[7] for t in tr]),first_total=first,second_total=second,mdd=mdd)
mis=[]
for k,v in mine.items():
    if k=='n':
        if v!=M[k]: mis.append(f'n {v} vs {M[k]}')
    elif k=='win_share':
        if abs(v-M[k])>0.0005: mis.append(f'{k} {v:.4f} vs {M[k]}')
    elif k=='hold_avg':
        if abs(v-M[k])>0.01: mis.append(f'{k} {v:.3f} vs {M[k]}')
    elif abs(v-M[k])>0.5: mis.append(f'{k} {v:.1f} vs {M[k]}')
fd=None
if mis:
    for a,b in zip(tr,m['trades']):
        if a[0]!=b[0] or a[1]!=b[1] or a[3]!=b[3] or abs(a[2]-b[2])>1e-6 or abs(a[4]-b[4])>1e-6:
            fd=f'mine {a[:5]} vs analyst {b[:5]}';break
bi=int(np.argmin(mv))
out=dict(id=98,ko=rule['ko'],n=n,won_total=round(won.sum(),1),won_avg=round(won.mean(),1),win_share=round((won>0).mean(),4),hold_avg=round(mine['hold_avg'],2),first_total=round(first,1),second_total=round(second,1),mdd=round(mdd,1),mismatch=mis,first_diff=fd,
 boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=round(float((bs>0).mean()),3),no_cost_total=round(nc,1),double_cost_total=round(dc,1),
 months_pos=f'{sum(v>0 for v in mv)}/12',worst_month=[months[bi],round(mv[bi],1)],luck='',note_ko='')
json.dump(out,open(H+'out/s098.json','w'),ensure_ascii=False,indent=1)
print(out)
