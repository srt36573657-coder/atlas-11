import pandas as pd, numpy as np, json, hashlib
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents/'
NNN=66
R=json.load(open(H+'strategies.json'))['items'][NNN-1]
df=pd.read_csv(H+'table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
byd={d:g.set_index('code') for d,g in df.groupby('date')}
def sim(fm=1.0):
    fee=0.00015*fm
    held={}; trades=[]
    def tax(d): return (0.0015 if d<'2026-01-01' else 0.0020)*fm
    def sell(c,d,p,why):
        b=held.pop(c); bd,bp=b
        net=p*(1-fee-tax(d))/(bp*(1+fee))-1
        trades.append((c,bd,bp,d,p,why,net,idx[d]-idx[bd]))
    for d in test:
        g=byd[d]
        for c in sorted(held):
            if c in g.index and idx[d]-idx[held[c][0]]>=1:
                sell(c,d,g.at[c,'t0900'],'time')
        cand=g[(g.t1500>0)&(g.s_volr>=2)&(g.s_day<0)&g.s_volr.notna()]
        cand=cand[~cand.index.isin(list(held))]
        cand=cand.reset_index().sort_values(['s_volr','code'],ascending=[False,True])
        for _,r in cand.head(min(10,10-len(held))).iterrows():
            held[r.code]=(d,r.t1500)
    for c in sorted(held):
        last=df[(df.code==c)&(df.date<=test[-1])].iloc[-1]
        sell(c,last.date,last.t1530,'end')
    return trades
def met(tr):
    n=len(tr); won=np.array([t[6]*10000 for t in tr])
    fh=sum(w for t,w in zip(tr,won) if t[1]<'2026-06-26'); 
    sd={}
    for t,w in zip(tr,won): sd[t[3]]=sd.get(t[3],0)+w
    cum=0;pk=0;mdd=0
    for d in test:
        cum+=sd.get(d,0);pk=max(pk,cum);mdd=min(mdd,cum-pk)
    return dict(n=n,won_total=won.sum(),won_avg=won.mean(),win_share=(won>0).mean(),hold_avg=np.mean([t[7] for t in tr]),first_total=fh,second_total=won.sum()-fh,mdd=mdd),won
tr=sim(); m,won=met(tr)
mm=json.load(open(H+'main/m066.json')); am=mm['metrics']
mis=[]
for k in m:
    if k=='n':
        if m[k]!=am[k]: mis.append(f"n {m[k]} vs {am[k]}")
    elif k in('win_share','hold_avg'):
        if abs(m[k]-am[k])>0.005: mis.append(f"{k} {m[k]:.4f} vs {am[k]}")
    elif abs(m[k]-am[k])>0.5: mis.append(f"{k} {m[k]:.1f} vs {am[k]}")
fd=None
at=mm['trades']
key=lambda t:(t[1],t[0])
a=sorted(tr,key=lambda t:(t[1],t[0])); b=sorted(at,key=key)
for x,y in zip(a,b):
    if x[0]!=y[0] or x[1]!=y[1] or abs(x[2]-y[2])>1e-6 or x[3]!=y[3] or abs(x[4]-y[4])>1e-6:
        fd=f"mine {x[:5]} vs analyst {y[:5]}";break
if fd is None and len(a)!=len(b): fd="length differs"
dd={d:0.0 for d in test}
for t in tr: dd[t[1]]=dd.get(t[1],0)+t[6]*10000
v=np.array([dd[d] for d in test]); rng=np.random.default_rng(9000+NNN)
bs=np.array([v[rng.integers(0,len(v),len(v))].sum() for _ in range(1000)])
nc=sum(((t[4]/t[2])-1)*10000 for t in tr)
dc=sim(2.0); dct=sum(t[6]*10000 for t in dc)
mon={f"2026-{i:02d}":0.0 for i in range(1,13)}
for t in tr: mon[t[1][:7]]+=t[6]*10000
w=min(mon.items(),key=lambda x:x[1])
out=dict(id=NNN,ko=R['ko'],n=m['n'],won_total=round(m['won_total'],1),won_avg=round(m['won_avg'],1),win_share=round(m['win_share'],4),hold_avg=round(m['hold_avg'],2),first_total=round(m['first_total'],1),second_total=round(m['second_total'],1),mdd=round(m['mdd'],1),mismatch=mis,first_diff=fd,boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=float((bs>0).mean()),no_cost_total=round(nc,1),double_cost_total=round(dct,1),months_pos=f"{sum(x>0 for x in mon.values())}/12",worst_month=[w[0],round(w[1],1)])
out['luck']=f"Strongly positive in the first half ({out['first_total']}) but negative in the second ({out['second_total']}), so with 100 rules tried the edge is more likely luck or a faded effect than a lasting one."
out['note_ko']="오후 거의 세 시에 거래가 갑자기 몰리면서 내린 회사를 사서 다음 날 아침 아홉 시에 팔았습니다. 앞 반년은 많이 벌었지만 뒤 반년은 조금 잃었습니다."
json.dump(out,open(H+'out/s066.json','w'),ensure_ascii=False,indent=1)
print(json.dumps(out,ensure_ascii=False))
