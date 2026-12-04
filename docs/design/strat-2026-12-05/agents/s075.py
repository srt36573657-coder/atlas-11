import json, hashlib
import numpy as np, pandas as pd
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents'
NNN=75
R=json.load(open(H+'/strategies.json'))['items'][NNN-1]
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
byday={d:g.set_index('code') for d,g in df.groupby('date')}
ops={'>':lambda a,b:a>b,'<':lambda a,b:a<b,'>=':lambda a,b:a>=b,'<=':lambda a,b:a<=b,'==':lambda a,b:a==b,'!=':lambda a,b:a!=b}
def run(feemul=1.0, taxmul=1.0):
    fee=0.00015*feemul
    held={}; trades=[]
    def sell(c,d,p,why):
        b=held.pop(c)
        tax=(0.0015 if d<'2026-01-01' else 0.0020)*taxmul
        net=p*(1-fee-tax)/(b['p']*(1+fee))-1
        trades.append((c,b['d'],b['p'],d,p,why,net,idx[d]-idx[b['d']]))
    ex=R['exit']
    for d in test:
        g=byday[d]; i=idx[d]
        for c in sorted(held):
            if c in g.index and ex['at']=='open' and i-idx[held[c]['d']]>=ex['after']:
                sell(c,d,g.loc[c,'t0900'],'time')
        ok=all(all(ops[o](g[col].iloc[0],v) if pd.notna(g[col].iloc[0]) else False for col,o,v in [m]) for m in R['market'])
        if ok and (R['dow'] is None or pd.Timestamp(d).weekday() in R['dow']):
            c=g[(g.t1500>0)&g.s_ret20.notna()]
            c=c[[x not in held for x in c.index]]
            c=c.assign(cc=c.index).sort_values(['s_ret20','cc'],ascending=[False,True])
            for code in c.index[:min(10,10-len(held))]:
                held[code]={'d':d,'p':c.loc[code,'t1500']}
    last=test[-1]
    for c in sorted(held):
        h=df[(df.code==c)&(df.date<=last)].iloc[-1]
        sell(c,h.date,h.t1530,'end')
    return trades
T=run()
won=np.array([t[6]*10000 for t in T])
def stats(T):
    w=np.array([t[6]*10000 for t in T])
    sd=pd.Series(w,index=[t[3] for t in T]).groupby(level=0).sum().reindex(test,fill_value=0)
    cs=sd.cumsum().values; peak=np.maximum.accumulate(np.maximum(cs,0))
    return w,(cs-peak).min()
w,mdd=stats(T)
bd=pd.Series(w,index=[t[1] for t in T]).groupby(level=0).sum().reindex(test,fill_value=0).values
rng=np.random.default_rng(9000+NNN)
bs=np.array([bd[rng.integers(0,len(bd),len(bd))].sum() for _ in range(1000)])
first=sum(t[6]*10000 for t in T if t[1]<'2026-06-26'); second=w.sum()-first
mon=pd.Series(w,index=[t[1][:7] for t in T]).groupby(level=0).sum()
mon=mon.reindex([f'2026-{m:02d}' for m in range(1,13)],fill_value=0)
m=json.load(open(H+f'/main/m{NNN:03d}.json'))
mm=m['metrics']; mine={'n':len(T),'won_total':w.sum(),'won_avg':w.mean(),'win_share':(w>0).mean(),'hold_avg':np.mean([t[7] for t in T]),'first_total':first,'second_total':second,'mdd':mdd}
mis=[]
for k,v in mine.items():
    if k=='n':
        if v!=mm[k]: mis.append(f'n {v} vs {mm[k]}')
    elif k in('win_share','hold_avg'):
        if abs(v-mm[k])>0.005: mis.append(f'{k} {v:.4f} vs {mm[k]}')
    elif abs(v-mm[k])>0.5: mis.append(f'{k} {v:.1f} vs {mm[k]}')
fd=None
for a,b in zip(T,m['trades']):
    if a[0]!=b[0] or a[1]!=b[1] or abs(a[2]-b[2])>1e-6 or a[3]!=b[3] or abs(a[4]-b[4])>1e-6:
        fd=f'mine {a[:5]} vs analyst {b[:5]}'; break
if fd is None and len(T)!=len(m['trades']): fd='length differs'
nc=sum((t[4]/t[2]-1)*10000 for t in T)
dc=run(2,2); dcw=sum(t[6] for t in dc)*10000
print(mine,mis,fd)
out=dict(id=75,ko=R['ko'],n=len(T),won_total=round(w.sum(),1),won_avg=round(w.mean(),1),win_share=round((w>0).mean(),4),hold_avg=round(mine['hold_avg'],2),
 first_total=round(first,1),second_total=round(second,1),mdd=round(mdd,1),mismatch=mis,first_diff=fd,
 boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=float((bs>0).mean()),
 no_cost_total=round(nc,1),double_cost_total=round(dcw,1),months_pos=f'{int((mon>0).sum())}/12',worst_month=[mon.idxmin(),round(float(mon.min()),1)],
 luck='',note_ko='')
json.dump(out,open(H+'/out/s075.json','w'),ensure_ascii=False,indent=1)
print(out)
