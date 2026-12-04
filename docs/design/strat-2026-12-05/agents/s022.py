import pandas as pd, numpy as np, json, hashlib
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents/'
NNN=22
df=pd.read_csv(H+'table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
rows={d:g.set_index('code') for d,g in df.groupby('date')}
def sim(feem=1.0):
    held={}; trades=[]
    def net(b,s,d):
        tax=0.0015 if d<'2026-01-01' else 0.0020
        return s*(1-(0.00015+tax*0)*feem-tax*feem)/(b*(1+0.00015*feem))-1
    for d in test:
        r=rows[d]
        for c in sorted(held):
            if c in r.index:
                b,bd=held[c]
                if idx[d]-idx[bd]>=1:
                    p=r.loc[c,'t0900']
                    trades.append((c,bd,b,d,p,net(b,p,d),idx[d]-idx[bd])); del held[c]
        free=10-len(held)
        if free>0:
            cand=r[(r.t1500>0)&~r.index.isin(list(held))&r.capRank.notna()]
            cand=cand.reset_index().sort_values(['capRank','code'],ascending=[False,True])
            for _,x in cand.head(free).iterrows():
                held[x.code]=(x.t1500,d)
    last=rows[test[-1]]
    for c in sorted(held):
        b,bd=held[c]
        s=df[(df.code==c)&(df.date<=test[-1])].iloc[-1]
        trades.append((c,bd,b,s.date,s.t1530,net(b,s.t1530,s.date),idx[s.date]-idx[bd]))
    return trades
T=sim(); T2=sim(2.0)
n=len(T); won=np.array([t[5]*10000 for t in T])
tot=won.sum()
first=sum(t[5]*10000 for t in T if t[1]<'2026-06-26'); second=tot-first
byd={d:0.0 for d in test}; sd={d:0.0 for d in test}
for t in T:
    byd[t[1]]+=t[5]*10000; sd[t[3]]=sd.get(t[3],0)+t[5]*10000
cum=0;pk=0;mdd=0
for d in test:
    cum+=sd[d];pk=max(pk,cum);mdd=min(mdd,cum-pk)
v=np.array([byd[d] for d in test]);rng=np.random.default_rng(9000+NNN)
bs=np.array([v[rng.integers(0,len(v),len(v))].sum() for _ in range(1000)])
nc=sum((t[4]/t[2]-1)*10000 for t in T)
dc=sum(t[5]*10000 for t in T2)
mon={}
for t in T: mon[t[1][:7]]=mon.get(t[1][:7],0)+t[5]*10000
months=[f'2026-{m:02d}' for m in range(1,13)]
mv=[mon.get(m,0) for m in months]
wm=min(zip(months,mv),key=lambda x:x[1])
m=json.load(open(H+'main/m022.json'));mm=m['metrics']
mine=dict(n=n,won_total=tot,won_avg=tot/n,win_share=float((won>0).mean()),hold_avg=float(np.mean([t[6] for t in T])),first_total=first,second_total=second,mdd=mdd)
mis=[]
for k,x in mine.items():
    if k=='n':
        if x!=mm[k]: mis.append(f'n {x} vs {mm[k]}')
    elif abs(x-mm[k])>(0.5 if k in('won_total','first_total','second_total','mdd') else 0.06): mis.append(f'{k} {x:.2f} vs {mm[k]}')
fd=None
mt=m['trades']
for a,b in zip(sorted(T,key=lambda t:(t[1],t[0])),sorted(mt,key=lambda t:(t[1],t[0]))):
    if a[0]!=b[0] or a[1]!=b[1] or a[3]!=b[3] or abs(a[2]-b[2])>1e-6 or abs(a[4]-b[4])>1e-6:
        fd=f'mine {a[:5]} vs analyst {b[:5]}';break
print(mis,fd)
out=dict(id=22,ko='작은 회사 10곳 · 다음 날 9시',n=n,won_total=round(tot,1),won_avg=round(tot/n,1),win_share=round(mine['win_share'],4),hold_avg=round(mine['hold_avg'],2),first_total=round(first,1),second_total=round(second,1),mdd=round(mdd,1),mismatch=mis,first_diff=fd,boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=float((bs>0).mean()),no_cost_total=round(nc,1),double_cost_total=round(dc,1),months_pos=f'{sum(x>0 for x in mv)}/12',worst_month=[wm[0],round(wm[1],1)],
luck='Losing in both halves and bootstrap interval mostly below zero, so this rule loses money and is not a lucky winner.',
note_ko='가장 작은 회사 열 곳을 오후에 사서 다음 날 아침에 파는 방법입니다. 한 해 동안 비용을 빼면 꾸준히 손해였고 두 반기 모두 마이너스였습니다.')
json.dump(out,open(H+'out/s022.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
