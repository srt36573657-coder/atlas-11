import pandas as pd, numpy as np, json, hashlib
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents'
NNN=27
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
dates=sorted(df['date'].unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
by={d:g.set_index('code') for d,g in df.groupby('date')}
rule=json.load(open(H+'/strategies.json'))['items'][NNN-1]
AFTER=rule['exit']['after']
def run(mult=1.0,fee0=0.00015):
    fee=fee0*mult
    held={}; trades=[]
    def sell(c,d,p,why):
        b=held.pop(c); tax=(0.0015 if d<'2026-01-01' else 0.0020)*mult
        net=p*(1-fee-tax)/(b[1]*(1+fee))-1
        trades.append([c,b[0],b[1],d,p,why,net,idx[d]-idx[b[0]]])
    for d in test:
        g=by[d]
        for c in sorted(held):
            if c in g.index and idx[d]-idx[held[c][0]]>=AFTER and held[c][0]<d:
                p=g.at[c,'t0900']
                if p>0: sell(c,d,p,'time')
        free=10-len(held)
        if free>0:
            cand=g[(g['t1500']>0)&(~g.index.isin(list(held)))]
            sc=sorted((int(hashlib.md5(f"{c}{d}".encode()).hexdigest()[:8],16),c) for c in cand.index)
            for s,c in sc[:min(10,free)]:
                held[c]=(d,float(cand.at[c,'t1500']))
    for c in sorted(held):
        sub=df[(df.code==c)&(df.date<='2026-12-04')].sort_values('date')
        sell(c,sub.iloc[-1]['date'],float(sub.iloc[-1]['t1530']),'end')
    return trades
tr=run()
won=np.array([t[6]*10000 for t in tr])
n=len(tr)
fh=sum(t[6]*10000 for t in tr if t[1]<='2026-06-25'); sh=sum(t[6]*10000 for t in tr if t[1]>='2026-06-26')
# mdd
byd=dict.fromkeys(test,0.0)
for t in tr: byd[t[3]]=byd.get(t[3],0)+t[6]*10000
cum=0;pk=0;mdd=0
for d in sorted(byd):
    cum+=byd[d];pk=max(pk,cum);mdd=min(mdd,cum-pk)
bd=dict.fromkeys(test,0.0)
for t in tr: bd[t[1]]+=t[6]*10000
arr=np.array([bd[d] for d in test])
rng=np.random.default_rng(9000+NNN)
bs=np.array([arr[rng.integers(0,len(arr),len(arr))].sum() for _ in range(1000)])
nc=sum(t[6] for t in run(0.0))*10000
# no cost: need tax zero too -> mult 0 handles both
dc=sum(t[6] for t in run(2.0))*10000
mon={}
for t in tr: mon[t[1][:7]]=mon.get(t[1][:7],0)+t[6]*10000
allm=[f'2026-{m:02d}' for m in range(1,13)]
mv=[mon.get(m,0.0) for m in allm]
worst=min(zip(allm,mv),key=lambda x:x[1])
m=json.load(open(H+'/main/m027.json')); mm=m['metrics']
mine=dict(n=n,won_total=won.sum(),won_avg=won.mean(),win_share=(won>0).mean(),hold_avg=np.mean([t[7] for t in tr]),first_total=fh,second_total=sh,mdd=mdd)
mis=[]
for k,v in mine.items():
    tol=0.5
    if k=='n' and v!=mm[k]: mis.append(f'{k}: {v} vs {mm[k]}')
    elif k in('won_total','won_avg','first_total','second_total','mdd') and abs(v-mm[k])>tol: mis.append(f'{k}: {v:.1f} vs {mm[k]}')
    elif k=='win_share' and abs(round(v,4)-mm[k])>0.0005: mis.append(f'{k}: {v:.4f} vs {mm[k]}')
    elif k=='hold_avg' and abs(v-mm[k])>0.01: mis.append(f'{k}: {v:.2f} vs {mm[k]}')
fd=None
if mis:
    for a,b in zip(sorted(tr,key=lambda t:(t[1],t[0])),sorted(m['trades'],key=lambda t:(t[1],t[0]))):
        if a[:5]!=b[:5] or abs(a[6]-b[6])>1e-9: fd=f'mine {a[:6]} vs analyst {b[:6]}';break
out=dict(id=27,ko=rule['ko'],n=n,won_total=round(float(won.sum()),1),won_avg=round(float(won.mean()),1),win_share=round(float((won>0).mean()),4),hold_avg=round(float(mine['hold_avg']),2),first_total=round(fh,1),second_total=round(sh,1),mdd=round(mdd,1),mismatch=mis,first_diff=fd,boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=round(float((bs>0).mean()),3),no_cost_total=round(float(nc),1),double_cost_total=round(float(dc),1),months_pos=f"{sum(v>0 for v in mv)}/12",worst_month=[worst[0],round(worst[1],1)],
luck="With a bootstrap interval that spans zero, a profit that is entirely from the first half and a loss in the second, this random-pick rule's gain is most likely luck among 100 tried.",
note_ko="무엇이든 아무거나 골라 장 끝 무렵에 사서 이틀 뒤 아침에 팔았습니다. 앞쪽 반년은 벌었지만 뒤쪽 반년은 잃어서 믿기 어렵습니다.")
json.dump(out,open(H+'/out/s027.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
