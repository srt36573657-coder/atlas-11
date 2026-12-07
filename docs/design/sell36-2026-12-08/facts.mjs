// 끝 보고 · 카톡 · 장부 · 프로젝트 글에 쓸 숫자 뽑기(sell36.json) — node facts.mjs
import fs from 'node:fs'; import {plainLaw} from './lastlaw.mjs';
const R = JSON.parse(fs.readFileSync('sell36.json', 'utf8')), S = R.stages.length, w = r => (100 * (1 + r)).toFixed(1);
const pass = R.rows.filter(r => r.stage === S + 1), top = pass[0], B = R.base, B2 = R.base2;
const gate = k => R.rows.filter(r => r.stage > k).length;
console.log('문', [36, ...R.stages.map((_, i) => gate(i + 1))].join(' → '), '· 다섯 문 모두', pass.length, '· 셈 없음', R.rows.filter(r => r.stage === 0).map(r => r.id).join(',') || '없음', '· 다시 굴림 같음', R.rows.filter(r => r.same === true).length, '다름', R.rows.filter(r => r.same === false).length);
for (const r of pass.slice(0, 5)) console.log(r.rank, r.id, r.meta?.name, '나중', w(r.test.mean), '모든', w(r.all.mean), '넓은', r.d2 ? w(r.d2.mean) : '-', '나쁜5', w(r.test.cvar5), '날', r.test.days, '열에', Math.round(r.test.win * 10));
console.log('1등 법 줄:'); plainLaw(fs.readFileSync(`results/${top.id}.md`, 'utf8')).forEach(l => console.log('  ' + l));
for (const k of ['b2-live', 'b0-date', 'b1-old', 'b3-hold']) console.log(k, B[k].meta?.name, '나중', w(B[k].test.mean), '모든', w(B[k].all.mean), '넓은', w(B2[k].mean), '나쁜5', w(B[k].test.cvar5), '날', B[k].test.days);
const b2 = pass.filter(r => r.d2).sort((a, b) => b.d2.mean - a.d2.mean).slice(0, 3); console.log('넓은 묶음 앞 셋', b2.map(r => `${r.id} ${r.meta?.name} ${w(r.d2.mean)}`).join(' | '));
const t10 = pass.slice(0, 10); console.log('앞 열 날', t10.map(r => Math.round(r.test.days)).join(','), '· 앞 열', t10.map(r => r.id).join(','));
