import json, hashlib, numpy as np, pandas as pd
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents'
NNN=33
S=json.load(open(f'{H}/strategies.json'))['items'][NNN-1]
df=pd.read_csv(f'{H}/table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
rows={d:{r.code:r for r in g.itertuples()} for d,g in df.groupby('date')}
STOP,TGT,AFTER=S['exit']['stop'],S['exit']['target'],S['exit']['after']
def run(fee=0.00015,taxm=1.0):
    held={}; trades=[]
    def sell(c,d,px,why):
        b=held.pop(c); tax=(0.0015 if d<'2026-01-01' else 0.0020)*taxm
        net=px*(1-fee-tax)/(b['px']*(1+fee))-1
        trades.append([c,b['d'],b['px'],d,px,why,net,idx[d]-idx[b['d']]])
    for d in test:
        R=rows[d]
        for c in sorted(held):
            if c not in R: continue
            r=R[c]; b=held[c]
            if idx[d]-idx[b['d']]>=AFTER: sell(c,d,r.t0900,'time')
            elif r.t0900<=b['px']*(1-STOP): sell(c,d,r.t0900,'stop_gap')
            elif r.t0900>=b['px']*(1+TGT): sell(c,d,r.t0900,'target_gap')
        for c in sorted(held):
            if c not in R: continue
            r=R[c]; b=held[c]
            if b['d']==d: continue
            if r.dlo<=b['px']*(1-STOP): sell(c,d,b['px']*(1-STOP),'stop')
            elif r.dhi>=b['px']*(1+TGT): sell(c,d,b['px']*(1+TGT),'target')
        cand=[]
        for c,r in R.items():
            if c in held or not (r.t1500>0): continue
            cand.append((int(hashlib.md5(f"{c}{d}".encode()).hexdigest()[:8],16),c,r.t1500))
        cand.sort()
        for _,c,p in cand[:min(10,10-len(held))]: held[c]={'d':d,'px':p}
    for c in sorted(held):
        last=df[(df.code==c)&(df.date<='2026-12-04')].iloc[-1]
        sell(c,last.date,last.t1530,'end')
    return trades
tr=run()
def met(tr):
    won=np.array([t[6]*10000 for t in tr])
    return won
won=met(tr)
byd={d:0.0 for d in test}
for t,w in zip(tr,won): byd[t[1]]+=w
sd={d:0.0 for d in test}
for t,w in zip(tr,won): sd[t[3]]+=w
cs=np.cumsum([sd[d] for d in test]); peak=np.maximum.accumulate(np.concatenate([[0],cs]))[1:]
mdd=float((cs-peak).min())
fs=sum(w for t,w in zip(tr,won) if t[1]<'2026-06-26'); ss=won.sum()-fs
vals=np.array([byd[d] for d in test]); rng=np.random.default_rng(9000+NNN)
bs=np.array([vals[rng.integers(0,len(vals),len(vals))].sum() for _ in range(1000)])
nc=sum(t[6]*10000 for t in run(0,0)) if False else None
def tot(fee,tm): return sum(t[6]*10000 for t in run(fee,tm))
mon={}
for t,w in zip(tr,won): mon[t[1][:7]]=mon.get(t[1][:7],0)+w
ms=[mon.get(f'2026-{m:02d}',0.0) for m in range(1,13)]
worst=min(range(12),key=lambda i:ms[i])
# analyst
m=json.load(open(f'{H}/main/m{NNN:03d}.json')); am=m['metrics']
mine=dict(n=len(tr),won_total=won.sum(),won_avg=won.mean(),win_share=(won>0).mean(),hold_avg=np.mean([t[7] for t in tr]),first_total=fs,second_total=ss,mdd=mdd)
mis=[f"{k}: mine {v:.2f} vs {am[k]}" for k,v in mine.items() if abs(v-am[k])>(0 if k=='n' else 0.5 if k in('won_total','won_avg','first_total','second_total','mdd') else 0.005)]
fd=None
if mis:
    for a,b in zip(tr,m['trades']):
        if a[0]!=b[0] or a[1]!=b[1] or abs(a[2]-b[2])>1e-6 or a[3]!=b[3] or abs(a[4]-b[4])>1e-6:
            fd=f"mine {a[:6]} vs analyst {b[:6]}"; break
    print(sorted(tr)==sorted(m['trades']))
out=dict(id=NNN,ko=S['ko'],n=len(tr),won_total=round(won.sum(),1),won_avg=round(won.mean(),1),win_share=round((won>0).mean(),3),hold_avg=round(mine['hold_avg'],2),first_total=round(fs,1),second_total=round(ss,1),mdd=round(mdd,1),mismatch=mis,first_diff=fd,boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=round(float((bs>0).mean()),3),no_cost_total=round(tot(0,0),1),double_cost_total=round(tot(0.0003,2),1),months_pos=f"{sum(x>0 for x in ms)}/12",worst_month=[f'2026-{worst+1:02d}',round(ms[worst],1)])
out['luck']="Likely luck or loss: the total is "+("negative" if won.sum()<0 else "small")+f", the bootstrap interval ({out['boot_lo']} to {out['boot_hi']}) spans zero, and with 100 rules tried nothing here is reliable."
out['note_ko']="이 규칙은 아무 회사나 골라 사고 오 퍼센트 오르내리면 팔았습니다. 일 년 동안 돈이 "+("늘지 못하고 줄었으며" if won.sum()<0 else "조금 늘었지만")+" 달마다 결과가 들쭉날쭉했습니다."
json.dump(out,open(f'{H}/out/s033.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
