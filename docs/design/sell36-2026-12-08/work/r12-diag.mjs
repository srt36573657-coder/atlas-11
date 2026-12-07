// r12 진단 — 정한 날의 때마다 값을 모아 「9시 틈 크기별로 몇 시에 팔면 얼마」를 본다(train · seed 20261208)
// 쓰는 법: node work/r12-diag.mjs [what=gap] [n=50000]
// 파는 법 쪽은 c · o 만 본다 — 엔진이 주는 값만 모음(앞날 값 · data.json 안 봄)
import {load, run} from '../engine.mjs';
const what = process.argv[2] ?? 'gap', N = +(process.argv[3] ?? 50000), L = +(process.argv[4] ?? 0);
const recs = [];
// 정한 날까지 들고 있다가(손절 L 켜면 손절) 정한 날 9시 ~ 장 끝 값을 모두 적고 장 끝에 판다
const rule = {
  meta: {id: 'diag'},
  init(c) { c.st.v = []; c.st.cut = false; },
  see(c, o) {
    if (L > 0 && o.d < c.n && o.v <= c.buy * (1 - L)) { recs.push({cut: true, sig: c.sig, n: c.n}); return {why: 'c'}; }
    if (o.d < c.n) return null;
    if (o.j === 0) { c.st.g = Math.log(o.v / o.prev); c.st.prevRet = o.prev / c.buy - 1; }
    c.st.v[o.j] = o.v;
    if (o.j === 7) { recs.push({sig: c.sig, n: c.n, g: c.st.g, x: c.st.g / c.sig, buy: c.buy, v: c.st.v.slice(), pr: c.st.prevRet, mk: c.mkt[c.mkt.length - 1]}); return {why: 'd7'}; }
    return null;
  },
};
load(); run({rule, n: N, seed: 20261208, split: 'train'});
const R = recs.filter(r => !r.cut);
const f = (x, d = 3) => (x * 100).toFixed(d);
function table(key, edges, label) {
  console.log(`\n== ${label}: 칸마다 (j 때 값 − 9시 값)/산 값 의 고른 값(프로) · 맨 끝 = 가장 나은 때`);
  for (let b = 0; b < edges.length - 1; b++) {
    const S = R.filter(r => key(r) >= edges[b] && key(r) < edges[b + 1]); if (!S.length) continue;
    const m = [0, 1, 2, 3, 4, 5, 6, 7].map(j => S.reduce((s, r) => s + (r.v[j] - r.v[0]) / r.buy, 0) / S.length);
    const se = Math.sqrt(S.reduce((s, r) => s + ((r.v[7] - r.v[0]) / r.buy - m[7]) ** 2, 0) / S.length / S.length);
    const best = m.indexOf(Math.max(...m));
    console.log(`[${String(edges[b]).padStart(5)},${String(edges[b + 1]).padStart(5)}) n=${String(S.length).padStart(5)} ` + m.map(x => f(x, 2).padStart(6)).join(' ') + `  se7=${f(se, 2)} best=j${best}`);
  }
}
if (what === 'gap') {
  table(r => r.x, [-99, -1.2, -0.8, -0.5, -0.3, -0.15, 0, 0.15, 0.3, 0.5, 0.7, 0.9, 1.2, 99], 'x = 9시 틈/σ');
  table(r => r.g, [-9, -0.03, -0.015, -0.007, 0, 0.007, 0.015, 0.03, 9], 'g = 9시 틈(로그)');
  table(r => r.sig, [0, 0.015, 0.02, 0.025, 0.03, 0.04, 0.05, 9], 'σ(산 날 앞 60날 흔들림)');
  table(r => r.pr, [-9, -0.08, -0.04, -0.02, 0, 0.02, 0.04, 0.08, 9], '어제 장 끝 기준 이익(산 값 대비)');
  table(r => r.n, [3, 4, 5, 6, 7, 8, 9, 10], '정한 날 n');
}
// 장 중 신호: j 때까지 9시 대비 움직임 y = ln(v_j/v_0)/σ 칸마다 (장 끝 − j 때)/산 값 — 양수면 기다림이 낫다
if (what === 'intra') {
  const groups = {all: r => true, hold: r => !(r.x >= 0 && r.x < 0.7), sell9: r => r.x >= 0 && r.x < 0.7};
  for (const [gname, gf] of Object.entries(groups)) for (const j of [1, 2, 3, 4, 5, 6]) {
    const ed = [-99, -2, -1.5, -1, -0.6, -0.3, 0, 0.3, 0.6, 1, 1.5, 2, 99];
    const row = [];
    for (let b = 0; b < ed.length - 1; b++) {
      const S = R.filter(r => gf(r)).filter(r => { const y = Math.log(r.v[j] / r.v[0]) / r.sig; return y >= ed[b] && y < ed[b + 1]; });
      if (S.length < 30) { row.push('   .  '); continue; }
      const m = S.reduce((s, r) => s + (r.v[7] - r.v[j]) / r.buy, 0) / S.length;
      row.push((f(m, 2) + '/' + S.length).padStart(11));
    }
    console.log(`${gname.padEnd(5)} j${j} ` + row.join(' '));
  }
  console.log('칸 경계 y:', '[-99,-2,-1.5,-1,-0.6,-0.3,0,0.3,0.6,1,1.5,2,99]');
}
// 어제 장 끝 기준: y = ln(v_j/어제 장 끝)/σ 칸마다 (장 끝 − j 때)/산 값
if (what === 'intraP') {
  const ed = [-99, -2, -1.5, -1, -0.6, -0.3, 0, 0.3, 0.6, 0.9, 1.2, 1.5, 2, 99];
  for (const j of [0, 1, 2, 3, 4, 5, 6]) {
    const row = [];
    for (let b = 0; b < ed.length - 1; b++) {
      const S = R.filter(r => { const y = Math.log(r.v[j] / (r.v[0] / Math.exp(r.g))) / r.sig; return y >= ed[b] && y < ed[b + 1]; });
      if (S.length < 30) { row.push('      .    '); continue; }
      const m = S.reduce((s, r) => s + (r.v[7] - r.v[j]) / r.buy, 0) / S.length;
      row.push((f(m, 2) + '/' + S.length).padStart(11));
    }
    console.log(`j${j} ` + row.join(' '));
  }
  console.log('칸 경계 y:', JSON.stringify(ed));
}
console.log('\nrecs', R.length, 'cut', recs.length - R.length);
