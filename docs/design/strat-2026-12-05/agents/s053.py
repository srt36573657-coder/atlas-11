import pandas as pd, numpy as np, json
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents'
NNN=53
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
dates=sorted(df['date'].unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
byday={d:g.set_index('code') for d,g in df.groupby('date')}
def run(mult):
    held={}; trades=[]
    def sell(c,d,px,why):
        b=held.pop(c); fee=0.00015*mult; tax=(0.0015 if d<'2026-01-01' else 0.0020)*mult
        net=px*(1-fee-tax)/(b[1]*(1+0.00015*mult))-1
        trades.append((c,b[0],b[1],d,px,why,net,idx[d]-idx[b[0]]))
    for d in test:
        g=byday[d]
        for c in sorted(held):
            if c in g.index and idx[d]-idx[held[c][0]]>=3:
                sell(c,d,g.at[c,'t0900'],'time')
        free=10-len(held)
        if free>0:
            cand=g[(g['t1500']>0)&g['s_day'].notna()]
            cand=cand[~cand.index.isin(list(held))]
            cand=cand.assign(cc=cand.index).sort_values(['s_day','cc'])
            for c in cand.index[:free]:
                held[c]=(d,cand.at[c,'t1500'])
    last=test[-1]
    for c in sorted(held):
        sub=df[(df.code==c)&(df.date<=last)&(df.date>=held[c][0])]
        sell(c,sub['date'].iloc[-1],sub['t1530'].iloc[-1],'end')
    return trades
tr=run(1)
won=np.array([t[6]*10000 for t in tr])
res={}
res['n']=len(tr); res['won_total']=won.sum(); res['won_avg']=won.mean(); res['win_share']=float((won>0).mean())
res['hold_avg']=float(np.mean([t[7] for t in tr]))
bd=np.array([t[1] for t in tr])
res['first_total']=won[bd<'2026-06-26'].sum(); res['second_total']=won[bd>='2026-06-26'].sum()
sd=pd.Series(won,index=[t[3] for t in tr]).groupby(level=0).sum().reindex(test).fillna(0)
cs=np.concatenate([[0],sd.cumsum().values]); res['mdd']=float((cs-np.maximum.accumulate(cs)).min())
m=json.load(open(H+'/main/m053.json')); M=m['metrics']
mis=[]
for k in ['n','won_total','won_avg','win_share','hold_avg','first_total','second_total','mdd']:
    a,b=res[k],M[k]
    if k=='n':
        if a!=b: mis.append(f'n {a} vs {b}')
    elif k in('win_share','hold_avg'):
        if abs(a-b)>0.01: mis.append(f'{k} {a:.4f} vs {b}')
    elif abs(a-b)>0.5: mis.append(f'{k} {a:.1f} vs {b}')
res['mismatch']=mis
fd=None
if mis:
    A=m['trades']
    key=lambda t:(t[1],t[0])
    mine=sorted([(t[0],t[1],t[2],t[3],t[4]) for t in tr],key=key); th=sorted([(t[0],t[1],t[2],t[3],t[4]) for t in A],key=key)
    for x,y in zip(mine,th):
        if x!=y: fd=f'mine {x} vs analyst {y}'; break
res['first_diff']=fd
bw=pd.Series(won,index=bd).groupby(level=0).sum().reindex(test).fillna(0).values
rng=np.random.default_rng(9000+NNN)
bs=np.array([bw[rng.integers(0,len(bw),len(bw))].sum() for _ in range(1000)])
res['boot_lo']=np.percentile(bs,2.5); res['boot_hi']=np.percentile(bs,97.5); res['boot_pos']=float((bs>0).mean())
nc=sum((t[4]/t[2]-1)*10000 for t in tr); res['no_cost_total']=nc
res['double_cost_total']=sum(t[6] for t in run(2))*10000
mon=pd.Series(won,index=[b[:7] for b in bd]).groupby(level=0).sum()
mon=mon.reindex([f'2026-{i:02d}' for i in range(1,13)]).fillna(0)
res['months_pos']=f'{int((mon>0).sum())}/12'; w=mon.idxmin(); res['worst_month']=[w,round(float(mon[w]),1)]
res['id']=53; res['ko']='오늘 많이 내린 · 3장날 뒤 9시'
r=lambda v:round(float(v),1)
for k in ['won_total','won_avg','first_total','second_total','mdd','boot_lo','boot_hi','no_cost_total','double_cost_total']: res[k]=r(res[k])
res['win_share']=round(res['win_share'],4); res['hold_avg']=round(res['hold_avg'],2); res['boot_pos']=round(res['boot_pos'],3)
res['luck']=''; res['note_ko']=''
json.dump(res,open(H+'/out/s053.json','w'),ensure_ascii=False,indent=1)
print(json.dumps(res,ensure_ascii=False))
