import pandas as pd, numpy as np, json, hashlib
H='.'
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
days=sorted(df.date.unique()); test=[d for d in days if d>='2026-01-09']
def sim(fm=1,tm=1):
    tr=[]
    g=dict(tuple(df.groupby('date')))
    for d in test:
        x=g[d]; x=x[(x.t1000>0)&(x.t1530>0)].copy()
        x['sc']=[int(hashlib.md5(f"{c}{d}".encode()).hexdigest()[:8],16) for c in x.code]
        x=x.sort_values(['sc','code']).head(10)
        tax=(0.0015 if d<'2026-01-01' else 0.0020)*tm
        for _,r in x.iterrows():
            net=r.t1530*(1-0.00015*fm-tax)/(r.t1000*(1+0.00015*fm))-1
            tr.append((r.code,d,r.t1000,d,r.t1530,net))
    return tr
tr=sim(); won=np.array([t[5]*1e4 for t in tr])
n=len(tr); tot=won.sum()
tb=pd.DataFrame(tr,columns=['c','bd','bp','sd','sp','net']); tb['w']=tb.net*1e4
daily=tb.groupby('sd').w.sum().reindex(test).fillna(0); cs=daily.cumsum()
mdd=float((cs-np.maximum.accumulate(np.maximum(cs,0))).min())
fh=tb[tb.bd<'2026-06-26'].w.sum(); sh=tb[tb.bd>='2026-06-26'].w.sum()
m=json.load(open(H+'/main/m046.json'));mm=m['metrics']
mine=dict(n=n,won_total=tot,won_avg=won.mean(),win_share=(tb.net>0).mean(),hold_avg=0.0,first_total=fh,second_total=sh,mdd=mdd)
mis=[f"{k}: mine {v:.1f} vs {mm[k]:.1f}" for k,v in mine.items() if k!='n' and k!='win_share' and k!='hold_avg' and abs(v-mm[k])>0.5]
if n!=mm['n']: mis.append(f"n {n} vs {mm['n']}")
if abs(mine['win_share']-mm['win_share'])>0.005: mis.append('win_share')
fd=None
if mis:
    a=[(t[0],t[1],t[2],t[4]) for t in tr]; b=[(t[0],t[1],t[2],t[4]) for t in m['trades']]
    for i,(p,q) in enumerate(zip(a,b)):
        if p!=q: fd=f"trade {i}: mine {p} vs analyst {q}";break
bd=tb.groupby('bd').w.sum().reindex(test).fillna(0).values
rng=np.random.default_rng(9046)
bs=np.array([bd[rng.integers(0,len(bd),len(bd))].sum() for _ in range(1000)])
nc=sum((t[4]/t[2]-1)*1e4 for t in tr)
dc=sum(x.w for x in sim(2,2) and [] ) if False else pd.DataFrame(sim(2,2))[5].sum()*1e4
tb['mo']=tb.bd.str[:7]; mo=tb.groupby('mo').w.sum()
mo=mo.reindex([f"2026-{i:02d}" for i in range(1,13)]).fillna(0)
wm=mo.idxmin()
out=dict(id=46,ko='아무거나 · 10시에 사서 그날 종가',n=n,won_total=round(tot,1),won_avg=round(won.mean(),1),win_share=round(mine['win_share'],3),hold_avg=0.0,
first_total=round(fh,1),second_total=round(sh,1),mdd=round(mdd,1),mismatch=mis,first_diff=fd,
boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=float((bs>0).mean()),
no_cost_total=round(nc,1),double_cost_total=round(float(dc),1),months_pos=f"{int((mo>0).sum())}/12",worst_month=[wm,round(float(mo[wm]),1)],
luck="This is a coin-flip stock pick whose loss is mostly trading costs, so the negative result is real rather than luck and no profit exists to be lucky.",
note_ko="날마다 아무 회사 열 곳을 열 시에 사서 그날 종가에 팔았습니다. 한 해 내내 수수료와 세금 때문에 돈을 잃었습니다.")
json.dump(out,open(H+'/out/s046.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
