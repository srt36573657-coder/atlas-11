import csv, json, numpy as np
B='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/streak/agents/'
rows=list(csv.DictReader(open(B+'closes.csv')))
dates=[r['date'] for r in rows]
K=np.array([float(r['kospi']) for r in rows]); Q=np.array([float(r['kosdaq']) for r in rows])
n=len(rows)
ws=[i for i,d in enumerate(dates) if '2026-06-05'<=d<='2026-12-04']
w0,w1=ws[0],ws[-1]
SEED=909
def regime(c,i):
    p=i-1
    r=c[p]/c[p-20]-1
    return 'up' if r>0.05 else ('dn' if r<-0.05 else 'fl')
RN={'up':'상승장','fl':'횡보장','dn':'하락장'}
def dirs(c):
    return [ (1 if c[i]>c[i-1] else (-1 if c[i]<c[i-1] else 0)) for i in range(w0,w1+1)]
def runs(d):
    out=[];s=None
    for j,x in enumerate(d+[0]):
        if s is not None and x!=d[s]:
            out.append((d[s],s,j-s)); s=None
        if s is None and x!=0 and j<len(d): s=j
    return out
def cells(c):
    d=dirs(c); rr=runs(d)
    reg=[regime(c,i) for i in range(w0,w1+1)]
    res={}
    for name in ['전체','상승장','횡보장','하락장']:
        if name=='전체': dayidx=range(len(d)); rs=rr
        else:
            dayidx=[j for j in range(len(d)) if RN[reg[j]]==name]
            rs=[r for r in rr if RN[reg[r[1]]]==name]
        ud=sum(1 for j in dayidx if d[j]==1); dd=sum(1 for j in dayidx if d[j]==-1); fd=sum(1 for j in dayidx if d[j]==0)
        u=[r[2] for r in rs if r[0]==1]; dn=[r[2] for r in rs if r[0]==-1]
        res[name]=dict(days=len(dayidx),up_days=ud,down_days=dd,flat_days=fd,up_runs=len(u),
          up_mean=round(sum(u)/len(u),4) if u else None,up_max=max(u) if u else None,
          down_runs=len(dn),down_mean=round(sum(dn)/len(dn),4) if dn else None,down_max=max(dn) if dn else None)
    return res,rr,reg,d
# synthetic
g=np.zeros(n)
g[1:]=((K[1:]/K[:-1]-1)+(Q[1:]/Q[:-1]-1))/2
I=np.cumprod(1+g)
main={}; info={}
for nm,c in [('KOSPI',K),('KOSDAQ',Q)]:
    main[nm],rr,reg,d=cells(c); info[nm]=(rr,reg,d)
# combined
comb={}
for name in ['전체','상승장','횡보장','하락장']:
    a=main['KOSPI'][name]; b=main['KOSDAQ'][name]
    cell={k:a[k]+b[k] for k in ['days','up_days','down_days','flat_days','up_runs','down_runs']}
    ul=[];dl=[]
    for nm in ['KOSPI','KOSDAQ']:
        rr,reg,d=info[nm]
        for r in rr:
            if name=='전체' or RN[reg[r[1]]]==name:
                (ul if r[0]==1 else dl).append(r[2])
    cell.update(up_mean=round(sum(ul)/len(ul),4) if ul else None,up_max=max(ul) if ul else None,
                down_mean=round(sum(dl)/len(dl),4) if dl else None,down_max=max(dl) if dl else None)
    comb[name]=cell
main['합침']=comb
# variant
# synthetic direction from sign of g: g from rounding exactness fine
vr,_,_,_=cells(I)
# bootstrap
rng=np.random.default_rng(SEED)
def poolruns(idx,name):
    ul=[];dl=[]
    for nm in (['KOSPI','KOSDAQ'] if idx=='합침' else [idx]):
        rr,reg,d=info[nm]
        for r in rr:
            if name=='전체' or RN[reg[r[1]]]==name:
                (ul if r[0]==1 else dl).append(r[2])
    return np.array(ul),np.array(dl)
boot={}
for idx in ['KOSPI','KOSDAQ','합침']:
    for name in ['전체','상승장','횡보장','하락장']:
        u,dn=poolruns(idx,name)
        if len(u)<2 or len(dn)<2:
            boot[f'{idx}|{name}']=dict(up_lo=None,up_hi=None,down_lo=None,down_hi=None,up_gt_down=None); continue
        um=np.array([rng.choice(u,len(u)).mean() for _ in range(1000)])
        dm=np.array([rng.choice(dn,len(dn)).mean() for _ in range(1000)])
        boot[f'{idx}|{name}']=dict(up_lo=float(np.percentile(um,2.5)),up_hi=float(np.percentile(um,97.5)),
          down_lo=float(np.percentile(dm,2.5)),down_hi=float(np.percentile(dm,97.5)),up_gt_down=float((um>dm).mean()))
def means(d):
    rr=runs(list(d)); u=[r[2] for r in rr if r[0]==1]; dn=[r[2] for r in rr if r[0]==-1]
    return (sum(u)/len(u) if u else 0, sum(dn)/len(dn) if dn else 0)
shuf={}
for nm in ['KOSPI','KOSDAQ']:
    d=np.array(info[nm][2]); au,ad=means(d)
    U=[];D=[]
    for _ in range(1000):
        a,b=means(rng.permutation(d)); U.append(a);D.append(b)
    U=np.array(U);D=np.array(D)
    shuf[nm]=dict(up_mean=float(U.mean()),up_lo=float(np.percentile(U,2.5)),up_hi=float(np.percentile(U,97.5)),
      down_mean=float(D.mean()),down_lo=float(np.percentile(D,2.5)),down_hi=float(np.percentile(D,97.5)),
      p_up_ge=float((U>=au-1e-12).mean()),p_down_ge=float((D>=ad-1e-12).mean()))
out=dict(agent=9,variant='V09',seed=SEED,main=main,variant_result={'합친지수':vr},boot=boot,shuffle=shuf,
 note_ko='최근 125거래일 동안 코스피와 코스닥의 연속 상승·하락 길이를 장별로 센 표입니다.')
json.dump(out,open(B+'out/a09.json','w'),ensure_ascii=False)
print(json.dumps(out,ensure_ascii=False))
