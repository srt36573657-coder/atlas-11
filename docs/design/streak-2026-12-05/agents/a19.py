import numpy as np, json, csv
B='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/streak/agents/'
rows=list(csv.DictReader(open(B+'closes.csv')))
dates=[r['date'] for r in rows]
K=np.array([float(r['kospi']) for r in rows]); Q=np.array([float(r['kosdaq']) for r in rows])
n=len(dates)
w0=dates.index('2026-06-05'); idxs=list(range(w0,n)); assert len(idxs)==125
def dirs_reg(c, g=None):
    d=[];rg=[]
    for t in idxs:
        if g is None:
            x=c[t]-c[t-1]
        else: x=g[t]
        d.append(1 if x>0 else (-1 if x<0 else 0))
        p=t-1; r=c[p]/c[p-20]-1
        rg.append('상승장' if r>0.05 else ('하락장' if r<-0.05 else '횡보장'))
    return d,rg
def runs(d,rg):
    out=[];i=0
    while i<len(d):
        if d[i]==0: i+=1; continue
        j=i
        while j+1<len(d) and d[j+1]==d[i]: j+=1
        out.append((d[i],j-i+1,rg[i])); i=j+1
    return out
CELLS=['전체','상승장','횡보장','하락장']
def cell(d,rg,rs,c):
    dd=[x for x,r in zip(d,rg) if c=='전체' or r==c]
    sel=[r for r in rs if c=='전체' or r[2]==c]
    u=[r[1] for r in sel if r[0]==1]; dn=[r[1] for r in sel if r[0]==-1]
    f=lambda a:(round(sum(a)/len(a),4) if a else None)
    return {"days":len(dd),"up_days":dd.count(1),"down_days":dd.count(-1),"flat_days":dd.count(0),
      "up_runs":len(u),"up_mean":f(u),"up_max":max(u) if u else None,
      "down_runs":len(dn),"down_mean":f(dn),"down_max":max(dn) if dn else None}
def cellset(d,rg,rs): return {c:cell(d,rg,rs,c) for c in CELLS}
dk,rk=dirs_reg(K); dq,rq=dirs_reg(Q)
runk=runs(dk,rk); runq=runs(dq,rq)
# combined pool
def pool_cell(c):
    a=cell(dk,rk,runk,c); b=cell(dq,rq,runq,c)
    sel=[r for r in runk+runq if c=='전체' or r[2]==c]
    u=[r[1] for r in sel if r[0]==1]; dn=[r[1] for r in sel if r[0]==-1]
    f=lambda x:(round(sum(x)/len(x),4) if x else None)
    return {"days":a["days"]+b["days"],"up_days":a["up_days"]+b["up_days"],"down_days":a["down_days"]+b["down_days"],"flat_days":a["flat_days"]+b["flat_days"],
      "up_runs":len(u),"up_mean":f(u),"up_max":max(u) if u else None,"down_runs":len(dn),"down_mean":f(dn),"down_max":max(dn) if dn else None}
main={"KOSPI":cellset(dk,rk,runk),"KOSDAQ":cellset(dq,rq,runq),"합침":{c:pool_cell(c) for c in CELLS}}
# variant
g=np.zeros(n)
for t in range(1,n): g[t]=((K[t]/K[t-1]-1)+(Q[t]/Q[t-1]-1))/2
I=np.ones(n)
for t in range(1,n): I[t]=I[t-1]*(1+g[t])
dv,rv=dirs_reg(I,g); rvs=runs(dv,rv)
variant={"합친지수":cellset(dv,rv,rvs)}
# bootstrap
rng=np.random.default_rng(1919)
def sel(rs,c,dr): return np.array([r[1] for r in rs if r[0]==dr and (c=='전체' or r[2]==c)])
sets={"KOSPI":runk,"KOSDAQ":runq,"합침":runk+runq}
boot={}
for nm,rs in sets.items():
    for c in CELLS:
        u=sel(rs,c,1); dn=sel(rs,c,-1)
        if len(u)<2 or len(dn)<2:
            boot[f"{nm}|{c}"]={"up_lo":None,"up_hi":None,"down_lo":None,"down_hi":None,"up_gt_down":None}; continue
        um=np.array([rng.choice(u,len(u)).mean() for _ in range(1000)])
        dm=np.array([rng.choice(dn,len(dn)).mean() for _ in range(1000)])
        boot[f"{nm}|{c}"]={"up_lo":float(np.percentile(um,2.5)),"up_hi":float(np.percentile(um,97.5)),
          "down_lo":float(np.percentile(dm,2.5)),"down_hi":float(np.percentile(dm,97.5)),"up_gt_down":float((um>dm).mean())}
def means(d):
    u=[];dn=[];i=0
    while i<len(d):
        if d[i]==0:i+=1;continue
        j=i
        while j+1<len(d) and d[j+1]==d[i]:j+=1
        (u if d[i]==1 else dn).append(j-i+1); i=j+1
    return (np.mean(u) if u else 0.0),(np.mean(dn) if dn else 0.0)
shuf={}
for nm,d in (("KOSPI",dk),("KOSDAQ",dq)):
    au,ad=means(d); arr=np.array(d); U=[];D=[]
    for _ in range(1000):
        p=rng.permutation(arr); a,b=means(list(p)); U.append(a);D.append(b)
    U=np.array(U);D=np.array(D)
    shuf[nm]={"up_mean":float(U.mean()),"up_lo":float(np.percentile(U,2.5)),"up_hi":float(np.percentile(U,97.5)),
      "down_mean":float(D.mean()),"down_lo":float(np.percentile(D,2.5)),"down_hi":float(np.percentile(D,97.5)),
      "p_up_ge":float((U>=au-1e-12).mean()),"p_down_ge":float((D>=ad-1e-12).mean())}
al=main["합침"]["전체"]
out={"agent":19,"variant":"V09","seed":1919,"main":main,"variant_result":variant,"boot":boot,"shuffle":shuf,
 "note_ko":"최근 125거래일 동안 코스피와 코스닥의 연속 상승·하락 구간 평균 길이를 비교한 표입니다."}
json.dump(out,open(B+'out/a19.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
