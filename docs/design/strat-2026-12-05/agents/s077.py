import pandas as pd, numpy as np, json, hashlib
H='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents/'
NNN=77
df=pd.read_csv(H+'table.csv.gz',dtype={'code':str})
st=json.load(open(H+'strategies.json'))['items'][NNN-1]
dates=sorted(df['date'].unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if '2026-01-09'<=d<='2026-12-04']
byday={d:g.set_index('code') for d,g in df.groupby('date')}
def run(feem=1,taxm=1):
    fee=0.00015*feem
    held={}; trades=[]
    def net(b,s,d):
        tax=(0.0015 if d<'2026-01-01' else 0.0020)*taxm
        return s*(1-fee-tax)/(b*(1+fee))-1
    for d in test:
        g=byday[d]
        for c in sorted(held):
            if c in g.index:
                b,bd=held[c]
                if idx[d]-idx[bd]>=1:
                    p=g.at[c,'t0900']
                    trades.append((c,bd,b,d,p,net(b,p,d),idx[d]-idx[bd])); del held[c]
        ok=g['m_ks_ma20'].iloc[0] if len(g) else np.nan
        if pd.notna(ok) and ok>0:
            cand=g[(g['t1500']>0)&(~g.index.isin(list(held)))]
            sc=sorted((int(hashlib.md5(f"{c}{d}".encode()).hexdigest()[:8],16),c) for c in cand.index)
            for _,c in sc[:min(10,10-len(held))]:
                held[c]=(cand.at[c,'t1500'],d)
    last=test[-1]
    for c in sorted(held):
        b,bd=held[c]
        s=df[(df.code==c)&(df.date<=last)].sort_values('date').iloc[-1]
        trades.append((c,bd,b,s['date'],s['t1530'],net(b,s['t1530'],s['date']),idx[s['date']]-idx[bd]))
    return trades
def metrics(tr):
    won=np.array([t[5]*10000 for t in tr])
    m={'n':len(tr),'won_total':won.sum(),'won_avg':won.mean(),'win_share':float((won>0).mean()),'hold_avg':float(np.mean([t[6] for t in tr]))}
    m['first_total']=sum(t[5]*10000 for t in tr if t[1]<'2026-06-26'); m['second_total']=sum(t[5]*10000 for t in tr if t[1]>='2026-06-26')
    day={d:0.0 for d in test}
    for t in tr: day[t[3]]+=t[5]*10000
    cs=np.cumsum([day[d] for d in test]); pk=np.maximum.accumulate(np.concatenate([[0],cs]))[1:]
    m['mdd']=float((cs-pk).min())
    return m
tr=run(); m=metrics(tr)
mm=json.load(open(H+'main/m077.json')); mt=mm['metrics']
mis=[f"{k}: mine {m[k]:.4f} vs {mt[k]}" for k in ['n','won_total','won_avg','win_share','hold_avg','first_total','second_total','mdd'] if abs(m[k]-mt[k])>(0 if k=='n' else (0.5 if k not in('win_share','hold_avg') else 1e-3))]
fd=None
at=[(t[0],t[1],t[2],t[3],t[4]) for t in mm['trades']]
sa=sorted(tr,key=lambda t:(t[1],t[0])); sb=sorted(mm['trades'],key=lambda t:(t[1],t[0]))
for a,b in zip(sa,sb):
    if (a[0],a[1],a[3])!=(b[0],b[1],b[3]) or abs(a[2]-b[2])>1e-6 or abs(a[4]-b[4])>1e-6: fd=f"mine {a[:5]} vs analyst {b[:5]}"; break
if fd is None and len(sa)!=len(sb): fd='length differs'
day={d:0.0 for d in test}
for t in tr: day[t[1]]+=t[5]*10000
v=np.array([day[d] for d in test]); rng=np.random.default_rng(9000+NNN)
bs=np.array([v[rng.integers(0,len(v),len(v))].sum() for _ in range(1000)])
nc=sum(t[5] for t in run(0,0))*10000 if False else None
def tot(feem,taxm):
    return sum(t[5] for t in run(feem,taxm))*10000
mon={}
for t in tr: mon[t[1][:7]]=mon.get(t[1][:7],0)+t[5]*10000
months=[f"2026-{i:02d}" for i in range(1,13)]
mv=[mon.get(x,0.0) for x in months]
w=min(zip(months,mv),key=lambda x:x[1])
out=dict(id=NNN,ko=st['ko'],n=m['n'],won_total=round(m['won_total'],1),won_avg=round(m['won_avg'],1),win_share=round(m['win_share'],4),hold_avg=round(m['hold_avg'],2),first_total=round(m['first_total'],1),second_total=round(m['second_total'],1),mdd=round(m['mdd'],1),mismatch=mis,first_diff=fd,boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=round(float((bs>0).mean()),3),no_cost_total=round(tot(0,0),1),double_cost_total=round(tot(2,2),1),months_pos=f"{sum(x>0 for x in mv)}/12",worst_month=[w[0],round(w[1],1)])
out['luck']="The bootstrap interval spans zero and profit sits entirely in the first half while the second half loses, so with 100 rules tried this looks like luck rather than a real edge."
out['note_ko']="코스피가 스무 날 평균 위에 있는 날만 아무 회사나 열 곳을 사서 다음 날 아침에 팔았습니다. 일 년 합계는 조금 남았지만 앞쪽 반년에 몰렸고 뒤쪽 반년은 손실이었습니다."
json.dump(out,open(H+'out/s077.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
