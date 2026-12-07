// r27 덩이 문턱 꾀 파일 들여다보기
import fs from 'node:fs';
const src = fs.readFileSync(process.argv[2], 'utf8'); const TR = JSON.parse(src.match(/const TR = (\[.*\]);/)[1]);
TR.forEach((t, m) => { console.log(`몫 ${m} 무게 ${t.w} 덩이 ${JSON.stringify(t.bs)} sx ${JSON.stringify(t.sx)} 9시 ${t.dO}`);
  const nb = t.L.length, ns = t.L[0].length; for (let s = 0; s < ns; s++) console.log('  칸', String(s).padStart(2), t.L.map(r => r[s] <= -1e8 ? '  -  ' : (r[s] * 100).toFixed(1).padStart(6)).join(' ')); });
