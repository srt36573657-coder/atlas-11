import pandas as pd, numpy as np, json, hashlib
H='.'
S=json.load(open(H+'/strategies.json'))['items'][36]
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
dates=sorted(df['date'].unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
rows={d:g.set_index('code') for d,g in df.groupby('date')}
STOP=S['exit']['stop']; AFTER=S['exit']['after']
def run(feem=1,taxm=1):
    held={}; trades=[]; 
    def sell(c,d,p,why):
        b=held.pop(c); tax=0.0015 if d<'2026-01-01' else 0.0020
        net=p*(1-feem*0.00015-taxm*tax)/(b['p']*(1+feem*0.00015))-1
        trades.append((c,b['d'],b['p'],d,p,why,net,idx[d]-idx[b['d']]))
    for d in test:
        R=rows[d]; i=idx[d]
        for c in sorted(held):
            if c not in R.index: continue
            b=held[c]; o=R.at[c,'t0900']
            if i-idx[b['d']]>=AFTER: sell(c,d,o,'time')
            elif b['d']<d and o<=b['p']*(1-STOP): sell(c,d,o,'stop_gap')
        for c in sorted(held):
            if c not in R.index: continue
            b=held[c]
            if b['d']<d and R.at[c,'dlo']<=b['p']*(1-STOP): sell(c,d,b['p']*(1-STOP),'stop')
        free=10-len(held)
        if free>0:
            cand=[(int(hashlib.md5(f"{c}{d}".encode()).hexdigest()[:8],16),c) for c,p in R['t1500'].items() if p>0 and c not in held]
            cand.sort()
            for _,c in cand[:free]: held[c]={'d':d,'p':R.at[c,'t1500']}
    last=test[-1]
    for c in sorted(held):
        g=df[(df.code==c)&(df.date<=last)].sort_values('date').iloc[-1]
        sell(c,g['date'],g['t1530'],'end')
    return trades
def met(tr):
    won=np.array([t[6]*10000 for t in tr])
    d={'n':len(tr),'won_total':won.sum(),'won_avg':won.mean(),'win_share':(won>0).mean(),'hold_avg':np.mean([t[7] for t in tr]),
     'first_total':sum(w for w,t in zip(won,tr) if t[1]<'2026-06-26'),'second_total':sum(w for w,t in zip(won,tr) if t[1]>='2026-06-26')}
    s=pd.Series(0.0,index=test)
    for w,t in zip(won,tr): s[t[3]]+=w if t[3] in s.index else 0
    cs=s.cumsum().values; pk=np.maximum.accumulate(np.maximum(cs,0)); d['mdd']=(cs-pk).min()
    return d
tr=run(); m=met(tr)
M=json.load(open(H+'/main/m037.json')); mm=M['metrics']
mis=[]
for k in m:
    if abs(m[k]-mm[k])>(0 if k=='n' else (0.5 if k not in('win_share','hold_avg') else 0.005)): mis.append(f"{k}: mine {m[k]:.4g} vs {mm[k]}")
fd=None
at=M['trades']
for a,b in zip(tr,at):
    if a[0]!=b[0] or a[1]!=b[1] or abs(a[2]-b[2])>1e-6 or a[3]!=b[3] or abs(a[4]-b[4])>1e-6 or a[5]!=b[5]:
        fd=f"mine {a[:6]} vs analyst {b[:6]}"; break
if fd is None and len(tr)!=len(at): fd='length differs'
sd=pd.Series(0.0,index=test)
for t in tr: sd[t[1]]+=t[6]*10000
rng=np.random.default_rng(9000+37); v=sd.values
bs=np.array([v[rng.integers(0,219,219)].sum() for _ in range(1000)])
nc=sum(t[6] for t in run(0,0))*10000 if False else None
def tot(a,b): return sum(t[6] for t in run(a,b))*10000
nc=tot(0,0); dc=tot(2,2)
mon=pd.Series(0.0,index=[f'2026-{i:02d}' for i in range(1,13)])
for t in tr: mon[t[1][:7]]+=t[6]*10000
wm=mon.idxmin()
r1=lambda x:round(float(x),1)
out=dict(id=37,ko=S['ko'],n=m['n'],won_total=r1(m['won_total']),won_avg=r1(m['won_avg']),win_share=round(float(m['win_share']),4),hold_avg=round(float(m['hold_avg']),2),first_total=r1(m['first_total']),second_total=r1(m['second_total']),mdd=r1(m['mdd']),mismatch=mis,first_diff=fd,
 boot_lo=r1(np.percentile(bs,2.5)),boot_hi=r1(np.percentile(bs,97.5)),boot_pos=round(float((bs>0).mean()),3),no_cost_total=r1(nc),double_cost_total=r1(dc),months_pos=f"{int((mon>0).sum())}/12",worst_month=[wm,r1(mon[wm])],
 luck="A losing rule with both halves negative and a bootstrap interval spanning zero, so there is no real profit here and any wins would be luck among 100 tries.",
 note_ko="무작위로 고른 회사를 장 마감 직전에 사서 5 내리면 팔고 열흘 뒤 시가에 팔았다. 한 해 동안 손실이 났고 이긴 거래가 적었다.")
json.dump(out,open(H+'/out/s037.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
