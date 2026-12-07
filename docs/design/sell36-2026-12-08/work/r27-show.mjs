// r27 표 들여다보기 — 꾀 파일의 TAB 를 다시 풀어 때마다 파는 번 몫 칸을 줄로 보여 줌
import fs from 'node:fs';
const f = process.argv[2]; const src = fs.readFileSync(f, 'utf8');
const get = n => { const m = src.match(new RegExp('\\b' + n + ' = ([^,;\\n]+)')); return m ? JSON.parse(m[1]) : null; };
const DICT = JSON.parse(src.match(/const DICT = (\[.*\]);/)[1]), SEQ = JSON.parse(src.match(/const SEQ = (".*");/)[1]).split(',').map(Number);
const B = get('B'), NC = get('NC'), GMIN = get('GMIN'), GW = get('GW'), X = get('X'); const W = Math.ceil(B / 4);
const rowsPerK = NC / B;
const ks = (process.argv[3] ?? '0,7,8,15,32,39,72,79,152,159,232,239,312,318').split(',').map(Number);
for (const k of ks) {
  const line = [];
  for (let r = 0; r < rowsPerK; r++) { const h = DICT[SEQ[k * rowsPerK + r]]; let s = ''; for (let b = 0; b < B; b++) { const v = parseInt(h[b >> 2], 16); s += (v >> (b & 3)) & 1 ? '#' : '.'; } line.push(s); }
  console.log(`d${Math.floor(k / 8) + 1} j${k % 8}`.padEnd(8), line.join(' | '));
}
console.log('칸: 번 몫', GMIN, '부터', GW, '씩', B, '칸(왼쪽 = 많이 잃음) · | 로 흔들림 칸(작은 → 큰)');
