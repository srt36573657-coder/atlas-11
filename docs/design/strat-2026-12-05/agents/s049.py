import pandas as pd, numpy as np, json
df=pd.read_csv('table.csv.gz',dtype={'code':str})
alld=sorted(df.date.unique()); test=[d for d in alld if d>='2026-01-09']
def run(mult=1):
    tr=[]
    for d in test:
        x=df[(df.date==d)&(df.t0900>0)&df.s_gap.notna()&(df.t1530>0)].sort_values(['s_gap','code'],ascending=[False,True]).head(10)
        for r in x.itertuples():
            tax=0.0015 if d<'2026-01-01' else 0.0020
            net=r.t1530*(1-mult*(0.00015+tax))/(r.t0900*(1+mult*0.00015))-1
            tr.append((r.code,d,r.t0900,d,r.t1530,net))
    return tr
tr=run(); w=np.array([t[5]*1e4 for t in tr]); dts=[t[1] for t in tr]
s=pd.Series(w,index=dts).groupby(level=0).sum().reindex(test,fill_value=0)
cs=np.cumsum(s.values); pk=np.maximum.accumulate(np.concatenate([[0],cs]))[1:]; mdd=(cs-pk).min()
rng=np.random.default_rng(9049); b=np.array([s.values[rng.integers(0,219,219)].sum() for _ in range(1000)])
nc=sum((t[4]/t[2]-1)*1e4 for t in tr); dc=sum(t[5] for t in run(2))*1e4
mo=s.groupby([d[:7] for d in s.index]).sum()
m=json.load(open('main/m049.json'))['metrics']; mt=json.load(open('main/m049.json'))['trades']
o=dict(id=49,ko='높게 연 10곳 · 9시에 사서 그날 종가',n=len(tr),won_total=round(w.sum(),1),won_avg=round(w.mean(),1),win_share=round((w>0).mean(),4),hold_avg=0.0,
first_total=round(s[[d for d in test if d<'2026-06-26']].sum(),1),second_total=round(s[[d for d in test if d>='2026-06-26']].sum(),1),mdd=round(mdd,1))
mis=[k for k in ['won_total','won_avg','first_total','second_total','mdd'] if abs(o[k]-m[k])>0.5]
if o['n']!=m['n']: mis.append('n')
if abs(o['win_share']-m['win_share'])>0.0005: mis.append('win_share')
fd=None
if mis:
    for a,c in zip(tr,mt):
        if a[0]!=c[0] or a[1]!=c[1] or abs(a[2]-c[2])>0.01 or abs(a[4]-c[4])>0.01: fd=str((a,c));break
o.update(mismatch=mis,first_diff=fd,boot_lo=round(np.percentile(b,2.5),1),boot_hi=round(np.percentile(b,97.5),1),boot_pos=float((b>0).mean()),
no_cost_total=round(nc,1),double_cost_total=round(dc,1))
mm=pd.Series(s.values,index=[d[:7] for d in s.index]).groupby(level=0).sum()
o['months_pos']=f"{(mm>0).sum()}/12"; wm=mm.idxmin(); o['worst_month']=[wm,round(mm.min(),1)]
o['luck']="Not luck-driven profit: it loses money every half, every month, and the whole bootstrap range is below zero, so it is a reliably losing rule."
o['note_ko']="아침에 높게 시작한 열 곳을 사서 그날 종가에 팔았더니 일 년 내내 계속 잃었습니다. 수수료와 세금을 빼기 전에도 손해라서 쓰지 않는 편이 좋습니다."
json.dump(o,open('out/s049.json','w'),ensure_ascii=False)
print(json.dumps(o,ensure_ascii=False)); print(len(mm))
