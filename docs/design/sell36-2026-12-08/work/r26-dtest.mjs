import * as L from './r26-lib.mjs'; import {dateOrder} from './r26-dates.mjs';
const S = L.loadSet([[1048576, 100000], [3145728, 100000], [4194304, 100000], [2097152, 60000]]);
const r = dateOrder(S); console.log('dates', r.nDates, 'chains', r.chains.slice(0, 10).join(','), 'n chains', r.chains.length);
// 날 차례별 시장 오름이 이어지는지 점검: 날 i 의 MK[2] 가 날 i+1 의 MK[1] 과 같은가
const firstP = new Map(); for (let p = 0; p < S.N; p++) if (!firstP.has(r.date[p])) firstP.set(r.date[p], p);
let ok = 0, bad = 0; for (let i = 0; i < r.nDates - 1; i++) { const a = firstP.get(i), b = firstP.get(i + 1); if (Math.abs(S.MK[a * 40 + 2] - S.MK[b * 40 + 1]) < 1e-7) ok++; else bad++; }
console.log('shift-1 links ok', ok, 'not', bad);
