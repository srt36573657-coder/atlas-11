import pandas as pd, numpy as np, json, hashlib
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents/'
NNN=72
df=pd.read_csv(H+'table.csv.gz',dtype={'code':str})
it=json.load(open(H+'strategies.json'))['items'][NNN-1]
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
rows={d:g.set_index('code') for d,g in df.groupby('date')}
def run(fm=1,tm=1):
    held={}; trades=[]
    def net(b,s,d):
        tax=(0.0015 if d<'2026-01-01' else 0.0020)*tm
        return s*(1-0.00015*fm-tax)/(b*(1+0.00015*fm))-1
    for d in test:
        r=rows[d]
        for c in sorted(held):
            if c in r.index:
                bd,bp=held[c]
                if idx[d]-idx[bd]>=1:
                    p=r.at[c,'t0900']; trades.append((c,bd,bp,d,p,net(bp,p,d),idx[d]-idx[bd])); del held[c]
        if r['m_ks_day'].iloc[0]>0 and not np.isnan(r['m_ks_day'].iloc[0]):
            cand=r[(r.t1500>0)&(~r.index.isin(held))]
            sc=sorted((int(hashlib.md5(f"{c}{d}".encode()).hexdigest()[:8],16),c) for c in cand.index)
            for _,c in sc[:min(10,10-len(held))]:
                held[c]=(d,r.at[c,'t1500'])
    for c in sorted(held):
        bd,bp=held[c]
        last=df[(df.code==c)&(df.date<='2026-12-04')].iloc[-1]
        trades.append((c,bd,bp,last.date,last.t1530,net(bp,last.t1530,last.date),idx[last.date]-idx[bd]))
    return trades
T=run(); nc=run(0,0); dc=run(2,2)
won=np.array([t[5]*10000 for t in T])
first=sum(t[5]*1e4 for t in T if t[1]<='2026-06-25'); second=sum(t[5]*1e4 for t in T if t[1]>='2026-06-26')
sell={d:0.0 for d in test}
for t in T: sell[t[3]]+=t[5]*1e4
run_=0;pk=0;mdd=0
for d in test:
    run_+=sell[d];pk=max(pk,run_);mdd=min(mdd,run_-pk)
buy={d:0.0 for d in test}
for t in T: buy[t[1]]+=t[5]*1e4
v=np.array([buy[d] for d in test])
rng=np.random.default_rng(9000+NNN)
bs=np.array([v[rng.integers(0,len(v),len(v))].sum() for _ in range(1000)])
mon={}
for t in T: mon[t[1][:7]]=mon.get(t[1][:7],0)+t[5]*1e4
mp=sum(1 for m in mon.values() if m>0); wm=min(mon.items(),key=lambda x:x[1])
m=json.load(open(H+f'main/m{NNN:03d}.json')); mm=m['metrics']; mine=dict(n=len(T),won_total=won.sum(),won_avg=won.mean(),win_share=(won>0).mean(),hold_avg=np.mean([t[6] for t in T]),first_total=first,second_total=second,mdd=mdd)
mis=[]
for k,x in mine.items():
    if k=='n':
        if x!=mm[k]: mis.append(f'n {x} vs {mm[k]}')
    elif k in('win_share','hold_avg'):
        if abs(x-mm[k])>0.01: mis.append(f'{k} {x:.3f} vs {mm[k]}')
    elif abs(x-mm[k])>0.5: mis.append(f'{k} {x:.1f} vs {mm[k]}')
fd=None
at=[(t[0],t[1],t[2],t[3],t[4]) for t in m['trades']]
for a,b in zip(T,m['trades']):
    if (a[0],a[1],a[3])!=(b[0],b[1],b[3]) or abs(a[2]-b[2])>1e-6 or abs(a[4]-b[4])>1e-6:
        fd=f'mine {a[:5]} vs analyst {b[:5]}';break
print(mis,fd,mine,mon)
out=dict(id=72,ko=it['ko'],n=len(T),won_total=round(won.sum(),1),won_avg=round(won.mean(),2),win_share=round((won>0).mean(),4),hold_avg=round(mine['hold_avg'],3),first_total=round(first,1),second_total=round(second,1),mdd=round(mdd,1),mismatch=mis,first_diff=fd,boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=round(float((bs>0).mean()),3),no_cost_total=round(sum(t[5] for t in nc)*1e4,1),double_cost_total=round(sum(t[5] for t in dc)*1e4,1),months_pos=f'{mp}/12',worst_month=[wm[0],round(wm[1],1)],luck='',note_ko='')
json.dump(out,open(H+'out/s072.json','w'),ensure_ascii=False)
print(out)
