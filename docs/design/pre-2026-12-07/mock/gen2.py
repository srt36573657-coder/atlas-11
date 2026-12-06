# 살 예비 후보 샘플 셋 2판(주문 1207-0117) — 에이전트 100개 공통 생각 반영: 꾀 수 점 · 날짜 흐름 · 다섯 줄 + 나머지 접기 · 지난 기록을 센 것
# 진짜 자료 = facts.json(12월 4일 오후 1시 고른 꾀 · 꾀 장부 11월 13일 ~ 12월 4일) · 휴대폰 390 · 빨강 = 늘어남 · 파랑 = 줄어듦 · 글씨 17 넘게 · 누르는 곳 48 넘게
import json, html
S = '/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/pre'
F = json.load(open(S + '/facts.json'))
ALL, HALF, TOP = F['all'], F['half'], 5
CSS = '''<style>
*{box-sizing:border-box}body{margin:0;background:#F3F6F5;color:#1C2421;font:17px/1.5 -apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;width:390px;word-break:keep-all}
.top{background:#fff;padding:14px 16px 12px;border-bottom:1px solid #E3E8E6}.top .k{margin:0;color:#8A5A00;font-weight:700}.top h1{margin:2px 0 0;font-size:26px;line-height:1.3}
.wrap{padding:12px}.card{background:#fff;border:1px solid #DCE6E2;border-radius:16px;padding:14px 16px;margin:0 0 12px}
.flow{display:grid;grid-template-columns:1fr auto 1fr auto 1fr;align-items:center;gap:4px;text-align:center}
.st{border-radius:12px;padding:8px 4px;background:#F3F6F5}.st b{display:block;font-size:20px;line-height:1.3}.st span{font-size:17px;color:#3D4A45}.st.on{background:#1C2421;color:#fff}.st.on span{color:#E8EEEB}
.ar{font-size:22px;color:#7C8C86}
.big{font-size:44px;font-weight:800;line-height:1.1;margin:2px 0}.mut{color:#3D4A45}.say{margin:4px 0 0;font-weight:700}
.up{color:#D32F2F}.dn{color:#1565C0}
.lh{display:flex;justify-content:space-between;align-items:baseline;gap:8px}.lh b{font-size:20px}
.how{margin:2px 0 0;color:#3D4A45}
ol{list-style:none;margin:6px 0 0;padding:0}li{display:flex;align-items:center;gap:12px;padding:12px 0;border-top:1px solid #EEF2F0}li:first-child{border-top:0}
.no{flex:none;width:32px;height:32px;border-radius:50%;background:#1C2421;color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center;font-size:17px}
.nm{flex:1;min-width:0}.nm b{display:block;font-size:20px;line-height:1.3}.nm span{color:#3D4A45}
.dots{flex:none;display:flex;gap:5px}.dots i{width:14px;height:14px;border-radius:50%;background:#1C2421}.dots i.o{background:#D5DDDA}
.w{flex:none;white-space:nowrap;font-weight:800;font-size:20px;text-align:right;line-height:1.25}.w small{display:block;font-size:17px;font-weight:700}
.bar{display:block;height:12px;border-radius:6px;background:#F3D6D6;overflow:hidden;margin-top:6px}.bar i{display:block;height:100%;background:#D32F2F;border-radius:6px}
.more{display:flex;align-items:center;justify-content:center;min-height:52px;margin-top:8px;border-radius:12px;background:#F3F6F5;font-weight:700}
.foot{padding:2px 16px 18px;color:#3D4A45}
</style>'''
def wtxt(w): return (f'{w:.1f}원').replace('.0원', '원')
def wcls(w): return 'up' if w > 100.05 else 'dn' if w < 99.95 else ''
def head(): return f'<div class="top"><p class="k">사고팔 · 살 예비 후보</p><h1>이틀 뒤에 살 회사</h1></div>'
FLOW = f'''<div class="card"><div class="flow"><div class="st on"><b>12월 4일</b><span>찾아요</span></div><div class="ar">›</div><div class="st"><b>{ALL}곳</b><span>예비 후보</span></div><div class="ar">›</div><div class="st"><b>12월 8일</b><span>{HALF}곳 사요</span></div></div></div>'''
BIG = f'''<div class="card"><p class="mut" style="margin:0">12월 8일 오후 3시 바로 전에 사요</p><div class="big">{HALF}곳</div><p class="say">예비 후보 {ALL}곳 가운데 절반이에요.</p></div>'''
FOOT = '<p class="foot">지난 기록을 센 것이에요. 앞날을 맞히지 않고, 사고팔기를 권하지 않아요.</p>'
MORE = f'<div class="more">나머지 {HALF - TOP}곳 더 보기 ›</div>'
def dots(n, mx=5): return '<span class="dots">' + ''.join('<i></i>' if k < n else '<i class="o"></i>' for k in range(mx)) + '</span>'
def rows1(L): return ''.join(f'<li><span class="no">{i}</span><span class="nm"><b>{html.escape(r["name"])}</b><span>꾀 {r["n"]}가지가 골랐어요</span></span>{dots(r["n"])}</li>' for i, r in enumerate(L, 1))
def rows2(L): return ''.join(f'<li><span class="no">{i}</span><span class="nm"><b>{html.escape(r["name"])}</b><span>꾀 {r["n"]}가지가 골랐어요</span></span><span class="w {wcls(r["w"])}"><small class="mut">100원이</small>{wtxt(r["w"])}</span></li>' for i, r in enumerate(L, 1))
mxC = max(r['sc'] for r in F['C'])
def rows3(L): return ''.join(f'<li><span class="no">{i}</span><span class="nm"><b>{html.escape(r["name"])}</b><span>꾀 {r["n"]}가지 · 100원이 {wtxt(r["w"])}</span><span class="bar"><i style="width:{max(4, round(r["sc"] / mxC * 100))}%"></i></span></span></li>' for i, r in enumerate(L, 1))
def page(title, how, rows): return head() + '<div class="wrap">' + FLOW + BIG + f'<div class="card"><div class="lh"><b>{title}</b></div><p class="how">{how}</p><ol>{rows}</ol>{MORE}</div></div>' + FOOT
P1 = page('꾀가 많이 고른 차례', '꾀 수가 같으면 지난 기록이 높은 회사부터예요.', rows1(F['A'][:TOP]))
P2 = page('지난 기록이 높은 차례', '그 회사를 고른 꾀의 지난 기록이 높은 회사부터예요.', rows2(F['B'][:TOP]))
P3 = page('둘을 합친 차례', '꾀 수와 지난 기록을 함께 본 점수가 높은 회사부터예요.', rows3(F['C'][:TOP]))
for i, b in enumerate([P1, P2, P3], 1):
    open(f'{S}/t{i}.html', 'w', encoding='utf-8').write('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=390">' + CSS + b)
print('ok', ALL, HALF)
