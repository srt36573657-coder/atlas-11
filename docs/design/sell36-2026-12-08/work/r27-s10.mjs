// r27 가장 좋은 멈춤(뒤에서부터 셈) — train 길로 덩이(며칠씩)마다 「지금 팔기 vs 더 들고 가기」를 견주어 고른 문턱 표(work/r27-*.mjs 로 만듦)
//   몫(TR)마다: 번 몫(로그 · zs 면 ÷ 하루 흔들림 · 9시는 dO 를 더함)이 그 덩이 · 흔들림 칸 문턱 L 이하이면 그 몫(w)을 판다 · −1e9 = 안 팖 · 40장날 장 끝은 엔진이 판다
export const meta = {"id":"r27","name":"가장 좋은 멈춤","idea":"날마다 칸을 보고 더 들 때 얻을 것보다 지금 팔 때가 나으면 판다","params":{"form":"blk","S":3,"sigE":[0.02372,0.03474],"zs":false,"kappa":4,"eta":-0.1007,"k2":0,"margin":0,"slots":null,"fitN":100000,"fitSeed":1048576,"bl":40,"bEdges":null,"tgw":0.0025,"cap":-0.03,"dOpen":0,"tlo":-0.16,"force":true,"M":3,"ws":null,"spread":0.03,"rounds":null,"tr":null}};
const TR = [{"w":0.333333,"sigE":[0.02372,0.03474],"zs":0,"dO":0,"slots":null,"bs":[1,41],"L":[[-0.1425,-0.1375,-0.135]]},{"w":0.333333,"sigE":[0.02372,0.03474],"zs":0,"dO":0,"slots":null,"bs":[1,41],"L":[[-0.0975,-0.0875,-0.0725]]},{"w":0.333333,"sigE":[0.02372,0.03474],"zs":0,"dO":0,"slots":null,"bs":[1,41],"L":[[-0.05,-0.0525,-0.0425]]}];
const bk = (x, e) => { let s = 0; while (s < e.length && x >= e[s]) s++; return s; };
const BI = TR.map(t => { const a = new Int8Array(41); for (let b = 0; b < t.bs.length - 1; b++) for (let d = t.bs[b]; d < t.bs[b + 1]; d++) a[d] = b; return a; });
export function init(c) { c.st.on = TR.map(() => 1); c.st.s = TR.map(t => bk(c.sig, t.sigE)); }
export function see(c, o) {
  const g = Math.log(o.v / c.buy); let f = 0;
  for (let m = 0; m < TR.length; m++) {
    if (!c.st.on[m]) continue; const t = TR[m]; if (t.slots && !t.slots.includes(o.j)) continue;
    const z = (t.zs ? g / c.sig : g) + (o.j === 0 ? t.dO : 0);
    if (z <= t.L[BI[m][o.d]][c.st.s[m]] + 1e-12) { c.st.on[m] = 0; f += t.w; }
  }
  return f > 0 ? {why: g < 0 ? 'L' : 'W', frac: f} : null;
}
