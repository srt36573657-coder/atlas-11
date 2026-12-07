// r26 — 길마다 산 날의 차례 찾기(시장 하루 오름 줄의 겹침으로 날을 잇는다 · 날짜 값은 안 씀)
//   쓰는 법(라이브러리): import {dateOrder} from './r26-dates.mjs'; dateOrder(S) → Int32Array(N) 산 날 차례(0 = 가장 이른 날)
export function dateOrder(S) {
  const {N, MK} = S, key = (p, o) => { const b = p * 40; return MK[b + o].toFixed(9) + ',' + MK[b + o + 1].toFixed(9) + ',' + MK[b + o + 2].toFixed(9) + ',' + MK[b + o + 3].toFixed(9); };
  const groups = new Map(), gOf = new Int32Array(N); let G = 0; const rep = [];
  for (let p = 0; p < N; p++) { const k = key(p, 1); let g = groups.get(k); if (g == null) { g = G++; groups.set(k, g); rep.push(p); } gOf[p] = g; }
  const next = new Int32Array(G).fill(-1), prev = new Int32Array(G).fill(-1);
  for (let g = 0; g < G; g++) { for (const sh of [1, 2, 3]) { const k = key(rep[g], 1 + sh); const h = groups.get(k); if (h != null && h !== g) { if (prev[h] === -1) { next[g] = h; prev[h] = g; } break; } } }
  const starts = []; for (let g = 0; g < G; g++) if (prev[g] === -1) starts.push(g);
  const order = new Int32Array(G).fill(-1); let idx = 0; const chains = [];
  for (const s of starts) { const ch = []; for (let g = s; g !== -1 && order[g] === -1; g = next[g]) { order[g] = 0; ch.push(g); } chains.push(ch); }
  chains.sort((a, b) => b.length - a.length);
  // 사슬이 여럿이면(빠진 날) 긴 사슬을 바탕으로 둠 — 짧은 사슬은 끝에 붙임(드묾)
  for (const ch of chains) for (const g of ch) order[g] = idx++;
  const out = new Int32Array(N); for (let p = 0; p < N; p++) out[p] = order[gOf[p]];
  return {date: out, nDates: G, chains: chains.map(c => c.length)};
}
