import csv, json, numpy as np
B='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/streak/agents'
rows=list(csv.DictReader(open(B+'/closes.csv')))
dates=[r['date'] for r in rows]
C={'KOSPI':np.array([float(r['kospi']) for r in rows]),'KOSDAQ':np.array([float(r['kosdaq']) for r in rows])}
win=[i for i,d in enumerate(dates) if '2026-06-05'<=d<='2026-12-04']
assert len(win)==125
SEED=1717
def analyze(c,own):
    dirs=[];reg=[]
    for t in win:
        dirs.append(1 if c[t]>c[t-1] else (-1 if c[t]<c[t-1] else 0))
        p=t if own else t-1
        r=c[p]/c[p-20]-1
        reg.append('상승장' if r>0.05 else ('하락장' if r<-0.05 else '횡보장'))
    return dirs,reg
def runs(dirs):
    out=[];i=0;n=len(dirs)
    while i<n:
        if dirs[i]==0: i+=1;continue
        j=i
        while j+1<n and dirs[j+1]==dirs[i]: j+=1
        out.append((dirs[i],j-i+1,i));i=j+1
    return out
def cell(dirs,reg,rs,r):
    idx=[k for k in range(len(dirs)) if r=='전체' or reg[k]==r]
    sel=[x for x in rs if r=='전체' or reg[x[2]]==r]
    u=[x[1] for x in sel if x[0]==1];d=[x[1] for x in sel if x[0]==-1]
    return {"days":len(idx),"up_days":sum(dirs[k]==1 for k in idx),"down_days":sum(dirs[k]==-1 for k in idx),"flat_days":sum(dirs[k]==0 for k in idx),
     "up_runs":len(u),"up_mean":round(sum(u)/len(u),4) if u else None,"up_max":max(u) if u else None,
     "down_runs":len(d),"down_mean":round(sum(d)/len(d),4) if d else None,"down_max":max(d) if d else None},u,d
CELLS=['전체','상승장','횡보장','하락장']
def build(own):
    res={};data={}
    for k in C:
        dirs,reg=analyze(C[k],own);rs=runs(dirs);data[k]=(dirs,reg,rs)
    for k in list(C):
        dirs,reg,rs=data[k];res[k]={};
        for r in CELLS: res[k][r]=cell(dirs,reg,rs,r)
    res['합침']={}
    for r in CELLS:
        parts=[res[k][r] for k in C]
        u=parts[0][1]+parts[1][1];d=parts[0][2]+parts[1][2]
        c0,c1=parts[0][0],parts[1][0]
        res['합침'][r]=({"days":c0['days']+c1['days'],"up_days":c0['up_days']+c1['up_days'],"down_days":c0['down_days']+c1['down_days'],"flat_days":c0['flat_days']+c1['flat_days'],
         "up_runs":len(u),"up_mean":round(sum(u)/len(u),4) if u else None,"up_max":max(u) if u else None,
         "down_runs":len(d),"down_mean":round(sum(d)/len(d),4) if d else None,"down_max":max(d) if d else None},u,d)
    return res,data
main,mdata=build(False)
var,_=build(True)
strip=lambda res:{k:{r:v[0] for r,v in cs.items()} for k,cs in res.items()}
rng=np.random.default_rng(SEED)
boot={}
for k in ['KOSPI','KOSDAQ','합침']:
    for r in CELLS:
        _,u,d=main[k][r]
        key=f"{k}|{r}"
        if len(u)<2 or len(d)<2:
            boot[key]={"up_lo":None,"up_hi":None,"down_lo":None,"down_hi":None,"up_gt_down":None};continue
        u=np.array(u);d=np.array(d)
        um=u[rng.integers(0,len(u),(1000,len(u)))].mean(1);dm=d[rng.integers(0,len(d),(1000,len(d)))].mean(1)
        boot[key]={"up_lo":float(np.percentile(um,2.5)),"up_hi":float(np.percentile(um,97.5)),"down_lo":float(np.percentile(dm,2.5)),"down_hi":float(np.percentile(dm,97.5)),"up_gt_down":float((um>dm).mean())}
shuf={}
for k in C:
    dirs=np.array(mdata[k][0]);rs=runs(list(dirs))
    au=np.mean([x[1] for x in rs if x[0]==1]);ad=np.mean([x[1] for x in rs if x[0]==-1])
    U=[];D=[]
    for _ in range(1000):
        p=rng.permutation(dirs);q=runs(list(p))
        u=[x[1] for x in q if x[0]==1];d=[x[1] for x in q if x[0]==-1]
        U.append(np.mean(u) if u else 0.0);D.append(np.mean(d) if d else 0.0)
    U=np.array(U);D=np.array(D)
    shuf[k]={"up_mean":float(U.mean()),"up_lo":float(np.percentile(U,2.5)),"up_hi":float(np.percentile(U,97.5)),"down_mean":float(D.mean()),"down_lo":float(np.percentile(D,2.5)),"down_hi":float(np.percentile(D,97.5)),
     "p_up_ge":float((U>=au-1e-12).mean()),"p_down_ge":float((D>=ad-1e-12).mean())}
m=main['합침']['전체'][0]
out={"agent":17,"variant":"V07","seed":SEED,"main":strip(main),"variant_result":strip(var),"boot":boot,"shuffle":shuf,
 "note_ko":f"최근 125거래일 동안 두 지수의 상승 연속 평균은 {m['up_mean']}일, 하락 연속 평균은 {m['down_mean']}일로 관측되었다."}
json.dump(out,open(B+'/out/a17.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
