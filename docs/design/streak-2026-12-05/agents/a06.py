import numpy as np, csv, json
SEED=606
rng=np.random.default_rng(SEED)
rows=list(csv.DictReader(open('/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/streak/agents/closes.csv')))
dates=[r['date'] for r in rows]
S={'KOSPI':np.array([float(r['kospi']) for r in rows]),'KOSDAQ':np.array([float(r['kosdaq']) for r in rows])}
widx=[i for i,d in enumerate(dates) if '2026-06-05'<=d<='2026-12-04']
assert len(widx)==125
def regimes(c,mode):
    out=[]
    for t in widx:
        p=t-1
        if mode=='main':
            r=c[p]/c[p-20]-1
            out.append('상승장' if r>0.05 else '하락장' if r<-0.05 else '횡보장')
        else:
            ma=lambda x:c[x-19:x+1].mean()
            m,m5=ma(p),ma(p-5)
            out.append('상승장' if c[p]>m and m>m5 else '하락장' if c[p]<m and m<m5 else '횡보장')
    return out
def dirs(c):
    return [1 if c[t]>c[t-1] else -1 if c[t]<c[t-1] else 0 for t in widx]
def runs(d):
    rs=[];i=0
    while i<len(d):
        if d[i]==0: i+=1;continue
        j=i
        while j+1<len(d) and d[j+1]==d[i]: j+=1
        rs.append((d[i],j-i+1,i));i=j+1
    return rs
CELLS=['전체','상승장','횡보장','하락장']
def build(d,reg):
    rs=runs(d)
    res={}
    for cell in CELLS:
        sel=[k for k in range(125) if cell=='전체' or reg[k]==cell]
        res[cell]=dict(days=len(sel),up=sum(d[k]==1 for k in sel),down=sum(d[k]==-1 for k in sel),flat=sum(d[k]==0 for k in sel),
            U=[l for (s,l,i) in rs if s==1 and (cell=='전체' or reg[i]==cell)],
            D=[l for (s,l,i) in rs if s==-1 and (cell=='전체' or reg[i]==cell)])
    return res
def comb(a,b):
    return {c:dict(days=a[c]['days']+b[c]['days'],up=a[c]['up']+b[c]['up'],down=a[c]['down']+b[c]['down'],flat=a[c]['flat']+b[c]['flat'],U=a[c]['U']+b[c]['U'],D=a[c]['D']+b[c]['D']) for c in CELLS}
def fmt(x):
    U,D=x['U'],x['D']
    return {"days":x['days'],"up_days":x['up'],"down_days":x['down'],"flat_days":x['flat'],"up_runs":len(U),
      "up_mean":round(sum(U)/len(U),4) if U else None,"up_max":max(U) if U else None,
      "down_runs":len(D),"down_mean":round(sum(D)/len(D),4) if D else None,"down_max":max(D) if D else None}
D={k:dirs(S[k]) for k in S}
out={"agent":6,"variant":"V06","seed":SEED}
for key,mode in (("main","main"),("variant_result","ma")):
    b={k:build(D[k],regimes(S[k],mode)) for k in S}
    b['합침']=comb(b['KOSPI'],b['KOSDAQ'])
    out[key]={n:{c:fmt(b[n][c]) for c in CELLS} for n in b}
    if key=='main': M=b
boot={}
for n in M:
    for c in CELLS:
        U=np.array(M[n][c]['U']);Dn=np.array(M[n][c]['D'])
        if len(U)<2 or len(Dn)<2:
            boot[f"{n}|{c}"]=dict(up_lo=None,up_hi=None,down_lo=None,down_hi=None,up_gt_down=None);continue
        um=U[rng.integers(0,len(U),(1000,len(U)))].mean(1)
        dm=Dn[rng.integers(0,len(Dn),(1000,len(Dn)))].mean(1)
        boot[f"{n}|{c}"]=dict(up_lo=float(np.percentile(um,2.5)),up_hi=float(np.percentile(um,97.5)),down_lo=float(np.percentile(dm,2.5)),down_hi=float(np.percentile(dm,97.5)),up_gt_down=float((um>dm).mean()))
out['boot']=boot
sh={}
for k in S:
    d=np.array(D[k]);act=build(D[k],['x']*125)['전체']
    au=np.mean(act['U']);ad=np.mean(act['D'])
    uu=[];dd=[]
    for _ in range(1000):
        p=rng.permutation(d);rs=runs(list(p))
        u=[l for s,l,i in rs if s==1];w=[l for s,l,i in rs if s==-1]
        uu.append(np.mean(u) if u else np.nan);dd.append(np.mean(w) if w else np.nan)
    uu=np.array(uu);dd=np.array(dd)
    sh[k]=dict(up_mean=float(np.nanmean(uu)),up_lo=float(np.nanpercentile(uu,2.5)),up_hi=float(np.nanpercentile(uu,97.5)),
      down_mean=float(np.nanmean(dd)),down_lo=float(np.nanpercentile(dd,2.5)),down_hi=float(np.nanpercentile(dd,97.5)),
      p_up_ge=float((uu>=au-1e-12).mean()),p_down_ge=float((dd>=ad-1e-12).mean()))
out['shuffle']=sh
w=out['main']['합침']['전체']
out['note_ko']=f"합침 기준 전체 구간에서 상승 연속일 평균은 {w['up_mean']}일, 하락 연속일 평균은 {w['down_mean']}일로 나타났다."
json.dump(out,open('out/a06.json','w'),ensure_ascii=False,indent=1)
print(json.dumps(out,ensure_ascii=False))
