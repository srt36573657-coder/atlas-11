import numpy as np, json, csv
B='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/streak/agents/'
rows=list(csv.DictReader(open(B+'closes.csv')))
dates=[r['date'] for r in rows]
C={'KOSPI':np.array([float(r['kospi']) for r in rows]),'KOSDAQ':np.array([float(r['kosdaq']) for r in rows])}
idx=[i for i,d in enumerate(dates) if '2026-06-05'<=d<='2026-12-04']
assert len(idx)==125
SEED=1111; rng=np.random.default_rng(SEED)
def dirs(c): return [int(np.sign(c[t]-c[t-1])) for t in idx]
def regs(c,th):
    out=[]
    for t in idx:
        p=t-1; r=c[p]/c[p-20]-1
        out.append('상승장' if r>th else '하락장' if r<-th else '횡보장')
    return out
def runs(d,rg):
    res=[];i=0
    while i<len(d):
        if d[i]==0: i+=1;continue
        j=i
        while j+1<len(d) and d[j+1]==d[i]: j+=1
        res.append((d[i],j-i+1,rg[i])); i=j+1
    return res
def cell(d,rg,rs,reg):
    sel=[k for k in range(len(d)) if reg is None or rg[k]==reg]
    ds=[d[k] for k in sel]
    ru=[l for s,l,r in rs if s==1 and (reg is None or r==reg)]
    rd=[l for s,l,r in rs if s==-1 and (reg is None or r==reg)]
    return {"days":len(ds),"up_days":ds.count(1),"down_days":ds.count(-1),"flat_days":ds.count(0),
     "up_runs":len(ru),"up_mean":round(sum(ru)/len(ru),4) if ru else None,"up_max":max(ru) if ru else None,
     "down_runs":len(rd),"down_mean":round(sum(rd)/len(rd),4) if rd else None,"down_max":max(rd) if rd else None}
CELLS=[('전체',None),('상승장','상승장'),('횡보장','횡보장'),('하락장','하락장')]
def table(th):
    data={}
    for k in C: 
        d=dirs(C[k]);rg=regs(C[k],th);data[k]=(d,rg,runs(d,rg))
    data['합침']=(data['KOSPI'][0]+data['KOSDAQ'][0],data['KOSPI'][1]+data['KOSDAQ'][1],data['KOSPI'][2]+data['KOSDAQ'][2])
    return {k:{n:cell(*v,r) for n,r in CELLS} for k,v in data.items()},data
main,dm=table(0.05)
var,_=table(0.03)
boot={}
for k,(d,rg,rs) in dm.items():
    for n,r in CELLS:
        u=np.array([l for s,l,x in rs if s==1 and (r is None or x==r)]);w=np.array([l for s,l,x in rs if s==-1 and (r is None or x==r)])
        key=f"{k}|{n}"
        if len(u)<2 or len(w)<2:
            boot[key]={"up_lo":None,"up_hi":None,"down_lo":None,"down_hi":None,"up_gt_down":None};continue
        um=np.array([rng.choice(u,len(u)).mean() for _ in range(1000)]);wm=np.array([rng.choice(w,len(w)).mean() for _ in range(1000)])
        boot[key]={"up_lo":float(np.percentile(um,2.5)),"up_hi":float(np.percentile(um,97.5)),"down_lo":float(np.percentile(wm,2.5)),"down_hi":float(np.percentile(wm,97.5)),"up_gt_down":float((um>wm).mean())}
def means(d):
    rs=runs(d,['x']*len(d));u=[l for s,l,_ in rs if s==1];w=[l for s,l,_ in rs if s==-1]
    return (sum(u)/len(u) if u else 0),(sum(w)/len(w) if w else 0)
shuf={}
for k in C:
    d=np.array(dirs(C[k]));au,ad=means(list(d));nz=np.where(d!=0)[0]
    U=[];W=[]
    for _ in range(1000):
        p=d.copy();p[nz]=rng.permutation(d[nz]);a,b=means(list(p));U.append(a);W.append(b)
    U=np.array(U);W=np.array(W)
    shuf[k]={"up_mean":float(U.mean()),"up_lo":float(np.percentile(U,2.5)),"up_hi":float(np.percentile(U,97.5)),"down_mean":float(W.mean()),"down_lo":float(np.percentile(W,2.5)),"down_hi":float(np.percentile(W,97.5)),"p_up_ge":float((U>=au-1e-12).mean()),"p_down_ge":float((W>=ad-1e-12).mean())}
m=main['합침']['전체']
out={"agent":11,"variant":"V01","seed":SEED,"main":main,"variant_result":var,"boot":boot,"shuffle":shuf,
"note_ko":f"합침 기준 오름 구간 평균은 {m['up_mean']}일, 내림 구간 평균은 {m['down_mean']}일로 두 흐름의 길이가 비슷하다."}
json.dump(out,open(B+'out/a11.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
