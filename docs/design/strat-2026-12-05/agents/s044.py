import pandas as pd, numpy as np, hashlib, json
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents'
ID=44
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
rule=json.load(open(H+'/strategies.json'))['items'][ID-1]
def run(mult=1.0):
    tr=[]
    for d in test:
        x=df[(df.date==d)&(df.t0900>0)].copy()
        x['s']=[int(hashlib.md5(f"{c}{d}".encode()).hexdigest()[:8],16) for c in x.code]
        x=x.sort_values(['s','code']).head(10)
        tax=(0.0015 if d<'2026-01-01' else 0.0020)*mult; fee=0.00015*mult
        for _,r in x.iterrows():
            if not r.t1500>0: continue  # no usable sell price
            net=r.t1500*(1-fee-tax)/(r.t0900*(1+fee))-1
            tr.append((r.code,d,r.t0900,d,r.t1500,net))
    return tr
tr=run(); won=np.array([t[5]*10000 for t in tr])
bd=[t[1] for t in tr]
s=pd.Series(won,index=bd)
first=s[[d<'2026-06-26' for d in bd]].sum(); second=s.sum()-first
daily=s.groupby(level=0).sum().reindex(test,fill_value=0)
cum=np.cumsum(daily.values)  # sell date == buy date
peak=np.maximum.accumulate(np.concatenate([[0],cum]))[1:]
mdd=(cum-peak).min()
rng=np.random.default_rng(9000+ID); v=daily.values
b=np.array([v[rng.integers(0,len(v),len(v))].sum() for _ in range(1000)])
nc=sum((t[4]/t[2]-1)*10000 for t in tr)
dc=sum(x[5]*10000 for x in run(2.0))
mon=s.groupby([d[:7] for d in bd]).sum()
mon=mon.reindex([f"2026-{m:02d}" for m in range(1,13)],fill_value=0)
m=json.load(open(H+f'/main/m{ID:03d}.json'))
mm=m['metrics']
res=dict(id=ID,ko=rule['ko'],n=len(tr),won_total=round(won.sum(),1),won_avg=round(won.mean(),1),win_share=round((won>0).mean(),4),hold_avg=0.0,first_total=round(first,1),second_total=round(second,1),mdd=round(mdd,1))
mis=[k for k in ['won_total','won_avg','first_total','second_total','mdd','hold_avg'] if abs(res[k]-mm[k])>0.5]
if res['n']!=mm['n']: mis.append('n')
if abs(res['win_share']-mm['win_share'])>0.0005: mis.append('win_share')
fd=None
if mis:
    mt=m['trades']
    for a,bb in zip(tr,mt):
        if (a[0],a[1],a[2],a[4])!=(bb[0],bb[1],bb[2],bb[4]): fd=f"mine {a[:5]} vs analyst {bb[:5]}";break
res.update(mismatch=mis,first_diff=fd,boot_lo=round(np.percentile(b,2.5),1),boot_hi=round(np.percentile(b,97.5),1),boot_pos=float((b>0).mean()),no_cost_total=round(nc,1),double_cost_total=round(dc,1),months_pos=f"{int((mon>0).sum())}/12",worst_month=[mon.idxmin(),round(mon.min(),1)],
luck="Not luck in the good sense: the loss is steady in both halves and the bootstrap never reaches zero, so it is a real cost-driven loser, not a hidden winner.",
note_ko="이 규칙은 아무 회사나 아침에 사서 그날 오후 세시 직전에 팔았습니다. 일 년 내내 거의 매달 손해가 났고 수수료와 세금이 큰 몫을 차지했습니다.")
json.dump(res,open(H+f'/out/s{ID:03d}.json','w'),ensure_ascii=False)
print(json.dumps(res,ensure_ascii=False)); print(mm['won_total'],mm['mdd'],(nc))
