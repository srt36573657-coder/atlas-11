import csv, json, numpy as np
B='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/streak/agents/'
rows=list(csv.DictReader(open(B+'closes.csv')))
dates=[r['date'] for r in rows]
C={'KOSPI':np.array([float(r['kospi']) for r in rows]),'KOSDAQ':np.array([float(r['kosdaq']) for r in rows])}
widx=[i for i,d in enumerate(dates) if '2026-06-05'<=d<='2026-12-04']
assert len(widx)==125
SEED=12012
rng=np.random.default_rng(SEED)
def analyze(c,thr):
    dirs=[];regs=[]
    for t in widx:
        dirs.append(1 if c[t]>c[t-1] else (-1 if c[t]<c[t-1] else 0))
        p=t-1; r=c[p]/c[p-20]-1
        regs.append('상승장' if r>thr else ('하락장' if r<-thr else '횡보장'))
    runs=[]  # (dir,len,regime of first)
    i=0;n=len(dirs)
    while i<n:
        if dirs[i]==0: i+=1; continue
        j=i
        while j+1<n and dirs[j+1]==dirs[i]: j+=1
        runs.append((dirs[i],j-i+1,regs[i])); i=j+1
    return dirs,regs,runs
def cell(dirs,regs,runs,reg):
    idx=[k for k in range(len(dirs)) if reg=='전체' or regs[k]==reg]
    rr=[r for r in runs if reg=='전체' or r[2]==reg]
    u=[r[1] for r in rr if r[0]==1]; d=[r[1] for r in rr if r[0]==-1]
    return {"days":len(idx),"up_days":sum(dirs[k]==1 for k in idx),"down_days":sum(dirs[k]==-1 for k in idx),"flat_days":sum(dirs[k]==0 for k in idx),
     "up_runs":len(u),"up_mean":round(sum(u)/len(u),4) if u else None,"up_max":max(u) if u else None,
     "down_runs":len(d),"down_mean":round(sum(d)/len(d),4) if d else None,"down_max":max(d) if d else None}, u, d
REGS=['전체','상승장','횡보장','하락장']
def table(thr):
    A={k:analyze(C[k],thr) for k in C}
    out={};pools={}
    for k in C:
        out[k]={};pools[k]={}
        for g in REGS:
            c,u,d=cell(*A[k],g); out[k][g]=c; pools[(k,g)]=(u,d)
    out['합침']={}
    for g in REGS:
        a=cell(*A['KOSPI'],g); b=cell(*A['KOSDAQ'],g)
        ca,cb=a[0],b[0]
        u=a[1]+b[1]; d=a[2]+b[2]
        out['합침'][g]={"days":ca['days']+cb['days'],"up_days":ca['up_days']+cb['up_days'],"down_days":ca['down_days']+cb['down_days'],"flat_days":ca['flat_days']+cb['flat_days'],
         "up_runs":len(u),"up_mean":round(sum(u)/len(u),4) if u else None,"up_max":max(u) if u else None,
         "down_runs":len(d),"down_mean":round(sum(d)/len(d),4) if d else None,"down_max":max(d) if d else None}
        pools[('합침',g)]=(u,d)
    return out,pools,A
main,pools,A=table(0.05)
var,_,_=table(0.07)
boot={}
for k in ['KOSPI','KOSDAQ','합침']:
    for g in REGS:
        u,d=pools[(k,g)]
        key=f"{k}|{g}"
        if len(u)<2 or len(d)<2:
            boot[key]={"up_lo":None,"up_hi":None,"down_lo":None,"down_hi":None,"up_gt_down":None}; continue
        u=np.array(u);d=np.array(d)
        um=u[rng.integers(0,len(u),(1000,len(u)))].mean(1)
        dm=d[rng.integers(0,len(d),(1000,len(d)))].mean(1)
        boot[key]={"up_lo":float(np.percentile(um,2.5)),"up_hi":float(np.percentile(um,97.5)),"down_lo":float(np.percentile(dm,2.5)),"down_hi":float(np.percentile(dm,97.5)),"up_gt_down":float((um>dm).mean())}
def rl(dirs):
    u=[];d=[];i=0;n=len(dirs)
    while i<n:
        if dirs[i]==0: i+=1;continue
        j=i
        while j+1<n and dirs[j+1]==dirs[i]: j+=1
        (u if dirs[i]==1 else d).append(j-i+1); i=j+1
    return (np.mean(u) if u else 0.0),(np.mean(d) if d else 0.0)
shuf={}
for k in ['KOSPI','KOSDAQ']:
    dirs=np.array(A[k][0]); au,ad=rl(list(dirs))
    U=[];D=[]
    for _ in range(1000):
        p=rng.permutation(dirs); a,b=rl(list(p)); U.append(a);D.append(b)
    U=np.array(U);D=np.array(D)
    shuf[k]={"up_mean":float(U.mean()),"up_lo":float(np.percentile(U,2.5)),"up_hi":float(np.percentile(U,97.5)),"down_mean":float(D.mean()),"down_lo":float(np.percentile(D,2.5)),"down_hi":float(np.percentile(D,97.5)),
      "p_up_ge":float((U>=au-1e-12).mean()),"p_down_ge":float((D>=ad-1e-12).mean())}
res={"agent":12,"variant":"V02","seed":SEED,"main":main,"variant_result":var,"boot":boot,"shuffle":shuf,
 "note_ko":"최근 125거래일 동안 코스피와 코스닥의 오름·내림 연속 길이를 장 상태별로 세어 나란히 보여 준 표입니다."}
json.dump(res,open(B+'out/a12.json','w'),ensure_ascii=False)
print(json.dumps(res,ensure_ascii=False))
