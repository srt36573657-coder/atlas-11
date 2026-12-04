import pandas as pd, numpy as np, json, hashlib
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents'
NNN=38
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
dates=sorted(df['date'].unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
rows={d:g.set_index('code') for d,g in df.groupby('date')}
def sim(feem=1,taxm=1):
    held={}; trades=[]
    def sell(c,d,px,why):
        p=held.pop(c); trades.append((c,p['bd'],p['bp'],d,px,why))
    for d in test:
        r=rows[d]; i=idx[d]
        for c in sorted(held):
            if c not in r.index: continue
            p=held[c]
            if p['flag'] or i-idx[p['bd']]>=20: sell(c,d,r.at[c,'t0900'],'trail' if p['flag'] else 'time')
        # buy at 1500
        n=10-len(held)
        if n>0:
            cand=[(int(hashlib.md5(f"{c}{d}".encode()).hexdigest()[:8],16),c) for c in r.index if c not in held and r.at[c,'t1500']>0]
            cand.sort()
            for _,c in cand[:n]: held[c]={'bd':d,'bp':r.at[c,'t1500'],'peak':r.at[c,'t1500'],'flag':False}
        for c in sorted(held):
            if c not in r.index: continue
            p=held[c]; cl=r.at[c,'t1530']
            p['peak']=max(p['peak'],cl)
            if cl<=p['peak']*0.92: p['flag']=True
    last=test[-1]
    for c in sorted(held):
        g=df[(df.code==c)&(df.date<=last)&(df.date>=test[0])]
        sell(c,g.iloc[-1]['date'],g.iloc[-1]['t1530'],'end')
    out=[]
    for c,bd,bp,sd,sp,why in trades:
        tax=(0.0015 if sd<'2026-01-01' else 0.0020)*taxm
        net=sp*(1-0.00015*feem-tax)/(bp*(1+0.00015*feem))-1
        out.append((c,bd,bp,sd,sp,why,net,idx[sd]-idx[bd]))
    return out
T=sim()
w=np.array([t[6]*10000 for t in T])
tot=w.sum()
bd=np.array([t[1] for t in T])
first=w[bd<'2026-06-26'].sum(); second=w[bd>='2026-06-26'].sum()
daysum={d:0.0 for d in test}
for t,x in zip(T,w): daysum[t[3]]+=x
cs=np.cumsum([daysum[d] for d in test]); pk=np.maximum.accumulate(np.maximum(cs,0)); mdd=(cs-pk).min()
res=dict(id=NNN,ko=json.load(open(H+'/strategies.json'))['items'][NNN-1]['ko'],n=len(T),won_total=round(tot,1),won_avg=round(w.mean(),1),
 win_share=round(float((w>0).mean()),4),hold_avg=round(float(np.mean([t[7] for t in T])),2),first_total=round(first,1),second_total=round(second,1),mdd=round(mdd,1))
m=json.load(open(H+'/main/m038.json')); mm=m['metrics']
mis=[]
for k in ['n','won_total','won_avg','win_share','hold_avg','first_total','second_total','mdd']:
    tol=0 if k=='n' else (0.5 if k in('won_total','won_avg','first_total','second_total','mdd') else 0.01)
    if abs(res[k]-mm[k])>tol: mis.append(f"{k}: mine {res[k]} vs {mm[k]}")
res['mismatch']=mis; res['first_diff']=None
if mis:
    for a,b in zip(T,m['trades']):
        if [a[0],a[1],a[3],a[5]]!=[b[0],b[1],b[3],b[5]] or abs(a[2]-b[2])>1e-6 or abs(a[4]-b[4])>1e-6:
            res['first_diff']=f"mine {a[:6]} vs analyst {b[:6]}"; break
buyday={d:0.0 for d in test}
for t,x in zip(T,w): buyday[t[1]]+=x
a=np.array([buyday[d] for d in test]); rng=np.random.default_rng(9000+NNN)
bs=np.array([a[rng.integers(0,len(a),len(a))].sum() for _ in range(1000)])
res['boot_lo']=round(float(np.percentile(bs,2.5)),1); res['boot_hi']=round(float(np.percentile(bs,97.5)),1); res['boot_pos']=round(float((bs>0).mean()),3)
res['no_cost_total']=round(sum((t[4]/t[2]-1)*10000 for t in T),1)
res['double_cost_total']=round(sum(x[6] for x in sim(2,2))*10000,1)
mon={f"2026-{m_:02d}":0.0 for m_ in range(1,13)}
for t,x in zip(T,w): mon[t[1][:7]]+=x
res['months_pos']=f"{sum(v>0 for v in mon.values())}/12"
wm=min(mon.items(),key=lambda kv:kv[1]); res['worst_month']=[wm[0],round(wm[1],1)]
res['luck']="Loss-making overall with a bootstrap interval spanning zero, so there is no evidence of real edge and any month-level gains are consistent with luck among 100 rules tried."
res['note_ko']="이 규칙은 아무 회사나 사서 꼭대기에서 여덟 칸 내리면 팔았지만 한 해 동안 손해가 났습니다. 뒷 반년에 손해가 더 컸고 이긴 달이 많지 않았습니다."
json.dump(res,open(H+'/out/s038.json','w'),ensure_ascii=False)
print(json.dumps(res,ensure_ascii=False))
