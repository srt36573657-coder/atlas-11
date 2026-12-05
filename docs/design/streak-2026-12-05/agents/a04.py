import csv, json, numpy as np
B="/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/streak/agents"
rows=list(csv.DictReader(open(B+"/closes.csv")))
dates=[r["date"] for r in rows]
C={"KOSPI":np.array([float(r["kospi"]) for r in rows]),"KOSDAQ":np.array([float(r["kosdaq"]) for r in rows])}
widx=[i for i,d in enumerate(dates) if "2026-06-05"<=d<="2026-12-04"]
assert len(widx)==125
SEED=4004
def dirs(c):
    return [ (1 if c[i]>c[i-1] else -1 if c[i]<c[i-1] else 0) for i in widx]
def regs(c,n,th):
    out=[]
    for i in widx:
        p=i-1; r=c[p]/c[p-n]-1
        out.append("상승장" if r>th else "하락장" if r<-th else "횡보장")
    return out
def runs(d):
    rs=[];k=0
    while k<len(d):
        if d[k]==0: k+=1; continue
        j=k
        while j+1<len(d) and d[j+1]==d[k]: j+=1
        rs.append((d[k],j-k+1,k)); k=j+1
    return rs
def cell(parts,cellname):
    # parts: list of (dirs,regs,runs)
    days=up=dn=fl=0; U=[];D=[]
    for d,rg,rs in parts:
        for t in range(len(d)):
            if cellname=="전체" or rg[t]==cellname:
                days+=1; up+=d[t]==1; dn+=d[t]==-1; fl+=d[t]==0
        for dr,L,s in rs:
            if cellname=="전체" or rg[s]==cellname:
                (U if dr==1 else D).append(L)
    return dict(days=days,up_days=int(up),down_days=int(dn),flat_days=int(fl),up_runs=len(U),
      up_mean=round(sum(U)/len(U),4) if U else None,up_max=max(U) if U else None,
      down_runs=len(D),down_mean=round(sum(D)/len(D),4) if D else None,down_max=max(D) if D else None),U,D
CN=["전체","상승장","횡보장","하락장"]
def build(n,th):
    P={}
    for k in C:
        d=dirs(C[k]);P[k]=(d,regs(C[k],n,th),runs(d))
    res={};pools={}
    for name,parts in [("KOSPI",[P["KOSPI"]]),("KOSDAQ",[P["KOSDAQ"]]),("합침",[P["KOSPI"],P["KOSDAQ"]])]:
        res[name]={};
        for c in CN:
            cl,U,D=cell(parts,c);res[name][c]=cl;pools[(name,c)]=(U,D)
    return res,pools
main,pools=build(20,0.05)
var,_=build(10,0.03)
rng=np.random.default_rng(SEED)
boot={}
for (name,c),(U,D) in pools.items():
    key=f"{name}|{c}"
    if len(U)<2 or len(D)<2:
        boot[key]=dict(up_lo=None,up_hi=None,down_lo=None,down_hi=None,up_gt_down=None);continue
    U=np.array(U);D=np.array(D)
    um=np.array([rng.choice(U,len(U)).mean() for _ in range(1000)])
    dm=np.array([rng.choice(D,len(D)).mean() for _ in range(1000)])
    boot[key]=dict(up_lo=float(np.percentile(um,2.5)),up_hi=float(np.percentile(um,97.5)),
      down_lo=float(np.percentile(dm,2.5)),down_hi=float(np.percentile(dm,97.5)),up_gt_down=float((um>dm).mean()))
def means(d):
    rs=runs(list(d));u=[L for x,L,_ in rs if x==1];w=[L for x,L,_ in rs if x==-1]
    return (np.mean(u) if u else 0.0),(np.mean(w) if w else 0.0)
shuf={}
for k in C:
    d=np.array(dirs(C[k]));au,ad=means(d)
    U=[];D=[]
    for _ in range(1000):
        a,b=means(rng.permutation(d));U.append(a);D.append(b)
    U=np.array(U);D=np.array(D)
    shuf[k]=dict(up_mean=float(U.mean()),up_lo=float(np.percentile(U,2.5)),up_hi=float(np.percentile(U,97.5)),
      down_mean=float(D.mean()),down_lo=float(np.percentile(D,2.5)),down_hi=float(np.percentile(D,97.5)),
      p_up_ge=float((U>=au-1e-12).mean()),p_down_ge=float((D>=ad-1e-12).mean()))
m=main["합침"]["전체"]
out=dict(agent=4,variant="V04",seed=SEED,main=main,variant_result=var,boot=boot,shuffle=shuf,
 note_ko=f"합침 기준 최근 125거래일에서 상승 연속은 평균 {m['up_mean']}일, 하락 연속은 평균 {m['down_mean']}일이었습니다.")
json.dump(out,open(B+"/out/a04.json","w"),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
