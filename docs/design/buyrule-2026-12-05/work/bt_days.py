# 날마다 묶음 — 그날 산 10주 칸들의 남은 돈 · 산 돈(지금 규칙) + 상태 다섯 갈래
import json, numpy as np
from bt_common import S
L = json.load(open(S + '/buy/lots.json')); st = json.load(open(S + '/buy/states.json'))
W = [x['d'] for x in st]; nW = len(W)
P10 = np.zeros(nW); I10 = np.zeros(nW); P10c = np.zeros(nW); N = np.zeros(nW, int)
for x in L['lots']:
    P10[x['j']] += x['p10']; I10[x['j']] += x['i10']; P10c[x['j']] += x['p10c']; N[x['j']] += 1
m = np.array([x['m'] for x in st]); run = np.array([x['run'] for x in st]); reg = [x['reg'] for x in st]
A = np.where(np.isfinite(m) & (m < 0), 0, 1)
Bq = np.select([m < -0.01, m < 0, m <= 0.01], [0, 1, 2], 3); Bq = np.where(np.isfinite(m), Bq, 2)
C = np.select([run <= -2, run == -1, run == 1], [0, 1, 2], 3)
D = np.array([{'하락장': 0, '횡보장': 1, '상승장': 2}[r] for r in reg])
E = D * 2 + A
FAM = {
 'A': {'ko': '오늘 2시까지', 'names': ['내림', '오름'], 's': A},
 'B': {'ko': '오늘 2시까지 넷', 'names': ['1% 넘게 내림', '조금 내림', '조금 오름', '1% 넘게 오름'], 's': Bq},
 'C': {'ko': '어제까지 이어짐', 'names': ['이틀 넘게 이어 내림', '하루 내림', '하루 오름', '이틀 넘게 이어 오름'], 's': C},
 'D': {'ko': '장', 'names': ['하락장', '횡보장', '상승장'], 's': D},
 'E': {'ko': '장 × 오늘 2시까지', 'names': ['하락장 · 내림', '하락장 · 오름', '횡보장 · 내림', '횡보장 · 오름', '상승장 · 내림', '상승장 · 오름'], 's': E},
}
H1 = np.array([d <= '2026-06-04' for d in W])
np.savez(S + '/buy/days.npz', P10=P10, I10=I10, P10c=P10c, N=N, H1=H1, **{'s' + k: v['s'] for k, v in FAM.items()})
json.dump({k: {'ko': v['ko'], 'names': v['names']} for k, v in FAM.items()} | {'W': W}, open(S + '/buy/fam.json', 'w'), ensure_ascii=False)
if __name__ == '__main__':
    print('all: days', nW, 'lots', N.sum(), 'profit', round(P10.sum()), 'invest', round(I10.sum()), 'per10k', round(P10.sum() / I10.sum() * 1e4, 1), 'h1', round(P10[H1].sum()), 'h2', round(P10[~H1].sum()))
    for k, v in FAM.items():
        print('==', k, v['ko'])
        for s, nm in enumerate(v['names']):
            w = v['s'] == s
            pr, iv = P10[w].sum(), I10[w].sum()
            print('  %-14s days %3d lots %5d profit %12.0f per10k %7.1f | h1 %11.0f h2 %11.0f | costs per10k %6.1f' % (nm, w.sum(), N[w].sum(), pr, pr / iv * 1e4 if iv else 0, P10[w & H1].sum(), P10[w & ~H1].sum(), P10c[w].sum() / iv * 1e4 if iv else 0))
