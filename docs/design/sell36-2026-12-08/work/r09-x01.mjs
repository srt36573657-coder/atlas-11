// 판 훑기 1 — 작업대 맞춤 확인 + 손절 · 들고 있는 날의 모양
import {mk} from './r09-mk.mjs';
export const runs = [];
runs.push({label: 'b2 재현(나눔 없음)', p: {}});
runs.push({label: 'b0 재현(정한 날만)', p: {stop: 9, preTrail: null}});
runs.push({label: 'b3 재현(40장날)', p: {stop: 9, preTrail: null, preDate: null}});
for (const s of [0.06, 0.08, 0.10, 0.12, 0.15]) runs.push({label: `손절 ${s} · 40장날`, p: {stop: s, preTrail: null, preDate: null}});
for (const s of [0.06, 0.08, 0.10, 0.12]) runs.push({label: `손절 ${s} · 정한 날`, p: {stop: s, preTrail: null}});
for (const k of [0, 3, 6, 10, 15]) runs.push({label: `손절 0.08 · n+${k}`, p: {stop: 0.08, preTrail: null, preDate: k}});
