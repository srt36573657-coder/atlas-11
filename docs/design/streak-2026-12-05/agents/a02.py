import csv, json, numpy as np
B="/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/streak/agents"
rows=list(csv.DictReader(open(B+"/closes.csv")))
dates=[r["date"] for r in rows]
C={"KOSPI":[float(r["kospi"]) for r in rows],"KOSDAQ":[float(r["kosdaq"]) for r in rows]}
W=[i for i,d in enumerate(dates) if "2026-06-05"<=d<="2026-12-04"]
assert len(W)==125
SEED=202
CELLS=["전체","상승장","횡보장","하락장"]
def dirs(c): return [ (1 if c[t]>c[t-1] else -1 if c[t]<c[t-1] else 0) for t in W]
def regs(c,th):
    out=[]
    for t in W:
        p=t-1; r=c[p]/c[p-20]-1
        out.append("상승장" if r>th else "하락장" if r<-th else "횡보장")
    return out
def runs(d,rg):
    res=[]; i=0; n=len(d)
    while i<n:
        if d[i]==0: i+=1; continue
        j=i
        while j+1<n and d[j+1]==d[i]: j+=1
        res.append((d[i],j-i+1,rg[i])); i=j+1
    return res
def cell(d,rg,rs,reg):
    idx=[k for k in range(len(d)) if reg is None or rg[k]==reg]
    dd=[d[k] for k in idx]
    r=[x for x in rs if reg is None or x[2]==reg]
    u=[x[1] for x in r if x[0]==1]; w=[x[1] for x in r if x[0]==-1]
    f=lambda a:round(sum(a)/len(a),4) if a else None
    return {"days":len(dd),"up_days":dd.count(1),"down_days":dd.count(-1),"flat_days":dd.count(0),
      "up_runs":len(u),"up_mean":f(u),"up_max":max(u) if u else None,
      "down_runs":len(w),"down_mean":f(w),"down_max":max(w) if w else None}
def table(th):
    D={};R={};RS={}
    for k in C:
        D[k]=dirs(C[k]);R[k]=regs(C[k],th);RS[k]=runs(D[k],R[k])
    D["합침"]=D["KOSPI"]+D["KOSDAQ"];R["합침"]=R["KOSPI"]+R["KOSDAQ"];RS["합침"]=RS["KOSPI"]+RS["KOSDAQ"]
    return {k:{c:cell(D[k],R[k],RS[k],None if c=="전체" else c) for c in CELLS} for k in D},RS
main,RS=table(0.05)
var,_=table(0.07)
rng=np.random.default_rng(SEED)
boot={}
for k in ["KOSPI","KOSDAQ","합침"]:
    for c in CELLS:
        r=[x for x in RS[k] if c=="전체" or x[2]==c]
        u=np.array([x[1] for x in r if x[0]==1]);w=np.array([x[1] for x in r if x[0]==-1])
        if len(u)<2 or len(w)<2:
            boot[f"{k}|{c}"]={"up_lo":None,"up_hi":None,"down_lo":None,"down_hi":None,"up_gt_down":None};continue
        um=rng.choice(u,(1000,len(u))).mean(1);dm=rng.choice(w,(1000,len(w))).mean(1)
        boot[f"{k}|{c}"]={"up_lo":float(np.percentile(um,2.5)),"up_hi":float(np.percentile(um,97.5)),
          "down_lo":float(np.percentile(dm,2.5)),"down_hi":float(np.percentile(dm,97.5)),"up_gt_down":float((um>dm).mean())}
shuf={}
for k in C:
    d=np.array(dirs(C[k]));act=main[k]["전체"]
    U=[];Dn=[]
    for _ in range(1000):
        p=rng.permutation(d); rr=runs(list(p),["x"]*len(p))
        u=[x[1] for x in rr if x[0]==1];w=[x[1] for x in rr if x[0]==-1]
        U.append(np.mean(u) if u else 0);Dn.append(np.mean(w) if w else 0)
    U=np.array(U);Dn=np.array(Dn)
    shuf[k]={"up_mean":float(U.mean()),"up_lo":float(np.percentile(U,2.5)),"up_hi":float(np.percentile(U,97.5)),
      "down_mean":float(Dn.mean()),"down_lo":float(np.percentile(Dn,2.5)),"down_hi":float(np.percentile(Dn,97.5)),
      "p_up_ge":float((U>=act["up_mean"]-1e-9).mean()),"p_down_ge":float((Dn>=act["down_mean"]-1e-9).mean())}
a=main["합침"]["전체"]
out={"agent":2,"variant":"V02","seed":SEED,"main":main,"variant_result":var,"boot":boot,"shuffle":shuf,
 "note_ko":f"최근 125거래일 합침 기준 상승 연속 평균 {a['up_mean']}일, 하락 연속 평균 {a['down_mean']}일로 나타났다."}
json.dump(out,open(B+"/out/a02.json","w"),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
