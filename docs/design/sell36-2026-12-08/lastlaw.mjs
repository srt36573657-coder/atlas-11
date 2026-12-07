// results/rNN.md 의 「마지막 법」 줄들 꺼내기(주문 1208-0247 · 한 장에 「이렇게 팔아요」로 씀)
//   lastLaw(md)  = 「마지막 법:」 아래 줄들(다음 칸 「100만 번:」 · 「잣대:」 · 「덧붙임:」 · 머리글 앞까지)
//   plainLaw(md) = 그 가운데 셈 글(rules/ · params · σ · 권하는 말 덧붙임)을 뺀 쉬운 줄 · % → 프로 · 1/3 → 3분의 1
import fs from 'node:fs';
export function lastLaw(md) {
  const out = []; let on = false;
  for (const raw of String(md).split('\n')) {
    const s = raw.trim();
    if (/^(#+\s*)?(\*\*)?마지막 법/.test(s)) { on = true; const rest = s.replace(/^(#+\s*)?(\*\*)?마지막 법(\*\*)?\s*[:：]?\s*(\*\*)?/, '').trim(); if (rest) out.push(rest); continue; }
    if (!on) continue;
    if (/^(#+\s*)?(\*\*)?(100만 번|백만 번|잣대|덧붙임|36단|가설|수학적)/.test(s) || /^#+\s/.test(s)) break;
    if (!s) continue;
    out.push(s.replace(/^([-*•]|\d+[.)])\s+/, ''));
  }
  return out;
}
const META = /rules\/|params|σ|\.mjs|굴려 본 셈|권하/;
export function plainLaw(md) {
  return lastLaw(md)
    .filter(l => !(l.startsWith('(') && META.test(l)))
    .map(l => (/^\(.*\)$/.test(l) && !l.slice(1, -1).includes('(') ? l.slice(1, -1) : l))
    .map(l => l.replace(/(\d)\s*%/g, '$1프로').replace(/(^|[^\d])1\/3(?!\d)/g, '$13분의 1').replace(/(^|[^\d])1\/4(?!\d)/g, '$14분의 1').replace(/\s{2,}/g, ' ').trim())
    .filter(Boolean);
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop()) && process.argv[2]) {
  for (const id of process.argv.slice(2)) { const f = `results/${id}.md`; if (!fs.existsSync(f)) { console.log(id, '없음'); continue; } const x = plainLaw(fs.readFileSync(f, 'utf8')); console.log('==', id, x.length + '줄'); x.forEach(l => console.log('  ' + l)); }
}
