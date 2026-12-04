import pandas as pd, numpy as np, json
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents/'
df=pd.read_csv(H+'table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
by={d:g.set_index('code') for d,g in df.groupby('date')}
def sim(fm=1,tm=1):
    held={}; trades=[]
    def cost(d): return 0.00015*fm, (0.0015 if d<'2026-01-01' else 0.0020)*tm
    def net(b,s,d):
        f,t=cost(d); return s*(1-f-t)/(b*(1+f))-1
    for d in test:
        g=by[d]
        for c in sorted(held):
            if c in g.index:
                b=held[c]
                if idx[d]-idx[b[0]]>=1:
                    s=g.at[c,'t0900']
                    if s>0:
                        trades.append((c,b[0],b[1],d,s,'time',net(b[1],s,d),idx[d]-idx[b[0]])); del held[c]
        n=10-len(held)
        if n>0:
            q=g[(g.t0900>0)&g.s_gap.notna()&~g.index.isin(list(held))].copy()
            q['c']=q.index
            q=q.sort_values(['s_gap','c'],ascending=[False,True]).head(n)
            for c,r in q.iterrows(): held[c]=(d,r.t0900)
    for c in sorted(held):
        b=held[c]; sub=df[(df.code==c)&(df.date<=test[-1])].sort_values('date').iloc[-1]
        s=sub.t1530; trades.append((c,b[0],b[1],sub.date,s,'end',net(b[1],s,sub.date),idx[sub.date]-idx[b[0]]))
    return trades
def metrics(tr):
    won=np.array([t[6]*10000 for t in tr])
    first=sum(w for t,w in zip(tr,won) if t[1]<='2026-06-25'); 
    daily=pd.Series(0.0,index=test)
    for t,w in zip(tr,won): daily[t[3]]+=w
    cs=daily.cumsum().values; mdd=float((cs-np.maximum.accumulate(np.maximum(cs,0)*0+cs)).min()) if False else float((cs-np.maximum.accumulate(cs)).min())
    return won,first,mdd
tr=sim(); won,first,mdd=metrics(tr)
# mdd: running max includes start 0
cs=pd.Series(0.0,index=test)
for t,w in zip(tr,won): cs[t[3]]+=w
cs=cs.cumsum().values; mdd=float((cs-np.maximum.accumulate(np.maximum(cs,0))).min())
m=json.load(open(H+'main/m050.json')); M=m['metrics']
mine=dict(n=len(tr),won_total=won.sum(),won_avg=won.mean(),win_share=(won>0).mean(),hold_avg=np.mean([t[7] for t in tr]),first_total=first,second_total=won.sum()-first,mdd=mdd)
mis=[]
for k,v in mine.items():
    if k=='n':
        if v!=M['n']: mis.append(f'n {v} vs {M["n"]}')
    elif k in('win_share','hold_avg'):
        if abs(v-M[k])>0.005: mis.append(f'{k} {v:.4f} vs {M[k]}')
    elif abs(v-M[k])>0.5: mis.append(f'{k} {v:.1f} vs {M[k]}')
fd=None
at=[tuple(x[:6]) for x in m['trades']]
for a,b in zip(tr,m['trades']):
    if (a[0],a[1],round(a[2],2),a[3],round(a[4],2))!=(b[0],b[1],round(b[2],2),b[3],round(b[4],2)):
        fd=f'mine {a[:6]} vs analyst {b[:6]}'; break
# bootstrap
bd=pd.Series(0.0,index=test)
for t,w in zip(tr,won): bd[t[1]]+=w
rng=np.random.default_rng(9050); v=bd.values
s=np.array([v[rng.integers(0,len(v),len(v))].sum() for _ in range(1000)])
nc=sum(sim(0,0)[i][6] for i in range(0)) 
def tot(fm,tm):
    import types
    return None
# no-cost / double
def total(fm,tm): return sum(t[6] for t in sim(fm,tm))*10000
mon={}
for t,w in zip(tr,won): mon[t[1][:7]]=mon.get(t[1][:7],0)+w
months=[f'2026-{i:02d}' for i in range(1,13)]
ms=[mon.get(x,0.0) for x in months]
wm=min(zip(months,ms),key=lambda x:x[1])
out=dict(id=50,ko='높게 연 10곳 · 9시에 사서 다음 날 9시',n=len(tr),won_total=round(won.sum(),1),won_avg=round(won.mean(),1),win_share=round((won>0).mean(),4),hold_avg=round(mine['hold_avg'],2),first_total=round(first,1),second_total=round(won.sum()-first,1),mdd=round(mdd,1),mismatch=mis,first_diff=fd,boot_lo=round(float(np.percentile(s,2.5)),1),boot_hi=round(float(np.percentile(s,97.5)),1),boot_pos=float((s>0).mean()),no_cost_total=round(total(0,0),1),double_cost_total=round(total(2,2),1),months_pos=f'{sum(x>0 for x in ms)}/12',worst_month=[wm[0],round(wm[1],1)],
luck='The loss is almost certainly real, not luck: the bootstrap interval is entirely below zero, both halves lose, and every month is negative or nearly so, so this is a rule to avoid rather than a lucky pick among 100.',
note_ko='이 규칙은 아침에 크게 뛰어서 시작한 열 곳을 사고 다음 날 아침에 팔았습니다. 일 년 내내 거의 매달 손해가 났고 비용을 빼기 전에도 이익이 아니었습니다.')
json.dump(out,open(H+'out/s050.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
