# 지금 파는 법을 새 엔진으로 다시 셈 — 1326 장부 칸(사이트 sellOne 과 같음)과 칸마다 맞대기
import numpy as np, sys
sys.path.insert(0, '/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/sell7')
import sv_engine as E
prof, ex = E.run({'kind': 'now'})
Z = E.Z; p10 = Z['p10']; sj = Z['sj']; j0 = Z['j']; how = Z['how']
d = np.abs(prof - p10)
print('lots', len(prof), 'max diff', round(float(d.max()), 4), 'same(<0.01)', int((d < 0.01).sum()), 'total', round(prof.sum()), 'vs', round(p10.sum()))
exd, px, w = ex[0]
sold = how != 'h'
print('exit day same', int(((exd + j0 == sj) | ~sold).sum()), 'of', len(prof))
bad = np.where(d >= 0.01)[0][:5]
for b in bad: print(b, how[b], int(sj[b] - j0[b]), int(exd[b]), round(float(prof[b]), 2), round(float(p10[b]), 2), Z['n'][b])
