import csv, json, numpy as np
B='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/streak/agents/'
rows=list(csv.DictReader(open(B+'closes.csv')))
dates=[r['date'] for r in rows]
C={'KOSPI':np.array([float(r['kospi']) for r in rows]),'KOSDAQ':np.array([float(r['kosdaq']) for r in rows])}
idx=[i for i,d in enumerate(dates) if '2026-06-05'<=d<='2026-12-04']
assert len(idx)==125
SEED=1313
def info(c,thr):
    dirs=[];regs=[]
    for t in idx:
        p=t-1
        dirs.append(1 if c[t]>c[p] else (-1 if c[t]<c[p] else 0))
        r=c[p]/c[p-20]-1
        regs.append('상승장' if r>thr else ('하락장' if r<-thr else '횡보장'))
    return dirs,regs
def runs(dirs,regs):
    out=[];i=0;n=len(dirs)
    while i<n:
        if dirs[i]==0: i+=1;continue
        j=i
        while j+1<n and dirs[j+1]==dirs[i]: j+=1
        out.append((dirs[i],j-i+1,regs[i])); i=j+1
    return out
def cell(dirs,regs,rs,reg):
    sel=[k for k in range(len(dirs)) if reg=='전체' or regs[k]==reg]
    ds=[dirs[k] for k in sel]
    rr=[r for r in rs if reg=='전체' or r[2]==reg]
    u=[r[1] for r in rr if r[0]==1]; d=[r[1] for r in rr if r[0]==-1]
    f=lambda x:round(sum(x)/len(x),4) if x else None
    return {"days":len(ds),"up_days":ds.count(1),"down_days":ds.count(-1),"flat_days":ds.count(0),
     "up_runs":len(u),"up_mean":f(u),"up_max":max(u) if u else None,
     "down_runs":len(d),"down_mean":f(d),"down_max":max(d) if d else None}
CELLS=['전체','상승장','횡보장','하락장']
def table(thr):
    res={};raw={}
    for k in C:
        dirs,regs=info(C[k],thr);rs=runs(dirs,regs);raw[k]=(dirs,regs,rs)
        res[k]={c:cell(dirs,regs,rs,c) for c in CELLS}
    dirs=raw['KOSPI'][0]+raw['KOSDAQ'][0];regs=raw['KOSPI'][1]+raw['KOSDAQ'][1];rs=raw['KOSPI'][2]+raw['KOSDAQ'][2]
    res['합침']={c:cell(dirs,regs,rs,c) for c in CELLS}
    raw['합침']=(dirs,regs,rs)
    return res,raw
main,raw=table(0.05)
var,_=table(0.10)
rng=np.random.default_rng(SEED)
boot={}
for k in ['KOSPI','KOSDAQ','합침']:
    rs=raw[k][2]
    for c in CELLS:
        rr=[r for r in rs if c=='전체' or r[2]==c]
        u=np.array([r[1] for r in rr if r[0]==1]);d=np.array([r[1] for r in rr if r[0]==-1])
        if len(u)<2 or len(d)<2:
            boot[f"{k}|{c}"]={"up_lo":None,"up_hi":None,"down_lo":None,"down_hi":None,"up_gt_down":None};continue
        um=np.array([rng.choice(u,len(u)).mean() for _ in range(1000)])
        dm=np.array([rng.choice(d,len(d)).mean() for _ in range(1000)])
        boot[f"{k}|{c}"]={"up_lo":float(np.percentile(um,2.5)),"up_hi":float(np.percentile(um,97.5)),
          "down_lo":float(np.percentile(dm,2.5)),"down_hi":float(np.percentile(dm,97.5)),"up_gt_down":float((um>dm).mean())}
def means(dirs):
    rs=runs(dirs,['x']*len(dirs))
    u=[r[1] for r in rs if r[0]==1];d=[r[1] for r in rs if r[0]==-1]
    return (sum(u)/len(u) if u else 0),(sum(d)/len(d) if d else 0)
shuf={}
for k in ['KOSPI','KOSDAQ']:
    dirs=np.array(raw[k][0]);au,ad=means(list(dirs))
    U=[];D=[]
    for _ in range(1000):
        u,d=means(list(rng.permutation(dirs)));U.append(u);D.append(d)
    U=np.array(U);D=np.array(D)
    shuf[k]={"up_mean":float(U.mean()),"up_lo":float(np.percentile(U,2.5)),"up_hi":float(np.percentile(U,97.5)),
      "down_mean":float(D.mean()),"down_lo":float(np.percentile(D,2.5)),"down_hi":float(np.percentile(D,97.5)),
      "p_up_ge":float((U>=au-1e-12).mean()),"p_down_ge":float((D>=ad-1e-12).mean())}
w=main['합침']['전체']
out={"agent":13,"variant":"V03","seed":SEED,"main":main,"variant_result":var,"boot":boot,"shuffle":shuf,
 "note_ko":"최근 125거래일 동안 코스피와 코스닥의 연속 상승·하락 구간 평균 길이를 장 구분별로 나란히 센 기록입니다."}
json.dump(out,open(B+'out/a13.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
