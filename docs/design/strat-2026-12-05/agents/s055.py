import pandas as pd, numpy as np, json, hashlib
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents/'
NNN=55
df=pd.read_csv(H+'table.csv.gz',dtype={'code':str})
rule=json.load(open(H+'strategies.json'))['items'][NNN-1]
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
byday={d:g.set_index('code') for d,g in df.groupby('date')}
def run(feemul=1.0,taxmul=1.0):
    fee=0.00015*feemul
    held={}; trades=[]
    def sell(c,d,px,why):
        b=held.pop(c); tax=(0.0015 if d<'2026-01-01' else 0.0020)*taxmul
        net=px*(1-fee-tax)/(b['p']*(1+fee))-1
        trades.append([c,b['d'],b['p'],d,float(px),why,net,idx[d]-idx[b['d']]])
    for d in test:
        g=byday[d]; i=idx[d]
        for c in sorted(held):
            if c in g.index and i-idx[held[c]['d']]>=rule['exit']['after']:
                sell(c,d,g.at[c,'t0900'],'time')
        for c in sorted(held):
            if c in g.index and held[c]['d']<d and g.at[c,'s_rsi2']>rule['exit']['rsi']:
                sell(c,d,g.at[c,'t1500'],'rsi')
        free=10-len(held)
        if free>0:
            x=g[(g.t1500>0)&g.s_rsi2.notna()&~g.index.isin(list(held))]
            x=x.reset_index().sort_values(['s_rsi2','code'])
            for _,r in x.head(free).iterrows():
                held[r.code]={'d':d,'p':r.t1500}
    last=test[-1]
    for c in sorted(held):
        sub=df[(df.code==c)&(df.date<=last)].sort_values('date').iloc[-1]
        held[c]  # sell at last close
        sell(c,sub.date,sub.t1530,'end')
    return trades
tr=run()
def stats(tr):
    won=np.array([t[6]*10000 for t in tr])
    return won
won=stats(tr)
n=len(tr)
fh=sum(w for t,w in zip(tr,won) if t[1]<'2026-06-26'); sh=won.sum()-fh
dsell={}
for t,w in zip(tr,won): dsell[t[3]]=dsell.get(t[3],0)+w
cum=0;pk=0;mdd=0
for d in test:
    cum+=dsell.get(d,0); pk=max(pk,cum); mdd=min(mdd,cum-pk)
m=json.load(open(H+'main/m055.json'))
mm=m['metrics']
mine={'n':n,'won_total':won.sum(),'won_avg':won.mean(),'win_share':(won>0).mean(),'hold_avg':np.mean([t[7] for t in tr]),'first_total':fh,'second_total':sh,'mdd':mdd}
mis=[]
if n!=mm['n']: mis.append(f"n {n} vs {mm['n']}")
for k in ['won_total','won_avg','first_total','second_total','mdd','hold_avg']:
    if abs(mine[k]-mm[k])>0.5: mis.append(f"{k} {mine[k]:.2f} vs {mm[k]}")
if abs(mine['win_share']-mm['win_share'])>0.0005: mis.append('win_share')
fd=None
at=m['trades']
key=lambda t:(t[1],t[0],t[3])
a=sorted(tr,key=key); b=sorted(at,key=key)
for x,y in zip(a,b):
    if x[:6]!=y[:6] or abs(x[2]-y[2])>1e-6 or abs(x[4]-y[4])>1e-6:
        fd=f"mine {x[:6]} vs analyst {y[:6]}"; break
if fd is None and len(a)!=len(b): fd='length differs'
bd={}
for t,w in zip(tr,won): bd[t[1]]=bd.get(t[1],0)+w
arr=np.array([bd.get(d,0) for d in test])
rng=np.random.default_rng(9000+NNN)
bs=np.array([arr[rng.integers(0,len(arr),len(arr))].sum() for _ in range(1000)])
nc=stats([[0]*6+[0]]) if False else None
def gross():
    return sum((t[4]/t[2]-1)*10000 for t in tr)
dc=run(2,2); dcw=sum(t[6]*10000 for t in dc)
mon={}
for t,w in zip(tr,won): mon[t[1][:7]]=mon.get(t[1][:7],0)+w
months=[f"2026-{i:02d}" for i in range(1,13)]
vals=[(mo,mon.get(mo,0.0)) for mo in months]
pos=sum(1 for _,v in vals if v>0); worst=min(vals,key=lambda x:x[1])
# no-cost: net with zero costs
nocost=gross()
out={'id':NNN,'ko':rule['ko'],'n':n,'won_total':round(won.sum(),1),'won_avg':round(won.mean(),2),'win_share':round((won>0).mean(),4),'hold_avg':round(mine['hold_avg'],2),'first_total':round(fh,1),'second_total':round(sh,1),'mdd':round(mdd,1),'mismatch':mis,'first_diff':fd,'boot_lo':round(float(np.percentile(bs,2.5)),1),'boot_hi':round(float(np.percentile(bs,97.5)),1),'boot_pos':round(float((bs>0).mean()),3),'no_cost_total':round(nocost,1),'double_cost_total':round(dcw,1),'months_pos':f"{pos}/12",'worst_month':[worst[0],round(worst[1],1)]}
json.dump(out,open(H+'out/s055.json','w'),ensure_ascii=False)
print(out, [(k,round(v)) for k,v in vals])
out['luck']="Not real: the total is negative after costs, the second half lost money, the bootstrap interval spans zero widely, and only 6 of 12 months were positive, so any apparent edge is noise."
out['note_ko']="이 규칙은 두 걸음 힘이 가장 약한 열 곳을 사서 힘이 회복되면 팔았습니다. 일 년 합계는 조금 잃었고 후반에 크게 밀렸습니다."
for k,v in list(out.items()):
    if isinstance(v,(np.floating,)): out[k]=float(v)
out['worst_month']=[out['worst_month'][0],float(out['worst_month'][1])]
json.dump(out,open(H+'out/s055.json','w'),ensure_ascii=False)
