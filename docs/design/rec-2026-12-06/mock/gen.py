# 기록 창 샘플 아홉(주문 1206-2055) — 진짜 장부 숫자(12월 4일까지) · 휴대폰 390 폭 · 흰 바탕 · 빨강 = 늘어남 · 파랑 = 줄어듦 · 글씨 17 넘게 · 퍼센트 기호 없음
import json, html
S='/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/rec2'
F=json.load(open(S+'/facts.json'))
def man(v, sign=True):
    a=abs(int(round(v))); m=a//10000; ok=a//100000000; mm=m-ok*10000
    s=(f'{ok}억 ' if ok else '')+(f'{mm:,}만' if mm else '')
    s=(s.strip() or f'{a:,}')+' 원'
    if not sign: return s
    return ('+' if v>0 else '−' if v<0 else '')+s
def won(v): return f'{int(round(v)):,}원'
def st(v): return 'up' if v>0 else 'dn' if v<0 else 'eq'
T=F['total']; B=F['buy']; SO=F['sold']; H=F['held']; L=F['lines']; N=F['days']
nx={96.5:64,94.5:47,92.5:42,90.5:29,88.5:22,88:16,86.5:16}
mx=max(l['g'] for l in L)
best=max(L,key=lambda l:l['g'])
CSS='''<style>
*{box-sizing:border-box}body{margin:0;background:#fff;color:#1C2421;font:17px/1.5 -apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;width:390px}
.top{padding:14px 16px 8px;border-bottom:1px solid #E3E8E6}.top h1{margin:0;font-size:24px}.top p{margin:2px 0 0;color:#3D4A45}
.sec{padding:14px 16px;border-bottom:8px solid #F3F6F5}.sec h2{margin:0 0 8px;font-size:20px}
.big{font-size:34px;font-weight:800;line-height:1.2}.up{color:#D32F2F}.dn{color:#1565C0}.eq{color:#1C2421}
.mut{color:#3D4A45}.row{display:flex;justify-content:space-between;gap:8px;align-items:baseline;padding:8px 0;border-top:1px solid #EEF2F0}
.row:first-child{border-top:0}.tiles{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}.tile{background:#F3F8F6;border-radius:12px;padding:10px;text-align:center}
.tile b{display:block;font-size:22px}.bar{height:22px;border-radius:6px;background:#F3D6D6;position:relative;margin:4px 0 2px}.bar i{position:absolute;left:0;top:0;bottom:0;border-radius:6px;background:#D32F2F}
.bar.ref i{background:#7C8C86}.tag{display:inline-block;font-size:17px;padding:0 8px;border-radius:999px;background:#E8EEEC;color:#3D4A45;margin-left:6px}
.seg{display:flex;gap:6px;margin:4px 0 10px}.seg span{flex:1;text-align:center;padding:10px 0;border-radius:10px;background:#F3F6F5;font-weight:700}.seg span.on{background:#1C2421;color:#fff}
.card{border:1px solid #DCE6E2;border-radius:14px;padding:12px 14px;margin:0 0 10px}.q{font-size:20px;font-weight:800;margin:0 0 4px}
.rcpt{border:2px dashed #7C8C86;border-radius:6px;padding:12px 14px;font-variant-numeric:tabular-nums}.rcpt .row{border-top:1px dotted #B9C4C0}
table{width:100%;border-collapse:collapse;font-size:17px}td,th{padding:7px 4px;border-bottom:1px solid #EEF2F0;text-align:right}td:first-child,th:first-child{text-align:left}th{color:#3D4A45;font-weight:700}
.flow{display:flex;height:40px;border-radius:8px;overflow:hidden;margin:6px 0}.flow i{display:block}.dot{display:inline-block;width:14px;height:14px;border-radius:50%;margin-right:6px;vertical-align:-1px}
.note{font-size:17px;color:#3D4A45;margin:6px 0 0}
</style>'''
HEAD=lambda t,sub: f'<div class="top"><h1>{t}</h1><p>{sub}</p></div>'
FOOT='<div class="sec"><p class="note">지난 기록을 센 것이에요. 앞날을 맞히지 않고, 사고팔기를 권하지 않아요.</p></div>'
period=f'11월 13일부터 12월 4일까지 장날 {N}일'
def lines_bars(withnext=False, ref_tag=True):
    out=[]
    for l in L:
        w=max(4,round(l['g']/mx*100)); ref=l['L']==88
        tag=' <span class="tag">지금 진짜 장부</span>' if ref and ref_tag else ''
        nxt=f'<div class="note">12월 7일 아침 줄 밑이라 팔 것 {nx[l["L"]]}번</div>' if withnext else ''
        out.append(f'<div style="margin:8px 0"><div class="row" style="border:0;padding:0"><b>{l["L"]}원 줄{tag}</b><b class="{st(l["g"])}">{man(l["g"])}</b></div><div class="bar{" ref" if ref else ""}"><i style="width:{w}%"></i></div>{nxt}</div>')
    return ''.join(out)
