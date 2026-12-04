import pandas as pd, numpy as np, json, hashlib
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents/'
df=pd.read_csv(H+'table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
by={d:g.set_index('code') for d,g in df.groupby('date')}
def sc(c,d): return int(hashlib.md5(f"{c}{d}".encode()).hexdigest()[:8],16)
def run(mult=1.0):
    held={}; tr=[]
    fee=0.00015*mult
    def sell(c,d,p,why):
        b=held.pop(c); tax=(0.0015 if d<'2026-01-01' else 0.0020)*mult
        net=p*(1-fee-tax)/(b[1]*(1+fee))-1
        tr.append((c,b[0],b[1],d,p,why,net,idx[d]-idx[b[0]]))
    for d in test:
        g=by[d]
        for c in sorted(held):
            if c in g.index and idx[d]-idx[held[c][0]]>=1 and held[c][0]!=d:
                sell(c,d,float(g.loc[c,'t1500']),'time')
        cand=[(sc(c,d),c) for c in g.index if c not in held and g.loc[c,'t1500']>0]
        cand.sort()
        for s,c in cand[:min(10,10-len(held))]:
            held[c]=(d,float(g.loc[c,'t1500']))
    for c in sorted(held):
        last=None
        for d in test:
            if c in by[d].index and by[d].loc[c,'t1530']==by[d].loc[c,'t1530']: last=(d,float(by[d].loc[c,'t1530']))
        sell(c,last[0],last[1],'end')
    return tr
tr=run(); won=np.array([t[6]*10000 for t in tr])
n=len(tr)
def tot(t): return round(sum(x[6] for x in t)*10000,1)
first=tot([t for t in tr if t[1]<'2026-06-26']); second=tot([t for t in tr if t[1]>='2026-06-26'])
ds={}
for t in tr: ds[t[3]]=ds.get(t[3],0)+t[6]*10000
cum=0;pk=0;mdd=0
for d in test:
    cum+=ds.get(d,0); pk=max(pk,cum); mdd=min(mdd,cum-pk)
bd={d:0.0 for d in test}
for t in tr: bd[t[1]]+=t[6]*10000
arr=np.array([bd[d] for d in test]); rng=np.random.default_rng(9025)
bs=np.array([arr[rng.integers(0,len(arr),len(arr))].sum() for _ in range(1000)])
m=json.load(open(H+'main/m025.json')); M=m['metrics']
mine=dict(n=n,won_total=round(won.sum(),1),won_avg=round(won.mean(),2),win_share=round(float((won>0).mean()),4),hold_avg=round(np.mean([t[7] for t in tr]),2),first_total=first,second_total=second,mdd=round(mdd,1))
mis=[]
for k,v in mine.items():
    if k=='n':
        if v!=M[k]: mis.append(f"n {v} vs {M[k]}")
    elif k in('win_share','hold_avg'):
        if abs(v-M[k])>0.005: mis.append(f"{k} {v} vs {M[k]}")
    elif abs(v-M[k])>0.5: mis.append(f"{k} {v} vs {M[k]}")
fd=None
if mis:
    a=[(t[0],t[1],t[2],t[3],t[4]) for t in tr]; b=[(t[0],t[1],t[2],t[3],t[4]) for t in m['trades']]
    for x,y in zip(sorted(a),sorted(b)):
        if x!=y: fd=f"{x} vs {y}";break
nc=run(0.0)
mo={}
for t in tr: mo[t[1][:7]]=mo.get(t[1][:7],0)+t[6]*10000
ms=[f"2026-{i:02d}" for i in range(1,13)]
mv=[mo.get(x,0.0) for x in ms]; w=min(ms,key=lambda x:mo.get(x,0.0))
out=dict(id=25,ko="아무거나 · 다음 날 3시 바로 전",**mine,mismatch=mis,first_diff=fd,boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=round(float((bs>0).mean()),3),no_cost_total=tot(nc),double_cost_total=tot(run(2.0)),months_pos=f"{sum(v>0 for v in mv)}/12",worst_month=[w,round(mo.get(w,0.0),1)],
luck="A random-pick one-day hold loses money in both halves and the bootstrap interval spans zero, so this is just cost drag with no real edge, not a profit worth trusting.",
note_ko="이 규칙은 아무 회사나 골라 다음 날 오후 세 시 직전에 팔았습니다. 일 년 동안 손해가 났고 두 반기 모두 마이너스였습니다.")
json.dump(out,open(H+'out/s025.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
