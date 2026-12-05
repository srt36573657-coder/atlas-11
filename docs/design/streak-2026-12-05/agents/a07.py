import csv, json, numpy as np
B='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/streak/agents/'
rows=list(csv.DictReader(open(B+'closes.csv')))
dates=[r['date'] for r in rows]
SEED=707
rng=np.random.default_rng(SEED)
W=[i for i,d in enumerate(dates) if '2026-06-05'<=d<='2026-12-04']
assert len(W)==125
def analyze(c, own):
    dirs=[];regs=[]
    for t in W:
        dirs.append(1 if c[t]>c[t-1] else (-1 if c[t]<c[t-1] else 0))
        p=t if own else t-1
        r=c[p]/c[p-20]-1
        regs.append('상승장' if r>0.05 else ('하락장' if r<-0.05 else '횡보장'))
    runs=[]
    i=0;n=len(dirs)
    while i<n:
        if dirs[i]==0: i+=1; continue
        j=i
        while j+1<n and dirs[j+1]==dirs[i]: j+=1
        runs.append((dirs[i],j-i+1,regs[i])); i=j+1
    days={'전체':[0,0,0,0]}
    for k in ['상승장','횡보장','하락장']: days[k]=[0,0,0,0]
    for d,r in zip(dirs,regs):
        for k in ('전체',r):
            days[k][0]+=1
            days[k][{1:1,-1:2,0:3}[d]]+=1
    return days,runs,dirs
def cell(days,runs,k):
    ur=[l for d,l,r in runs if d==1 and (k=='전체' or r==k)]
    dr=[l for d,l,r in runs if d==-1 and (k=='전체' or r==k)]
    return ur,dr,days
def mk(d,ur,dr):
    f=lambda x:round(sum(x)/len(x),4) if x else None
    return {"days":d[0],"up_days":d[1],"down_days":d[2],"flat_days":d[3],"up_runs":len(ur),"up_mean":f(ur),"up_max":max(ur) if ur else None,"down_runs":len(dr),"down_mean":f(dr),"down_max":max(dr) if dr else None}
cl={'KOSPI':[float(r['kospi']) for r in rows],'KOSDAQ':[float(r['kosdaq']) for r in rows]}
res={}
for own,key in ((False,'main'),(True,'variant_result')):
    A={k:analyze(cl[k],own) for k in cl}
    out={};store={}
    for k in cl:
        days,runs,_=A[k]
        out[k]={};
        for c in ['전체','상승장','횡보장','하락장']:
            ur,dr,_=cell(days,runs,c)
            out[k][c]=mk(days[c],ur,dr); store[(k,c)]=(ur,dr)
    out['합침']={}
    for c in ['전체','상승장','횡보장','하락장']:
        ur=store[('KOSPI',c)][0]+store[('KOSDAQ',c)][0]
        dr=store[('KOSPI',c)][1]+store[('KOSDAQ',c)][1]
        d=[a+b for a,b in zip(A['KOSPI'][0][c],A['KOSDAQ'][0][c])]
        out['합침'][c]=mk(d,ur,dr); store[('합침',c)]=(ur,dr)
    res[key]=out
    if key=='main': mainstore=store
boot={}
for k in ['KOSPI','KOSDAQ','합침']:
    for c in ['전체','상승장','횡보장','하락장']:
        ur,dr=mainstore[(k,c)]
        if len(ur)<2 or len(dr)<2:
            boot[f'{k}|{c}']={"up_lo":None,"up_hi":None,"down_lo":None,"down_hi":None,"up_gt_down":None};continue
        ua=np.array(ur);da=np.array(dr)
        um=ua[rng.integers(0,len(ua),(1000,len(ua)))].mean(1)
        dm=da[rng.integers(0,len(da),(1000,len(da)))].mean(1)
        boot[f'{k}|{c}']={"up_lo":float(np.percentile(um,2.5)),"up_hi":float(np.percentile(um,97.5)),"down_lo":float(np.percentile(dm,2.5)),"down_hi":float(np.percentile(dm,97.5)),"up_gt_down":float((um>dm).mean())}
def means(d):
    u=[];dn=[];i=0;n=len(d)
    while i<n:
        if d[i]==0:i+=1;continue
        j=i
        while j+1<n and d[j+1]==d[i]:j+=1
        (u if d[i]==1 else dn).append(j-i+1);i=j+1
    return (np.mean(u) if u else 0.0),(np.mean(dn) if dn else 0.0)
sh={}
for k in cl:
    dirs=np.array(analyze(cl[k],False)[2])
    au,ad=means(list(dirs))
    U=[];D=[]
    for _ in range(1000):
        u,d=means(list(rng.permutation(dirs)));U.append(u);D.append(d)
    U=np.array(U);D=np.array(D)
    sh[k]={"up_mean":float(U.mean()),"up_lo":float(np.percentile(U,2.5)),"up_hi":float(np.percentile(U,97.5)),"down_mean":float(D.mean()),"down_lo":float(np.percentile(D,2.5)),"down_hi":float(np.percentile(D,97.5)),"p_up_ge":float((U>=au-1e-12).mean()),"p_down_ge":float((D>=ad-1e-12).mean())}
o={"agent":7,"variant":"V07","seed":SEED,"main":res['main'],"variant_result":res['variant_result'],"boot":boot,"shuffle":sh,"note_ko":"최근 125거래일 동안 상승 구간과 하락 구간의 평균 길이를 장 상태별로 나눠 센 기록입니다."}
json.dump(o,open(B+'out/a07.json','w'),ensure_ascii=False)
print(json.dumps(o,ensure_ascii=False))
