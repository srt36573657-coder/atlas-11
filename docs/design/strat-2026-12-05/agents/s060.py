import pandas as pd, numpy as np, json
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents'
NNN=60
S=json.load(open(H+'/strategies.json'))['items'][NNN-1]
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
dates=sorted(df['date'].unique())
idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
byday={d:g.set_index('code') for d,g in df.groupby('date')}
def run(feem=1.0):
    fee=0.00015*feem
    held={}  # code->(buyprice,buydate)
    trades=[]
    def tax(d): return (0.0015 if d<'2026-01-01' else 0.0020)*feem
    for d in test:
        g=byday[d]
        # 09:00 sells
        for c in sorted(held):
            if c in g.index:
                b,bd=held[c]
                if idx[d]-idx[bd]>=S['exit']['after']:
                    p=g.at[c,'t0900']
                    trades.append((c,bd,b,d,p,'time'));del held[c]
        # buy at t1500
        sl=10-len(held)
        if sl>0:
            c2=g[g['t1500']>0]
            c2=c2[~c2.index.isin(list(held))]
            c2=c2[c2['s_hi20']>0]
            c2=c2[c2['s_hi20'].notna()]
            c2=c2.reset_index().sort_values(['s_hi20','code'],ascending=[False,True])
            for _,r in c2.head(min(10,sl)).iterrows():
                held[r['code']]=(r['t1500'],d)
    last=test[-1]
    for c in sorted(held):
        b,bd=held[c]
        sub=df[(df.code==c)&(df.date<=last)&(df.date>='2026-01-09')].sort_values('date')
        r=sub.iloc[-1]
        trades.append((c,bd,b,r['date'],r['t1530'],'end'))
    out=[]
    for c,bd,b,sd,sp,why in trades:
        net=sp*(1-fee-tax(sd))/(b*(1+fee))-1
        out.append([c,bd,float(b),sd,float(sp),why,float(net),idx[sd]-idx[bd]])
    return out
tr=run()
nets=np.array([t[6] for t in tr]);won=nets*10000
n=len(tr)
first=sum(w for t,w in zip(tr,won) if t[1]<'2026-06-26');second=won.sum()-first
dsell={d:0.0 for d in test}
for t,w in zip(tr,won): dsell[t[3]]+=w
cs=np.cumsum([dsell[d] for d in test]);peak=np.maximum.accumulate(np.maximum(cs,0));mdd=float((cs-peak).min())
bb={d:0.0 for d in test}
for t,w in zip(tr,won): bb[t[1]]+=w
arr=np.array([bb[d] for d in test])
rng=np.random.default_rng(9000+NNN)
bs=np.array([arr[rng.integers(0,len(arr),len(arr))].sum() for _ in range(1000)])
nc=sum(t[6] for t in [(0,0,0,0,0,0,x[4]/x[2]-1) for x in tr])*10000
dc=np.array([x[6] for x in run(2.0)]).sum()*10000
months={f'2026-{m:02d}':0.0 for m in range(1,13)}
for t,w in zip(tr,won): months[t[1][:7]]+=w
mp=sum(v>0 for v in months.values());wm=min(months.items(),key=lambda x:x[1])
m=json.load(open(H+'/main/m060.json'));mm=m['metrics']
mine=dict(n=n,won_total=won.sum(),won_avg=won.mean(),win_share=float((nets>0).mean()),hold_avg=float(np.mean([t[7] for t in tr])),first_total=first,second_total=second,mdd=mdd)
mis=[]
for k,v in mine.items():
    if k=='n':
        if v!=mm['n']:mis.append(f'n {v} vs {mm["n"]}')
    elif k=='win_share':
        if abs(v-mm[k])>0.5/ max(n,1):mis.append(f'{k} {v:.4f} vs {mm[k]}')
    elif k=='hold_avg':
        if abs(v-mm[k])>0.5:mis.append(f'{k} {v:.2f} vs {mm[k]}')
    elif abs(v-mm[k])>0.5:mis.append(f'{k} {v:.1f} vs {mm[k]}')
fd=None
for a,b in zip(tr,m['trades']):
    if a[0]!=b[0] or a[1]!=b[1] or abs(a[2]-b[2])>1e-6 or a[3]!=b[3] or abs(a[4]-b[4])>1e-6:
        fd=f'mine {a[:5]} vs analyst {b[:5]}';break
print(mine,mis,fd,len(m['trades']))
res=dict(id=NNN,ko=S['ko'],n=n,won_total=round(float(won.sum()),1),won_avg=round(float(won.mean()),1),win_share=round(float((nets>0).mean()),4),hold_avg=round(mine['hold_avg'],2),first_total=round(float(first),1),second_total=round(float(second),1),mdd=round(mdd,1),mismatch=mis,first_diff=fd,boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=round(float((bs>0).mean()),3),no_cost_total=round(float(nc),1),double_cost_total=round(float(dc),1),months_pos=f'{mp}/12',worst_month=[wm[0],round(wm[1],1)])
json.dump(res,open(H+'/out/s060.json','w'),ensure_ascii=False)
