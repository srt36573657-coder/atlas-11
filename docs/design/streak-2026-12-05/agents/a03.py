import numpy as np, csv, json
B='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/streak/agents'
rows=list(csv.DictReader(open(B+'/closes.csv')))
dates=[r['date'] for r in rows]
data={'KOSPI':np.array([float(r['kospi']) for r in rows]),'KOSDAQ':np.array([float(r['kosdaq']) for r in rows])}
W0=[i for i,d in enumerate(dates) if '2026-06-05'<=d<='2026-12-04']
assert len(W0)==125
CN=['전체','상승장','횡보장','하락장']
def analyze(c,th):
    dirs=[];regs=[]
    for t in W0:
        dirs.append(1 if c[t]>c[t-1] else (-1 if c[t]<c[t-1] else 0))
        p=t-1; r=c[p]/c[p-20]-1
        regs.append('상승장' if r>th else ('하락장' if r<-th else '횡보장'))
    runs=[];i=0
    while i<125:
        if dirs[i]==0: i+=1;continue
        j=i
        while j+1<125 and dirs[j+1]==dirs[i]: j+=1
        runs.append((dirs[i],j-i+1,regs[i])); i=j+1
    return dirs,regs,runs
def cell(dirs,regs,runs,cn):
    idx=[k for k in range(125) if cn=='전체' or regs[k]==cn]
    rr=[r for r in runs if cn=='전체' or r[2]==cn]
    u=[r[1] for r in rr if r[0]==1]; d=[r[1] for r in rr if r[0]==-1]
    return {"days":len(idx),"up_days":sum(dirs[k]==1 for k in idx),"down_days":sum(dirs[k]==-1 for k in idx),"flat_days":sum(dirs[k]==0 for k in idx),
     "up_runs":len(u),"up_mean":round(sum(u)/len(u),4) if u else None,"up_max":max(u) if u else None,
     "down_runs":len(d),"down_mean":round(sum(d)/len(d),4) if d else None,"down_max":max(d) if d else None}
def table(th):
    A={k:analyze(v,th) for k,v in data.items()}
    A['합침']=(A['KOSPI'][0]+A['KOSDAQ'][0],A['KOSPI'][1]+A['KOSDAQ'][1],A['KOSPI'][2]+A['KOSDAQ'][2])
    # 합침 days: concatenated lists give sums; index k range differs -> handle
    out={}
    for k,(d,r,ru) in A.items():
        out[k]={}
        for cn in CN:
            idx=[q for q in range(len(d)) if cn=='전체' or r[q]==cn]
            rr=[x for x in ru if cn=='전체' or x[2]==cn]
            u=[x[1] for x in rr if x[0]==1]; dn=[x[1] for x in rr if x[0]==-1]
            out[k][cn]={"days":len(idx),"up_days":sum(d[q]==1 for q in idx),"down_days":sum(d[q]==-1 for q in idx),"flat_days":sum(d[q]==0 for q in idx),
             "up_runs":len(u),"up_mean":round(sum(u)/len(u),4) if u else None,"up_max":max(u) if u else None,
             "down_runs":len(dn),"down_mean":round(sum(dn)/len(dn),4) if dn else None,"down_max":max(dn) if dn else None}
    return out,A
main,A=table(0.05); var,_=table(0.10)
rng=np.random.default_rng(303)
boot={}
for k,(d,r,ru) in A.items():
    for cn in CN:
        rr=[x for x in ru if cn=='전체' or x[2]==cn]
        u=np.array([x[1] for x in rr if x[0]==1]); dn=np.array([x[1] for x in rr if x[0]==-1])
        key=f"{k}|{cn}"
        if len(u)<2 or len(dn)<2:
            boot[key]={"up_lo":None,"up_hi":None,"down_lo":None,"down_hi":None,"up_gt_down":None};continue
        um=np.array([rng.choice(u,len(u)).mean() for _ in range(1000)])
        dm=np.array([rng.choice(dn,len(dn)).mean() for _ in range(1000)])
        boot[key]={"up_lo":float(np.percentile(um,2.5)),"up_hi":float(np.percentile(um,97.5)),"down_lo":float(np.percentile(dm,2.5)),"down_hi":float(np.percentile(dm,97.5)),"up_gt_down":float((um>dm).mean())}
def means(d):
    u=[];dn=[];i=0;n=len(d)
    while i<n:
        if d[i]==0:i+=1;continue
        j=i
        while j+1<n and d[j+1]==d[i]:j+=1
        (u if d[i]==1 else dn).append(j-i+1);i=j+1
    return (np.mean(u) if u else 0.0),(np.mean(dn) if dn else 0.0)
sh={}
for k in ['KOSPI','KOSDAQ']:
    d=np.array(A[k][0]);au,ad=means(d)
    U=[];D=[]
    for _ in range(1000):
        a,b=means(rng.permutation(d));U.append(a);D.append(b)
    U=np.array(U);D=np.array(D)
    sh[k]={"up_mean":float(U.mean()),"up_lo":float(np.percentile(U,2.5)),"up_hi":float(np.percentile(U,97.5)),"down_mean":float(D.mean()),"down_lo":float(np.percentile(D,2.5)),"down_hi":float(np.percentile(D,97.5)),"p_up_ge":float((U>=au-1e-12).mean()),"p_down_ge":float((D>=ad-1e-12).mean())}
res={"agent":3,"variant":"V03","seed":303,"main":main,"variant_result":var,"boot":boot,"shuffle":sh,
"note_ko":"최근 125거래일 동안 코스피와 코스닥의 연속 상승·하락 구간 길이를 장세별로 센 표입니다."}
json.dump(res,open(B+'/out/a03.json','w'),ensure_ascii=False)
print(json.dumps(res,ensure_ascii=False))
