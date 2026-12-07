// r27 가장 좋은 멈춤(뒤에서부터 셈) — train 길로 덩이(며칠씩)마다 「지금 팔기 vs 더 들고 가기」를 견주어 고른 문턱 표(work/r27-*.mjs 로 만듦)
//   몫(TR)마다: 덩이 첫 때에 칸(흔들림 칸 × 어제 장 끝 번 몫 칸 × 산 뒤 시장 오름 칸 × 산 뒤 흔들림 칸)을 정하고,
//   번 몫(로그 · zs 면 ÷ 하루 흔들림 · 9시는 dO 를 더함)이 그 덩이 · 칸의 문턱 L 이하이면 그 몫(w)을 판다 · −1e9 = 안 팖 · 40장날 장 끝은 엔진이 판다
export const meta = {"id":"r27","name":"가장 좋은 멈춤","idea":"날마다 칸을 보고 더 들 때 얻을 것보다 지금 팔 때가 나으면 판다","params":{"form":"blk","S":9,"sigE":[0.015,0.02,0.025,0.03,0.035,0.04,0.05,0.06],"zs":false,"kappa":4,"eta":-0.09877,"k2":0,"margin":0,"slots":null,"fitN":200000,"fitSeed":1048576,"bl":40,"bEdges":null,"tgw":0.0025,"cap":0.3,"dOpen":0,"tlo":-0.3,"force":true,"sx":{"a":{"f":12,"e":[0.035]},"b":{"f":3,"e":[-0.01,0.072]}},"shrink":0,"M":3,"ws":null,"spread":0.03,"rounds":null,"tr":null}};
const TR = [{"w":0.333333,"sigE":[0.015,0.02,0.025,0.03,0.035,0.04,0.05,0.06],"sx":{"a":{"f":12,"e":[0.035]},"b":{"f":3,"e":[-0.01,0.072]}},"zs":0,"dO":0,"slots":null,"bs":[1,41],"L":[[-0.3,-0.3,-0.135,-0.3,-0.3,0.0075,-0.1575,-0.15,-0.16,-0.3,-0.3,-0.3,-0.205,-0.17,-0.1425,-0.1,-0.1425,-0.25,-0.2875,-0.14,-0.1325,-0.185,-0.29,-0.1475,-0.29,-0.1625,-0.12,-0.2875,-0.245,-0.1375,-0.07,-0.155,-0.08,0.0125,0.0125,-0.265,-0.1225,-0.145,-0.1225,-0.1375,-0.125,-0.26,0.0475,-0.14,0.0375,-0.245,-0.23,-0.2625,-0.18,-0.0975,-0.0875,0.085,0.05,0.085]]},{"w":0.333333,"sigE":[0.015,0.02,0.025,0.03,0.035,0.04,0.05,0.06],"sx":{"a":{"f":12,"e":[0.035]},"b":{"f":3,"e":[-0.01,0.072]}},"zs":0,"dO":0,"slots":null,"bs":[1,41],"L":[[-0.3,-0.3,-0.09,-0.3,-0.3,0.0075,-0.14,-0.08,-0.085,-0.3,-0.3,-0.3,0.0225,-0.065,-0.09,-0.11,-0.1,-0.0125,0.0325,-0.08,-0.085,-0.09,0.025,-0.075,0.0125,-0.0625,-0.1025,0.02,-0.0125,-0.0675,-0.07,-0.0575,-0.085,0.0125,0.0125,-0.0025,-0.115,-0.07,-0.0775,-0.075,-0.0775,0.01,0.0475,-0.105,0.0375,0.0525,0.03,0.07,0.085,-0.08,-0.085,0.085,0.05,0.085]]},{"w":0.333333,"sigE":[0.015,0.02,0.025,0.03,0.035,0.04,0.05,0.06],"sx":{"a":{"f":12,"e":[0.035]},"b":{"f":3,"e":[-0.01,0.072]}},"zs":0,"dO":0,"slots":null,"bs":[1,41],"L":[[-0.3,-0.3,-0.065,-0.3,-0.3,0.0075,0,-0.0575,-0.0425,-0.01,0.035,0.02,0.0225,-0.0425,-0.0475,-0.0725,-0.0425,-0.0125,0.0325,-0.0525,-0.0575,-0.0025,0.025,-0.0225,0.0125,-0.0475,-0.05,0.02,-0.0125,-0.0575,-0.07,-0.0475,-0.0725,0.0125,0.0125,-0.0025,-0.0375,-0.0475,-0.06,-0.045,-0.06,0.01,0.0475,0.08,0.0375,0.0525,0.03,0.07,0.085,-0.0775,0.03,0.085,0.05,0.085]]}];
const bk = (x, e) => { let s = 0; while (e && s < e.length && x >= e[s]) s++; return s; };
const BI = TR.map(t => { const a = new Int8Array(41); for (let b = 0; b < t.bs.length - 1; b++) for (let d = t.bs[b]; d < t.bs[b + 1]; d++) a[d] = b; return a; });
const pf = (p, f, sig) => { const L = p.length - 1; if (f === 2) return Math.log(p[L] / p[L - 20]); if (f === 3) return Math.log(p[L] / p[L - 5]); if (f === 4) return Math.log(p[L] / p[L - 1]);
  if (f === 5) { let hi = 0; for (const v of p) if (v > hi) hi = v; return Math.log(hi / p[L]); }
  const r = []; for (let q = L - 19; q <= L; q++) r.push(Math.log(p[q] / p[q - 1]));
  if (f === 8) return Math.log(p[L] / p[0]);
  if (f === 9) { let s1 = 0, s2 = 0; for (let q = 10; q < 20; q++) { s1 += r[q]; s2 += r[q] * r[q]; } return Math.sqrt(Math.max(0, s2 / 10 - (s1 / 10) ** 2)) / sig; }
  if (f === 10) { let mx = 0; for (const x of r) if (Math.abs(x) > mx) mx = Math.abs(x); return mx / sig; }
  if (f === 11) { let up = 0; for (const x of r) if (x > 0) up++; return up / 20; }
  if (f === 12) { let h = 0; for (let q = L - 19; q <= L; q++) if (p[q] > h) h = p[q]; return Math.log(h / p[L]); }
  if (f === 13) return Math.log(p[L] / p[L - 10]);
  return 0; };
