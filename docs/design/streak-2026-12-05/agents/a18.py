import csv, json, numpy as np
B='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/streak/agents'
rows=list(csv.DictReader(open(B+'/closes.csv')))
dates=[r['date'] for r in rows]
C={'KOSPI':np.array([float(r['kospi']) for r in rows]),'KOSDAQ':np.array([float(r['kosdaq']) for r in rows])}
idx=[i for i,d in enumerate(dates) if '2026-06-05'<=d<='2026-12-04']
assert len(idx)==125
SEED=1818
def analyze(c):
    dirs=[];regs=[]
    for t in idx:
        dirs.append(1 if c[t]>c[t-1] else (-1 if c[t]<c[t-1] else 0))
        p=t-1; r=c[p]/c[p-20]-1
        regs.append('상승장' if r>0.05 else ('하락장' if r<-0.05 else '횡보장'))
    return dirs,regs
def runs(dirs):
    out=[];i=0;n=len(dirs)
    while i<n:
        if dirs[i]==0: i+=1;continue
        j=i
        while j+1<n and dirs[j+1]==dirs[i]: j+=1
        out.append((dirs[i],j-i+1,i,j)); i=j+1
    return out
CELLS=['전체','상승장','횡보장','하락장']
def cell(days_regs,dirs,rl,cname):
    sel=[k for k in range(len(dirs)) if cname=='전체' or days_regs[k]==cname]
    d=[dirs[k] for k in sel]
    cr=[r for r in rl if cname=='전체' or days_regs[r[2]]==cname]
    return sel,d,cr
def mk(days,ds,rl):
    u=[r[1] for r in rl if r[0]==1];dn=[r[1] for r in rl if r[0]==-1]
    return {"days":days,"up_days":ds.count(1),"down_days":ds.count(-1),"flat_days":ds.count(0),
     "up_runs":len(u),"up_mean":round(sum(u)/len(u),4) if u else None,"up_max":max(u) if u else None,
     "down_runs":len(dn),"down_mean":round(sum(dn)/len(dn),4) if dn else None,"down_max":max(dn) if dn else None}
A={k:analyze(C[k]) for k in C}
def build(edge):
    res={};store={}
    for k in C:
        dirs,regs=A[k];rl=runs(dirs)
        if edge: rl=[r for r in rl if r[2]!=0 and r[3]!=len(dirs)-1]
        store[k]=(dirs,regs,rl)
    store['합침']=None
    for name in ['KOSPI','KOSDAQ','합침']:
        res[name]={}
        for cn in CELLS:
            if name=='합침':
                ds=[];rr=[];n=0
                for k in C:
                    dirs,regs,rl=store[k];sel,d,cr=cell(regs,dirs,rl,cn);ds+=d;rr+=cr
                res[name][cn]=mk(len(ds),ds,rr)
            else:
                dirs,regs,rl=store[name];sel,d,cr=cell(regs,dirs,rl,cn)
                res[name][cn]=mk(len(d),d,cr)
    return res,store
main,ms=build(False)
var,_=build(True)
rng=np.random.default_rng(SEED)
def lens(ms,name,cn):
    if name=='합침':
        u=[];d=[]
        for k in C:
            a,b=lens(ms,k,cn);u+=a;d+=b
        return u,d
    dirs,regs,rl=ms[name];_,_,cr=cell(regs,dirs,rl,cn)
    return [r[1] for r in cr if r[0]==1],[r[1] for r in cr if r[0]==-1]
boot={}
for name in ['KOSPI','KOSDAQ','합침']:
    for cn in CELLS:
        u,d=lens(ms,name,cn)
        if len(u)<2 or len(d)<2:
            boot[f"{name}|{cn}"]={"up_lo":None,"up_hi":None,"down_lo":None,"down_hi":None,"up_gt_down":None};continue
        u=np.array(u);d=np.array(d)
        um=np.array([rng.choice(u,len(u)).mean() for _ in range(1000)])
        dm=np.array([rng.choice(d,len(d)).mean() for _ in range(1000)])
        boot[f"{name}|{cn}"]={"up_lo":float(np.percentile(um,2.5)),"up_hi":float(np.percentile(um,97.5)),
          "down_lo":float(np.percentile(dm,2.5)),"down_hi":float(np.percentile(dm,97.5)),"up_gt_down":float((um>dm).mean())}
def mr(dirs):
    rl=runs(dirs);u=[r[1] for r in rl if r[0]==1];d=[r[1] for r in rl if r[0]==-1]
    return (np.mean(u) if u else 0.0),(np.mean(d) if d else 0.0)
shuf={}
for k in C:
    dirs=np.array(A[k][0]);au,ad=mr(list(dirs));U=[];D=[]
    for _ in range(1000):
        a,b=mr(list(rng.permutation(dirs)));U.append(a);D.append(b)
    U=np.array(U);D=np.array(D)
    shuf[k]={"up_mean":float(U.mean()),"up_lo":float(np.percentile(U,2.5)),"up_hi":float(np.percentile(U,97.5)),
     "down_mean":float(D.mean()),"down_lo":float(np.percentile(D,2.5)),"down_hi":float(np.percentile(D,97.5)),
     "p_up_ge":float((U>=au-1e-12).mean()),"p_down_ge":float((D>=ad-1e-12).mean())}
out={"agent":18,"variant":"V08","seed":SEED,"main":main,"variant_result":var,"boot":boot,"shuffle":shuf,
 "note_ko":"최근 125거래일 동안 두 지수의 상승·하락 연속 일수를 장세별로 세어 정리한 표입니다."}
json.dump(out,open(B+'/out/a18.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
