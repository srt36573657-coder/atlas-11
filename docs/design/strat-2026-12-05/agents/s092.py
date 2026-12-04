import pandas as pd, numpy as np, json
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents'
NNN=92
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
by={d:g.set_index('code') for d,g in df.groupby('date')}
lastclose={}
for d in test:
    for c,r in by[d].iterrows():
        lastclose[c]=(d,r.t1530)
def sim(cm=1.0):
    held={}  # code->(buy,bdate)
    tr=[]
    def sell(c,d,p,why):
        b,bd=held.pop(c)
        fee=0.00015*cm; tax=(0.0015 if d<'2026-01-01' else 0.0020)*cm
        net=p*(1-fee-tax)/(b*(1+fee))-1
        tr.append([c,bd,b,d,p,why,net,idx[d]-idx[bd]])
    for d in test:
        g=by[d]
        for c in sorted(list(held)):
            if c in g.index and idx[d]-idx[held[c][1]]>=3:
                p=g.loc[c,'t0900']
                if p>0: sell(c,d,p,'time')
        free=10-len(held)
        if free>0:
            x=g[(g.t1500>0)&(g.s_day<0)&(g.s_ma20>0)&(~g.index.isin(list(held)))&g.s_day.notna()]
            x=x.reset_index().sort_values(['s_day','code'])
            for _,r in x.head(free).iterrows():
                held[r.code]=(r.t1500,d)
    for c in sorted(list(held)):
        d,p=lastclose[c]; sell(c,d,p,'end')
    return tr
def metrics(tr):
    won=np.array([t[6]*10000 for t in tr])
    first=sum(t[6]*10000 for t in tr if t[1]<'2026-06-26')
    ds={}
    for t in tr: ds[t[3]]=ds.get(t[3],0)+t[6]*10000
    run=0;pk=0;mdd=0
    for d in test:
        run+=ds.get(d,0); pk=max(pk,run); mdd=min(mdd,run-pk)
    return dict(n=len(tr),won_total=won.sum(),won_avg=won.mean(),win_share=float((won>0).mean()),
      hold_avg=float(np.mean([t[7] for t in tr])),first_total=first,second_total=won.sum()-first,mdd=mdd)
tr=sim(); m=metrics(tr)
a=json.load(open(H+'/main/m092.json')); am=a['metrics']
mis=[]
for k in m:
    if k=='n':
        if m[k]!=am[k]: mis.append(f'n {m[k]} vs {am[k]}')
    elif k=='win_share' or k=='hold_avg':
        if abs(m[k]-am[k])>0.005: mis.append(f'{k} {m[k]:.4f} vs {am[k]}')
    elif abs(m[k]-am[k])>0.5: mis.append(f'{k} {m[k]:.1f} vs {am[k]}')
fd=None
at=a['trades']
for i,(t,u) in enumerate(zip(tr,at)):
    if t[:6]!=u[:6] or abs(t[6]-u[6])>1e-9:
        fd=f'trade {i}: mine {t[:6]} vs analyst {u[:6]}'; break
if fd is None and len(tr)!=len(at): fd='length differs'
dsum={d:0.0 for d in test}
for t in tr: dsum[t[1]]+=t[6]*10000
v=np.array([dsum[d] for d in test]); rng=np.random.default_rng(9000+NNN)
bs=np.array([v[rng.integers(0,len(v),len(v))].sum() for _ in range(1000)])
nc=sum((t[4]/t[2]-1)*10000 for t in tr)
dc=sum(t['net'] if False else t[6]*10000 for t in sim(2.0))
mo={}
for t in tr: mo[t[1][:7]]=mo.get(t[1][:7],0)+t[6]*10000
months=[f'2026-{i:02d}' for i in range(1,13)]
vals=[mo.get(k,0) for k in months]
wm=min(zip(months,vals),key=lambda z:z[1])
out=dict(id=92,ko=json.load(open(H+'/strategies.json'))['items'][91]['ko'],n=m['n'],won_total=round(m['won_total'],1),won_avg=round(m['won_avg'],1),
 win_share=round(m['win_share'],4),hold_avg=round(m['hold_avg'],2),first_total=round(m['first_total'],1),second_total=round(m['second_total'],1),mdd=round(m['mdd'],1),
 mismatch=mis,first_diff=fd,boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=float((bs>0).mean()),
 no_cost_total=round(nc,1),double_cost_total=round(dc,1),months_pos=f'{sum(x>0 for x in vals)}/12',worst_month=[wm[0],round(wm[1],1)],
 luck='A losing rule in both halves with a bootstrap range straddling zero, so there is no evidence of real profit and any gain would be luck among 100 tries.',
 note_ko='이 규칙은 오르는 길에서 오늘 내린 회사를 사서 사흘 뒤 아침에 팔았습니다. 한 해 동안 돈을 잃었고 앞 반년과 뒤 반년 모두 손해였습니다.')
json.dump(out,open(H+'/out/s092.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