function stateOf(c, t, d0) {
  const sx = t.sx; let st = bk(c.sig, t.sigE);
  if (sx.a) st = st * (sx.a.e.length + 1) + bk(pf(c.past, sx.a.f, c.sig), sx.a.e);
  if (sx.b) st = st * (sx.b.e.length + 1) + bk(pf(c.past, sx.b.f, c.sig), sx.b.e);
  if (sx.c) st = st * (sx.c.e.length + 1) + bk(pf(c.past, sx.c.f, c.sig), sx.c.e);
  if (sx.g) st = st * (sx.g.length + 1) + bk(d0 >= 2 ? Math.log(c.closes[d0 - 1] / c.buy) : 0, sx.g);
  if (sx.m) { let m = 0; for (let q = 1; q <= d0 - 1; q++) m += c.mkt[q]; st = st * (sx.m.length + 1) + bk(m, sx.m); }
  if (sx.v) { let rv = 1; if (d0 - 1 >= 3) { let s1 = 0, s2 = 0, nn = 0, pv = 0; for (let q = 1; q <= d0 - 1; q++) { const cc = Math.log(c.closes[q] / c.buy), x = cc - pv; pv = cc; s1 += x; s2 += x * x; nn++; } rv = Math.sqrt(Math.max(0, s2 / nn - (s1 / nn) ** 2)) / c.sig; } st = st * (sx.v.length + 1) + bk(rv, sx.v); }
  return st;
}
export function init(c) { c.st.on = TR.map(() => 1); c.st.b = TR.map(() => -1); c.st.s = TR.map(() => 0); }
export function see(c, o) {
  const g = Math.log(o.v / c.buy); let f = 0;
  for (let m = 0; m < TR.length; m++) {
    if (!c.st.on[m]) continue; const t = TR[m], b = BI[m][o.d];
    if (b !== c.st.b[m]) { c.st.b[m] = b; c.st.s[m] = stateOf(c, t, t.bs[b]); }
    if (t.slots && !t.slots.includes(o.j)) continue;
    const z = (t.zs ? g / c.sig : g) + (o.j === 0 ? t.dO : 0);
    if (z <= t.L[b][c.st.s[m]] + 1e-12) { c.st.on[m] = 0; f += t.w; }
  }
  return f > 0 ? {why: g < 0 ? 'L' : 'W', frac: f} : null;
}
