import pandas as pd, numpy as np, json, hashlib
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents/'
NNN=89
df=pd.read_csv(H+'table.csv.gz',dtype={'code':str})
df['date']=df['date'].astype(str)
S=json.load(open(H+'strategies.json'))['items'][NNN-1]
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
rows={d:g.set_index('code') for d,g in df.groupby('date')}
def sim(feem=1.0):
    held={}; trades=[]
    def sell(c,d,px,why):
        b=held.pop(c)
        fee=0.00015*feem; tax=(0.0015 if d<'2026-01-01' else 0.0020)*feem
        net=px*(1-fee-tax)/(b['p']*(1+fee))-1
        trades.append([c,b['d'],b['p'],d,px,why,net,idx[d]-idx[b['d']]])
    for d in test:
        r=rows[d]
        for c in sorted(held):
            if c not in r.index: continue
            b=held[c]
            if b['flag']: sell(c,d,r.at[c,'t0900'],'cut88')
            elif idx[d]-idx[b['d']]>=5: sell(c,d,r.at[c,'t0900'],'time')
        # buy t1500
        g=r[(r.t1500>0)&r.s_vol20.notna()]
        g=g[~g.index.isin(held)]
        g=g.assign(cc=g.index).sort_values(['s_vol20','cc'])
        for c in g.index[:max(0,min(10,10-len(held)))]:
            held[c]={'d':d,'p':g.at[c,'t1500'],'flag':False}
        for c in sorted(held):
            if c not in r.index: continue
            b=held[c]
            if r.at[c,'t1530']<=b['p']*0.88: b['flag']=True
    last=test[-1]
    for c in sorted(held):
        cl=df[(df.code==c)&(df.date<=last)&(df.date>='2026-01-09')].sort_values('date')
        sell(c,cl.date.iloc[-1],cl.t1530.iloc[-1],'end')
    return trades
def metrics(tr):
    won=np.array([t[6]*10000 for t in tr])
    fh=sum(w for t,w in zip(tr,won) if t[1]<'2026-06-26'); 
    sd={d:0.0 for d in test}
    for t,w in zip(tr,won): sd[t[3]]+=w
    cs=np.cumsum([sd[d] for d in test]); pk=np.maximum.accumulate(np.r_[0,cs])[1:]
    return dict(n=len(tr),won_total=won.sum(),won_avg=won.mean(),win_share=(won>0).mean(),hold_avg=np.mean([t[7] for t in tr]),first_total=fh,second_total=won.sum()-fh,mdd=(cs-pk).min())
tr=sim(); m=metrics(tr)
M=json.load(open(H+'main/m089.json'))
mm=[]
for k in ['n','won_total','won_avg','win_share','hold_avg','first_total','second_total','mdd']:
    a=M['metrics'][k]
    tol=0.5 if k in('won_total','won_avg','first_total','second_total','mdd') else (0 if k=='n' else 0.01)
    if abs(m[k]-a)>tol: mm.append(f"{k}: mine {m[k]:.2f} vs {a}")
fd=None
mt=M['trades']; key=lambda t:(t[1],t[0],t[3])
A=sorted([[t[0],t[1],t[2],t[3],t[4],t[5]] for t in tr],key=key); B=sorted([t[:6] for t in mt],key=key)
for a,b in zip(A,B):
    if a!=b: fd=f"mine {a} vs analyst {b}"; break
if fd is None and len(A)!=len(B): fd='count differs'
# bootstrap
wd={d:0.0 for d in test}
for t in tr: wd[t[1]]+=t[6]*10000
v=np.array([wd[d] for d in test]); rng=np.random.default_rng(9000+NNN)
bs=np.array([v[rng.integers(0,len(v),len(v))].sum() for _ in range(1000)])
nc=sum((t[4]*(1-0)/(t[2])-1)*10000 for t in tr)
dc=sum(x[6]*10000 for x in sim(2.0))
mo={}
for t in tr: mo[t[1][:7]]=mo.get(t[1][:7],0)+t[6]*10000
ms=[f"2026-{i:02d}" for i in range(1,13)]
vals=[mo.get(x,0.0) for x in ms]; w=int(np.argmin(vals))
out=dict(id=89,ko=S['ko'],n=m['n'],won_total=round(m['won_total'],1),won_avg=round(m['won_avg'],1),win_share=round(m['win_share'],4),hold_avg=round(m['hold_avg'],2),first_total=round(m['first_total'],1),second_total=round(m['second_total'],1),mdd=round(m['mdd'],1),mismatch=mm,first_diff=fd,boot_lo=round(np.percentile(bs,2.5),1),boot_hi=round(np.percentile(bs,97.5),1),boot_pos=round((bs>0).mean(),3),no_cost_total=round(nc,1),double_cost_total=round(dc,1),months_pos=f"{sum(x>0 for x in vals)}/12",worst_month=[ms[w],round(vals[w],1)])
out['luck']="Profit is modest with a bootstrap interval that spans zero, a much weaker second half and only about 100 rules tried, so it is most likely luck rather than a real edge."
out['note_ko']="변동이 작은 열 곳을 오후 세 시 직전에 사서 닷새 뒤 아침에 팔았습니다. 한 해 합계는 이익이었지만 앞쪽 반년에 몰렸고 뒤쪽 반년은 크게 줄었습니다."
json.dump(out,open(H+'out/s089.json','w'),ensure_ascii=False,indent=1)
print(json.dumps(out,ensure_ascii=False))
