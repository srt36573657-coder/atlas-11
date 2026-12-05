import csv, json, numpy as np
B='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/streak/agents/'
rows=list(csv.DictReader(open(B+'closes.csv')))
dates=[r['date'] for r in rows]
C={'KOSPI':np.array([float(r['kospi']) for r in rows]),'KOSDAQ':np.array([float(r['kosdaq']) for r in rows])}
SEED=2020
def analyze(c,lo,hi):
    idx=[i for i,d in enumerate(dates) if lo<=d<=hi]
    dirs=[];reg=[]
    for t in idx:
        p=t-1
        dirs.append(1 if c[t]>c[p] else (-1 if c[t]<c[p] else 0))
        r=c[p]/c[p-20]-1
        reg.append('상승장' if r>0.05 else ('하락장' if r<-0.05 else '횡보장'))
    return dirs,reg
def runs(dirs,reg):
    out=[];i=0;n=len(dirs)
    while i<n:
        if dirs[i]==0: i+=1;continue
        j=i
        while j+1<n and dirs[j+1]==dirs[i]: j+=1
        out.append((dirs[i],j-i+1,reg[i]));i=j+1
    return out
def cell(dirs,reg,rs,r):
    sel=[k for k in range(len(dirs)) if r is None or reg[k]==r]
    ds=[dirs[k] for k in sel]
    ru=[l for d,l,g in rs if d==1 and (r is None or g==r)]
    rd=[l for d,l,g in rs if d==-1 and (r is None or g==r)]
    f=lambda x:round(sum(x)/len(x),4) if x else None
    return {"days":len(ds),"up_days":ds.count(1),"down_days":ds.count(-1),"flat_days":ds.count(0),
     "up_runs":len(ru),"up_mean":f(ru),"up_max":max(ru) if ru else None,
     "down_runs":len(rd),"down_mean":f(rd),"down_max":max(rd) if rd else None}
CELLS=['전체','상승장','횡보장','하락장']
def build(lo,hi):
    res={};data={}
    for k in C:
        d,g=analyze(C[k],lo,hi);rs=runs(d,g);data[k]=(d,g,rs)
    # combined
    d=data['KOSPI'][0]+data['KOSDAQ'][0];g=data['KOSPI'][1]+data['KOSDAQ'][1];rs=data['KOSPI'][2]+data['KOSDAQ'][2]
    data['합침']=(d,g,rs)
    for k,(d,g,rs) in data.items():
        res[k]={cn:cell(d,g,rs,None if cn=='전체' else cn) for cn in CELLS}
    return res,data
main,data=build('2026-06-05','2026-12-04')
var,_=build('2025-12-05','2026-12-04')
rng=np.random.default_rng(SEED)
boot={}
for k,(d,g,rs) in data.items():
    for cn in CELLS:
        r=None if cn=='전체' else cn
        ru=np.array([l for dd,l,gg in rs if dd==1 and (r is None or gg==r)])
        rd=np.array([l for dd,l,gg in rs if dd==-1 and (r is None or gg==r)])
        key=f"{k}|{cn}"
        if len(ru)<2 or len(rd)<2:
            boot[key]={"up_lo":None,"up_hi":None,"down_lo":None,"down_hi":None,"up_gt_down":None};continue
        um=np.array([rng.choice(ru,len(ru)).mean() for _ in range(1000)])
        dm=np.array([rng.choice(rd,len(rd)).mean() for _ in range(1000)])
        boot[key]={"up_lo":round(float(np.percentile(um,2.5)),4),"up_hi":round(float(np.percentile(um,97.5)),4),
         "down_lo":round(float(np.percentile(dm,2.5)),4),"down_hi":round(float(np.percentile(dm,97.5)),4),
         "up_gt_down":float((um>dm).mean())}
def means(d):
    u=[];dn=[];i=0;n=len(d)
    while i<n:
        if d[i]==0:i+=1;continue
        j=i
        while j+1<n and d[j+1]==d[i]:j+=1
        (u if d[i]==1 else dn).append(j-i+1);i=j+1
    return (np.mean(u) if u else 0),(np.mean(dn) if dn else 0)
shuf={}
for k in C:
    d=np.array(data[k][0]);au,ad=means(list(d))
    U=[];D=[]
    for _ in range(1000):
        a,b=means(list(rng.permutation(d)));U.append(a);D.append(b)
    U=np.array(U);D=np.array(D)
    shuf[k]={"up_mean":round(float(U.mean()),4),"up_lo":round(float(np.percentile(U,2.5)),4),"up_hi":round(float(np.percentile(U,97.5)),4),
     "down_mean":round(float(D.mean()),4),"down_lo":round(float(np.percentile(D,2.5)),4),"down_hi":round(float(np.percentile(D,97.5)),4),
     "p_up_ge":float((U>=au-1e-12).mean()),"p_down_ge":float((D>=ad-1e-12).mean())}
out={"agent":20,"variant":"V10","seed":SEED,"main":main,"variant_result":var,"boot":boot,"shuffle":shuf,
 "note_ko":"최근 125거래일에서 두 지수 모두 오름 구간과 내림 구간의 평균 길이가 비슷한 편이며, 장 구분별 차이는 표본이 적어 크지 않다."}
json.dump(out,open(B+'out/a20.json','w'),ensure_ascii=False,indent=1)
print(json.dumps(out,ensure_ascii=False))
