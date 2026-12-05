import csv, json, numpy as np
B="/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/streak/agents"
rows=list(csv.DictReader(open(B+"/closes.csv")))
dates=[r["date"] for r in rows]
C={"KOSPI":[float(r["kospi"]) for r in rows],"KOSDAQ":[float(r["kosdaq"]) for r in rows]}
wi=[i for i,d in enumerate(dates) if "2026-06-05"<=d<="2026-12-04"]
assert len(wi)==125
def dirs(c): return [1 if c[i]>c[i-1] else (-1 if c[i]<c[i-1] else 0) for i in wi]
def regs(c,n,th):
    out=[]
    for i in wi:
        p=i-1; r=c[p]/c[p-n]-1
        out.append("상승장" if r>th else ("하락장" if r<-th else "횡보장"))
    return out
def runs(d,rg):
    res=[];k=0
    while k<len(d):
        if d[k]==0: k+=1; continue
        j=k
        while j+1<len(d) and d[j+1]==d[k]: j+=1
        res.append((d[k],j-k+1,rg[k])); k=j+1
    return res
def cell(d,rg,rs,reg):
    idx=[k for k in range(len(d)) if reg is None or rg[k]==reg]
    sel=[r for r in rs if reg is None or r[2]==reg]
    u=[r[1] for r in sel if r[0]==1]; w=[r[1] for r in sel if r[0]==-1]
    return {"days":len(idx),"up_days":sum(d[k]==1 for k in idx),"down_days":sum(d[k]==-1 for k in idx),"flat_days":sum(d[k]==0 for k in idx),
     "up_runs":len(u),"up_mean":round(sum(u)/len(u),4) if u else None,"up_max":max(u) if u else None,
     "down_runs":len(w),"down_mean":round(sum(w)/len(w),4) if w else None,"down_max":max(w) if w else None}
REGS=[None,"상승장","횡보장","하락장"]; NM=["전체","상승장","횡보장","하락장"]
def table(n,th):
    D={};R={};RS={}
    for k in C: D[k]=dirs(C[k]); R[k]=regs(C[k],n,th); RS[k]=runs(D[k],R[k])
    D["합침"]=D["KOSPI"]+D["KOSDAQ"]; R["합침"]=R["KOSPI"]+R["KOSDAQ"]; RS["합침"]=RS["KOSPI"]+RS["KOSDAQ"]
    T={k:{nm:cell(D[k],R[k],RS[k],g) for nm,g in zip(NM,REGS)} for k in D}
    return T,RS
main,RS=table(20,0.05)
var,_=table(60,0.10)
SEED=5; rng=np.random.default_rng(SEED)
boot={}
for k in ["KOSPI","KOSDAQ","합침"]:
    for nm,g in zip(NM,REGS):
        sel=[r for r in RS[k] if g is None or r[2]==g]
        u=np.array([r[1] for r in sel if r[0]==1]);w=np.array([r[1] for r in sel if r[0]==-1])
        e={"up_lo":None,"up_hi":None,"down_lo":None,"down_hi":None,"up_gt_down":None}
        if len(u)>=2 and len(w)>=2:
            um=u[rng.integers(0,len(u),(1000,len(u)))].mean(1); dm=w[rng.integers(0,len(w),(1000,len(w)))].mean(1)
            e={"up_lo":float(np.percentile(um,2.5)),"up_hi":float(np.percentile(um,97.5)),"down_lo":float(np.percentile(dm,2.5)),"down_hi":float(np.percentile(dm,97.5)),"up_gt_down":float((um>dm).mean())}
        elif len(u)>=2 or len(w)>=2:
            if len(u)>=2:
                um=u[rng.integers(0,len(u),(1000,len(u)))].mean(1); e["up_lo"],e["up_hi"]=float(np.percentile(um,2.5)),float(np.percentile(um,97.5))
            else:
                dm=w[rng.integers(0,len(w),(1000,len(w)))].mean(1); e["down_lo"],e["down_hi"]=float(np.percentile(dm,2.5)),float(np.percentile(dm,97.5))
        boot[f"{k}|{nm}"]=e
def means(d):
    rs=runs(d,["x"]*len(d)); u=[r[1] for r in rs if r[0]==1]; w=[r[1] for r in rs if r[0]==-1]
    return (sum(u)/len(u) if u else 0.0),(sum(w)/len(w) if w else 0.0)
shuf={}
for k in C:
    d=np.array(dirs(C[k])); au,aw=means(list(d))
    U=[];W=[]
    for _ in range(1000):
        p=rng.permutation(d); a,b=means(list(p)); U.append(a);W.append(b)
    U=np.array(U);W=np.array(W)
    shuf[k]={"up_mean":float(U.mean()),"up_lo":float(np.percentile(U,2.5)),"up_hi":float(np.percentile(U,97.5)),
     "down_mean":float(W.mean()),"down_lo":float(np.percentile(W,2.5)),"down_hi":float(np.percentile(W,97.5)),
     "p_up_ge":float((U>=au-1e-12).mean()),"p_down_ge":float((W>=aw-1e-12).mean())}
k=main["합침"]["전체"]
out={"agent":5,"variant":"V05","seed":SEED,"main":main,"variant_result":var,"boot":boot,"shuffle":shuf,
"note_ko":f"합침 전체에서 상승 연속 평균은 {k['up_mean']}일, 하락 연속 평균은 {k['down_mean']}일로 관측되었습니다."}
json.dump(out,open(B+"/out/a05.json","w"),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
