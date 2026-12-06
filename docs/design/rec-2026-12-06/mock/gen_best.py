# 고친 판 두 갈래(주문 1206-2055) — 샘플 3 「물음 넷」 바탕 + 1차 점수 에이전트들이 적은 고칠 것
# A = 번 돈 먼저(얼마 벌었나요? → 샀나요? → 팔았나요? → 파는 줄) · B = 말씀 차례(샀나요? → 팔았나요? → 벌었나요? → 파는 줄)
import json, html, sys
S = '/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/rec2'
F = json.load(open(S + '/facts.json'))


def man(v, sign=True):
    a = abs(int(round(v))); ok = a // 100000000; mm = a // 10000 - ok * 10000
    s = (f'{ok}억 ' if ok else '') + (f'{mm:,}만' if mm else '')
    s = (s.strip() or f'{a:,}') + ' 원'
    return (('+' if v > 0 else '−' if v < 0 else '') + s) if sign else s


def st(v): return 'up' if v > 0 else 'dn' if v < 0 else 'eq'


T = F['total']; B = F['buy']; SO = F['sold']; H = F['held']; L = F['lines']; N = F['days']
BS = F['bestSold'][0]; WS = F['worstSold'][0]; LB = F['lastBuys']
F2 = json.load(open(S + '/facts2.json')); DD = F2['dayDelta']; DS = F2['daySold']
mx = max(l['g'] for l in L)
names = []
for x in LB:
    if x['name'] not in names: names.append(x['name'])
