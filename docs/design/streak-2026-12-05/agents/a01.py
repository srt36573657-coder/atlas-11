import numpy as np, csv, json
D="/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/streak/agents/"
rows=list(csv.DictReader(open(D+"closes.csv")))
dates=[r["date"] for r in rows]
C={"KOSPI":np.array([float(r["kospi"]) for r in rows]),"KOSDAQ":np.array([float(r["kosdaq"]) for r in rows])}
w0=[i for i,d in enumerate(dates) if d>="2026-06-05"]
W=[i for i in w0 if dates[i]<="2026-12-04"]
assert len(W)==125
SEED=101
rng=np.random.default_rng(SEED)
def info(c,th):
    dirs=[];reg=[]
    for i in W:
        dirs.append(1 if c[i]>c[i-1] else (-1 if c[i]<c[i-1] else 0))
        r=c[i-1]/c[i-1-20]-1
        reg.append("상승장" if r>th else ("하락장" if r<-th else "횡보장"))
    return dirs,reg
def runs(dirs,reg):
    out=[];i=0;n=len(dirs)
    while i<n:
        if dirs[i]==0: i+=1;continue
        j=i
        while j+1<n and dirs[j+1]==dirs[i]: j+=1
        out.append((dirs[i],j-i+1,reg[i]));i=j+1
    return out
def cell(days_reg,dirs,rs,cellname):
    sel=[k for k in range(len(dirs)) if cellname=="전체" or days_reg[k]==cellname]
    ud=sum(dirs[k]==1 for k in sel);dd=sum(dirs[k]==-1 for k in sel);fd=sum(dirs[k]==0 for k in sel)
    rr=[r for r in rs if cellname=="전체" or r[2]==cellname]
    u=[r[1] for r in rr if r[0]==1];d=[r[1] for r in rr if r[0]==-1]
    f=lambda x:round(float(np.mean(x)),4) if x else None
    return {"days":len(sel),"up_days":ud,"down_days":dd,"flat_days":fd,"up_runs":len(u),"up_mean":f(u),"up_max":max(u) if u else None,"down_runs":len(d),"down_mean":f(d),"down_max":max(d) if d else None}
CELLS=["전체","상승장","횡보장","하락장"]
def table(th):
    I={};R={};Dr={};Rg={}
    for k in C:
        Dr[k],Rg[k]=info(C[k],th);R[k]=runs(Dr[k],Rg[k])
    res={}
    for k in C: res[k]={c:cell(Rg[k],Dr[k],R[k],c) for c in CELLS}
    dd=Dr["KOSPI"]+Dr["KOSDAQ"];rg=Rg["KOSPI"]+Rg["KOSDAQ"];rs=R["KOSPI"]+R["KOSDAQ"]
    res["합침"]={c:cell(rg,dd,rs,c) for c in CELLS}
    return res,R
main,Rm=table(0.05)
var,_=table(0.03)
pool=Rm["KOSPI"]+Rm["KOSDAQ"]
boot={}
for idx,rs in (("KOSPI",Rm["KOSPI"]),("KOSDAQ",Rm["KOSDAQ"]),("합침",pool)):
    for c in CELLS:
        rr=[r for r in rs if c=="전체" or r[2]==c]
        u=np.array([r[1] for r in rr if r[0]==1]);d=np.array([r[1] for r in rr if r[0]==-1])
        if len(u)<2 or len(d)<2:
            boot[f"{idx}|{c}"]={"up_lo":None,"up_hi":None,"down_lo":None,"down_hi":None,"up_gt_down":None};continue
        um=u[rng.integers(0,len(u),(1000,len(u)))].mean(1);dm=d[rng.integers(0,len(d),(1000,len(d)))].mean(1)
        boot[f"{idx}|{c}"]={"up_lo":float(np.percentile(um,2.5)),"up_hi":float(np.percentile(um,97.5)),"down_lo":float(np.percentile(dm,2.5)),"down_hi":float(np.percentile(dm,97.5)),"up_gt_down":float((um>dm).mean())}
def means(dirs):
    u=[];d=[];i=0;n=len(dirs)
    while i<n:
        if dirs[i]==0: i+=1;continue
        j=i
        while j+1<n and dirs[j+1]==dirs[i]: j+=1
        (u if dirs[i]==1 else d).append(j-i+1);i=j+1
    return (np.mean(u) if u else 0.0),(np.mean(d) if d else 0.0)
sh={}
for k in C:
    dirs,_=info(C[k],0.05);au,ad=means(dirs);a=np.array(dirs);U=[];Dn=[]
    for _ in range(1000):
        m=means(list(rng.permutation(a)));U.append(m[0]);Dn.append(m[1])
    U=np.array(U);Dn=np.array(Dn)
    sh[k]={"up_mean":float(U.mean()),"up_lo":float(np.percentile(U,2.5)),"up_hi":float(np.percentile(U,97.5)),"down_mean":float(Dn.mean()),"down_lo":float(np.percentile(Dn,2.5)),"down_hi":float(np.percentile(Dn,97.5)),"p_up_ge":float((U>=au-1e-12).mean()),"p_down_ge":float((Dn>=ad-1e-12).mean())}
a=main["합침"]["전체"]
note="전체 창에서 코스피와 코스닥의 연속 상승·하락 구간 평균 길이를 장 상태별로 나누어 센 기록입니다."
out={"agent":1,"variant":"V01","seed":SEED,"main":main,"variant_result":var,"boot":boot,"shuffle":sh,"note_ko":note}
json.dump(out,open(D+"out/a01.json","w"),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
