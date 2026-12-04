import pandas as pd, numpy as np, json, hashlib
H='.'
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
dates=sorted(df['date'].unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
rows={d:g.set_index('code') for d,g in df.groupby('date')}
def rs(c,d): return int(hashlib.md5(f"{c}{d}".encode()).hexdigest()[:8],16)
def sim(feem=1.0):
    fee=0.00015*feem
    held={}; trades=[]
    def tax(d): return (0.0015 if d<'2026-01-01' else 0.0020)*feem
    def net(b,s,d): return s*(1-fee-tax(d))/(b*(1+fee))-1
    for d in test:
        r=rows[d]
        for c in sorted(held):
            if c in r.index and idx[d]-idx[held[c][0]]>=1:
                bd,bp=held.pop(c); sp=r.at[c,'t0900']
                trades.append([c,bd,bp,d,sp,'time',net(bp,sp,d),idx[d]-idx[bd]])
        free=10-len(held)
        if free>0:
            cand=[(rs(c,d),c) for c in r.index if c not in held and r.at[c,'t1530']>0]
            cand.sort()
            for _,c in cand[:free]: held[c]=(d,r.at[c,'t1530'])
    for c,(bd,bp) in sorted(held.items()):
        sub=df[(df.code==c)&(df.date<=test[-1])&(df.date>=bd)]
        sd=sub.date.iloc[-1]; sp=sub.t1530.iloc[-1]
        trades.append([c,bd,bp,sd,sp,'end',net(bp,sp,sd),idx[sd]-idx[bd]])
    return trades
def stats(tr):
    won=np.array([t[6]*10000 for t in tr])
    fs=sum(t[6]*10000 for t in tr if t[1]<'2026-06-26'); ss=won.sum()-fs
    bys={}
    for t in tr: bys[t[3]]=bys.get(t[3],0)+t[6]*10000
    cum=0;pk=0;mdd=0
    for d in test:
        cum+=bys.get(d,0);pk=max(pk,cum);mdd=min(mdd,cum-pk)
    return dict(n=len(tr),won_total=won.sum(),won_avg=won.mean(),win_share=(won>0).mean(),hold_avg=np.mean([t[7] for t in tr]),first_total=fs,second_total=ss,mdd=mdd)
tr=sim(); S=stats(tr)
m=json.load(open(H+'/main/m043.json')); M=m['metrics']
mis=[]
for k,v in S.items():
    if k=='n':
        if v!=M['n']: mis.append(f'n {v} vs {M["n"]}')
    elif k in('win_share','hold_avg'):
        if abs(v-M[k])>0.005: mis.append(f'{k} {v:.4f} vs {M[k]}')
    elif abs(v-M[k])>0.5: mis.append(f'{k} {v:.1f} vs {M[k]}')
fd=None
at=m['trades']
key=lambda t:(t[1],t[0])
a=sorted(tr,key=key); b=sorted(at,key=key)
for x,y in zip(a,b):
    if x[0]!=y[0] or x[1]!=y[1] or x[3]!=y[3] or abs(x[2]-y[2])>1e-6 or abs(x[4]-y[4])>1e-6:
        fd=f'mine {x[:5]} vs analyst {y[:5]}';break
bd={d:0.0 for d in test}
for t in tr: bd[t[1]]+=t[6]*10000
v=np.array([bd[d] for d in test]); rng=np.random.default_rng(9043)
bs=np.array([v[rng.integers(0,len(v),len(v))].sum() for _ in range(1000)])
nc=sum((t[4]/t[2]-1)*10000 for t in tr)
dc=sim(2.0); dct=sum(t[6]*10000 for t in dc)
mon={}
for t in tr: mon[t[1][:7]]=mon.get(t[1][:7],0)+t[6]*10000
mp=sum(1 for x in mon.values() if x>0); wm=min(mon.items(),key=lambda x:x[1])
out=dict(id=43,ko="아무거나 · 종가에 사서 다음 날 9시",n=S['n'],won_total=round(S['won_total'],1),won_avg=round(S['won_avg'],2),win_share=round(S['win_share'],4),hold_avg=round(S['hold_avg'],3),first_total=round(S['first_total'],1),second_total=round(S['second_total'],1),mdd=round(S['mdd'],1),mismatch=mis,first_diff=fd,boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=round(float((bs>0).mean()),3),no_cost_total=round(nc,1),double_cost_total=round(dct,1),months_pos=f"{mp}/12",worst_month=[wm[0],round(wm[1],1)])
out['luck']="Likely luck/noise: the total is near zero, the bootstrap interval spans zero widely, and the first half gain reversed in the second half, so no real edge among 100 tries."
out['note_ko']="종목을 아무거나 골라 종가에 사서 다음 날 아침에 팔았습니다. 일 년 합계는 거의 제자리였고 전반에 벌고 후반에 잃었습니다."
json.dump(out,open(H+'/out/s043.json','w'),ensure_ascii=False,indent=1)
print(json.dumps(out,ensure_ascii=False))
