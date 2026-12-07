// r27 고른 꼴 하나를 때 덩이(산 날 넷으로 나눠 셋으로 맞추고 하나로 잼)로만 다시 재기 — η 등은 그 단 꾀 파일 meta.params 그대로
import * as dp from './r27-dp.mjs'; import fs from 'node:fs';
const set = dp.loadSet('work/r27-fit3.bin'); const ord = new Int32Array(new Uint8Array(fs.readFileSync('work/r27-fit3.ord')).buffer);
for (const s of process.argv.slice(2)) {
  const src = fs.readFileSync('work/r27-s' + s + '.mjs', 'utf8'); const P = JSON.parse(src.match(/export const meta = (\{.*\});/)[1]).params;
  const cfg = {shrink: P.shrink ?? 0, form: "blk", sigE: P.sigE, zs: P.zs, kappa: P.kappa, eta: P.eta, k2: P.k2, margin: P.margin, slots: P.slots, bl: P.bl, tgw: P.tgw, cap: P.cap, dOpen: P.dOpen, tlo: P.tlo, force: P.force, sx: P.sx, M: P.M, ws: P.ws ?? undefined, spread: P.spread, rounds: P.rounds ?? undefined};
  const m = dp.cvGen(set, cfg, ord, dp.fitMulti, dp.simM); console.log('단', s, 'η', P.eta, '때 덩이', dp.line(m));
}
