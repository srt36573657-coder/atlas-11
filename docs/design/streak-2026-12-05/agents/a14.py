import numpy as np, csv, json
D='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/streak/agents/'
rows=list(csv.DictReader(open(D+'closes.csv')))
dates=[r['date'] for r in rows]
cl={'KOSPI':np.array([float(r['kospi']) for r in rows]),'KOSDAQ':np.array([float(r['kosdaq']) for r in rows])}
idx=[i for i,d in enumerate(dates) if '2026-06-05'<=d<='2026-12-04']
assert len(idx)==125
SEED=1414
def analyze(c,lb,th):
    dirs=[];regs=[]
    for t in idx:
        dirs.append(1 if c[t]>c[t-1] else (-1 if c[t]<c[t-1] else 0))
        p=t-1; r=c[p]/c[p-lb]-1
        regs.append('상승장' if r>th else ('하락장' if r<-th else '횡보장'))
    return dirs,regs
def runs_of(dirs,regs):
    runs=[];i=0;n=len(dirs)
    while i<n:
        if dirs[i]==0: i+=1;continue
        j=i
        while j+1<n and dirs[j+1]==dirs[i]: j+=1
        runs.append((dirs[i],j-i+1,regs[i])); i=j+1
    return runs
def cell(dirs,regs,runs,reg):
    sel=[k for k in range(len(dirs)) if reg is None or regs[k]==reg]
    ud=sum(dirs[k]==1 for k in sel);dd=sum(dirs[k]==-1 for k in sel);fd=sum(dirs[k]==0 for k in sel)
    rr=[r for r in runs if reg is None or r[2]==reg]
    u=[r[1] for r in rr if r[0]==1];d=[r[1] for r in rr if r[0]==-1]
    return {"days":len(sel),"up_days":ud,"down_days":dd,"flat_days":fd,"up_runs":len(u),
     "up_mean":round(sum(u)/len(u),4) if u else None,"up_max":max(u) if u else None,
     "down_runs":len(d),"down_mean":round(sum(d)/len(d),4) if d else None,"down_max":max(d) if d else None}
CELLS=[("전체",None),("상승장","상승장"),("횡보장","횡보장"),("하락장","하락장")]
def build(lb,th):
    A={k:analyze(cl[k],lb,th) for k in cl}
    R={k:runs_of(*A[k]) for k in cl}
    out={}
    for k in cl:
        out[k]={n:cell(A[k][0],A[k][1],R[k],g) for n,g in CELLS}
    cd=A['KOSPI'][0]+A['KOSDAQ'][0];cr=A['KOSPI'][1]+A['KOSDAQ'][1]
    out['합침']={n:cell(cd,cr,R['KOSPI']+R['KOSDAQ'],g) for n,g in CELLS}
    return out,A,R
main,A,R=build(20,0.05)
var,_,_=build(10,0.03)
rng=np.random.default_rng(SEED)
boot={}
for name,rl in [('KOSPI',R['KOSPI']),('KOSDAQ',R['KOSDAQ']),('합침',R['KOSPI']+R['KOSDAQ'])]:
    for cn,g in CELLS:
        rr=[r for r in rl if g is None or r[2]==g]
        u=np.array([r[1] for r in rr if r[0]==1]);d=np.array([r[1] for r in rr if r[0]==-1])
        if len(u)<2 or len(d)<2:
            boot[f"{name}|{cn}"]={"up_lo":None,"up_hi":None,"down_lo":None,"down_hi":None,"up_gt_down":None};continue
        um=u[rng.integers(0,len(u),(1000,len(u)))].mean(1);dm=d[rng.integers(0,len(d),(1000,len(d)))].mean(1)
        boot[f"{name}|{cn}"]={"up_lo":float(np.percentile(um,2.5)),"up_hi":float(np.percentile(um,97.5)),
         "down_lo":float(np.percentile(dm,2.5)),"down_hi":float(np.percentile(dm,97.5)),"up_gt_down":float((um>dm).mean())}
def means(dirs):
    u=[];d=[];i=0;n=len(dirs)
    while i<n:
        if dirs[i]==0:i+=1;continue
        j=i
        while j+1<n and dirs[j+1]==dirs[i]:j+=1
        (u if dirs[i]==1 else d).append(j-i+1);i=j+1
    return (sum(u)/len(u) if u else 0.0),(sum(d)/len(d) if d else 0.0)
shuf={}
for k in cl:
    dirs=np.array(A[k][0]);au,ad=means(list(dirs))
    U=[];Dn=[]
    for _ in range(1000):
        a,b=means(list(rng.permutation(dirs)));U.append(a);Dn.append(b)
    U=np.array(U);Dn=np.array(Dn)
    shuf[k]={"up_mean":float(U.mean()),"up_lo":float(np.percentile(U,2.5)),"up_hi":float(np.percentile(U,97.5)),
     "down_mean":float(Dn.mean()),"down_lo":float(np.percentile(Dn,2.5)),"down_hi":float(np.percentile(Dn,97.5)),
     "p_up_ge":float((U>=au-1e-12).mean()),"p_down_ge":float((Dn>=ad-1e-12).mean())}
m=main['합침']['전체']
note="전체 기간에 오른 연속 구간의 평균 길이는 %s일, 내린 연속 구간은 %s일로 집계되었습니다."%(m['up_mean'],m['down_mean'])
res={"agent":14,"variant":"V04","seed":SEED,"main":main,"variant_result":var,"boot":boot,"shuffle":shuf,"note_ko":note}
json.dump(res,open(D+'out/a14.json','w'),ensure_ascii=False)
print(json.dumps(res,ensure_ascii=False))
