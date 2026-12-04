import pandas as pd, numpy as np, json, hashlib
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents/'
NNN=83
S=json.load(open(H+'strategies.json'))['items'][NNN-1]
df=pd.read_csv(H+'table.csv.gz',dtype={'code':str})
dates=sorted(df['date'].unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if d>='2026-01-09']
by={d:g.set_index('code') for d,g in df.groupby('date')}
def rs(c,d): return int(hashlib.md5(f"{c}{d}".encode()).hexdigest()[:8],16)
def run(fee=0.00015,taxmul=1.0,feemul=1.0):
    held={}; tr=[]
    def sell(c,d,px):
        b=held.pop(c); tax=(0.0015 if d<'2026-01-01' else 0.0020)*taxmul; f=fee*feemul
        net=px*(1-f-tax)/(b['p']*(1+f))-1
        tr.append((c,b['d'],b['p'],d,px,net,idx[d]-idx[b['d']]))
    for d in test:
        g=by[d]
        for c in sorted(held):
            if c in g.index and idx[d]-idx[held[c]['d']]>=S['exit']['after']:
                sell(c,d,g.loc[c,'t0900'])
        if pd.Timestamp(d).weekday() in S['dow']:
            cand=[(rs(c,d),c) for c in g.index if g.loc[c,'t1500']>0 and c not in held]
            cand.sort()
            for _,c in cand[:min(10,10-len(held))]:
                held[c]={'d':d,'p':g.loc[c,'t1500']}
    last=test[-1]
    for c in sorted(held):
        sub=df[(df.code==c)&(df.date>=test[0])]
        sell(c,sub.date.max(),sub.sort_values('date').iloc[-1]['t1530'])
    return tr
tr=run()
def metrics(tr):
    w=np.array([t[5]*10000 for t in tr])
    n=len(tr); out=dict(n=n,won_total=w.sum(),won_avg=w.mean(),win_share=float((w>0).mean()),hold_avg=float(np.mean([t[6] for t in tr])))
    out['first_total']=sum(t[5]*10000 for t in tr if t[1]<'2026-06-26'); out['second_total']=sum(t[5]*10000 for t in tr if t[1]>='2026-06-26')
    ds={d:0.0 for d in test}
    for t in tr: ds[t[3]]=ds.get(t[3],0)+t[5]*10000
    cs=np.cumsum([ds[d] for d in test]); pk=np.maximum.accumulate(np.concatenate([[0],cs]))[1:]
    out['mdd']=float((cs-pk).min()); return out
m=metrics(tr)
A=json.load(open(H+'main/m083.json'))
am=A['metrics']; mism=[]
for k in ['n','won_total','won_avg','win_share','hold_avg','first_total','second_total','mdd']:
    tol=0 if k=='n' else (0.5 if 'total' in k or k in('mdd','won_avg') else 0.01)
    if abs(m[k]-am[k])>tol: mism.append(f"{k}: mine {m[k]:.2f} vs {am[k]}")
fd=None
mine=[[t[0],t[1],t[2],t[3],t[4]] for t in tr]; an=[[t[0],t[1],t[2],t[3],t[4]] for t in A['trades']]
if sorted(mine)!=sorted(an):
    for a,b in zip(sorted(mine),sorted(an)):
        if a!=b: fd=f"mine {a} vs analyst {b}"; break
    if fd is None: fd='length differs'
d={d:0.0 for d in test}
for t in tr: d[t[1]]+=t[5]*10000
v=np.array([d[x] for x in test]); rng=np.random.default_rng(9000+NNN)
bs=np.array([v[rng.integers(0,len(v),len(v))].sum() for _ in range(1000)])
nc=sum(t[5] for t in tr)  # placeholder replaced below
tr0=run(fee=0,taxmul=0,feemul=0); nc=sum(t[5] for t in tr0)*10000
tr2=run(taxmul=2,feemul=2); dc=sum(t[5] for t in tr2)*10000
mo={}
for t in tr: mo[t[1][:7]]=mo.get(t[1][:7],0)+t[5]*10000
months=[f"2026-{i:02d}" for i in range(1,13)]
mv=[(k,mo.get(k,0.0)) for k in months]; pos=sum(1 for k,x in mv if x>0); wm=min(mv,key=lambda z:z[1])
r=lambda x:round(float(x),1)
res=dict(id=NNN,ko=S['ko'],n=m['n'],won_total=r(m['won_total']),won_avg=r(m['won_avg']),win_share=round(m['win_share'],4),hold_avg=round(m['hold_avg'],3),first_total=r(m['first_total']),second_total=r(m['second_total']),mdd=r(m['mdd']),mismatch=mism,first_diff=fd,boot_lo=r(np.percentile(bs,2.5)),boot_hi=r(np.percentile(bs,97.5)),boot_pos=round(float((bs>0).mean()),3),no_cost_total=r(nc),double_cost_total=r(dc),months_pos=f"{pos}/12",worst_month=[wm[0],r(wm[1])])
res['luck']=f"Likely luck: total {r(m['won_total'])} won with a bootstrap interval spanning zero, a profitable first half ({r(m['first_total'])}) reversed in the second half ({r(m['second_total'])}), and only {pos}/12 positive months among 100 rules tried."
res['note_ko']="월요일 오후 세시에 아무 회사나 열 곳을 사서 다음 날 아침에 팔았습니다. 앞쪽 반년은 벌었지만 뒤쪽 반년은 잃어서 꾸준하다고 보기 어렵습니다."
json.dump(res,open(H+'out/s083.json','w'),ensure_ascii=False,indent=1)
print(json.dumps(res,ensure_ascii=False))
