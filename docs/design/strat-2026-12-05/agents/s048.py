import pandas as pd, numpy as np, json, hashlib
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents/'
df=pd.read_csv(H+'table.csv.gz',dtype={'code':str})
rule=json.load(open(H+'strategies.json'))['items'][47]
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
by={d:g.set_index('code') for d,g in df.groupby('date')}
held={}; trades=[]
def sell(code,d,px,reason):
    b=held.pop(code); tax=0.0015 if d<'2026-01-01' else 0.0020
    net=px*(1-0.00015-tax)/(b[1]*1.00015)-1
    trades.append((code,b[0],b[1],d,px,reason,net,idx[d]-idx[b[0]]))
for d in test:
    g=by[d]
    for c in sorted(held):
        if c in g.index and idx[d]-idx[held[c][0]]>=1:
            sell(c,d,g.at[c,'t0900'],'time')
    free=10-len(held)
    if free>0:
        x=g[(g.t0900>0)&g.s_gap.notna()]
        x=x[~x.index.isin(list(held))].reset_index().sort_values(['s_gap','code'])
        for _,r in x.head(free).iterrows(): held[r.code]=(d,r.t0900)
last={}
for d in test:
    for c,v in by[d].t1530.items():
        if v>0: last[c]=(d,v)
for c in sorted(held): sell(c,last[c][0],last[c][1],'end')
T=pd.DataFrame(trades,columns=['code','bd','bp','sd','sp','why','net','hold']); T['won']=T.net*10000
def stats(T):
    return T.won.sum()
res={'id':48,'ko':rule['ko'],'n':len(T),'won_total':round(T.won.sum(),1),'won_avg':round(T.won.mean(),1),
 'win_share':round((T.net>0).mean(),4),'hold_avg':round(T.hold.mean(),2),
 'first_total':round(T[T.bd<'2026-06-26'].won.sum(),1),'second_total':round(T[T.bd>='2026-06-26'].won.sum(),1)}
ds=T.groupby('sd').won.sum().reindex(test).fillna(0).cumsum().values
ds=np.concatenate([[0],ds]); res['mdd']=round((ds-np.maximum.accumulate(ds)).min(),1)
m=json.load(open(H+'main/m048.json'))['metrics']
mis=[k for k in ['won_total','won_avg','win_share','hold_avg','first_total','second_total','mdd'] if abs(res[k]-m[k])>(0.5 if k not in('win_share','hold_avg') else 0.01)]
if res['n']!=m['n']: mis.append('n')
res['mismatch']=[f"{k}: mine {res[k]} vs {m[k]}" for k in mis]
at=json.load(open(H+'main/m048.json'))['trades']; fd=None
for a,b in zip(trades,at):
    if (a[0],a[1],a[3])!=(b[0],b[1],b[3]) or abs(a[2]-b[2])>1e-6 or abs(a[4]-b[4])>1e-6: fd=f"mine {a[:5]} vs analyst {b[:5]}"; break
res['first_diff']=fd
bd=T.groupby('bd').won.sum().reindex(test).fillna(0).values
rng=np.random.default_rng(9048); s=np.array([bd[rng.integers(0,219,219)].sum() for _ in range(1000)])
res['boot_lo']=round(np.percentile(s,2.5),1); res['boot_hi']=round(np.percentile(s,97.5),1); res['boot_pos']=round((s>0).mean(),3)
def tot(f,t):
    out=0
    for r in T.itertuples():
        tax=(0.0015 if r.sd<'2026-01-01' else 0.0020)*t
        out+=(r.sp*(1-f-tax)/(r.bp*(1+f))-1)*10000
    return round(out,1)
res['no_cost_total']=tot(0,0); res['double_cost_total']=tot(0.0003,2)
mo=T.groupby(T.bd.str[:7]).won.sum().reindex([f'2026-{i:02d}' for i in range(1,13)]).fillna(0)
res['months_pos']=f"{(mo>0).sum()}/12"; res['worst_month']=[mo.idxmin(),round(mo.min(),1)]
res['luck']="Likely luck or noise: the total is slightly negative, the bootstrap interval straddles zero, and the profit of the first half reversed into a loss in the second half."
res['note_ko']="이 규칙은 아침에 가장 낮게 시작한 열 곳을 사서 다음 날 아침에 팔았습니다. 일 년 합계는 조금 손해였고 앞쪽 반년은 벌고 뒤쪽 반년은 잃었습니다."
json.dump(res,open(H+'out/s048.json','w'),ensure_ascii=False)
print(json.dumps(res,ensure_ascii=False))
