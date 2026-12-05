import csv, json, numpy as np
B='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/streak/agents/'
rows=list(csv.DictReader(open(B+'closes.csv')))
dates=[r['date'] for r in rows]
C={'KOSPI':np.array([float(r['kospi']) for r in rows]),'KOSDAQ':np.array([float(r['kosdaq']) for r in rows])}
W=[i for i,d in enumerate(dates) if '2026-06-05'<=d<='2026-12-04']
assert len(W)==125
rng=np.random.default_rng(15)
def dirs(c): return [ (1 if c[t]>c[t-1] else -1 if c[t]<c[t-1] else 0) for t in W]
def regs(c,n,th):
    out=[]
    for t in W:
        p=t-1; r=c[p]/c[p-n]-1
        out.append('상승장' if r>th else '하락장' if r<-th else '횡보장')
    return out
def runs(d):
    res=[];i=0
    while i<len(d):
        if d[i]==0: i+=1;continue
        j=i
        while j+1<len(d) and d[j+1]==d[i]: j+=1
        res.append((d[i],i,j-i+1)); i=j+1
    return res
def cell(d,rg,rs,cellname):
    idx=[k for k in range(len(d)) if cellname=='전체' or rg[k]==cellname]
    rr=[r for r in rs if cellname=='전체' or rg[r[1]]==cellname]
    u=[r[2] for r in rr if r[0]==1]; dn=[r[2] for r in rr if r[0]==-1]
    f=lambda x:(round(sum(x)/len(x),4) if x else None)
    return {"days":len(idx),"up_days":sum(d[k]==1 for k in idx),"down_days":sum(d[k]==-1 for k in idx),"flat_days":sum(d[k]==0 for k in idx),
      "up_runs":len(u),"up_mean":f(u),"up_max":max(u) if u else None,"down_runs":len(dn),"down_mean":f(dn),"down_max":max(dn) if dn else None}
CN=['전체','상승장','횡보장','하락장']
def build(n,th):
    D={k:dirs(C[k]) for k in C}; R={k:regs(C[k],n,th) for k in C}; RS={k:runs(D[k]) for k in C}
    out={}
    for k in C: out[k]={c:cell(D[k],R[k],RS[k],c) for c in CN}
    # combined: concatenate with offset
    d=D['KOSPI']+D['KOSDAQ']; rg=R['KOSPI']+R['KOSDAQ']
    rs=RS['KOSPI']+[(a,s+125,l) for a,s,l in RS['KOSDAQ']]
    out['합침']={c:cell(d,rg,rs,c) for c in CN}
    return out,D,R,RS,(d,rg,rs)
main,D,R,RS,comb=build(20,0.05)
var,*_=build(60,0.10)
boot={}
def bs(rr,rg,c):
    sel=[r for r in rr if c=='전체' or rg[r[1]]==c]
    u=np.array([r[2] for r in sel if r[0]==1]); dn=np.array([r[2] for r in sel if r[0]==-1])
    if len(u)<2 or len(dn)<2: return dict(up_lo=None,up_hi=None,down_lo=None,down_hi=None,up_gt_down=None)
    um=np.array([rng.choice(u,len(u)).mean() for _ in range(1000)]); dm=np.array([rng.choice(dn,len(dn)).mean() for _ in range(1000)])
    p=lambda a,q:round(float(np.percentile(a,q)),4)
    return dict(up_lo=p(um,2.5),up_hi=p(um,97.5),down_lo=p(dm,2.5),down_hi=p(dm,97.5),up_gt_down=float((um>dm).mean()))
for k in ['KOSPI','KOSDAQ','합침']:
    if k=='합침': rr,rg=comb[2],comb[1]
    else: rr,rg=RS[k],R[k]
    for c in CN: boot[f"{k}|{c}"]=bs(rr,rg,c)
shuf={}
for k in ['KOSPI','KOSDAQ']:
    d=np.array(D[k]); act=runs(list(d))
    au=np.mean([r[2] for r in act if r[0]==1]); ad=np.mean([r[2] for r in act if r[0]==-1])
    U=[];Dn=[]
    for _ in range(1000):
        r=runs(list(rng.permutation(d)))
        u=[x[2] for x in r if x[0]==1]; dd=[x[2] for x in r if x[0]==-1]
        U.append(np.mean(u) if u else 0); Dn.append(np.mean(dd) if dd else 0)
    U=np.array(U);Dn=np.array(Dn)
    shuf[k]=dict(up_mean=round(float(U.mean()),4),up_lo=round(float(np.percentile(U,2.5)),4),up_hi=round(float(np.percentile(U,97.5)),4),
      down_mean=round(float(Dn.mean()),4),down_lo=round(float(np.percentile(Dn,2.5)),4),down_hi=round(float(np.percentile(Dn,97.5)),4),
      p_up_ge=float((U>=au-1e-12).mean()),p_down_ge=float((Dn>=ad-1e-12).mean()))
m=main['합침']['전체']
out={"agent":15,"variant":"V05","seed":15,"main":main,"variant_result":var,"boot":boot,"shuffle":shuf,
 "note_ko":f"최근 125거래일 동안 합침 기준 오름 연속 평균은 {m['up_mean']}일, 내림 연속 평균은 {m['down_mean']}일로 나타났다."}
json.dump(out,open(B+'out/a15.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
