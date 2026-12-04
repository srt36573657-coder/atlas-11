import pandas as pd, numpy as np, json
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents/'
NNN=47
df=pd.read_csv(H+'table.csv.gz',dtype={'code':str})
rule=json.load(open(H+'strategies.json'))['items'][NNN-1]
m=json.load(open(H+f'main/m{NNN:03d}.json'))
dates=sorted(df.date.unique()); test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
def run(fee,tax_pre,tax_post):
    tr=[]
    for d in test:
        x=df[(df.date==d)&(df.t0900>0)&df.s_gap.notna()&df.t1530.notna()].sort_values(['s_gap','code']).head(10)
        for _,r in x.iterrows():
            tax=tax_pre if d<'2026-01-01' else tax_post
            net=r.t1530*(1-fee-tax)/(r.t0900*(1+fee))-1
            tr.append([r.code,d,float(r.t0900),d,float(r.t1530),'time',net,0])
    return tr
tr=run(0.00015,0.0015,0.0020)
won=np.array([t[6]*10000 for t in tr])
res={'id':NNN,'ko':rule['ko'],'n':len(tr),'won_total':won.sum(),'won_avg':won.mean(),'win_share':(won>0).mean(),'hold_avg':0.0}
res['first_total']=sum(w for t,w in zip(tr,won) if t[1]<'2026-06-26')
res['second_total']=sum(w for t,w in zip(tr,won) if t[1]>='2026-06-26')
bs=pd.Series({d:0.0 for d in test})
for t,w in zip(tr,won): bs[t[1]]+=w
cs=bs.cumsum().values; peak=np.maximum.accumulate(np.maximum(cs,0)); res['mdd']=(cs-peak).min()
mm=m['metrics']; mis=[]
for k in ['n','won_total','won_avg','win_share','hold_avg','first_total','second_total','mdd']:
    tol=0 if k=='n' else (0.5 if k not in('win_share','hold_avg','won_avg') else (0.01 if k!='win_share' else 0.0005))
    if abs(res[k]-mm[k])>tol: mis.append(f"{k}: mine {res[k]:.4f} vs {mm[k]}")
res['mismatch']=mis
fd=None
for a,b in zip(tr,m['trades']):
    if a[0]!=b[0] or a[1]!=b[1] or abs(a[2]-b[2])>1e-6 or abs(a[4]-b[4])>1e-6: fd=f"mine {a[:5]} vs analyst {b[:5]}";break
res['first_diff']=fd
rng=np.random.default_rng(9000+NNN); v=bs.values
b=np.array([v[rng.integers(0,len(v),len(v))].sum() for _ in range(1000)])
res['boot_lo']=np.percentile(b,2.5);res['boot_hi']=np.percentile(b,97.5);res['boot_pos']=(b>0).mean()
res['no_cost_total']=sum((t[4]/t[2]-1)*10000 for t in tr)
res['double_cost_total']=sum(x[6] for x in run(0.0003,0.003,0.004))*10000
ms=pd.Series(won).groupby([t[1][:7] for t in tr]).sum()
ms=ms.reindex([f'2026-{i:02d}' for i in range(1,13)]).fillna(0)
res['months_pos']=f"{int((ms>0).sum())}/12"; w=ms.idxmin(); res['worst_month']=[w,ms.min()]
res['luck']="Over the full year it loses money, the bootstrap interval spans zero, and the profit in the first half reversed in the second, so there is no real edge here."
res['note_ko']="낮게 시작한 열 곳을 아침에 사서 그날 종가에 팔았습니다. 일 년 합계는 손해였고 후반에 크게 나빠졌습니다."
out={k:(round(float(v),1) if isinstance(v,(float,np.floating)) and k!='win_share' else v) for k,v in res.items()}
out['win_share']=round(float(res['win_share']),4); out['hold_avg']=0.0; out['n']=int(res['n'])
out['worst_month']=[res['worst_month'][0],round(float(res['worst_month'][1]),1)]
json.dump(out,open(H+f'out/s{NNN:03d}.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
