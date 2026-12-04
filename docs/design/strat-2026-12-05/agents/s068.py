import pandas as pd, numpy as np, json, hashlib
H='.'
df=pd.read_csv(H+'/table.csv.gz',dtype={'code':str})
dates=sorted(df['date'].unique()); idx={d:i for i,d in enumerate(dates)}
test=[d for d in dates if d>='2026-01-09']
rows={d:g.set_index('code') for d,g in df.groupby('date')}
def sim():
    held={}; trades=[]
    for d in test:
        g=rows[d]; i=idx[d]
        for c in sorted(held):
            if c in g.index and i-held[c][2]>=20:
                p=g.at[c,'t0900']
                trades.append((c,held[c][0],held[c][1],d,p,'time',i-held[c][2])); del held[c]
        if len(held)<10:
            cand=g[(g['t1500']>0)&g['s_vol20'].notna()]
            cand=cand[~cand.index.isin(held)]
            cand=cand.assign(cc=cand.index).sort_values(['s_vol20','cc'])
            for c in cand.index[:10-len(held)]:
                held[c]=(d,cand.at[c,'t1500'],i)
    last=test[-1]
    for c in sorted(held):
        sub=df[(df.code==c)&(df.date<=last)&(df.date>=held[c][0])].sort_values('date')
        r=sub.iloc[-1]
        trades.append((c,held[c][0],held[c][1],r['date'],r['t1530'],'end',idx[r['date']]-held[c][2]))
    return trades
def net(b,s,d,k=1):
    tax=0.0015 if d<'2026-01-01' else 0.0020
    return s*(1-k*(0.00015+tax))/(b*(1+k*0.00015))-1
def net0(b,s): return s/b-1
T=sim()
nets=np.array([net(t[2],t[4],t[3]) for t in T]); won=nets*10000
n=len(T)
fh=sum(w for t,w in zip(T,won) if t[1]<'2026-06-26'); sh=won.sum()-fh
byday={d:0.0 for d in test}
for t,w in zip(T,won): byday[t[1]]+=w
sellday={d:0.0 for d in test}
for t,w in zip(T,won): sellday[t[3]]+=w
cs=np.cumsum([sellday[d] for d in test]); peak=np.maximum.accumulate(np.concatenate([[0],cs]))[1:]
mdd=float((cs-peak).min())
arr=np.array([byday[d] for d in test])
rng=np.random.default_rng(9068)
bs=np.array([arr[rng.integers(0,len(arr),len(arr))].sum() for _ in range(1000)])
nc=sum(net0(t[2],t[4]) for t in T)*10000
dc=sum(net(t[2],t[4],t[3],2) for t in T)*10000
mon={}
for t,w in zip(T,won): mon[t[1][:7]]=mon.get(t[1][:7],0)+w
ms=['2026-%02d'%m for m in range(1,13)]
mv=[mon.get(m,0.0) for m in ms]
wm=min(range(12),key=lambda k:mv[k])
m=json.load(open(H+'/main/m068.json'))
mt=m['metrics']
mine=dict(n=n,won_total=won.sum(),won_avg=won.mean(),win_share=(nets>0).mean(),hold_avg=np.mean([t[6] for t in T]),first_total=fh,second_total=sh,mdd=mdd)
mis=[]
for k,v in mine.items():
    if k=='n':
        if v!=mt['n']: mis.append(f'n {v} vs {mt["n"]}')
    elif k in('win_share','hold_avg'):
        if abs(v-mt[k])>0.005: mis.append(f'{k} {v:.4f} vs {mt[k]}')
    elif abs(v-mt[k])>0.5: mis.append(f'{k} {v:.1f} vs {mt[k]}')
fd=None
mtr=m['trades']
mine_t=sorted([(t[0],t[1],round(float(t[2]),4),t[3],round(float(t[4]),4)) for t in T],key=lambda x:(x[1],x[0]))
an=sorted([(t[0],t[1],round(float(t[2]),4),t[3],round(float(t[4]),4)) for t in mtr],key=lambda x:(x[1],x[0]))
for a,b in zip(mine_t,an):
    if a!=b: fd=f'mine {a} vs analyst {b}'; break
if fd is None and len(mine_t)!=len(an): fd='length differs'
print(mis,fd)
pos=float((bs>0).mean())
out=dict(id=68,ko='출렁임이 작은 · 20장날 뒤 9시',n=n,won_total=round(float(won.sum()),1),won_avg=round(float(won.mean()),1),win_share=round(float((nets>0).mean()),4),hold_avg=round(float(mine['hold_avg']),2),first_total=round(float(fh),1),second_total=round(float(sh),1),mdd=round(mdd,1),mismatch=mis,first_diff=fd,boot_lo=round(float(np.percentile(bs,2.5)),1),boot_hi=round(float(np.percentile(bs,97.5)),1),boot_pos=pos,no_cost_total=round(float(nc),1),double_cost_total=round(float(dc),1),months_pos=f'{sum(v>0 for v in mv)}/12',worst_month=[ms[wm],round(mv[wm],1)],
 luck='Negative total, negative in both halves and a bootstrap interval spanning zero, so there is no real edge and any positive reading among 100 rules would be luck.',
 note_ko='낮은 출렁임 종목을 사서 스무 장날 뒤 아침에 팔았지만 한 해 합계는 손실이었습니다. 앞뒤 반년 모두 마이너스여서 믿을 만한 이익이 없었습니다.')
json.dump(out,open(H+'/out/s068.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
