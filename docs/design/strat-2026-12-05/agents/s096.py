import pandas as pd, numpy as np, json
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents/'
NNN=96
rule=json.load(open(H+'strategies.json'))['items'][NNN-1]
df=pd.read_csv(H+'table.csv.gz',dtype={'code':str})
dates=sorted(df['date'].unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
rows={d:g.set_index('code') for d,g in df.groupby('date')}
STOP,TGT,AFTER=0.08,0.15,20
held={}; trades=[]
def sell(c,d,px,why):
    b=held.pop(c); trades.append((c,b[0],b[1],d,px,why,b[2]))
for d in test:
    r=rows[d]; i=idx[d]
    for c in sorted(held):
        if c not in r.index: continue
        bd,bp,bi=held[c][0],held[c][1],held[c][2]
        o=r.at[c,'t0900']
        if i-idx[bd]>=AFTER: sell(c,d,o,'time')
        elif o<=bp*(1-STOP): sell(c,d,o,'stop_gap')
        elif o>=bp*(1+TGT): sell(c,d,o,'target_gap')
    for c in sorted(held):
        if c not in r.index or held[c][0]==d: continue
        bp=held[c][1]
        if r.at[c,'dlo']<=bp*(1-STOP): sell(c,d,bp*(1-STOP),'stop')
        elif r.at[c,'dhi']>=bp*(1+TGT): sell(c,d,bp*(1+TGT),'target')
    # buy at 1500
    cand=r[(r['t1500']>0)&(r['s_hi20']>0)&(r['s_volr']>=1.5)&r['s_volr'].notna()]
    cand=cand[~cand.index.isin(held)]
    cand=cand.assign(cc=cand.index).sort_values(['s_volr','cc'],ascending=[False,True])
    for c in cand.index[:min(10,10-len(held))]:
        held[c]=(d,float(cand.at[c,'t1500']),i)
last=test[-1]
for c in sorted(held):
    sub=df[(df.code==c)&(df.date<=last)].sort_values('date')
    sell(c,sub.iloc[-1]['date'],float(sub.iloc[-1]['t1530']),'end')
def net(b,s,k=1):
    return s*(1-0.00015*k-0.0020*k)/(b*(1+0.00015*k))-1
T=pd.DataFrame(trades,columns=['code','bd','bp','sd','sp','why','bi'])
T['net']=[net(b,s) for b,s in zip(T.bp,T.sp)]
T['won']=T.net*10000
T['hold']=[idx[s]-bi for s,bi in zip(T.sd,T.bi)]
n=len(T)
first=T[T.bd<'2026-06-26'].won.sum(); second=T[T.bd>='2026-06-26'].won.sum()
daily=T.groupby('sd').won.sum().reindex(test).fillna(0)
cs=daily.cumsum().values; mdd=float(min(0,(cs-np.maximum.accumulate(np.maximum(cs,0))).min())) if False else float((cs-np.maximum.accumulate(np.concatenate([[0],cs]))[1:]).min())
bd=T.groupby('bd').won.sum().reindex(test).fillna(0).values
rng=np.random.default_rng(9000+NNN)
bs=np.array([bd[rng.integers(0,len(bd),len(bd))].sum() for _ in range(1000)])
nc=sum(net(b,s,0)*10000 for b,s in zip(T.bp,T.sp)); dc=sum(net(b,s,2)*10000 for b,s in zip(T.bp,T.sp))
mo=T.groupby(T.bd.str[:7]).won.sum().reindex([f'2026-{m:02d}' for m in range(1,13)]).fillna(0)
m=json.load(open(H+f'main/m{NNN:03d}.json'))
mm=m['metrics']; mine=dict(n=n,won_total=T.won.sum(),won_avg=T.won.mean(),win_share=(T.net>0).mean(),hold_avg=T.hold.mean(),first_total=first,second_total=second,mdd=mdd)
mis=[]
for k,v in mine.items():
    if k=='n':
        if v!=mm[k]: mis.append(f'n {v} vs {mm[k]}')
    elif k in('win_share','hold_avg'):
        if abs(v-mm[k])>0.01: mis.append(f'{k} {v:.3f} vs {mm[k]}')
    elif abs(v-mm[k])>0.5: mis.append(f'{k} {v:.1f} vs {mm[k]}')
fd=None
mt=[tuple(x[:6]) for x in m['trades']]
mine_t=[(c,b,round(bp,2),s,round(sp,2),w) for c,b,bp,s,sp,w in zip(T.code,T.bd,T.bp,T.sd,T.sp,T.why)]
print(mis,n,len(mt))
for a,b in zip(sorted(mine_t),sorted((x[0],x[1],round(x[2],2),x[3],round(x[4],2),x[5]) for x in m['trades'])):
    if a!=b: fd=f'mine {a} vs analyst {b}'; break
print(fd)
out=dict(id=NNN,ko=rule['ko'],n=n,won_total=round(T.won.sum(),1),won_avg=round(T.won.mean(),1),win_share=round((T.net>0).mean(),3),hold_avg=round(T.hold.mean(),2),first_total=round(first,1),second_total=round(second,1),mdd=round(mdd,1),mismatch=mis,first_diff=fd,boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=round(float((bs>0).mean()),3),no_cost_total=round(nc,1),double_cost_total=round(dc,1),months_pos=f"{int((mo>0).sum())}/12",worst_month=[mo.idxmin(),round(float(mo.min()),1)])
out['luck']="";out['note_ko']=""
json.dump(out,open(H+'out/s096.json','w'),ensure_ascii=False)
print(out, mo.round(0).tolist())
