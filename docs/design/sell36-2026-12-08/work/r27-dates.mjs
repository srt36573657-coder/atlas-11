// r27 산 날 차례 찾기 — 같은 날 산 길은 시장 하루 오름 줄이 같다 → 줄을 하루씩 밀어 이어 붙여 날 차례를 세운다
//   (때로 나눠 맞추고 재기(시간 덩이 교차 검증) 위해 · 앞날 값을 꾀에 주지 않음)
import {loadSet} from './r27-dp.mjs';
import fs from 'node:fs';
const set = loadSet(process.argv[2] ?? 'work/r27-fit.bin');
const {N, MK} = set, key = (i, a) => MK[i * 40 + a] + ',' + MK[i * 40 + a + 1] + ',' + MK[i * 40 + a + 2];
const byKey = new Map(); // (m1,m2,m3) → 날 번호
const dayOf = new Int32Array(N); const reps = [];
for (let i = 0; i < N; i++) { const k = key(i, 1); let d = byKey.get(k); if (d == null) { d = reps.length; byKey.set(k, d); reps.push(i); } dayOf[i] = d; }
const D = reps.length, next = new Int32Array(D).fill(-1), prev = new Int32Array(D).fill(-1);
for (let d = 0; d < D; d++) { const n2 = byKey.get(key(reps[d], 2)); if (n2 != null && n2 !== d) { next[d] = n2; prev[n2] = d; } }
// 사슬 머리부터 차례 매기기(빠진 날이 있으면 사슬이 끊김 → 끊긴 사슬은 둘째 고리(2날 뒤)로 잇기)
const nextBy = (d, s) => { const n2 = byKey.get(key(reps[d], 1 + s)); return n2 != null && n2 !== d ? n2 : -1; };
const order = new Int32Array(D).fill(-1); let heads = []; for (let d = 0; d < D; d++) if (prev[d] < 0) heads.push(d);
// 끊긴 사슬 잇기: 머리마다 앞 사슬 꼬리에서 s=2..10 날 밀어 닿는지
const tailOf = h => { let d = h, guard = 0; while (next[d] >= 0 && guard++ < D) d = next[d]; return d; };
for (let pass = 0; pass < 3; pass++) for (const h of heads) { if (prev[h] >= 0) continue; for (const h2 of heads) { if (h2 === h) continue; const t = tailOf(h2); if (next[t] >= 0) continue; for (let s = 2; s <= 12; s++) if (nextBy(t, s) === h) { next[t] = h; prev[h] = t; break; } if (prev[h] >= 0) break; } }
heads = []; for (let d = 0; d < D; d++) if (prev[d] < 0) heads.push(d);
let pos = 0; const chains = heads.map(h => { const c = []; let d = h; while (d >= 0 && c.length <= D) { c.push(d); d = next[d]; } return c; });
for (const c of chains) for (const d of c) order[d] = pos++;
const cnt = new Int32Array(D); for (let i = 0; i < N; i++) cnt[dayOf[i]]++;
console.log('산 날', D, '사슬', chains.length, chains.map(c => c.length).join(' '), '매긴 날', pos);
// 덩이(4) — 날 차례로 넷으로 자름 · 경계 앞뒤 40날은 맞추기에서 뺄 표(purge)
const ord = Int32Array.from({length: N}, (_, i) => order[dayOf[i]]);
const of = (process.argv[2] ?? 'work/r27-fit.bin').replace(/\.bin$/, '.ord'); fs.writeFileSync(of, Buffer.from(ord.buffer));
console.log('적음', of, '· 날 차례 0 ~', pos - 1);
