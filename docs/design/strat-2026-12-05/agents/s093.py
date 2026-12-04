import pandas as pd, numpy as np, json, hashlib
H='.'
NNN=93
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
rule=json.load(open(H+'/strategies.json'))['items'][NNN-1]
dates=sorted(df.date.unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if d>='2026-01-09']
g={d:x.set_index('code') for d,x in df.groupby('date')}
def run(feemul=1,taxmul=1,nocost=False):
    fee=0.00015*feemul; 
    held={}  # code -> (buy, buyday)
    trades=[]
    def sell(c,px,d,why):
        b,bd=held.pop(c)
        tax=0.0015 if d<'2026-01-01' else 0.0020
        tax*=taxmul
        f=fee
        if nocost: f=0;tax=0
        net=px*(1-f-tax)/(b*(1+f))-1
        trades.append((c,bd,b,d,px,why,net,idx[d]-idx[bd]))
    last_close={}
    for d in test:
        x=g[d]
        for c in sorted(held):
            if c in x.index and idx[d]-idx[held[c][1]]>=1:
                p=x.at[c,'t0900']
                if p>0: sell(c,p,d,'time')
        x2=x[(x.t1500>0)&(x.s_day<0)&x.s_ret20.notna()]
        x2=x2[~x2.index.isin(held)]
        x2=x2.assign(sc=-x2.s_ret20).reset_index().sort_values(['sc','code'])
        n=min(10,10-len(held))
        for _,r in x2.head(n).iterrows(): held[r.code]=(r.t1500,d)
    # end
    for c in sorted(held):
        sub=df[(df.code==c)&(df.date>='2026-01-09')&(df.date<=test[-1])]
        sell(c,sub.t1530.iloc[-1],sub.date.iloc[-1],'end')
    return trades
tr=run()
net=np.array([t[6] for t in tr]); won=net*10000
bd=pd.Series(won,index=[t[1] for t in tr])
res=dict(id=93,ko=rule['ko'],n=len(tr),won_total=round(won.sum(),1),won_avg=round(won.mean(),2),
 win_share=round((net>0).mean(),4),hold_avg=round(np.mean([t[7] for t in tr]),2),
 first_total=round(won[[t[1]<'2026-06-26' for t in tr]].sum(),1),second_total=round(won[[t[1]>='2026-06-26' for t in tr]].sum(),1))
sd=pd.Series(won,index=[t[3] for t in tr]).groupby(level=0).sum().reindex(test,fill_value=0)
cs=sd.cumsum().values; peak=np.maximum.accumulate(np.concatenate([[0],cs]))[1:]
res['mdd']=round((cs-peak).min(),1)
m=json.load(open('main/m093.json'))
mm=m['metrics']; mis=[]
for k in ['n','won_total','won_avg','win_share','hold_avg','first_total','second_total','mdd']:
    tol=0 if k=='n' else (0.5 if k in('won_total','first_total','second_total','mdd') else 0.01 if k!='win_share' else 0.0005)
    if abs(res[k]-mm[k])>tol: mis.append(f"{k}: mine {res[k]} vs {mm[k]}")
res['mismatch']=mis
fd=None
mt=sorted([(t[1],t[0],t[2],t[3],t[4]) for t in tr]); at=sorted([(t[1],t[0],t[2],t[3],t[4]) for t in m['trades']])
for a,b in zip(mt,at):
    if a[:2]!=b[:2] or abs(a[2]-b[2])>1e-6 or a[3]!=b[3] or abs(a[4]-b[4])>1e-6: fd=f"mine {a} vs analyst {b}";break
if mt!=at and fd is None and len(mt)!=len(at): fd='length differs'
res['first_diff']=fd
dd=pd.Series(won,index=bd.index).groupby(level=0).sum().reindex(test,fill_value=0).values
rng=np.random.default_rng(9000+NNN)
bs=np.array([dd[rng.integers(0,len(dd),len(dd))].sum() for _ in range(1000)])
res['boot_lo']=round(np.percentile(bs,2.5),1);res['boot_hi']=round(np.percentile(bs,97.5),1);res['boot_pos']=round((bs>0).mean(),3)
res['no_cost_total']=round(sum(t[6] for t in run(nocost=True))*10000,1)
res['double_cost_total']=round(sum(t[6] for t in run(2,2))*10000,1)
mon=pd.Series(won,index=[t[1][:7] for t in tr]).groupby(level=0).sum()
mon=mon.reindex([f'2026-{i:02d}' for i in range(1,13)],fill_value=0)
res['months_pos']=f"{(mon>0).sum()}/12"; res['worst_month']=[mon.idxmin(),round(mon.min(),1)]
print(res, mon.round(0).to_dict())
json.dump(res,open('out/s093.json','w'),ensure_ascii=False)
