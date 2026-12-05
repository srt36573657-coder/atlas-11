import numpy as np, csv, json
D='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/streak/agents/'
rows=list(csv.DictReader(open(D+'closes.csv')))
dates=[r['date'] for r in rows]
data={'KOSPI':np.array([float(r['kospi']) for r in rows]),'KOSDAQ':np.array([float(r['kosdaq']) for r in rows])}
widx=[i for i,d in enumerate(dates) if '2026-06-05'<=d<='2026-12-04']
assert len(widx)==125
SEED=1616
def regime(c,t,mode):
    p=t-1
    if mode=='main':
        r=c[p]/c[p-20]-1
        return 'up' if r>0.05 else ('down' if r<-0.05 else 'side')
    ma=lambda x:c[x-19:x+1].mean()
    m=ma(p); m5=ma(p-5)
    if c[p]>m and m>m5: return 'up'
    if c[p]<m and m<m5: return 'down'
    return 'side'
def dirs(c):
    return ['u' if c[t]>c[t-1] else ('d' if c[t]<c[t-1] else 'f') for t in widx]
def runs(dr,reg):
    out=[];i=0
    while i<len(dr):
        if dr[i]=='f': i+=1;continue
        j=i
        while j+1<len(dr) and dr[j+1]==dr[i]: j+=1
        out.append((dr[i],j-i+1,reg[i])); i=j+1
    return out
def cell(days_reg,dr,rs,sel):
    # sel: None or regime
    ds=[k for k in range(len(dr)) if sel is None or days_reg[k]==sel]
    r=[x for x in rs if sel is None or x[2]==sel]
    u=[x[1] for x in r if x[0]=='u']; d=[x[1] for x in r if x[0]=='d']
    return {"days":len(ds),"up_days":sum(dr[k]=='u' for k in ds),"down_days":sum(dr[k]=='d' for k in ds),"flat_days":sum(dr[k]=='f' for k in ds),
     "up_runs":len(u),"up_mean":round(float(np.mean(u)),4) if u else None,"up_max":max(u) if u else None,
     "down_runs":len(d),"down_mean":round(float(np.mean(d)),4) if d else None,"down_max":max(d) if d else None}
names={'up':'상승장','side':'횡보장','down':'하락장'}
def build(mode):
    res={};store={}
    for n,c in data.items():
        dr=dirs(c); reg=[regime(c,t,mode) for t in widx]
        rs=runs(dr,reg); store[n]=(dr,reg,rs)
    store['합침']=(store['KOSPI'][0]+store['KOSDAQ'][0],store['KOSPI'][1]+store['KOSDAQ'][1],store['KOSPI'][2]+store['KOSDAQ'][2])
    for n,(dr,reg,rs) in store.items():
        cs={'전체':cell(reg,dr,rs,None)}
        for k,v in names.items(): cs[v]=cell(reg,dr,rs,k)
        res[n]=cs
    return res,store
main,ms=build('main'); var,_=build('ma')
rng=np.random.default_rng(SEED)
boot={}
for n,(dr,reg,rs) in ms.items():
    for cn,sel in [('전체',None),('상승장','up'),('횡보장','side'),('하락장','down')]:
        r=[x for x in rs if sel is None or x[2]==sel]
        u=np.array([x[1] for x in r if x[0]=='u']);d=np.array([x[1] for x in r if x[0]=='d'])
        if len(u)<2 or len(d)<2:
            boot[f'{n}|{cn}']={"up_lo":None,"up_hi":None,"down_lo":None,"down_hi":None,"up_gt_down":None};continue
        um=np.array([rng.choice(u,len(u)).mean() for _ in range(1000)]);dm=np.array([rng.choice(d,len(d)).mean() for _ in range(1000)])
        boot[f'{n}|{cn}']={"up_lo":round(float(np.percentile(um,2.5)),4),"up_hi":round(float(np.percentile(um,97.5)),4),
          "down_lo":round(float(np.percentile(dm,2.5)),4),"down_hi":round(float(np.percentile(dm,97.5)),4),"up_gt_down":float((um>dm).mean())}
def means(dr):
    rs=runs(dr,['x']*len(dr))
    u=[x[1] for x in rs if x[0]=='u'];d=[x[1] for x in rs if x[0]=='d']
    return (np.mean(u) if u else 0.0),(np.mean(d) if d else 0.0)
sh={}
for n in ['KOSPI','KOSDAQ']:
    dr=np.array(ms[n][0]); au,ad=means(list(dr))
    U=[];Dn=[]
    for _ in range(1000):
        a,b=means(list(rng.permutation(dr))); U.append(a);Dn.append(b)
    U=np.array(U);Dn=np.array(Dn)
    sh[n]={"up_mean":round(float(U.mean()),4),"up_lo":round(float(np.percentile(U,2.5)),4),"up_hi":round(float(np.percentile(U,97.5)),4),
     "down_mean":round(float(Dn.mean()),4),"down_lo":round(float(np.percentile(Dn,2.5)),4),"down_hi":round(float(np.percentile(Dn,97.5)),4),
     "p_up_ge":float((U>=au-1e-12).mean()),"p_down_ge":float((Dn>=ad-1e-12).mean())}
k=main['합침']['전체']
out={"agent":16,"variant":"V06","seed":SEED,"main":main,"variant_result":var,"boot":boot,"shuffle":sh,
 "note_ko":"최근 125거래일 동안 두 지수의 상승 연속일과 하락 연속일의 평균 길이는 서로 비슷하게 짧았습니다."}
json.dump(out,open(D+'out/a16.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
