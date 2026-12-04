import pandas as pd, numpy as np, json, hashlib
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents/'
NNN=1
S=json.load(open(H+'strategies.json'))['items'][NNN-1]
df=pd.read_csv(H+'table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
rows={d:g.set_index('code') for d,g in df.groupby('date')}
def run(mult=1.0, cost=True):
    fee=0.00015*mult*cost
    held={}; trades=[]
    def tax(d): return (0.0015 if d<'2026-01-01' else 0.0020)*mult*cost
    def sell(c,d,p,why):
        b=held.pop(c)
        net=p*(1-fee-tax(d))/(b[1]*(1+fee))-1
        trades.append([c,b[0],b[1],d,p,why,net,idx[d]-idx[b[0]]])
    for d in test:
        r=rows[d]
        for c in sorted(held):
            if c in r.index and idx[d]-idx[held[c][0]]>=S['exit']['after']:
                sell(c,d,float(r.at[c,'t0900']),'time')
        c2=r[r.t1500>0]
        c2=c2[[c not in held for c in c2.index]].copy()
        c2['sc']=[int(hashlib.md5(f"{c}{d}".encode()).hexdigest()[:8],16) for c in c2.index]
        c2['cc']=c2.index
        c2=c2.sort_values(['sc','cc'])
        for c in list(c2.index[:max(0,min(10,10-len(held)))]):
            held[c]=(d,float(c2.at[c,'t1500']))
    last=df[(df.date>='2026-01-09')&(df.date<='2026-12-04')].sort_values('date').groupby('code').tail(1).set_index('code')
    for c in sorted(held):
        sell(c,last.at[c,'date'],float(last.at[c,'t1530']),'end')
    return trades
tr=run()
net=np.array([t[6] for t in tr]); won=net*10000
H1='2026-06-26'
def mdd(tr):
    ds={d:0.0 for d in test}
    for t in tr: ds[t[3]]+=t[6]*10000
    cs=np.cumsum([ds[d] for d in test]); pk=np.maximum.accumulate(np.concatenate([[0],cs]))[1:]
    return float((cs-pk).min())
res=dict(id=1,ko=S['ko'],n=len(tr),won_total=round(won.sum(),1),won_avg=round(won.mean(),2),
 win_share=round(float((net>0).mean()),4),hold_avg=round(float(np.mean([t[7] for t in tr])),3),
 first_total=round(sum(t[6]*10000 for t in tr if t[1]<H1),1),second_total=round(sum(t[6]*10000 for t in tr if t[1]>=H1),1),
 mdd=round(mdd(tr),1))
m=json.load(open(H+'main/m001.json')); mm=m['metrics']; mis=[]
for k in ['n','won_total','won_avg','win_share','hold_avg','first_total','second_total','mdd']:
    if abs(res[k]-mm[k])>(0 if k=='n' else 0.5 if k not in('win_share','hold_avg','won_avg') else 0.006): mis.append(f"{k}: mine {res[k]} vs {mm[k]}")
fd=None
mt=sorted([tuple(x[:2])+(x[3],) for x in m['trades']]); my=sorted([(t[0],t[1],t[3]) for t in tr])
if mt!=my: fd=str([a for a,b in zip(mt,my) if a!=b][:1])
else:
    a=sorted(m['trades']);b=sorted(tr)
    for x,y in zip(a,b):
        if abs(x[2]-y[2])>1e-9 or abs(x[4]-y[4])>1e-9 or abs(x[6]-y[6])>1e-9: fd=str((x,y));break
res['mismatch']=mis; res['first_diff']=fd
byd={d:0.0 for d in test}
for t in tr: byd[t[1]]+=t[6]*10000
v=np.array([byd[d] for d in test]); rng=np.random.default_rng(9000+NNN)
bs=np.array([v[rng.integers(0,len(v),len(v))].sum() for _ in range(1000)])
res.update(boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=float((bs>0).mean()))
res['no_cost_total']=round(sum(t[6] for t in run(cost=False))*10000,1)
res['double_cost_total']=round(sum(t[6] for t in run(mult=2))*10000,1)
mo={}
for t in tr: mo[t[1][:7]]=mo.get(t[1][:7],0)+t[6]*10000
res['months_pos']=f"{sum(1 for x in mo.values() if x>0)}/12"
w=min(mo.items(),key=lambda x:x[1]); res['worst_month']=[w[0],round(w[1],1)]
res['luck']="Likely luck: the bootstrap interval spans zero, the first half gained while the second half lost, and with 100 rules tried a random-pick overnight rule showing positive profit is expected by chance."
res['note_ko']="아무 회사나 열 곳을 골라 오후 세시 직전에 사고 다음 날 아침 아홉 시에 팔았습니다. 일 년 합계는 조금 남았지만 앞 반년은 벌고 뒤 반년은 잃어 믿기 어렵습니다."
json.dump(res,open(H+'out/s001.json','w'),ensure_ascii=False)
print(json.dumps(res,ensure_ascii=False))
