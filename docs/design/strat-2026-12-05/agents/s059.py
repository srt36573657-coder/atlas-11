import pandas as pd, numpy as np, json
H='.'
R=json.load(open(f'{H}/strategies.json'))['items'][58]
df=pd.read_csv(f'{H}/table.csv.gz',dtype={'code':str})
dates=sorted(df['date'].unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if d>='2026-01-09']
byday={d:g.set_index('code') for d,g in df.groupby('date')}
def sim(feem=1.0):
    fee=0.00015*feem
    held={}; trades=[]
    def tax(d): return (0.0015 if d<'2026-01-01' else 0.0020)*feem
    def sell(c,d,p,why):
        h=held.pop(c); net=p*(1-fee-tax(d))/(h['bp']*(1+fee))-1
        trades.append([c,h['bd'],h['bp'],d,float(p),why,net,idx[d]-idx[h['bd']]])
    for d in test:
        g=byday[d]
        for c in sorted(held):
            if c not in g.index: continue
            h=held[c]
            if h['flag'] or idx[d]-idx[h['bd']]>=40: sell(c,d,g.at[c,'t0900'],'trail' if h['flag'] else 'open')
        # buy t1500
        cand=g[(g['t1500']>0)&g['s_ret20'].notna()]
        cand=cand[~cand.index.isin(held)]
        cand=cand.assign(cc=cand.index).sort_values(['s_ret20','cc'],ascending=[False,True])
        for c in list(cand.index[:min(10,10-len(held))]):
            held[c]={'bd':d,'bp':float(g.at[c,'t1500']),'peak':float(g.at[c,'t1500']),'flag':False}
        for c in sorted(held):
            if c not in g.index: continue
            h=held[c]; cl=g.at[c,'t1530']
            h['peak']=max(h['peak'],cl)
            if cl<=h['peak']*0.9: h['flag']=True
    for c in sorted(held):
        last=[d for d in test if c in byday[d].index][-1]
        sell(c,last,byday[last].at[c,'t1530'],'end') if False else None
    for c in sorted(list(held)):
        sub=df[(df.code==c)&(df.date>='2026-01-09')]
        d=sub['date'].max(); held_c=held[c]
        sell(c,d,sub[sub.date==d]['t1530'].iloc[0],'end')
    return trades
def stats(tr):
    won=np.array([t[6]*10000 for t in tr])
    n=len(tr)
    fs=sum(w for t,w in zip(tr,won) if t[1]<'2026-06-26'); ss=won.sum()-fs
    pd_=pd.Series(0.0,index=test)
    for t,w in zip(tr,won): pd_[t[3]]+=w
    cs=np.concatenate([[0],pd_.cumsum().values]); mdd=(cs-np.maximum.accumulate(cs)).min()
    return dict(n=n,won_total=won.sum(),won_avg=won.mean(),win_share=(won>0).mean(),hold_avg=np.mean([t[7] for t in tr]),first_total=fs,second_total=ss,mdd=mdd),won
tr=sim(); s,won=stats(tr)
m=json.load(open(f'{H}/main/m059.json'))
mm=m['metrics']; mis=[]
for k in s:
    if k=='n':
        if s[k]!=mm[k]: mis.append(f'n {s[k]} vs {mm[k]}')
    elif k=='win_share':
        if abs(s[k]-mm[k])>0.0005: mis.append(f'{k} {s[k]:.4f} vs {mm[k]}')
    elif abs(s[k]-mm[k])>(0.005 if k=='hold_avg' else 0.5): mis.append(f'{k} {s[k]:.2f} vs {mm[k]}')
fd=None
if mis:
    a=sorted([(t[1],t[0],t[3],round(t[2],4),round(t[4],4)) for t in tr]); b=sorted([(t[1],t[0],t[3],round(t[2],4),round(t[4],4)) for t in m['trades']])
    for x,y in zip(a,b):
        if x!=y: fd=f'mine {x} vs analyst {y}'; break
pdb=pd.Series(0.0,index=test)
for t,w in zip(tr,won): pdb[t[1]]+=w
rng=np.random.default_rng(9059); v=pdb.values
bs=np.array([v[rng.integers(0,219,219)].sum() for _ in range(1000)])
nc=stats(sim(0.0))[0]['won_total']; dc=stats(sim(2.0))[0]['won_total']
mon={}
for t,w in zip(tr,won): mon[t[1][:7]]=mon.get(t[1][:7],0)+w
ms=[f'2026-{i:02d}' for i in range(1,13)]
mv=[mon.get(x,0.0) for x in ms]; wi=int(np.argmin(mv))
out=dict(id=59,ko=R['ko'],n=s['n'],won_total=round(s['won_total'],1),won_avg=round(s['won_avg'],1),win_share=round(s['win_share'],4),hold_avg=round(s['hold_avg'],2),first_total=round(s['first_total'],1),second_total=round(s['second_total'],1),mdd=round(s['mdd'],1),mismatch=mis,first_diff=fd,boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=round(float((bs>0).mean()),3),no_cost_total=round(nc,1),double_cost_total=round(dc,1),months_pos=f'{sum(x>0 for x in mv)}/12',worst_month=[ms[wi],round(mv[wi],1)])
out['luck']=''
out['note_ko']=''
json.dump(out,open(f'{H}/out/s059.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