LS=F['lastSold']; LB=F['lastBuys']; BS=F['bestSold']; WS=F['worstSold']
def sold_rows(a, n=3):
    return ''.join(f'<div class="row"><span><b>{html.escape(x["name"])}</b><br><span class="mut">{won(x["buy"])} → {won(x["sell"])}</span></span><b class="{st(x["g"])}">{man(x["g"])}</b></div>' for x in a[:n])
def buy_rows(a, n=3):
    return ''.join(f'<div class="row"><b>{html.escape(x["name"])}</b><span>{won(x["buy"])}에 10주</span></div>' for x in a[:n])
S1=HEAD('기록','한 장 요약')+f'''<div class="sec"><p class="mut" style="margin:0">지금까지 번 돈</p><div class="big up">{man(T["g"])}</div><p class="note">{period}</p></div>
<div class="sec"><div class="tiles"><div class="tile">산 것<b>{B["n"]:,}번</b></div><div class="tile">판 것<b>{SO["n"]:,}번</b></div><div class="tile">들고 있음<b>{H["n"]}번</b></div></div></div>
<div class="sec"><h2>파는 줄마다 번 돈</h2><p class="note" style="margin:0 0 4px">{period} 그 줄로 팔았다면</p>{lines_bars()}</div>
<div class="sec"><h2>12월 4일에 판 것</h2>{sold_rows(LS)}</div>'''+FOOT
S2=HEAD('기록','통장처럼')+f'''<div class="sec"><p class="mut" style="margin:0">남은 돈 바뀐 것</p><div class="big up">{man(T["g"])}</div></div>
<div class="sec"><h2>12월 4일(금)</h2>{''.join(f'<div class="row"><span>판 <b>{html.escape(x["name"])}</b></span><b class="{st(x["g"])}">{man(x["g"])}</b></div>' for x in LS[:3])}{''.join(f'<div class="row"><span>산 <b>{html.escape(x["name"])}</b></span><span>{won(x["buy"]*10)}</span></div>' for x in LB[:2])}<p class="note">그날 산 것 {B["day"]}번 · 판 것 {SO["day"]}번</p></div>
<div class="sec"><h2>12월 3일(목)</h2><div class="row"><span>판 것 모두</span><b class="up">…</b></div><div class="row"><span>산 것 모두</span><span>…</span></div></div>
<div class="sec"><h2>파는 줄마다</h2><table><tr><th>줄</th><th>번 돈</th></tr>{''.join(f'<tr><td>{l["L"]}원{" (지금)" if l["L"]==88 else ""}</td><td class="{st(l["g"])}">{man(l["g"])}</td></tr>' for l in L)}</table></div>'''+FOOT
S3=HEAD('기록','물음 넷')+f'''<div class="sec"><div class="card"><p class="q">무엇을 샀나요?</p><div class="big" style="font-size:28px">{B["n"]:,}번</div><p class="note">12월 4일에는 {B["day"]}번 · {", ".join(html.escape(x["name"]) for x in LB[:3])}</p></div>
<div class="card"><p class="q">무엇을 팔았나요?</p><div class="big" style="font-size:28px">{SO["n"]:,}번</div><p class="note">가장 많이 번 것 {html.escape(BS[0]["name"])} {man(BS[0]["g"])}</p></div>
<div class="card"><p class="q">얼마 벌었나요?</p><div class="big up" style="font-size:28px">{man(T["g"])}</div><p class="note">판 것 {man(SO["g"])} · 들고 있는 것 {man(H["g"])}</p></div>
<div class="card"><p class="q">파는 줄마다 어땠나요?</p>{lines_bars(ref_tag=True)}</div></div>'''+FOOT
S4=HEAD('기록','갈래 넷 — 번 돈을 누른 때')+f'''<div class="sec"><div class="seg"><span>산 것</span><span>판 것</span><span class="on">번 돈</span><span>파는 줄</span></div>
<div class="big up">{man(T["g"])}</div><p class="note">{period}</p>
<div class="row"><span>판 것에서</span><b class="{st(SO["g"])}">{man(SO["g"])}</b></div><div class="row"><span>들고 있는 것에서</span><b class="{st(H["g"])}">{man(H["g"])}</b></div><div class="row"><span>산 돈 모두</span><span>{man(T["c"],False)}</span></div></div>
<div class="sec"><h2>가장 많이 번 판 것</h2>{sold_rows(BS)}</div><div class="sec"><h2>가장 많이 잃은 판 것</h2>{sold_rows(WS)}</div>'''+FOOT
S5=HEAD('기록','파는 줄 먼저')+f'''<div class="sec"><h2>파는 줄마다 번 돈</h2><p class="note" style="margin:0 0 4px">{period} 그 줄로 팔았다면</p>{lines_bars(withnext=True)}
<p class="note">가장 많이 번 줄은 {best["L"]}원 줄이에요.</p></div>
<div class="sec"><div class="row"><span>산 것</span><b>{B["n"]:,}번</b></div><div class="row"><span>판 것</span><b>{SO["n"]:,}번</b></div><div class="row"><span>번 돈(지금 88원 줄)</span><b class="up">{man(T["g"])}</b></div></div>'''+FOOT
S6=HEAD('기록','영수증')+f'''<div class="sec"><div class="rcpt"><div class="row"><span>산 돈 모두 · {B["n"]:,}번</span><span>{man(T["c"],False)}</span></div>
<div class="row"><span>판 돈 · {SO["n"]:,}번</span><span>{man(SO["v"],False)}</span></div><div class="row"><span>들고 있는 값 · {H["n"]}번</span><span>{man(H["v"],False)}</span></div>
<div class="row" style="border-top:2px solid #1C2421"><b>번 돈</b><b class="up" style="font-size:24px">{man(T["g"])}</b></div></div><p class="note">{period}</p></div>
<div class="sec"><h2>파는 줄 영수증</h2><div class="rcpt">{''.join(f'<div class="row"><span>{l["L"]}원 줄{" · 지금" if l["L"]==88 else ""}</span><b class="{st(l["g"])}">{man(l["g"])}</b></div>' for l in L)}</div></div>'''+FOOT
S7=HEAD('기록','주식 앱처럼')+f'''<div class="sec"><p class="mut" style="margin:0">가짜 돈 모두 합친 값</p><div class="big">{man(T["c"]+T["g"],False)}</div><p class="up" style="margin:0;font-weight:800">{man(T["g"])} · 3.5프로 늘었어요</p></div>
<div class="sec"><h2>들고 있는 것 {H["n"]}번</h2><div class="row"><span>산 값 {man(H["c"],False)}</span><b class="{st(H["g"])}">{man(H["g"])}</b></div><h2 style="margin-top:12px">판 것 {SO["n"]:,}번</h2><div class="row"><span>판 셈 번 돈</span><b class="{st(SO["g"])}">{man(SO["g"])}</b></div>{sold_rows(LS,2)}</div>
<div class="sec"><h2>파는 줄 바꿔 보기</h2><div class="seg">{''.join(f'<span class="{"on" if l["L"]==88 else ""}">{l["L"]}</span>' for l in L[:4])}</div><div class="seg">{''.join(f'<span class="{"on" if l["L"]==88 else ""}">{l["L"]}</span>' for l in L[4:])}</div><p class="note">88원 줄이면 {man(T["g"])} · 누르면 그 줄 숫자로 바뀌어요</p></div>'''+FOOT
tot=SO['v']+H['v']; wS=round(SO['v']/tot*100)
S8=HEAD('기록','돈의 흐름 한 줄')+f'''<div class="sec"><h2>산 돈이 어디로 갔나</h2><div class="row" style="border:0"><span>산 돈 {man(T["c"],False)}</span></div>
<div class="flow"><i style="width:{wS}%;background:#455A64"></i><i style="width:{100-wS}%;background:#26A69A"></i></div>
<p class="note"><span class="dot" style="background:#455A64"></span>판 돈 {man(SO["v"],False)} <span class="dot" style="background:#26A69A;margin-left:8px"></span>들고 있는 값 {man(H["v"],False)}</p>
<div class="row"><b>그래서 번 돈</b><b class="up" style="font-size:26px">{man(T["g"])}</b></div></div>
<div class="sec"><h2>파는 줄마다 번 돈</h2>{''.join(f'<div class="row"><span>{l["L"]}원 줄{" · 지금" if l["L"]==88 else ""}</span><span><span class="dot" style="background:{"#D32F2F" if l["g"]>0 else "#1565C0"};width:{8+round(l["g"]/mx*14)}px;height:{8+round(l["g"]/mx*14)}px"></span><b class="{st(l["g"])}">{man(l["g"])}</b></span></div>' for l in L)}</div>'''+FOOT
S9=HEAD('기록','표 하나')+f'''<div class="sec"><table><tr><th></th><th>번</th><th>돈</th></tr><tr><td>산 것</td><td>{B["n"]:,}</td><td>{man(T["c"],False)}</td></tr><tr><td>판 것</td><td>{SO["n"]:,}</td><td class="up">{man(SO["g"])}</td></tr><tr><td>들고 있음</td><td>{H["n"]}</td><td class="dn">{man(H["g"])}</td></tr><tr><td><b>모두</b></td><td></td><td class="up"><b>{man(T["g"])}</b></td></tr></table></div>
<div class="sec"><h2>파는 줄마다</h2><table><tr><th>줄</th><th>판 것</th><th>번 돈</th></tr>{''.join(f'<tr><td>{l["L"]}원{" ★" if l["L"]==88 else ""}</td><td>{l["ns"]:,}</td><td class="{st(l["g"])}">{man(l["g"])}</td></tr>' for l in L)}</table><p class="note">★ 지금 진짜 장부 · {period} 그 줄로 팔았다면</p></div>'''+FOOT
NAMES=['한 장 요약','통장처럼','물음 넷','갈래 넷','파는 줄 먼저','영수증','주식 앱처럼','돈의 흐름','표 하나']
for i,b in enumerate([S1,S2,S3,S4,S5,S6,S7,S8,S9],1):
    open(f'{S}/s/s{i}.html','w',encoding='utf-8').write('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=390">'+CSS+b)
json.dump(NAMES,open(S+'/names.json','w'),ensure_ascii=False)
print('ok', best['L'], man(best['g']), man(T['g']))