CSS = '''<style>
*{box-sizing:border-box}body{margin:0;background:#F3F6F5;color:#1C2421;font:17px/1.5 -apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;width:390px;word-break:keep-all}
.top{background:#fff;padding:14px 16px 10px;border-bottom:1px solid #E3E8E6}.top h1{margin:0;font-size:24px}.top p{margin:2px 0 0;color:#3D4A45}
.wrap{padding:12px 12px 4px}.card{background:#fff;border:1px solid #DCE6E2;border-radius:16px;padding:14px 16px;margin:0 0 12px}
.q{font-size:20px;font-weight:800;margin:0 0 2px}.big{font-size:34px;font-weight:800;line-height:1.25}.mid{font-size:28px;font-weight:800;line-height:1.25}
.up{color:#D32F2F}.dn{color:#1565C0}.mut{color:#3D4A45}
.row{display:flex;justify-content:space-between;align-items:baseline;gap:8px;padding:9px 0;border-top:1px solid #EEF2F0}
.row b{white-space:nowrap}.note{color:#3D4A45;margin:6px 0 0}
.go{display:flex;align-items:center;justify-content:center;min-height:48px;margin:10px 0 0;border-radius:12px;background:#F3F6F5;font-weight:700;color:#1C2421}
.line{padding:8px 0;border-top:1px solid #EEF2F0}.line:first-of-type{border-top:0}
.lh{display:flex;justify-content:space-between;align-items:baseline;gap:8px}
.bar{height:14px;border-radius:7px;background:#F3D6D6;margin:6px 0 4px;overflow:hidden}.bar i{display:block;height:100%;border-radius:7px;background:#D32F2F}
.line.ref{background:#F3F8F6;border-radius:10px;padding:8px 8px;margin:0 -8px}.tag{display:inline-block;padding:0 8px;border-radius:999px;background:#1C2421;color:#fff;font-size:17px;font-weight:700;margin-left:6px}
.say{background:#F3F8F6;border-radius:12px;padding:10px 12px;margin:8px 0 6px;font-weight:700}
.more{display:grid;grid-template-columns:1fr 1fr;gap:8px}.day{margin:2px 0 4px;font-weight:800}.more span{display:flex;align-items:center;justify-content:center;min-height:48px;border-radius:12px;background:#fff;border:1px solid #DCE6E2;font-weight:700}
.foot{padding:4px 16px 16px;color:#3D4A45}
</style>'''
period = f'11월 13일부터 12월 4일까지 · 장날 {N}일'
dword = '늘었어요' if DD > 0 else '줄었어요'
c_money = f'''<div class="card"><p class="q">얼마 벌었나요?</p><div class="big up">{man(T["g"])}</div>
<p class="day {st(DD)}">12월 3일보다 {man(DD, False)} {dword}</p>
<div class="row"><span>판 것 {SO["n"]:,}번에서</span><b class="{st(SO["g"])}">{man(SO["g"])}</b></div>
<div class="row"><span>들고 있는 것 {H["n"]}번에서</span><b class="{st(H["g"])}">{man(H["g"])}</b></div>
<p class="note">두 줄을 더하면 번 돈이에요. 들고 있는 것은 아직 안 판 것이에요.</p><div class="go">돈 셈 자세히 ›</div></div>'''
c_buy = f'''<div class="card"><p class="q">무엇을 샀나요?</p><div class="mid">{B["n"]:,}번</div>
<p class="note">12월 4일에 산 것 {B["day"]}번 — {html.escape(" · ".join(names[:3]))}</p><div class="go">산 회사 모두 ›</div></div>'''
c_sell = f'''<div class="card"><p class="q">무엇을 팔았나요?</p><div class="mid">{SO["n"]:,}번</div>
<div class="row"><span>12월 4일에 판 것 {DS["n"]}번</span><b class="{st(DS["g"])}">{man(DS["g"])}</b></div>
<div class="row"><span>가장 많이 번 것 <b>{html.escape(BS["name"])}</b></span><b class="{st(BS["g"])}">{man(BS["g"])}</b></div>
<div class="row"><span>가장 많이 잃은 것 <b>{html.escape(WS["name"])}</b></span><b class="{st(WS["g"])}">{man(WS["g"])}</b></div>
<div class="go">판 회사 모두 ›</div></div>'''
rows = []
for l in L:
    w = max(4, round(l['g'] / mx * 100)); ref = l['L'] == 88; drop = round(100 - l['L'], 1)
    dn = f'{drop:g}'
    tag = '<span class="tag">지금 장부</span>' if ref else ''
    rows.append(f'''<div class="line{' ref' if ref else ''}"><div class="lh"><b>{dn}프로 내리면{tag}</b><b class="{st(l["g"])}">{man(l["g"])}</b></div>
<div class="bar"><i class="w{w}"></i></div></div>''')
wcss = '<style>' + ''.join(f'.w{w}{{width:{w}%}}' for w in sorted({max(4, round(l["g"] / mx * 100)) for l in L})) + '</style>'
lo = min(L, key=lambda l: l['g'])
c_line = f'''<div class="card"><p class="q">파는 줄마다 어땠나요?</p><p class="note">그 줄로 팔았다면 번 돈이에요.</p>{''.join(rows)}
<div class="go">파는 줄 날마다 보기 ›</div></div>'''
more = '<div class="card"><p class="q">다른 기록</p><div class="more"><span>기록장</span><span>두 장부</span><span>따져 보기</span><span>일지</span></div></div>'
foot = '<p class="foot">지난 기록을 센 것이에요. 앞날을 맞히지 않고, 사고팔기를 권하지 않아요.</p>'
for key, order in (('A', [c_money, c_buy, c_sell, c_line]), ('B', [c_buy, c_sell, c_money, c_line]), ('F', [c_money, c_buy, c_sell, c_line])):
    body = f'<div class="top"><h1>기록</h1><p>{period}</p></div><div class="wrap">' + ''.join(order) + more + '</div>' + foot
    open(f'{S}/s/best{key}.html', 'w', encoding='utf-8').write('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=390">' + CSS + wcss + body)
print('ok', man(T['g']), man(SO['g']), man(H['g']), BS['name'], man(BS['g']), WS['name'], man(WS['g']), names[:3])
