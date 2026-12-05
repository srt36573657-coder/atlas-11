import csv, json, numpy as np
B='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/streak/agents'
rows=list(csv.DictReader(open(B+'/closes.csv')))
dates=[r['date'] for r in rows]
C={'KOSPI':np.array([float(r['kospi']) for r in rows]),'KOSDAQ':np.array([float(r['kosdaq']) for r in rows])}
SEED=1010
def analyze(c,lo,hi):
    idx=[i for i,d in enumerate(dates) if lo<=d<=hi]
    dirs=[];regs=[]
    for t in idx:
        p=t-1
        dirs.append(1 if c[t]>c[p] else (-1 if c[t]<c[p] else 0))
        r=c[p]/c[p-20]-1
        regs.append('상승장' if r>0.05 else ('하락장' if r<-0.05 else '횡보장'))
    runs=[]  # (dir,len,regime)
    i=0;n=len(dirs)
    while i<n:
        if dirs[i]==0: i+=1; continue
        j=i
        while j+1<n and dirs[j+1]==dirs[i]: j+=1
        runs.append((dirs[i],j-i+1,regs[i])); i=j+1
    return dirs,regs,runs
def cell(dirs,regs,runs,reg):
    ds=[d for d,r in zip(dirs,regs) if reg is None or r==reg]
    rs=[x for x in runs if reg is None or x[2]==reg]
    u=[x[1] for x in rs if x[0]==1]; dn=[x[1] for x in rs if x[0]==-1]
    f=lambda a:round(sum(a)/len(a),4) if a else None
    return {"days":len(ds),"up_days":ds.count(1),"down_days":ds.count(-1),"flat_days":ds.count(0),
     "up_runs":len(u),"up_mean":f(u),"up_max":max(u) if u else None,
     "down_runs":len(dn),"down_mean":f(dn),"down_max":max(dn) if dn else None}
CELLS=[('전체',None),('상승장','상승장'),('횡보장','횡보장'),('하락장','하락장')]
def build(lo,hi):
    A={k:analyze(C[k],lo,hi) for k in C}
    out={};
    for k in C: out[k]={n:cell(*A[k],r) for n,r in CELLS}
    comb=([]+A['KOSPI'][0]+A['KOSDAQ'][0],A['KOSPI'][1]+A['KOSDAQ'][1],A['KOSPI'][2]+A['KOSDAQ'][2])
    out['합침']={n:cell(*comb,r) for n,r in CELLS}
    A['합침']=comb
    return out,A
main,Am=build('2026-06-05','2026-12-04')
var,_=build('2025-12-05','2026-12-04')
rng=np.random.default_rng(SEED)
boot={}
for k in ['KOSPI','KOSDAQ','합침']:
    runs=Am[k][2]
    for n,r in CELLS:
        rs=[x for x in runs if r is None or x[2]==r]
        u=np.array([x[1] for x in rs if x[0]==1],float); d=np.array([x[1] for x in rs if x[0]==-1],float)
        key=f"{k}|{n}"
        if len(u)<2 or len(d)<2:
            boot[key]={"up_lo":None,"up_hi":None,"down_lo":None,"down_hi":None,"up_gt_down":None};continue
        um=np.array([rng.choice(u,len(u)).mean() for _ in range(1000)])
        dm=np.array([rng.choice(d,len(d)).mean() for _ in range(1000)])
        boot[key]={"up_lo":float(np.percentile(um,2.5)),"up_hi":float(np.percentile(um,97.5)),
         "down_lo":float(np.percentile(dm,2.5)),"down_hi":float(np.percentile(dm,97.5)),"up_gt_down":float((um>dm).mean())}
def means(dirs):
    u=[];d=[];i=0;n=len(dirs)
    while i<n:
        if dirs[i]==0:i+=1;continue
        j=i
        while j+1<n and dirs[j+1]==dirs[i]:j+=1
        (u if dirs[i]==1 else d).append(j-i+1);i=j+1
    return (np.mean(u) if u else 0.0),(np.mean(d) if d else 0.0)
shuf={}
for k in ['KOSPI','KOSDAQ']:
    dirs=np.array(Am[k][0]);au,ad=means(list(dirs))
    U=[];D=[]
    for _ in range(1000):
        a,b=means(list(rng.permutation(dirs)));U.append(a);D.append(b)
    U=np.array(U);D=np.array(D)
    shuf[k]={"up_mean":float(U.mean()),"up_lo":float(np.percentile(U,2.5)),"up_hi":float(np.percentile(U,97.5)),
     "down_mean":float(D.mean()),"down_lo":float(np.percentile(D,2.5)),"down_hi":float(np.percentile(D,97.5)),
     "p_up_ge":float((U>=au-1e-12).mean()),"p_down_ge":float((D>=ad-1e-12).mean())}
res={"agent":10,"variant":"V10","seed":SEED,"main":main,"variant_result":var,"boot":boot,"shuffle":shuf,
 "note_ko":"최근 6개월 두 지수 모두 오름과 내림이 번갈아 나타났고 연속 상승과 연속 하락의 평균 길이는 비슷한 수준으로 나타났다."}
json.dump(res,open(B+'/out/a10.json','w'),ensure_ascii=False)
print(json.dumps(res,ensure_ascii=False))
