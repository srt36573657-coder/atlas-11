// r29 연습 — 기록 한 번(엔진 그대로 · 이 법은 하나도 팔지 않고 40장날까지 들고 감) · 같은 길에서 「손절 한 칸짜리 몫」 여럿이 어디서 팔렸을지 적음
//   쓰는 법: node work/r29-rec.mjs <tag> '<L json>' [n=50000] [split=train] [seed=20261208]
//   L = {fams:[{name, G, k, date, dd, Hd, tp, lu, la, ta, td, S:[깊이…]}]} — 한 무리(fam) 안의 칸들은 깊이 s 만 다름(얕은 칸이 늘 먼저 닿음)
//   나오는 것: work/r29-rec-<tag>.r.f32(길 × 칸 늘고 준 몫) · .d.f32(판 날) · .json(칸 이름)
import {load, run} from '../engine.mjs';
import {prep, eff, COST} from './r29-lad.mjs';
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const [tag, lj, n = '50000', split = 'train', seed = '20261208'] = process.argv.slice(2);
const L = JSON.parse(lj), F = L.fams, N = +n;
const cols = []; const off = [];
for (const f of F) { off.push(cols.length); for (const s of f.S) cols.push({fam: f.name, s}); }
const K = cols.length, R = new Float32Array(N * K), DY = new Float32Array(N * K), NF = 6, FT = new Float32Array(N * NF);
let row = -1, ptr = null, prs = null, got = new Float64Array(K), dys = new Float64Array(K);
const rule = {
  meta: {id: 'rec', name: 'rec', idea: '', params: {}},
  init(c) { row++; ptr = F.map(() => 0); prs = F.map(f => prep(f.G ?? {}, c)); got.fill(0); dys.fill(0);
    const P = c.past, L = P.length - 1; let mx = 0; for (const x of P) if (x > mx) mx = x;
    FT.set([c.sig, P[L] / P[L - 20] - 1, P[L] / P[0] - 1, P[L] / mx, P[L] / P[L - 5] - 1, c.n], row * NF); },
  see(c, o) {
    const d = o.d, j = o.j, v = o.v, pk = Math.max(c.peak, c.buy);
    for (let fi = 0; fi < F.length; fi++) {
      const f = F[fi], S = f.S, G = f.G ?? {}; let i = ptr[fi]; if (i >= S.length) continue;
      const base = off[fi];
      let all = false;
      if (G.sigCut && c.sig >= G.sigCut) all = true;
      else if (G.H && G.H < 40 && d >= G.H && j === 7) all = true;
      else if (f.date && d >= c.n + (f.dd ?? 0) && j === 0) all = true;
      else if (f.Hd && d >= f.Hd && j === 7) all = true;
      else if (f.tp != null && v >= c.buy * (1 + f.tp)) all = true;
      else if (f.lu != null && pk >= c.buy * (1 + f.lu) && v <= c.buy * (1 + f.la)) all = true;
      else if (f.ta != null && pk >= c.buy * (1 + f.ta) && v <= pk * (1 - f.td)) all = true;
      if (all) { for (; i < S.length; i++) { got[base + i] = v; dys[base + i] = d; } ptr[fi] = i; continue; }
      if (G.check && !G.check.includes(j)) continue;
      const anc = f.k ? c.buy + f.k * (pk - c.buy) : c.buy;
      while (i < S.length && v <= anc * (1 - eff(G, prs[fi], S[i], c, d))) { got[base + i] = v; dys[base + i] = d; i++; }
      ptr[fi] = i;
    }
    if (d === 40 && j === 7) {
      for (let fi = 0; fi < F.length; fi++) for (let i = ptr[fi]; i < F[fi].S.length; i++) { got[off[fi] + i] = v; dys[off[fi] + i] = 40; }
      const b = row * K; for (let k = 0; k < K; k++) { R[b + k] = got[k] / c.buy - 1 - COST; DY[b + k] = dys[k]; }
    }
    return null;
  },
};
load(); const t0 = Date.now();
const m = run({rule, n: N, seed: +seed, split});
const pre = path.join(HERE, 'r29-rec-' + tag);
fs.writeFileSync(pre + '.r.f32', Buffer.from(R.buffer)); fs.writeFileSync(pre + '.d.f32', Buffer.from(DY.buffer)); fs.writeFileSync(pre + '.f.f32', Buffer.from(FT.buffer));
fs.writeFileSync(pre + '.json', JSON.stringify({tag, N, K, seed: +seed, split, cols, fams: F, hold: m[split === 'all' ? 'all' : split]}));
console.log('rec', tag, 'N', N, 'K', K, 'rows', row + 1, 'ms', Date.now() - t0, 'hold mean', (m[split === 'all' ? 'all' : split].mean * 100).toFixed(2));
