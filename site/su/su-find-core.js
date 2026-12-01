/* 회사 찾기 셈(주문 1120-1447) — 화면 없이 셀 수 있게 따로 둠(시험 tests/atlas11/su-find.test.mjs) · su-find.js 가 씀 */
export const FIND_URL = '/atlas/data/mkt.json';
export const FIND_MAX = 8;
/** 값이 멈췄을 수 있는 후보(주문 1202-0017) — 한 달 줄(mkt.json l · 21점)이 모두 같음 · 회사 쪽 STILL_N 과 같은 수
 *  새로 들어온 회사도 값 줄이 짧아 앞을 같은 값으로 채워 같아 보이므로 꼬리표는 회사 값 줄로 다시 센 뒤에만(su-find.js) */
export const FIND_STILL_N = 20;
export const flatOf = l => Array.isArray(l) && l.length > FIND_STILL_N && l.every(v => v === l[0]);
const CODE = /^[0-9A-Z]{6}$/;
const norm = t => String(t ?? '').normalize('NFC').toLowerCase().replace(/[\s·.\-()]/g, '');

/** 찾기 — [{code, name, ind, r, flat}] · r = 0 같음 · 1 앞이 같음 · 2 이름 속 · 3 업종 속 · flat = 한 달 줄이 모두 같음(후보) · 많아야 n개 */
export function findCo(M, q, n = FIND_MAX) {
  const Q = norm(q); if (!Q) return [];
  const co = M && typeof M === 'object' && M.companies && typeof M.companies === 'object' ? M.companies : {}, out = [];
  for (const [code, o] of Object.entries(co)) {
    if (!CODE.test(code) || typeof o?.n !== 'string' || !o.n) continue;
    const nm = norm(o.n), ind = typeof o.i === 'string' ? norm(o.i) : '', c = code.toLowerCase();
    const r = nm === Q || c === Q ? 0 : nm.startsWith(Q) || c.startsWith(Q) ? 1 : nm.includes(Q) ? 2 : ind && ind.includes(Q) ? 3 : -1;
    if (r >= 0) out.push({code, name: o.n, ind: typeof o.i === 'string' ? o.i : '', r, flat: flatOf(o.l)});
  }
  out.sort((a, b) => a.r - b.r || a.name.length - b.name.length || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0) || (a.code < b.code ? -1 : 1));
  return out.slice(0, n);
}
