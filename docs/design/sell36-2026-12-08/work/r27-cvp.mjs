// r27 미리 거르기(공식 단 아님) — 여러 cfg 를 맞춘 길 cvar 를 target 에 맞춘 뒤(η 반씩 자르기) 때 덩이 검증까지 견줌
//   node work/r27-cvp.mjs '<base json>' '<json list of overrides>'
import * as dp from './r27-dp.mjs'; import fs from 'node:fs';
const FB = JSON.parse(process.argv[2]).file ?? 'work/r27-fit.bin'; const set = dp.loadSet(FB); const ord = new Int32Array(new Uint8Array(fs.readFileSync(FB.replace(/\.bin$/, '.ord'))).buffer);
const base = JSON.parse(process.argv[2]), list = JSON.parse(process.argv[3]), idx = dp.allIdx(set.N);
for (const ov of list) {
  const c0 = {...base, ...ov}; let a = c0.autoEta?.[0] ?? -0.16, b = c0.autoEta?.[1] ?? -0.05;
  const ev = eta => { const c = {...c0, eta}; const pm = dp.fitMulti(set, c, idx); return dp.stats(...Object.values(dp.simM(set, pm, idx))); };
  for (let it = 0; it < (c0.iters ?? 8); it++) { const mid = (a + b) / 2, m = ev(mid); if (m.cvar5 >= c0.target) b = mid; else a = mid; }
  const cfg = {...c0, eta: b}, m = ev(b), cvm = dp.cvGen(set, cfg, ord, dp.fitMulti, dp.simM);
  console.log(JSON.stringify(ov), 'η', b.toFixed(4), '| 맞춘 길', dp.line(m), '| 때 덩이', dp.line(cvm));
}
