import csv, json, numpy as np
B='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/streak/agents/'
rows=list(csv.DictReader(open(B+'closes.csv')))
dates=[r['date'] for r in rows]
data={'KOSPI':np.array([float(r['kospi']) for r in rows]),'KOSDAQ':np.array([float(r['kosdaq']) for r in rows])}
idx=[i for i,d in enumerate(dates) if '2026-06-05'<=d<='2026-12-04']
assert len(idx)==125
SEED=808
REG=['상승장','횡보장','하락장']
def prep(c):
    dirs=[];regs=[]
    for t in idx:
        dirs.append(1 if c[t]>c[t-1] else (-1 if c[t]<c[t-1] else 0))
        p=t-1; r=c[p]/c[p-20]-1
        regs.append('상승장' if r>0.05 else ('하락장' if r<-0.05 else '횡보장'))
    return dirs,regs
def runs(dirs,regs,drop_edge=False):
    out=[];i=0;n=len(dirs)
    while i<n:
        if dirs[i]==0: i+=1;continue
        j=i
        while j+1<n and dirs[j+1]==dirs[i]: j+=1
        if not(drop_edge and (i==0 or j==n-1)):
            out.append((dirs[i],j-i+1,regs[i]))
        i=j+1
    return out
def cell(days,runs_):
    up=[l for d,l,_ in runs_ if d==1]; dn=[l for d,l,_ in runs_ if d==-1]
    return {"days":len(days),"up_days":sum(1 for x in days if x==1),"down_days":sum(1 for x in days if x==-1),"flat_days":sum(1 for x in days if x==0),
     "up_runs":len(up),"up_mean":round(sum(up)/len(up),4) if up else None,"up_max":max(up) if up else None,
     "down_runs":len(dn),"down_mean":round(sum(dn)/len(dn),4) if dn else None,"down_max":max(dn) if dn else None}
def cellset(dr,rg,rs):
    res={}
    for name in ['전체']+REG:
        if name=='전체': days=dr; r=rs
        else:
            days=[d for d,g in zip(dr,rg) if g==name]; r=[x for x in rs if x[2]==name]
        res[name]=cell(days,r)
    return res
P={k:prep(v) for k,v in data.items()}
def build(drop):
    R={k:runs(*P[k],drop) for k in P}
    out={}
    for k in P: out[k]=cellset(P[k][0],P[k][1],R[k])
    out['합침']=cellset(P['KOSPI'][0]+P['KOSDAQ'][0],P['KOSPI'][1]+P['KOSDAQ'][1],R['KOSPI']+R['KOSDAQ'])
    return out
main=build(False); var=build(True)
rng=np.random.default_rng(SEED)
RM={k:runs(*P[k]) for k in P}
RM['합침']=RM['KOSPI']+RM['KOSDAQ']
boot={}
for k in ['KOSPI','KOSDAQ','합침']:
    for name in ['전체']+REG:
        rs=RM[k] if name=='전체' else [x for x in RM[k] if x[2]==name]
        up=np.array([l for d,l,_ in rs if d==1]);dn=np.array([l for d,l,_ in rs if d==-1])
        e={"up_lo":None,"up_hi":None,"down_lo":None,"down_hi":None,"up_gt_down":None}
        if len(up)>=2 and len(dn)>=2:
            um=np.array([rng.choice(up,len(up)).mean() for _ in range(1000)])
            dm=np.array([rng.choice(dn,len(dn)).mean() for _ in range(1000)])
            e={"up_lo":float(np.percentile(um,2.5)),"up_hi":float(np.percentile(um,97.5)),"down_lo":float(np.percentile(dm,2.5)),"down_hi":float(np.percentile(dm,97.5)),"up_gt_down":float((um>dm).mean())}
        elif len(up)>=2 or len(dn)>=2:
            if len(up)>=2:
                um=np.array([rng.choice(up,len(up)).mean() for _ in range(1000)]);e["up_lo"]=float(np.percentile(um,2.5));e["up_hi"]=float(np.percentile(um,97.5))
            if len(dn)>=2:
                dm=np.array([rng.choice(dn,len(dn)).mean() for _ in range(1000)]);e["down_lo"]=float(np.percentile(dm,2.5));e["down_hi"]=float(np.percentile(dm,97.5))
        boot[f"{k}|{name}"]=e
shuf={}
for k in ['KOSPI','KOSDAQ']:
    dr=np.array(P[k][0]);rg=P[k][1]
    ra=RM[k];au=np.mean([l for d,l,_ in ra if d==1]);ad=np.mean([l for d,l,_ in ra if d==-1])
    U=[];D=[]
    for _ in range(1000):
        p=rng.permutation(dr).tolist()
        r=runs(p,rg)
        U.append(np.mean([l for d,l,_ in r if d==1]));D.append(np.mean([l for d,l,_ in r if d==-1]))
    U=np.array(U);D=np.array(D)
    shuf[k]={"up_mean":float(U.mean()),"up_lo":float(np.percentile(U,2.5)),"up_hi":float(np.percentile(U,97.5)),"down_mean":float(D.mean()),"down_lo":float(np.percentile(D,2.5)),"down_hi":float(np.percentile(D,97.5)),"p_up_ge":float((U>=au-1e-12).mean()),"p_down_ge":float((D>=ad-1e-12).mean())}
m=main['합침']['전체']
out={"agent":8,"variant":"V08","seed":SEED,"main":main,"variant_result":var,"boot":boot,"shuffle":shuf,
"note_ko":f"최근 125거래일 동안 상승 연속은 평균 {m['up_mean']}일, 하락 연속은 평균 {m['down_mean']}일로 집계되었다."}
json.dump(out,open(B+'out/a08.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
