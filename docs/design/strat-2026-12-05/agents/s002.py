import pandas as pd,numpy as np,json
H='.'
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
S=json.load(open(H+'/strategies.json'))['items'][1]
A=json.load(open(H+'/main/m002.json'))
days=sorted(df.date.unique()); test=[d for d in days if '2026-01-09'<=d<='2026-12-04']
w=df[df.date.isin(test)]
b=w[(w.date=='2026-01-09')&(w.t1500>0)].set_index('code')
last=w.sort_values('date').groupby('code').tail(1).set_index('code')
c625=w[w.date=='2026-06-25'].set_index('code').t1530
codes=b.index
buy=b.t1500; sell=last.loc[codes,'t1530']
def net(f=0.00015,t=0.0020):
    return sell*(1-f-t)/(buy*(1+f))-1
n_=net()
# tax: sell 2026-12-04 -> 0.0020
mine={'n':len(codes),'won_total':float(n_.sum()*10000),'win_share':float((n_>0).mean()),'hold_avg':float(len(test)-1)}
mine['won_avg']=mine['won_total']/mine['n']
mine['mean_x100k']=float(n_.mean()*100000)
cc=c625.reindex(codes).dropna().index
mine['first_total']=float(((c625[cc]/buy[cc]-1).mean())*100000)
mine['second_total']=float(((last.loc[cc,'t1530']/c625[cc]-1).mean())*100000)
# mdd: running sum by sell date over 219 days (all sold on last day)
daily=pd.Series(0.0,index=test); 
for c in codes: daily[last.loc[c,'date']]+=n_[c]*10000
rs=daily.cumsum(); peak=np.maximum.accumulate(np.concatenate([[0],rs.values]))[1:]
mine['mdd']=float((peak-rs.values).max())
bd=pd.Series(0.0,index=test); bd['2026-01-09']=mine['won_total']
rng=np.random.default_rng(9002)
bs=np.array([bd.values[rng.integers(0,219,219)].sum() for _ in range(1000)])
mine['boot_lo'],mine['boot_hi']=[float(x) for x in np.percentile(bs,[2.5,97.5])]
mine['boot_pos']=float((bs>0).mean())
mine['no_cost']=float(((sell/buy-1).sum())*10000)
mine['double']=float(net(0.0003,0.0040).sum()*10000)
mon={'2026-01':mine['won_total']}
print(mine, A['metrics']['won_total'],A['metrics']['mdd'])
tr=A['trades']; at=pd.DataFrame(tr,columns=['c','bd','bp','sd','sp','r','net','h'])
m=at.merge(pd.DataFrame({'c':codes,'b':buy.values,'s':sell.values,'n':n_.values}),on='c',how='outer',indicator=True)
print(m._merge.value_counts().to_dict(), (m.bp-m.b).abs().max(), (m.sp-m.s).abs().max(), (m.net-m.n).abs().max(), at.net.sum()*10000, at.net.mean()*100000)
json.dump(mine,open('/tmp/mine002.json','w'))
